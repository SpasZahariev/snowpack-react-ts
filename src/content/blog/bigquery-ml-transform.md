---
title: Keep feature engineering inside the BigQuery ML model
date: 2026-01-25
description: How the TRANSFORM clause stops training and prediction from drifting apart, with casts, feature crosses, buckets and repeatable sampling.
tags: BigQuery, SQL, Machine Learning
---

Suppose I train a taxi fare model in BigQuery ML and extract the hour from the pickup timestamp in the training query. Every prediction query now has to extract the hour in exactly the same way. If one of them uses a different time zone, or swaps longitude and latitude in a distance calculation, the SQL may still run perfectly well. The predictions will just be worse.

As a backend engineer I read that as duplicated logic with no compiler to catch the mismatch. The `TRANSFORM` clause removes the duplicate.

![Without TRANSFORM, training and prediction each have a copy of the feature SQL. With it, the only copy is inside the model.](../../images/blog/transform-comparison.svg)

## The model owns its preprocessing

`TRANSFORM` sits between the model name and `OPTIONS`. The `SELECT` supplies raw columns, and the clause turns them into features:

```sql
CREATE OR REPLACE MODEL taxi.fare_model
TRANSFORM(
  fare_amount,
  CAST(EXTRACT(HOUR FROM pickup_datetime) AS STRING) AS hour_of_day,
  CAST(EXTRACT(DAYOFWEEK FROM pickup_datetime) AS STRING) AS day_of_week,
  ST_DISTANCE(
    ST_GEOGPOINT(pickup_longitude, pickup_latitude),
    ST_GEOGPOINT(dropoff_longitude, dropoff_latitude)
  ) AS distance_m
)
OPTIONS(
  model_type = 'linear_reg',
  input_label_cols = ['fare_amount']
) AS
SELECT
  fare_amount,
  pickup_datetime,
  pickup_longitude,
  pickup_latitude,
  dropoff_longitude,
  dropoff_latitude
FROM taxi.trips
WHERE fare_amount IS NOT NULL;
```

Prediction takes the raw columns:

```sql
SELECT predicted_fare_amount
FROM ML.PREDICT(
  MODEL taxi.fare_model,
  (
    SELECT
      pickup_datetime,
      pickup_longitude,
      pickup_latitude,
      dropoff_longitude,
      dropoff_latitude
    FROM taxi.new_trips
  )
);
```

There is no `EXTRACT` or `ST_DISTANCE` to repeat, and `ML.EVALUATE` applies the same transformations too.

Two details about the clause are easy to miss:

- **The label has to be listed, untouched.** `fare_amount` appears by name, with no expression and no alias. If you want to predict a computed value, such as fare plus tolls, compute it in the `SELECT`.
- **Anything you leave out is ignored.** Only the clause's output columns are used in training. That makes it a handy list of what the model sees, but a forgotten column disappears quietly.

The [CREATE MODEL reference](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-create) covers the rest of the rules.

## Hours are not quantities

`EXTRACT` returns an integer, and BigQuery ML treats integers as numeric features. A linear model then learns one weight for the hour, as if 23 were a lot more of something than 1. In reality 23:00 and 01:00 are two hours apart.

Casting to `STRING` makes the hour categorical, so each value gets its own weight. The model still doesn't know that 23 and 1 are close, but it's no longer forced to fit a straight line through the day.

## Crossing features

Friday at 18:00 may behave differently from what "Friday" and "18:00" suggest separately. A feature cross gives each combination its own category. This goes inside `TRANSFORM`:

```sql
ML.FEATURE_CROSS(
  STRUCT(
    CAST(EXTRACT(DAYOFWEEK FROM pickup_datetime) AS STRING) AS day_of_week,
    CAST(EXTRACT(HOUR FROM pickup_datetime) AS STRING) AS hour_of_day
  )
) AS day_hour
```

You could get the same categories with `CONCAT` and a separator. `ML.FEATURE_CROSS` states the intent better, and it returns a struct with a field per combination, which helps once there are more than two inputs. Seven days by 24 hours is 168 categories, so each one needs enough rows to learn from.

## Buckets, and an off-by-one

`ML.BUCKETIZE` turns a continuous number into a category, which suits something like latitude:

```sql
ML.BUCKETIZE(
  pickup_latitude,
  [40.5, 40.6, 40.7, 40.8, 40.9, 41.0]
) AS pickup_lat_bucket
```

![Six split points from 40.5 to 41.0 make seven buckets. 40.52 falls in bin_2.](../../images/blog/latitude-buckets.svg)

Six split points produce seven buckets, because everything below the first and above the last gets one as well. `bin_1` is therefore anything under 40.5, and 40.52 lands in `bin_2`. My own notes had this wrong. Passing `TRUE` as the third argument drops the outer boundaries.

## Scaling remembers its statistics

Min-max scaling needs the minimum and maximum of the training data, which makes it awkward to reproduce by hand at prediction time. Inside `TRANSFORM`, `ML.MIN_MAX_SCALER(passenger_count) OVER()` stores those statistics with the model and reuses them. Prediction values outside the training range are capped to 0 or 1.

Check whether you need it first: BigQuery ML already [standardizes numeric columns](https://docs.cloud.google.com/bigquery/docs/auto-preprocessing) for most model types.

## Repeatable sampling

Choosing rows isn't feature engineering, so it stays in the training query's `WHERE`. It should still be reproducible, and `RAND()` picks different rows on each run. Hashing a column doesn't:

```sql
-- Training: roughly 0.8% of rows
WHERE ABS(MOD(FARM_FINGERPRINT(CAST(pickup_datetime AS STRING)), 1000)) < 8

-- Evaluation: roughly 0.2%, with no overlap
WHERE ABS(MOD(FARM_FINGERPRINT(CAST(pickup_datetime AS STRING)), 1000)) IN (8, 9)
```

`FARM_FINGERPRINT` always returns the same value for the same input. Trips with the same pickup timestamp also stay on the same side of the split.

Avoid sampling with `MOD(..., 1000) = 1` and then splitting the result with `MOD(..., 10)` on the same hash. Every sampled row has a remainder of 1 for both, so they'd all land in one split. Carving both sets out of one range, as above, avoids that.

My rule of thumb is to put row selection in the query and anything that changes a feature's value in `TRANSFORM`. Whoever calls the model then only needs to know the raw columns.

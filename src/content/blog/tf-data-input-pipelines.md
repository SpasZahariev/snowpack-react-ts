---
title: Keeping the GPU fed with tf.data
date: 2026-01-31
description: What cache, shuffle, repeat, batch and prefetch each do, why their order matters, and when model.fit needs steps_per_epoch.
tags: TensorFlow, Python, Machine Learning
---

A training step can't start until its batch is ready. In a naive input pipeline the CPU loads a batch while the GPU waits, then the GPU trains while the CPU waits. Overlapping the two saves most of that time:

![Timelines of CPU loading and GPU training for three batches. With prefetch the two overlap and finish sooner.](../../images/blog/prefetch-timeline.svg)

*Time runs left to right. The lengths are illustrative.*

`tf.data` has a handful of methods for closing those gaps. They're all one-liners, and they chain in any order without complaint, which makes it easy to write a pipeline that runs and does the wrong thing.

## A pipeline to pick apart

This one reads taxi trips from CSV files and predicts the fare:

```python
import tensorflow as tf

CSV_COLUMNS = ["fare_amount", "passenger_count", "trip_km"]
DEFAULTS = [[0.0], [0.0], [0.0]]
LABEL_COLUMN = "fare_amount"


def features_and_labels(row):
    features = dict(row)
    label = features.pop(LABEL_COLUMN)
    return features, label


def create_dataset(pattern, batch_size, training=False):
    dataset = tf.data.experimental.make_csv_dataset(
        pattern,
        batch_size,
        column_names=CSV_COLUMNS,
        column_defaults=DEFAULTS,
        num_epochs=1,
        shuffle=False,
    )
    dataset = dataset.map(
        features_and_labels, num_parallel_calls=tf.data.AUTOTUNE
    )
    dataset = dataset.unbatch().cache()

    if training:
        dataset = dataset.shuffle(10_000).repeat()

    return dataset.batch(batch_size).prefetch(tf.data.AUTOTUNE)
```

## The defaults of make_csv_dataset

The `num_epochs=1` and `shuffle=False` arguments matter. By default, [`make_csv_dataset`](https://www.tensorflow.org/api_docs/python/tf/data/experimental/make_csv_dataset) shuffles the rows and repeats them forever.

Put `cache()` after an endless dataset and the cache never completes. It keeps storing repeated rows for as long as you read from it. An evaluation dataset built that way never ends either.

It also returns batches rather than rows. A `shuffle(1000)` straight after it would shuffle 1,000 whole batches and leave the rows inside each batch together. That's why I call `unbatch()` first and batch again at the end. Unbatching has a cost, but with `cache()` right after it, that cost is paid on the first pass only.

## What each step does

**`cache()`** stores the elements it sees during the first full pass. Later epochs skip everything above it, including file reads and the `map`. With no arguments it uses memory, so the data has to fit. Give it a filename and it caches to disk.

**`shuffle(10_000)`** fills a buffer with 10,000 elements, picks one at random, and replaces it with the next element from the input. The first element out can only come from the first 10,000 rows. If your files are sorted by date and the buffer is small, the output is still roughly sorted by date. A full shuffle needs a buffer at least as large as the dataset.

**`repeat()`** starts the input again when it runs out. Without a count, it does so forever.

**`batch()`** groups consecutive elements. The last batch can be smaller, unless you pass `drop_remainder=True`.

**`prefetch()`** prepares upcoming elements in the background while the current one is being used. This is the step that produces the overlap in the diagram at the top.

My notes claimed that `prefetch(1)` means autotune. It doesn't: it keeps one element ready, which here is one batch. `tf.data.AUTOTUNE` is what lets the runtime adjust the buffer size.

Prefetching hides loading time only while loading is faster than training. If the CPU needs longer per batch than the GPU does, the GPU still waits, and the fix is in the work above: caching, or parallel reads and maps.

## Why the order matters

![Read, map and cache run on the first pass only. Shuffle, repeat, batch and prefetch run every epoch.](../../images/blog/pipeline-order.svg)

- **Cache before shuffle.** Reversed, the cache stores one shuffled order and replays it every epoch.
- **Cache after expensive work.** Anything below `cache()` runs again each epoch. That's what you want for random transformations and a waste for parsing.
- **Shuffle before batch.** Otherwise you shuffle whole batches.
- **Shuffle before repeat.** Each pass finishes before the next one starts, and gets a new order. With `repeat()` first, rows from different epochs mix in the buffer.
- **Prefetch last.** It then holds finished batches, ready to use.

The [tf.data performance guide](https://www.tensorflow.org/guide/data_performance) goes further into parallel reads and vectorized maps.

## repeat() and steps_per_epoch

I had also written down that without `repeat()` the data runs dry on the second epoch. That's not true for a plain `model.fit`. With a finite dataset, Keras reads to the end, calls that an epoch, and starts over:

```python
model.fit(finite_dataset, epochs=10)
```

With an endless dataset there is no end to detect, so you have to define an epoch yourself:

```python
import math

train_dataset = create_dataset("train*.csv", batch_size=32, training=True)

model.fit(
    train_dataset,
    steps_per_epoch=math.ceil(num_train_rows / 32),
    epochs=10,
)
```

Here `num_train_rows` is a count you supply. Leave out `steps_per_epoch` and the first epoch never finishes. The number doesn't have to match one pass over the data: a smaller one gives you more frequent validation and checkpoints on a large dataset.

The "runs dry" warning does exist. It appears when you set `steps_per_epoch` on a finite dataset that can't supply `steps_per_epoch * epochs` batches. So the two settings belong together: use both, or neither. For a dataset that fits a normal epoch, I'd start with neither.

---
title: Letting an LLM query my finances, but never change them
date: 2026-12-27
description: How the chat in my spending dashboard runs SQL written by a model, the three checks each query passes, and the hole they leave open.
tags: LLM, SQL, Rust
---

[Yearly Spend](https://github.com/SpasZahariev/yearly-spend) is a dashboard for my own bank exports. It has a chat panel, and I wanted to ask it things no chart was built for, such as "which month did I spend the most on travel?"

A model cannot answer that from memory. It has to query the data, so it needs a tool that runs SQL. That means executing text written by a language model against a database I care about.

## Two tools, and no others

The model can call `run_sql`, which returns rows as JSON, and `render_dashboard`, which puts numbers it has already computed onto the charts. Any other tool name comes back as an error.

The system prompt says queries should be read-only, but a prompt is a request, not a control. The checks are in code.

![Model SQL passes through the parser, the WITH check and a read-only connection. Rejections go back to the model as text, and rows go back capped at 100.](../../images/blog/sql-guard.svg)

## Check 1: parse it

Searching the text for `DELETE` would block harmless queries that contain the word in a string, and miss statements I forgot to list. Parsing answers the real question: what kind of statement is this?

```rust
let statements = Parser::parse_sql(&DuckDbDialect {}, sql)
    .map_err(|err| format!("unparseable SQL: {err}"))?;
if statements.len() != 1 {
    return Err(format!(
        "only one statement is allowed, found {}",
        statements.len()
    ));
}
match &statements[0] {
    Statement::Query(_) => {}
    _ => return Err("only SELECT queries are allowed".to_string()),
}
```

This is an allow list. `INSERT`, `DROP`, `COPY`, `ATTACH` and `PRAGMA` all fail because they are not queries, without being named. The count stops `SELECT 1; DELETE FROM transactions`.

## Check 2: look past the WITH

The parser has a surprise. This also comes back as a `Query`:

```sql
WITH x AS (SELECT 1)
DELETE FROM transactions
```

`sqlparser` treats a statement that starts with `WITH` as a query, whatever the part after it does. So a second check skips over the common table expressions, handling comments, quotes and nested brackets, and reads the first keyword that follows. It has to be `SELECT` or `VALUES`.

The tests hold both sides. The `DELETE` above must be rejected, and this one must pass, because its `DELETE` is only a string:

```sql
WITH x AS (SELECT 'WITH y AS (SELECT 1) DELETE FROM t')
SELECT 1
```

## Check 3: a connection that cannot write

The first two checks are my code reading SQL, and I have already shown one way that goes wrong. So the query runs on a new DuckDB connection opened in read-only mode:

```rust
let config = Config::default().access_mode(AccessMode::ReadOnly)?;
let conn = Connection::open_with_flags(path, config)?;
```

If something slips past the parser, the database itself refuses the write. This is the check I would keep if I could only have one. The parser earns its place by failing earlier, with a message the model can act on.

## Errors go back to the model

A rejected query does not end the conversation. The reason is returned as the tool result, for example `rejected: only SELECT queries are allowed`, and the model can try again.

Retrying needs a limit, so one question gets at most 8 rounds of tool calls. A result is cut off at 100 rows, with a `truncated` flag so the model knows it has not seen everything.

## What this does not cover

Read-only protects the data from being changed. It does not limit what can be read. DuckDB can query files directly, so this is a valid `SELECT`:

```sql
SELECT * FROM read_csv('/some/other/file.csv')
```

With a local model on my own machine, that is a small risk. With a hosted model, the rows leave the machine. DuckDB has a setting for this, [`enable_external_access`](https://duckdb.org/docs/stable/operations_manual/securing_duckdb/overview), and turning it off on this connection is the next change to make.

The checks also say nothing about whether the answer is right. A valid query can still sum the wrong column. The chat shows the SQL it ran, so I can read it when a number looks odd.

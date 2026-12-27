---
title: Hybrid search for RAG, and how rank fusion works
date: 2026-03-30
description: Why RAG retrieval benefits from combining embeddings with BM25, and how reciprocal rank fusion merges the two rankings in a few lines of Python.
tags: RAG, Search, Python
---

Retrieval-augmented generation has a simple outline: find the text relevant to a question, put it in the prompt, and let the model answer from it. If the right passage never reaches the prompt, the model cannot use it.

Hybrid search is one way to improve that step. It runs two different searches over the same chunks and merges the results. My own RAG project, [RagPull](https://github.com/SpasZahariev/rag-pulled), only does the vector half so far, so these are also notes on what to add.

## The pipeline in short

Before anyone searches, you prepare the documents:

1. Split the text into chunks.
2. Turn each chunk into an embedding, a vector of numbers representing its meaning.
3. Store the vectors in a vector index, with the chunk text or an ID pointing to it.
4. Put the same chunks in a lexical index for keyword search.

It is tempting to picture the vector index as a key-value store with the embedding as the key, but the query's vector will almost never equal a stored one. You ask for the *nearest* vectors, and many indexes answer approximately to stay fast.

## Two searches with different blind spots

![A question goes to vector search and BM25, rank fusion merges the results, and the top chunks go to the LLM.](../../images/blog/hybrid-search.svg)

**Semantic search** embeds the query with the same model used for the chunks, then finds the closest vectors, often by cosine similarity. It can match "how do I get my money back" to a passage about refunds, even with no words in common. It is less dependable with exact strings such as error codes, product numbers and function names.

**Lexical search** has the opposite profile. It matches the words themselves, so a rare identifier is a gift, while a paraphrase can defeat it completely.

BM25 is a common ranking function for the lexical side. The BM stands for "best matching". It builds on the ideas behind TF-IDF:

- **Term frequency:** a chunk that mentions a query word more often is probably more relevant.
- **Inverse document frequency:** a word that appears in few chunks says more than one that appears everywhere.

BM25 then adds two refinements. Term frequency *saturates*, so each repeat of a word adds less than the one before. It also normalises for length, so a long chunk does not win merely by having more room for words. Two [parameters](https://en.wikipedia.org/wiki/Okapi_BM25), `k1` and `b`, control those effects.

## Why not add the scores?

Now there are two result lists, each with scores. Adding them is the obvious move, but the numbers are on different scales. Cosine similarity lies between -1 and 1. BM25 scores have no fixed upper limit and depend on the query and the collection. One side can easily drown out the other.

Reciprocal rank fusion (RRF) avoids the problem by ignoring the scores and using only positions. For every list a document appears in, it earns `1 / (k + rank)`, with ranks starting at 1. Add those up and sort. The constant `k` is commonly 60, the value used in the [original paper](http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf).

```python
from collections import defaultdict


def reciprocal_rank_fusion(rankings, k=60):
    scores = defaultdict(float)
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] += 1 / (k + rank)
    return sorted(scores.items(), key=lambda item: item[1], reverse=True)
```

Each ranking is a list of document IDs, best first, with no duplicates inside a list.

## A worked example

Suppose the two searches return these:

```python
vector_results = ["A", "B", "C", "D"]
bm25_results = ["C", "E", "B"]

for doc_id, score in reciprocal_rank_fusion([vector_results, bm25_results]):
    print(f"{doc_id} {score:.5f}")
```

The output is:

```text
C 0.03227
B 0.03200
A 0.01639
E 0.01613
D 0.01562
```

C is third in the vector list and first in BM25, so it gets 1/63 + 1/61, about 0.03227. B is second and third: 1/62 + 1/63, about 0.03200. A came first in the vector search but is missing from BM25, so it only gets 1/61, about 0.01639.

Agreement is what counts here. B never came first anywhere, yet it beats A because both searches found it. A document found by only one search still stays in the results, which is what you want when the other search has a blind spot.

The constant controls how much the very top positions matter. With `k=60`, first and second place are worth nearly the same, so appearing in both lists has a big effect. With a small `k`, first place pulls much further ahead.

![Fused scores as bars. With k = 60 the order is C, B, A, E, D. With k = 0 it is C, A, B, E, D.](../../images/blog/rank-fusion.svg)

*The same two lists with a different `k`. At 0, A's single first place is enough to overtake B. Bars are scaled to the top score in each group.*

The cost is lost information: a runaway winner and a narrow winner both count as rank 1.

## From IDs to an answer

Take the top few IDs, fetch their text, and put it in the prompt. In Postgres, one query is enough:

```sql
SELECT id, title, content
FROM chunks
WHERE id IN (9482, 1207, 3315);
```

SQL does not promise to return rows in the order of the `IN` list, so reapply the fused order in your code if it matters.

## Checking that it helped

Whether hybrid search helps depends on your documents and questions. I would test retrieval on its own first: write some questions, note which chunk should answer each one, and check how often it appears in the top results for vector search, BM25 and the fused list.

That check is a **code grader**: plain code with a definite answer, cheap to run on every change. For the final response you may also want a **model grader**, where another model call scores the text against criteria you wrote down. It can judge things code cannot, such as whether the answer addresses the question, but its scores can be wrong or inconsistent, so read a sample yourself.

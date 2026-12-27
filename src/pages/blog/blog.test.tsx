import { expect, test } from 'bun:test';
import { existsSync, readdirSync } from 'fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { POSTS } from '../../content/blog';
import { formatPostDate, parsePost } from '../../content/blog/parsePost';
import { renderPage } from '../../../scripts/pages';
import BlogIndex from './BlogIndex';
import BlogPostPage from './BlogPostPage';

const SOURCE = `---
title: Queues: a <short> intro
date: 2021-03-04
description: What a queue buys you
tags: Kafka, Java
---

## Why

| a | b |
|---|---|
| 1 | 2 |
`;
const post = parsePost('queues', SOURCE);

test('parses frontmatter, keeping colons in values', () => {
  expect(post.title).toBe('Queues: a <short> intro');
  expect(post.tags).toEqual(['Kafka', 'Java']);
  expect(post.body.startsWith('## Why')).toBe(true);
  expect(formatPostDate(post.date)).toBe('4 Mar 2021');
});

test('rejects posts with missing or invalid metadata', () => {
  expect(() => parsePost('x', 'no frontmatter')).toThrow('no frontmatter');
  expect(() => parsePost('x', SOURCE.replace(/date: .*/, ''))).toThrow('date');
  expect(() => parsePost('x', SOURCE.replace('2021-03-04', 'May'))).toThrow(
    'invalid date',
  );
});

test('every markdown file is registered', () => {
  const files = readdirSync('src/content/blog')
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.replace(/\.md$/, ''));
  expect(POSTS.map(({ slug }) => slug).sort()).toEqual(files.sort());
});

test('index links to each post relative to the site root', () => {
  const html = renderToStaticMarkup(<BlogIndex root="../" posts={[post]} />);
  expect(html).toContain('href="../blog/queues/"');
  expect(html).toContain('href="../#experience"');
});

test('post page renders markdown, and handles unknown posts', () => {
  const html = renderToStaticMarkup(<BlogPostPage root="../../" post={post} />);
  expect(html).toContain('<h2>Why</h2>');
  expect(html).toContain('<table>');
  expect(renderToStaticMarkup(<BlogPostPage root="../../" />)).toContain(
    'Post not found',
  );
});

test('generated HTML has its own escaped metadata and asset paths', async () => {
  const template = await Bun.file('public/index.html').text();
  const html = renderPage(template, {
    page: 'post',
    root: '../../',
    slug: post.slug,
    title: post.title,
    description: post.description,
  });
  expect(html).toContain(
    '<title>Queues: a &lt;short&gt; intro | Spas Zahariev</title>',
  );
  expect(html).toContain(
    'rel="canonical" href="https://spaszahariev.com/blog/queues/"',
  );
  expect(html).toContain('href="../../styles.css"');
  expect(html).toContain('data-slug="queues"');
});

test('every image in a post exists and has alt text', () => {
  POSTS.forEach(({ body }) => {
    Array.from(body.matchAll(/!\[(.*)\]\((.+)\)/g), ([, alt, src]) => {
      expect(alt).not.toBe('');
      expect(existsSync(src.replace('../../', 'public/'))).toBe(true);
    });
  });
});

import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';

test('has one main heading, and a section for every nav link', () => {
  const html = renderToStaticMarkup(<App posts={[]} />);
  expect(html.match(/<h1/g)).toHaveLength(1);
  const links = Array.from(html.matchAll(/href="#([\w-]+)"/g));
  expect(links.length).toBeGreaterThan(0);
  links.forEach(([, id]) => expect(html).toContain(`id="${id}"`));
});

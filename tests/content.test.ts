import test from 'node:test';
import assert from 'node:assert/strict';
import { getPosts, getEditions, site } from '../src/lib/content';
import { renderMarkdown } from '../src/lib/markdown';
import { llmsIndex, atomFeed } from '../src/lib/discovery';

test('published posts preserve legacy paths and distinguish writing types', () => {
  const posts = getPosts();
  assert.equal(posts.length, 12);
  assert.equal(posts.filter(post => post.kind === 'view').length, 6);
  assert(posts.some(post => post.url === '/2025/LLM-Gateway.html'));
  assert(posts.every(post => post.url.endsWith('.html')));
  assert.equal(site.linkedin, 'https://www.linkedin.com/in/srimouli/');
});

test('Markdown renders math, code, tables, raw guards, and heading-derived outline', async () => {
  const { html, headings } = await renderMarkdown('## A question\n\n### Details\n\n{% raw %}$$x^2$$ {% endraw %}\n\n```python\nprint(1)\n```\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n<script>alert(1)</script>');
  assert.equal(headings.length, 2);
  assert.equal(headings[0].id, 'a-question');
  assert(html.includes('katex'));
  assert(html.includes('<table>'));
  assert(html.includes('hljs'));
  assert(!html.includes('<script>'));
  assert(!html.includes('{%'));
});

test('dispatch sources and discovery include real published content', () => {
  const editions = getEditions();
  assert(editions[0].stories.length > 0);
  for (const post of getPosts()) assert(llmsIndex().includes(post.url));
  assert(atomFeed().includes('<feed xmlns='));
  assert(atomFeed(true).includes(editions[0].url));
});

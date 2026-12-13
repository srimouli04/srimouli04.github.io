import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const output = 'out';
const required = ['index.html', 'writing/index.html', 'about/index.html', 'dispatch/index.html', 'dispatch/archive/index.html', '404.html', 'llms.txt', 'llm.txt', 'feed.xml', 'dispatch/feed.xml', 'sitemap.xml', 'robots.txt', '.nojekyll', 'CNAME'];
for (const file of required) assert(fs.existsSync(path.join(output, file)), `Missing export: ${file}`);
assert.equal(fs.readFileSync('out/llm.txt', 'utf8'), fs.readFileSync('out/llms.txt', 'utf8'));
const legacy = fs.readdirSync('_posts').filter(name => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(name));
let checked = 0;
for (const name of legacy) {
  const source = fs.readFileSync(path.join('_posts', name), 'utf8');
  if (/^published:\s*false\s*$/m.test(source)) continue;
  const date = name.slice(0, 10);
  if (date > new Date().toISOString().slice(0, 10)) continue;
  const route = `/${name.slice(0, 4)}/${name.slice(11, -3)}.html`;
  assert(fs.statSync(path.join(output, route)).isFile(), `Legacy route must be a file: ${route}`);
  const html = fs.readFileSync(path.join(output, route), 'utf8');
  assert(html.includes('reader-article'), `Missing reader: ${route}`);
  assert(!html.includes('{% raw %}'), `Liquid guard leaked: ${route}`);
  assert(fs.readFileSync('out/llms.txt', 'utf8').includes(route), `Missing LLM index entry: ${route}`);
  checked++;
}
const pages = ['index.html', 'writing/index.html', 'about/index.html', 'dispatch/index.html'];
for (const file of pages) {
  const html = fs.readFileSync(path.join(output, file), 'utf8');
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `Expected one H1: ${file}`);
  assert(html.includes('href="#main"'), `Missing skip link: ${file}`);
}
assert(!fs.readFileSync('out/index.html', 'utf8').includes('srimoulib'), 'Old LinkedIn URL');
console.log(`PASS: static pages, ${checked} legacy article files, discovery endpoints, and structural smoke checks.`);

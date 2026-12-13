// Minimal DOM doubles keep the archive's real script testable without packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const cards = ['gradient checkpointing deep learning', 'llm gateway course', 'bias and variance machine learning']
  .map((text, index) => ({ dataset: { search: text, kind: index === 2 ? 'view' : 'article' }, hidden: false }));
const filters = ['all', 'article', 'view', 'news'].map(kind => ({
  dataset: { kind },
  setAttribute(name, value) { this[name] = value; },
  addEventListener(_, handler) { this.click = handler; },
}));
const search = { value: '', addEventListener: (_, handler) => { search.onInput = handler; } };
const status = {};
const empty = { hidden: true };
const tools = { hidden: true };
const pagination = { hidden: true };
const previous = { addEventListener(_, handler) { this.click = handler; } };
const next = { addEventListener(_, handler) { this.click = handler; } };
const pageStatus = {};
search.focus = () => {};
search.scrollIntoView = () => {};
const elements = { '[data-archive-pagination]': pagination, '[data-page-previous]': previous, '[data-page-next]': next, '[data-page-status]': pageStatus, '[data-kind-filters]': { hidden: true }, '#article-search': search, '#search-status': status, '#search-empty': empty, '[data-search-tools]': tools };
const source = fs.readFileSync('assets/studio.js', 'utf8');
vm.runInNewContext(source, { URLSearchParams, window: { location: { search: '' } }, document: {
  querySelector: selector => elements[selector],
  querySelectorAll: selector => selector === '[data-article]' ? cards : selector === '[data-kind-filters] button' ? filters : [],
} });
assert.equal(tools.hidden, false);
for (const [query, expected] of [['GRADIENT', 1], ['deep gradient', 1], ['no-matching-note', 0], ['  ', 3], ['<script>', 0]]) {
  search.value = query;
  search.onInput();
  assert.equal(cards.filter(card => !card.hidden).length, expected, query);
  assert.equal(empty.hidden, expected !== 0, query);
  assert.ok(status.textContent.startsWith(String(expected)), query);
}
search.value = '';
filters[2].click();
assert.equal(cards.filter(card => !card.hidden).length, 1);
assert.equal(filters[2]['aria-pressed'], 'true');
search.value = 'gradient';
search.onInput();
assert.equal(cards.filter(card => !card.hidden).length, 0);
search.value = '';
filters[3].click();
assert.equal(empty.hidden, false);
filters[0].click();
assert.equal(cards.filter(card => !card.hidden).length, 3);
vm.runInNewContext(source, { URLSearchParams, window: { location: { search: '?type=news' } }, document: {
  querySelector: selector => elements[selector],
  querySelectorAll: selector => selector === '[data-article]' ? cards : selector === '[data-kind-filters] button' ? filters : [],
} });
assert.equal(filters[3]['aria-pressed'], 'true');
assert.equal(cards.filter(card => !card.hidden).length, 0, 'Direct news links initialize the filter');
// Pagination remains bounded while search still covers every entry.
for (let index = 0; index < 20; index++) cards.push({ dataset: { search: `extra entry ${index}`, kind: 'article' }, hidden: false });
vm.runInNewContext(source, { URLSearchParams, window: { location: { search: '' } }, document: {
  querySelector: selector => elements[selector],
  querySelectorAll: selector => selector === '[data-article]' ? cards : selector === '[data-kind-filters] button' ? filters : [],
} });
filters[0].click();
assert.equal(cards.filter(card => !card.hidden).length, 9);
assert.equal(previous.disabled, true);
next.click();
assert.equal(pageStatus.textContent, 'Page 2 of 3');
assert.equal(cards.filter(card => !card.hidden).length, 9);
next.click();
assert.equal(cards.filter(card => !card.hidden).length, 5);
assert.equal(next.disabled, true);
search.value = 'entry 19'; search.onInput();
assert.equal(cards.filter(card => !card.hidden).length, 1);
assert.equal(pagination.hidden, true);
assert.equal(pageStatus.textContent, 'Page 1 of 1');
// Non-archive pages must load without a search field or console exception.
vm.runInNewContext(source, { URLSearchParams, window: { location: { search: '' } }, document: { querySelector: () => null, querySelectorAll: () => [] } });
console.log('PASS: search, type filters, combined filtering, empty news state, reset, and non-archive pages.');

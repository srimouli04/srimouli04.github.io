const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync('assets/archive-question.js', 'utf8');

function scenario({ count = 12, blocked = false } = {}) {
  const candidates = Array.from({ length: count }, (_, index) => ({
    getAttribute: () => `/article-${index}/`, textContent: `Question ${index}?`,
  }));
  const heading = {};
  const card = {
    href: '/article-0/', getAttribute() { return this.href; },
    setAttribute(_name, value) { this.href = value; }, querySelector: () => heading,
  };
  let saved;
  let restore;
  const storage = {
    getItem() { if (blocked) throw new Error('Blocked'); return saved; },
    setItem(_key, value) { if (blocked) throw new Error('Blocked'); saved = value; },
  };
  const context = {
    document: { querySelector: () => count ? card : null, querySelectorAll: () => candidates },
    localStorage: storage, window: { addEventListener(_name, handler) { restore = handler; } },
    Math: Object.assign(Object.create(Math), { random: () => 0.5 }),
  };
  const visit = () => vm.runInNewContext(code, context);
  visit();
  if (!count) return;
  assert(heading.textContent?.startsWith('Question'));
  if (count > 1) {
    for (let index = 0; index < 30; index++) {
      const previous = card.href;
      visit();
      assert.notEqual(card.href, previous, 'Repeated on consecutive visits');
    }
    const previous = card.href;
    restore({ persisted: true });
    assert.notEqual(card.href, previous, 'Repeated on back-forward restore');
  }
}
scenario(); scenario({ blocked: true }); scenario({ count: 1 }); scenario({ count: 0 });
console.log('PASS: repeat avoidance, blocked storage, one/zero candidates, and back-forward restore.');

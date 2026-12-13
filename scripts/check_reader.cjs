const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const listeners = {};
const compact = { matches: false, addEventListener: (_, handler) => { compact.change = handler; } };
const links = ['first', 'second'].map(id => ({
  hash: `#${id}`,
  setAttribute(name, value) { this[name] = value; },
  removeAttribute(name) { delete this[name]; },
  addEventListener(_, handler) { this.click = handler; },
  getBoundingClientRect: () => ({ top: 20, bottom: 40 }),
}));
const headings = [{ top: 100 }, { top: 600 }].map(state => ({ state, getBoundingClientRect: () => state }));
const summary = { focus: () => { summary.focused = true; } };
const nav = { scrollTop: 0, clientHeight: 400, getBoundingClientRect: () => ({ top: 0, bottom: 400 }) };
const toc = {
  open: true,
  querySelectorAll: () => links,
  querySelector: selector => selector === 'summary' ? summary : nav,
  addEventListener: (event, handler) => { listeners[event] = handler; },
};
vm.runInNewContext(fs.readFileSync('assets/reader.js', 'utf8'), {
  document: { querySelector: selector => selector === '.article-toc' ? toc : null, getElementById: id => headings[id === 'first' ? 0 : 1] },
  window: {
    matchMedia: () => compact,
    addEventListener: (event, handler) => { listeners[event] = handler; },
    requestAnimationFrame: handler => handler(),
  },
});
assert.equal(links[0]['aria-current'], 'location');
headings[1].state.top = 90;
listeners.scroll();
assert.equal(links[1]['aria-current'], 'location');
assert.equal(links[0]['aria-current'], undefined);
toc.open = false;
listeners.toggle();
assert.equal(toc.open, true, 'Desktop outline stays open');
compact.matches = true;
compact.change();
assert.equal(toc.open, false, 'Mobile starts collapsed');
toc.open = true;
links[1].click();
assert.equal(toc.open, false, 'Mobile navigation dismisses outline');
assert.equal(summary.focused, true, 'Focus is not left inside hidden outline');
compact.matches = false;
compact.change();
assert.equal(toc.open, true, 'Desktop resize restores outline');
console.log('PASS: active section, desktop persistence, mobile collapse/navigation/focus, responsive reset.');

async function checkEnhancements() {
  const events = {};
  const progress = { style: {} };
  const bounds = { top: 100, height: 2000 };
  let toolbar;
  let copied;
  let prints = 0;
  const exportButton = { hidden: true, addEventListener(event, handler) { this[event] = handler; } };
  const code = { textContent: 'print("hello")', className: 'language-python' };
  const pre = { setAttribute() {}, querySelector: () => code, before: node => { toolbar = node; } };
  const body = { getBoundingClientRect: () => bounds, querySelectorAll: () => [pre] };
  const element = () => ({ children: [], append(...nodes) { this.children.push(...nodes); }, setAttribute() {}, addEventListener(event, handler) { this[event] = handler; } });
  const clipboard = { writeText: async text => { copied = text; } };
  vm.runInNewContext(fs.readFileSync('assets/reader.js', 'utf8'), {
    document: {
      querySelector: selector => ({ '#article-body': body, '[data-reading-progress]': progress, '[data-export-pdf]': exportButton }[selector] || null),
      createElement: element,
    },
    navigator: { clipboard },
    window: {
      innerHeight: 1000,
      print: () => { prints += 1; },
      addEventListener: (event, handler) => { events[event] = handler; },
      requestAnimationFrame: handler => handler(),
      setTimeout() {},
    },
  });
  assert.equal(exportButton.hidden, false);
  await exportButton.click();
  assert.equal(prints, 1, 'PDF action opens browser print flow');
  assert.equal(exportButton.disabled, false);
  assert.equal(progress.style.transform, 'scaleX(0)');
  bounds.top = -500;
  events.scroll();
  assert.equal(progress.style.transform, 'scaleX(0.5)');
  bounds.top = -3000;
  events.resize();
  assert.equal(progress.style.transform, 'scaleX(1)');
  assert.equal(pre.tabIndex, 0, 'Code blocks can be keyboard-scrolled');
  assert.equal(toolbar.children[0].textContent, 'PYTHON');
  const button = toolbar.children[1];
  await button.click();
  assert.equal(copied, code.textContent);
  assert.equal(button.textContent, 'Copied');
  clipboard.writeText = async () => { throw Error('Denied'); };
  await button.click();
  assert.equal(button.textContent, 'Try again');
  assert.match(toolbar.children[2].textContent, /Copy failed/);
  console.log('PASS: progress bounds, code language, clipboard success and failure announcements.');
}
checkEnhancements().catch(error => { console.error(error); process.exitCode = 1; });

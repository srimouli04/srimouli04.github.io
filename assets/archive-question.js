// Choose on navigation, never on a timer. Keep the rendered link as a no-JS fallback.
(() => {
  const card = document.querySelector('[data-archive-question]');
  const candidates = [...document.querySelectorAll('[data-archive-candidates] a')];
  if (!card || !candidates.length) return;
  const storageKey = 'srimouli.archive-question.last';

  const rotate = () => {
    let previous = card.getAttribute('href');
    try { previous = localStorage.getItem(storageKey) || previous; } catch { /* Storage is optional. */ }
    const alternatives = candidates.filter(candidate => candidate.getAttribute('href') !== previous);
    const pool = alternatives.length ? alternatives : candidates;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    card.setAttribute('href', selected.getAttribute('href'));
    card.querySelector('strong').textContent = selected.textContent;
    try { localStorage.setItem(storageKey, card.getAttribute('href')); } catch { /* Still usable without storage. */ }
  };

  rotate();
  // Back/forward-cache restores do not rerun deferred scripts.
  window.addEventListener('pageshow', event => { if (event.persisted) rotate(); });
})();

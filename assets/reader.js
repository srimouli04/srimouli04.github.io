// Progressive enhancement: native anchors and the full outline work without JS.
const exportButton = document.querySelector('[data-export-pdf]');
if (exportButton) {
  exportButton.hidden = false;
  exportButton.addEventListener('click', async () => {
    exportButton.disabled = true;
    // Let fonts and equation layout settle before opening the browser's PDF flow.
    try {
      await document.fonts?.ready;
      await window.MathJax?.startup?.promise;
    } catch {
      // An unavailable external font/math renderer must not block printing.
    }
    try { window.print(); } finally { exportButton.disabled = false; }
  });
}
const articleBody = document.querySelector('#article-body');
if (articleBody) {
  const progress = document.querySelector('[data-reading-progress]');
  const updateProgress = () => {
    const bounds = articleBody.getBoundingClientRect();
    const distance = bounds.height - window.innerHeight;
    const fraction = distance > 0 ? Math.min(1, Math.max(0, -bounds.top / distance)) : (bounds.top <= 0 ? 1 : 0);
    if (progress) progress.style.transform = `scaleX(${fraction})`;
  };
  let progressScheduled = false;
  const scheduleProgress = () => {
    if (progressScheduled) return;
    progressScheduled = true;
    window.requestAnimationFrame(() => { updateProgress(); progressScheduled = false; });
  };
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress);
  updateProgress();

  for (const pre of articleBody.querySelectorAll('pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    pre.tabIndex = 0;
    pre.setAttribute('role', 'region');
    pre.setAttribute('aria-label', 'Code block; scroll horizontally to view long lines');
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const label = document.createElement('span');
    const languageClass = `${pre.parentElement?.parentElement?.className || ''} ${code.className}`;
    label.textContent = languageClass.match(/language-([\w+-]+)/)?.[1]?.toUpperCase() || 'CODE';
    toolbar.append(label);
    if (navigator.clipboard?.writeText) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Copy code';
      button.setAttribute('aria-label', 'Copy code block');
      const status = document.createElement('span');
      status.className = 'reader-copy-status';
      status.setAttribute('role', 'status');
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          button.textContent = 'Copied';
          status.textContent = 'Code copied to clipboard.';
        } catch {
          button.textContent = 'Try again';
          status.textContent = 'Copy failed. Select the code to copy it manually.';
        }
        window.setTimeout(() => { button.textContent = 'Copy code'; status.textContent = ''; }, 2500);
      });
      toolbar.append(button, status);
    }
    pre.before(toolbar);
  }
}
const toc = document.querySelector('.article-toc');
if (toc) {
  const links = [...toc.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => ({
    link,
    heading: document.getElementById(decodeURIComponent(link.hash.slice(1))),
  })).filter(section => section.heading);
  const compact = window.matchMedia('(max-width: 1100px)');
  const adaptOutline = () => { toc.open = !compact.matches; };
  adaptOutline();
  compact.addEventListener('change', adaptOutline);
  // Desktop outline stays expanded; small screens use a sticky disclosure.
  toc.addEventListener('toggle', () => {
    if (!compact.matches && !toc.open) toc.open = true;
  });
  const summary = toc.querySelector('summary');
  for (const { link } of sections) {
    link.addEventListener('click', () => {
      if (compact.matches) {
        toc.open = false;
        summary.focus({ preventScroll: true });
      }
    });
  }
  let activeLink;
  let scheduled = false;
  const updateCurrentSection = () => {
    let current = sections[0];
    for (const section of sections) {
      if (section.heading.getBoundingClientRect().top > 130) break;
      current = section;
    }
    if (current && current.link !== activeLink) {
      if (activeLink) activeLink.removeAttribute('aria-current');
      current.link.setAttribute('aria-current', 'location');
      activeLink = current.link;
      if (!compact.matches) {
        const nav = toc.querySelector('nav');
        const linkBounds = activeLink.getBoundingClientRect();
        const navBounds = nav.getBoundingClientRect();
        if (linkBounds.top < navBounds.top || linkBounds.bottom > navBounds.bottom) {
          nav.scrollTop += linkBounds.top - navBounds.top - nav.clientHeight / 3;
        }
      }
    }
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(updateCurrentSection);
    }
  }, { passive: true });
  updateCurrentSection();
}

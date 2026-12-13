// Progressive enhancement: all articles and navigation work without JavaScript.
const search = document.querySelector('#article-search');
if (search) {
  const cards = [...document.querySelectorAll('[data-article]')];
  const status = document.querySelector('#search-status');
  const empty = document.querySelector('#search-empty');
  const filters = [...document.querySelectorAll('[data-kind-filters] button')];
  let activeKind = 'all';
  let page = 1;
  const pageSize = 9;
  const pagination = document.querySelector('[data-archive-pagination]');
  const previous = document.querySelector('[data-page-previous]');
  const next = document.querySelector('[data-page-next]');
  const pageStatus = document.querySelector('[data-page-status]');
  document.querySelector('[data-search-tools]').hidden = false;
  const filterGroup = document.querySelector('[data-kind-filters]');
  if (filterGroup) filterGroup.hidden = false;
  const filterArticles = () => {
    const terms = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matching = cards.filter(card => (activeKind === 'all' || card.dataset.kind === activeKind)
      && terms.every(term => card.dataset.search.includes(term)));
    const pages = Math.max(1, Math.ceil(matching.length / pageSize));
    page = Math.min(page, pages);
    const visible = new Set(matching.slice((page - 1) * pageSize, page * pageSize));
    for (const card of cards) card.hidden = !visible.has(card);
    status.textContent = `${matching.length} ${matching.length === 1 ? 'article' : 'articles'}${terms.length ? ' found' : ''}`;
    empty.hidden = matching.length !== 0;
    if (pagination) {
      pagination.hidden = pages <= 1;
      previous.disabled = page === 1;
      next.disabled = page === pages;
      pageStatus.textContent = `Page ${page} of ${pages}`;
    }
  };
  search.addEventListener('input', () => { page = 1; filterArticles(); });
  const movePage = delta => {
    page += delta;
    filterArticles();
    search.focus({ preventScroll: true });
    search.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  previous?.addEventListener('click', () => movePage(-1));
  next?.addEventListener('click', () => movePage(1));
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      activeKind = filter.dataset.kind;
      page = 1;
      for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
      filterArticles();
    });
  }
  const initialKind = new URLSearchParams(window.location.search).get('type');
  const initialFilter = filters.find(button => button.dataset.kind === initialKind);
  if (initialFilter) initialFilter.click();
  else filterArticles();
}

// Wide Markdown tables scroll locally rather than breaking the page on phones.
for (const table of document.querySelectorAll('.prose table')) {
  const wrapper = document.createElement('div');
  wrapper.className = 'table-scroll';
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', 'Scrollable data table');
  table.before(wrapper);
  wrapper.append(table);
}

// Tags live in the URL so a shared link, reload and browser history select the same results.
export function bindListFilter(
  selector: string,
  render: (tag: string, button: HTMLButtonElement) => void,
  sectionId?: string,
) {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(selector));
  const value = (button: HTMLButtonElement) => button.dataset.tag ?? button.dataset.filter ?? 'all';
  const all = buttons.find(button => value(button) === 'all');
  if (!all) return;

  const restore = () => {
    const tag = new URLSearchParams(location.search).get('tag');
    const selected = buttons.find(button => value(button) === tag || button.dataset.label === tag) ?? all;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    render(value(selected), selected);

    // Keep the active tag visible in a horizontally scrolling mobile filter bar.
    const bar = selected.parentElement;
    if (bar && bar.scrollWidth > bar.clientWidth) {
      const offset = selected.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      bar.scrollLeft += offset - (bar.clientWidth - selected.offsetWidth) / 2;
    }
  };

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const url = new URL(location.href);
      if (button === all) url.searchParams.delete('tag');
      else url.searchParams.set('tag', value(button));
      if (sectionId) url.hash = button === all ? '' : sectionId;
      if (url.href === location.href) return;
      history.pushState(null, '', url);
      restore();
    });
  });
  window.addEventListener('popstate', restore);
  restore();
}

export function bindTagFilters() {
  const cards = document.querySelectorAll<HTMLElement>('[data-tags]');
  const groups = document.querySelectorAll<HTMLElement>('[data-filter-group]');
  bindListFilter('button[data-tag]', tag => {
    cards.forEach(card => {
      card.hidden = tag !== 'all' && !card.dataset.tags?.split('|').includes(tag);
    });
    groups.forEach(group => {
      group.hidden = !group.querySelector('[data-tags]:not([hidden])');
    });
  });
}

function setGroupOpen(group: HTMLElement, open: boolean) {
  group.classList.toggle('is-open', open);
  group.querySelector('button[aria-controls]')?.setAttribute('aria-expanded', String(open));
  group.querySelector('[data-toc-sublist]')?.toggleAttribute('hidden', !open);
}

function initReadingNavigation() {
  const mobile = document.querySelector<HTMLDetailsElement>('[data-toc-mobile]');
  const sidebar = document.querySelector<HTMLElement>('[data-toc-sidebar]');
  const launcher = document.querySelector<HTMLButtonElement>('[data-toc-launcher]');
  const sheet = document.querySelector<HTMLDialogElement>('#toc-sheet');
  const progress = document.querySelector<HTMLElement>('[data-reading-progress]');
  const body = document.querySelector<HTMLElement>('[data-article-body]');
  const menu = mobile?.querySelector('nav');
  if (!mobile || !menu || !sidebar || !launcher || !sheet || !progress || !body) return;

  const groups = sidebar.querySelectorAll<HTMLElement>('[data-toc-group]');
  groups.forEach(group => {
    group.querySelector('button[aria-controls]')?.addEventListener('click', () => {
      const open = !group.classList.contains('is-open');
      group.dataset.manualOpen = String(open);
      setGroupOpen(group, open);
    });
  });

  const desktopLinks = new Map(Array.from(sidebar.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'),
    link => [link.hash, link]));
  const entries = Array.from(menu.querySelectorAll<HTMLAnchorElement>('[data-toc-link]')).flatMap(link => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    const desktop = desktopLinks.get(link.hash);
    if (!heading || !desktop) return [];
    const group = desktop.closest<HTMLElement>('[data-toc-group]');
    link.addEventListener('click', () => { mobile.open = false; });
    if (group) desktop.addEventListener('click', () => setGroupOpen(group, true));
    return [{ heading, link, desktop, group }];
  });
  if (!entries.length) return;

  launcher.addEventListener('click', () => {
    // Copy the current hierarchy without collapsing an open in-page menu.
    sheet.querySelector('nav')?.remove();
    sheet.append(menu.cloneNode(true));
    sheet.showModal();
    sheet.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'center' });
  });
  sheet.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('button, a')) {
      sheet.close();
    } else if (event.target === sheet) {
      const bounds = sheet.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) sheet.close();
    }
  });

  type Entry = typeof entries[number];
  let current: Entry | undefined;
  let wasCompact = false;
  const mark = (entry: Entry, active: boolean) => {
    for (const link of [entry.link, entry.desktop]) {
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  const update = () => {
    // Both menus follow document order. Read live positions so resizing and expanding
    // content cannot leave cached offsets stale.
    const pivot = innerHeight * 0.22;
    let low = 0;
    let high = entries.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (entries[mid].heading.getBoundingClientRect().top <= pivot) low = mid + 1;
      else high = mid;
    }
    const active = entries[Math.max(0, low - 1)];
    const compact = mobile.offsetWidth > 0;
    const showSidebar = wasCompact && !compact;
    wasCompact = compact;
    if (!compact && sheet.open) sheet.close();
    const showLauncher = compact && scrollY >= innerHeight && mobile.getBoundingClientRect().bottom <= 0;
    launcher.toggleAttribute('hidden', !showLauncher);
    progress.toggleAttribute('hidden', !compact);
    if (compact) {
      const distance = body.getBoundingClientRect().bottom + scrollY - innerHeight;
      const fraction = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
      progress.style.transform = `scaleX(${fraction})`;
    }
    if (current === active && !showSidebar) return;

    if (current) mark(current, false);
    mark(active, true);
    if (showSidebar || active.group !== current?.group) {
      groups.forEach(group => {
        if (group === active.group || group.dataset.manualOpen !== 'true') {
          setGroupOpen(group, group === active.group);
        }
      });
    }
    current = active;
    if (compact) return;
    const top = active.desktop.offsetTop;
    const bottom = top + active.desktop.offsetHeight;
    if (top < sidebar.scrollTop) sidebar.scrollTop = top;
    else if (bottom > sidebar.scrollTop + sidebar.clientHeight) sidebar.scrollTop = bottom - sidebar.clientHeight;
  };

  let frame = 0;
  const scheduleUpdate = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };
  update();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(body);
}

initReadingNavigation();

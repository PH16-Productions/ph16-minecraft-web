(() => {
  const LINK_CLASS = 'ph16-map-back-link';
  const SITE_TITLE = 'PH16 Minecraft Live Map';

  function normalizeTitle() {
    const current = document.title.trim();
    if (!current || current === 'BlueMap') {
      if (document.title !== SITE_TITLE) {
        document.title = SITE_TITLE;
      }
      return;
    }
    const match = /^BlueMap\s*[-–—]\s*(.+)$/i.exec(current);
    if (match) {
      const next = `${SITE_TITLE} \u2014 ${match[1]}`;
      if (document.title !== next) {
        document.title = next;
      }
    }
  }

  function observeTitle() {
    normalizeTitle();
    const titleEl = document.querySelector('head > title');
    if (titleEl) {
      const observer = new MutationObserver(normalizeTitle);
      observer.observe(titleEl, { childList: true, subtree: true, characterData: true });
    }
  }

  function applyFavicon() {
    for (const link of document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]')) {
      if (link.getAttribute('href')?.includes('assets/favicon-')) {
        link.remove();
      }
    }
    if (!document.querySelector('link[rel="icon"][href="/icon-192.png"]')) {
      const icon = document.createElement('link');
      icon.rel = 'icon';
      icon.type = 'image/png';
      icon.sizes = '192x192';
      icon.href = '/icon-192.png';
      document.head.appendChild(icon);
    }
  }

  function mountBackLink() {
    if (document.querySelector('.' + LINK_CLASS)) {
      return;
    }

    const link = document.createElement('a');
    link.href = '/';
    link.className = LINK_CLASS;
    link.setAttribute('aria-label', 'Back to PH16 Minecraft Server info');

    const icon = document.createElement('img');
    icon.src = '/icon-192.png';
    icon.alt = '';
    icon.width = 18;
    icon.height = 18;

    const label = document.createElement('span');
    label.textContent = '\u2190 PH16 Server Info';

    link.append(icon, label);
    document.body.appendChild(link);
  }

  function init() {
    applyFavicon();
    observeTitle();
    mountBackLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

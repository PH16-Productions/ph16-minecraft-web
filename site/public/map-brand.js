(() => {
  const LINK_CLASS = 'ph16-map-back-link';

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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBackLink, { once: true });
  } else {
    mountBackLink();
  }
})();

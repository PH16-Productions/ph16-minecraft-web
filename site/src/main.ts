const API_TIMEOUT_MS = 10_000;

async function fetchServerMetadata(elm: HTMLElement, endpoint: string): Promise<void> {
  const progress = document.createElement('progress');
  progress.setAttribute('aria-label', 'Loading');
  elm.replaceChildren(progress);

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`/api/${endpoint}`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) {
      elm.textContent = 'Unknown';
      return;
    }
    const value = (await response.text()).trim();
    elm.textContent = value || 'Unknown';
  } catch {
    elm.textContent = 'Unknown';
  } finally {
    window.clearTimeout(timeoutId);
  }
}

for (const elm of document.querySelectorAll<HTMLElement>('[data-api]')) {
  const endpoint = elm.dataset.api;
  if (endpoint) {
    void fetchServerMetadata(elm, endpoint);
  }
}

const bannerQuery = window.matchMedia('(min-width: 1000px)');
let bannerLoaded = false;

async function maybeLoadBanner(): Promise<void> {
  if (bannerLoaded || !bannerQuery.matches) {
    return;
  }
  bannerLoaded = true;
  try {
    const { initBanner } = await import('./banner');
    await initBanner();
  } catch {
    // Keep the static banner.png fallback visible if WebGL or model loading fails.
  }
}

void maybeLoadBanner();
bannerQuery.addEventListener('change', () => {
  void maybeLoadBanner();
});

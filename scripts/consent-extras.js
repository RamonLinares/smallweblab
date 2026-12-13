(() => {
  const id = document.querySelector('meta[name="google-analytics-id"]').content;
  const key = 'quiremark.analyticsConsent.' + id;
  const root = document.documentElement;
  const modal = document.querySelector('[data-consent-modal]');
  const opener = document.querySelector('[data-open-consent]');

  // Revoking storage stops new writes. Expire this property's existing GA4
  // cookies too, including a previous visit with a stored rejection.
  function clearAnalyticsCookies() {
    if (root.dataset.analyticsConsent !== 'denied') return;
    const domains = ['', '; Domain=' + location.hostname];
    if (location.hostname.endsWith('.smallweblab.com')) domains.push('; Domain=smallweblab.com');
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of domains) {
        try {
          document.cookie = name + '=; Max-Age=0; Path=/' + domain;
        } catch {
          // Cookie access can be disabled in an embedded or restricted browser.
          return;
        }
      }
    }
  }

  new MutationObserver(clearAnalyticsCookies).observe(root, {
    attributes: true, attributeFilter: ['data-analytics-consent']
  });
  clearAnalyticsCookies();
  // A visitor can withdraw a saved grant while the tag is still downloading.
  document.querySelector('script[src*="googletagmanager.com/gtag/js"]')
    ?.addEventListener('load', clearAnalyticsCookies, { once: true });

  // Let Quiremark apply a choice made in another tab to its own state and tag.
  // Setting the same stored value again does not dispatch another storage event.
  function syncChoice() {
    let choice;
    try { choice = localStorage.getItem(key); } catch { return; }
    if (choice === root.dataset.analyticsConsent) return;
    if (choice === 'denied' || choice === 'granted') {
      const action = choice === 'granted' ? 'accept' : 'decline';
      modal.querySelector('[data-consent-action="' + action + '"]').click();
    }
  }
  window.addEventListener('storage', event => {
    if (event.key === key) syncChoice();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) syncChoice();
  });

  // Prevent a consent choice from also starting a game or playing a note.
  for (const control of [modal, opener]) {
    for (const type of ['click', 'pointerdown', 'mousedown', 'touchstart', 'keydown', 'keyup']) {
      control.addEventListener(type, event => {
        if (event.key !== 'Escape') event.stopPropagation();
      });
    }
  }
})();

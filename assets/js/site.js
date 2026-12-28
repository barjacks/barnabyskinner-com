(function () {
  var STORAGE_KEY = 'bs_lang';

  function getUrlLang() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'en' || q === 'de') {
        return q;
      }
    } catch (_) {}
    return null;
  }

  function getStoredLang() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'de') {
        return stored;
      }
    } catch (_) {}
    return null;
  }

  function resolveLang() {
    var q = getUrlLang();
    if (q) {
      return q;
    }
    var stored = getStoredLang();
    if (stored) {
      return stored;
    }
    var nav = (navigator.language || '').toLowerCase();
    return nav.indexOf('de') === 0 ? 'de' : 'en';
  }

  function syncUrlAfterSelection(normalized, saved) {
    try {
      var url = new URL(window.location.href);
      if (!url.searchParams.has('lang')) {
        return;
      }
      if (saved) {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', normalized);
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {
      // Ignore history API errors in restricted environments (e.g. file://).
    }
  }

  function syncLocalNavLinks(lang) {
    if (window.location.protocol !== 'file:') {
      return;
    }
    var links = document.querySelectorAll('a[data-nav-link]');
    for (var i = 0; i < links.length; i += 1) {
      var rawHref = links[i].getAttribute('data-base-href') || links[i].getAttribute('href');
      if (!rawHref) {
        continue;
      }
      if (!links[i].getAttribute('data-base-href')) {
        links[i].setAttribute('data-base-href', rawHref.split('?')[0]);
      }
      var base = links[i].getAttribute('data-base-href');
      var parts = base.split('#');
      var hash = parts.length > 1 ? '#' + parts[1] : '';
      links[i].setAttribute('href', parts[0] + '?lang=' + lang + hash);
    }
  }

  function syncLocalizedAttributes(normalized) {
    var titleEl = document.querySelector('title[data-title-en][data-title-de]');
    if (titleEl) {
      var nextTitle = titleEl.getAttribute('data-title-' + normalized);
      if (nextTitle) {
        document.title = nextTitle;
      }
    }

    var ariaEls = document.querySelectorAll('[data-aria-label-en][data-aria-label-de]');
    for (var i = 0; i < ariaEls.length; i += 1) {
      var nextLabel = ariaEls[i].getAttribute('data-aria-label-' + normalized);
      if (nextLabel) {
        ariaEls[i].setAttribute('aria-label', nextLabel);
      }
    }

    var altEls = document.querySelectorAll('[data-alt-en][data-alt-de]');
    for (var j = 0; j < altEls.length; j += 1) {
      var nextAlt = altEls[j].getAttribute('data-alt-' + normalized);
      if (nextAlt) {
        altEls[j].setAttribute('alt', nextAlt);
      }
    }
  }

  function applyLang(lang, persist) {
    var normalized = lang === 'de' ? 'de' : 'en';
    document.documentElement.dataset.lang = normalized;
    document.documentElement.lang = normalized;

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i += 1) {
      var btn = buttons[i];
      var isActive = btn.getAttribute('data-set-lang') === normalized;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    syncLocalizedAttributes(normalized);
    syncLocalNavLinks(normalized);

    if (persist) {
      var saved = false;
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
        saved = window.localStorage.getItem(STORAGE_KEY) === normalized;
      } catch (_) {
        // Ignore storage errors.
      }
      syncUrlAfterSelection(normalized, saved);
    }
  }

  function fallbackCopy(email) {
    var ta = document.createElement('textarea');
    ta.value = email;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy') === true;
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function setupCopyButtons() {
    var copyBtns = document.querySelectorAll('[data-copy-email]');
    for (var i = 0; i < copyBtns.length; i += 1) {
      copyBtns[i].addEventListener('click', function () {
        var btn = this;
        var email = btn.getAttribute('data-copy-email') || '';
        if (!email) {
          return;
        }
        var statusEl = document.querySelector('[data-copy-status]');

        var announce = function (succeeded) {
          var isDe = document.documentElement.dataset.lang === 'de';
          if (succeeded) {
            btn.classList.add('is-copied');
            btn.setAttribute('data-copied', 'true');
            if (btn._copyTimer) {
              window.clearTimeout(btn._copyTimer);
            }
            btn._copyTimer = window.setTimeout(function () {
              btn.classList.remove('is-copied');
              btn.removeAttribute('data-copied');
              btn._copyTimer = null;
            }, 1800);
          }

          if (statusEl) {
            var message = succeeded
              ? (isDe ? 'E-Mail-Adresse in die Zwischenablage kopiert.' : 'Email address copied to clipboard.')
              : (isDe ? 'E-Mail-Adresse konnte nicht kopiert werden.' : 'Could not copy email address.');
            statusEl.textContent = '';
            if (statusEl._statusTimer) {
              window.clearTimeout(statusEl._statusTimer);
            }
            statusEl._statusTimer = window.setTimeout(function () {
              statusEl.textContent = message;
              statusEl._statusTimer = null;
            }, 20);
          }
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(
            function () {
              announce(true);
            },
            function () {
              announce(fallbackCopy(email));
            }
          );
        } else {
          announce(fallbackCopy(email));
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var urlLang = getUrlLang();
    var storedLang = getStoredLang();
    if (urlLang && !storedLang) {
      try {
        window.localStorage.setItem(STORAGE_KEY, urlLang);
      } catch (_) {}
    }

    applyLang(resolveLang(), false);

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].addEventListener('click', function () {
        applyLang(this.getAttribute('data-set-lang'), true);
      });
    }

    setupCopyButtons();
  });

  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) {
      return;
    }
    var stored = getStoredLang();
    if (stored && stored !== document.documentElement.dataset.lang) {
      applyLang(stored, false);
      syncUrlAfterSelection(stored, true);
    }
  });

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY && (event.newValue === 'en' || event.newValue === 'de')) {
      applyLang(event.newValue, false);
    }
  });
})();

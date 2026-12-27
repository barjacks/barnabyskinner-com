(function () {
  var STORAGE_KEY = 'bs_lang';

  function resolveLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get('lang');
      if (q === 'en' || q === 'de') {
        return q;
      }
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'de') {
        return stored;
      }
    } catch (_) {
      // Ignore storage or URL errors in restricted environments.
    }
    var nav = (navigator.language || '').toLowerCase();
    return nav.indexOf('de') === 0 ? 'de' : 'en';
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

    syncLocalNavLinks(normalized);

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage errors.
      }
    }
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
        var done = function () {
          btn.classList.add('is-copied');
          btn.setAttribute('data-copied', 'true');
          var isDe = document.documentElement.dataset.lang === 'de';
          var origHtml = btn.getAttribute('data-orig-html') || btn.innerHTML;
          if (!btn.getAttribute('data-orig-html')) {
            btn.setAttribute('data-orig-html', origHtml);
          }
          btn.textContent = isDe ? 'Kopiert' : 'Copied';
          window.setTimeout(function () {
            btn.classList.remove('is-copied');
            btn.removeAttribute('data-copied');
            btn.innerHTML = btn.getAttribute('data-orig-html') || origHtml;
          }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(done).catch(done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = email;
          ta.setAttribute('readonly', '');
          ta.style.position = 'absolute';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
          } catch (_) {}
          document.body.removeChild(ta);
          done();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(resolveLang(), false);

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].addEventListener('click', function () {
        applyLang(this.getAttribute('data-set-lang'), true);
      });
    }

    setupCopyButtons();
  });
})();

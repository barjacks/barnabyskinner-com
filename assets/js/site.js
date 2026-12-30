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
    var rootPrefix = '';
    var scriptEl = document.querySelector('script[src*="assets/js/site.js"]');
    if (scriptEl) {
      var scriptSrc = scriptEl.getAttribute('src') || '';
      var idx = scriptSrc.indexOf('assets/js/site.js');
      if (idx > 0) {
        rootPrefix = scriptSrc.slice(0, idx);
      }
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
      var path = parts[0];
      if (path.charAt(0) === '/') {
        path = rootPrefix + path.slice(1) + (path.charAt(path.length - 1) === '/' ? 'index.html' : '');
      }
      var hash = parts.length > 1 ? '#' + parts[1] : '';
      links[i].setAttribute('href', path + '?lang=' + lang + hash);
    }
  }

  function getFeedbackStatusText(key, lang) {
    var isDe = lang === 'de';
    if (key === 'success') {
      return isDe
        ? 'Vielen Dank — Ihre Nachricht wurde gesendet.'
        : 'Thank you — your message has been sent.';
    }
    if (key === 'empty') {
      return isDe
        ? 'Bitte geben Sie vor dem Senden eine Nachricht ein.'
        : 'Please enter a message before sending.';
    }
    if (key === 'unconfigured') {
      return isDe
        ? 'Formspree ist noch nicht verbunden — ersetzen Sie YOUR_FORM_ID in contact/index.html durch Ihre Formspree-Form-ID, um den Versand zu aktivieren.'
        : 'Formspree is not connected yet — replace YOUR_FORM_ID in contact/index.html with your Formspree form ID to activate delivery.';
    }
    return isDe
      ? 'Ihre Nachricht konnte gerade nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie direkt an barnaby.skinner@nzz.ch.'
      : 'Could not send your message right now. Please try again or email barnaby.skinner@nzz.ch directly.';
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

    var placeholderEls = document.querySelectorAll('[data-placeholder-en][data-placeholder-de]');
    for (var k = 0; k < placeholderEls.length; k += 1) {
      var nextPlaceholder = placeholderEls[k].getAttribute('data-placeholder-' + normalized);
      if (nextPlaceholder) {
        placeholderEls[k].setAttribute('placeholder', nextPlaceholder);
      }
    }

    var feedbackLangInput = document.querySelector('[data-feedback-lang]');
    if (feedbackLangInput) {
      feedbackLangInput.value = normalized;
    }

    var feedbackStatus = document.querySelector('[data-feedback-status]');
    if (feedbackStatus && feedbackStatus.dataset.statusKey) {
      feedbackStatus.textContent = getFeedbackStatusText(feedbackStatus.dataset.statusKey, normalized);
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

  function setupFeedbackForm() {
    var form = document.querySelector('[data-feedback-form]');
    if (!form) {
      return;
    }

    var subjectInput = form.querySelector('[data-feedback-subject]');
    var langInput = form.querySelector('[data-feedback-lang]');
    var submitBtn = form.querySelector('[data-feedback-submit]');
    var statusEl = form.querySelector('[data-feedback-status]');
    var messageInput = form.querySelector('#feedback-message');
    var topicInputs = form.querySelectorAll('input[name="topic"]');

    function syncSubject() {
      if (!subjectInput) {
        return;
      }
      var checked = form.querySelector('input[name="topic"]:checked');
      var topic = checked ? checked.value : 'Site feedback';
      subjectInput.value = '[barnabyskinner.com] ' + topic;
    }

    function setStatus(key, variant) {
      if (!statusEl) {
        return;
      }
      statusEl.classList.remove('form-status--success', 'form-status--error', 'form-status--info');
      if (!key) {
        delete statusEl.dataset.statusKey;
        statusEl.textContent = '';
        return;
      }
      statusEl.dataset.statusKey = key;
      if (variant) {
        statusEl.classList.add('form-status--' + variant);
      }
      var currentLang = document.documentElement.dataset.lang === 'de' ? 'de' : 'en';
      statusEl.textContent = getFeedbackStatusText(key, currentLang);
    }

    for (var i = 0; i < topicInputs.length; i += 1) {
      topicInputs[i].addEventListener('change', syncSubject);
    }
    syncSubject();

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (submitBtn && submitBtn.disabled) {
        return;
      }

      if (messageInput && !messageInput.value.trim()) {
        setStatus('empty', 'error');
        messageInput.focus();
        return;
      }

      var action = form.getAttribute('action') || '';
      if (!action || action.indexOf('YOUR_FORM_ID') !== -1) {
        setStatus('unconfigured', 'info');
        return;
      }

      syncSubject();
      if (langInput) {
        langInput.value = document.documentElement.dataset.lang === 'de' ? 'de' : 'en';
      }

      var formData = new FormData(form);
      var rawEmail = formData.get('email');
      if (typeof rawEmail === 'string' && !rawEmail.trim()) {
        formData.delete('email');
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('is-submitting');
      }
      setStatus('', '');

      var finish = function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-submitting');
        }
      };

      window.fetch(action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      }).then(
        function (response) {
          if (response.ok) {
            form.reset();
            syncSubject();
            if (langInput) {
              langInput.value = document.documentElement.dataset.lang === 'de' ? 'de' : 'en';
            }
            setStatus('success', 'success');
          } else {
            setStatus('error', 'error');
          }
          finish();
        },
        function () {
          setStatus('error', 'error');
          finish();
        }
      );
    });
  }

  function setupVideoEntries() {
    var entries = document.querySelectorAll('[data-video-entry]');
    if (!entries.length) {
      return;
    }

    function setExpanded(entry, expanded) {
      var toggles = entry.querySelectorAll('[data-video-toggle]');
      for (var i = 0; i < toggles.length; i += 1) {
        toggles[i].setAttribute('aria-expanded', expanded ? 'true' : 'false');
      }
    }

    function closeEntry(entry, restoreFocus) {
      var stage = entry.querySelector('[data-video-stage]');
      var embed = entry.querySelector('[data-video-embed]');
      entry.classList.remove('is-video-open');
      if (stage) {
        stage.setAttribute('hidden', '');
      }
      if (embed) {
        embed.innerHTML = '';
      }
      setExpanded(entry, false);
      if (restoreFocus) {
        var primary = entry.querySelector('[data-video-primary-trigger]');
        if (primary) {
          primary.focus();
        }
      }
    }

    function openEntry(entry) {
      var openEntries = document.querySelectorAll('[data-video-entry].is-video-open');
      for (var i = 0; i < openEntries.length; i += 1) {
        if (openEntries[i] !== entry) {
          closeEntry(openEntries[i], false);
        }
      }

      var videoId = entry.getAttribute('data-video-id') || '';
      var videoTitle = entry.getAttribute('data-video-title') || 'Video';
      var stage = entry.querySelector('[data-video-stage]');
      var embed = entry.querySelector('[data-video-embed]');
      if (!videoId || !stage || !embed) {
        return;
      }

      var iframe = document.createElement('iframe');
      iframe.setAttribute('src', 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0');
      iframe.setAttribute('title', videoTitle);
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('allowfullscreen', '');

      embed.innerHTML = '';
      embed.appendChild(iframe);
      stage.removeAttribute('hidden');
      entry.classList.add('is-video-open');
      setExpanded(entry, true);
    }

    for (var i = 0; i < entries.length; i += 1) {
      (function (entry) {
        var toggles = entry.querySelectorAll('[data-video-toggle]');
        for (var j = 0; j < toggles.length; j += 1) {
          toggles[j].addEventListener('click', function () {
            if (entry.classList.contains('is-video-open')) {
              closeEntry(entry, true);
            } else {
              openEntry(entry);
            }
          });
        }

        var closeBtn = entry.querySelector('[data-video-close]');
        if (closeBtn) {
          closeBtn.addEventListener('click', function () {
            closeEntry(entry, true);
          });
        }
      })(entries[i]);
    }

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') {
        return;
      }
      var openEntries = document.querySelectorAll('[data-video-entry].is-video-open');
      for (var i = 0; i < openEntries.length; i += 1) {
        closeEntry(openEntries[i], true);
      }
    });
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
    setupFeedbackForm();
    setupVideoEntries();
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

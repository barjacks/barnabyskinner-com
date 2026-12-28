(function () {
  try {
    var q = new URLSearchParams(window.location.search).get('lang');
    var stored = window.localStorage.getItem('bs_lang');
    var nav = (navigator.language || '').toLowerCase();
    var lang = (q === 'en' || q === 'de') ? q : ((stored === 'en' || stored === 'de') ? stored : (nav.indexOf('de') === 0 ? 'de' : 'en'));
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang;
  } catch (_) {}
})();

// Video page: language switch for texts, posters and recordings. The posters open the recording in a new
// tab. Without JavaScript they link directly to the English recording.
(function () {
  // TEMPORARY: recordings from the specman.videos checkout next to this repository.
  // Replace by the final hosting location. Works when the page is opened as a local file.
  var VIDEO_BASE = '../specman.videos/';
  var STORAGE_KEY = 'specman-video-language';
  var LANGUAGES = ['en', 'de'];

  var root = document.documentElement;
  var cards = document.querySelectorAll('.video-card');
  var buttons = document.querySelectorAll('[data-lang-button]');
  var language = initialLanguage();

  function initialLanguage() {
    var stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    if (LANGUAGES.indexOf(stored) >= 0) {
      return stored;
    }
    return (navigator.language || '').toLowerCase().indexOf('de') === 0 ? 'de' : 'en';
  }

  function videoUrl(id) {
    return VIDEO_BASE + id + '/' + id + '.' + language + '-final.mp4';
  }

  function applyLanguage() {
    root.setAttribute('data-lang', language);
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.langButton === language));
    });
    cards.forEach(function (card) {
      var id = card.dataset.video;
      card.querySelector('img').src = 'assets/videos/' + id + '.' + language + '.jpg';
      card.querySelector('a.video-thumb').href = videoUrl(id);
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      language = button.dataset.langButton;
      try {
        localStorage.setItem(STORAGE_KEY, language);
      } catch (e) {}
      applyLanguage();
    });
  });
  applyLanguage();
})();

// Click on a diagram of the gallery: it zooms from its place to a large view. Without JavaScript the
// link simply opens the image.
(function () {
  var links = document.querySelectorAll('.gallery a.zoom');
  if (links.length === 0 || !window.HTMLDialogElement) {
    return;
  }

  var dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  var image = document.createElement('img');
  var caption = document.createElement('p');
  dialog.append(image, caption);
  document.body.appendChild(dialog);

  var thumbnail = null;
  var closing = false;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAX_ENLARGEMENT = 2;
  var VIEWPORT_SHARE_WIDTH = 0.94;
  var VIEWPORT_SHARE_HEIGHT = 0.8;

  function sizeToViewport() {
    var scale = Math.min(
      MAX_ENLARGEMENT,
      VIEWPORT_SHARE_WIDTH * window.innerWidth / thumbnail.naturalWidth,
      VIEWPORT_SHARE_HEIGHT * window.innerHeight / thumbnail.naturalHeight);
    image.style.width = Math.round(thumbnail.naturalWidth * scale) + 'px';
  }

  function zoomFrames() {
    var from = thumbnail.getBoundingClientRect();
    var to = image.getBoundingClientRect();
    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    var scale = from.width / to.width;
    return [
      { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + scale + ')', opacity: 0.4 },
      { transform: 'none', opacity: 1 }
    ];
  }

  function animate(reverse, done) {
    if (reducedMotion) {
      done();
      return;
    }
    var frames = zoomFrames();
    if (reverse) {
      frames.reverse();
    }
    var animation = image.animate(frames, { duration: 240, easing: 'ease-out' });
    animation.onfinish = done;
  }

  function open(link) {
    thumbnail = link.querySelector('img');
    image.alt = thumbnail.alt;
    caption.textContent = link.parentElement.querySelector('figcaption').textContent;
    image.src = link.href;
    sizeToViewport();
    dialog.showModal();
    image.decode().catch(function () {}).then(function () {
      animate(false, function () {});
    });
  }

  function close() {
    if (closing) {
      return;
    }
    closing = true;
    animate(true, function () {
      dialog.close();
    });
  }

  dialog.addEventListener('close', function () {
    closing = false;
  });
  dialog.addEventListener('click', close);

  links.forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      open(link);
    });
  });
})();

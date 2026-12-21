// Share one player per page and load media only when a visitor requests it.
(() => {
  const dialog = document.querySelector('.portfolio-video');
  const title = dialog.querySelector('h2');
  const video = dialog.querySelector('video');
  const quality = dialog.querySelector('select');
  const error = dialog.querySelector('[role="status"]');
  let base;
  let opener;

  function loadEdition() {
    const position = video.currentTime;
    const playing = !video.paused && !video.ended;
    error.hidden = true;
    video.src = base + '-' + quality.value + '.mp4';
    if (position > 0) video.currentTime = position;
    if (playing) video.play().catch(() => { /* The native controls remain available. */ });
  }

  document.querySelectorAll('button[data-video]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      base = 'assets/portfolio/videos/' + button.dataset.video;
      title.textContent = button.dataset.videoTitle || button.closest('article').querySelector('h4').textContent;
      video.poster = base + '.png';
      const captions = document.createElement('track');
      captions.kind = 'captions';
      captions.srclang = 'en';
      captions.label = 'English';
      captions.src = base + '.vtt';
      video.append(captions);
      loadEdition();
      dialog.showModal();
      if (button.matches('.example-preview')) {
        video.play().catch(() => { /* Native controls remain available. */ });
      }
    });
  });

  quality.addEventListener('change', loadEdition);
  video.addEventListener('error', () => { error.hidden = !dialog.open; });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.replaceChildren();
    video.load();
    opener.focus({ preventScroll: true });
  });
})();

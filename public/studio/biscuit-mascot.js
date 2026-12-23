(() => {
  const button = document.getElementById('biscuit-play');
  const video = document.getElementById('biscuit-reaction');
  const label = document.getElementById('biscuit-play-label');
  if (!button || !video || !label) return;
  function update(playing) {
    label.textContent = playing ? 'Pause Biscuit' : 'Play Biscuit';
    button.setAttribute('aria-label', playing ? 'Pause Biscuit' : "Play Biscuit's cough and sneeze");
  }
  button.addEventListener('click', () => {
    if (!video.paused) { video.pause(); return; }
    video.play().catch(() => { label.textContent = 'Try playing Biscuit again'; });
  });
  video.addEventListener('play', () => update(true));
  video.addEventListener('pause', () => update(false));
  video.addEventListener('ended', () => { video.load(); update(false); });
  // Make one autoplay attempt on page load; respect browser and reduced-motion settings.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && video.paused) {
    video.play().catch(() => update(false));
  }
})();

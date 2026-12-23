(() => {
  const button = document.getElementById('biscuit-play');
  const video = document.getElementById('biscuit-reaction');
  const label = document.getElementById('biscuit-play-label');
  if (!button || !video || !label) return;
  function update(playing) {
    label.textContent = playing ? 'Pause Biscuit' : 'Play Biscuit';
    button.setAttribute('aria-label', playing ? 'Pause Biscuit' : "Play Biscuit's cough and sneeze");
  }
  let autoAttempted = false;
  let observer;
  button.addEventListener('click', () => {
    autoAttempted = true;
    observer?.disconnect();
    if (!video.paused) { video.pause(); return; }
    video.play().catch(() => { label.textContent = 'Try playing Biscuit again'; });
  });
  video.addEventListener('play', () => update(true));
  video.addEventListener('pause', () => update(false));
  video.addEventListener('ended', () => { video.load(); update(false); });
  // Try once, when Biscuit is visible. Never mute/retry to bypass autoplay settings.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      if (autoAttempted || !entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.25)) return;
      autoAttempted = true;
      observer.disconnect();
      if (video.paused) video.play().catch(() => update(false));
    }, { threshold: 0.25 });
    observer.observe(button);
  }
})();

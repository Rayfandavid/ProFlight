(() => {
  const heading = document.querySelector('.masked-heading');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!heading) return;
  const video = heading.querySelector('video');
  const updatePlayback = () => {
    if (!video) return;
    if (reducedMotion.matches) {
      video.pause();
      heading.classList.remove('has-video');
    } else {
      video.muted = true;
      video.play().catch(() => heading.classList.remove('has-video'));
    }
  };
  if (video) {
    video.addEventListener('playing', () => heading.classList.add('has-video'));
    video.addEventListener('error', () => heading.classList.remove('has-video'));
    reducedMotion.addEventListener('change', updatePlayback);
    updatePlayback();
  }
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    heading.classList.add('reveal-ready');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      heading.classList.add('is-revealing');
      observer.disconnect();
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    observer.observe(heading.parentElement);
  }

  if (reducedMotion.matches) return;

  if (!window.matchMedia('(pointer: fine)').matches) return;
  heading.addEventListener('pointermove', (event) => {
    const bounds = heading.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    heading.style.setProperty('--video-x', `${(x - 0.5) * 3}%`);
    heading.style.setProperty('--video-y', `${(y - 0.5) * 3}%`);
  });
  heading.addEventListener('pointerleave', () => {
    heading.style.removeProperty('--video-x');
    heading.style.removeProperty('--video-y');
  });
})();

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const helmetPhoto = document.querySelector('.helmet-photo');
const helmetStage = document.querySelector('.helmet-stage');
const helmetViewCount = document.querySelector('.helmet-view-count');
const chapterButtons = document.querySelectorAll('.story-chapter');
const storyCaption = document.getElementById('story-caption');
const helmetViews = [
  'https://poc-images.b-cdn.net/182_PC10521-8420-1-zlqk5bd8b.jpg?auto=format&q=80&w=1920',
  'https://poc-images.b-cdn.net/182_PC10521-8420-2-sb8b865xi.jpg?auto=format&q=80&w=1920',
  'https://poc-images.b-cdn.net/182_PC10521-8420-3-d7wb4ir1g.jpg?auto=format&q=80&w=1920',
  'https://poc-images.b-cdn.net/182_PC10521-8420-4-dup3odymd.jpg?auto=format&q=80&w=1920'
];
const helmetViewAlts = helmetViews.map((_, index) =>
  `POC Kortal Race MIPS helmet in Uranium Black Matt and Hydrogen White, product view ${index + 1} of 4.`
);
let activeHelmetView = 0;
const storyCopy = {
  form: 'A clean outer contour gives the concept its composed, purposeful character.',
  air: 'Openings are considered as part of the silhouette, letting the form read as one flowing study.',
  fit: 'The concept treats the meeting of shell and rider as part of the overall shape.'
};

function showHelmetView(index) {
  if (!helmetPhoto) return;
  activeHelmetView = (index + helmetViews.length) % helmetViews.length;
  helmetPhoto.classList.add('is-changing');
  window.setTimeout(() => {
    helmetPhoto.onload = () => helmetPhoto.classList.remove('is-changing');
    helmetPhoto.onerror = () => helmetPhoto.classList.remove('is-changing');
    helmetPhoto.alt = helmetViewAlts[activeHelmetView];
    helmetPhoto.src = helmetViews[activeHelmetView];
  }, reduceMotion ? 0 : 110);
  if (helmetViewCount) helmetViewCount.textContent = `${String(activeHelmetView + 1).padStart(2, '0')} / 04`;
}

document.querySelectorAll('.helmet-view-button').forEach((button) => {
  button.addEventListener('click', () => showHelmetView(activeHelmetView + Number(button.dataset.viewStep)));
});

if (helmetPhoto && helmetStage) {
  let dragStartX = null;
  helmetPhoto.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragStartX = event.clientX;
  });
  helmetPhoto.addEventListener('pointerup', (event) => {
    if (dragStartX === null) return;
    const distance = event.clientX - dragStartX;
    dragStartX = null;
    if (Math.abs(distance) < 35) return;
    showHelmetView(activeHelmetView + (distance < 0 ? 1 : -1));
  });
  helmetPhoto.addEventListener('pointercancel', () => { dragStartX = null; });
}

chapterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    chapterButtons.forEach((chapter) => {
      const active = chapter === button;
      chapter.classList.toggle('is-active', active);
      chapter.setAttribute('aria-pressed', String(active));
    });

    if (storyCaption) {
      storyCaption.textContent = storyCopy[button.dataset.story] || '';
      storyCaption.style.animation = 'none';
      void storyCaption.offsetWidth;
      storyCaption.style.animation = '';
    }

    showHelmetView(Number(button.dataset.view) || 0);
  });
});

const revealItems = document.querySelectorAll('[data-reveal]');

// Scrolling adds speed to the statement's continuous horizontal marquee.
const rideStatement = document.querySelector('.statement');
if (!reduceMotion && rideStatement) {
  let speedFrame = 0;
  let lastScrollY = window.scrollY;
  let lastScrollAt = performance.now();
  let scrollSpeed = 1;
  let scrollVelocity = 0;

  const updateRideSpeed = (now) => {
    const sinceScroll = now - lastScrollAt;
    const targetSpeed = sinceScroll < 120 ? Math.min(4.5, 1 + Math.abs(scrollVelocity) / 650) : 1;
    scrollSpeed += (targetSpeed - scrollSpeed) * 0.12;
    if (Math.abs(targetSpeed - scrollSpeed) < 0.015) scrollSpeed = targetSpeed;

    rideStatement.style.setProperty('--ride-duration', `${24 / scrollSpeed}s`);

    if (sinceScroll < 120 || scrollSpeed !== 1) {
      speedFrame = window.requestAnimationFrame(updateRideSpeed);
    } else {
      speedFrame = 0;
    }
  };

  window.addEventListener('scroll', () => {
    const now = performance.now();
    const elapsed = Math.max(16, now - lastScrollAt);
    const delta = window.scrollY - lastScrollY;
    scrollVelocity = delta / elapsed * 1000;
    lastScrollY = window.scrollY;
    lastScrollAt = now;
    if (!speedFrame) speedFrame = window.requestAnimationFrame(updateRideSpeed);
  }, { passive: true });
}

if (!reduceMotion && 'IntersectionObserver' in window && revealItems.length) {
  document.documentElement.classList.add('motion-ready');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });

  revealItems.forEach((item) => revealObserver.observe(item));
}

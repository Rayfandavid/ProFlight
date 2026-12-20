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

const statement = document.querySelector('.statement');
if (statement && !reduceMotion && 'IntersectionObserver' in window) {
  statement.classList.add('marquee-ready');
  const statementObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    statement.classList.add('marquee-started');
    observer.disconnect();
  }, { threshold: 0.15 });
  statementObserver.observe(statement);
}


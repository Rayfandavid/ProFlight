(() => {
  const section = document.querySelector('.tile-closing');
  const windowEl = section?.querySelector('.tile-window');
  if (!section || !windowEl) return;
  const wall = windowEl.querySelector('.tile-wall');
  const columns = Array.from(wall.children);
  [1, 0].forEach((index) => {
    const copy = columns[index].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    wall.append(copy);
  });
  // Extend each repeating strip so the tilted viewport never exposes its end.
  windowEl.querySelectorAll('.tile-set').forEach((set) => {
    Array.from(set.children).forEach((tile) => {
      const copy = tile.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      set.append(copy);
    });
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let targetX = 0, targetY = 0, x = 0, y = 0, frame = 0;
  function update() {
    x += (targetX - x) * .075;
    y += (targetY - y) * .075;
    windowEl.style.setProperty('--tile-x', `${x.toFixed(2)}px`);
    windowEl.style.setProperty('--tile-y', `${y.toFixed(2)}px`);
    if (Math.abs(targetX - x) > .05 || Math.abs(targetY - y) > .05) {
      frame = requestAnimationFrame(update);
    } else frame = 0;
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = section.getBoundingClientRect();
    targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 42;
    targetY = ((event.clientY - bounds.top) / bounds.height - .5) * 32;
    wake();
  });
  section.addEventListener('pointerleave', () => {
    targetX = targetY = 0;
    wake();
  });
})();

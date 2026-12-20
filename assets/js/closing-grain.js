// A continuous photographic surface with a fine, cursor-driven grain ripple.
(() => {
  const section = document.querySelector('.closing');
  const photo = section?.querySelector('.closing-photo');
  const canvas = section?.querySelector('.closing-particles');
  if (!section || !photo || !canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  let base, patch, width, height, scale = 1, frame = 0, previous = null;
  let resizeTimer, visible = false, strength = 0;
  const target = { x: 0, y: 0 };
  const cursor = { x: 0, y: 0 };
  let inside = false;

  function build() {
    const bounds = section.getBoundingClientRect();
    if (!photo.naturalWidth || !bounds.width || !bounds.height) return;
    scale = Math.min(1, 1500 / bounds.width);
    width = Math.max(1, Math.round(bounds.width * scale));
    height = Math.max(1, Math.round(bounds.height * scale));
    canvas.width = width;
    canvas.height = height;
    const zoom = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    const sw = width / zoom, sh = height / zoom;
    const posX = innerWidth <= 480 ? .61 : innerWidth <= 800 ? .65 : .64;
    const posY = innerWidth <= 800 ? .5 : .48;
    ctx.drawImage(photo, (photo.naturalWidth - sw) * posX,
      (photo.naturalHeight - sh) * posY, sw, sh, 0, 0, width, height);
    base = ctx.getImageData(0, 0, width, height);
    const data = base.data;
    // Keep the photograph continuous. Fine luminance grain avoids a visible dot grid.
    let seed = 73421;
    for (let i = 0; i < data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const luminance = data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722;
      const grain = ((seed >>> 24) / 255 - .5) * 15;
      const value = Math.max(0, Math.min(255, luminance + grain));
      data[i] = data[i + 1] = data[i + 2] = value;
    }
    ctx.putImageData(base, 0, 0);
    previous = null;
    section.classList.add('particles-active');
  }

  function animate(time) {
    frame = 0;
    if (!visible || !base) return;
    if (previous) {
      ctx.putImageData(base, 0, 0, previous.x, previous.y, previous.w, previous.h);
      previous = null;
    }
    strength += ((inside ? 1 : 0) - strength) * .12;
    cursor.x += (target.x - cursor.x) * .22;
    cursor.y += (target.y - cursor.y) * .22;
    if (strength < .015 && !inside) {
      strength = 0;
      return;
    }
    const radius = 115 * scale;
    const x0 = Math.max(0, Math.floor(cursor.x - radius));
    const y0 = Math.max(0, Math.floor(cursor.y - radius));
    const x1 = Math.min(width, Math.ceil(cursor.x + radius));
    const y1 = Math.min(height, Math.ceil(cursor.y + radius));
    const w = x1 - x0, h = y1 - y0;
    if (w > 0 && h > 0) {
      if (!patch || patch.width !== w || patch.height !== h) patch = ctx.createImageData(w, h);
      const out = patch.data, src = base.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + x0 - cursor.x, dy = y + y0 - cursor.y;
          const falloff = Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
          const amount = falloff * falloff * strength;
          const wave = Math.sin(dy * .075 + time * .004);
          const sx = Math.max(0, Math.min(width - 1, Math.round(x + x0 + amount * (dx * .22 + wave * 5 * scale))));
          const sy = Math.max(0, Math.min(height - 1, Math.round(y + y0 + amount * dy * .2)));
          const from = (sy * width + sx) * 4, to = (y * w + x) * 4;
          const noise = (((Math.imul(x + x0, 73856093) ^ Math.imul(y + y0 + Math.floor(time / 60), 19349663)) >>> 0) % 256) / 255;
          const value = Math.max(0, Math.min(255, src[from] + (noise - .5) * 85 * amount));
          out[to] = out[to + 1] = out[to + 2] = value;
          out[to + 3] = 255;
        }
      }
      ctx.putImageData(patch, x0, y0);
      previous = { x: x0, y: y0, w, h };
    }
    frame = requestAnimationFrame(animate);
  }

  function wake() {
    if (visible && base && !frame) frame = requestAnimationFrame(animate);
  }
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = section.getBoundingClientRect();
    target.x = (event.clientX - bounds.left) * scale;
    target.y = (event.clientY - bounds.top) * scale;
    if (!inside && !strength) {
      cursor.x = target.x;
      cursor.y = target.y;
    }
    inside = true;
    wake();
  });
  section.addEventListener('pointerleave', () => { inside = false; wake(); });
  const setVisible = (value) => {
    visible = value;
    if (visible) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      inside = false;
      strength = 0;
      if (base) ctx.putImageData(base, 0, 0);
      previous = null;
    }
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting)).observe(section);
  } else setVisible(true);
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 150);
  });
  if (photo.complete) build();
  else photo.addEventListener('load', build, { once: true });
})();

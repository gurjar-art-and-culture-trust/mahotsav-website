/* Drives the hero mela scene. The mouse (or the scroll position on touch screens) shifts its depth layers
   through CSS variables. Animations stop while the scene is off screen or when the visitor pauses them. */
const DEPTH = 1;

document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
  new IntersectionObserver(([entry]) => {
    el.toggleAttribute('data-offscreen', !entry?.isIntersecting);
  }).observe(el);

  const button = el.querySelector<HTMLButtonElement>('[data-scene-pause]');
  let paused = false;
  button?.addEventListener('click', () => {
    paused = !paused;
    el.toggleAttribute('data-paused', paused);
    const label = paused ? 'एनिमेशन चलाएँ' : 'एनिमेशन रोकें';
    button.setAttribute('aria-label', label);
    button.title = label;
    if (paused) aim(0, 0);
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hasMouse = matchMedia('(hover: hover) and (pointer: fine)');
  const target = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };
  let frame = 0;

  const tick = () => {
    now.x += (target.x - now.x) * 0.07;
    now.y += (target.y - now.y) * 0.07;
    const settled = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.002;
    if (settled) Object.assign(now, target);
    el.style.setProperty('--mx', now.x.toFixed(4));
    el.style.setProperty('--my', now.y.toFixed(4));
    frame = settled ? 0 : requestAnimationFrame(tick);
  };
  function aim(x: number, y: number) {
    const limit = (v: number) => (reduced.matches || paused ? 0 : Math.max(-1, Math.min(1, v)) * DEPTH);
    target.x = limit(x);
    target.y = limit(y);
    if (!frame) frame = requestAnimationFrame(tick);
  }

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    },
    { passive: true },
  );
  addEventListener(
    'scroll',
    () => {
      if (hasMouse.matches) return;
      const box = el.getBoundingClientRect();
      const p = -box.top / box.height;
      aim(p, p);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => aim(0, 0));
  reduced.addEventListener('change', () => aim(0, 0));
});

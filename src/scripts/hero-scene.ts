/* Drives the hero mela scene. The mouse, or tilting the phone, shifts its depth layers and turns the statue
   through CSS variables (on touch screens without a motion sensor, the scroll position does it).
   iPhones ask before sharing tilt, so there a small phone button asks for it once.
   Animations stop while the scene is off screen or when the visitor pauses them. */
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
  /* Phone tilt: left-right (gamma) turns the statue, forward-back (beta, from the first reading) lifts it. */
  let tilting = false;
  let rest: number | null = null;
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma === null || e.beta === null) return;
    tilting = true;
    rest ??= e.beta;
    aim(e.gamma / 22, (e.beta - rest) / 22);
  };
  type Permission = { requestPermission?: () => Promise<'granted' | 'denied'> };
  const ask = (window.DeviceOrientationEvent as unknown as Permission | undefined)?.requestPermission;
  const tiltButton = el.querySelector<HTMLButtonElement>('[data-scene-tilt]');
  if (!hasMouse.matches && 'DeviceOrientationEvent' in window) {
    if (ask && tiltButton) {
      tiltButton.hidden = false;
      tiltButton.addEventListener('click', () => {
        ask
          .call(DeviceOrientationEvent)
          .then((answer) => {
            if (answer === 'granted') addEventListener('deviceorientation', onTilt);
          })
          .catch(() => undefined)
          .finally(() => (tiltButton.hidden = true));
      });
    } else addEventListener('deviceorientation', onTilt);
  }

  addEventListener(
    'scroll',
    () => {
      if (hasMouse.matches || tilting) return;
      const box = el.getBoundingClientRect();
      const p = -box.top / box.height;
      aim(p, p);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => aim(0, 0));
  reduced.addEventListener('change', () => aim(0, 0));
});

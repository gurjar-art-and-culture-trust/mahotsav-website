/* People rails (Key Speakers, Organisers). Each track holds its cards twice. Without JS a CSS animation
   slides it by half its width for ever. With JS this script drives it instead, so it can also be dragged:
   grab a rail with the mouse (or swipe it on a phone), throw it, and it carries on drifting after a beat.
   The drift stops while the pointer is over a rail, while a card inside has focus, while the section's
   button is pressed, and while the rail is off screen. Under reduced motion the CSS turns the rails into
   plain scrolling rows and this script leaves them alone. */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The section's pause button. */
document.querySelectorAll<HTMLButtonElement>('[data-rails-toggle]').forEach((btn) => {
  const section = btn.closest('section');
  const label = btn.querySelector<HTMLElement>('[data-rails-label]');
  if (!section || !label) return;
  btn.addEventListener('click', () => {
    const paused = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(paused));
    section.toggleAttribute('data-rails-paused', paused);
    label.textContent = (paused ? btn.dataset.play : btn.dataset.pause) ?? '';
  });
});

if (!reduce) {
  document.querySelectorAll<HTMLElement>('.rail').forEach((rail) => {
    const track = rail.querySelector<HTMLElement>('.rail__track');
    const section = rail.closest('section');
    if (!track || !section) return;

    /* Speed from the track's --dur (the no-JS animation's length), so both drift at the same pace. The
       second Key Speakers rail runs the other way and a quarter slower, as in CSS. */
    const back = track.classList.contains('rail__track--back');
    const seconds = (parseFloat(getComputedStyle(track).getPropertyValue('--dur')) || 60) * (back ? 1.25 : 1);
    const dir = back ? 1 : -1;
    let half = track.scrollWidth / 2;
    let offset = back ? -half / 2 : 0;
    let velocity = 0; // px per ms, after a throw
    let hover = false;
    let visible = true;
    let dragging = false;
    let resumeAt = 0;
    let last = performance.now();

    rail.classList.add('is-driven');

    const wrap = (): void => {
      if (half <= 0) return;
      offset %= half;
      if (offset > 0) offset -= half;
    };
    const paint = (): void => {
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
    };

    const tick = (now: number): void => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (!half) half = track.scrollWidth / 2;
      if (!dragging) {
        if (Math.abs(velocity) > 0.01) {
          /* Glide after a throw, slowing down. */
          offset += velocity * dt;
          velocity *= Math.pow(0.94, dt / 16);
          resumeAt = now + 900;
        } else {
          velocity = 0;
          const held = hover || rail.matches(':focus-within') || section.hasAttribute('data-rails-paused') || now < resumeAt;
          if (!held) offset += (dir * half * dt) / (seconds * 1000);
        }
        wrap();
        paint();
      }
      if (visible) requestAnimationFrame(tick);
    };

    /* Drag with mouse, pen or finger. Vertical page scrolling on phones still works (touch-action: pan-y). */
    let startX = 0;
    let startOffset = 0;
    let lastX = 0;
    let lastT = 0;
    let moved = false;
    rail.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      velocity = 0;
      startX = lastX = e.clientX;
      startOffset = offset;
      lastT = e.timeStamp;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add('is-dragging');
    });
    rail.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      offset = startOffset + dx;
      const dtMove = e.timeStamp - lastT;
      if (dtMove > 0) velocity = (e.clientX - lastX) / dtMove;
      lastX = e.clientX;
      lastT = e.timeStamp;
      wrap();
      paint();
    });
    const end = (e: PointerEvent): void => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove('is-dragging');
      if (rail.hasPointerCapture(e.pointerId)) rail.releasePointerCapture(e.pointerId);
      /* A throw only if the pointer was still moving when it let go. */
      if (e.timeStamp - lastT > 80) velocity = 0;
      velocity = Math.max(-3, Math.min(3, velocity));
      resumeAt = performance.now() + 900;
    };
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', end);
    /* A drag is not a click on whatever link sits under the pointer. */
    rail.addEventListener(
      'click',
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    rail.addEventListener('dragstart', (e) => e.preventDefault());
    rail.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') hover = true;
    });
    rail.addEventListener('pointerleave', () => {
      hover = false;
    });

    addEventListener('resize', () => {
      const ratio = half ? offset / half : 0;
      half = track.scrollWidth / 2;
      offset = ratio * half;
    });

    /* Only run while on screen. */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        const was = visible;
        visible = entries.some((en) => en.isIntersecting);
        if (visible && !was) {
          last = performance.now();
          requestAnimationFrame(tick);
        }
      }).observe(rail);
    }
    paint();
    requestAnimationFrame(tick);
  });
}

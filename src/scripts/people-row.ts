/* People rows (Key Speakers, Organisers): a row of cards that scrolls sideways.
   - Arrows in the section's head move it a few cards at a time. Each greys out (disabled) at its end of
     the row, so you can see when there is nothing more that way.
   - Touch screens swipe it natively; a mouse can drag it (grab and pull), and it settles on a card.
   - It plays itself: the first move comes soon after the row is on screen, then one card every few
     seconds, back to the start after the last. It pauses while it is pressed or dragged, while it has
     keyboard focus, while it is off screen or the tab is hidden, and for a short while after someone
     swipes, drags or scrolls it sideways or uses the arrows. Scrolling the page up or down over it does not
     count. It does not play for people who ask for reduced motion.
   Every move goes to an exact card position, the same places the CSS snaps to (each card's slot is square,
   so its layout position is its snap position), so the script and the browser's snapping never disagree. */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FIRST_MOVE = 900; // ms after the row comes on screen before the first automatic step
const PLAY_EVERY = 2600; // ms between automatic steps
const RESUME_AFTER = 3500; // ms of quiet after someone moves the row before it plays again
const DRAG_START = 6; // px a mouse must move before a press becomes a drag
const SETTLE_MAX = 900; // ms to wait for a settle before snapping is switched back on anyway
const EDGE = 2; // px from either end that counts as being at that end

document.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
  const track = row.querySelector<HTMLElement>('.people-row__track');
  /* The row is itself a <section>, so look for the arrows from its parent up. */
  const section = row.parentElement?.closest('section');
  const prev = section?.querySelector<HTMLButtonElement>('[data-row-prev]');
  const next = section?.querySelector<HTMLButtonElement>('[data-row-next]');
  if (!track) return;
  const cards = Array.from(track.children) as HTMLElement[];
  if (cards.length < 2) return;

  const padLeft = (): number => parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
  const maxScroll = (): number => row.scrollWidth - row.clientWidth;
  const behavior = (): ScrollBehavior => (reduce ? 'auto' : 'smooth');
  /* Scroll positions that put each card on the snap line, the first at 0; the last few clamp to the end. */
  const positions = (): number[] => {
    const max = maxScroll();
    const first = cards[0]!.offsetLeft;
    return cards.map((c) => Math.min(c.offsetLeft - first, max));
  };
  /* How many whole cards fit on screen: the arrows move that many, at least one. */
  const perView = (): number => {
    const step = cards[1]!.offsetLeft - cards[0]!.offsetLeft;
    return step > 0 ? Math.max(1, Math.floor((row.clientWidth - padLeft()) / step)) : 1;
  };
  /* Where the row is heading: the target of a move still under way, else where it is. Lets quick
     repeated clicks add up instead of each starting from the middle of the last animation. */
  let aim: number | null = null;
  let aimAt = 0;
  /* A glide takes well under a second; an older aim is stale (something else moved the row since). */
  const from = (): number => (aim !== null && performance.now() - aimAt < 1000 ? aim : row.scrollLeft);
  const moveTo = (left: number): void => {
    aim = reduce ? null : left;
    aimAt = performance.now();
    row.scrollTo({ left, behavior: behavior() });
    updateArrows();
  };
  row.addEventListener('scrollend', () => {
    aim = null;
    updateArrows();
  });

  /* Move by `count` cards forward (dir 1) or back (dir -1). Arrows stop at the ends; autoplay (wrap)
     goes back to the start after the last card. */
  const go = (dir: 1 | -1, count = 1, wrap = false): void => {
    const now = from();
    const max = maxScroll();
    const pos = positions();
    if (dir > 0) {
      if (now >= max - EDGE) {
        if (wrap) moveTo(0);
        return;
      }
      const i = pos.findIndex((p) => p > now + EDGE);
      moveTo(pos[Math.min(i + count - 1, pos.length - 1)]!);
    } else {
      if (now <= EDGE) return;
      let i = 0;
      pos.forEach((p, k) => {
        if (p < now - EDGE) i = k;
      });
      moveTo(pos[Math.max(i - count + 1, 0)]!);
    }
  };

  /* --- Arrow states: each is disabled at its end of the row ---------------------------------------- */
  function updateArrows(): void {
    if (!prev || !next) return;
    const at = from();
    const max = maxScroll();
    const atStart = at <= EDGE;
    const atEnd = at >= max - EDGE;
    /* If the arrow with keyboard focus is about to be disabled, hand focus to the other one. */
    const active = document.activeElement;
    if (atStart && active === prev && !atEnd) next.focus();
    if (atEnd && active === next && !atStart) prev.focus();
    prev.disabled = atStart;
    next.disabled = atEnd;
  }
  let arrowFrame = 0;
  row.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(arrowFrame);
      arrowFrame = requestAnimationFrame(updateArrows);
    },
    { passive: true },
  );
  addEventListener('resize', updateArrows);
  addEventListener('load', updateArrows);
  updateArrows();

  /* --- Autoplay ------------------------------------------------------------------------------------ */
  let timer = 0;
  let onScreen = false;
  let focused = false;
  let pressed = false;
  let dragging = false;
  let fingerDown = false;
  let fingerMoved = false;
  let quietUntil = 0;

  const canPlay = (): boolean =>
    !reduce && onScreen && !focused && !pressed && !dragging && !fingerDown && document.visibilityState === 'visible';

  const schedule = (delay = PLAY_EVERY): void => {
    clearTimeout(timer);
    if (!canPlay()) return;
    const wait = Math.max(delay, quietUntil - Date.now());
    timer = window.setTimeout(() => {
      if (canPlay()) go(1, 1, true);
      schedule();
    }, wait);
  };
  /* Someone moved the row themselves: hold off for a short while. */
  const touched = (): void => {
    quietUntil = Date.now() + RESUME_AFTER;
    schedule();
  };

  new IntersectionObserver(
    ([entry]) => {
      const was = onScreen;
      onScreen = !!entry?.isIntersecting;
      /* Coming on screen: start soon, not a whole step later. */
      if (onScreen && !was) schedule(FIRST_MOVE);
      else schedule();
    },
    { threshold: 0.3 },
  ).observe(row);
  document.addEventListener('visibilitychange', () => schedule(FIRST_MOVE));

  /* Pause for keyboard focus only: a mouse click on an arrow also focuses it, and that should not stop it. */
  section?.addEventListener('focusin', (e) => {
    focused = (e.target as HTMLElement).matches(':focus-visible');
    schedule();
  });
  section?.addEventListener('focusout', () => {
    focused = false;
    schedule(FIRST_MOVE);
  });

  /* A finger on the row holds autoplay. Only a sideways swipe (the row itself scrolled) counts as moving
     it; a finger that just scrolls the page up or down over the row lets autoplay carry on. */
  row.addEventListener(
    'touchstart',
    () => {
      fingerDown = true;
      fingerMoved = false;
      aim = null;
      clearTimeout(timer);
    },
    { passive: true },
  );
  row.addEventListener(
    'scroll',
    () => {
      if (fingerDown) fingerMoved = true;
    },
    { passive: true },
  );
  const fingerUp = (): void => {
    if (!fingerDown) return;
    fingerDown = false;
    if (fingerMoved) touched();
    else schedule();
  };
  row.addEventListener('touchend', fingerUp, { passive: true });
  row.addEventListener('touchcancel', fingerUp, { passive: true });
  /* Wheel and trackpad: only a sideways scroll counts, not the page scrolling past. */
  row.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      aim = null;
      touched();
    },
    { passive: true },
  );
  row.addEventListener('keydown', touched);

  /* --- Arrows -------------------------------------------------------------------------------------- */
  prev?.addEventListener('click', () => {
    if (dragging) return;
    touched();
    go(-1, perView());
  });
  next?.addEventListener('click', () => {
    if (dragging) return;
    touched();
    go(1, perView());
  });

  /* --- Mouse drag (touch screens already swipe natively) ------------------------------------------- */
  let startX = 0;
  let startScroll = 0;
  let moved = false;
  let pointerId = -1;
  /* Each settle gets a number; a new press makes any earlier settle's late callbacks do nothing. */
  let settleId = 0;

  const snapBackOn = (): void => {
    row.classList.remove('is-dragging');
    dragging = false;
    touched();
  };

  /* Snapping fights a drag, so it is off while dragging. On release the row glides to a card and only
     then is snapping switched back on, when it has nothing left to move. */
  const settle = (): void => {
    const id = ++settleId;
    const now = row.scrollLeft;
    const pos = positions();
    /* Go to the card the drag was heading for, not just the nearest, so a short pull still moves. */
    let target: number;
    if (now < startScroll) {
      target = 0;
      pos.forEach((p) => {
        if (p <= now + 1) target = p;
      });
    } else {
      target = pos.find((p) => p >= now - 1) ?? maxScroll();
    }
    row.scrollTo({ left: target, behavior: behavior() });
    const started = performance.now();
    const check = (): void => {
      if (id !== settleId) return; // a new press took over
      if (Math.abs(row.scrollLeft - target) < 1 || performance.now() - started > SETTLE_MAX) {
        row.scrollTo({ left: target, behavior: 'instant' });
        snapBackOn();
        return;
      }
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  };

  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    settleId++; // cancel a settle still running from the last drag
    /* Stop any glide under way (autoplay, arrows, the last settle) so the drag starts from where it is. */
    row.scrollTo({ left: row.scrollLeft, behavior: 'instant' });
    aim = null;
    pressed = true;
    moved = false;
    pointerId = e.pointerId;
    startX = e.clientX;
    startScroll = row.scrollLeft;
    schedule();
  });
  row.addEventListener('pointermove', (e) => {
    if (!pressed || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    if (!moved) {
      if (Math.abs(dx) < DRAG_START) return;
      moved = true;
      dragging = true;
      row.classList.add('is-dragging');
      try {
        row.setPointerCapture(pointerId);
      } catch {
        /* the pointer is already gone; the drag still works without capture */
      }
      getSelection()?.removeAllRanges();
    }
    row.scrollLeft = startScroll - dx;
  });
  const release = (e: PointerEvent): void => {
    if (!pressed || e.pointerId !== pointerId) return;
    pressed = false;
    if (row.hasPointerCapture(pointerId)) row.releasePointerCapture(pointerId);
    if (moved) settle();
    else if (row.classList.contains('is-dragging')) snapBackOn();
    else schedule();
  };
  row.addEventListener('pointerup', release);
  row.addEventListener('pointercancel', release);
  /* A drag must not count as a click on whatever it ended over, and images must not ghost-drag. */
  row.addEventListener(
    'click',
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    },
    true,
  );
  row.addEventListener('dragstart', (e) => e.preventDefault());

  schedule();
});

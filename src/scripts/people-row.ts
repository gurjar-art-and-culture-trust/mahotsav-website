/* People rows (Key Speakers, Organisers) and the sponsors' and donors' rails: a row of cards that scrolls
   sideways. The cards are the children of `.people-row__track`, or of `[data-row-track]`.
   - It glides on its own, slowly and without stopping, and loops (leftwards; `data-row-dir="back"` glides
     the other way, for the second of two rails): copies of the cards follow the last
     one (hidden from screen readers and the keyboard), and when the row has moved one full set along it
     jumps back by exactly that much, which looks the same, so it never reaches an end.
   - It pauses while the mouse is over it, while it is pressed or dragged, while it has keyboard focus,
     while it is off screen or the tab is hidden, and for a short while after someone swipes, drags or
     scrolls it sideways or uses the arrows. Scrolling the page up or down over it does not count. It picks
     up speed gently when it starts again.
   - Arrows in the section's head move it a few cards at a time, either way, round the loop.
   - Touch screens swipe it natively; a mouse can drag it (grab and pull), round the loop either way.
   For people who ask for reduced motion it does not glide or loop: the cards snap into place, the arrows
   go to exact card positions and grey out (disabled) at the ends, and a mouse drag settles on a card. */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEED = 40; // px a second while gliding
const RAMP = 800; // ms to reach full speed after a pause
const RESUME_AFTER = 3500; // ms of quiet after someone moves the row before it glides again
const DRAG_START = 6; // px a mouse must move before a press becomes a drag
const SETTLE_MAX = 900; // ms to wait for a settle before snapping is switched back on anyway
const EDGE = 2; // px from either end that counts as being at that end

document.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
  const track = row.querySelector<HTMLElement>('.people-row__track, [data-row-track]');
  const glide = row.dataset.rowDir === 'back' ? -1 : 1;
  /* The row is itself a <section>, so look for the arrows from its parent up. */
  const section = row.parentElement?.closest('section');
  const prev = section?.querySelector<HTMLButtonElement>('[data-row-prev]');
  const next = section?.querySelector<HTMLButtonElement>('[data-row-next]');
  if (!track) return;
  const cards = Array.from(track.children) as HTMLElement[];
  if (cards.length < 2) return;

  /* What holds the glide (see "The glide" below). */
  let onScreen = false;
  let hovered = false;
  let focused = false;
  let pressed = false;
  let dragging = false;
  let fingerDown = false;
  let fingerMoved = false;

  /* --- The loop: copies of the cards after the real ones ------------------------------------------- */
  const loop = !reduce;
  /* Every card in the track, copies included: the arrows can stop on any of them. */
  let items = cards;
  /* How far the row moves before the picture repeats: from the first card to its first copy. */
  let loopWidth = 0;
  const addSet = (): void => {
    cards.forEach((card) => {
      const copy = card.cloneNode(true) as HTMLElement;
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      track.append(copy);
    });
    items = Array.from(track.children) as HTMLElement[];
  };
  const measure = (): void => {
    if (!loop) return;
    if (items.length === cards.length) addSet();
    loopWidth = items[cards.length]!.offsetLeft - cards[0]!.offsetLeft;
    if (loopWidth <= 0) return; // not laid out (hidden): try again on the next resize
    /* Copies enough to scroll two full sets past the start on the widest screen this could get. */
    const widest = Math.max(row.clientWidth, screen.width, innerWidth);
    while (track.scrollWidth - widest < 2 * loopWidth) addSet();
  };
  /* The same picture, one or more whole sets back: the row is always shown somewhere in its first set. */
  const wrapped = (left: number): number => (loopWidth > 0 ? ((left % loopWidth) + loopWidth) % loopWidth : left);
  if (loop) {
    row.classList.add('is-looping');
    measure();
  }

  const padLeft = (): number => parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
  const maxScroll = (): number => row.scrollWidth - row.clientWidth;
  const behavior = (): ScrollBehavior => (reduce ? 'auto' : 'smooth');
  /* Scroll positions that put each card on the snap line, the first at 0; the last few clamp to the end. */
  const positions = (): number[] => {
    const max = maxScroll();
    const first = items[0]!.offsetLeft;
    return items.map((c) => Math.min(c.offsetLeft - first, max));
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
  /* Jump back into the first set (it looks the same), unless someone is still holding the row. */
  const rewind = (): void => {
    if (!loop || pressed || fingerDown) return;
    const left = wrapped(row.scrollLeft);
    if (Math.abs(left - row.scrollLeft) > 1) row.scrollTo({ left, behavior: 'instant' });
  };
  row.addEventListener('scrollend', () => {
    /* An arrow's move is still on its way (this is the end of the jump round the loop it started with):
       leave it be, or the rewind would stop it where it is. */
    if (aim !== null && performance.now() - aimAt < 1000 && Math.abs(row.scrollLeft - aim) > 1) return;
    aim = null;
    rewind();
    updateArrows();
  });

  /* Move by `count` cards forward (dir 1) or back (dir -1). Without the loop they stop at the ends. */
  const go = (dir: 1 | -1, count = 1): void => {
    let now = from();
    const max = maxScroll();
    if (loop && dir < 0 && now < loopWidth) {
      /* Back round the loop: go to the same picture one set on, then back from there, so there is always
         room to go back, even from the first card. */
      row.scrollTo({ left: row.scrollLeft + loopWidth, behavior: 'instant' });
      now += loopWidth;
    }
    const pos = positions();
    if (dir > 0) {
      if (now >= max - EDGE) return;
      const i = pos.findIndex((p) => p > now + EDGE);
      if (i >= 0) moveTo(pos[Math.min(i + count - 1, pos.length - 1)]!);
    } else {
      if (now <= EDGE) return;
      let i = 0;
      pos.forEach((p, k) => {
        if (p < now - EDGE) i = k;
      });
      moveTo(pos[Math.max(i - count + 1, 0)]!);
    }
  };

  /* --- Arrow states: without the loop, each is disabled at its end of the row ---------------------- */
  function updateArrows(): void {
    if (!prev || !next) return;
    if (loop) {
      prev.disabled = false;
      next.disabled = false;
      return;
    }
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
  const refit = (): void => {
    measure();
    rewind();
    updateArrows();
  };
  addEventListener('resize', refit);
  addEventListener('load', refit);
  updateArrows();

  /* --- The glide ----------------------------------------------------------------------------------- */
  let quietUntil = 0;
  let wake = 0;
  let frame = 0;
  let began = 0;
  let last = 0;
  /* Where the glide has the row, to a fraction of a pixel: some browsers round scrollLeft to whole pixels,
     and at this speed that would lose most of every step. */
  let at = 0;

  const canPlay = (): boolean =>
    loop && onScreen && !hovered && !focused && !pressed && !dragging && !fingerDown && document.visibilityState === 'visible';

  const stop = (): void => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const step = (t: number): void => {
    if (!canPlay()) return stop();
    frame = requestAnimationFrame(step);
    const dt = Math.min(t - last, 250); // a long gap (a stall, a busy tab) is not a leap
    last = t;
    /* Something else moved the row (a swipe, the arrows): carry on from where it is now. */
    if (Math.abs(row.scrollLeft - at) > 2) at = row.scrollLeft;
    at = wrapped(at + (glide * SPEED * Math.min(1, (t - began) / RAMP) * dt) / 1000);
    row.scrollLeft = at;
  };
  const play = (): void => {
    clearTimeout(wake);
    if (!canPlay()) return stop();
    const wait = quietUntil - Date.now();
    if (wait > 0) {
      stop();
      wake = window.setTimeout(play, wait);
      return;
    }
    if (frame) return;
    began = last = performance.now();
    at = row.scrollLeft;
    frame = requestAnimationFrame(step);
  };
  /* Someone moved the row themselves: hold off for a short while. */
  const touched = (): void => {
    quietUntil = Date.now() + RESUME_AFTER;
    play();
  };

  new IntersectionObserver(
    ([entry]) => {
      onScreen = !!entry?.isIntersecting;
      play();
    },
    { threshold: 0.3 },
  ).observe(row);
  document.addEventListener('visibilitychange', play);

  /* A mouse resting on the row holds it still, so a card can be read. */
  row.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovered = true;
    play();
  });
  row.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovered = false;
    play();
  });

  /* Pause for keyboard focus only: a mouse click on an arrow also focuses it, and that should not stop it. */
  section?.addEventListener('focusin', (e) => {
    focused = (e.target as HTMLElement).matches(':focus-visible');
    play();
  });
  section?.addEventListener('focusout', () => {
    focused = false;
    play();
  });

  /* A finger on the row holds it. Only a sideways swipe (the row itself scrolled) counts as moving it; a
     finger that just scrolls the page up or down over the row lets the glide carry on. */
  row.addEventListener(
    'touchstart',
    () => {
      fingerDown = true;
      fingerMoved = false;
      aim = null;
      play();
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
    else play();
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

  const endDrag = (): void => {
    row.classList.remove('is-dragging');
    dragging = false;
    rewind();
    touched();
  };

  /* Without the loop the row snaps to cards, and snapping fights a drag, so it is off while dragging. On
     release the row glides to a card and only then is snapping switched back on, when it has nothing left
     to move. The looping row does not snap: it just stays where it is let go. */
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
        endDrag();
        return;
      }
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  };

  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    settleId++; // cancel a settle still running from the last drag
    /* Stop any move under way (the glide, the arrows, the last settle) so the drag starts from where it is. */
    row.scrollTo({ left: row.scrollLeft, behavior: 'instant' });
    aim = null;
    pressed = true;
    moved = false;
    pointerId = e.pointerId;
    startX = e.clientX;
    startScroll = row.scrollLeft;
    play();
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
    /* Round the loop: keep the drag inside the first set, whichever way it goes. */
    const left = startScroll - dx;
    if (loop) startScroll += wrapped(left) - left;
    row.scrollLeft = startScroll - dx;
  });
  const release = (e: PointerEvent): void => {
    if (!pressed || e.pointerId !== pointerId) return;
    pressed = false;
    if (row.hasPointerCapture(pointerId)) row.releasePointerCapture(pointerId);
    if (moved) {
      if (loop) endDrag();
      else settle();
    } else if (row.classList.contains('is-dragging')) endDrag();
    else play();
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

  play();
});

/* People rows (Key Speakers, Organisers): a still row of cards that scrolls sideways, swiped on a phone.
   The arrow buttons in the section's head move it a screenful at a time on bigger screens, and grey out
   at either end. */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
  const section = row.closest('section');
  const prev = section?.querySelector<HTMLButtonElement>('[data-row-prev]');
  const next = section?.querySelector<HTMLButtonElement>('[data-row-next]');
  if (!prev || !next) return;

  const step = (dir: number): void => {
    row.scrollBy({ left: dir * row.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
  };
  const update = (): void => {
    prev.disabled = row.scrollLeft <= 4;
    next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
  };

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  row.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
});

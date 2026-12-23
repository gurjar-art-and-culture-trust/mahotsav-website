/* Face strips (Key Speakers, Organisers). Each face is a link to the person's profile; with JS a tap opens
   it large in the section's viewer (FaceView.astro) instead, and the arrows step through the strip.
   A modified click (new tab, new window) still follows the link. */

document.querySelectorAll<HTMLDialogElement>('[data-face-view]').forEach((view) => {
  const section = view.closest('section');
  if (!section) return;
  const faces = [...section.querySelectorAll<HTMLAnchorElement>('a[data-face]')];
  const pic = view.querySelector<HTMLElement>('[data-face-pic]');
  const cat = view.querySelector<HTMLElement>('[data-face-cat]');
  const name = view.querySelector<HTMLElement>('[data-face-name]');
  const role = view.querySelector<HTMLElement>('[data-face-role]');
  const link = view.querySelector<HTMLAnchorElement>('[data-face-link]');
  if (!faces.length || !pic || !cat || !name || !role || !link) return;

  /* The viewer's photo joins the page on the first open, so a closed viewer holds no empty <img>. */
  const img = new Image(400, 500);
  img.decoding = 'async';
  let at = 0;

  const show = (i: number): void => {
    at = (i + faces.length) % faces.length;
    const face = faces[at]!;
    const d = face.dataset;
    img.src = d.faceImg ?? '';
    if (!img.isConnected) pic.append(img);
    img.alt = d.faceName ?? '';
    name.textContent = d.faceName ?? '';
    cat.textContent = d.faceCat ?? '';
    cat.hidden = !d.faceCat;
    role.textContent = d.faceRole ?? '';
    role.hidden = !d.faceRole;
    link.href = face.href;
    /* Warm the next photo so the arrow feels instant. */
    const next = faces[(at + 1) % faces.length]!.dataset.faceImg;
    if (next) new Image().src = next;
  };

  faces.forEach((face, i) => {
    face.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      show(i);
      view.showModal();
    });
  });

  view.querySelector('[data-face-prev]')?.addEventListener('click', () => show(at - 1));
  view.querySelector('[data-face-next]')?.addEventListener('click', () => show(at + 1));
  view.querySelector('[data-face-close]')?.addEventListener('click', () => view.close());
  /* A tap on the dim backdrop closes it; so does Escape (the dialog's own). */
  view.addEventListener('click', (e) => {
    if (e.target === view) view.close();
  });
  view.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  /* Back on the face that was open, so keyboard users keep their place. */
  view.addEventListener('close', () => faces[at]?.focus());
});

import { qs, qsa } from '../utils/dom.js';

/* Galeria ampliada: setas do teclado, botões e toque fora para fechar. */
export function initGallery() {
  const dialog = qs('#lightbox');
  const image = qs('img', dialog);
  const caption = qs('figcaption', dialog);
  const triggers = qsa('[data-photo]');
  let index = 0;

  const show = (next) => {
    index = (next + triggers.length) % triggers.length;
    const source = qs('img', triggers[index]);
    image.src = source.src;
    image.alt = source.alt;
    image.width = source.getAttribute('width');
    image.height = source.getAttribute('height');
    caption.textContent = `${index + 1} de ${triggers.length}`;
  };

  triggers.forEach((trigger, position) => trigger.addEventListener('click', () => { show(position); dialog.showModal(); }));
  dialog.addEventListener('click', (event) => {
    const move = event.target.closest('[data-move]');
    if (move) show(index + Number(move.dataset.move));
    else if (!event.target.closest('img')) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
  });
}

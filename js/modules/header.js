import { onScrollFrame, qs, qsa } from '../utils/dom.js';

/* Cabeçalho: troca de cor conforme o fundo, some ao descer e volta ao subir, menos sobre o filtro do catálogo; menu do celular. */
export function initHeader() {
  const header = qs('.header');
  const toggle = qs('.header__toggle', header);
  const nav = qs('.header__nav', header);
  const filterBar = qs('.catalog__bar');
  const themed = qsa('[data-header]:not([hidden])');
  let lastY = scrollY;

  const setMenu = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    qs('.header__toggle-text', toggle).textContent = open ? 'Fechar' : 'Menu';
    document.documentElement.classList.toggle('is-locked', open);
  };

  toggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 60rem)').addEventListener('change', () => setMenu(false));

  onScrollFrame(() => {
    const line = header.offsetHeight / 2;
    const current = themed.findLast((section) => section.getBoundingClientRect().top <= line);
    if (current) header.dataset.theme = current.dataset.header;
    const moved = scrollY - lastY;
    if (Math.abs(moved) > 6) {
      header.classList.toggle('is-hidden', moved > 0 && scrollY > innerHeight * 0.6);
      lastY = scrollY;
    }
    // O filtro do catálogo prende no mesmo lugar: os dois juntos ficariam um por cima do outro.
    const { top, bottom } = filterBar.getBoundingClientRect();
    if (top < header.offsetHeight && bottom > 0) header.classList.add('is-hidden');
  });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

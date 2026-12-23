import { onScrollFrame, qs, qsa } from '../utils/dom.js';

/* Cabeçalho: troca de cor conforme o fundo, some ao descer e volta ao subir, com o filtro do catálogo logo abaixo; menu do celular. */
export function initHeader() {
  const header = qs('.header');
  const toggle = qs('.header__toggle', header);
  const nav = qs('.header__nav', header);
  const catalog = qs('.catalog');
  const themed = qsa('[data-header]:not([hidden])');
  let lastY = scrollY;

  /* `--header-offset` diz ao filtro do catálogo quanto descer para não ficar atrás do cabeçalho. */
  let offset = null;
  const syncOffset = () => {
    const next = header.classList.contains('is-hidden') ? 0 : header.offsetHeight;
    if (next === offset) return;
    offset = next;
    document.documentElement.style.setProperty('--header-offset', `${offset}px`);
  };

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
    // No catálogo o cabeçalho ganha fundo: não se mistura ao título e forma um bloco com o filtro.
    header.classList.toggle('is-docked', current === catalog);
    syncOffset();
  });
  header.addEventListener('focusin', () => { header.classList.remove('is-hidden'); syncOffset(); });
}

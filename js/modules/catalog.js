import { CATEGORIES } from '../../data/categories.js';
import { PRODUCTS } from '../../data/products.js';
import { escapeHtml, prefersReducedMotion, qs, qsa } from '../utils/dom.js';
import { whatsappLink } from '../services/whatsapp.js';
import { filterProducts } from './catalog-filter.js';
import { productCard } from './product-card.js';

const shelves = CATEGORIES.filter(({ id }) => PRODUCTS.some((product) => product.category === id));

const plural = (count) => `${count} ${count === 1 ? 'rótulo' : 'rótulos'}`;

const shelfMarkup = ({ id, name }, products) => `<section class="shelf" aria-labelledby="shelf-${id}">
    <h3 class="shelf__title" id="shelf-${id}">${name}<span class="shelf__count">${plural(products.length)}</span></h3>
    <ul class="shelf__grid">${products.map(productCard).join('')}</ul>
  </section>`;

const emptyMarkup = (query) => `<div class="catalog__empty">
    <p>Não achamos “${escapeHtml(query)}” nas fotos do site, mas a loja pode ter.</p>
    <a class="button button--dark" href="${escapeHtml(whatsappLink(`Olá! Vim pelo site da Locomotiva Bebidas. Vocês têm ${query}?`))}" target="_blank" rel="noopener noreferrer">
      <svg class="icon" aria-hidden="true"><use href="#icon-whatsapp"/></svg>Perguntar no WhatsApp</a>
  </div>`;

/* Catálogo com filtro por categoria e busca. `onRender` avisa a lista para repintar as quantidades. */
export function initCatalog({ onRender }) {
  const root = qs('.catalog');
  const results = qs('.catalog__results', root);
  const bar = qs('.catalog__bar', root);
  const tabs = qs('.catalog__tabs', root);
  const search = qs('.catalog__search input', root);
  const status = qs('.catalog__status', root);
  const state = { category: 'todas', query: '' };

  tabs.innerHTML = [{ id: 'todas', name: 'Todas' }, ...shelves]
    .map(({ id, name }) => `<button class="tab" type="button" data-category="${id}">${name}</button>`).join('');

  const render = () => {
    const found = filterProducts(PRODUCTS, state);
    results.innerHTML = found.length
      ? shelves.map((shelf) => [shelf, found.filter((product) => product.category === shelf.id)])
        .filter(([, products]) => products.length)
        .map(([shelf, products]) => shelfMarkup(shelf, products)).join('')
      : emptyMarkup(state.query);
    status.textContent = found.length ? plural(found.length) : 'Nenhum rótulo encontrado';
    qsa('.tab', tabs).forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.category === state.category)));
    onRender();
  };

  /* Com o catálogo rolado, a troca de produtos deixaria o começo escondido atrás do filtro.
     Subir a página traz o cabeçalho de volta, então a conta inclui a altura dele. */
  const showStart = () => {
    const hidden = results.getBoundingClientRect().top - bar.offsetHeight - qs('.header').offsetHeight;
    if (hidden < 0) scrollBy({ top: hidden, behavior: 'instant' });
  };

  const select = (category) => {
    Object.assign(state, { category, query: '' });
    search.value = '';
    render();
  };

  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab) return;
    select(tab.dataset.category);
    showStart();
  });
  search.addEventListener('input', () => {
    Object.assign(state, { category: 'todas', query: search.value });
    render();
    showStart();
  });

  /* Vagões e menu apontam para #cervejas, #gins...: o endereço pode ser compartilhado. */
  const openFromHash = () => {
    const id = location.hash.slice(1);
    if (!shelves.some((shelf) => shelf.id === id)) return;
    select(id);
    root.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };
  addEventListener('hashchange', openFromHash);
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) openFromHash();
  });

  render();
  openFromHash();
}

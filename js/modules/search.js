import { whatsappLink } from '../services/whatsapp.js';
import { qs, qsa } from '../utils/dom.js';
import { matches } from './search-text.js';

/* A busca esconde o que não combina; o cardápio continua sendo o do HTML. */
export function initSearch() {
  const form = qs('.search');
  const field = qs('input', form);
  const menu = qs('.menu');
  const status = qs('.menu__result', menu);
  const ask = qs('.menu__ask', menu);
  const shelves = qsa('.shelf', menu).map((shelf) => ({ shelf, title: qs('h3', shelf).textContent, drinks: qsa('.drink', shelf) }));

  const run = () => {
    const query = field.value.trim();
    let found = 0;
    shelves.forEach(({ shelf, title, drinks }) => {
      const visible = drinks.filter((drink) => {
        drink.hidden = !matches(query, `${title} ${drink.dataset.item}`);
        return !drink.hidden;
      }).length;
      shelf.hidden = !visible;
      found += visible;
    });
    menu.classList.toggle('is-searching', Boolean(query));
    const plural = found === 1 ? 'bebida encontrada' : 'bebidas encontradas';
    if (!query) status.textContent = '';
    else status.textContent = found ? `${found} ${plural}` : `“${query}” não está no cardápio do site. Pergunte se a loja tem.`;
    ask.hidden = !query || found > 0;
    ask.href = whatsappLink(`Olá! Vi o site da Locomotiva. Vocês têm ${query} hoje? Qual é o preço?`);
    if (query) qs('h2', menu).scrollIntoView();
  };
  field.addEventListener('input', run);
  form.addEventListener('submit', (event) => { event.preventDefault(); field.blur(); }); // fecha o teclado do celular
  // Um atalho de categoria não pode levar a uma prateleira escondida pela busca.
  document.addEventListener('click', (event) => {
    if (field.value && event.target.closest('a[href^="#"]')) { field.value = ''; run(); }
  }, { capture: true });
}

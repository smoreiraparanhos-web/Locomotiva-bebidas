import { whatsappLink } from '../services/whatsapp.js';
import { escapeHtml, qs, qsa } from '../utils/dom.js';
import { money } from '../utils/money.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { listMessage, listTotal } from './drink-list-text.js';

const KEY = 'locomotiva:list';
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;

/* Cada + do cardápio é uma opção da lista: a bebida sozinha ou o kit dela.
   Nome e preço saem do HTML; o preço é o atributo value do elemento <data>. */
function readOptions() {
  return new Map(qsa('[data-drink]').flatMap((card) => {
    const { drink, item } = card.dataset;
    const kit = qs('.drink__kit', card);
    const price = qs('data.drink__price', card);
    const options = [[drink, { button: qs('.drink__add', card), label: item, price: price ? Number(price.value) : null }]];
    if (kit) options.push([`${drink}+kit`, { button: qs('.drink__add', kit), label: `${item}, no kit com Baly e gelo`, price: Number(qs('data', kit).value) }]);
    return options;
  }));
}

/* As bebidas escolhidas no + viram uma mensagem só para o WhatsApp da loja.
   O cardápio do HTML é a única fonte: aqui só se guarda o código e a quantidade. */
export function initDrinkList() {
  const dialog = qs('#lista');
  const items = qs('[data-list-items]', dialog);
  const options = readOptions();
  // Uma bebida que saiu do cardápio não volta pela memória do navegador.
  const quantities = new Map(Object.entries(readStorage(KEY, null) ?? {}).filter(([id, amount]) => options.has(id) && amount > 0));

  const render = () => {
    const chosen = [...quantities].map(([id, amount]) => ({ id, amount, label: options.get(id).label, price: options.get(id).price }));
    const total = chosen.reduce((sum, { amount }) => sum + amount, 0);
    qsa('[data-count]').forEach((badge) => { badge.textContent = total; badge.hidden = !total; });
    options.forEach(({ button, label }, id) => {
      const amount = quantities.get(id);
      button.innerHTML = amount ? `<b>${amount}</b>` : icon('plus');
      button.setAttribute('aria-label', amount ? `${label}: ${amount} na lista. Colocar mais` : `Colocar ${label} na lista`);
    });
    items.innerHTML = chosen.map(({ id, amount, label, price }) => `<li data-id="${id}"><span>${escapeHtml(label)}<small>${price === null ? 'Preço a confirmar' : money(amount * price)}</small></span>
      <div class="list__qty"><button type="button" data-step="-1" aria-label="Tirar ${escapeHtml(label)}">${icon('minus')}</button><b>${amount}</b><button type="button" data-step="1" aria-label="Colocar mais ${escapeHtml(label)}">${icon('plus')}</button></div></li>`).join('');
    qs('[data-list-empty]', dialog).hidden = total > 0;
    qs('[data-list-foot]', dialog).hidden = !total;
    const { value, unpriced } = listTotal(chosen);
    qs('[data-list-total]', dialog).innerHTML = value ? `${unpriced ? 'Soma do que tem preço' : 'Total'} <b>${money(value)}</b>` : '';
    qs('[data-list-send]', dialog).href = whatsappLink(listMessage(chosen));
  };
  const change = (id, step) => {
    const amount = Math.min(99, (quantities.get(id) ?? 0) + step);
    if (amount > 0) quantities.set(id, amount); else quantities.delete(id);
    writeStorage(KEY, Object.fromEntries(quantities));
    render();
  };

  options.forEach(({ button }, id) => button.addEventListener('click', () => change(id, 1)));
  items.addEventListener('click', (event) => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const { id } = button.closest('li').dataset;
    const { step } = button.dataset;
    change(id, Number(step));
    // A lista foi redesenhada: devolve o foco para o mesmo botão, ou para fechar se a bebida saiu.
    (qs(`[data-id="${id}"] [data-step="${step}"]`, items) ?? qs('[data-close-list]', dialog)).focus();
  });
  qsa('[data-open-list]').forEach((button) => button.addEventListener('click', () => dialog.showModal()));
  qs('[data-close-list]', dialog).addEventListener('click', () => dialog.close());
  qs('[data-list-clear]', dialog).addEventListener('click', () => { quantities.clear(); writeStorage(KEY, {}); render(); qs('[data-close-list]', dialog).focus(); });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  render();
}

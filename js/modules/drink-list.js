import { whatsappLink } from '../services/whatsapp.js';
import { escapeHtml, qs, qsa } from '../utils/dom.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { listMessage } from './drink-list-text.js';

const KEY = 'locomotiva:list';
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;

/* As bebidas escolhidas no + viram uma mensagem só para o WhatsApp da loja.
   O cardápio do HTML é a única fonte: aqui só se guarda o código e a quantidade. */
export function initDrinkList() {
  const dialog = qs('#lista');
  const items = qs('[data-list-items]', dialog);
  const drinks = new Map(qsa('[data-drink]').map((card) => [card.dataset.drink, card]));
  // Uma bebida que saiu do cardápio não volta pela memória do navegador.
  const quantities = new Map(Object.entries(readStorage(KEY, null) ?? {}).filter(([id, amount]) => drinks.has(id) && amount > 0));
  const labelOf = (id) => drinks.get(id).dataset.item;

  const render = () => {
    const chosen = [...quantities].map(([id, amount]) => ({ id, amount, label: labelOf(id) }));
    const total = chosen.reduce((sum, { amount }) => sum + amount, 0);
    qsa('[data-count]').forEach((badge) => { badge.textContent = total; badge.hidden = !total; });
    drinks.forEach((card, id) => {
      const amount = quantities.get(id);
      const button = qs('.drink__add', card);
      button.innerHTML = amount ? `<b>${amount}</b>` : icon('plus');
      button.setAttribute('aria-label', amount ? `${labelOf(id)}: ${amount} na lista. Colocar mais` : `Colocar ${labelOf(id)} na lista`);
    });
    items.innerHTML = chosen.map(({ id, amount, label }) => `<li data-id="${id}"><span>${escapeHtml(label)}</span>
      <div class="list__qty"><button type="button" data-step="-1" aria-label="Tirar ${escapeHtml(label)}">${icon('minus')}</button><b>${amount}</b><button type="button" data-step="1" aria-label="Colocar mais ${escapeHtml(label)}">${icon('plus')}</button></div></li>`).join('');
    qs('[data-list-empty]', dialog).hidden = total > 0;
    qs('[data-list-foot]', dialog).hidden = !total;
    qs('[data-list-send]', dialog).href = whatsappLink(listMessage(chosen));
  };
  const change = (id, step) => {
    const amount = Math.min(99, (quantities.get(id) ?? 0) + step);
    if (amount > 0) quantities.set(id, amount); else quantities.delete(id);
    writeStorage(KEY, Object.fromEntries(quantities));
    render();
  };

  drinks.forEach((card, id) => qs('.drink__add', card).addEventListener('click', () => change(id, 1)));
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

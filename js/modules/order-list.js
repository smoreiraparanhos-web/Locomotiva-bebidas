import { escapeHtml, qs, qsa } from '../utils/dom.js';
import { listMessage, productLabel, whatsappLink } from '../services/whatsapp.js';
import { productPhoto } from './product-card.js';

const itemMarkup = ({ product, quantity }) => {
  const label = escapeHtml(productLabel(product));
  return `<li class="ticket__item">
    <span class="ticket__photo">${productPhoto(product, { decorative: true })}</span>
    <span class="ticket__name">${label}</span>
    <span class="ticket__stepper">
      <button type="button" data-step="-1" data-id="${product.id}" aria-label="Tirar um: ${label}">−</button>
      <output>${quantity}</output>
      <button type="button" data-step="1" data-id="${product.id}" aria-label="Mais um: ${label}">+</button>
    </span>
  </li>`;
};

/* O bilhete: junta vários produtos numa única mensagem de WhatsApp. */
export function initOrderList(store) {
  const dialog = qs('#ticket');
  const items = qs('.ticket__items', dialog);
  const empty = qs('.ticket__empty', dialog);
  const form = qs('.ticket__form', dialog);
  const note = qs('textarea', dialog);
  const send = qs('.ticket__send', dialog);
  const live = qs('#list-status');
  const dock = qs('.dock__whatsapp');
  const dockLabel = qs('span', dock);
  const dockDefault = { label: dockLabel.textContent, message: dock.dataset.whatsapp };

  /* Com itens, a barra fixa do celular envia a lista; vazia, volta à mensagem geral. */
  const updateLinks = () => {
    const total = store.total();
    const message = listMessage(store.items(), note.value);
    send.href = whatsappLink(message);
    dockLabel.textContent = total ? `Enviar lista (${total})` : dockDefault.label;
    // O atributo também muda: é dele que o whatsapp-links.js monta o endereço.
    dock.dataset.whatsapp = total ? message : dockDefault.message;
    dock.href = whatsappLink(dock.dataset.whatsapp);
  };

  const paint = () => {
    const total = store.total();
    items.innerHTML = store.items().map(itemMarkup).join('');
    empty.hidden = total > 0;
    form.hidden = total === 0;
    qsa('[data-list-count]').forEach((badge) => { badge.textContent = total; badge.hidden = total === 0; });
    qsa('[data-quantity]').forEach((badge) => {
      const quantity = store.quantityOf(badge.dataset.quantity);
      badge.textContent = quantity;
      badge.hidden = quantity === 0;
    });
    updateLinks();
  };

  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    if (add) {
      store.change(add.dataset.add, 1);
      live.textContent = `Na sua lista: ${store.total()} ${store.total() === 1 ? 'item' : 'itens'}`;
      return;
    }
    if (event.target.closest('[data-open-list]')) dialog.showModal();
  });

  dialog.addEventListener('click', (event) => {
    const step = event.target.closest('[data-step]');
    if (step) {
      const { id } = step.dataset;
      store.change(id, Number(step.dataset.step));
      // A lista foi redesenhada: devolve o foco ao mesmo botão, ou ao fechar se o item saiu.
      (qs(`[data-id="${id}"][data-step="${step.dataset.step}"]`, items) ?? qs('[data-close]', dialog)).focus();
    }
    if (event.target.closest('[data-clear]')) store.clear();
    if (event.target === dialog || event.target.closest('[data-close], [data-close-link]')) dialog.close();
  });
  note.addEventListener('input', updateLinks);

  store.subscribe(paint);
  paint();
  return { paint };
}

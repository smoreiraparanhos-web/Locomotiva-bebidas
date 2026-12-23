import { STORE } from '../../data/store.js';

const GREETING = 'Olá! Vim pelo site da Locomotiva Bebidas.';

/* Endereço direto: o wa.me redireciona para cá e, em alguns aparelhos, estraga acentos no caminho. */
export const whatsappLink = (message) =>
  `https://api.whatsapp.com/send?phone=${STORE.whatsapp}&text=${encodeURIComponent(message)}`;

export const productLabel = ({ name, detail, volume }) => [name, detail, volume].filter(Boolean).join(', ');

export const productMessage = (product) =>
  `${GREETING}\n\nTem ${productLabel(product)}? Qual o valor?`;

export function listMessage(items, note = '') {
  const lines = items.map(({ product, quantity }) => `${quantity}x ${productLabel(product)}`);
  const extra = note.trim() ? `\n\nObservação: ${note.trim()}` : '';
  return `${GREETING}\n\nQuero consultar disponibilidade e valor:\n${lines.join('\n')}${extra}`;
}

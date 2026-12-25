import { money } from '../utils/money.js';

/* Soma o que tem preço e conta o que ainda depende da resposta da loja. */
export function listTotal(chosen) {
  return {
    value: chosen.reduce((sum, { amount, price }) => sum + amount * (price ?? 0), 0),
    unpriced: chosen.filter(({ price }) => price === null).length,
  };
}

/* Mensagem única com tudo o que foi escolhido. */
export function listMessage(chosen) {
  const { value, unpriced } = listTotal(chosen);
  const lines = chosen.map(({ amount, label, price }) => `${amount}x ${label}: ${price === null ? 'sem preço no site' : money(amount * price)}`);
  if (value) lines.push(`${unpriced ? 'Soma do que tem preço' : 'Total no site'}: ${money(value)}`);
  const question = unpriced ? 'Vocês têm tudo hoje? Qual é o preço do que está sem valor?' : 'Vocês têm tudo hoje?';
  return ['Olá! Fiz esta lista no site da Locomotiva:', ...lines, question].join('\n');
}

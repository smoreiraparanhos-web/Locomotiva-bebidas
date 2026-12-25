/* Mensagem única com tudo o que foi escolhido. */
export function listMessage(chosen) {
  const lines = chosen.map(({ amount, label }) => `${amount}x ${label}`);
  return ['Olá! Fiz esta lista no site da Locomotiva:', ...lines, 'O que vocês têm hoje e qual é o preço?'].join('\n');
}

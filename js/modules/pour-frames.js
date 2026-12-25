export const FRAME_COUNT = 60;

/* Quanto da cena já passou: 0 quando o palco gruda na tela, 1 quando ele chega ao fim da seção. */
export function sceneProgress(section, stage) {
  const travel = section.height - stage.height;
  return travel <= 0 ? 1 : Math.min(1, Math.max(0, (stage.top - section.top) / travel));
}

/* Primeiro quadros espaçados, para a cena já responder; depois os do meio. */
export function loadOrder(count) {
  const order = [];
  for (let step = 8; step >= 1; step /= 2) {
    for (let index = 0; index < count; index += step) if (!order.includes(index)) order.push(index);
  }
  return order;
}

/* O quadro pedido ou, enquanto ele não chega, o mais próximo que já chegou. */
export function nearestLoaded(loaded, wanted) {
  let best = -1;
  loaded.forEach((index) => { if (best < 0 || Math.abs(index - wanted) < Math.abs(best - wanted)) best = index; });
  return best;
}

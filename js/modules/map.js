import { qs } from '../utils/dom.js';

/* O mapa entra só depois do toque: antes disso o Google não recebe nada do visitante.
   Sem JavaScript, o botão de rota ao lado continua funcionando. */
export function initMap() {
  const map = qs('[data-map]');
  qs('.map__load', map).addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = map.dataset.map;
    frame.title = 'Mapa: Av. Emancipação, 417, Eldorado do Sul';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    map.replaceChildren(frame);
    frame.focus();
  }, { once: true });
}

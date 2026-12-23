import { qs } from '../utils/dom.js';

/* A barra do celular só entra depois da mesa de sinuca: antes, ela cobriria a bola branca. */
export function initDock() {
  const dock = qs('.dock');
  new IntersectionObserver(([entry]) => dock.classList.toggle('is-away', entry.isIntersecting)).observe(qs('.pool'));
}

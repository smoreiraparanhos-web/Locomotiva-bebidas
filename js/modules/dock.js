import { qs } from '../utils/dom.js';

/* A barra do celular só entra depois da abertura: antes, ela cobriria a mesa. */
export function initDock() {
  const dock = qs('.dock');
  new IntersectionObserver(([entry]) => dock.classList.toggle('is-away', entry.isIntersecting), { rootMargin: '0px 0px -35% 0px' }).observe(qs('.hero'));
}

import { CATEGORIES } from '../../data/categories.js';
import { PRODUCTS } from '../../data/products.js';
import { onScrollFrame, pinnedProgress, prefersReducedMotion, qs, qsa } from '../utils/dom.js';
import { productPhoto } from './product-card.js';

const DESKTOP = '(min-width: 60rem) and (prefers-reduced-motion: no-preference)';

/* Carga de cada vagão: as garrafas saem do catálogo, nunca do HTML. */
function loadCargo(train) {
  CATEGORIES.forEach(({ id, cargo }) => {
    const slot = qs(`[data-wagon="${id}"] .wagon__cargo`, train);
    if (!slot || !cargo.length) return;
    slot.innerHTML = cargo
      .map((productId) => PRODUCTS.find((product) => product.id === productId))
      .filter(Boolean)
      .map((product) => productPhoto(product, { decorative: true }))
      .join('');
  });
}

/* A composição. Em telas largas a seção fica presa e a rolagem puxa o trem;
   no celular é um trilho de arrastar com o dedo. As rodas giram pelo deslocamento real. */
export function initTrain() {
  const section = qs('.train');
  const viewport = qs('.train__viewport', section);
  const track = qs('.train__track', section);
  const pinned = matchMedia(DESKTOP);
  loadCargo(section);

  const turnWheels = (distance) => {
    const wheel = qs('.wheel', track);
    const degrees = -(distance / (Math.PI * wheel.offsetWidth)) * 360;
    track.style.setProperty('--turn', `${degrees.toFixed(1)}deg`);
  };

  const travel = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

  const layout = () => {
    section.style.setProperty('--travel', pinned.matches ? `${travel()}px` : '0px');
    if (!pinned.matches) track.style.removeProperty('--offset');
  };
  layout();
  new ResizeObserver(layout).observe(track);
  pinned.addEventListener('change', layout);

  onScrollFrame(() => {
    if (!pinned.matches) return;
    const { bottom } = section.getBoundingClientRect();
    if (bottom < -200) return;
    const offset = pinnedProgress(section) * travel();
    track.style.setProperty('--offset', `${-offset.toFixed(1)}px`);
    turnWheels(offset);
  });

  if (!prefersReducedMotion()) {
    viewport.addEventListener('scroll', () => { if (!pinned.matches) turnWheels(viewport.scrollLeft); }, { passive: true });
  }

  /* Com a seção presa, o foco do teclado precisa trazer o vagão para a tela. */
  qsa('.wagon', track).forEach((wagon) => wagon.addEventListener('focus', () => {
    if (!pinned.matches || !wagon.matches(':focus-visible')) return;
    viewport.scrollLeft = 0;
    const center = wagon.offsetLeft + wagon.offsetWidth / 2 - viewport.clientWidth / 2;
    const ratio = Math.min(1, Math.max(0, center / travel()));
    scrollTo({ top: section.offsetTop + ratio * (section.offsetHeight - innerHeight), behavior: 'instant' });
  }));
}

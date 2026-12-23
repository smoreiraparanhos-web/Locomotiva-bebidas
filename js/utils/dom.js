export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));
export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => reducedMotion.matches;

/* Escapa texto antes de entrar em innerHTML. */
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ENTITIES[char]);

/* 0 quando o topo da seção encosta no topo da tela, 1 quando a base encosta na base. */
export function pinnedProgress(section) {
  const { top, height } = section.getBoundingClientRect();
  const travel = height - innerHeight;
  return travel > 0 ? clamp(-top / travel) : 0;
}

/* Roda `callback` no máximo uma vez por quadro, ao rolar ou redimensionar. */
export function onScrollFrame(callback) {
  let queued = false;
  const request = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; callback(); });
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  callback();
  return request;
}

/* Avisa quando o elemento entra ou sai da tela. */
export function onVisibility(element, callback, rootMargin = '0px') {
  new IntersectionObserver(([entry]) => callback(entry.isIntersecting), { rootMargin }).observe(element);
}

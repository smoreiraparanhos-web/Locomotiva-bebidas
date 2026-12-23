import { prefersReducedMotion, qsa } from '../utils/dom.js';

/* Entrada única de elementos [data-reveal] quando aparecem na tela. */
export function initReveal() {
  const targets = qsa('[data-reveal]');
  if (prefersReducedMotion()) {
    targets.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add('is-visible');
    observer.unobserve(target);
  }), { rootMargin: '0px 0px -12% 0px' });
  targets.forEach((element) => observer.observe(element));
}

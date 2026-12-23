import { onScrollFrame, prefersReducedMotion, qsa } from '../utils/dom.js';

/* Desloca a imagem dentro da moldura [data-parallax] conforme a posição na tela. */
export function initParallax() {
  if (prefersReducedMotion()) return;
  const frames = qsa('[data-parallax]');
  onScrollFrame(() => frames.forEach((frame) => {
    const { top, height } = frame.getBoundingClientRect();
    if (top > innerHeight || top + height < 0) return;
    const position = (top + height / 2 - innerHeight / 2) / innerHeight;
    frame.style.setProperty('--shift', position.toFixed(3));
  }));
}

import { clamp, onScrollFrame, pinnedProgress, prefersReducedMotion, qs } from '../utils/dom.js';

const ORIGIN = { x: 0.7, y: 0.36 }; // o mesmo ponto do clip-path em about.css

/* Anoitecer: um farol abre sobre a seção clara e mostra a loja à noite. */
export function initNightfall() {
  if (prefersReducedMotion()) return;
  const scene = qs('.nightfall');
  const night = qs('.nightfall__night', scene);
  scene.classList.add('is-live');

  onScrollFrame(() => {
    const { top, bottom } = scene.getBoundingClientRect();
    if (top > innerHeight || bottom < 0) return;
    const progress = clamp((pinnedProgress(scene) - 0.12) / 0.68);
    const farthest = Math.hypot(ORIGIN.x * innerWidth, (1 - ORIGIN.y) * innerHeight) + 20;
    scene.style.setProperty('--night', progress.toFixed(3));
    scene.style.setProperty('--night-radius', (progress ** 1.6 * farthest).toFixed(1));
    night.dataset.header = progress > 0.75 ? 'dark' : 'light';
  });
}

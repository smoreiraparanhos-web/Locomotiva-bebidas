import { LAMP_PATH } from '../../data/hero-lamp-path.js';
import { clamp, onScrollFrame, onVisibility, pinnedProgress, prefersReducedMotion, qs } from '../utils/dom.js';
import { createHeroRenderer } from './hero-renderer.js';

/* Uma versão da cena para cada formato de tela. `focus` é o ponto que nunca sai do corte
   (igual ao object-position do pôster). */
const SCENES = {
  desktop: { folder: 'desktop', count: 36, frameRatio: 16 / 9, focus: [0.4, 0.5], maxWidth: 1600 },
  mobile: { folder: 'mobile', count: 30, frameRatio: 9 / 16, focus: [0.5, 0.5], maxWidth: 900 },
};
const FRAME_MS = 1000 / 32;
const PARALLEL_DOWNLOADS = 4;
// O CSS apaga o texto com `1 - progresso * 3.4`: some em 0,29.
const CONTENT_FADED_AT = 0.29;

const mix = (from, to, amount) => from + (to - from) * amount;
const framePath = (folder, index) => `assets/images/hero/${folder}/${String(index).padStart(2, '0')}.webp`;

/* Quadros espaçados primeiro (0, 8, 16...), depois os do meio: a cena já responde à rolagem
   com poucos arquivos baixados. */
function loadOrder(count) {
  const seen = new Set();
  [8, 4, 2, 1].forEach((step) => { for (let i = 0; i < count; i += step) seen.add(i); });
  return [...seen];
}

/* Abertura: a locomotiva se aproxima conforme a rolagem, até o farol tomar a tela. */
export function initHeroSequence() {
  const hero = qs('.hero');
  const canvas = qs('.hero__canvas', hero);
  const content = qs('.hero__content', hero);
  const scene = matchMedia('(max-aspect-ratio: 4/5)').matches ? SCENES.mobile : SCENES.desktop;
  const renderer = prefersReducedMotion() || navigator.connection?.saveData ? null : createHeroRenderer(canvas, scene);
  if (!renderer) {
    hero.classList.add('is-static');
    return;
  }

  const frames = new Array(scene.count);
  let target = 0;
  let current = 0;
  let shown = -1;
  let visible = false;
  let lastDraw = 0;

  const nearestLoaded = (index) => {
    for (let distance = 0; distance < scene.count; distance += 1) {
      if (frames[index - distance]) return index - distance;
      if (frames[index + distance]) return index + distance;
    }
    return -1;
  };

  const loop = (now) => {
    if (!visible) return;
    requestAnimationFrame(loop);
    if (now - lastDraw < FRAME_MS) return;
    lastDraw = now;

    current = Math.abs(target - current) < 0.0005 ? target : mix(current, target, 0.22);
    hero.style.setProperty('--progress', current.toFixed(4));
    content.classList.toggle('is-faded', current >= CONTENT_FADED_AT);

    const position = clamp(current / 0.86);
    const index = nearestLoaded(Math.round(position * (scene.count - 1)));
    if (index < 0) return;
    if (index !== shown) {
      renderer.setFrame(frames[index]);
      shown = index;
    }
    const lamp = renderer.project(LAMP_PATH[scene.folder][index]);
    // O CSS usa o mesmo ponto para o clarão nascer do farol.
    hero.style.setProperty('--lamp-x', `${(lamp[0] * 100).toFixed(2)}%`);
    hero.style.setProperty('--lamp-y', `${((1 - lamp[1]) * 100).toFixed(2)}%`);
    renderer.draw({ seconds: now / 1000, progress: position, lamp });
    canvas.classList.add('is-ready');
  };

  new ResizeObserver(() => renderer.resize()).observe(canvas);
  renderer.resize();
  onScrollFrame(() => { target = pinnedProgress(hero); });
  onVisibility(hero, (isVisible) => {
    const starting = isVisible && !visible;
    visible = isVisible;
    if (starting) requestAnimationFrame(loop);
  });
  canvas.addEventListener('webglcontextlost', () => { visible = false; canvas.classList.remove('is-ready'); });

  const load = async (index) => {
    const image = new Image();
    image.src = framePath(scene.folder, index);
    try {
      await image.decode();
      frames[index] = image;
    } catch { /* quadro ausente: o vizinho mais próximo cobre */ }
  };
  const loadAll = async () => {
    const queue = loadOrder(scene.count);
    const worker = async () => { while (queue.length) await load(queue.shift()); };
    await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, worker));
  };
  if (document.readyState === 'complete') loadAll();
  else addEventListener('load', loadAll, { once: true });
}

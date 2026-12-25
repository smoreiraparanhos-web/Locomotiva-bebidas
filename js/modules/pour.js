import { qs } from '../utils/dom.js';
import { FRAME_COUNT, loadOrder, nearestLoaded, sceneProgress } from './pour-frames.js';

const PARALLEL = 6;
const source = (index) => `assets/images/servir/${String(index).padStart(2, '0')}.webp`;

/* A garrafa abre e serve o copo conforme a página rola. São fotos em sequência desenhadas em um
   canvas: a rolagem escolhe o quadro, então a cena vai e volta com o dedo e nunca toca sozinha. */
export function initPour() {
  const section = qs('.pour');
  const stage = qs('.pour__stage', section);
  const canvas = qs('canvas', section);
  // Quem pediu menos movimento ou economia de dados fica com a imagem final, já no HTML.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;

  const ctx = canvas.getContext('2d');
  const images = new Map();
  let drawn = -1;
  let pending = false;

  const draw = () => {
    pending = false;
    const progress = sceneProgress(section.getBoundingClientRect(), stage.getBoundingClientRect());
    const wanted = Math.round(progress * (FRAME_COUNT - 1));
    const frame = nearestLoaded([...images.keys()], wanted);
    if (frame < 0 || frame === drawn) return;
    ctx.drawImage(images.get(frame), 0, 0, canvas.width, canvas.height);
    drawn = frame;
  };
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(draw); } };

  const load = () => {
    const queue = loadOrder(FRAME_COUNT);
    const next = async () => {
      while (queue.length) {
        const index = queue.shift();
        const image = new Image();
        image.src = source(index);
        try { await image.decode(); images.set(index, image); schedule(); } catch { /* quadro perdido: vale o vizinho */ }
      }
    };
    for (let i = 0; i < PARALLEL; i += 1) next();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
  };

  section.classList.add('is-live');
  // Só baixa depois que a pessoa rola e chega perto da cena: quem fica na abertura não gasta dados.
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    load();
  }, { rootMargin: '25% 0px' });
  addEventListener('scroll', () => observer.observe(section), { once: true, passive: true });
}

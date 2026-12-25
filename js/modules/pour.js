import { qs } from '../utils/dom.js';
import { FRAME_COUNT, follow, sceneProgress } from './pour-frames.js';
import { createFrameStore } from './pour-store.js';

/* A garrafa abre e serve o copo conforme a página rola. São imagens em sequência desenhadas em um
   canvas: a rolagem escolhe o quadro, então a cena vai e volta com o dedo e nunca toca sozinha. */
export function initPour() {
  const section = qs('.pour');
  const stage = qs('.pour__stage', section);
  const canvas = qs('canvas', section);
  // Quem pediu menos movimento ou economia de dados fica com a imagem final, já no HTML.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;

  const ctx = canvas.getContext('2d');
  const black = getComputedStyle(stage).backgroundColor;
  let position = 0;
  let drawn = -1;
  let last = 0;
  let running = false;

  const paint = ({ index, bitmap }) => {
    if (!bitmap || index === drawn) return;
    // O "lighten" some com o preto do quadro. Feito aqui, custa menos do que misturar a cada rolagem no CSS.
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = black;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighten';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    drawn = index;
  };
  const tick = (now) => {
    const box = section.getBoundingClientRect();
    const target = sceneProgress(box, stage.getBoundingClientRect()) * (FRAME_COUNT - 1);
    const visible = box.bottom > 0 && box.top < innerHeight;
    position = visible ? follow(position, target, Math.min(50, now - last)) : target;
    last = now;
    paint(frames.at(Math.round(position)));
    running = position !== target;
    if (running) requestAnimationFrame(tick);
  };
  const wake = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };
  const frames = createFrameStore(wake);

  section.classList.add('is-live');
  // Só baixa depois que a pessoa rola e chega perto da cena: quem fica na abertura não gasta dados.
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    frames.load();
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    wake();
  }, { rootMargin: '25% 0px' });
  addEventListener('scroll', () => observer.observe(section), { once: true, passive: true });
}

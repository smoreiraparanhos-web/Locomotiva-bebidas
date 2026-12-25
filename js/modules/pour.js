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
  // A roda do mouse anda em degraus. No computador, o alvo também é suavizado e os quadros vizinhos se
  // misturam, para os degraus virarem um movimento só. No toque, o dedo já é contínuo.
  const wheel = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let position = 0;
  let aim = 0;
  let drawn = -1;
  let last = 0;
  let running = false;

  const paint = (place) => {
    const base = wheel ? Math.floor(place) : Math.round(place);
    const { index, bitmap } = frames.at(base);
    if (!bitmap) return;
    // Só mistura com o vizinho certo; se ele ainda não chegou, vale o quadro inteiro.
    const next = wheel && index === base && place > base ? frames.at(base, base + 1) : null;
    const blend = next?.index === base + 1 ? place - base : 0;
    if (index + blend === drawn) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (blend) {
      ctx.globalAlpha = blend;
      ctx.drawImage(next.bitmap, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
    // O "lighten" troca o preto do quadro pelo da página. Feito aqui, custa menos do que misturar no CSS.
    ctx.globalCompositeOperation = 'lighten';
    ctx.fillStyle = black;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawn = index + blend;
  };
  const tick = (now) => {
    const box = section.getBoundingClientRect();
    // Parada, a cena fica sempre em um quadro inteiro, sem mistura.
    const target = Math.round(sceneProgress(box, stage.getBoundingClientRect()) * (FRAME_COUNT - 1));
    const visible = box.bottom > 0 && box.top < innerHeight;
    const elapsed = Math.min(50, now - last);
    aim = visible && wheel ? follow(aim, target, elapsed) : target;
    position = visible ? follow(position, aim, elapsed) : target;
    last = now;
    paint(position);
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

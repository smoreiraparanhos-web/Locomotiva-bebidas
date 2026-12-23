import { qs } from '../utils/dom.js';
import { shareLink } from '../services/whatsapp.js';
import { createPool } from './pool-physics.js';
import { createFlatView } from './pool-flat.js';
import { createScene, NUMBERS } from './pool-scene.js';

const PULL = 46;            // quanto puxar, em unidades da mesa, para a força máxima
const SLOW_FRAME = 30;      // ms; acima disso, o desenho perde resolução para o jogo seguir fluido
const TOO_SLOW = 110;       // ms; seis quadros assim e a mesa passa para o desenho simples
const MOST_PIXELS = 1.5e6;

/* Gira a bola conforme ela anda: sem isso, ela deslizaria como disco. */
function roll([x, y, z, w], dx, dy, radius) {
  const far = Math.hypot(dx, dy);
  if (far < 1e-5) return [x, y, z, w];
  const s = Math.sin(far / radius / 2) / far;
  const [a, b, d] = [dy * s, -dx * s, Math.cos(far / radius / 2)];
  const next = [d * x + a * w - b * y, d * y + b * x - a * z, d * z + b * w + a * y, d * w - a * x - b * z];
  const size = Math.hypot(...next);
  return next.map((value) => value / size);
}

/* Cada bola começa virada para um lado, com o número à vista. */
const firstSpin = (id) => {
  const angle = id ? 0.55 + id * 0.12 : 0;
  const lean = id * 1.9;
  return [Math.sin(angle / 2) * Math.cos(lean) * 0.4, 0, Math.sin(angle / 2), Math.cos(angle / 2)].map((v, _, all) => v / Math.hypot(...all));
};

/* A mesa da abertura. Só a bola branca prende o arrasto: no resto, o dedo rola a página. */
export function initPoolGame() {
  const root = qs('.hero');
  let canvas = qs('.hero__table', root);
  const handle = qs('.hero__cue', root);
  const status = qs('.score__status', root);
  const tally = qs('.score__tally', root);
  const finish = qs('.score__finish', root);
  const pool = createPool({ width: 200, height: 100, radius: 4.4, colors: NUMBERS.length });
  let view = createScene(canvas);
  let spins;
  let aim = null;
  let last = 0;
  let detail = 1;
  let struggles = 0;
  let rest;

  const paint = (still) => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w) return;
    const ratio = Math.min(devicePixelRatio, still ? 2 : 1.5 * detail, Math.sqrt(MOST_PIXELS / (w * h)));
    const [width, height] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    view.draw(pool, spins, aim && { ...aim, reach: pool.reach(aim.angle) }, still ? 4 : 1);
    const cue = pool.balls[0];
    const [left, top] = view.project([cue.x, pool.radius, cue.y]);
    handle.hidden = cue.potted;
    handle.style.left = `${left * 100}%`;
    handle.style.top = `${top * 100}%`;
  };
  /* Rápido enquanto mexe; quando para, um único quadro com acabamento fino. */
  const refresh = () => { clearTimeout(rest); paint(false); rest = setTimeout(paint, 140, true); };
  const resize = () => {
    // No celular, a mesa começa onde o texto termina.
    const text = status.getBoundingClientRect().bottom - root.getBoundingClientRect().top;
    view.resize((text + 14) / root.clientHeight);
    refresh();
  };

  const say = (text) => { status.textContent = text; };
  const chalk = () => {
    // Um risco por tacada, de cinco em cinco, como na parede do bar.
    tally.replaceChildren(...Array.from({ length: Math.ceil(pool.strokes / 5) }, (_, i) => {
      const group = document.createElement('i');
      group.dataset.marks = Math.min(5, pool.strokes - i * 5);
      return group;
    }));
  };

  const report = (potted) => {
    if (!pool.left) {
      const strokes = `${pool.strokes} ${pool.strokes === 1 ? 'tacada' : 'tacadas'}`;
      say(`Mesa limpa em ${strokes}.`);
      qs('[data-challenge]', finish).href = shareLink(`Limpei a mesa da Locomotiva em ${strokes}. Faz melhor? ${qs('link[rel="canonical"]').href}`);
      finish.hidden = false;
    } else if (potted.includes(0)) say('A branca caiu. Volta para a mesa.');
    else if (potted.length) say(pool.left === 1 ? 'Falta uma bola.' : `Faltam ${pool.left} bolas.`);
  };

  // Um canvas que já foi WebGL não vira 2D: troca por um novo.
  const useFlat = () => {
    const fresh = canvas.cloneNode();
    canvas.replaceWith(fresh);
    canvas = fresh;
    view = createFlatView(canvas, NUMBERS);
    root.classList.add('is-flat');
  };

  const frame = (now) => {
    const took = now - last;
    if (took > SLOW_FRAME) detail = Math.max(0.45, detail * 0.93);
    if (took > TOO_SLOW && !root.classList.contains('is-flat')) {
      struggles += 1;
      if (struggles > 5) { useFlat(); resize(); }
    }
    const before = pool.balls.map(({ x, y }) => [x, y]);
    // Limita o salto quando a aba volta de segundo plano.
    const potted = pool.advance(Math.min(took / 1000, 0.05));
    spins = spins.map((spin, i) => {
      const [dx, dy] = [pool.balls[i].x - before[i][0], pool.balls[i].y - before[i][1]];
      return Math.hypot(dx, dy) < 30 ? roll(spin, dx, dy, pool.radius) : spin;
    });
    last = now;
    if (potted.length) report(potted);
    refresh();
    if (pool.moving()) requestAnimationFrame(frame);
  };

  const shoot = () => {
    const { angle, power } = aim;
    aim = null;
    if (power < 0.06 || !pool.shoot(angle, power)) { refresh(); return; }
    chalk();
    last = performance.now();
    requestAnimationFrame(frame);
  };

  const start = () => {
    pool.rack();
    spins = pool.balls.map((ball) => firstSpin(ball.id));
    aim = null;
    finish.hidden = true;
    chalk();
    say('Puxa a bola branca para trás e solta.');
    resize();
  };

  // Dedo ou mouse: puxa para trás, como quem recua o taco.
  handle.addEventListener('pointerdown', (event) => {
    if (pool.moving()) return;
    handle.setPointerCapture(event.pointerId);
    aim = { angle: 0, power: 0 };
  });
  handle.addEventListener('pointermove', (event) => {
    if (!aim || !handle.hasPointerCapture(event.pointerId)) return;
    const area = canvas.getBoundingClientRect();
    const [x, y] = view.unproject((event.clientX - area.left) / area.width, (event.clientY - area.top) / area.height, pool.radius);
    const [dx, dy] = [pool.balls[0].x - x, pool.balls[0].y - y];
    const pull = Math.hypot(dx, dy);
    if (pull > 1.5) aim = { angle: Math.atan2(dy, dx), power: Math.min(1, pull / PULL) };
    refresh();
  });
  handle.addEventListener('pointerup', () => { if (aim) shoot(); });
  handle.addEventListener('pointercancel', () => { aim = null; refresh(); });

  // Teclado: setas miram e dão força; Enter ou espaço joga.
  handle.addEventListener('keydown', (event) => {
    const move = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key];
    if (!move || pool.moving()) return;
    event.preventDefault();
    aim ??= { angle: 0, power: 0.6 };
    aim = { angle: aim.angle + move[0], power: Math.min(1, Math.max(0.1, aim.power + move[1])) };
    say(`Força ${Math.round(aim.power * 100)}%. Enter para jogar.`);
    refresh();
  });
  handle.addEventListener('click', (event) => { if (event.detail === 0 && aim) shoot(); });
  handle.addEventListener('blur', () => { if (aim) { aim = null; refresh(); } });
  qs('[data-again]', finish).addEventListener('click', () => { start(); handle.focus({ preventScroll: true }); });

  if (view) canvas.addEventListener('webglcontextlost', () => { useFlat(); resize(); }, { once: true });
  else useFlat();

  new ResizeObserver(resize).observe(root);
  start();
  document.fonts.ready.then(resize);
}

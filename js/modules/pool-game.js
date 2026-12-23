import { qs, qsa } from '../utils/dom.js';
import { shareLink } from '../services/whatsapp.js';
import { createPool } from './pool-physics.js';
import { drawPool, RAIL } from './pool-view.js';

const PULL = 42; // quanto puxar, em unidades da mesa, para a força máxima

/* A mesa da abertura. Cada bola encaçapada acende uma palavra do letreiro.
   Só a bola branca recebe o arrasto: no resto da mesa, o dedo continua rolando a página. */
export function initPoolGame() {
  const root = qs('.pool');
  const canvas = qs('canvas', root);
  const context = canvas.getContext('2d');
  const handle = qs('.pool__cue', root);
  const status = qs('.pool__status');
  const finish = qs('.pool__finish');
  const words = qsa('[data-ball]');
  const portrait = matchMedia('(max-width: 45rem)');
  let pool;
  let scale = 1;
  let aim = null;
  let last = 0;
  let running = false;

  const paint = () => {
    drawPool(context, pool, scale, aim);
    const cue = pool.balls[0];
    handle.hidden = cue.potted;
    handle.style.left = `${((cue.x + RAIL) / (pool.width + RAIL * 2)) * 100}%`;
    handle.style.top = `${((cue.y + RAIL) / (pool.height + RAIL * 2)) * 100}%`;
    handle.classList.toggle('is-waiting', !pool.moving() && !aim && !pool.strokes);
  };

  const resize = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    scale = canvas.width / (pool.width + RAIL * 2);
    paint();
  };

  const say = (text) => { status.textContent = text; };

  const report = (potted) => {
    potted.filter(Boolean).forEach((id) => words.find((word) => word.dataset.ball === String(id)).classList.add('is-lit'));
    if (!pool.left) {
      const strokes = `${pool.strokes} ${pool.strokes === 1 ? 'tacada' : 'tacadas'}`;
      say(`Letreiro aceso em ${strokes}.`);
      qs('[data-challenge]', finish).href = shareLink(`Acendi o letreiro da Locomotiva em ${strokes}. Duvido tu fazer em menos: ${qs('link[rel="canonical"]').href}`);
      finish.hidden = false;
    } else if (potted.includes(0)) say('A branca caiu. Ela volta, e tu tenta de novo.');
    else if (potted.length) say(pool.left === 1 ? 'Falta uma bola.' : `Faltam ${pool.left} bolas.`);
  };

  const frame = (now) => {
    // Limita o salto quando a aba volta de segundo plano.
    report(pool.advance(Math.min((now - last) / 1000, 0.05)));
    last = now;
    paint();
    running = pool.moving();
    if (running) requestAnimationFrame(frame);
  };

  const shoot = () => {
    const { angle, power } = aim;
    aim = null;
    if (power < 0.06 || !pool.shoot(angle, power)) { paint(); return; }
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };

  const start = () => {
    pool = createPool(portrait.matches ? { width: 100, height: 108, radius: 5 } : { width: 200, height: 100, radius: 4.4 });
    root.style.aspectRatio = `${pool.width + RAIL * 2} / ${pool.height + RAIL * 2}`;
    aim = null;
    words.forEach((word) => word.classList.remove('is-lit'));
    finish.hidden = true;
    say('Puxa a bola branca para trás e solta.');
    resize();
  };

  // Dedo ou mouse: puxa para trás, como um estilingue.
  handle.addEventListener('pointerdown', (event) => {
    if (pool.moving()) return;
    handle.setPointerCapture(event.pointerId);
    aim = { angle: portrait.matches ? -Math.PI / 2 : 0, power: 0 };
  });
  handle.addEventListener('pointermove', (event) => {
    if (!aim || !handle.hasPointerCapture(event.pointerId)) return;
    const box = canvas.getBoundingClientRect();
    const unit = box.width / (pool.width + RAIL * 2);
    const dx = pool.balls[0].x + RAIL - (event.clientX - box.left) / unit;
    const dy = pool.balls[0].y + RAIL - (event.clientY - box.top) / unit;
    const pull = Math.hypot(dx, dy);
    if (pull > 1) aim = { angle: Math.atan2(dy, dx), power: Math.min(1, pull / PULL) };
    paint();
  });
  handle.addEventListener('pointerup', () => { if (aim) shoot(); });
  handle.addEventListener('pointercancel', () => { aim = null; paint(); });

  // Teclado: setas miram e dão força; Enter ou espaço joga.
  handle.addEventListener('keydown', (event) => {
    const move = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key];
    if (!move || pool.moving()) return;
    event.preventDefault();
    aim ??= { angle: portrait.matches ? -Math.PI / 2 : 0, power: 0.6 };
    aim = { angle: aim.angle + move[0], power: Math.min(1, Math.max(0.1, aim.power + move[1])) };
    say(`Força ${Math.round(aim.power * 100)}%. Enter para jogar.`);
    paint();
  });
  handle.addEventListener('click', (event) => { if (event.detail === 0 && aim) shoot(); });
  handle.addEventListener('blur', () => { if (aim) { aim = null; paint(); } });

  qs('[data-again]', finish).addEventListener('click', () => { start(); handle.focus({ preventScroll: true }); });
  portrait.addEventListener('change', start);
  new ResizeObserver(resize).observe(canvas);
  document.fonts?.ready.then(() => paint());
 
  start();
}

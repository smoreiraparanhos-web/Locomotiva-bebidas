/* Sinuca sem tela: só posições, velocidades e regras. Roda em tests/ sem navegador.
   Unidade: 1 = 1% do lado menor da mesa. Tempo em segundos. */
const STEP = 1 / 240;
const FRICTION = 34;
const CUSHION = 0.8;
const IMPACT = 0.96;
const STOP = 1.2;

export const MAX_SPEED = 250;

export function createPool({ width, height, radius, colors = 6 }) {
  const upright = height > width;
  const long = upright ? height : width;
  const at = (along, across) => (upright ? { x: across, y: long - along } : { x: along, y: across });
  const head = at(long * 0.24, 50);
  const pocketRadius = radius * 1.75;
  const pockets = [[0, 0], [0, 100], [long, 0], [long, 100], [long / 2, -radius * 0.5], [long / 2, 100 + radius * 0.5]]
    .map(([along, across]) => at(along, across));
  const balls = [];
  let strokes = 0;

  const rack = () => {
    const gap = radius * 1.03;
    // Triângulo de seis: uma na frente, duas no meio, três atrás.
    const spots = [[0, 0], [1.74, -1], [1.74, 1], [3.48, -2], [3.48, 2], [3.48, 0]];
    balls.length = 0;
    balls.push({ id: 0, ...head, vx: 0, vy: 0, potted: false });
    for (let i = 0; i < colors; i += 1) {
      const [along, across] = spots[i];
      balls.push({ id: i + 1, ...at(long * 0.64 + along * gap, 50 + across * gap), vx: 0, vy: 0, potted: false });
    }
    strokes = 0;
  };

  const live = () => balls.filter((ball) => !ball.potted);
  const moving = () => live().some((ball) => ball.vx || ball.vy);
  const clearSpot = () => {
    // Volta ao ponto de saída; se houver bola ali, procura o espaço livre mais perto.
    for (let shift = 0; shift < 50; shift += radius) {
      for (const across of [50 + shift, 50 - shift]) {
        const spot = at(long * 0.24, across);
        if (live().every((ball) => ball.id === 0 || Math.hypot(ball.x - spot.x, ball.y - spot.y) > radius * 2.1)) return spot;
      }
    }
    return head;
  };

  const collide = (a, b) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (!distance || distance >= radius * 2) return;
    const nx = dx / distance;
    const ny = dy / distance;
    const overlap = (radius * 2 - distance) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap;
    b.x += nx * overlap; b.y += ny * overlap;
    const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (approach <= 0) return;
    const push = (approach * (1 + IMPACT)) / 2;
    a.vx -= push * nx; a.vy -= push * ny;
    b.vx += push * nx; b.vy += push * ny;
  };

  const bounce = (ball, axis, speed, size) => {
    if (ball[axis] < radius) { ball[axis] = radius; ball[speed] = Math.abs(ball[speed]) * CUSHION; }
    if (ball[axis] > size - radius) { ball[axis] = size - radius; ball[speed] = -Math.abs(ball[speed]) * CUSHION; }
  };

  /* Um passo de tempo. Devolve os números das bolas que caíram (0 é a branca). */
  const tick = () => {
    const potted = [];
    live().forEach((ball) => {
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;
      if (pockets.some((pocket) => Math.hypot(ball.x - pocket.x, ball.y - pocket.y) < pocketRadius)) {
        Object.assign(ball, { potted: true, vx: 0, vy: 0 });
        potted.push(ball.id);
        return;
      }
      bounce(ball, 'x', 'vx', width);
      bounce(ball, 'y', 'vy', height);
      const speed = Math.hypot(ball.vx, ball.vy);
      const next = speed - FRICTION * STEP;
      const scale = next > STOP ? next / speed : 0;
      ball.vx *= scale; ball.vy *= scale;
    });
    const active = live();
    active.forEach((a, i) => active.slice(i + 1).forEach((b) => collide(a, b)));
    return potted;
  };

  const advance = (seconds) => {
    const potted = [];
    for (let time = 0; time < seconds; time += STEP) potted.push(...tick());
    if (balls[0].potted && !moving()) Object.assign(balls[0], clearSpot(), { potted: false });
    return potted;
  };

  const shoot = (angle, power) => {
    if (moving() || balls[0].potted) return false;
    const speed = Math.min(1, Math.max(0, power)) * MAX_SPEED;
    balls[0].vx = Math.cos(angle) * speed;
    balls[0].vy = Math.sin(angle) * speed;
    strokes += 1;
    return true;
  };

  /* Até onde a branca vai, nessa direção, antes de bater em bola ou tabela. */
  const reach = (angle) => {
    const [cue, ...others] = balls;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const walls = [
      dx > 0 ? (width - radius - cue.x) / dx : (radius - cue.x) / dx,
      dy > 0 ? (height - radius - cue.y) / dy : (radius - cue.y) / dy,
    ].filter((distance) => distance > 0);
    const hits = others.filter((ball) => !ball.potted).map((ball) => {
      const along = (ball.x - cue.x) * dx + (ball.y - cue.y) * dy;
      const side = Math.abs((ball.x - cue.x) * dy - (ball.y - cue.y) * dx);
      return along > 0 && side < radius * 2 ? along - Math.sqrt((radius * 2) ** 2 - side ** 2) : Infinity;
    });
    return Math.max(0, Math.min(...walls, ...hits));
  };

  rack();
  return {
    width, height, radius, pockets, pocketRadius, balls, rack, moving, advance, shoot, reach,
    get strokes() { return strokes; },
    get left() { return balls.filter((ball) => ball.id && !ball.potted).length; },
  };
}

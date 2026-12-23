/* Desenha a mesa. Recebe o estado pronto: não decide nada do jogo. */
const WOOD = '#5b2c17';
const WOOD_LIGHT = '#8a4a26';
const FELT = '#0f7a5a';
const CUSHION = '#0a5d45';
const COLORS = ['#fffaf0', '#f6c51b', '#d3222f', '#8f5bff', '#ff7a1a'];

export const RAIL = 9;

export function drawPool(context, pool, scale, aim) {
  const { width, height, radius, pockets, pocketRadius, balls } = pool;
  const c = context;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, width + RAIL * 2, height + RAIL * 2);

  // Borda de madeira, tabela e feltro.
  const rounded = (inset, corner, fill) => {
    c.beginPath();
    c.roundRect(inset, inset, width + (RAIL - inset) * 2, height + (RAIL - inset) * 2, corner);
    c.fillStyle = fill;
    c.fill();
  };
  rounded(0, 13, WOOD);
  rounded(1.2, 12, WOOD_LIGHT);
  rounded(2.2, 11, WOOD);
  rounded(RAIL - 2.6, 5, CUSHION);
  rounded(RAIL, 2.5, FELT);
  c.translate(RAIL, RAIL);

  c.fillStyle = '#05130e';
  pockets.forEach(({ x, y }) => { c.beginPath(); c.arc(x, y, pocketRadius * 0.84, 0, Math.PI * 2); c.fill(); });

  if (aim) drawAim(c, pool, aim);
  balls.filter((ball) => !ball.potted).forEach((ball) => drawBall(c, ball, radius));
  if (aim) drawCue(c, balls[0], radius, aim);
}

function drawBall(c, { id, x, y }, radius) {
  const disc = (dx, dy, size, fill) => { c.beginPath(); c.arc(x + dx, y + dy, size, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
  disc(radius * 0.18, radius * 0.28, radius, 'rgb(0 0 0 / .32)');
  disc(0, 0, radius, COLORS[id]);
  if (id) {
    disc(0, 0, radius * 0.52, '#fffaf0');
    c.fillStyle = '#160b2e';
    c.font = `700 ${radius * 0.82}px Figtree, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(id, x, y + radius * 0.05);
  }
  disc(-radius * 0.4, -radius * 0.46, radius * 0.17, 'rgb(255 255 255 / .75)');
}

/* Linha até onde a branca bate primeiro. */
function drawAim(c, { balls, radius, width, height }, { angle }) {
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
  const reach = Math.min(...walls, ...hits);
  c.strokeStyle = 'rgb(255 250 240 / .75)';
  c.lineWidth = 0.7;
  c.setLineDash([2.2, 2.2]);
  c.beginPath();
  c.moveTo(cue.x + dx * radius * 1.4, cue.y + dy * radius * 1.4);
  c.lineTo(cue.x + dx * reach, cue.y + dy * reach);
  c.stroke();
  c.setLineDash([]);
  c.beginPath();
  c.arc(cue.x + dx * reach, cue.y + dy * reach, radius, 0, Math.PI * 2);
  c.stroke();
}

function drawCue(c, ball, radius, { angle, power }) {
  c.save();
  c.translate(ball.x, ball.y);
  c.rotate(angle);
  const tip = -radius * 1.4 - power * 22;
  const stick = c.createLinearGradient(tip, 0, tip - 90, 0);
  stick.addColorStop(0, '#f3dcae');
  stick.addColorStop(0.55, '#d9a55f');
  stick.addColorStop(0.56, '#d3222f');
  stick.addColorStop(1, '#6d0f18');
  c.fillStyle = stick;
  c.beginPath();
  c.moveTo(tip, -0.7); c.lineTo(tip - 90, -1.7); c.lineTo(tip - 90, 1.7); c.lineTo(tip, 0.7);
  c.fill();
  c.fillStyle = '#2f7fd6';
  c.fillRect(tip - 0.2, -0.7, 1.3, 1.4);
  c.restore();
}

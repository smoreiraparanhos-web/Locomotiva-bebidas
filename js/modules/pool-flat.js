/* A mesa vista de cima, em canvas 2D: para aparelhos sem placa de vídeo.
   Tem as mesmas funções de pool-scene.js, então o jogo não sabe qual das duas está em uso. */
const PAINT = ['#e6dcc2', '#d99a1c', '#9c1c17', '#1c3f7a', '#c25a16', '#1f6b3a', '#17130f'];
const RAIL = 10;
const [LONG, WIDE] = [200, 100];

export function createFlatView(canvas, numbers) {
  const c = canvas.getContext('2d');
  let box;
  const resize = (top) => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const tall = w < h;
    const [spanX, spanY] = tall ? [WIDE + RAIL * 2, LONG + RAIL * 2] : [LONG + RAIL * 2, WIDE + RAIL * 2];
    // No celular, a mesa ocupa a parte de baixo; no computador, o lado direito.
    const area = tall ? { x: 0, y: h * top, w, h: h * (0.98 - top) } : { x: w * 0.5, y: h * 0.16, w: w * 0.46, h: h * 0.8 };
    const scale = Math.min(area.w / spanX, area.h / spanY);
    box = { tall, scale, x: area.x + (area.w - spanX * scale) / 2, y: area.y + (area.h - spanY * scale) / 2 };
  };
  const place = (x, y) => (box.tall
    ? [box.x + (y + RAIL) * box.scale, box.y + (LONG - x + RAIL) * box.scale]
    : [box.x + (x + RAIL) * box.scale, box.y + (y + RAIL) * box.scale]);

  return {
    resize,
    project([x, , y]) { const [a, b] = place(x, y); return [a / canvas.clientWidth, b / canvas.clientHeight]; },
    unproject(fx, fy) {
      const a = (fx * canvas.clientWidth - box.x) / box.scale - RAIL;
      const b = (fy * canvas.clientHeight - box.y) / box.scale - RAIL;
      return box.tall ? [LONG - b, a] : [a, b];
    },
    draw(pool, spins, aim) {
      const ratio = canvas.width / canvas.clientWidth;
      const s = box.scale;
      const disc = (x, y, size, fill) => { const [a, b] = place(x, y); c.beginPath(); c.arc(a, b, size * s, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
      const slab = (inset, fill) => { const [a, b] = [box.x + inset * s, box.y + inset * s]; c.fillStyle = fill; c.fillRect(a, b, ((box.tall ? WIDE : LONG) + (RAIL - inset) * 2) * s, ((box.tall ? LONG : WIDE) + (RAIL - inset) * 2) * s); };
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      slab(0, '#3d1c0d'); slab(RAIL - 2.5, '#0c3b27'); slab(RAIL, '#14583a');
      pool.pockets.forEach(({ x, y }) => disc(x, y, pool.pocketRadius * 0.9, '#060403'));
      const [cue] = pool.balls;
      if (aim) {
        const [dx, dy] = [Math.cos(aim.angle), Math.sin(aim.angle)];
        const line = (from, to, width, color, dash = []) => {
          c.beginPath(); c.moveTo(...place(cue.x + dx * from, cue.y + dy * from)); c.lineTo(...place(cue.x + dx * to, cue.y + dy * to));
          c.lineWidth = width * s; c.strokeStyle = color; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
        };
        line(pool.radius * 1.5, aim.reach, 0.6, 'rgb(233 220 192 / .7)', [2.5 * s, 2.5 * s]);
        line(-pool.radius * 1.5 - aim.power * 24, -pool.radius * 1.5 - aim.power * 24 - 110, 2, '#a8703a');
      }
      pool.balls.forEach((ball, id) => {
        if (ball.potted) return;
        disc(ball.x + 0.8, ball.y + 1, pool.radius, 'rgb(0 0 0 / .4)');
        disc(ball.x, ball.y, pool.radius, PAINT[id]);
        if (!id) return;
        disc(ball.x, ball.y, pool.radius * 0.5, '#d8ccb0');
        c.fillStyle = '#120c08'; c.font = `700 ${pool.radius * 0.8 * s}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(numbers[id - 1], ...place(ball.x, ball.y));
      });
    },
  };
}

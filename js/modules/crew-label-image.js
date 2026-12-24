import { STORE } from '../../data/store.js';

/* Desenha o rótulo da turma em um canvas de 1080 x 1350 (retrato do Instagram).
   Só desenha: não conhece o formulário nem o envio. */
export const SIZE = { width: 1080, height: 1350 };
const COLOR = { red: '#cc2029', deep: '#860b13', wine: '#6e0910', gold: '#e6b54a', paper: '#f6e7c1' };
const CAPS = "'Antonio', 'Arial Narrow', sans-serif";
const NAME = "'Pirata One', serif";
const CENTER = { x: 540, y: 560 };

export const loadLabelFonts = () =>
  Promise.all([document.fonts.load("700 40px 'Antonio'", 'Ç'), document.fonts.load("400 150px 'Pirata One'", 'Ç')]);

/* O canvas não tem texto em curva: cada letra é posta e girada sobre a elipse.
   side = -1 usa a metade de cima; side = 1, a de baixo. */
function curvedText(ctx, text, { rx, ry, side, spacing }) {
  const letters = [...text];
  const widths = letters.map((letter) => ctx.measureText(letter).width + spacing);
  let offset = (spacing - widths.reduce((sum, width) => sum + width, 0)) / 2;
  let angle = 0;
  let walked = 0;
  // Anda pela elipse em passos curtos até a distância pedida, a partir do meio do arco.
  const angleAt = (distance) => {
    const step = distance < walked ? -0.001 : 0.001;
    while (Math.abs(distance - walked) > 1) {
      angle += step;
      walked += Math.sign(step) * Math.hypot(rx * Math.cos(angle), ry * Math.sin(angle)) * 0.001;
    }
    return angle;
  };
  letters.forEach((letter, index) => {
    const a = angleAt(offset + (widths[index] - spacing) / 2);
    ctx.save();
    ctx.translate(CENTER.x + rx * Math.sin(a), CENTER.y + side * ry * Math.cos(a));
    ctx.rotate(-side * Math.atan2(ry * Math.sin(a), rx * Math.cos(a)));
    ctx.fillText(letter, 0, 0);
    ctx.restore();
    offset += widths[index];
  });
}

/* Diminui a letra até o texto caber na largura. */
function fittedText(ctx, text, { x, middle, size, maxWidth, font }) {
  let current = size;
  do { ctx.font = `400 ${current}px ${font}`; current -= 4; } while (ctx.measureText(text).width > maxWidth && current > 30);
  const box = ctx.measureText('Tx');
  ctx.fillText(text, x, middle + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
}

function caps(ctx, text, y, size, spacing) {
  ctx.font = `700 ${size}px ${CAPS}`;
  const letters = [...text];
  const widths = letters.map((letter) => ctx.measureText(letter).width);
  let x = CENTER.x - (widths.reduce((sum, width) => sum + width, 0) + spacing * (letters.length - 1)) / 2;
  letters.forEach((letter, index) => { ctx.fillText(letter, x + widths[index] / 2, y); x += widths[index] + spacing; });
}

function ellipse(ctx, rx, ry, { fill, stroke, line }) {
  ctx.beginPath();
  ctx.ellipse(CENTER.x, CENTER.y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}

export function drawLabel(canvas, { name, when }) {
  const { width, height } = SIZE;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';

  const background = ctx.createRadialGradient(CENTER.x, CENTER.y, 0, CENTER.x, CENTER.y, 900);
  background.addColorStop(0, COLOR.red);
  background.addColorStop(1, COLOR.deep);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = COLOR.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, width - 44, height - 44);
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, width - 68, height - 68);

  ctx.fillStyle = COLOR.paper;
  caps(ctx, 'ENCONTRO MARCADO', 150, 56, 8);

  ellipse(ctx, 470, 316, { fill: COLOR.gold });
  ellipse(ctx, 457, 303, { fill: COLOR.paper });
  ellipse(ctx, 443, 289, { stroke: COLOR.wine, line: 3 });
  ellipse(ctx, 372, 218, { stroke: COLOR.wine, line: 2 });

  ctx.fillStyle = COLOR.wine;
  ctx.font = `700 38px ${CAPS}`;
  curvedText(ctx, 'LUGAR DE GENTE FELIZ', { rx: 390, ry: 236, side: -1, spacing: 6 });
  curvedText(ctx, STORE.address.street.toUpperCase(), { rx: 420, ry: 267, side: 1, spacing: 5 });
  caps(ctx, 'EDIÇÃO ESPECIAL', 416, 34, 8);
  caps(ctx, 'LOCOMOTIVA', 733, 34, 10);

  ctx.beginPath();
  [[56, 460], [540, 424], [1024, 460], [1024, 660], [540, 696], [56, 660]].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLOR.gold;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = COLOR.paper;
  fittedText(ctx, name, { x: 540, middle: CENTER.y, size: 170, maxWidth: 860, font: NAME });
  ctx.fillStyle = COLOR.gold;
  fittedText(ctx, when, { x: 540, middle: 1040, size: 200, maxWidth: 900, font: NAME });

  ctx.fillStyle = COLOR.paper;
  caps(ctx, `${STORE.address.street}, ${STORE.address.city}`.toUpperCase(), 1210, 40, 3);
  caps(ctx, 'PROIBIDO PARA MENORES DE 18 ANOS. BEBA COM MODERAÇÃO.', 1272, 24, 2);
}

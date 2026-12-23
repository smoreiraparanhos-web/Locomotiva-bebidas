import { STORE } from '../../data/store.js';

const [W, H] = [1080, 1350];
const INK = '#2b1d14';
const PEN = '#173a8a';

/* Desenha a comanda preenchida como imagem, para mandar no grupo. Nada sai do aparelho aqui. */
export async function drawOrder({ options, crew, time }) {
  await Promise.all(['64px Rakkas', '36px "Special Elite"', '64px "Covered By Your Grace"'].map((font) => document.fonts.load(font)));
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  const text = (value, x, y, font, color = INK, align = 'left', most) => { c.font = font; c.fillStyle = color; c.textAlign = align; c.fillText(value, x, y, most); };
  const rule = (y, dash = []) => { c.beginPath(); c.setLineDash(dash); c.moveTo(80, y); c.lineTo(W - 80, y); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.setLineDash([]); };

  c.fillStyle = '#e9dcbf';
  c.fillRect(0, 0, W, H);
  // Fibra do papel.
  for (let i = 0; i < 5200; i += 1) { c.fillStyle = `rgb(90 60 30 / ${Math.random() * 0.09})`; c.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 7, 1.4); }

  text(STORE.name, W / 2, 170, '112px Rakkas', INK, 'center', W - 160);
  text('comanda da noite', W / 2, 228, '38px "Special Elite"', INK, 'center');
  rule(270); rule(280);
  text('Na mesa', 80, 350, '34px "Special Elite"');
  text(crew || 'a turma', 270, 352, '66px "Covered By Your Grace"', PEN, 'left', W - 350);
  rule(376, [4, 8]);
  text('Horário', 80, 446, '34px "Special Elite"');
  text(time || 'depois do serviço', 270, 448, '66px "Covered By Your Grace"', PEN);
  rule(472);
  options.forEach(({ label, checked }, i) => {
    const y = 566 + i * 100;
    c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(84, y - 44, 50, 50);
    text(label, 176, y, '46px "Special Elite"');
    if (!checked) return;
    c.strokeStyle = PEN; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(80, y - 50); c.lineTo(142, y + 14); c.moveTo(140, y - 54); c.lineTo(78, y + 10); c.stroke();
    c.lineCap = 'butt';
  });
  rule(1066); rule(1076);
  text('Te esperamos na', W / 2, 1140, '34px "Special Elite"', INK, 'center');
  text(STORE.address.street, W / 2, 1216, '76px Rakkas', INK, 'center');
  text(`${STORE.address.city}, ${STORE.address.state}`, W / 2, 1268, '36px "Special Elite"', INK, 'center');
  text('Proibido para menores de 18 anos', W / 2, 1318, '26px "Special Elite"', INK, 'center');
  const blob = await new Promise((done) => { canvas.toBlob(done, 'image/png'); });
  return new File([blob], 'comanda-locomotiva.png', { type: 'image/png' });
}

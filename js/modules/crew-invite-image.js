import { STORE } from '../../data/store.js';

/* Desenha o convite da turma em um canvas de 1080 x 1350 (retrato do Instagram).
   Só desenha: não conhece o formulário nem o envio. */
export const SIZE = { width: 1080, height: 1350 };
const COLOR = { black: '#080706', white: '#f6f2ea', gold: '#e8b33c', muted: '#b8aea1' };
const TITLE = "'Sofia Sans Extra Condensed', 'Arial Narrow', sans-serif";
const TEXT = "'Sofia Sans', sans-serif";
const MARGIN = 72;
const glasses = new Image();

export function loadInviteAssets() {
  glasses.src = 'assets/images/copos/abertura.webp';
  return Promise.allSettled([glasses.decode(), document.fonts.load(`850 100px ${TITLE}`, 'Ç'), document.fonts.load(`600 30px ${TEXT}`, 'Ç')]);
}

/* Diminui a letra até o texto caber na largura e devolve o tamanho usado. */
function fittedText(ctx, text, y, size) {
  let current = size;
  do { ctx.font = `850 ${current}px ${TITLE}`; current -= 4; } while (ctx.measureText(text).width > SIZE.width - 2 * MARGIN && current > 40);
  ctx.fillText(text, MARGIN - 4, y);
}

export function drawInvite(canvas, { name, when }) {
  const { width, height } = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = COLOR.black;
  ctx.fillRect(0, 0, width, height);
  if (glasses.naturalWidth) {
    // "lighten" deixa passar só os copos: o preto da imagem some no preto do fundo.
    ctx.globalCompositeOperation = 'lighten';
    const w = 650;
    ctx.drawImage(glasses, width - w - 20, 520, w, w * glasses.naturalHeight / glasses.naturalWidth);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.fillStyle = COLOR.white;
  ctx.font = `600 34px ${TEXT}`;
  ctx.fillText('Encontro marcado', MARGIN, 100);
  fittedText(ctx, name.toUpperCase(), 318, 220);
  ctx.fillStyle = COLOR.gold;
  fittedText(ctx, when.toUpperCase(), 492, 200);

  ctx.fillStyle = COLOR.black;
  ctx.fillRect(0, 1180, width, 170);
  ctx.fillStyle = COLOR.white;
  ctx.font = `900 74px ${TITLE}`;
  ctx.fillText('LOCOMOTIVA', MARGIN, 1262);
  ctx.font = `600 32px ${TEXT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${STORE.address.street}, ${STORE.address.city}`, width - MARGIN, 1256);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOR.muted;
  ctx.font = `400 24px ${TEXT}`;
  ctx.fillText('Proibido para menores de 18 anos. Beba com moderação.', MARGIN, 1308);
}

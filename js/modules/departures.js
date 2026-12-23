import { onVisibility, prefersReducedMotion, qs, qsa } from '../utils/dom.js';
import { wrapWords } from '../utils/text.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ417';
const COLUMNS = { wide: 34, narrow: 18 };
const TURN_MS = 70;

function createFlap(letter) {
  const flap = document.createElement('span');
  flap.className = 'flap';
  flap.setAttribute('aria-hidden', 'true');
  flap.dataset.letter = letter;
  flap.textContent = letter;
  return flap;
}

function turn(flap, turns) {
  const { letter } = flap.dataset;
  if (letter === ' ') return;
  flap.classList.add('is-turning');
  const step = (left) => {
    flap.textContent = left ? LETTERS[Math.floor(Math.random() * LETTERS.length)] : letter;
    if (left) setTimeout(step, TURN_MS, left - 1);
    else flap.classList.remove('is-turning');
  };
  step(turns);
}

/* Painel de partidas: cada pergunta vira uma fileira de palhetas que giram até formar o texto.
   O leitor de tela recebe a pergunta inteira pelo aria-label do link. */
export function initDepartures() {
  const board = qs('.board');
  const wide = matchMedia('(min-width: 60rem)');
  const rows = qsa('a', board).map((link) => ({ link, text: link.textContent.trim(), icon: qs('.icon', link) }));

  const build = () => {
    const columns = wide.matches ? COLUMNS.wide : COLUMNS.narrow;
    board.style.setProperty('--columns', columns);
    rows.forEach(({ link, text, icon }) => {
      const lines = wrapWords(text, columns).map((line) => line.padEnd(columns));
      link.setAttribute('aria-label', text);
      // O espaço entre as linhas não aparece; evita que duas palavras se juntem no texto lido.
      link.replaceChildren(...lines.flatMap((line) => [...[...line].map(createFlap), ' ']));
      if (wide.matches) link.lastElementChild.replaceChildren(icon);
    });
  };

  board.classList.add('is-flaps');
  build();
  wide.addEventListener('change', build);

  if (prefersReducedMotion()) return;
  onVisibility(board, (visible) => {
    if (!visible) return;
    rows.forEach(({ link }, row) => qsa('.flap', link).forEach((flap, column) => turn(flap, 4 + row * 2 + Math.floor(column / 3))));
  }, '0px 0px -25% 0px');
}

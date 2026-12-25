import { STORE } from '../../data/store.js';
import { qs, qsa } from '../utils/dom.js';
import { openingStatus } from './opening-status.js';

/* O HTML já diz os horários; aqui entra só o que muda com o relógio. */
export function initOpeningHours() {
  const status = qs('[data-open-status]');
  const rows = qsa('[data-days]');
  const render = () => {
    const { open, day, holiday, detail } = openingStatus(STORE.hours);
    const text = holiday ? 'Feriado: confirme o horário' : `${open ? 'Aberto agora' : 'Fechado agora'}, ${detail}`;
    if (status.textContent === text) return;
    status.textContent = text;
    status.dataset.openStatus = open && !holiday ? 'open' : 'closed';
    rows.forEach((row) => row.classList.toggle('is-today', row.dataset.days.split(' ').includes(String(day))));
  };
  render();
  setInterval(render, 60_000);
}

import { qs } from '../utils/dom.js';
import { readStorage, writeStorage } from '../utils/storage.js';

const KEY = 'locomotiva:adult';

/* Confirmação de idade na primeira visita. O "sim" fica guardado no navegador. */
export function initAgeGate() {
  const dialog = qs('#age-gate');
  if (!dialog?.showModal || readStorage(KEY, false)) return;

  // O Chrome fecha <dialog> com Esc ou com o "voltar" do Android mesmo cancelando o evento.
  let confirmed = false;
  dialog.addEventListener('close', () => { if (!confirmed) dialog.showModal(); });
  dialog.addEventListener('click', (event) => {
    const answer = event.target.closest('[data-age]')?.dataset.age;
    if (answer === 'yes') {
      confirmed = true;
      writeStorage(KEY, true);
      dialog.close();
    } else if (answer === 'no') {
      qs('[data-age-question]', dialog).hidden = true;
      qs('[data-age-denied]', dialog).hidden = false;
    }
  });
  dialog.showModal();
}

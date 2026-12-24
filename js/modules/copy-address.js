import { STORE } from '../../data/store.js';
import { qs } from '../utils/dom.js';

/* Para colar no aplicativo de corrida. O botão só aparece onde o navegador permite copiar. */
export function initCopyAddress() {
  const button = qs('[data-copy]');
  if (!navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(`${STORE.address.street}, ${STORE.address.city} - RS`);
    qs('span', button).textContent = 'Endereço copiado';
  });
}

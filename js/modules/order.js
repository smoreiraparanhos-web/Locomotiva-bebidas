import { qs, qsa } from '../utils/dom.js';
import { inviteLink, inviteText } from './invite.js';
import { drawOrder } from './order-image.js';

/* A comanda: o que a pessoa marca vira convite. No celular vai a imagem da comanda;
   onde o navegador não compartilha arquivo, o link abre o WhatsApp com o texto. */
export function initOrder() {
  const form = qs('.order');
  const send = qs('[data-invite]', form);
  const url = qs('link[rel="canonical"]').href;
  let file = null;
  let wait;

  const read = () => {
    const options = qsa('input[type="checkbox"]', form).map((input) => ({ label: input.dataset.label, value: input.value, checked: input.checked }));
    return { options, plans: options.filter((option) => option.checked).map((option) => option.value), crew: form.elements.crew.value.trim(), time: form.elements.time.value.replace(':', 'h') };
  };

  const canShareFiles = () => {
    try { return navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }) ?? false; } catch { return false; }
  };
  const sharesFiles = matchMedia('(pointer: coarse)').matches && canShareFiles();

  const update = () => {
    const order = read();
    send.href = inviteLink(order, url);
    if (!sharesFiles) return;
    // A imagem fica pronta antes do toque: o navegador só abre o compartilhamento logo após o gesto.
    file = null;
    clearTimeout(wait);
    wait = setTimeout(async () => { file = await drawOrder(order); }, 250);
  };

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  send.addEventListener('click', async (event) => {
    if (!file) return;
    event.preventDefault();
    try {
      await navigator.share({ files: [file], text: inviteText(read(), url) });
    } catch (error) {
      if (error.name !== 'AbortError') location.href = send.href;
    }
  });
  update();
}

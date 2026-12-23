import { qsa } from '../utils/dom.js';
import { whatsappLink } from '../services/whatsapp.js';

/* Completa os links [data-whatsapp] com a mensagem pronta.
   Sem JavaScript, o href do HTML já abre a conversa, só que sem o texto. */
export function initWhatsappLinks() {
  qsa('[data-whatsapp]').forEach((link) => { link.href = whatsappLink(link.dataset.whatsapp); });
}

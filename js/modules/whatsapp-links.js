import { qsa } from '../utils/dom.js';
import { shareLink, whatsappLink } from '../services/whatsapp.js';

/* Completa os links com a mensagem pronta: [data-whatsapp] fala com a loja, [data-share] com os amigos.
   Sem JavaScript, o href do HTML já abre a conversa ou o convite. */
export function initWhatsappLinks() {
  qsa('[data-whatsapp]').forEach((link) => { link.href = whatsappLink(link.dataset.whatsapp); });
  qsa('[data-share]').forEach((link) => { link.href = shareLink(link.dataset.share); });
}

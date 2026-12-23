import { STORE } from '../../data/store.js';

/* Endereço direto: o wa.me redireciona para cá e, em alguns aparelhos, estraga acentos no caminho. */
export const whatsappLink = (message) =>
  `https://api.whatsapp.com/send?phone=${STORE.whatsapp}&text=${encodeURIComponent(message)}`;

/* Sem número: a pessoa escolhe para qual amigo ou grupo mandar. */
export const shareLink = (message) => `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;

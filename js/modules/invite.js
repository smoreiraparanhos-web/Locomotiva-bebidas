import { STORE } from '../../data/store.js';
import { shareLink } from '../services/whatsapp.js';

const list = new Intl.ListFormat('pt-BR', { type: 'conjunction' });

/* O texto do convite. Campo vazio não aparece. */
export function inviteText({ plans, crew, time }, url) {
  return [
    `Bora na Locomotiva${time ? `, ${time}` : ' depois do serviço'}?`,
    crew && `Na mesa: ${crew}.`,
    plans.length && `Hoje é dia de ${list.format(plans)}.`,
    `${STORE.address.street}, ${STORE.address.city}.`,
    url,
  ].filter(Boolean).join('\n');
}

export const inviteLink = (order, url) => shareLink(inviteText(order, url));

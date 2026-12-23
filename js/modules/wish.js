import { STORE } from '../../data/store.js';
import { qs, qsa } from '../utils/dom.js';
import { shareLink } from '../services/whatsapp.js';

const list = new Intl.ListFormat('pt-BR', { type: 'conjunction' });

export const wishText = (choices) => (choices.length ? list.format(choices) : 'sair de casa');

export const inviteText = (choices, url) =>
  `Bora na Locomotiva depois do serviço? Hoje eu quero ${wishText(choices)}. ${STORE.address.street}, ${STORE.address.city}. ${url}`;

/* "Tá procurando o quê?": as escolhas montam a frase da tela e o convite para a turma. */
export function initWish() {
  const form = qs('.wish');
  const sentence = qs('[data-wish]', form);
  const send = qs('[data-invite]', form);
  const url = qs('link[rel="canonical"]').href;
  const update = () => {
    const choices = qsa('input:checked', form).map((input) => input.value);
    sentence.textContent = wishText(choices);
    send.href = shareLink(inviteText(choices, url));
  };
  form.addEventListener('change', update);
  update();
}

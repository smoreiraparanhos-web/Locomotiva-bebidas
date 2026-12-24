import { qs, qsa } from '../utils/dom.js';

/* Escolher uma bebida mostra a prateleira dela e troca a luz da página (data-tema no <html>).
   Sem JavaScript, cada escolha é um link comum e todas as prateleiras aparecem. */
export function initMenu() {
  const picks = qsa('.pick');
  const shelves = qsa('.shelf');
  const names = shelves.map((shelf) => shelf.id);

  const show = (name) => {
    document.documentElement.dataset.tema = name;
    shelves.forEach((shelf) => { shelf.hidden = shelf.id !== name; });
    picks.forEach((pick) => pick.setAttribute('aria-current', String(pick.hash === `#${name}`)));
  };
  // O endereço guarda a escolha: dá para mandar o link direto dos gins, e o voltar do navegador funciona.
  const follow = () => { if (names.includes(location.hash.slice(1))) show(location.hash.slice(1)); };

  show(names[0]);
  follow();
  addEventListener('hashchange', follow);
  picks.forEach((pick) => pick.addEventListener('click', () => {
    show(pick.hash.slice(1));
    qs('h3', qs(pick.hash)).focus({ preventScroll: true });
  }));
}

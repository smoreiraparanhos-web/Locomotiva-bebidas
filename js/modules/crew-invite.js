import { qs, qsa } from '../utils/dom.js';
import { SIZE, drawInvite, loadInviteAssets } from './crew-invite-image.js';
import { inviteText, whenText } from './crew-invite-text.js';

const FILE_NAME = 'convite-da-turma.png';

function download(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = FILE_NAME;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/* A seção vem escondida no HTML: sem JavaScript não há como desenhar a imagem. */
export function initCrewInvite() {
  const section = qs('#turma');
  const form = qs('form', section);
  const canvas = qs('canvas', section);
  const status = qs('[role="status"]', section);
  const read = () => {
    const { name, day, time } = form.elements;
    return { name: name.value.trim(), when: whenText(day.value, time.value) };
  };
  const draw = () => {
    const { name, when } = read();
    drawInvite(canvas, { name: name || 'Sua turma', when });
    canvas.setAttribute('aria-label', `Prévia do convite: ${name || 'Sua turma'}. ${when}.`);
  };
  const toFile = () => new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(new File([blob], FILE_NAME, { type: 'image/png' })), 'image/png');
  });

  canvas.width = SIZE.width;
  canvas.height = SIZE.height;
  section.hidden = false;
  // Com o convite em imagem no ar, "Convidar a turma" leva até ele; sem JavaScript, o link manda o convite em texto.
  qsa('[data-crew-link]').forEach((link) => {
    link.href = '#turma';
    link.removeAttribute('target');
    qs('.icon', link).remove();
  });
  draw();
  // Os copos só são baixados quando a pessoa chega perto do convite.
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadInviteAssets().finally(draw);
  }, { rootMargin: '800px' }).observe(section);
  form.addEventListener('input', () => {
    form.elements.name.setCustomValidity('');
    status.textContent = '';
    draw();
  });

  // Só oferece "Enviar" onde o aparelho manda imagem de verdade; nos outros, baixar vira o caminho.
  const canShare = Boolean(navigator.canShare?.({ files: [new File([''], FILE_NAME, { type: 'image/png' })] }));
  qs('[value="share"]', form).hidden = !canShare;
  qs('[value="download"]', form).className = `button ${canShare ? 'button--line' : 'button--gold'}`;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { name, when } = read();
    const field = form.elements.name;
    if (!name) {
      field.setCustomValidity('Escreva o nome da turma.');
      field.reportValidity();
      return;
    }
    const wantsShare = canShare && event.submitter?.value !== 'download';
    const file = await toFile();
    if (wantsShare) {
      try {
        await navigator.share({ files: [file], text: inviteText(name, when) });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return; // a pessoa desistiu
      }
    }
    download(file);
    status.textContent = 'Imagem baixada. Agora é só enviar no grupo ou postar.';
  });
}

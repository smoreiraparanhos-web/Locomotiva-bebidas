import { CAMPAIGNS } from '../../data/campaigns.js';
import { escapeHtml, qs } from '../utils/dom.js';
import { whatsappLink } from '../services/whatsapp.js';
import { activeCampaigns } from './campaign-schedule.js';

const campaignMarkup = ({ title, text, image, message }) => `<li class="campaign">
    <img src="${escapeHtml(image.src)}" width="${image.width}" height="${image.height}" alt="${escapeHtml(image.alt)}" loading="lazy">
    <div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p>
    <a class="button button--light" href="${escapeHtml(whatsappLink(message))}" target="_blank" rel="noopener noreferrer"><svg class="icon" aria-hidden="true"><use href="#icon-whatsapp"/></svg>Saber mais</a></div>
  </li>`;

export function initCampaigns() {
  const section = qs('.campaigns');
  const active = activeCampaigns(CAMPAIGNS);
  if (!active.length) return;
  qs('.campaigns__list', section).innerHTML = active.map(campaignMarkup).join('');
  section.hidden = false;
}

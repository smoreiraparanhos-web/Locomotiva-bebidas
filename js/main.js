import { initAgeGate } from './modules/age-gate.js';
import { initCampaigns } from './modules/campaigns.js';
import { initCopyAddress } from './modules/copy-address.js';
import { initCrewInvite } from './modules/crew-invite.js';
import { initDrinkList } from './modules/drink-list.js';
import { initMap } from './modules/map.js';
import { initOpeningHours } from './modules/opening-hours.js';
import { initPour } from './modules/pour.js';
import { initSearch } from './modules/search.js';
import { initWhatsappLinks } from './modules/whatsapp-links.js';

/* Um módulo com defeito não pode levar os outros junto. */
[initWhatsappLinks, initAgeGate, initOpeningHours, initSearch, initDrinkList, initCampaigns, initCopyAddress, initCrewInvite, initMap, initPour].forEach((init) => {
  try { init(); } catch (error) { console.error(error); }
});

/* Avisa o script do <head>: sem este sinal, a página volta ao modo sem JavaScript. */
document.documentElement.dataset.ready = 'true';

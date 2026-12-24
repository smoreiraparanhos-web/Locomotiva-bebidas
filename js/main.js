import { initAgeGate } from './modules/age-gate.js';
import { initCampaigns } from './modules/campaigns.js';
import { initCopyAddress } from './modules/copy-address.js';
import { initDock } from './modules/dock.js';
import { initMap } from './modules/map.js';
import { initMenu } from './modules/menu.js';
import { initWhatsappLinks } from './modules/whatsapp-links.js';

/* Um módulo com defeito não pode levar os outros junto. */
[initWhatsappLinks, initAgeGate, initMenu, initDock, initCampaigns, initCopyAddress, initMap].forEach((init) => {
  try { init(); } catch (error) { console.error(error); }
});

/* Avisa o script do <head>: sem este sinal, a página volta ao modo sem JavaScript. */
document.documentElement.dataset.ready = 'true';

import { initAgeGate } from './modules/age-gate.js';
import { initCampaigns } from './modules/campaigns.js';
import { initDock } from './modules/dock.js';
import { initMap } from './modules/map.js';
import { initPoolGame } from './modules/pool-game.js';
import { initWhatsappLinks } from './modules/whatsapp-links.js';
import { initOrder } from './modules/order.js';

/* Um módulo com defeito não pode levar os outros junto. */
[initWhatsappLinks, initAgeGate, initOrder, initPoolGame, initDock, initCampaigns, initMap].forEach((init) => {
  try { init(); } catch (error) { console.error(error); }
});

/* Avisa o script do <head>: sem este sinal, ele acende o letreiro e tira a mesa parada. */
document.documentElement.dataset.ready = 'true';

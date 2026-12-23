import { PRODUCTS } from '../data/products.js';
import { initAgeGate } from './modules/age-gate.js';
import { initCampaigns } from './modules/campaigns.js';
import { initCatalog } from './modules/catalog.js';
import { initGallery } from './modules/gallery.js';
import { initHeader } from './modules/header.js';
import { createListStore } from './modules/list-store.js';
import { initMap } from './modules/map.js';
import { initOrderList } from './modules/order-list.js';
import { initReveal } from './modules/reveal.js';
import { initWhatsappLinks } from './modules/whatsapp-links.js';

const list = initOrderList(createListStore(PRODUCTS));

/* Um módulo com defeito não pode levar os outros junto: a venda pelo WhatsApp vem primeiro. */
[
  initWhatsappLinks,
  initAgeGate,
  initHeader,
  () => initCatalog({ onRender: list.paint }),
  initCampaigns,
  initGallery,
  initMap,
  initReveal,
].forEach((init) => {
  try { init(); } catch (error) { console.error(error); }
});

/* Avisa o script do <head>: sem este sinal, ele revela o que espera animação. */
document.documentElement.dataset.ready = 'true';

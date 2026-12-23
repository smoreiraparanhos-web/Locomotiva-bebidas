import { escapeHtml } from '../utils/dom.js';
import { productLabel, productMessage, whatsappLink } from '../services/whatsapp.js';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/* Toda foto de produto é exportada no mesmo quadro, com a base do produto na borda de baixo. */
const PHOTO = { width: 480, height: 720 };

export function productPhoto({ id, category, alt }, { decorative = false } = {}) {
  return `<img src="assets/images/products/${category}/${id}.webp" width="${PHOTO.width}" height="${PHOTO.height}"
    alt="${decorative ? '' : escapeHtml(alt)}" loading="lazy" decoding="async">`;
}

const priceMarkup = (price) => (price === null
  ? '<p class="product__price product__price--ask">Valor sob consulta</p>'
  : `<p class="product__price">${currency.format(price)}</p>`);

export function productCard(product) {
  const { id, name, detail, volume, price, promo, category, featured } = product;
  const label = escapeHtml(productLabel(product));
  return `<li class="product${featured ? ' product--featured' : ''}" data-tone="${category}">
    <div class="product__stage">
      ${promo ? `<p class="product__promo">${escapeHtml(promo)}</p>` : ''}
      ${productPhoto(product)}
      <button class="product__add" type="button" data-add="${id}" aria-label="Pôr na lista: ${label}">
        <svg class="icon" aria-hidden="true"><use href="#icon-plus"/></svg><span class="product__quantity" data-quantity="${id}" hidden></span>
      </button>
    </div>
    <div class="product__body">
      <h4 class="product__name">${escapeHtml(name)}</h4>
      <p class="product__detail">${[detail, volume].filter(Boolean).map(escapeHtml).join(', ')}</p>
      ${priceMarkup(price)}
      <a class="product__ask" href="${escapeHtml(whatsappLink(productMessage(product)))}" target="_blank" rel="noopener noreferrer" aria-label="Consultar ${label} no WhatsApp">
        <svg class="icon" aria-hidden="true"><use href="#icon-whatsapp"/></svg>Consultar</a>
    </div>
  </li>`;
}

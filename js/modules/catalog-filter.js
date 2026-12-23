/* Regras de busca do catálogo, sem DOM: fáceis de testar em tests/. */
export const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().trim();

export function filterProducts(products, { category = 'todas', query = '' } = {}) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    if (category !== 'todas' && product.category !== category) return false;
    const haystack = normalize([product.name, product.detail, product.volume, product.category].filter(Boolean).join(' '));
    return words.every((word) => haystack.includes(word));
  });
}

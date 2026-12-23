import { readStorage, writeStorage } from '../utils/storage.js';

const KEY = 'locomotiva:list';
const MAX_QUANTITY = 99;

/* Estado da lista de consulta: { idDoProduto: quantidade }. Sem DOM, testável. */
export function createListStore(products, { read = readStorage, write = writeStorage } = {}) {
  const byId = new Map(products.map((product) => [product.id, product]));
  const listeners = new Set();
  const saved = read(KEY, {});
  // Descarta produtos que saíram do catálogo desde a última visita.
  const quantities = new Map(Object.entries(saved ?? {})
    .filter(([id, quantity]) => byId.has(id) && Number.isInteger(quantity) && quantity > 0));

  const commit = () => {
    write(KEY, Object.fromEntries(quantities));
    listeners.forEach((listener) => listener());
  };

  return {
    quantityOf: (id) => quantities.get(id) ?? 0,
    items: () => Array.from(quantities, ([id, quantity]) => ({ product: byId.get(id), quantity })),
    total: () => Array.from(quantities.values()).reduce((sum, quantity) => sum + quantity, 0),
    change(id, step) {
      if (!byId.has(id)) return;
      const next = Math.min(MAX_QUANTITY, (quantities.get(id) ?? 0) + step);
      if (next > 0) quantities.set(id, next);
      else quantities.delete(id);
      commit();
    },
    clear() { quantities.clear(); commit(); },
    subscribe(listener) { listeners.add(listener); },
  };
}

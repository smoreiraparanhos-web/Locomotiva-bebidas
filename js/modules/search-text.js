/* "ciroc" encontra "Cîroc"; "polar lata" encontra "Cerveja Polar, Latão". */
export const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
export const matches = (query, text) => plain(query).split(/\s+/).every((word) => plain(text).includes(word));

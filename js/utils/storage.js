/* localStorage pode estar bloqueado (aba anônima, política do navegador): falhar aqui
   nunca deve derrubar o site, só perder a memória entre visitas. */
export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* segue sem guardar */ }
}

import { FRAME_COUNT, loadOrder, nearestLoaded } from './pour-frames.js';

const PARALLEL = 6;
const AHEAD = 14; // quadros prontos para cada lado
const source = (index) => `assets/images/servir/${String(index).padStart(2, '0')}.webp`;

/* Guarda todos os quadros comprimidos e só alguns prontos para desenhar, em volta do atual.
   Prontos, os 96 ocupariam uns 200 MB; assim ficam em torno de 60 MB, sem abrir imagem na hora de desenhar. */
export function createFrameStore(onReady) {
  const blobs = new Map();
  const ready = new Map();
  const opening = new Set();
  let center = 0;
  const near = (index) => Math.abs(index - center) <= AHEAD;

  const open = async (index) => {
    if (ready.has(index) || opening.has(index) || !blobs.has(index)) return;
    opening.add(index);
    try {
      const bitmap = await createImageBitmap(blobs.get(index));
      // Os espaçados ficam sempre prontos: são o socorro de uma rolagem muito rápida.
      if (near(index) || index % 8 === 0) { ready.set(index, bitmap); onReady(); } else bitmap.close();
    } catch { /* quadro com defeito: vale o vizinho */ }
    opening.delete(index);
  };

  return {
    load() {
      const queue = loadOrder(FRAME_COUNT);
      const next = async () => {
        while (queue.length) {
          const index = queue.shift();
          try {
            const response = await fetch(source(index));
            if (response.ok) blobs.set(index, await response.blob());
          } catch { /* sem rede: vale o vizinho */ }
          if (near(index) || index % 8 === 0) await open(index);
        }
      };
      for (let i = 0; i < PARALLEL; i += 1) next();
    },
    /* O quadro pedido, ou o mais próximo pronto. `around` diz em volta de qual manter os vizinhos. */
    at(around, index = around) {
      if (around !== center) {
        center = around;
        ready.forEach((bitmap, key) => { if (!near(key) && key % 8) { bitmap.close(); ready.delete(key); } });
        for (let step = 0; step <= AHEAD; step += 1) { open(around + step); open(around - step); }
      }
      const found = nearestLoaded(ready.keys(), index);
      return { index: found, bitmap: ready.get(found) };
    },
  };
}

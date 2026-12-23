/* Servidor local sem dependências: `npm start` e abra o endereço impresso.
   Serve sob /Locomotiva-bebidas/, como no GitHub Pages, para acusar caminho absoluto errado. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const BASE = '/Locomotiva-bebidas/';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

export function serve(port = 8000) {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/') return response.writeHead(302, { location: BASE }).end();
    const relative = path.startsWith(BASE) ? path.slice(BASE.length) : null;
    const file = relative === null ? null : normalize(join(ROOT, relative.endsWith('/') || !relative ? `${relative}index.html` : relative));
    try {
      if (!file?.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) throw new Error('fora do projeto');
      const body = await readFile(file);
      return response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      const body = await readFile(join(ROOT, '404.html'));
      return response.writeHead(404, { 'content-type': TYPES['.html'] }).end(body);
    }
  });
  return new Promise((resolve) => { server.listen(port, '127.0.0.1', () => resolve(server)); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT) || 8000);
  console.log(`http://localhost:${server.address().port}${BASE}`);
}

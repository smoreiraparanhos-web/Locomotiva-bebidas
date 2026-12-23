import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS } from '../data/products.js';
import { STORE } from '../data/store.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const walk = (folder) => readdirSync(join(ROOT, folder), { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
const html = read('index.html');

test('todo arquivo citado no HTML existe', () => {
  const paths = [...html.matchAll(/(?:src|srcset|href)="((?:assets|css|js)\/[^"#]+)"/g)].map((match) => match[1]);
  assert.ok(paths.length > 25);
  paths.forEach((path) => assert.ok(existsSync(join(ROOT, path)), path));
});

test('todo url() do CSS e todo import do JS existe', () => {
  walk('css').forEach((file) => [...readFileSync(file, 'utf8').matchAll(/url\('([^')]+)'\)/g)]
    .forEach(([, path]) => assert.ok(existsSync(resolve(dirname(file), path)), `${file}: ${path}`)));
  walk('js').forEach((file) => [...readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)]
    .forEach(([, path]) => assert.ok(existsSync(resolve(dirname(file), path)), `${file}: ${path}`)));
});

test('todo produto tem foto, e toda foto tem produto', () => {
  const expected = PRODUCTS.map(({ id, category }) => join(ROOT, `assets/images/products/${category}/${id}.webp`)).sort();
  assert.deepEqual(walk('assets/images/products').sort(), expected);
});

test('os 35 originais estão preservados', () => {
  assert.equal(walk('assets/originals').filter((file) => file.endsWith('.png')).length, 35);
});

test('toda foto recortada é usada no site, e vem de um original', () => {
  const script = read('tools/assets/crops.sh');
  walk('assets/images/photos').forEach((file) => {
    const name = file.split('/').pop();
    assert.ok(html.includes(`assets/images/photos/${name}`), `${name} não aparece no HTML`);
    assert.ok(script.includes(name.replace('.webp', '')), `${name} não está em crops.sh`);
  });
});

test('o índice do HTML mostra a quantidade real de cada categoria', () => {
  CATEGORIES.forEach(({ id }) => {
    const [, shown] = html.match(new RegExp(`href="#${id}"><b>(\\d+)</b>`));
    assert.equal(Number(shown), PRODUCTS.filter(({ category }) => category === id).length, id);
  });
});

test('todo link interno aponta para um id que existe', () => {
  const generated = new Set(PRODUCTS.map(({ category }) => category)); // abertos pelo catálogo
  [...html.matchAll(/href="#([^"]+)"/g)].forEach(([, id]) => {
    assert.ok(html.includes(`id="${id}"`) || generated.has(id), `#${id}`);
  });
});

test('telefone e endereço são iguais no HTML, no JSON-LD e em store.js', () => {
  const numbers = [...html.matchAll(/wa\.me\/(\d+)/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(numbers)], [STORE.whatsapp]);
  const business = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(business.telephone, `+${STORE.whatsapp}`);
  assert.equal(business.address.streetAddress, STORE.address.street);
  assert.equal(business.address.addressLocality, STORE.address.city);
  assert.deepEqual(business.sameAs, [STORE.instagram]);
  assert.ok(html.includes(STORE.address.street) && html.includes(STORE.phoneDisplay));
});

test('SEO básico: um h1, título e descrição em tamanho útil, canonical', () => {
  assert.equal(html.match(/<h1/g).length, 1);
  assert.ok(html.match(/<title>(.+)<\/title>/)[1].length <= 60);
  const description = html.match(/name="description" content="([^"]+)"/)[1].length;
  assert.ok(description >= 110 && description <= 165, `descrição com ${description}`);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  assert.ok(read('sitemap.xml').includes(`<loc>${canonical}</loc>`));
});

test('o conceito antigo fica fora do Google', () => {
  assert.match(read('archive/concept-distillery/index.html'), /name="robots" content="noindex"/);
});

test('imagens do site continuam leves', () => {
  walk('assets/images').forEach((file) => assert.ok(statSync(file).size < 260_000, `${file}: ${statSync(file).size}`));
});

test('o hash da CSP corresponde ao script do head', () => {
  const [, inline] = html.match(/<script>(.*?)<\/script>/s);
  assert.ok(html.includes(`'sha256-${createHash('sha256').update(inline).digest('base64')}'`));
});

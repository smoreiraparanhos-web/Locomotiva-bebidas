import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { STORE } from '../data/store.js';
import { FRAME_COUNT } from '../js/modules/pour-frames.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const walk = (folder) => readdirSync(join(ROOT, folder), { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
const html = read('index.html');

test('todo arquivo citado no HTML existe', () => {
  const paths = [...html.matchAll(/(?:src|srcset|href)="((?:assets|css|js)\/[^"#]+)"/g)]
    .flatMap((match) => match[1].split(',').map((candidate) => candidate.trim().split(' ')[0]));
  assert.ok(paths.length > 15);
  paths.forEach((path) => assert.ok(existsSync(join(ROOT, path)), path));
});

test('todo url() do CSS e todo import do JS existe', () => {
  walk('css').forEach((file) => [...readFileSync(file, 'utf8').matchAll(/url\('([^')]+)'\)/g)]
    .forEach(([, path]) => assert.ok(existsSync(resolve(dirname(file), path)), `${file}: ${path}`)));
  walk('js').forEach((file) => [...readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)]
    .forEach(([, path]) => assert.ok(existsSync(resolve(dirname(file), path)), `${file}: ${path}`)));
});

test('os 35 originais estão preservados', () => {
  assert.equal(walk('assets/originals').filter((file) => file.endsWith('.png')).length, 35);
});

test('toda foto publicada é usada', () => {
  const used = html + walk('css').map((file) => readFileSync(file, 'utf8')).join('');
  ['photos', 'bebidas', 'copos'].flatMap((folder) => walk(`assets/images/${folder}`)).forEach((file) => {
    const name = file.split('/').pop();
    assert.ok(used.includes(name), `${name} não é usada`);
  });
});

test('todo link interno aponta para um id que existe', () => {
  [...html.matchAll(/href="#([^"]+)"/g)].forEach(([, id]) => assert.ok(html.includes(`id="${id}"`), `#${id}`));
});

test('telefone e endereço são iguais no HTML, no JSON-LD e em store.js', () => {
  const numbers = [...html.matchAll(/wa\.me\/(\d+)/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(numbers)], [STORE.whatsapp]);
  const business = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(business.telephone, `+${STORE.whatsapp}`);
  assert.equal(business.address.streetAddress, STORE.address.street);
  assert.equal(business.address.addressLocality, STORE.address.city);
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const spoken = (clock) => (clock === '00:00' ? 'à meia-noite' : `às ${Number(clock.slice(0, 2))}h`);
  STORE.hours.forEach(({ opens, closes }, day) => {
    const listed = business.openingHoursSpecification.filter(({ dayOfWeek }) => dayOfWeek.includes(names[day]));
    assert.deepEqual(listed.map((item) => [item.opens, item.closes]), [[opens, closes]], names[day]);
    const [, shown] = html.match(new RegExp(`data-days="[^"]*${day}[^"]*">.*?<td>(.*?)</td>`));
    assert.equal(shown, `${Number(opens.slice(0, 2))}h ${spoken(closes)}`, names[day]);
  });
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

test('o preço escrito é o mesmo que a lista soma, e o kit custa mais que a garrafa', () => {
  const cards = [...html.matchAll(/<li class="drink".*?<\/li>/gs)].map(([card]) => card);
  assert.equal(cards.length, 32);
  cards.forEach((card) => {
    const prices = [...card.matchAll(/<data[^>]*value="([\d.]+)">[^R]*R\$ ([\d,]+)/g)];
    prices.forEach(([, value, shown]) => assert.equal(Number(value).toFixed(2).replace('.', ','), shown, card));
    if (prices.length === 2) assert.ok(Number(prices[1][1]) > Number(prices[0][1]), card);
    // A mensagem da bebida cita o preço do cartão, ou pergunta quando não há.
    assert.ok(card.includes(prices.length ? `No site está por R$ ${prices[0][2]}.` : 'Qual é o preço?'), card);
  });
});

test('"kits a partir de" é mesmo o menor preço de kit', () => {
  const kits = [...html.matchAll(/class="drink__kit"><data value="([\d.]+)"/g)].map(([, value]) => Number(value));
  const shown = html.match(/data-kit-from>R\$ ([\d,]+)</)[1];
  assert.equal(Math.min(...kits).toFixed(2).replace('.', ','), shown);
});

test('a cena da garrafa tem todos os quadros e cabe em 1,3 MB', () => {
  const frames = walk('assets/images/servir');
  assert.equal(frames.length, FRAME_COUNT);
  assert.ok(frames.reduce((sum, file) => sum + statSync(file).size, 0) < 1_300_000);
});

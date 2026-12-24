/* Percurso real em navegador: npm run test:browser (ou node tests/browser.js Tablet, para rodar só um)
   Sobe o servidor local e confere, em cinco telas, erros, layout, cardápio, mapa e links. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { STORE } from '../data/store.js';
import { BASE, serve } from '../tools/serve.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const SCREENS = [
  { name: 'Android pequeno', width: 360, height: 640, touch: true },
  { name: 'Android comum', width: 412, height: 915, touch: true },
  { name: 'Tablet', width: 820, height: 1180, touch: true },
  { name: 'Notebook', width: 1366, height: 768 },
  { name: 'Monitor grande', width: 1920, height: 1080 },
];

const server = await serve(0);
const url = `http://localhost:${server.address().port}${BASE}`;
const browser = await chromium.launch();
const messageOf = (href) => new URL(href).searchParams.get('text');

async function openPage(screen, { ...options } = {}) {
  const context = await browser.newContext({ viewport: screen, hasTouch: Boolean(screen.touch), isMobile: Boolean(screen.touch), ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  return { context, page, problems };
}

/* Cada escolha mostra só a prateleira dela e troca a cor da página; o voltar do navegador desfaz. */
async function checkMenu(page) {
  const light = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--light'));
  const seen = new Set();
  const picks = await page.locator('.pick').all();
  assert.equal(picks.length, 5);
  for (const pick of picks) {
    const id = (await pick.getAttribute('href')).slice(1);
    await pick.click();
    assert.deepEqual(await page.locator('.shelf').evaluateAll((all) => all.filter((shelf) => shelf.checkVisibility()).map((shelf) => shelf.id)), [id]);
    assert.equal(await page.locator('.pick[aria-current="true"]').getAttribute('href'), `#${id}`);
    seen.add(await light());
  }
  assert.equal(seen.size, 5, 'uma cor por categoria');
  await page.goBack();
  await page.waitForFunction(() => document.documentElement.dataset.tema === 'gins');
}

/* Um link direto para os gins já abre nos gins. */
async function checkDirectLink() {
  const { context, page, problems } = await openPage(SCREENS[1]);
  await page.goto(`${url}#gins`);
  await page.reload();
  assert.equal(await page.locator('.shelf:not([hidden])').getAttribute('id'), 'gins');
  assert.deepEqual(problems, []);
  await context.close();
}

async function checkCopy() {
  const { context, page } = await openPage(SCREENS[1], { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.click('[data-age="yes"]');
  await page.click('[data-copy]');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${STORE.address.street}, ${STORE.address.city} - RS`);
  assert.match(await page.locator('[data-copy]').textContent(), /copiado/);
  await context.close();
}

async function checkScreen(screen) {
  const { context, page, problems } = await openPage(screen);

  // Idade: Esc não pula a pergunta; o "sim" fecha.
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#age-gate').open);
  await page.click('[data-age="yes"]');

  // "Como chegar" à vista na chegada.
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.top__go').click({ trial: true, timeout: 5000 });
  const right = await page.locator('.top__go').evaluate((button) => button.getBoundingClientRect().right);
  assert.ok(right <= screen.width - 12, `botão do topo cortado: vai até ${Math.round(right)}px`);

  await checkMenu(page);

  // Imagens carregadas, sem rolagem lateral, alvos de toque.
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  assert.deepEqual(await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'rolagem lateral');
  if (screen.touch) {
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('button, .button, .top a, .footer a')]
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().height < 43)
      .map((element) => element.textContent)), []);
  }

  // Link com número vai para a loja; link sem número é convite. Todos levam texto.
  const links = await page.locator('a[href*="whatsapp.com"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
  assert.ok(links.length >= 4);
  links.forEach((href) => {
    const phone = new URL(href).searchParams.get('phone');
    assert.ok(messageOf(href));
    assert.ok(phone === null || phone === STORE.whatsapp, href);
  });

  // A barra do celular some na abertura e aparece no resto da página.
  if (screen.width <= 800) {
    await page.locator('#sinuca-titulo').evaluate((title) => title.scrollIntoView());
    await page.locator('.dock a').first().click({ trial: true, timeout: 5000 });
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.dock')).visibility === 'hidden');
  }

  // Mapa: nada do Google antes do toque.
  assert.equal(await page.locator('.map iframe').count(), 0);
  await page.route('https://www.google.com/**', (route) => route.fulfill({ contentType: 'text/html', body: 'mapa' }));
  await page.locator('.map__load').click();
  await page.frameLocator('.map iframe').locator('text=mapa').waitFor({ timeout: 5000 });

  await page.reload();
  assert.ok(!(await page.locator('#age-gate').evaluate((dialog) => dialog.open)), 'idade não pergunta de novo');
  assert.deepEqual(problems, []);
  await context.close();
}

async function checkWithoutScript() {
  const { context, page } = await openPage(SCREENS[1], { javaScriptEnabled: false });
  assert.equal(await page.locator('.shelf').evaluateAll((all) => all.filter((shelf) => shelf.checkVisibility()).length), 5, 'cardápio inteiro sem JavaScript');
  assert.ok(await page.locator('.top__go').isVisible());
  await context.close();
}

async function checkNotFound() {
  const page = await browser.newPage();
  const response = await page.goto(`${url}nao/existe`);
  assert.equal(response.status(), 404);
  await page.click('text=Voltar ao início');
  assert.equal(page.url(), url);
  await page.close();
}

const queue = [
  ...SCREENS.map((screen) => [screen.name, () => checkScreen(screen)]),
  ['Link direto', checkDirectLink],
  ['Copiar endereço', checkCopy],
  ['Sem JavaScript', checkWithoutScript],
  ['Página 404', checkNotFound],
].filter(([name]) => name.includes(process.argv[2] ?? ''));
let failed = 0;
// Dois por vez: mais do que isso disputa processador e gera falha falsa.
await Promise.all([1, 2].map(async () => {
  while (queue.length) {
    const [name, run] = queue.shift();
    try { await run(); console.log(`ok    ${name}`); } catch (error) { failed += 1; console.log(`FALHA ${name}: ${error.message}`); }
  }
}));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;

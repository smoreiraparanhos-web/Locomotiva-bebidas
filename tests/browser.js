/* Percurso real em navegador: npm run test:browser (ou node tests/browser.js Tablet, para rodar só um)
   Sobe o servidor local e confere, em cinco telas, erros, layout, cardápio, mapa e links. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

async function checkCopy() {
  const { context, page } = await openPage(SCREENS[1], { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.click('[data-age="yes"]');
  await page.click('[data-copy]');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${STORE.address.street}, ${STORE.address.city} - RS`);
  assert.match(await page.locator('[data-copy]').textContent(), /copiado/);
  await context.close();
}

async function checkCrewLabel() {
  // Onde o aparelho não manda imagem: só o botão de baixar, e o arquivo tem o tamanho certo.
  const desktop = await openPage(SCREENS[3]);
  await desktop.context.addInitScript(() => { navigator.canShare = undefined; });
  await desktop.page.reload();
  await desktop.page.click('[data-age="yes"]');
  assert.ok(!(await desktop.page.locator('#turma [value="share"]').isVisible()));
  await desktop.page.click('#turma [value="download"]');
  assert.ok(await desktop.page.locator('#turma [name="name"]').evaluate((field) => !field.validity.valid), 'sem nome não baixa');
  await desktop.page.fill('#turma [name="name"]', 'Turma do Zé');
  const [file] = await Promise.all([desktop.page.waitForEvent('download'), desktop.page.click('#turma [value="download"]')]);
  const png = readFileSync(await file.path());
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1080, 1350]);
  assert.deepEqual(desktop.problems, []);
  await desktop.context.close();

  // No celular, vai a imagem com o convite; desistir não baixa nada.
  const phone = await openPage(SCREENS[1]);
  await phone.context.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => { window.shared = { type: data.files[0].type, size: data.files[0].size, text: data.text }; throw new DOMException('', 'AbortError'); };
  });
  await phone.page.reload();
  await phone.page.click('[data-age="yes"]');
  await phone.page.click('[data-crew-link]');
  await phone.page.waitForFunction(() => Math.abs(document.querySelector('#turma').getBoundingClientRect().top) < 200);
  await phone.page.fill('#turma [name="name"]', 'Os Guris');
  await phone.page.selectOption('#turma [name="day"]', 'Sábado');
  await phone.page.fill('#turma [name="time"]', '21:30');
  assert.match(await phone.page.locator('#turma canvas').getAttribute('aria-label'), /Os Guris\. Sábado, 21h30/);
  await phone.page.click('#turma [value="share"]');
  const shared = await (await phone.page.waitForFunction(() => window.shared)).jsonValue();
  assert.equal(shared.type, 'image/png');
  assert.ok(shared.size > 20000);
  assert.match(shared.text, /^Encontro marcado: Os Guris na Locomotiva\. Sábado, 21h30\./);
  assert.equal(await phone.page.locator('#turma [role="status"]').textContent(), '');
  await phone.context.close();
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

  // As 32 bebidas inteiras: nenhuma garrafa passa da lateral.
  const bottles = await page.locator('.lineup li').evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ left, right }) => [left, right]));
  assert.equal(bottles.length, 32);
  bottles.forEach(([left, right]) => assert.ok(left >= 0 && right <= screen.width, `garrafa cortada: ${Math.round(left)} a ${Math.round(right)}`));

  // Imagens carregadas, sem rolagem lateral, alvos de toque.
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  assert.deepEqual(await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'rolagem lateral');
  if (screen.touch) {
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('button, .button, .top a, .footer a, .list a, .place__facts a')]
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().height < 43)
      .map((element) => element.textContent)), []);
  }

  // Link com número vai para a loja; link sem número é convite. Todos levam texto.
  const links = await page.locator('a[href*="whatsapp.com"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
  const drinks = await page.locator('#cardapio .list a').evaluateAll((anchors) => anchors.map((anchor) => [anchor.querySelector('b').textContent, anchor.href]));
  assert.equal(drinks.length, 25);
  drinks.forEach(([name, href]) => assert.ok(messageOf(href).includes(name), `mensagem sem o nome: ${name}`));
  assert.equal(await page.locator('.lineup a[href*="phone="]').count(), 32);
  links.forEach((href) => {
    const phone = new URL(href).searchParams.get('phone');
    assert.ok(messageOf(href));
    assert.ok(phone === null || phone === STORE.whatsapp, href);
  });

  // A barra do celular some na abertura e aparece no resto da página.
  if (screen.width <= 800) {
    await page.locator('#casa-titulo').evaluate((title) => title.scrollIntoView());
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
  assert.ok(await page.locator('.spirits').isVisible(), 'cardápio sem JavaScript');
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
  ['Copiar endereço', checkCopy],
  ['Rótulo da turma', checkCrewLabel],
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

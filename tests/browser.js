/* Percurso real em navegador: npm run test:browser
   Sobe o servidor local e confere, em cinco telas, erros, layout, sinuca, convite e links. */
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

async function openPage(screen, { fakeClock = false, ...options } = {}) {
  const context = await browser.newContext({ viewport: screen, hasTouch: Boolean(screen.touch), isMobile: Boolean(screen.touch), ...options });
  const page = await context.newPage();
  if (fakeClock) await page.clock.install();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  return { context, page, problems };
}

const cuePlace = (page) => page.locator('.pool__cue').evaluate((cue) => [cue.style.left, cue.style.top].join());

/* Puxa a branca para trás e solta: ela precisa sair do lugar. */
async function checkShot(page) {
  const cue = page.locator('.pool__cue');
  await cue.scrollIntoViewIfNeeded();
  const before = await cuePlace(page);
  const box = await cue.boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 30, y + 45, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  assert.notEqual(await cuePlace(page), before, 'a tacada não moveu a bola branca');

  // Só a bola branca prende o dedo; o resto da mesa rola a página.
  assert.equal(await cue.evaluate((element) => getComputedStyle(element).touchAction), 'none');
  assert.equal(await page.locator('.pool canvas').evaluate((element) => getComputedStyle(element).touchAction), 'auto');
}

/* Escolher muda a frase da tela e o convite que vai para os amigos. */
async function checkWish(page) {
  await page.locator('.wish label', { hasText: 'Narguilé' }).click();
  assert.equal(await page.locator('[data-wish]').textContent(), 'beber uma, resenhar, jogar sinuca e pedir um narguilé');
  const href = await page.locator('[data-invite]').getAttribute('href');
  assert.equal(new URL(href).searchParams.get('phone'), null);
  assert.ok(messageOf(href).includes('pedir um narguilé. Av. Emancipação, 417'));
  const checked = page.locator('.wish input:checked');
  while (await checked.count()) await checked.first().click();
  assert.equal(await page.locator('[data-wish]').textContent(), 'sair de casa');
}

async function checkScreen(screen) {
  const { context, page, problems } = await openPage(screen);

  // Idade: Esc não pula a pergunta; o "sim" fecha.
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#age-gate').open);
  await page.click('[data-age="yes"]');

  // Letreiro em uma linha no computador; "Como chegar" à vista na chegada.
  await page.evaluate(() => document.fonts.ready);
  const lines = await page.locator('.sign__word').evaluateAll((words) => new Set(words.map((word) => Math.round(word.getBoundingClientRect().top))).size);
  assert.equal(lines, screen.width > 720 ? 1 : 2);
  await page.locator('.top__go').click({ trial: true, timeout: 5000 });
  const right = await page.locator('.top__go').evaluate((button) => button.getBoundingClientRect().right);
  assert.ok(right <= screen.width - 12, `botão do topo cortado: vai até ${Math.round(right)}px`);

  await checkShot(page);
  await checkWish(page);

  // Imagens carregadas, sem rolagem lateral, alvos de toque.
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  assert.deepEqual(await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'rolagem lateral');
  if (screen.touch) {
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('button, .button, .top a, .footer a, .wish label')]
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().height < 43)
      .map((element) => element.textContent)), []);
  }

  // Link com número vai para a loja; link sem número é convite. Todos levam texto.
  const links = await page.locator('a[href*="whatsapp.com"]:not([data-challenge])').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
  assert.ok(links.length >= 5);
  links.forEach((href) => {
    const phone = new URL(href).searchParams.get('phone');
    assert.ok(messageOf(href));
    assert.ok(phone === null || phone === STORE.whatsapp, href);
  });

  // A barra do celular some sobre a mesa e aparece no resto da página.
  if (screen.width <= 720) {
    await page.locator('#balcao').scrollIntoViewIfNeeded();
    await page.locator('#balcao-titulo').evaluate((title) => title.scrollIntoView({ behavior: 'instant' }));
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

/* Partida inteira só com o teclado, com o relógio acelerado. */
async function checkFullGame() {
  const { context, page, problems } = await openPage(SCREENS[1], { fakeClock: true, reducedMotion: 'reduce' });
  await page.click('[data-age="yes"]');
  const cue = page.locator('.pool__cue');
  const finish = page.locator('.pool__finish');
  let strokes = 0;
  for (; strokes < 90 && !(await finish.isVisible()); strokes += 1) {
    await cue.focus();
    for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowUp');
    await cue.evaluate((element, turns) => {
      for (let i = 0; i < turns; i += 1) element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
    }, (strokes * 48) % 126);
    await page.keyboard.press('Enter');
    await page.clock.runFor(9000);
  }
  assert.ok(await finish.isVisible(), 'a mesa não foi limpa');
  assert.equal(await page.locator('.sign__word.is-lit').count(), 4, 'letreiro todo aceso');
  assert.ok(messageOf(await page.locator('[data-challenge]').getAttribute('href')).includes(`em ${strokes} tacada`));
  await page.locator('[data-again]').press('Enter');
  assert.equal(await page.locator('.sign__word.is-lit').count(), 0);
  assert.deepEqual(problems, []);
  await context.close();
}

async function checkWithoutScript() {
  const { context, page } = await openPage(SCREENS[1], { javaScriptEnabled: false });
  assert.equal(await page.locator('.pool').isVisible(), false, 'sem JavaScript não há mesa parada');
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
  ['Partida inteira pelo teclado', checkFullGame],
  ['Sem JavaScript', checkWithoutScript],
  ['Página 404', checkNotFound],
];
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

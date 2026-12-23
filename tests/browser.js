/* Percurso real em navegador: npm run test:browser (ou node tests/browser.js Tablet, para rodar só um)
   Sobe o servidor local e confere, em cinco telas, erros, layout, sinuca, comanda e links.
   Sem placa de vídeo, o jogo usa a mesa vista de cima; a versão 3D tem um teste próprio. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { STORE } from '../data/store.js';
import { createPool } from '../js/modules/pool-physics.js';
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
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const messageOf = (href) => new URL(href).searchParams.get('text');

async function openPage(screen, { fakeClock = false, before, from = browser, ...options } = {}) {
  const context = await from.newContext({ viewport: screen, hasTouch: Boolean(screen.touch), isMobile: Boolean(screen.touch), ...options });
  const page = await context.newPage();
  if (fakeClock) await page.clock.install();
  if (before) await page.addInitScript(before);
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  return { context, page, problems };
}

const cuePlace = (page) => page.locator('.hero__cue').evaluate((cue) => [cue.style.left, cue.style.top].join());

/* Puxa a branca para trás e solta: ela precisa sair do lugar. */
async function checkShot(page, wait = 500) {
  const cue = page.locator('.hero__cue');
  await cue.scrollIntoViewIfNeeded();
  const before = await cuePlace(page);
  const box = await cue.boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 30, y + 45, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(wait);
  assert.notEqual(await cuePlace(page), before, 'a tacada não moveu a bola branca');

  // Só a bola branca prende o dedo; o resto da mesa rola a página.
  assert.equal(await cue.evaluate((element) => getComputedStyle(element).touchAction), 'none');
  assert.equal(await page.locator('.hero__table').evaluate((element) => getComputedStyle(element).touchAction), 'auto');
}

/* Preencher a comanda muda o convite que vai para o grupo. */
async function checkOrder(page) {
  await page.fill('#crew', 'Duda e Rafa');
  await page.fill('#time', '19:30');
  const option = page.locator('.order label', { hasText: 'Narguilé' });
  await option.evaluate((label) => label.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await option.click();
  const href = await page.locator('[data-invite]').getAttribute('href');
  assert.equal(new URL(href).searchParams.get('phone'), null);
  assert.ok(messageOf(href).startsWith('Bora na Locomotiva, 19h30?\nNa mesa: Duda e Rafa.\nHoje é dia de cerveja gelada, sinuca, resenha e narguilé.'), messageOf(href));
}

/* Em celular que compartilha arquivo, vai a imagem da comanda. */
async function checkOrderImage() {
  const { context, page, problems } = await openPage(SCREENS[1], { before: () => {
    navigator.canShare = () => true;
    navigator.share = async (data) => { window.shared = { size: data.files[0].size, type: data.files[0].type, text: data.text }; };
  } });
  await page.click('[data-age="yes"]');
  await page.fill('#crew', 'Duda');
  await page.waitForTimeout(1500);
  await page.locator('[data-invite]').click();
  await page.waitForFunction(() => window.shared);
  const shared = await page.evaluate(() => window.shared);
  assert.equal(shared.type, 'image/png');
  assert.ok(shared.size > 20000 && shared.text.includes('Duda'));
  assert.deepEqual(problems, []);
  await context.close();
}

/* A mesa 3D compila, desenha e aceita a tacada. */
async function checkScene() {
  const from = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const { page, problems } = await openPage({ width: 360, height: 640 }, { from, before: () => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function open(type, options) { return real.call(this, type, type === 'webgl' ? { ...options, failIfMajorPerformanceCaveat: false } : options); };
  } });
  await page.click('[data-age="yes"]');
  assert.equal(await page.locator('.hero.is-flat').count(), 0, 'caiu para a mesa simples');
  await checkShot(page, 4000);
  assert.deepEqual(problems, []);
  await from.close();
}

async function checkScreen(screen) {
  const { context, page, problems } = await openPage(screen);

  // Idade: Esc não pula a pergunta; o "sim" fecha.
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#age-gate').open);
  await page.click('[data-age="yes"]');

  // "Como chegar" à vista na chegada, e a mesa começa abaixo do texto no celular.
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.top__go').click({ trial: true, timeout: 5000 });
  const right = await page.locator('.top__go').evaluate((button) => button.getBoundingClientRect().right);
  assert.ok(right <= screen.width - 12, `botão do topo cortado: vai até ${Math.round(right)}px`);

  await checkShot(page);
  await checkOrder(page);

  // Imagens carregadas, sem rolagem lateral, alvos de toque.
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  assert.deepEqual(await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'rolagem lateral');
  if (screen.touch) {
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('button, .button, .top a, .footer a, .order label:has([type=checkbox])')]
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().height < 43)
      .map((element) => element.textContent)), []);
  }

  // Link com número vai para a loja; link sem número é convite. Todos levam texto.
  const links = await page.locator('a[href*="whatsapp.com"]:not([data-challenge])').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
  assert.ok(links.length >= 4);
  links.forEach((href) => {
    const phone = new URL(href).searchParams.get('phone');
    assert.ok(messageOf(href));
    assert.ok(phone === null || phone === STORE.whatsapp, href);
  });

  // A barra do celular some sobre a mesa e aparece no resto da página.
  if (screen.width <= 800) {
    await page.locator('#o-bar').scrollIntoViewIfNeeded();
    await page.locator('#comanda-titulo').evaluate((title) => title.scrollIntoView({ behavior: 'instant' }));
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

/* Planeja a partida fora do navegador: a física dá sempre o mesmo resultado para a mesma tacada.
   Cada tacada é um número de toques na seta para a direita (0,05 rad cada), com força máxima. */
function planGame() {
  const play = (turns) => {
    const pool = createPool({ width: 200, height: 100, radius: 4.4, colors: 6 });
    let scratched = false;
    turns.forEach((count) => {
      let angle = 0;
      for (let i = 0; i < count; i += 1) angle += 0.05;
      pool.shoot(angle, 1);
      scratched = false;
      while (pool.moving()) scratched = pool.advance(1 / 60).includes(0) || scratched;
    });
    return { left: pool.left, scratched };
  };
  const turns = [];
  let left = 6;
  while (left && turns.length < 20) {
    const tries = Array.from({ length: 126 }, (_, count) => ({ count, ...play([...turns, count]) }));
    const best = tries.sort((a, b) => a.left - b.left || a.scratched - b.scratched)[0];
    turns.push(best.count);
    left = best.left;
  }
  assert.equal(left, 0, 'plano não limpou a mesa');
  return turns;
}

/* Partida inteira só com o teclado, com o relógio acelerado. */
async function checkFullGame() {
  const turns = planGame();
  const { context, page, problems } = await openPage(SCREENS[1], { fakeClock: true, reducedMotion: 'reduce' });
  await page.click('[data-age="yes"]');
  const cue = page.locator('.hero__cue');
  const finish = page.locator('.score__finish');
  for (const count of turns) {
    assert.equal(await finish.isVisible(), false);
    await cue.focus();
    for (let i = 0; i < 6; i += 1) await page.keyboard.press('ArrowUp');
    await cue.evaluate((element, presses) => {
      for (let i = 0; i < presses; i += 1) element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
    }, count);
    await page.keyboard.press('Enter');
    await page.clock.runFor(12000);
  }
  assert.ok(await finish.isVisible(), 'a mesa não foi limpa');
  assert.equal(await page.locator('.score__tally i').evaluateAll((groups) => groups.reduce((sum, group) => sum + Number(group.dataset.marks), 0)), turns.length, 'um risco por tacada');
  assert.ok(messageOf(await page.locator('[data-challenge]').getAttribute('href')).includes(`em ${turns.length} tacada`));
  await page.locator('[data-again]').press('Enter');
  assert.equal(await page.locator('.score__tally i').count(), 0);
  assert.deepEqual(problems, []);
  await context.close();
}

async function checkWithoutScript() {
  const { context, page } = await openPage(SCREENS[1], { javaScriptEnabled: false });
  assert.equal(await page.locator('.hero__table').isVisible(), false, 'sem JavaScript não há mesa parada');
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
  ['Mesa em 3D', checkScene],
  ['Imagem da comanda', checkOrderImage],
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

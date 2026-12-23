/* Percurso real em navegador: npm run test:browser
   Sobe o servidor local e confere, em cinco telas, erros, imagens, layout, lista e WhatsApp. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { STORE } from '../data/store.js';
import { PRODUCTS } from '../data/products.js';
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
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const messageOf = (href) => new URL(href).searchParams.get('text');

async function openPage(screen, options = {}) {
  const context = await browser.newContext({ viewport: screen, hasTouch: Boolean(screen.touch), isMobile: Boolean(screen.touch), ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  return { context, page, problems };
}

/* Toque real nos botões da abertura: o Playwright falha se outra camada receber o clique. */
async function checkHeroActions(page) {
  const catalogLink = page.locator('.hero__actions a[href="#bebidas"]');
  const whatsapp = page.locator('.hero__actions a[data-whatsapp]');
  if (await whatsapp.isVisible()) await whatsapp.click({ trial: true, timeout: 5000 });
  await catalogLink.click({ timeout: 5000 });
  await page.waitForFunction(() => Math.abs(document.querySelector('#bebidas').getBoundingClientRect().top) < innerHeight / 2, null, { timeout: 5000 });
}

/* Com o texto já apagado pela rolagem, o botão invisível não pode receber o toque. */
async function checkFadedHero(page) {
  await page.evaluate(() => {
    const hero = document.querySelector('.hero');
    scrollTo({ top: (hero.offsetHeight - innerHeight) * 0.4, behavior: 'instant' });
  });
  await page.waitForFunction(() => {
    const content = document.querySelector('.hero__content');
    return getComputedStyle(content).opacity === '0' && getComputedStyle(content.querySelector('.button')).pointerEvents === 'none';
  }, null, { timeout: 5000 });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.hero__content .button')).pointerEvents === 'auto', null, { timeout: 5000 });
}

/* Ao chegar pelo botão da abertura, já dá para ver uma bebida inteira acima da barra fixa. */
async function checkFirstProduct(page, screen) {
  if (!screen.touch || screen.height < 800) return; // em tela baixa não cabe
  await page.evaluate(() => document.querySelector('#bebidas').scrollIntoView({ behavior: 'instant' }));
  const { card, dock } = await page.evaluate(() => ({
    card: document.querySelector('.product').getBoundingClientRect().bottom,
    dock: document.querySelector('.dock').getBoundingClientRect().top,
  }));
  assert.ok(card <= dock, `primeira bebida termina em ${Math.round(card)}px e a barra começa em ${Math.round(dock)}px`);
}

/* Trocar de categoria com o catálogo rolado mostra o começo dela, logo abaixo do filtro. */
async function checkCategoryStart(page) {
  await page.locator('.tab[data-category="todas"]').click();
  await page.locator('.product').nth(20).evaluate((card) => card.scrollIntoView({ behavior: 'instant' }));
  await page.locator('.tab[data-category="gins"]').click();
  await page.waitForTimeout(700);
  const { bar, title } = await page.evaluate(() => ({
    bar: document.querySelector('.catalog__bar').getBoundingClientRect().bottom,
    title: document.querySelector('.shelf__title').getBoundingClientRect().top,
  }));
  assert.ok(title >= bar && title < bar + 120, `título em ${Math.round(title)}px, filtro até ${Math.round(bar)}px`);

  // Subir a página dentro do catálogo traz o cabeçalho, com o filtro logo abaixo dele.
  await page.locator('.tab[data-category="todas"]').click();
  await page.locator('.product').nth(20).evaluate((card) => card.scrollIntoView({ behavior: 'instant' }));
  await page.waitForTimeout(100);
  await page.evaluate(() => scrollBy({ top: -300, behavior: 'instant' }));
  await page.waitForTimeout(700);
  const stack = await page.evaluate(() => ({
    header: document.querySelector('.header').getBoundingClientRect().bottom,
    filter: document.querySelector('.catalog__bar').getBoundingClientRect().top,
    docked: document.querySelector('.header').classList.contains('is-docked'),
  }));
  assert.ok(stack.header > 40 && Math.abs(stack.header - stack.filter) <= 1 && stack.docked, `cabeçalho até ${stack.header}px, filtro em ${stack.filter}px`);
}

/* Quem navega pelo teclado não pode ter o foco escondido atrás do filtro ou da barra fixa. */
async function checkFocusVisible(page) {
  for (const edge of ['filtro', 'barra']) {
    if (edge === 'barra' && !(await page.locator('.dock').isVisible())) continue;
    const link = page.locator('.product__ask').nth(12);
    // Põe o link na tela, mas embaixo de uma das barras, e só então dá o foco.
    await link.evaluate((element, place) => {
      element.blur();
      const y = place === 'filtro' ? 10 : innerHeight - 50;
      scrollBy({ top: element.getBoundingClientRect().top - y, behavior: 'instant' });
    }, edge);
    await page.waitForTimeout(500);
    await link.focus();
    await page.waitForTimeout(900);
    const covered = await page.evaluate(() => {
      const { left, top, width, height } = document.activeElement.getBoundingClientRect();
      return !document.activeElement.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    });
    assert.equal(covered, false, `foco coberto: ${edge}`);
  }
}

async function checkScreen(screen) {
  const { context, page, problems } = await openPage(screen);

  // Idade: Esc não pula a pergunta; o "sim" fecha.
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#age-gate').open);
  await page.click('[data-age="yes"]');

  await checkFadedHero(page);
  await checkHeroActions(page);

  assert.equal(await page.locator('.product').count(), PRODUCTS.length);
  await checkFirstProduct(page, screen);
  await checkCategoryStart(page);
  await page.locator('.tab[data-category="todas"]').click();
  await checkFocusVisible(page);

  // Todas as imagens carregam de verdade.
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  const broken = await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth && image.getAttribute('src') !== 'data:,').map((image) => image.src));
  assert.deepEqual(broken, []);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(overflow, 0, 'rolagem lateral');

  // Alvos de toque.
  const small = await page.evaluate(() => [...document.querySelectorAll('button, a.button, .product__ask, .board a, .header a, .dock a')]
    .filter((element) => element.checkVisibility() && element.getBoundingClientRect().height < 40)
    .map((element) => `${element.className} ${Math.round(element.getBoundingClientRect().height)}px`));
  if (screen.touch) assert.deepEqual(small, []);

  // Todo WhatsApp vai para a loja, com texto.
  const links = await page.locator('a[href*="whatsapp.com"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
  assert.ok(links.length > PRODUCTS.length);
  links.forEach((href) => { assert.ok(href.startsWith(`https://api.whatsapp.com/send?phone=${STORE.whatsapp}&text=`), href); assert.ok(messageOf(href).startsWith('Olá!')); });

  // Busca, filtro e vagão.
  await page.fill('.catalog__search input', 'ciroc');
  assert.equal(await page.locator('.product').count(), 2);
  await page.fill('.catalog__search input', '<b>xyz</b>');
  assert.equal(await page.locator('.catalog__results b').count(), 0, 'busca não injeta HTML');
  await page.evaluate(() => { location.hash = '#gins'; });
  await page.waitForFunction(() => document.querySelectorAll('.product').length === 6);

  // Lista: dois itens, ajuste de quantidade, mensagem e memória.
  await page.locator('[data-add="beefeater"]').click();
  await page.locator('[data-add="rocks"]').click();
  await page.evaluate(() => [...document.querySelectorAll('[data-open-list]')].find((button) => button.checkVisibility()).click());
  await page.locator('#ticket [data-id="beefeater"][data-step="1"]').click();
  await page.fill('#ticket textarea', 'com gelo');
  const message = messageOf(await page.locator('.ticket__send').getAttribute('href'));
  assert.match(message, /2x Beefeater London Dry, 750 ml\n1x Rock’s, Gin seco, 1 L\n\nObservação: com gelo/);
  await page.locator('#ticket [data-close]').click();

  // A barra fixa leva a mesma mensagem da lista e volta ao normal quando ela esvazia.
  const dock = page.locator('.dock a');
  assert.equal(await dock.textContent(), 'Enviar no WhatsApp');
  assert.equal(messageOf(await dock.getAttribute('href')), message);
  await page.reload();
  assert.equal(await dock.textContent(), 'Enviar no WhatsApp', 'lista guardada volta para a barra');
  assert.equal(await page.locator('[data-list-count]').first().textContent(), '3');
  assert.ok(!(await page.locator('#age-gate').evaluate((dialog) => dialog.open)), 'idade não pergunta de novo');

  await page.evaluate(() => document.querySelector('#ticket [data-clear]').click());
  assert.equal(await dock.textContent(), 'WhatsApp');
  assert.match(messageOf(await dock.getAttribute('href')), /quero fazer uma consulta/);

  // Galeria.
  await page.locator('[data-photo]').first().click();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#lightbox figcaption').textContent(), '2 de 4');
  await page.keyboard.press('Escape');

  // Menu do celular.
  const toggle = page.locator('.header__toggle');
  if (screen.width < 960) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.locator('.header__nav a[href="#contato"]').click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  }

  assert.deepEqual(problems, []);
  await context.close();
  return screen.name;
}

async function checkReducedMotion() {
  const { context, page, problems } = await openPage(SCREENS[3], { reducedMotion: 'reduce' });
  assert.ok(await page.locator('.hero').evaluate((hero) => hero.classList.contains('is-static')));
  await page.click('[data-age="yes"]');
  await checkHeroActions(page);
  assert.deepEqual(problems, []);
  await context.close();
  return 'Movimento reduzido';
}

async function checkNotFound() {
  const page = await browser.newPage();
  const response = await page.goto(`${url}nao/existe`);
  assert.equal(response.status(), 404);
  await page.click('text=Voltar ao início');
  assert.equal(page.url(), url);
  await page.close();
  return 'Página 404';
}

const checks = [...SCREENS.map((screen) => [screen.name, () => checkScreen(screen)]), ['Movimento reduzido', checkReducedMotion], ['Página 404', checkNotFound]];
let failed = 0;
// Dois por vez: mais do que isso disputa processador e gera falha falsa.
const queue = [...checks];
await Promise.all([1, 2].map(async () => {
  while (queue.length) {
    const [name, run] = queue.shift();
    try { await run(); console.log(`ok    ${name}`); } catch (error) { failed += 1; console.log(`FALHA ${name}: ${error.message}`); }
  }
}));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;

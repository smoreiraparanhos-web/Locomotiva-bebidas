/* Percurso real em navegador: npm run test:browser (ou node tests/browser.js Tablet, para rodar só um)
   Sobe o servidor local e confere, em cinco telas, erros, layout, cardápio, busca, lista, mapa e links. */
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

async function checkCrewInvite() {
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
  await phone.page.locator('#casa [data-crew-link]').click();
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

  assert.match(await page.locator('[data-open-status]').textContent(), /^(Aberto agora, até|Fechado agora, abre|Feriado:)/);

  // "Como chegar" à vista na chegada, sem a barra de baixo por cima.
  await page.evaluate(() => document.fonts.ready);
  const go = await page.locator('.hero__go').boundingBox();
  assert.ok(go.y + go.height < screen.height, 'como chegar fora da primeira tela');
  await page.mouse.move(go.x + go.width / 2, go.y + go.height / 2);
  assert.ok(await page.evaluate(([x, y]) => document.elementFromPoint(x, y).matches('.hero__go'), [go.x + go.width / 2, go.y + go.height / 2]));

  // As 32 bebidas inteiras: a foto cabe no cartão, em altura e largura, e o cartão cabe na tela.
  await page.evaluate(() => document.querySelectorAll('.drink img').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.querySelectorAll('.drink img')].every((image) => image.complete));
  const drinksBox = await page.locator('.drink').evaluateAll((items) => items.map((item) => {
    const card = item.querySelector('.drink__photo').getBoundingClientRect();
    const image = item.querySelector('img').getBoundingClientRect();
    return { id: item.dataset.drink, left: card.left, right: card.right, spare: card.width - image.width };
  }));
  assert.equal(drinksBox.length, 32);
  drinksBox.forEach(({ id, left, right, spare }) => assert.ok(left >= 0 && right <= screen.width && spare >= 0, `bebida cortada: ${id}`));

  // Imagens carregadas, sem rolagem lateral, alvos de toque.
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  assert.deepEqual(await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'rolagem lateral');
  if (screen.touch) {
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('button, .button, .top a, .tabs a, .footer a, .place__facts a')]
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().height < 43)
      .map((element) => element.textContent)), []);
  }

  // Link com número vai para a loja; link sem número é convite. Todos levam texto.
  const links = await page.locator('a[href*="whatsapp.com"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
  const drinks = await page.locator('.drink a').evaluateAll((anchors) => anchors.map((anchor) => [anchor.querySelector('b').textContent, anchor.href]));
  drinks.forEach(([name, href]) => assert.ok(messageOf(href).includes(name.split(' ')[0]), `mensagem sem o nome: ${name}`));
  links.forEach((href) => {
    const phone = new URL(href).searchParams.get('phone');
    assert.ok(messageOf(href));
    assert.ok(phone === null || phone === STORE.whatsapp, href);
  });

  // Os atalhos levam à parte certa, sem o topo por cima do título.
  for (const [link, title] of [['.tiles a[href="#gin"]', '#gin-titulo'], [screen.width <= 896 ? '.tabs a[href="#onde"]' : '.strip a[href="#onde"]', '#onde-titulo']]) {
    await page.click(link);
    const covered = await page.evaluate((selector) => document.querySelector(selector).getBoundingClientRect().top - document.querySelector('.top').getBoundingClientRect().bottom, title);
    assert.ok(covered >= 0, `${title} atrás do topo: ${Math.round(covered)}px`);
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

async function checkPour() {
  const { context, page, problems } = await openPage(SCREENS[1]);
  await page.click('[data-age="yes"]');
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').filter(({ name }) => name.includes('/servir/')).length) <= 1, true, 'a cena baixou antes da hora'); // só a imagem final do HTML
  const goTo = (part) => page.evaluate((value) => {
    const section = document.querySelector('.pour');
    const stage = document.querySelector('.pour__stage');
    scrollTo(0, section.offsetTop - parseFloat(getComputedStyle(stage).top) + (section.offsetHeight - stage.offsetHeight) * value);
  }, part);
  const picture = () => page.locator('.pour canvas').evaluate((canvas) => canvas.toDataURL('image/webp', .3));
  await goTo(0);
  await page.waitForFunction(() => performance.getEntriesByType('resource').filter(({ name }) => name.includes('/servir/')).length >= 96);
  await page.waitForTimeout(300);
  const seen = [];
  for (const part of [0, .5, 1, 0]) { await goTo(part); await page.waitForTimeout(1400); seen.push(await picture()); }
  assert.equal(new Set(seen).size, 3, 'a cena não acompanha a rolagem');
  assert.equal(seen[0], seen[3], 'a cena não volta');
  assert.deepEqual(problems, []);
  await context.close();

  // Menos movimento: só a imagem final, sem altura extra.
  const calm = await openPage(SCREENS[1], { reducedMotion: 'reduce' });
  assert.equal(await calm.page.locator('.pour.is-live').count(), 0);
  assert.ok(await calm.page.locator('.pour img').evaluate((image) => image.getBoundingClientRect().height > 200));
  await calm.context.close();
}

async function checkSearch() {
  const { context, page, problems } = await openPage(SCREENS[1]);
  await page.click('[data-age="yes"]');
  await page.fill('#busca', 'ciroc');
  assert.equal(await page.locator('.drink:visible').count(), 2);
  assert.equal(await page.locator('.menu__result').textContent(), '2 bebidas encontradas');
  await page.fill('#busca', 'heineken <b>');
  assert.equal(await page.locator('.drink:visible').count(), 0);
  assert.match(messageOf(await page.locator('.menu__ask').getAttribute('href')), /Vocês têm heineken <b> hoje/);
  // Um atalho de categoria desfaz a busca.
  await page.click('.tabs a[href="#cardapio"]');
  assert.equal(await page.locator('.drink:visible').count(), 32);
  assert.equal(await page.inputValue('#busca'), '');
  assert.deepEqual(problems, []);
  await context.close();
}

async function checkList() {
  const { context, page, problems } = await openPage(SCREENS[1]);
  await page.click('[data-age="yes"]');
  await page.click('.tabs [data-open-list]');
  assert.ok(await page.locator('[data-list-empty]').isVisible());
  assert.ok(!(await page.locator('[data-list-send]').isVisible()));
  await page.click('[data-close-list]');
  for (const id of ['polar-latao', 'polar-latao', 'licor-43']) await page.click(`[data-drink="${id}"] > .drink__add`);
  await page.click('[data-drink="smirnoff"] .drink__kit .drink__add');
  assert.equal(await page.locator('.tabs [data-count]').textContent(), '4');
  await page.reload(); // continua depois de recarregar
  await page.click('.tabs [data-open-list]');
  const message = async () => messageOf(await page.locator('[data-list-send]').getAttribute('href'));
  assert.match(await message(), /2x Cerveja Polar, latão: R\$ 12,00\n1x Licor 43, original: R\$ 145,00\n1x Vodka Smirnoff.*no kit com Baly e gelo: R\$ 75,00\nTotal no site: R\$ 232,00/);
  assert.match(await page.locator('[data-list-total]').textContent(), /232,00/);
  await page.click('[data-id="licor-43"] [data-step="-1"]');
  assert.ok(!(await message()).includes('Licor'));
  await page.click('[data-list-clear]');
  assert.ok(await page.locator('[data-list-empty]').isVisible());
  assert.deepEqual(problems, []);
  await context.close();
}

async function checkWithoutScript() {
  const { context, page } = await openPage(SCREENS[1], { javaScriptEnabled: false });
  assert.equal(await page.locator('.drink a:visible').count(), 32, 'cardápio sem JavaScript');
  assert.ok(await page.locator('.hero__go').isVisible());
  // Nada que dependa de JavaScript pode aparecer sem funcionar.
  assert.equal(await page.locator('.js-only:visible, .drink__add:visible').count(), 0);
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
  ['Convite da turma', checkCrewInvite],
  ['Garrafa que serve', checkPour],
  ['Busca', checkSearch],
  ['Lista', checkList],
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

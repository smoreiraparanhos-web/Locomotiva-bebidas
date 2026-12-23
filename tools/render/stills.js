/* Fotografa a própria abertura para gerar os pôsteres, a imagem de compartilhamento e o ícone.
   Assim o pôster é idêntico ao primeiro quadro vivo. Uso: node tools/render/stills.js
   Precisa do Playwright e do ImageMagick. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE, serve } from '../serve.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const images = fileURLToPath(new URL('../../assets/images/', import.meta.url));
const icons = fileURLToPath(new URL('../../assets/icons/', import.meta.url));
const temporary = mkdtempSync(join(tmpdir(), 'stills-'));
const server = await serve(0);
const url = `http://localhost:${server.address().port}${BASE}`;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
mkdirSync(join(images, 'branding'), { recursive: true });

async function capture({ width, height, scale, css, name, target, quality }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, bypassCSP: true });
  await page.addInitScript(() => localStorage.setItem('locomotiva:adult', 'true'));
  await page.goto(url);
  await page.addStyleTag({ content: `.header, .dock { display: none !important; } ${css}` });
  await page.locator('.hero__canvas.is-ready').waitFor({ state: 'attached' });
  await page.waitForTimeout(4000);
  const png = join(temporary, `${name}.png`);
  await page.screenshot({ path: png });
  execFileSync('convert', [png, '-strip', '-quality', String(quality), target]);
  await page.close();
}

const SCENE_ONLY = '.hero__content, .hero__shade { display: none !important; }';
const SHARE = '.hero__lead, .hero__actions { display: none !important; } .hero__title { font-size: 9.2rem !important; } .hero__content { bottom: 4rem !important; }';
await Promise.all([
  capture({ width: 1600, height: 900, scale: 1, css: SCENE_ONLY, name: 'desktop', target: join(images, 'hero/poster-desktop.webp'), quality: 72 }),
  capture({ width: 450, height: 800, scale: 2, css: SCENE_ONLY, name: 'mobile', target: join(images, 'hero/poster-mobile.webp'), quality: 68 }),
  capture({ width: 1200, height: 630, scale: 1, css: SHARE, name: 'share', target: join(images, 'branding/share.jpg'), quality: 84 }),
]);

const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
await icon.goto(`${url}assets/icons/favicon.svg`);
await icon.screenshot({ path: join(icons, 'apple-touch-icon.png') });
await browser.close();
server.close();

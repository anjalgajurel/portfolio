// Regenerates public/media/{huddle,staywell,gooddog,doody-duty}/*.webp.
// Screenshots: public pages of the live sites and Staywell's static design prototype.
// Plates: typographic images rendered here. Set CHROME_PATH to use an already installed Chromium.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const LIMIT = 90 * 1024;
const font = async (path) => `data:font/woff2;base64,${(await readFile(path)).toString('base64')}`;
const serif = await font('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2');
const mono = await font('node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2');

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const desktop = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

async function save(slug, name, png) {
  await mkdir(`public/media/${slug}`, { recursive: true });
  let out;
  for (let quality = 84; quality >= 40; quality -= 6) {
    out = await sharp(png).webp({ quality, effort: 6 }).toBuffer();
    if (out.length <= LIMIT) break;
  }
  await sharp(out).toFile(`public/media/${slug}/${name}.webp`);
  console.log(`${slug}/${name}.webp ${(out.length / 1024).toFixed(0)}KB`);
}

async function shot(context, slug, name, url, { css, anchor } = {}) {
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  // Injected through the CSSOM because the Doody Duty CSP blocks <style> tags.
  if (css) await page.evaluate((rules) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(rules);
    document.adoptedStyleSheets = [sheet];
  }, css);
  if (anchor) await page.locator(anchor).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await save(slug, name, await page.screenshot());
  await page.close();
}

async function plate(slug, name, { kicker, title, rows = [] }) {
  const page = await desktop.newPage();
  await page.setContent(`<!doctype html><style>
    @font-face{font-family:S;src:url(${serif})}@font-face{font-family:M;src:url(${mono})}
    *{margin:0;box-sizing:border-box}
    body{width:1600px;height:900px;background:#F2EFE6;color:#0E0E0C;padding:96px;display:flex;flex-direction:column;justify-content:space-between;font-family:M}
    .k{font-size:22px;letter-spacing:.14em;text-transform:uppercase;display:flex;align-items:center;gap:18px}
    .k i{width:18px;height:18px;background:#FF4B26}
    h1{font:400 ${rows.length ? 112 : 280}px/.95 S;letter-spacing:-.01em;max-width:1400px}
    ol{list-style:none;padding:0}
    li{display:grid;grid-template-columns:90px 420px 1fr;gap:24px;padding:22px 0;border-top:1px solid #0E0E0C33;font-size:23px;line-height:1.45;align-items:baseline}
    li b{font:400 44px/1 S}li span{color:#FF4B26}
  </style><p class="k"><i></i>${kicker}</p><h1>${title}</h1>
  <ol>${rows.map(([head, text], i) => `<li><span>${String(i + 1).padStart(2, '0')}</span><b>${head}</b>${text}</li>`).join('')}</ol>`);
  await page.evaluate(() => document.fonts.ready);
  await save(slug, name, await page.screenshot());
  await page.close();
}

const HUDDLE = 'https://activehuddle.com';
await shot(desktop, 'huddle', 'cover', `${HUDDLE}/login`);
await shot(desktop, 'huddle', 'page', `${HUDDLE}/@doody-duty`);
await shot(phone, 'huddle', 'phone-login', `${HUDDLE}/login`);
await shot(phone, 'huddle', 'phone-page', `${HUDDLE}/@doody-duty`);
await plate('huddle', 'audiences', {
  kicker: 'Huddle / product model', title: 'Two audiences, one app',
  rows: [['Public', 'Profile, feed, follow, direct and group messages'], ['Organization', 'All of that, plus a shared customer inbox'], ['Page', 'What a customer talks to; members answer as it']],
});
await plate('huddle', 'architecture', {
  kicker: 'Huddle / architecture', title: 'A modular monolith',
  rows: [['Browser', 'React single-page app, installable PWA, website chat widget'], ['API', 'Go; business modules with enforced import rules'], ['Worker', 'Go; background jobs, woken through Postgres'], ['PostgreSQL', 'Row-level security, job queue, audit log']],
});

const DD = 'https://doody-duty.pages.dev/';
await shot(desktop, 'doody-duty', 'cover', DD);
await shot(desktop, 'doody-duty', 'pricing', DD, { anchor: '#pricing', css: 'html{scroll-behavior:auto}' });
await shot(desktop, 'doody-duty', 'how', DD, { anchor: '#how', css: 'html{scroll-behavior:auto}' });
await shot(phone, 'doody-duty', 'phone-top', DD);
await shot(phone, 'doody-duty', 'phone-pricing', DD, { anchor: '#pricing', css: 'html{scroll-behavior:auto}' });

const proto = pathToFileURL('C:/projects/Staywell/docs/design/prototype.html').href;
const hide = { css: '.proto-btn,.proto-panel{display:none!important}' };
for (const [name, route] of [['cover', 'home'], ['search', 'search'], ['listing', 'listing'], ['host', 'host']]) {
  await shot(desktop, 'staywell', name, `${proto}#${route}`, hide);
}
await plate('staywell', 'booking', {
  kicker: 'Staywell / booking flow', title: 'Hold first, then pay',
  rows: [['Quote', 'The server calculates the price breakdown'], ['Hold', 'Dates are locked while the guest pays'], ['Confirm', 'Payment events can repeat; the booking confirms once'], ['Snapshot', 'Price and policy are stored with the booking']],
});

await plate('gooddog', 'cover', { kicker: 'GoodDog / points-based browser games', title: 'GoodDog' });
await plate('gooddog', 'rounds', {
  kicker: 'GoodDog / a round', title: 'The server decides',
  rows: [['Request', 'The browser sends a bet, not a result'], ['Resolve', 'The server draws cards, numbers or positions'], ['Record', 'The balance changes and a transaction is written'], ['Render', 'The page animates what the server returned']],
});
await plate('gooddog', 'accounts', {
  kicker: 'GoodDog / accounts', title: 'Two roles',
  rows: [['Admin', 'Creates accounts, moves points, reads the history'], ['Player', 'Signs in, picks a game, plays from a balance']],
});

await browser.close();

// Offline capability test for ol.woobx.cn
import { createRequire } from 'node:module';
const require = createRequire('D:/Vibe Coding/工具/浏览器/package.json');
const { chromium } = require('playwright-core');

const browser = await chromium.connectOverCDP('http://127.0.0.1:9222', { timeout: 15000 });
const ctx = browser.contexts()[0];
const page = ctx.pages()[0];

// 1) current registration state
const reg = await page.evaluate(async () => {
  const out = { controller: !!navigator.serviceWorker.controller };
  try {
    const rs = await navigator.serviceWorker.getRegistrations();
    out.registrations = rs.map((r) => ({ scope: r.scope, active: r.active && r.active.state }));
  } catch (e) { out.err = String(e); }
  try {
    out.cacheNames = await caches.keys();
  } catch (e) { out.cacheErr = String(e); }
  return out;
});
console.log('SW state:', JSON.stringify(reg));

// 2) navigate to a tool page and wait for chunk load
await page.goto('https://ol.woobx.cn/tools/image-compressor', { waitUntil: 'networkidle', timeout: 45000 }).catch((e) => console.log('goto tool err', e.message));
console.log('tool url:', page.url());
console.log('tool title:', await page.title());
const toolText = (await page.evaluate(() => document.body.innerText)).slice(0, 400);
console.log('tool text:', JSON.stringify(toolText));

// 3) offline reload
const cdp = await ctx.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
let offlineReload = 'ok';
try {
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
  offlineReload = 'loaded';
} catch (e) {
  offlineReload = 'FAILED: ' + String(e.message).split('\n')[0];
}
const offlineState = await page.evaluate(() => ({ url: location.href, title: document.title, body: document.body ? document.body.innerText.slice(0, 200) : null })).catch((e) => ({ err: String(e) }));
console.log('offline reload:', offlineReload);
console.log('offline page:', JSON.stringify(offlineState));

// restore
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await browser.close();

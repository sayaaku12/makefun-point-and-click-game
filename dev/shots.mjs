// Capture the 4 staged screenshots with Playwright: serve game/ on 8081,
// load each ?shot=…&seed=1 scene at 1280x720, wait for __shotReady, and save
// a JPEG (quality 85) into screenshots/. Exits 1 on any page/console error.
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';

const require = createRequire(import.meta.url);
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
const seed = process.argv[2] || '1';
const outDir = new URL('../screenshots/', import.meta.url).pathname;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));

for (const shot of shots) {
  const query = shot.query.replace('seed=1', `seed=${seed}`);
  await page.goto(`http://localhost:8081/${query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  const path = `${outDir}${shot.name}`;
  await page.screenshot({ path, type: 'jpeg', quality: 85 });
  const bytes = statSync(path).size;
  console.log(`${shot.name}: ${bytes} bytes${bytes > 262144 ? '  *** OVER 256 KiB ***' : ''}`);
}
await browser.close();
if (errors.length) {
  console.error('ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('shots OK, no page/console/request errors');

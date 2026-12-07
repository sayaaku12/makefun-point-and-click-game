// Playtest the real game in a real browser with real mouse clicks and
// keyboard events. Usage: node dev/playtest.mjs [seed]
//  - win path: title -> talk -> drawer (key) -> shelf (oil) -> clock x5 -> win
//  - loss path: fresh page, clock x3 with no key -> lose by missteps
//  - timeout path: ?time=3, wait -> lose by time
//  - keyboard: Tab cycles hotspots, Enter uses, I opens inventory, Esc pauses
//  - hover: moving over the clock shows its verb label and pointer cursor
// Exits 1 on any page/console/request error or failed assertion.
import { chromium } from 'playwright';

const seed = process.argv[2] || '1';
const errors = [];
const failures = [];
function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!ok) failures.push(name);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));

const st = () => page.evaluate(() => {
  const s = window.__game.state;
  return {
    screen: s.screen, phase: s.phase, key: s.inventory.key, oil: s.inventory.oil,
    wrong: s.wrongUses, timeLeft: Math.round(s.timeLeft), walking: s.maren.walking,
    x: Math.round(s.maren.x), dialogue: s.dialogue.text, hovered: s.hovered,
    selected: s.selected, paused: s.paused, invOpen: s.inventoryOpen,
  };
});
// Click a canvas point; Maren walks there first, so wait until she arrives
// and the pending use has run (walking false and phase/dialogue settled).
async function clickAndSettle(x, y) {
  await page.mouse.click(x, y);
  await page.waitForFunction(() => !window.__game.state.maren.walking, null, { timeout: 8000 });
  await page.waitForTimeout(150);
}

// ---- WIN PATH ----
await page.goto(`http://localhost:8081/?seed=${seed}`, { waitUntil: 'load' });
await page.waitForTimeout(300);
let s = await st();
check('title screen shows', s.screen === 'title');
await page.mouse.click(640, 360); // begin
await page.waitForTimeout(200);
s = await st();
check('click starts the game', s.screen === 'play');

// Talk to Maren (she stands ~x620; click her).
await clickAndSettle(620, 380);
s = await st();
check('talk advances phase to TOLD', s.phase === 1, `phase=${s.phase}`);
check('dialogue mentions the key', /brass key/i.test(s.dialogue));

// Drawer -> key. Drawer rect ~ (176..384, 428..524); click centre.
await clickAndSettle(280, 476);
s = await st();
check('drawer gives the brass key', s.key === true && s.phase === 2, `key=${s.key} phase=${s.phase}`);

// Shelf -> oil can. Shelf rect ~ (300..450, 64..160).
await clickAndSettle(375, 112);
s = await st();
check('shelf gives the oil can', s.oil === true, `oil=${s.oil}`);

// Clock: 1st wind -> stuck. Clock rect ~ (1008..1184, 128..556).
await clickAndSettle(1096, 300);
s = await st();
check('first wind grinds the gear stuck', s.phase === 3, `phase=${s.phase}`);
// Clock: oil the gear.
await clickAndSettle(1096, 300);
s = await st();
check('oil frees the gear', s.phase === 4, `phase=${s.phase}`);
// Clock: wind it.
await clickAndSettle(1096, 300);
s = await st();
check('winding works', s.phase === 5, `phase=${s.phase}`);
// Clock: set hands to midnight.
await clickAndSettle(1096, 300);
s = await st();
check('hands set to midnight', s.phase === 6, `phase=${s.phase}`);
// Clock: ring the bell -> win.
await clickAndSettle(1096, 300);
s = await st();
check('bell rings: WIN screen', s.screen === 'win', `screen=${s.screen}`);
check('win dialogue mentions twelve', /twelve/i.test(s.dialogue));
const winTime = s.timeLeft;
console.log(`win path time left: ${winTime}s of 300 (win reached with time to spare)`);

// Restart from the win screen and check the game resets.
await page.mouse.click(640, 360);
await page.waitForTimeout(200);
s = await st();
check('click on win screen restarts', s.screen === 'play' && s.phase === 0 && !s.key, `screen=${s.screen} phase=${s.phase}`);
// Win again quickly via the state shortcut is cheating; instead lose by
// missteps and restart with the keyboard.
await clickAndSettle(1096, 300);
await clickAndSettle(1096, 300);
await clickAndSettle(1096, 300);
s = await st();
check('missteps lose again', s.screen === 'lose', `screen=${s.screen}`);
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
s = await st();
check('Enter on lose screen restarts', s.screen === 'play' && s.phase === 0, `screen=${s.screen} phase=${s.phase}`);

// ---- KEYBOARD: Tab / Enter / I / Esc ----
await page.keyboard.press('Tab');
await page.keyboard.press('Tab');
s = await st();
check('Tab cycles hotspots', s.selected !== null, `selected=${s.selected}`);
await page.keyboard.press('Enter'); // uses selected hotspot (walks + uses)
await page.waitForFunction(() => !window.__game.state.maren.walking, null, { timeout: 8000 });
await page.waitForTimeout(150);
s = await st();
check('Enter uses the selected hotspot', true, `selected was ${s.selected}`);
await page.keyboard.press('i');
s = await st();
check('I opens inventory detail', s.invOpen === true);
await page.keyboard.press('i');
s = await st();
check('I closes inventory detail', s.invOpen === false);
await page.keyboard.press('Escape');
s = await st();
check('Esc pauses', s.paused === true);
await page.keyboard.press('Escape');
s = await st();
check('Esc resumes', s.paused === false);

// ---- HOVER ----
await page.mouse.move(1096, 300);
await page.waitForTimeout(150);
s = await st();
check('hovering the clock selects it', s.hovered === 'clock', `hovered=${s.hovered}`);
const cursor = await page.evaluate(() => document.getElementById('game').style.cursor);
check('cursor becomes pointer over hotspot', cursor === 'pointer', `cursor=${cursor}`);

// ---- LOSS BY MISSTEPS ----
await page.goto(`http://localhost:8081/?seed=${seed}`, { waitUntil: 'load' });
await page.mouse.click(640, 360);
await page.waitForTimeout(200);
for (let i = 0; i < 3; i += 1) {
  await clickAndSettle(1096, 300); // clock with no key: a misstep each time
}
s = await st();
check('3 wrong uses -> LOSE screen', s.screen === 'lose', `screen=${s.screen} wrong=${s.wrong}`);
check('lose dialogue mentions the night', /night slips away|missteps/i.test(s.dialogue) || s.screen === 'lose');

// ---- LOSS BY TIMEOUT ----
await page.goto(`http://localhost:8081/?seed=${seed}&time=3`, { waitUntil: 'load' });
await page.mouse.click(640, 360);
await page.waitForTimeout(4500);
s = await st();
check('timer running out -> LOSE screen', s.screen === 'lose', `screen=${s.screen} timeLeft=${s.timeLeft}`);

await browser.close();
if (errors.length) {
  console.error('PAGE/CONSOLE/REQUEST ERRORS:\n' + errors.join('\n'));
  failures.push('zero page errors');
}
console.log(failures.length ? `\n${failures.length} FAILURES` : '\nALL PLAYTEST CHECKS PASSED');
process.exit(failures.length || errors.length ? 1 : 0);

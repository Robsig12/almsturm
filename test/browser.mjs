// Spielt im echten Browser: Aufbau per Touch, Spielstand, Offline-Start. Aufruf: node test/browser.mjs [Bildordner] [ansicht|bedienung]
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('..', import.meta.url).pathname, out = process.argv[2];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { const p = new URL(q.url, 'http://x').pathname; try { const f = p === '/' ? 'index.html' : p.slice(1), b = await readFile(root + f); r.writeHead(200, { 'content-type': mime[extname(f)] || 'text/plain' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(); let bad = 0; const ok = (c, t) => { console.log(c ? 'ok    ' : 'FEHLER', t); if (!c) bad++; };
const open = async (w, h, dev = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, ...dev }), p = await c.newPage(); p.on('pageerror', e => ok(false, w + 'px: ' + e.message)); p.on('console', m => m.type() === 'error' && ok(false, m.text())); await p.goto(url + '?test'); await p.waitForTimeout(500); return [p, c]; };
const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` });
const defend = (p, map, wave) => p.evaluate(([map, wave]) => { const k = window.__kk, g = new k.Game(map); if (!wave) wave = g.last; g.gold = 99999; const T = ['armbrust', 'boeller', 'adler', 'schnee', 'spiegel']; let i = 0;
  for (let x = 2; x < 14; x++) for (let y = 0; y < 10; y++) if (i < 17 && (x * 3 + y * 5) % 4 === 0 && [[1, 0], [0, 1], [-1, 0], [0, -1]].some(([a, c]) => g.blocked.get([x + a, y + c] + '') === 'path')) { const t = g.build(T[i % 5], x, y); if (t) { if (i % 3) g.upgrade(t, 1); if (i % 3 === 2) g.upgrade(t, 2 + i % 2); i++; } }
  g.gold = 340; g.wave = wave - 1; k.begin(g); g.startWave(); for (let n = 0; n < 700; n++) g.step(1 / 60); g.events = g.events.filter(e => e.type === 'offer' || e.type === 'clear'); }, [map, wave]);

async function ipad() {
  const [p, c] = await open(1180, 820); await shot(p, 'menu'); await p.click('#maps button'); await p.waitForTimeout(150); await shot(p, 'level'); await p.click('#card .go'); await p.waitForTimeout(300); const [A, B] = await p.evaluate(() => { const g = __kk.game, o = []; for (let x = 4; x < 12; x++) for (let y = 2; y < 8; y++) if (g.canBuild(x, y) && !o.some(q => Math.hypot(q[0] - x, q[1] - y) < 3)) o.push([x, y]); return o; });
  // Armbrust mit dem Finger auf ein freies Feld ziehen
  const box = await p.locator('#shop button').first().boundingBox(), to = await p.evaluate(c => __kk.P(...c), A), cdp = await c.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const x0 = box.x + box.width / 2, y0 = box.y + 40; await touch('touchStart', x0, y0); for (let i = 1; i <= 8; i++) await touch('touchMove', x0 + (to[0] - x0) * i / 8, y0 + (to[1] + 46 - y0) * i / 8); await p.waitForTimeout(150); await shot(p, 'ziehen'); await touch('touchEnd');
  ok(await p.evaluate(c => __kk.game.towers[0]?.x === c[0] && __kk.game.towers[0]?.y === c[1], A), 'Turm per Ziehen gebaut');
  await p.locator('#shop button').first().tap(); const q = await p.evaluate(c => __kk.P(...c), B); await p.touchscreen.tap(...q); ok(await p.evaluate(() => __kk.game.towers.length === 2), 'Turm per Antippen gebaut');
  await p.touchscreen.tap(...q); await p.waitForTimeout(100); await p.locator('#panel .up').tap(); ok(await p.evaluate(() => __kk.game.towers[1].level === 1), 'Turm ausgebaut'); await shot(p, 'turm');
  const gold = await p.evaluate(() => __kk.game.gold); await c.setOffline(true); await new Promise(r => { srv.closeAllConnections(); srv.close(r); }); await p.goto(url + '?test'); await p.waitForTimeout(600);
  ok(await p.locator('#resume').isVisible(), 'Startet ohne Server und ohne Netz'); await p.tap('#resume'); ok(await p.evaluate(g => __kk.game.towers.length === 2 && __kk.game.gold === g, gold), 'Spielstand offline fortgesetzt'); await p.waitForTimeout(200);
  await p.tap('#start'); ok(await p.waitForFunction(() => __kk.game.enemies.length > 0, null, { timeout: 15000 }).then(() => true, () => false), 'Welle läuft offline'); await p.tap('#pause'); await shot(p, 'pause');
}
async function look(w, h, name, map, wave) { const [p, c] = await open(w, h); { await defend(p, map, wave); await p.waitForTimeout(500);
  const fps = await p.evaluate(() => new Promise(r => { let n = 0, t0 = performance.now(); const f = t => { n++; t - t0 > 1000 ? r(n) : requestAnimationFrame(f); }; requestAnimationFrame(f); })); await shot(p, name);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: passt in die Breite, ${fps} Bilder/s`); } await c.close(); }
const part = process.argv[3]; // 'ansicht' oder 'bedienung', sonst beides
if (part !== 'bedienung') await Promise.all([look(1180, 820, 'quer', 8, 0), look(820, 1180, 'hoch', 15, 0), look(390, 844, 'handy', 24, 0), look(1180, 820, 'eis', 35, 0), look(1180, 820, 'feuer', 48, 0)]);
// Rest gleichzeitig; ipad() kommt zuletzt, weil es den Server abschaltet
if (part !== 'ansicht') { await Promise.all([
async () => { const [p] = await open(1180, 820); await defend(p, 5, 0); await p.evaluate(() => { __kk.game.over = 'won'; __kk.finish(true); }); await p.waitForTimeout(200); await shot(p, 'sieg'); const [m] = await open(390, 844); await shot(m, 'menu-handy'); await m.tap('#work'); await m.waitForTimeout(100); await shot(m, 'werkstatt-handy'); await m.locator('#card .go').tap(); await m.tap('#help'); await m.waitForTimeout(100); await shot(m, 'hilfe'); },
// Gewinne: Gipfelfund nach Welle 5, Edelweiß, Werkstatt
async () => { const [p] = await open(1180, 820); await p.evaluate(() => { const s = {}; for (let i = 1; i < 24; i++) s[i] = 1 + i % 3; localStorage['almsturm.progress'] = JSON.stringify({ stars: s, best: {} }); }); await p.reload(); await p.waitForTimeout(500); await shot(p, 'menu-spaeter'); await p.evaluate(() => __kk.levelSheet(25)); await p.waitForTimeout(100); await shot(p, 'level25'); await p.evaluate(() => localStorage.clear()); await p.reload(); },
async () => { const [p] = await open(1180, 820); await defend(p, 8, 5); await p.waitForFunction(() => { const g = __kk.game; if (!g.offer) for (let i = 0; i < 300 && !g.offer; i++) g.step(1 / 60); return document.querySelector('#finds button'); }, null, { timeout: 8000 });
  await p.waitForTimeout(200); await shot(p, 'gipfelfund'); await p.locator('#finds button').first().tap(); ok(await p.evaluate(() => __kk.game.finds.length === 1 && !__kk.game.offer), 'Gipfelfund gewählt'); ok(await p.evaluate(() => JSON.parse(localStorage['almsturm.wallet']).flowers >= 1), 'Edelweiß gutgeschrieben');
  await p.evaluate(() => localStorage['almsturm.wallet'] = '{"flowers":60,"perks":{"kraft":2}}'); await p.reload(); await p.tap('#work'); await p.locator('#perks button').first().tap(); await p.waitForTimeout(150); await shot(p, 'werkstatt'); ok(await p.evaluate(() => { const w = JSON.parse(localStorage['almsturm.wallet']); return w.flowers === 42 && w.perks.kraft === 3; }), 'Werkstatt gekauft'); },
].map(f => f()));
await ipad(); }
await b.close(); process.exit(bad ? 1 : 0);

// Spielstand im Artifact-Speicher: bleibt er ohne localStorage und über Geräte hinweg erhalten? Aufruf: node test/save.mjs
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('..', import.meta.url).pathname; let bad = 0; const ok = (c, t) => { console.log(c ? 'ok    ' : 'FEHLER', t); if (!c) bad++; };
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }, srv = createServer(async (q, r) => { const p = new URL(q.url, 'http://x').pathname; try { const f = p === '/' ? 'index.html' : p.slice(1), b = await readFile(root + f); r.writeHead(200, { 'content-type': mime[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const url = `http://localhost:${srv.address().port}/?test`, b = await chromium.launch(), db = new Map(); let writes = 0;
async function visit() { // neues Fenster ohne jeden Browserspeicher, Artifact-Speicher nachgebildet
  const c = await b.newContext({ viewport: { width: 900, height: 700 }, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => ok(false, e.message));
  await p.exposeFunction('dbGet', k => db.get(k) ?? null); await p.exposeFunction('dbSet', (k, v) => { writes++; db.set(k, v); });
  await p.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('gesperrt'); } });
    const ref = k => ({ set: async v => { await dbSet(k, v); }, onSnapshot(f) { setTimeout(async () => { const v = await dbGet(k), m = c => ({ exists: !!v && !c, data: () => v, metadata: { fromCache: c, hasPendingWrites: false } }); f(m(true)); f(m(false)); }, 300); return () => {}; } });
    window.claude = { use: async n => n === 'db' ? { doc: ref } : n === 'user' ? { id: async () => 'u1' } : null }; });
  await p.goto(url); await p.waitForFunction(() => /gesichert/.test(document.querySelector('#offline').textContent)); return [p, c];
}
const saved = async w => { for (let i = 0; i < 80 && writes === w; i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 600)); };
let [p, c] = await visit(); ok(writes === 0, 'Leerer Stand wird beim Öffnen nicht geschrieben'); ok(await p.locator('#maps button:not(:disabled)').count() === 1, 'Neuer Spieler beginnt bei Level 1');
let w = writes; await p.evaluate(() => { const g = new __kk.Game(1); __kk.begin(g); g.over = 'won'; __kk.finish(true); }); await saved(w); await c.close();
[p, c] = await visit(); ok(await p.locator('#maps button:not(:disabled)').count() === 2, 'Nach dem Wiederöffnen ist Level 2 frei'); const fl = await p.locator('#work').innerText(); ok(/[1-9]/.test(fl), 'Edelweiß erhalten: ' + fl.trim());
w = writes; const spot = await p.evaluate(() => { const g = new __kk.Game(2); __kk.begin(g); for (let x = 5; x < 12; x++) for (let y = 3; y < 8; y++) if (g.canBuild(x, y)) return __kk.P(x, y); }); await p.locator('#shop button').first().click(); await p.mouse.click(...spot); await p.locator('#pause').click(); await p.waitForTimeout(200); await p.evaluate(() => [...document.querySelectorAll('#card button')].at(-1).click()); await saved(w); await c.close();
[p, c] = await visit(); ok(await p.locator('#resume').isVisible(), 'Angefangene Partie kann weitergespielt werden: ' + await p.locator('#resume').innerText()); await c.close();
const { merge } = await import('../js/save.js'), S = (stars, flowers, perks = {}, run = null) => ({ progress: { stars, best: {} }, wallet: { flowers, perks }, seen: [], muted: false, run });
const m = merge(S({ 1: 2 }, 10), S({ 1: 3, 2: 1 }, 15), S({ 1: 2, 3: 1 }, 30, { x: 1 }, { level: 4 })); ok(m.wallet.flowers === 35 && m.progress.stars[1] === 3 && m.progress.stars[3] === 1 && m.wallet.perks.x === 1 && m.run.level === 4, 'Zwei Geräte werden zusammengeführt');
await b.close(); srv.close(); process.exit(bad ? 1 : 0);

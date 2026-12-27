// Prüft Karten und Schwierigkeit: Ein Computerspieler spielt die ganze Kampagne mit Edelweiß und Werkstatt,
// parallel dazu spielen Worker jedes Level ohne jede Verstärkung.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { STAGES } from '../js/people.js';
import { ENEMIES, Game, TOWERS, PERKS, PERK_COST, pathAt, starsFor } from '../js/engine.js';
import { W, H, LEVELS, UNLOCK, STAR_FLOWERS, getLevel, blockedCells, waveGroups, winFlowers, chestFlowers } from '../js/levels.js';
const MIX = ['armbrust', 'boeller', 'schnee', 'adler', 'armbrust', 'boeller', 'spiegel', 'adler', 'armbrust', 'spiegel', 'boeller', 'schnee'];
// skill 1 baut auf den besten Platz, kleinere Werte bauen auf mittelmäßige Plätze
function play(L, perks, { order = MIX, skill = 1, seed = 7 } = {}) {
  const g = new Game(L, null, perks); let s = seed + L, i = 0; g.rand = () => (s = s * 16807 % 2147483647) / 2147483647; order = order.filter(t => L > UNLOCK[t]);
  const pts = g.paths.flatMap(p => Array.from({ length: Math.floor((p.len - 1) * 4) }, (_, k) => pathAt(p, 1 + k / 4))), memo = {};
  const spots = r => memo[r] ??= Array.from({ length: W * H }, (_, k) => [k % W, Math.floor(k / W)]).filter(c => g.canBuild(...c) || g.towerAt(...c)).map(c => [...c, pts.filter(q => Math.hypot(q.x - c[0], q.y - c[1]) < r).length]).sort((a, b) => b[2] - a[2]);
  const shop = () => {
    while (!g.over) {
      const up = g.towers.filter(t => t.level < 2).sort((a, b) => a.level - b.level)[0];
      if (up && (g.towers.length >= 4 + up.level * 3 || g.towers.length > 11)) { if (!g.upgrade(up, up.level ? 2 + up.id % 2 : 1)) return; continue; }
      const type = order[i % order.length]; if (g.towers.length > 24 || g.gold < TOWERS[type].cost) return;
      const list = spots(TOWERS[type].lv[0].range).filter(c => g.canBuild(c[0], c[1])), c = list[Math.floor((1 - skill) * list.length * g.rand())]; g.build(type, c[0], c[1]); i++;
    }
  };
  while (!g.over && g.time < 5000) {
    if (g.offer) g.take(g.offer[0]); if (!g.active) { shop(); g.startWave(); }
    for (let k = 0; k < 60; k++) g.step(1 / 60); shop(); if (g.enemies.length > 12) g.useLawine(); g.events.length = 0;
  }
  return { over: g.over, wave: g.wave, last: g.last, lost: g.maxLives - g.lives, flowers: g.flowers, time: g.time };
}
function campaign(skill) { // kauft immer die billigste Verstärkung, wiederholt verlorene Level
  const perks = {}, log = []; let flowers = 0, total = 0;
  for (let L = 1; L <= LEVELS; L++) for (let n = 1; ; n++) {
    for (;;) { const k = Object.keys(PERKS).filter(k => (perks[k] || 0) < PERK_COST.length).sort((a, b) => (perks[a] || 0) - (perks[b] || 0))[0]; if (!k || PERK_COST[perks[k] || 0] > flowers) break; flowers -= PERK_COST[perks[k] || 0]; perks[k] = (perks[k] || 0) + 1; }
    const r = play(L, perks, { skill, seed: n * 101 }); flowers += r.flowers; total += r.time;
    if (r.over === 'won' || n === 8) { const st = r.over === 'won' ? starsFor(r.lost) : 0; flowers += winFlowers(L) + chestFlowers(L) + st * STAR_FLOWERS; log.push({ L, tries: n, st, perks: Object.values(perks).reduce((a, b) => a + b, 0), won: r.over === 'won' }); break; }
  }
  return { log, hours: total / 3600 };
}
if (!isMainThread) { const run = j => j.kind === 'campaign' ? campaign(j.skill) : play(j.L, {}, j.opt); parentPort.on('message', j => parentPort.postMessage(run(j))); }
else {
  const jobs = [{ kind: 'campaign', skill: 1 }, { kind: 'campaign', skill: .7 }, { kind: 'campaign', skill: .45 }, ...Array.from({ length: LEVELS }, (_, i) => ({ kind: 'bare', L: i + 1 })), ...[14, 20, 28].map(L => ({ kind: 'mono', L, opt: { order: ['boeller'] } }))], res = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), jobs.length) }, () => new Promise((done, fail) => { const w = new Worker(new URL(import.meta.url)); let i; const go = () => { i = next++; if (jobs[i]) w.postMessage(jobs[i]); else { w.terminate(); done(); } }; w.on('message', r => { res[i] = r; go(); }); w.on('error', fail); go(); })));
  let ok = true; const want = (c, t) => { if (!c) { ok = false; console.log('FEHLER:', t); } };
  jobs.forEach((j, i) => { if (j.kind !== 'campaign') return; const { log, hours } = res[i]; console.log(`Kampagne, Platzwahl ${j.skill}: ${log.filter(l => l.won).length}/${LEVELS} gewonnen, ${hours.toFixed(1)} h Spielzeit\n  Versuche  ${log.map(l => l.won ? l.tries : 'X').join(' ')}\n  Sterne    ${log.map(l => l.st).join(' ')}\n  Ausbau    ${log.filter(l => l.L % 5 === 0).map(l => l.L + ':' + l.perks).join(' ')}`); want(log.every(l => l.won), 'Kampagne muss mit Platzwahl ' + j.skill + ' schaffbar sein'); });
  const bare = res.slice(3, 3 + LEVELS); console.log('Ohne Werkstatt: ' + bare.map(r => r.over === 'won' ? 'W' : '-').join(' '));
  want(bare.slice(0, 5).every(r => r.over === 'won'), 'Die ersten fünf Level müssen ohne Werkstatt gehen'); want(bare.slice(35).every(r => r.over === 'lost'), 'Ab Level 36 braucht man die Werkstatt'); want(res.slice(-3).every(r => r.over === 'lost'), 'Nur Böller dürfen nicht reichen');
  want(STAGES.length === LEVELS && new Set(STAGES.map(s => s.name)).size === LEVELS, '50 verschiedene Stufen');
  const shapes = new Set();
  for (let L = 1; L <= LEVELS; L++) { const m = getLevel(L), b = blockedCells(m); let near = 0; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!b.has(x + ',' + y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => b.get((x + a) + ',' + (y + c)) === 'path')) near++;
    want(near >= 20, `Level ${L}: nur ${near} Bauplätze am Weg`); shapes.add(JSON.stringify(m.paths)); for (const p of m.paths) for (let i = 1; i < p.length; i++) want(p[i][0] === p[i - 1][0] || p[i][1] === p[i - 1][1], `Level ${L}: schräger Weg`);
    for (let w = 1; w <= m.waves + 15; w++) want(waveGroups(L, w).length && waveGroups(L, w).every(g => g.count > 0), `Level ${L} Welle ${w} leer`); }
  console.log(shapes.size + ' verschiedene Wege'); want(shapes.size >= 48, 'Zu viele gleiche Wege');
  { const g = new Game(1, null, { kraft: 2, boerse: 1 }); want(g.gold === 255 && Math.abs(g.statsOf('armbrust', 0).dmg - 22.8) < 1e-9, 'Werkstatt wirkt'); g.offer = ['haken', 'truhe', 'karte'];
    want(!g.canStart() && !g.take('linse') && g.take('haken') && Math.abs(g.statsOf('armbrust', 0).dmg - 28.8) < 1e-9 && g.canStart(), 'Gipfelfund wirkt');
    let c = null; for (let x = 0; x < W && !c; x++) for (let y = 0; y < H && !c; y++) if (g.canBuild(x, y)) c = [x, y]; g.build('armbrust', ...c); g.upgrade(g.towers[0], 1); const h = new Game(1, JSON.parse(JSON.stringify(g.toSave()))); want(h.finds[0] === 'haken' && h.towers[0].level === 1 && h.gold === g.gold && !h.canBuild(...c), 'Spielstand laden');
    const f = new Game(12); f.wave = 1; f.spawn({ type: 'karren', path: 0 }); f.enemies[0].d = 5; f.active = true; f.hurt(f.enemies[0], 9999, 1); f.step(1 / 60); want(f.enemies.length === 3 && f.active, 'Fuhrwerk lässt drei Flitzer frei');
    for (let L = 1; L <= LEVELS; L++) want(waveGroups(L, getLevel(L).waves).some(g => ENEMIES[g.type].boss), `Level ${L}: Endgegner fehlt`); }
  process.exit(ok ? 0 : 1);
}

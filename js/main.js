import { PERKS, PERK_COST, FINDS, TOWERS, ENEMIES, MODES, Game, starsFor } from './engine.js';
import { STAGES, drawPerson } from './people.js';
import { W, H, LEVELS, PER_REGION, REGIONS, INTRO, BOSSES, UNLOCK, STAR_FLOWERS, getLevel, waveGroups, winFlowers, chestFlowers } from './levels.js';
import { drawEnemy, drawTower, drawHut, drawRock, drawFir, drawChest, flyBird, ell } from './sprites.js';
import { sfx, setMuted, unlock } from './sound.js';

const $ = id => document.getElementById(id), TAU = Math.PI * 2;
const cv = $('view'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('almsturm.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('almsturm.' + k, JSON.stringify(v)); } catch {} } };
let progress = store.get('progress', { stars: {}, best: {} }), seen = store.get('seen', []), muted = store.get('muted', false);
let wallet = store.get('wallet', { flowers: 0, perks: {} });
let game = null, sel = null, placing = null, drag = null, speed = 1, paused = false, fx = [], shake = 0, wash = 0, clock = 0;
let V = { w: 0, h: 0, s: 1, ox: 0, oy: 0, flip: false, dpr: 1 }, bg = null, land = null;

// ---------- Ansicht: im Hochformat wird die Karte gedreht ----------
const P = (x, y) => V.flip ? [V.ox + (y + .5) * V.s, V.oy + (x + .5) * V.s] : [V.ox + (x + .5) * V.s, V.oy + (y + .5) * V.s];
const cellAt = (px, py) => { const a = Math.floor((px - V.ox) / V.s), b = Math.floor((py - V.oy) / V.s); return V.flip ? [b, a] : [a, b]; };
const ang = (x0, y0, x1, y1) => { const a = P(x0, y0), b = P(x1, y1); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const at = (c, x, y, f, s = V.s) => { const p = P(x, y); c.save(); c.translate(p[0], p[1]); c.scale(s, s); f(); c.restore(); };

function resize() {
  V.w = innerWidth; V.h = innerHeight; V.dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = V.w * V.dpr; cv.height = V.h * V.dpr;
  if (game) {
    const top = $('hud').getBoundingClientRect().bottom, bot = $('dock').getBoundingClientRect().top, h = bot - top;
    V.flip = h > V.w; const cols = V.flip ? H : W, rows = V.flip ? W : H;
    V.s = Math.min(V.w / (cols + .5), h / (rows + .7)); V.ox = (V.w - cols * V.s) / 2; V.oy = top + (h - rows * V.s) / 2 + V.s * .08;
    paintField();
  }
}
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function shore(grow, seed) { // welliger Umriss um das Raster
  const p = new Path2D(), cols = (V.flip ? H : W) * V.s, rows = (V.flip ? W : H) * V.s, a = cols / 2, b = rows / 2, n = 120;
  for (let i = 0; i <= n; i++) {
    const t = i / n * TAU, c = Math.cos(t), s = Math.sin(t), k = 1 / Math.pow(Math.abs(c) ** 14 + Math.abs(s) ** 14, 1 / 14);
    const w = grow * V.s + (Math.sin(t * 9 + seed) + Math.sin(t * 17 + seed * 2)) * V.s * .055;
    p.lineTo(V.ox + a + c * k * (a + w), V.oy + b + s * k * (b + w));
  }
  p.closePath(); return p;
}
function trace(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => { const p = P(x, y); i ? c.lineTo(...p) : c.moveTo(...p); }); }
function paintField() {
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  const c = bg.getContext('2d'), s = V.s, m = game.map, Z = REGIONS[m.region], R = rnd(77 + game.level * 991); c.scale(V.dpr, V.dpr);
  const g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, Z.sea[0]); g.addColorStop(1, Z.sea[1]); c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
  for (let y = -s * .2; y < V.h + s; y += s * .62) for (let x = -s * .3; x < V.w + s; x += s * .74) { c.save(); c.translate(x + (R() - .5) * s * .5, y + (R() - .5) * s * .4); drawFir(c, s * (.95 + R() * .45), Z.fir[0], Z.fir[1], Z.snow); c.restore(); }
  land = shore(.16, game.level + 1);
  c.save(); c.translate(0, s * .2); c.fillStyle = Z.deep; c.fill(land); c.restore(); c.fillStyle = Z.sand; c.fill(land);
  c.save(); c.clip(land); c.fillStyle = Z.edge; c.fill(shore(-.1, game.level + 4)); c.fillStyle = Z.grass; c.save(); c.translate(-s * .06, -s * .07); c.fill(shore(-.18, game.level + 4)); c.restore();
  for (let i = 0; i < 26; i++) { const [x, y] = P(R() * W - .5, R() * H - .5); ell(c, x, y, s * (.5 + R() * .7), s * (.25 + R() * .3), i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(30,40,30,.08)'); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, f, d] of [[.98, 'rgba(20,40,20,.22)', .05], [.92, Z.rim, 0], [.78, Z.sand, -.02]]) for (const p of m.paths) { c.save(); c.translate(d * s, d * s); trace(c, p); c.strokeStyle = f; c.lineWidth = w * s; c.stroke(); c.restore(); }
  for (const p of game.paths) for (let d = .5; d < p.len; d += .33) { // Fußspuren
    const g = p.seg.findLast(q => d >= q.at) || p.seg[0], k = (R() - .5) * .5, x = g.ax + g.dx * (d - g.at) - g.dy * k, y = g.ay + g.dy * (d - g.at) + g.dx * k, q = P(x, y); ell(c, q[0], q[1], s * .035, s * .025, 'rgba(90,60,40,.32)');
  }
  c.restore();
  const pool = new Set(m.pools.map(String));
  for (const [grow, f] of [[.47, Z.rim], [.4, Z.pool[0]], [.33, Z.pool[1]]]) for (const [x, y] of m.pools) {
    const p = P(x, y); ell(c, p[0], p[1], s * grow, s * grow, f);
    for (const [dx, dy] of [[1, 0], [0, 1]]) if (pool.has([x + dx, y + dy] + '')) { const q = P(x + dx, y + dy); c.strokeStyle = f; c.lineWidth = s * grow * 1.9; c.lineCap = 'butt'; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }
  }
  for (const [x, y] of m.pools) { const p = P(x, y); ell(c, p[0] - s * .1, p[1] - s * .14, s * .12, s * .03, 'rgba(255,255,255,.65)'); }
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!game.blocked.has(x + ',' + y) && R() < .34) {
    const p = P(x + (R() - .5) * .6, y + (R() - .5) * .6), k = R();
    if (k < .7) { c.strokeStyle = Z.tuft; c.lineWidth = s * .035; for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(p[0] + q * s * .04, p[1]); c.quadraticCurveTo(p[0] + q * s * .06, p[1] - s * .1, p[0] + q * s * .13, p[1] - s * .17); c.stroke(); } }
    else for (let i = 0; i < 5; i++) ell(c, p[0] + Math.cos(i * TAU / 5) * s * .045, p[1] + Math.sin(i * TAU / 5) * s * .045, s * .03, s * .03, k < .85 ? '#fff' : '#ff9ab0');
  }
  m.rocks.forEach(([x, y], i) => at(c, x, y, () => i % 2 ? drawFir(c, 1.25, Z.fir[0], Z.fir[1], Z.snow) : drawRock(c)));
}

// ---------- Kleine Bilder in der Bedienung ----------
function icon(w, h, scale, f) { const c = document.createElement('canvas'), d = 2; c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); g.translate(w / 2, h / 2); g.scale(scale, scale); f(g); return c; }
const enemyIcon = (t, w = 52, L = game?.level || 1) => icon(w, w, w * (BOSSES.includes(t) ? .56 : t === 'segler' ? .85 : 1), g => { if (BOSSES.includes(t)) g.translate(0, .06); drawEnemy(g, t, .3, null, L); });
const towerIcon = (t, l = 0, w = 58, h = 54) => icon(w, h, h * .95, g => { g.translate(0, .1); drawTower(g, t, l, -.35); });
const star = y => `<svg viewBox="0 0 24 24" class="${y ? 'y' : ''}"><path d="M12 2l3 6.800 7.200.700-5.500 4.800 1.700 7.200L12 17.700 5.600 21.500l1.700-7.200L1.800 9.500 9 8.800z"/></svg>`;
const stars = n => `<span class="stars" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`;

// ---------- Edelweiß, Werkstatt, Gipfelfund ----------
const flower = `<svg class="flower" viewBox="0 0 24 24" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="12" cy="5.800" rx="2.900" ry="5.600" fill="#fff" stroke="#9fb2c4" stroke-width="1" transform="rotate(${i * 360 / 7} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="3.400" fill="#f2b632"/></svg>`;
const fresh = L => new Game(L, null, wallet.perks), won = L => L < 1 || !!progress.stars[L], reached = () => { let L = 1; while (L < LEVELS && won(L)) L++; return L; }, open = k => won(UNLOCK[k]);
let region = 0;
function payout() { const n = game.flowers - game.paid; if (n > 0) { wallet.flowers += n; game.paid = game.flowers; store.set('wallet', wallet); } return n; }
function workshop(back = showMenu) {
  sheet(`<h2>Werkstatt</h2><p>Edelweiß gewinnst du mit jeder geschafften Welle, auch wenn du am Ende verlierst. Verstärkungen gelten für immer.</p><p class="win">${flower} <b>${wallet.flowers}</b> Edelweiß</p><div id="perks"></div>`, [['Fertig', back, 1]]);
  for (const [k, p] of Object.entries(PERKS)) {
    const n = wallet.perks[k] || 0, cost = PERK_COST[n], d = document.createElement('div'), b = document.createElement('button'), top = $('card').scrollTop;
    d.innerHTML = `<div><b>${p.name}<i role="img" aria-label="Stufe ${n} von ${PERK_COST.length}">${PERK_COST.map((_, i) => `<u class="${i < n ? 'y' : ''}"></u>`).join('')}</i></b><p>${n ? p.text(n * p.per) : p.text(p.per)}${n && cost ? `, danach ${(n + 1) * p.per}` : ''}</p></div>`;
    b.innerHTML = cost ? `${flower} ${cost}` : 'Voll'; b.disabled = !cost || wallet.flowers < cost; b.setAttribute('aria-label', cost ? `${p.name} für ${cost} Edelweiß verbessern` : `${p.name} voll ausgebaut`);
    b.onclick = () => { const y = $('card').scrollTop; wallet.flowers -= cost; wallet.perks[k] = n + 1; store.set('wallet', wallet); sfx('upgrade'); workshop(back); $('card').scrollTop = y; }; d.append(b); $('perks').append(d);
  }
}
function treasure() {
  paused = true; placing = drag = null; hud(true);
  sheet('<div class="mid"><h2>Gipfelfund!</h2><p>Such dir einen aus. Er gilt für diese Partie.</p></div><div id="finds"></div>', []);
  const ch = icon(130, 110, 118, g => { g.translate(0, .06); drawChest(g); }); ch.className = 'chest'; $('card').prepend(ch);
  for (const k of game.offer) { const f = FINDS[k], b = document.createElement('button'); b.append(f.tower ? towerIcon(f.tower, 1, 72, 72) : icon(72, 72, 60, g => FIND_ART[k](g))); b.insertAdjacentHTML('beforeend', `<b>${f.name}</b><span>${f.gold ? `Sofort ${game.chestGold()} Münzen` : f.text}</span>`);
    b.onclick = () => { if (!game.take(k)) return; sfx('upgrade'); saveRun(); closeSheet(); showPanel(); hud(true); tip(f.name, f.gold ? 'Die Münzen gehören dir.' : f.text + '.', null, 2.5); }; $('finds').append(b); }
}
const art = (g, d, w = .09, col = '#ffd35c', fill) => { g.save(); g.scale(1 / 24, 1 / 24); g.translate(-12, -12); g.lineWidth = w * 24; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } g.stroke(p); g.restore(); };
const FIND_ART = {
  karte: g => art(g, 'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16M15 5v16M12 9l3 3M15 9l-3 3', .07, '#a8683a', '#f6dda4'), hufeisen: g => { art(g, 'M6 3C1 14 5 21 12 21s11-7 6-18', .19, '#b9c6d0'); art(g, 'M5 8v.1M5.500 14v.1M12 19v.1M18.500 14v.1M19 8v.1', .06, '#28384a'); },
  kompass: g => { ell(g, 0, 0, .46, .46, '#f2b632'); ell(g, 0, 0, .37, .37, '#fffaf0'); art(g, 'M16 8l-2.500 5.500L8 16l2.500-5.500z', .04, '#b92d25', '#ef4a35'); }, beutel: g => { ell(g, 0, .12, .38, .33, '#a8683a'); ell(g, -.05, .09, .3, .26, '#c98a55'); art(g, 'M8.500 8h7M9 8L7 3.500l3 1.500 2-2 2 2 3-1.500L15 8', .09, '#7c4826', '#c98a55'); ell(g, 0, .13, .12, .12, '#ffd35c'); },
  truhe: g => { g.scale(.95, .95); drawChest(g); }, brotzeit: g => { art(g, 'M12 20C6 15.500 4 13 4 9.500a4 4 0 0 1 8-1.200 4 4 0 0 1 8 1.200c0 3.500-2 6-8 10.500z', .06, '#ffb3a3', '#d8362a'); art(g, 'M12 10v6M9 13h6', .1, '#fff'); },
};

// ---------- Menü ----------
function miniMap(L) {
  const c = document.createElement('canvas'); c.width = 480; c.height = 270; const g = c.getContext('2d'), m = getLevel(L), Z = REGIONS[m.region], s = 25.5; g.fillStyle = Z.sea[0]; g.fillRect(0, 0, 480, 270);
  g.translate(36, 9); g.fillStyle = Z.sand; g.beginPath(); g.roundRect(-7, -5, 422, 264, 34); g.fill(); g.fillStyle = Z.grass; g.beginPath(); g.roundRect(2, 3, 404, 247, 28); g.fill(); g.translate(s / 2, s / 2);
  for (const [w, f] of [[25, Z.rim], [19, Z.sand]]) for (const p of m.paths) { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * s, y * s)); g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = f; g.stroke(); }
  for (const [x, y] of m.pools) ell(g, x * s, y * s, 14, 14, Z.pool[1]); for (const [x, y] of m.rocks) ell(g, x * s, y * s, 9, 8, '#9aa8ab');
  const [ex, ey] = m.paths[0].at(-1); g.translate((ex + .4) * s, (ey + .4) * s); drawHut(g, 70); return c;
}
function showMenu() {
  game = null; $('boss').hidden = true; sel = placing = null; paused = false; $('menu').hidden = false; $('hud').hidden = $('dock').hidden = $('sheet').hidden = true; $('tip').classList.remove('on');
  const run = store.get('run'); $('resume').hidden = !run; if (run) $('resume').textContent = `Weiterspielen: Level ${run.level}, Welle ${run.wave + 1}`; drawLevels();
  $('work').innerHTML = `Werkstatt ${flower} ${wallet.flowers}`;
  resize();
}
function drawLevels() {
  const top = reached();
  $('regions').replaceChildren(...REGIONS.map((z, i) => { const b = document.createElement('button'); b.innerHTML = `${z.name}<small>${z.age}</small>`; b.disabled = i * PER_REGION + 1 > top; b.setAttribute('aria-pressed', i === region); b.onclick = () => { region = i; drawLevels(); }; return b; }));
  $('maps').replaceChildren(...Array.from({ length: PER_REGION }, (_, i) => {
    const L = region * PER_REGION + i + 1, b = document.createElement('button'), n = progress.stars[L] || 0, big = getLevel(L).big; b.disabled = L > top; b.style.background = REGIONS[region].grass; b.className = '' + (L === top && !n ? 'now' : '');
    b.innerHTML = `<b>${L}</b>${n ? stars(n) : `<small>${big ? 'Schatz' : L === top ? 'Los!' : ''}</small>`}`; b.setAttribute('aria-label', `Level ${L}, ${STAGES[L - 1].name}${big ? ', mit Schatzkiste' : ''}${b.disabled ? ', gesperrt' : `, ${n} von 3 Sternen`}`); b.onclick = () => levelSheet(L); b.prepend(icon(46, 50, 58, g => { g.translate(0, .08); drawPerson(g, L, .25); })); return b;
  }));
}
function levelSheet(L) {
  const m = getLevel(L), types = new Set(), n = progress.stars[L] || 0, best = progress.best[L] || 0; for (let w = 1; w <= m.waves; w++) for (const g of waveGroups(L, w)) types.add(g.type);
  const tower = Object.keys(UNLOCK).find(t => UNLOCK[t] === L), run = store.get('run');
  sheet(`<h2>${STAGES[L - 1].name}</h2><p>Level ${L}, ${STAGES[L - 1].when.replace(/^(\d+)$/, "Jahr $1")}. ${REGIONS[m.region].name}, ${m.waves} Wellen${m.paths.length > 1 ? ', Angriff von zwei Seiten' : ''}${''}.${best > m.waves ? ` Endlos-Rekord: Welle ${best}.` : ''}</p><div class="meet"></div><p><b>Endgegner: ${ENEMIES[m.boss].name}${m.big ? ', besonders groß' : ''}.</b> ${ENEMIES[m.boss].tip}</p>
    <div class="gift">${n ? `${stars(n)}<span>${n < 3 ? `${flower} ${STAR_FLOWERS} je neuem Stern` : 'Alle Sterne geholt'}</span>` : `<b>Belohnung</b><span>${flower} ${winFlowers(L)} und ${STAR_FLOWERS} je Stern</span>${m.big ? `<span id="gc"></span><span>Schatzkiste mit ${flower} ${chestFlowers(L)}</span>` : ''}${tower ? `<span id="gt"></span><span>${TOWERS[tower].name}</span>` : ''}`}</div>${run ? '<p style="margin-top:10px">Deine gesicherte Partie wird dabei ersetzt.</p>' : ''}`,
    [['Spielen', () => begin(fresh(L)), 1], [`Werkstatt (${wallet.flowers})`, () => workshop(() => levelSheet(L))], ['Zurück', showMenu]]);
  const c = miniMap(L); c.className = 'mini'; $('card').querySelector('.meet').before(c);
  for (const t of types) { const s = document.createElement('span'); s.append(enemyIcon(t, 40, L), INTRO[t] === L ? 'Neu: ' + ENEMIES[t].name : ''); s.title = ENEMIES[t].name; $('card').querySelector('.meet').append(s); }
  $('gt')?.append(towerIcon(tower)); $('gc')?.append(icon(44, 40, 42, g => drawChest(g)));
}
$('resume').onclick = () => { const r = store.get('run'); if (r) begin(new Game(r.level, r, wallet.perks)); };
$('work').onclick = () => workshop();
$('help').onclick = () => {
  sheet(`<h2>Spielhilfe</h2><p>Zieh Türme aus der Leiste auf die Wiese. Tipp einen Turm an, um ihn auszubauen oder zu verkaufen. Ab Stufe 3 wählst du eine von zwei Spezialisierungen. Wer die nächste Welle früher ruft, bekommt Münzen extra.</p><p>In jedem Level kommt eine neue Menschheitsstufe, am Ende ein Endgegner. Alle fünf Wellen gibt es einen Gipfelfund, du wählst einen von drei. Jede geschaffte Welle bringt Edelweiß für die Werkstatt.</p><h3>Deine Türme</h3><dl id="ht"></dl><h3>Wer da kommt</h3><dl id="he"></dl>`, [['Alles klar', closeSheet, 1]]);
  const add = (el, ic, n, t) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.append(ic); dd.innerHTML = `<b>${n}</b>${t}`; el.append(dt, dd); };
  for (const [k, t] of Object.entries(TOWERS)) add($('ht'), towerIcon(k, 0, 56, 56), t.name, t.info + '. ' + t.lv[2].name + ' oder ' + t.lv[3].name + '.');
  for (const [k, e] of Object.entries(ENEMIES)) add($('he'), enemyIcon(k, 56), e.name, e.tip);
};

// ---------- Spielablauf ----------
function begin(g) {
  game = g; sel = placing = null; fx = []; paused = false; speed = 1; acc = 0; $('menu').hidden = $('sheet').hidden = true; $('hud').hidden = $('dock').hidden = false; $('speed').textContent = '1×';
  buildShop(); showPanel(); resize(); hud(true);
  if (g.offer) treasure(); else if (!g.towers.length) tip(`${STAGES[g.level - 1].name}, ${STAGES[g.level - 1].when.replace(/^(\d+)$/, "Jahr $1")}`, 'Zieh eine Armbrust auf die Wiese. Am besten an eine Kurve, dort trifft sie länger.', towerIcon('armbrust', 0, 52, 52), 0);
}
function saveRun() { if (game && !game.over && !game.active && (game.wave || game.towers.length)) store.set('run', game.toSave()); }
let tipT = 0;
function tip(title, text = '', ic = null, sec = 5) { const t = $('tip'); t.replaceChildren(); if (ic) t.append(ic); const d = document.createElement('div'); d.innerHTML = `<b>${title}</b>${text}`; t.append(d); t.classList.add('on'); clearTimeout(tipT); if (sec) tipT = setTimeout(() => t.classList.remove('on'), sec * 1000); }
function sheet(html, buttons) {
  $('card').innerHTML = html + '<div class="row"></div>'; const r = $('card').lastElementChild;
  for (const [t, f, main] of buttons) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (main) b.className = 'go'; r.append(b); } $('sheet').hidden = false; $('card').scrollTop = 0;
}
const closeSheet = () => { $('sheet').hidden = true; paused = false; };
function pause() {
  if (!game || game.over || !$('sheet').hidden) return; paused = true;
  sheet(`<h2>Pause</h2><p>Level ${game.level}, Welle ${game.wave} ${game.active ? 'läuft. Beim Verlassen beginnt diese Welle später von vorn.' : 'geschafft. Der Spielstand ist gesichert.'}</p>`,
    [['Weiterspielen', closeSheet, 1], ['Neu starten', () => begin(fresh(game.level))], ['Zum Menü', showMenu]]);
}
function finish(won) {
  const k = game.level, first = !progress.stars[k]; progress.best[k] = Math.max(progress.best[k] || 0, game.wave); store.set('run', null); sel = placing = null; showPanel(); $('tip').classList.remove('on');
  const again = ['Nochmal', () => begin(fresh(g.level))], menu = ['Zum Menü', showMenu], g = game, shop = ['Werkstatt', () => workshop(showMenu)];
  payout(); const prize = x => `<p class="win">${flower} <b>+${g.flowers + x}</b> Edelweiß gewonnen${x ? `, davon ${x} als Belohnung für Sieg und Sterne` : ''}. Du hast jetzt ${wallet.flowers}.</p>`;
  if (won) {
    const n = starsFor(g.maxLives - g.lives), reward = first ? winFlowers(k) + chestFlowers(k) : 0, extra = reward + Math.max(0, n - (progress.stars[k] || 0)) * STAR_FLOWERS, tower = first && Object.keys(UNLOCK).find(t => UNLOCK[t] === k); wallet.flowers += extra; store.set('wallet', wallet); progress.stars[k] = Math.max(progress.stars[k] || 0, n); sfx('win'); const nx = g.level + 1; region = getLevel(Math.min(nx, LEVELS)).region;
    const endless = ['Endlos weiter', () => { g.over = null; g.endless = true; saveRun(); closeSheet(); hud(true); }];
    sheet(`<h2>${k === LEVELS && first ? 'In der Gegenwart angekommen!' : `Level ${k} geschafft!`}</h2>${stars(n)}<p>${g.lives} Leben übrig, ${g.kills} Gegner zurückgeschlagen.${n < 3 ? ' Für drei Sterne darfst du höchstens zwei verlieren.' : ''}</p>${prize(extra)}${tower ? `<div class="gift"><span id="newt"></span>Neuer Turm: ${TOWERS[tower].name}. ${TOWERS[tower].info}.</div>` : ''}`, nx <= LEVELS ? [[`Weiter: Level ${nx}`, () => levelSheet(nx), 1], shop, endless, menu] : [[...endless, 1], shop, again, menu]); if (tower) $('newt').append(towerIcon(tower)); if (first && chestFlowers(k)) { const ch = icon(130, 110, 118, g => { g.translate(0, .06); drawChest(g); }); ch.className = 'chest'; $('card').prepend(ch); }
  } else { sfx('lose'); sheet(`<h2>${g.endless ? 'Respekt!' : 'Hütte gestürmt'}</h2><p>${g.endless ? `Du hast es im Endlosmodus bis Welle ${g.wave} geschafft. Rekord: Welle ${progress.best[k]}.` : `In Welle ${g.wave} von ${g.last}. Verbessere deine Türme in der Werkstatt und versuch es nochmal.${k > 3 ? ' Schneekanonen an Kurven halten alle auf.' : ''}`}</p>${prize(0)}`, [[...again, 1], shop, menu]); }
  store.set('progress', progress);
}

function buildShop() {
  $('shop').replaceChildren(...Object.entries(TOWERS).map(([k, t]) => {
    const b = document.createElement('button'); if (!open(k)) { b.disabled = true; b.dataset.t = k; b.append(towerIcon(k)); b.insertAdjacentHTML('beforeend', `<span>${t.name}</span>Level ${UNLOCK[k]}`); b.setAttribute('aria-label', `${t.name}, frei nach Level ${UNLOCK[k]}`); return b; } b.dataset.t = k; b.append(towerIcon(k)); b.insertAdjacentHTML('beforeend', `<span>${t.name}</span><s>${{ armbrust: 'Bolzen', adler: 'Adler', schnee: 'Schnee', spiegel: 'Spiegel' }[k] || t.name}</s><b>${t.cost}</b>`); b.setAttribute('aria-label', `${t.name}, ${t.cost} Münzen. ${t.info}`);
    b.onpointerdown = e => { e.preventDefault(); drag = { type: k, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', id: e.pointerId, was: placing?.type === k }; b.releasePointerCapture?.(e.pointerId); choose(k); };
    b.onclick = e => { if (!e.detail) choose(k); }; return b;
  }));
}
function choose(k) {
  if (!game || game.over || !open(k)) return; sel = null; showPanel();
  if (game.gold < TOWERS[k].cost) { placing = null; const b = $('shop').querySelector(`[data-t=${k}]`); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); tip(`Noch ${TOWERS[k].cost - game.gold} Münzen`, TOWERS[k].name + ' kostet ' + TOWERS[k].cost + '.', null, 1.8); hud(true); return; }
  placing = { type: k, cell: null }; tip(TOWERS[k].name, TOWERS[k].info + '.', null, 3); hud(true);
}
function place() {
  const p = placing; if (!p?.cell) return; const t = game.build(p.type, ...p.cell);
  if (t) { placing = null; saveRun(); if (game.towers.length === 1 && !game.wave) tip('Gut platziert!', 'Bau noch mehr oder starte die erste Welle.', null, 6); } else { p.cell = null; sfx('no'); } hud(true);
}
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return;
  drag.moved = true; if (placing) placing.cell = inside(cellAt(e.clientX, e.clientY - (drag.touch ? 46 : 0)));
});
const inside = ([x, y]) => x >= 0 && y >= 0 && x < W && y < H ? [x, y] : null;
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.moved) { if (e.type === 'pointerup' && placing?.cell) place(); placing = null; hud(true); } else if (d.was) { placing = null; hud(true); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
cv.onpointerdown = e => { unlock(); if (!game || paused) return; if (placing) { placing.cell = inside(cellAt(e.clientX, e.clientY)); return; }
  let best = null, bd = V.s * .75; for (const t of game.towers) { const p = P(t.x, t.y), d = Math.hypot(p[0] - e.clientX, p[1] - e.clientY); if (d < bd) { bd = d; best = t; } } sel = best === sel ? null : best; showPanel(); };
cv.onpointermove = e => { if (placing && !drag && (e.pressure > 0 || e.pointerType === 'mouse')) placing.cell = inside(cellAt(e.clientX, e.clientY)); };
cv.onpointerup = () => { if (placing && !drag && game && !paused) place(); };

const num = n => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
function showPanel() {
  const p = $('panel'), t = sel; p.hidden = !t; $('shop').hidden = !!t; if (!t || !game) return;
  const def = TOWERS[t.type], st = game.stats(t), info = document.createElement('div');
  info.innerHTML = `<h3>${st.name || def.name}</h3>${def.beam ? `Schaden ${num(st.dmg)} bis ${num(st.dmg * st.heat)}/s` : `Schaden ${num(st.dmg)}<br>Tempo ${num(st.rate)}/s`}<br>Reichweite ${num(st.range)}<span class="lore">${st.slow ? `, bremst ${Math.round(st.slow * 100)} %` : ''}</span>`;
  const btn = (html, cls, f, cost) => { const b = document.createElement('button'); b.innerHTML = html; b.className = cls; b.onclick = f; if (cost) b.dataset.cost = cost; return b; };
  const ups = game.upgradeOptions(t).map(l => { const u = def.lv[l]; return btn(`<b>${u.name || 'Verbessern'}</b><span class="lore">${u.info || 'Mehr Schaden und Reichweite'}<br></span>${u.cost} Münzen`, 'up', () => { if (game.upgrade(t, l)) { saveRun(); showPanel(); hud(true); } }, u.cost); });
  const modes = Object.keys(MODES);
  p.replaceChildren(info, ...ups, btn(`<b>${MODES[t.mode]}</b>Ziel wechseln`, 'small', () => { t.mode = modes[(modes.indexOf(t.mode) + 1) % 4]; saveRun(); showPanel(); }), btn(`<b>+${game.refund(t)}</b>${t.fresh ? 'Rückgängig' : 'Verkaufen'}`, 'small', () => { game.sell(t); sel = null; showPanel(); saveRun(); hud(true); }));
  afford();
}
const afford = () => { for (const b of $('panel').querySelectorAll('[data-cost]')) b.disabled = game.gold < +b.dataset.cost; };

let last = {};
function hud(force) {
  if (!game) return; const g = game, set = (k, v, f) => { if (force || last[k] !== v) { last[k] = v; f(v); } };
  set('gold', g.gold, v => { $('gold').textContent = v; for (const b of $('shop').children) { b.classList.toggle('poor', v < TOWERS[b.dataset.t].cost); b.classList.toggle('on', placing?.type === b.dataset.t); } afford(); });
  set('lives', g.lives, v => $('lives').textContent = v); set('wave', g.wave + '|' + g.endless, () => $('wave').textContent = g.endless ? g.wave : `${g.wave}/${g.last}`);
  set('start', [g.canStart(), g.active, g.wave].join(), () => {
    const b = $('start'), can = g.canStart(); b.disabled = !can; b.firstElementChild.textContent = !can ? (g.wave >= g.last && !g.endless ? 'Letzte Welle!' : `Welle ${g.wave} läuft`) : g.active ? `Früher rufen +${g.earlyBonus()}` : `Welle ${g.wave + 1} starten`;
    $('next').replaceChildren(...(can ? waveGroups(g.level, g.wave + 1).map(w => { const s = document.createElement('span'); s.append(enemyIcon(w.type, 30), w.count); s.title = ENEMIES[w.type].plural; return s; }) : []));
  });
  const bo = g.enemies.find(e => e.def.boss); set('boss', bo ? Math.ceil(bo.hp / bo.max * 200) + bo.type : '', () => { $('boss').hidden = !bo; if (bo) { $('boss').firstElementChild.textContent = bo.def.name; $('boss').querySelector('u').style.width = Math.max(0, bo.hp / bo.max * 100) + '%'; } });
  set('lawine', Math.ceil(g.lawine * 4) + '|' + !g.enemies.length, () => { $('lawine').disabled = g.lawine > 0 || !g.enemies.length; $('lawine').lastElementChild.style.height = g.lawine / g.lawineCd() * 100 + '%'; });
}
const start = () => { if (game && !paused && game.startWave()) { if (sel) showPanel(); hud(true); } };
$('start').onclick = start; $('lawine').onclick = () => { if (!paused) game?.useLawine(); }; $('pause').onclick = pause;
$('speed').onclick = () => { speed = speed % 3 + 1; $('speed').textContent = speed + '×'; };
const showSound = () => { $('sound').classList.toggle('mute', muted); $('sound').setAttribute('aria-pressed', !muted); setMuted(muted); };
$('sound').onclick = () => { muted = !muted; store.set('muted', muted); showSound(); };
addEventListener('pointerdown', unlock); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('gesturestart', e => e.preventDefault()); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', resize);
addEventListener('keydown', e => { if (e.repeat || !game || !$('sheet').hidden) return; if (e.key === 'Escape') { if (placing || sel) { placing = sel = null; showPanel(); hud(true); } else pause(); } else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); start(); } else if (e.key >= '1' && e.key <= '5') choose(Object.keys(TOWERS)[e.key - 1]); });

// ---------- Ereignisse der Engine in Bild und Ton übersetzen ----------
const puff = (x, y, n, col, v = 1.6, r = .08) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); fx.push({ k: 'dot', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, col, r: r * (.6 + Math.random() * .7), t: 0, l: .35 + Math.random() * .25 }); } };
const TINT = { flieger: '#46546b', heiler: '#8fe08a', karren: '#a86a3a', segler: '#d9b27a', keiler: '#735443', mammut: '#8f5c36', hexe: '#6a4a9a', krampus: '#57423a' };
function handle(ev) {
  const { type: k, x, y } = ev;
  if (k === 'shot') sfx(ev.kind); else if (k === 'boom') { fx.push({ k: 'ring', x, y, r: ev.r, col: '#fff1c4', fill: 'rgba(255,170,60,', t: 0, l: .3 }); puff(x, y, 6, '#ffcf6b', 2.4); puff(x, y, 4, '#6b5a4a', 1.4, .12); sfx('boom'); }
  else if (k === 'snow') fx.push({ k: 'snow', x, y, r: ev.r, t: 0, l: .5 });
  else if (k === 'kill') { puff(x, y, ENEMIES[ev.kind].boss ? 30 : 7, TINT[ev.kind] || STAGES[game.level - 1].top, 2); fx.push({ k: 'txt', x, y, s: '+' + ev.gold, t: 0, l: .8 }); if (ENEMIES[ev.kind].boss) shake = .4; sfx('kill'); }
  else if (k === 'ink') { fx.push({ k: 'ring', x, y, r: ev.r, col: '#3a2450', fill: 'rgba(40,20,60,', t: 0, l: .7 }); puff(x, y, 18, '#2b1840', 4, .14); sfx('ink'); } else if (k === 'dash') { puff(x, y, 12, '#fff6e0', 2); sfx('dash'); } else if (k === 'guard') { puff(x, y, 6, '#ffe9a8', 1.6); sfx('guard'); } else if (k === 'call') { puff(x, y, 12, '#f47fb3', 2); sfx('call'); }
  else if (k === 'leak') { shake = .35; sfx('leak'); puff(x, y, 10, '#ef4a35', 2); } else if (k === 'build' || k === 'upgrade') { puff(x, y, 9, k === 'build' ? '#f3d695' : '#ffd35c', 1.8); sfx(k); } else if (k === 'sell') { puff(x, y, 8, '#ffd35c'); sfx('sell'); }
  else if (k === 'lawine') { wash = 1; sfx('lawine'); } else if (k === 'clear') { const pl = payout(); if (game.wave !== game.last || game.endless) tip(`Welle ${game.wave} geschafft`, `+${ev.amount} Münzen, +${pl} ${pl === 1 ? 'Edelweiß' : 'Edelweiß'}`, null, 2); if (sel) showPanel(); saveRun(); }
  else if (k === 'wave') { sfx('wave'); const nu = waveGroups(game.level, ev.n).find(w => !seen.includes(w.type)); if (nu) { seen.push(nu.type); store.set('seen', seen); tip((ENEMIES[nu.type].boss ? 'Endgegner: ' : 'Neu: ') + ENEMIES[nu.type].name, ENEMIES[nu.type].tip, enemyIcon(nu.type), 6); } else $('tip').classList.remove('on'); }
  else if (k === 'offer') { saveRun(); treasure(); }
  else if (k === 'over') finish(ev.won);
}

// ---------- Zeichnen ----------
function range(t, st, ok = true) { const p = P(t.x, t.y); cx.beginPath(); cx.arc(p[0], p[1], st.range * V.s, 0, TAU); cx.fillStyle = ok ? 'rgba(255,255,255,.2)' : 'rgba(232,67,44,.22)'; cx.fill(); cx.lineWidth = 2.5; cx.strokeStyle = ok ? 'rgba(255,255,255,.85)' : '#d8362a'; cx.stroke(); }
function drawGame(dt) {
  const s = V.s, t = clock, g = game, c = cx;
  c.save(); if (shake > 0) { shake -= dt; if (!calm) c.translate((Math.random() - .5) * shake * 16, (Math.random() - .5) * shake * 16); }
  c.drawImage(bg, 0, 0, V.w, V.h);
  if (placing) { c.fillStyle = 'rgba(255,255,255,.26)'; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (g.canBuild(x, y)) { const p = P(x, y); c.beginPath(); c.roundRect(p[0] - s * .45, p[1] - s * .45, s * .9, s * .9, s * .16); c.fill(); } }
  if (sel) range(sel, g.stats(sel));

  // Alles, was steht oder läuft, von hinten nach vorn
  const L = [], add = (x, y, f, off = 0) => L.push({ z: P(x, y)[1] + off, f });
  for (const o of g.towers) add(o.x, o.y, () => { const hot = Math.max(0, ...o.beams.map(b => b.h)); at(c, o.x, o.y, () => { drawTower(c, o.type, o.level, ang(o.x, o.y, o.aim.x, o.aim.y), t, o.recoil, hot); if (o.off > 0) for (const [x, y, r] of [[0, -.1, .24], [-.2, .02, .14], [.2, .05, .16], [.08, -.3, .12]]) ell(c, x, y, r, r * .85, 'rgba(38,20,56,.85)'); }); });
  const [ex, ey] = g.map.paths[0].at(-1), lh = P(ex + (V.flip ? 0 : .55), ey + (V.flip ? .55 : 0));
  L.push({ z: lh[1] + s * .3, f: () => { c.save(); c.translate(lh[0], lh[1] + s * .3); drawHut(c, s * 1.9, t, g.lives < 7); c.restore(); } });
  for (const e of g.enemies) {
    if (e.d < .3) continue;
    add(e.x, e.y, () => { const p = P(e.x, e.y), bob = calm ? 0 : e.def.air ? Math.sin(t * 3 + e.id) * .06 - .28 : -Math.abs(Math.sin(t * 9 + e.id)) * .035, vx = V.flip ? e.dy : e.dx, big = e.def.boss ? g.map.big ? 1.3 : 1.05 : 1;
      c.save(); c.globalAlpha = Math.min(1, Math.max(0, (e.d - .3) / .8)); c.translate(p[0], p[1]); c.scale(s * big, s * big); ell(c, .04, .2, e.def.r * 1.05, e.def.r * .42, 'rgba(70,50,20,.25)'); c.translate(0, bob);
      c.save(); if (vx < 0) c.scale(-1, 1); drawEnemy(c, e.type, e.stun > 0 ? 0 : t * (e.dash > 0 ? 2 : 1) + e.id, e, g.level); c.restore();
      if (e.hit > 0) ell(c, 0, 0, e.def.r, e.def.r * .9, 'rgba(255,255,255,.5)');
      if (e.slowT > 0) { ell(c, 0, .24, e.def.r * 1.1, .1, 'rgba(235,247,255,.9)'); ell(c, 0, -.05, e.def.r, e.def.r * 1.1, e.dotT > 0 ? 'rgba(110,150,235,.4)' : 'rgba(190,228,255,.42)'); for (let i = 0; i < 3; i++) ell(c, (i - 1) * .16, -.3 + (i % 2) * .1, .04, .04, '#fff'); }
      if (e.hp < e.max && !e.def.boss) { const w = e.def.boss ? 1 : .56, y = -(e.def.boss ? .98 : .5); c.fillStyle = '#14304f'; c.beginPath(); c.roundRect(-w / 2 - .03, y - .03, w + .06, .13, .06); c.fill(); const q = Math.max(0, e.hp / e.max); c.fillStyle = q > .5 ? '#8fe05a' : q > .25 ? '#ffc83d' : '#ff5a3c'; c.beginPath(); c.roundRect(-w / 2, y, w * q, .07, .035); c.fill(); }
      c.restore(); });
  }
  L.sort((a, b) => a.z - b.z).forEach(o => o.f());

  for (const o of g.towers) for (const b of o.beams) if (!b.e.dead) {
    const p = P(o.x, o.y), q = P(b.e.x, b.e.y); c.lineCap = 'round'; for (const [lw, f] of [[.1 + b.h * .16, 'rgba(255,190,70,.45)'], [.04 + b.h * .07, '#fff6cf']]) { c.strokeStyle = f; c.lineWidth = lw * s; c.beginPath(); c.moveTo(p[0], p[1] - s * .22); c.lineTo(q[0], q[1] - (b.e.def.air ? s * .28 : 0)); c.stroke(); }
    if (!calm && Math.random() < .2) puff(b.e.x, b.e.y, 1, '#ffcf6b', 1);
  }
  for (const o of g.shots) {
    const p = P(o.x, o.y), a = ang(o.x, o.y, o.tx, o.ty), lift = o.lob ? Math.sin(Math.min(1, Math.max(0, o.p)) * Math.PI) * o.dist * .22 : 0;
    if (o.lob) ell(c, p[0], p[1] + s * .1, s * .1, s * .06, 'rgba(60,50,20,.3)');
    c.save(); c.translate(p[0], p[1] - s * (.1 + lift)); c.scale(s, s);
    if (o.kind === 'armbrust') { c.rotate(a); c.fillStyle = '#7c4826'; c.fillRect(-.3, -.02, .45, .04); c.fillStyle = '#f4f8f8'; c.beginPath(); c.moveTo(.3, 0); c.lineTo(.12, -.07); c.lineTo(.12, .07); c.fill(); }
    else if (o.kind === 'boeller') { const r = o.level === 2 ? .16 : .11; ell(c, 0, 0, r, r, '#26333c'); ell(c, -r * .3, -r * .35, r * .35, r * .3, '#7f929e'); }
    else if (o.kind === 'adler') { c.rotate(a); flyBird(c, t + o.dist); } else { c.rotate(t * 9); ell(c, 0, 0, .13, .13, o.level === 2 ? '#bfe4ff' : o.level === 3 ? '#8fb4ea' : '#fff'); c.strokeStyle = '#a9cbe6'; c.lineWidth = .025; c.beginPath(); c.moveTo(-.12, 0); c.lineTo(.12, 0); c.moveTo(0, -.12); c.lineTo(0, .12); c.stroke(); }
    c.restore();
  }
  for (const f of fx) {
    const q = f.t / f.l, p = P(f.x, f.y);
    if (f.k === 'dot') { c.globalAlpha = 1 - q; ell(c, p[0] + f.vx * f.t * s, p[1] + f.vy * f.t * s, f.r * s, f.r * s, f.col); c.globalAlpha = 1; }
    else if (f.k === 'ring') { const r = f.r * s * (.4 + q * .6); ell(c, p[0], p[1], r, r, f.fill + (1 - q) * .5 + ')'); c.strokeStyle = f.col; c.globalAlpha = 1 - q; c.lineWidth = s * .06; c.stroke(); c.globalAlpha = 1; }
    else if (f.k === 'snow') { c.globalAlpha = (1 - q) * .85; ell(c, p[0], p[1], f.r * s * (.5 + q * .5), f.r * s * (.4 + q * .4), 'rgba(235,247,255,.6)'); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, d = f.r * s * (.3 + q * .75); ell(c, p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d - Math.sin(q * 3) * s * .2, s * .07, s * .07, '#fff'); } c.globalAlpha = 1; }
    else { c.globalAlpha = Math.min(1, 2 - q * 2); c.font = `${Math.max(15, s * .34)}px Lilita, sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#5a3a05'; const y = p[1] - s * (.4 + q * .5); c.strokeText(f.s, p[0], y); c.fillStyle = '#ffd35c'; c.fillText(f.s, p[0], y); c.globalAlpha = 1; }
  }
  if (placing?.cell) { const [x, y] = placing.cell, ok = g.canBuild(x, y); range({ x, y }, g.statsOf(placing.type, 0), ok); c.globalAlpha = ok ? .95 : .5; at(c, x, y, () => drawTower(c, placing.type, 0)); c.globalAlpha = 1; }
  if (wash > 0) { wash -= dt * .9; const k = 1 - wash, a = Math.sin(Math.max(0, wash) * Math.PI); c.globalAlpha = a * .8; c.fillStyle = '#eef6fb'; c.beginPath(); // Lawine läuft von der Hütte ins Tal
    if (V.flip) { const y = V.h * (1 - k * 1.1); c.moveTo(0, V.h); for (let x = 0; x <= V.w; x += 20) c.lineTo(x, y + Math.sin(x * .02 + t * 5) * 14); c.lineTo(V.w, V.h); } else { const x = V.w * (1 - k * 1.1); c.moveTo(V.w, 0); for (let y = 0; y <= V.h; y += 20) c.lineTo(x + Math.sin(y * .02 + t * 5) * 14, y); c.lineTo(V.w, V.h); }
    c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke(); c.globalAlpha = 1; }
  c.restore();
}

function peaks(c, w, base, h, seed, rock, shade, snow) { // Bergkette mit Schattenseite und Schneekappen
  const R = rnd(seed); for (let x = -w * .1; x < w * 1.1;) { const b = h * (1 + R() * .7), H = h * (.65 + R() * .55), p = x + b * .5; c.fillStyle = rock; c.beginPath(); c.moveTo(x - b * .2, base); c.lineTo(p - b * .12, base - H * .72); c.lineTo(p, base - H); c.lineTo(p + b * .2, base - H * .62); c.lineTo(x + b * 1.2, base); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(p, base - H); c.lineTo(p + b * .2, base - H * .62); c.lineTo(x + b * 1.2, base); c.lineTo(p + b * .1, base); c.lineTo(p - b * .03, base - H * .5); c.fill();
    c.fillStyle = snow; c.beginPath(); c.moveTo(p - b * .12, base - H * .72); c.lineTo(p, base - H); c.lineTo(p + b * .2, base - H * .62); c.lineTo(p + b * .09, base - H * .7); c.lineTo(p + b * .03, base - H * .6); c.lineTo(p - b * .04, base - H * .72); c.fill(); x += b * .62; }
}
function drawPoster() { // Titelbild: der Marsch der Menschheit vor den Bergen
  const c = cx, w = V.w, t = calm ? 0 : clock, h = Math.max(V.h * .4, Math.min(V.h, $('pick').getBoundingClientRect().top)), Z = REGIONS[region]; let g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, Z.sky[0]); g.addColorStop(.75, Z.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, V.h);
  c.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y, k] of [[.42, .1, .9], [.66, .22, .6], [.95, .12, .8]]) { const q = ((x + t * .003 * k) % 1.2 - .1) * w, u = h * .07 * k; c.beginPath(); c.roundRect(q - u * 2, y * h, u * 4, u * .7, u); c.roundRect(q - u, y * h - u * .45, u * 2, u, u); c.fill(); }
  peaks(c, w, h * .8, h * .42, 31, '#a9bccd', '#8ea5ba', '#f4f9fc'); peaks(c, w, h * .86, h * .3, 12, '#7f93a4', '#667a8c', '#eef5f9');
  const hill = (f, y0, y1, y2, x0 = 0) => { c.fillStyle = f; c.beginPath(); c.moveTo(w * x0, h + 2); c.bezierCurveTo(w * (x0 + .15), h * y0, w * .68, h * y1, w, h * y2); c.lineTo(w, h + 2); c.fill(); };
  c.fillStyle = Z.far; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .72); c.bezierCurveTo(w * .25, h * .66, w * .4, h * .86, w, h * .74); c.lineTo(w, h); c.fill();
  for (let i = 0; i < 15; i++) { const x = (i * .071 + .01) * w; if (x > w * .7) continue; c.save(); c.translate(x, h * (.735 + (i % 3) * .022)); drawFir(c, h * (.1 + (i * 7 % 5) * .013), Z.fir[0], Z.fir[1], Z.snow); c.restore(); }
  hill(Z.edge, .9, .72, .62, .15); c.save(); c.translate(w * .82, h * .72); drawHut(c, Math.min(h * .5, w * .27), t); c.restore(); for (const [x, y, k] of [[.955, .72, .3], [.665, .76, .22]]) { c.save(); c.translate(w * x, h * y); drawFir(c, h * k, Z.fir[0], Z.fir[1], Z.snow); c.restore(); }
  c.fillStyle = Z.grass; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .84); c.bezierCurveTo(w * .4, h * .8, w * .6, h * .86, w, h * .78); c.lineTo(w, h); c.fill(); c.fillStyle = Z.sand; c.beginPath(); c.moveTo(0, h * .97); c.bezierCurveTo(w * .4, h * .92, w * .6, h * .97, w, h * .9); c.lineTo(w, h * .955); c.bezierCurveTo(w * .6, h * 1.02, w * .4, h * .98, 0, h * 1.02); c.fill();
  const row = [1, 10, 17, 24, 33, 43, 50], u = Math.min(h * .42, w * .15); row.forEach((L, i) => { const x = w * (.07 + i * .142), y = h * (.955 - .02 * Math.sin(i * .9)) - u * .3; c.save(); c.translate(x, y - Math.abs(Math.sin(t * 3 + i)) * 3); c.scale(u, u); ell(c, .03, .33, .22, .035, 'rgba(60,50,30,.28)'); drawPerson(c, L, t * .35 + i); c.restore(); });
}

const STEP = 1 / 60; let acc = 0, prev = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; cx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  if (!game) { clock += dt; return drawPoster(); }
  if (!paused) {
    clock += dt; acc += dt * speed; while (acc >= STEP && !game.offer) { acc -= STEP; game.step(STEP); }
    for (const e of game.events.splice(0)) handle(e); if (!game) return;
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.l); if (sel && !game.towers.includes(sel)) { sel = null; showPanel(); } hud();
  }
  drawGame(paused ? 0 : dt);
}

region = getLevel(reached()).region; showSound(); showMenu(); requestAnimationFrame(frame); document.fonts?.load('20px Lilita').catch(() => {});

// ---------- Offline ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  $('offline').textContent = app ? 'Offline bereit' : 'Offline bereit. In Safari: Teilen, dann „Zum Home-Bildschirm“';
}).catch(() => {});
if (/[?&]test/.test(location.search)) window.__kk = { getLevel, levelSheet, get game() { return game; }, P: (x, y) => P(x, y), begin, Game, finish };

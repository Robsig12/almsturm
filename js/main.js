import { PERKS, PERK_COST, FINDS, TOWERS, ENEMIES, MODES, Game, starsFor } from './engine.js';
import { STAGES } from './people.js';
import * as World from './world.js';
import { store, connect } from './save.js';
import { W, H, LEVELS, PER_REGION, REGIONS, INTRO, BOSSES, UNLOCK, STAR_FLOWERS, getLevel, waveGroups, winFlowers, chestFlowers } from './levels.js';
import { sfx, setMuted, unlock } from './sound.js';

const $ = id => document.getElementById(id), TAU = Math.PI * 2;
const cv = $('view'), cx = cv.getContext('2d'); // Ebene für Lebensbalken und Zahlen, darunter liegt die 3D-Ansicht
try { World.init($('world')); } catch (e) { document.body.innerHTML = '<p style="padding:15vh 8vw;font-size:20px">Almsturm braucht 3D-Grafik (WebGL). Dieser Browser stellt sie gerade nicht bereit. Schließ andere Tabs oder starte den Browser neu.</p>'; throw e; } const testing = /[?&]test/.test(location.search); if (testing && !/look/.test(location.search)) World.setQuality(.4);
const ell = (c, x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let progress = store.get('progress', { stars: {}, best: {} }), seen = store.get('seen', []), muted = store.get('muted', false);
let wallet = store.get('wallet', { flowers: 0, perks: {} });
let game = null, sel = null, placing = null, drag = null, speed = 1, paused = false, fx = [];
let V = { w: 0, h: 0, dpr: 1 }, built = '';

// ---------- Ansicht: im Hochformat wird die Karte gedreht ----------
const P = World.project, cellAt = World.pick;
const PARADE = [1, 10, 17, 24, 33, 43, 50];
function resize() {
  V.w = innerWidth; V.h = innerHeight; V.dpr = Math.min(devicePixelRatio || 1, 2); cv.width = V.w * V.dpr; cv.height = V.h * V.dpr;
  const view = game ? { w: V.w, h: V.h, top: $('hud').getBoundingClientRect().bottom, bottom: $('dock').getBoundingClientRect().top } : { w: V.w, h: V.h, top: 0, bottom: Math.max(V.h * .42, Math.min(V.h, $('pick').getBoundingClientRect().top + 24)) };
  const k = [game ? 'g' + game.level : 'm' + region, V.w, V.h, Math.round(view.bottom), V.dpr].join(); if (k === built && !game) return; built = k;
  if (game) World.setGame(game, view); else World.setMenu(region, view, PARADE);
}

// ---------- Kleine Bilder in der Bedienung ----------
function icon(w, h, scale, f) { const c = document.createElement('canvas'), d = 2; c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); g.translate(w / 2, h / 2); g.scale(scale, scale); f(g); return c; }
const enemyIcon = (t, w = 52, L = game?.level || 1) => World.thumb('enemy', t, L, w, w);
const towerIcon = (t, l = 0, w = 58, h = 54) => World.thumb('tower', t, l, w, h);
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
  const ch = World.thumb('chest', 0, 0, 130, 110); ch.className = 'chest'; $('card').prepend(ch);
  for (const k of game.offer) { const f = FINDS[k], b = document.createElement('button'); b.append(f.tower ? towerIcon(f.tower, 1, 84, 84) : f.gold ? World.thumb('chest', 0, 0, 84, 84) : icon(72, 72, 60, g => FIND_ART[k](g))); b.insertAdjacentHTML('beforeend', `<b>${f.name}</b><span>${f.gold ? `Sofort ${game.chestGold()} Münzen` : f.text}</span>`);
    b.onclick = () => { if (!game.take(k)) return; sfx('upgrade'); saveRun(); closeSheet(); showPanel(); hud(true); tip(f.name, f.gold ? 'Die Münzen gehören dir.' : f.text + '.', null, 2.5); }; $('finds').append(b); }
}
const art = (g, d, w = .09, col = '#ffd35c', fill) => { g.save(); g.scale(1 / 24, 1 / 24); g.translate(-12, -12); g.lineWidth = w * 24; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } g.stroke(p); g.restore(); };
const FIND_ART = {
  karte: g => art(g, 'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16M15 5v16M12 9l3 3M15 9l-3 3', .07, '#a8683a', '#f6dda4'), hufeisen: g => { art(g, 'M6 3C1 14 5 21 12 21s11-7 6-18', .19, '#b9c6d0'); art(g, 'M5 8v.1M5.500 14v.1M12 19v.1M18.500 14v.1M19 8v.1', .06, '#28384a'); },
  kompass: g => { ell(g, 0, 0, .46, .46, '#f2b632'); ell(g, 0, 0, .37, .37, '#fffaf0'); art(g, 'M16 8l-2.500 5.500L8 16l2.500-5.500z', .04, '#b92d25', '#ef4a35'); }, beutel: g => { ell(g, 0, .12, .38, .33, '#a8683a'); ell(g, -.05, .09, .3, .26, '#c98a55'); art(g, 'M8.500 8h7M9 8L7 3.500l3 1.500 2-2 2 2 3-1.500L15 8', .09, '#7c4826', '#c98a55'); ell(g, 0, .13, .12, .12, '#ffd35c'); },
 brotzeit: g => { art(g, 'M12 20C6 15.500 4 13 4 9.500a4 4 0 0 1 8-1.200 4 4 0 0 1 8 1.200c0 3.500-2 6-8 10.500z', .06, '#ffb3a3', '#d8362a'); art(g, 'M12 10v6M9 13h6', .1, '#fff'); },
};

// ---------- Menü ----------
function miniMap(L) {
  const c = document.createElement('canvas'); c.width = 480; c.height = 270; const g = c.getContext('2d'), m = getLevel(L), Z = World.lookOf(m.region), s = 25.5; g.fillStyle = Z.wood; g.fillRect(0, 0, 480, 270);
  g.translate(36, 9); g.fillStyle = Z.g1; g.beginPath(); g.roundRect(-7, -5, 422, 264, 34); g.fill(); g.fillStyle = Z.g2; g.beginPath(); g.roundRect(2, 3, 404, 247, 28); g.fill(); g.translate(s / 2, s / 2);
  for (const [w, f] of [[24, Z.dirt2], [19, Z.dirt]]) for (const p of m.paths) { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * s, y * s)); g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = f; g.stroke(); }
  for (const [x, y] of m.pools) ell(g, x * s, y * s, 14, 14, Z.water); for (const [x, y] of m.rocks) ell(g, x * s, y * s, 9, 8, '#9aa8ab');
  const [ex, ey] = m.paths[0].at(-1); g.translate((ex + .4) * s, (ey + .4) * s); g.drawImage(World.thumb('hut', 0, 0, 96, 96), -48, -74, 96, 96); return c;
}
function showMenu() {
  game = null; $('boss').hidden = true; sel = placing = null; paused = false; $('menu').hidden = false; $('hud').hidden = $('dock').hidden = $('sheet').hidden = true; $('tip').classList.remove('on');
  const run = store.get('run'); $('resume').hidden = !run; if (run) $('resume').textContent = `Weiterspielen: Level ${run.level}, Welle ${run.wave + 1}`; drawLevels();
  $('work').innerHTML = `Werkstatt ${flower} ${wallet.flowers}`;
  resize();
}
function drawLevels() {
  const top = reached();
  $('regions').replaceChildren(...REGIONS.map((z, i) => { const b = document.createElement('button'); b.innerHTML = `${z.name}<small>${z.age}</small>`; b.disabled = i * PER_REGION + 1 > top; b.setAttribute('aria-pressed', i === region); b.onclick = () => { region = i; drawLevels(); resize(); }; return b; }));
  $('maps').replaceChildren(...Array.from({ length: PER_REGION }, (_, i) => {
    const L = region * PER_REGION + i + 1, b = document.createElement('button'), n = progress.stars[L] || 0, big = getLevel(L).big; b.disabled = L > top; { const z = World.lookOf(region); b.style.background = `linear-gradient(160deg, ${z.g2}, ${z.g1})`; } b.className = '' + (L === top && !n ? 'now' : '');
    b.innerHTML = `<b>${L}</b>${n ? stars(n) : `<small>${big ? 'Schatz' : L === top ? 'Los!' : ''}</small>`}`; b.setAttribute('aria-label', `Level ${L}, ${STAGES[L - 1].name}${big ? ', mit Schatzkiste' : ''}${b.disabled ? ', gesperrt' : `, ${n} von 3 Sternen`}`); b.onclick = () => levelSheet(L); b.prepend(World.thumb('person', L, 0, 60, 60)); return b;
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
  $('gt')?.append(towerIcon(tower)); $('gc')?.append(World.thumb('chest', 0, 0, 44, 40));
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
    sheet(`<h2>${k === LEVELS && first ? 'In der Gegenwart angekommen!' : `Level ${k} geschafft!`}</h2>${stars(n)}<p>${g.lives} Leben übrig, ${g.kills} Gegner zurückgeschlagen.${n < 3 ? ' Für drei Sterne darfst du höchstens zwei verlieren.' : ''}</p>${prize(extra)}${tower ? `<div class="gift"><span id="newt"></span>Neuer Turm: ${TOWERS[tower].name}. ${TOWERS[tower].info}.</div>` : ''}`, nx <= LEVELS ? [[`Weiter: Level ${nx}`, () => levelSheet(nx), 1], shop, endless, menu] : [[...endless, 1], shop, again, menu]); if (tower) $('newt').append(towerIcon(tower)); if (first && chestFlowers(k)) { const ch = World.thumb('chest', 0, 0, 130, 110); ch.className = 'chest'; $('card').prepend(ch); }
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
  drag.moved = true; if (placing) placing.cell = inside(cellAt(e.clientX, e.clientY - (drag.touch ? 40 : 0)));
});
const inside = ([x, y]) => x >= 0 && y >= 0 && x < W && y < H ? [x, y] : null;
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.moved) { if (e.type === 'pointerup' && placing?.cell) place(); placing = null; hud(true); } else if (d.was) { placing = null; hud(true); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
cv.onpointerdown = e => { unlock(); if (!game || paused) return; if (placing) { placing.cell = inside(cellAt(e.clientX, e.clientY)); return; }
  let best = null, bd = Math.max(30, Math.hypot(P(1, 0)[0] - P(0, 0)[0], P(1, 0)[1] - P(0, 0)[1]) * .8); for (const t of game.towers) { const p = P(t.x, t.y, .4), d = Math.hypot(p[0] - e.clientX, p[1] - e.clientY); if (d < bd) { bd = d; best = t; } } sel = best === sel ? null : best; showPanel(); };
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
const TINT = { flieger: '#46546b', heiler: '#8fe08a', karren: '#a86a3a', segler: '#d9b27a', keiler: '#735443', mammut: '#8f5c36', hexe: '#6a4a9a', krampus: '#57423a' };
function handle(ev) {
  const { type: k, x, y } = ev; World.event({ ...ev, boss: ENEMIES[ev.kind]?.boss }, TINT[ev.kind] || STAGES[game.level - 1].top);
  if (k === 'shot') sfx(ev.kind); else if (k === 'boom') sfx('boom');
  else if (k === 'snow') ;
  else if (k === 'kill') { fx.push({ x, y, s: '+' + ev.gold, t: 0, l: .9 }); sfx('kill'); }
  else if (k === 'ink') sfx('ink'); else if (k === 'dash' || k === 'guard' || k === 'call') sfx(k);
  else if (k === 'leak') sfx('leak'); else if (k === 'build' || k === 'upgrade' || k === 'sell') sfx(k);
  else if (k === 'lawine') sfx('lawine'); else if (k === 'clear') { const pl = payout(); if (game.wave !== game.last || game.endless) tip(`Welle ${game.wave} geschafft`, `+${ev.amount} Münzen, +${pl} ${pl === 1 ? 'Edelweiß' : 'Edelweiß'}`, null, 2); if (sel) showPanel(); saveRun(); }
  else if (k === 'wave') { sfx('wave'); const nu = waveGroups(game.level, ev.n).find(w => !seen.includes(w.type)); if (nu) { seen.push(nu.type); store.set('seen', seen); tip((ENEMIES[nu.type].boss ? 'Endgegner: ' : 'Neu: ') + ENEMIES[nu.type].name, ENEMIES[nu.type].tip, enemyIcon(nu.type), 6); } else $('tip').classList.remove('on'); }
  else if (k === 'offer') { saveRun(); treasure(); }
  else if (k === 'over') finish(ev.won);
}

// ---------- Lebensbalken und Zahlen über der 3D-Ansicht ----------
function overlay(dt) {
  const c = cx, u = Math.max(26, Math.min(46, Math.abs(P(1, 1)[0] - P(0, 0)[0]) * .62)); c.clearRect(0, 0, V.w, V.h); if (!game) return;
  for (const e of game.enemies) if (e.hp < e.max && !e.def.boss && e.top) { const [x, y] = P(e.x, e.y, e.top + .12), q = Math.max(0, e.hp / e.max), h = 5; c.fillStyle = 'rgba(12,20,34,.72)'; c.beginPath(); c.roundRect(x - u / 2 - 1.5, y - h - 1.5, u + 3, h + 3, 4); c.fill(); c.fillStyle = q > .5 ? '#6be04a' : q > .25 ? '#ffc42e' : '#ff4a3a'; c.beginPath(); c.roundRect(x - u / 2, y - h, Math.max(3, u * q), h, 2.5); c.fill(); }
  c.textAlign = 'center'; c.font = `600 ${u * .5}px Fredoka, sans-serif`; c.lineJoin = 'round';
  for (const f of fx) { const q = f.t / f.l, [x, y] = P(f.x, f.y, .9 + q * .7); c.globalAlpha = Math.min(1, 2 - q * 2); c.lineWidth = 4; c.strokeStyle = 'rgba(70,38,0,.85)'; c.strokeText(f.s, x, y); c.fillStyle = '#ffdb5c'; c.fillText(f.s, x, y); } c.globalAlpha = 1;
}

const STEP = 1 / 60; let acc = 0, prev = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; cx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  if (!game) { cx.clearRect(0, 0, V.w, V.h); return World.frame(dt); }
  if (!paused) {
    acc += dt * speed; while (acc >= STEP && !game.offer) { acc -= STEP; game.step(STEP); }
    for (const e of game.events.splice(0)) handle(e); if (!game) return;
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.l); if (sel && !game.towers.includes(sel)) { sel = null; showPanel(); } hud();
  }
  World.frame(paused ? 0 : dt, { sel, placing }); overlay();
}

region = getLevel(reached()).region; showSound(); showMenu();

// ---------- Spielstand aus dem Artifact-Speicher ----------
connect(() => {
  progress = store.get('progress'); wallet = store.get('wallet'); seen = store.get('seen'); muted = store.get('muted', false); showSound();
  if (!game && $('sheet').hidden) { region = getLevel(reached()).region; showMenu(); }
}, s => { $('menu').classList.toggle('lade', s === 'laden'); if (s !== 'lokal') $('offline').textContent = { laden: 'Spielstand wird geladen …', gesichert: 'Spielstand gesichert', fehler: 'Spielstand kann gerade nicht gesichert werden' }[s]; });
 requestAnimationFrame(frame); document.fonts?.load('600 20px Fredoka').catch(() => {});

// ---------- Offline ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  $('offline').textContent = app ? 'Offline bereit' : 'Offline bereit. In Safari: Teilen, dann „Zum Home-Bildschirm“';
}).catch(() => {});
if (testing) window.__kk = { getLevel, levelSheet, get game() { return game; }, P: (x, y) => P(x, y), begin, Game, finish };

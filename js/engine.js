// Spiellogik ohne Darstellung. Einheiten: Felder und Sekunden.
import { getLevel, blockedCells, waveGroups, flowersFor, W, H } from './levels.js';
export const START_LIVES = 20;

// Je Turm vier Ausbaustufen: Stufe 1, Stufe 2, Spezialisierung A, Spezialisierung B
export const TOWERS = {
  armbrust: { name: 'Armbrust', cost: 70, air: true, pierce: 1, info: 'Durchdringt Schilde, trifft auch Flieger',
    lv: [ { dmg: 20, rate: 1, range: 2.9 },
          { dmg: 38, rate: 1.1, range: 3.1, cost: 65 },
          { name: 'Meisterschütze', info: 'Gewaltiger Einzelschuss', dmg: 165, rate: .65, range: 4, cost: 190 },
          { name: 'Schnellwinde', info: 'Dreifaches Schusstempo', dmg: 38, rate: 3, range: 3.2, cost: 180 } ] },
  boeller: { name: 'Böller', cost: 110, air: false, info: 'Flächenschaden, nur gegen Gegner am Boden',
    lv: [ { dmg: 24, rate: .6, range: 2.6, splash: 1 },
          { dmg: 46, rate: .65, range: 2.8, splash: 1.1, cost: 95 },
          { name: 'Mörser', info: 'Riesige Reichweite und Explosion', dmg: 110, rate: .5, range: 4.6, splash: 1.6, cost: 260 },
          { name: 'Donnerbüchse', info: 'Schnell, betäubt kurz', dmg: 62, rate: 1.1, range: 2.7, splash: 1.1, stun: .35, cost: 240 } ] },
  adler: { name: 'Adlerhorst', cost: 85, air: true, airMul: 2, info: 'Schnell, doppelter Schaden an Fliegern',
    lv: [ { dmg: 7, rate: 3, range: 3.2 },
          { dmg: 13, rate: 3.3, range: 3.4, cost: 80 },
          { name: 'Adlerschar', info: 'Greift drei Ziele an', dmg: 19, rate: 3.4, range: 3.7, multi: 3, cost: 230 },
          { name: 'Diebische Elstern', info: 'Jeder Fang bringt 4 Münzen extra', dmg: 25, rate: 3.6, range: 3.5, loot: 4, cost: 200 } ] },
  schnee: { name: 'Schneekanone', cost: 80, air: true, info: 'Bremst Gegner im Umkreis des Treffers',
    lv: [ { dmg: 5, rate: .8, range: 2.7, splash: 1, slow: .35, dur: 1.6 },
          { dmg: 9, rate: .9, range: 2.9, splash: 1.2, slow: .45, dur: 1.8, cost: 70 },
          { name: 'Blitzeis', info: 'Bremst um zwei Drittel', dmg: 12, rate: 1, range: 3.1, splash: 1.5, slow: .66, dur: 2.2, cost: 180 },
          { name: 'Eiszapfen', info: 'Splitter verletzen über Zeit', dmg: 14, rate: 1, range: 3.1, splash: 1.4, slow: .45, dur: 2, dot: 34, cost: 200 } ] },
  spiegel: { name: 'Brennspiegel', cost: 160, air: true, pierce: 1, beam: true, info: 'Strahl wird auf demselben Ziel immer heißer',
    lv: [ { dmg: 14, heat: 4, range: 2.8 },
          { dmg: 26, heat: 4, range: 3, cost: 140 },
          { name: 'Prisma', info: 'Drei Strahlen gleichzeitig', dmg: 36, heat: 3.5, range: 3.2, multi: 3, cost: 320 },
          { name: 'Weißglut', info: 'Hitzt sich bis zum Neunfachen auf', dmg: 42, heat: 9, range: 3.4, cost: 320 } ] },
};

export const ENEMIES = {
  laeufer: { name: 'Läufer', plural: 'Läufer', hp: 42, speed: .95, gold: 6, r: .28, tip: 'Marschiert einfach drauflos. Jeder Turm hilft.' },
  flitzer: { name: 'Flitzer', plural: 'Flitzer', hp: 25, speed: 1.85, gold: 4, r: .22, tip: 'Sehr schnell. Schneekanonen bremsen sie aus.' },
  schild: { name: 'Schildträger', plural: 'Schildträger', hp: 75, speed: .7, gold: 10, r: .32, armor: 9, tip: 'Gut geschützt. Armbrust und Brennspiegel durchdringen den Schild.' },
  flieger: { name: 'Flieger', plural: 'Flieger', hp: 46, speed: 1.05, gold: 8, r: .28, air: true, tip: 'Kommen durch die Luft. Böller treffen sie nicht, Adler umso besser.' },
  heiler: { name: 'Heiler', plural: 'Heiler', hp: 130, speed: .75, gold: 14, r: .32, heal: .05, tip: 'Heilt alle in seiner Nähe. Zuerst ausschalten.' },
  karren: { name: 'Fuhrwerk', plural: 'Fuhrwerke', hp: 105, speed: .85, gold: 10, r: .34, split: 3, tip: 'Geht kaputt und lässt drei Flitzer frei. Flächenschaden hilft.' },
  segler: { name: 'Gleiter', plural: 'Gleiter', hp: 85, speed: 1.35, gold: 12, r: .36, air: true, armor: 5, tip: 'Fliegt schnell und ist zäh. Armbrust und Brennspiegel wirken voll.' },
  haeuptling: { name: 'Anführer', plural: 'Anführer', hp: 1500, speed: .48, gold: 90, r: .55, armor: 8, boss: true, lives: 8, tip: 'Unter halber Kraft wird er wütend und schneller.' },
  keiler: { name: 'Wilder Keiler', plural: 'Wilde Keiler', hp: 1250, speed: .46, gold: 90, r: .55, boss: true, lives: 8, tip: 'Stürmt alle paar Sekunden los, Schnee bremst ihn.' },
  mammut: { name: 'Mammut', plural: 'Mammuts', hp: 1450, speed: .42, gold: 90, r: .55, armor: 4, boss: true, lives: 8, tip: 'Stellt sein dickes Fell auf und ist dann kaum verwundbar.' },
  hexe: { name: 'Wetterhexe', plural: 'Wetterhexen', hp: 1150, speed: .46, gold: 90, r: .55, air: true, boss: true, lives: 8, tip: 'Fliegt über alles hinweg und ruft ständig neue Flieger.' },
  krampus: { name: 'Krampus', plural: 'Krampusse', hp: 1400, speed: .46, gold: 90, r: .55, boss: true, lives: 8, tip: 'Sein Ruß legt Türme in der Nähe kurz lahm. Verteile sie.' },
};
const GAP = { laeufer: .8, flitzer: .42, schild: 1.05, flieger: .75, heiler: 1.6, karren: 1.2, segler: 1 };
export const hpScale = w => 1 + .13 * (w - 1) + .0165 * (w - 1) ** 2 + (w > 20 ? .035 * (w - 20) ** 2 : 0);
// Werkstatt: dauerhafte Verstärkungen, bezahlt mit Edelweiß
export const PERK_COST = [8, 12, 18, 26, 38, 54, 74, 98, 126, 158];
export const PERKS = {
  kraft: { name: 'Scharfe Spitzen', per: 7, text: n => `Alle Türme: +${n} % Schaden` },
  tempo: { name: 'Geölte Winden', per: 4, text: n => `Alle Türme: +${n} % Tempo` },
  weite: { name: 'Gute Fernrohre', per: 2, text: n => `Alle Türme: +${n} % Reichweite` },
  boerse: { name: 'Pralle Börse', per: 20, text: n => `+${n} Münzen zum Start` },
  mauer: { name: 'Dicke Mauern', per: 1, text: n => `+${n} Leben zum Start` },
  flut: { name: 'Jodelruf', per: 5, text: n => `Lawine lädt ${n} % schneller` },
};
// Gipfelfund: alle fünf Wellen eine von drei Beuten, gilt für die laufende Partie
export const FINDS = {
  haken: { name: 'Stahlbolzen', text: 'Armbrüste: +30 % Schaden', tower: 'armbrust', dmg: .3 },
  pulver: { name: 'Trockenes Pulver', text: 'Böller: +35 % Schaden', tower: 'boeller', dmg: .35 },
  futter: { name: 'Futterkiste', text: 'Adlerhorste: +30 % Tempo', tower: 'adler', rate: .3 },
  neuschnee: { name: 'Neuschnee', text: 'Schneekanonen: größer, bremsen 50 % länger', tower: 'schnee', dur: .5, splash: .25 },
  linse: { name: 'Geschliffene Linse', text: 'Brennspiegel: +30 % Schaden', tower: 'spiegel', dmg: .3 },
  karte: { name: 'Wanderkarte', text: 'Alle Türme: +8 % Reichweite', range: .08 },
  hufeisen: { name: 'Hufeisen', text: 'Alle Türme: +10 % Schaden', dmg: .1 },
  kompass: { name: 'Bergkompass', text: 'Lawine lädt 25 % schneller', lawine: .25 },
  beutel: { name: 'Beutebeutel', text: '+20 % Münzen für jeden Gegner', loot: .2 },
  truhe: { name: 'Münztruhe', text: 'Sofort viele Münzen', gold: true },
  brotzeit: { name: 'Brotzeit', text: 'Sofort 4 Leben zurück', lives: 4 },
};
export const MODES = { first: 'Vorderster', strong: 'Stärkster', weak: 'Schwächster', close: 'Nächster' };
export const LAWINE_CD = 50;

function buildPath(pts) {
  const seg = []; let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay);
    seg.push({ ax, ay, dx: (bx - ax) / l, dy: (by - ay) / l, at: len, l }); len += l;
  }
  return { seg, len, pts };
}
export function pathAt(p, d) {
  let s = p.seg[0];
  for (const x of p.seg) if (d >= x.at) s = x;
  const k = Math.min(d - s.at, s.l);
  return { x: s.ax + s.dx * k, y: s.ay + s.dy * k, dx: s.dx, dy: s.dy };
}
export class Game {
  constructor(level, save = null, perks = {}) {
    this.perks = perks; this.finds = []; this.offer = null; this.flowers = 0; this.paid = 0; this.rand = Math.random;
    this.level = level; this.map = getLevel(level); this.last = this.map.waves; this.born = [];
    this.paths = this.map.paths.map(buildPath); this.blocked = blockedCells(this.map);
    this.gold = this.map.gold + this.perk('boerse'); this.maxLives = this.lives = START_LIVES + this.perk('mauer'); this.wave = 0; this.kills = 0; this.endless = false;
    this.towers = []; this.enemies = []; this.shots = []; this.queue = []; this.events = [];
    this.time = 0; this.active = false; this.over = null; this.lawine = 0; this.id = 1;
    if (save) {
      const { towers, ...rest } = save;
      for (const k of ['maxLives', 'finds', 'offer', 'flowers', 'paid', 'gold', 'lives', 'wave', 'kills', 'endless', 'lawine']) if (k in rest) this[k] = rest[k];
      for (const t of towers) this.towers.push(this.makeTower(t.type, t.x, t.y, t));
    }
  }
  perk(k) { return (this.perks[k] || 0) * PERKS[k].per; }
  toSave() {
    return { level: this.level, gold: this.gold, lives: this.lives, wave: this.wave, kills: this.kills,
      endless: this.endless, lawine: this.lawine, maxLives: this.maxLives, finds: this.finds, offer: this.offer, flowers: this.flowers, paid: this.paid,
      towers: this.towers.map(({ type, x, y, level, mode, spent, fresh }) => ({ type, x, y, level, mode, spent, fresh })) };
  }
  emit(type, data) { this.events.push({ type, ...data }); }
  makeTower(type, x, y, o = {}) {
    return { id: this.id++, type, x, y, level: o.level ?? 0, mode: o.mode ?? 'first', spent: o.spent ?? TOWERS[type].cost,
      fresh: o.fresh ?? false, cd: 0, heat: [], aim: { x: x - 1, y }, recoil: 0, beams: [] };
  }
  stats(t) { return this.statsOf(t.type, t.level); }
  statsOf(type, level) { // Grundwerte plus Werkstatt plus Gipfelfund
    const c = this.cache ??= {}, k = type + level + '|' + this.finds.length; if (c[k]) return c[k];
    const b = TOWERS[type].lv[level], sum = f => this.finds.reduce((s, n) => s + (!FINDS[n].tower || FINDS[n].tower === type ? FINDS[n][f] || 0 : 0), 0), s = { ...b };
    const speed = 1 + this.perk('tempo') / 100 + sum('rate');
    s.dmg = b.dmg * (1 + this.perk('kraft') / 100 + sum('dmg')) * (TOWERS[type].beam ? speed : 1);
    if (b.rate) s.rate = b.rate * speed;
    s.range = b.range * (1 + this.perk('weite') / 100 + sum('range'));
    if (type === 'schnee') { s.dur = b.dur * (1 + sum('dur')); s.splash = b.splash * (1 + sum('splash')); }
    return c[k] = s;
  }
  each(f) { return this.finds.reduce((s, n) => s + (FINDS[n][f] || 0), 0); }
  lawineCd() { return LAWINE_CD * (1 - this.perk('flut') / 100) / (1 + this.each('lawine')); }
  chestGold() { return 90 + this.wave * 14; }
  makeOffer() {
    const all = Object.keys(FINDS).filter(k => k !== 'brotzeit' || this.lives < this.maxLives), have = new Set(this.towers.map(t => t.type)), o = [];
    // Beute für Türme, die es noch nicht gibt, kommt seltener vor
    while (o.length < 3) { const k = all[Math.floor(this.rand() * all.length)], T = FINDS[k].tower; if (!o.includes(k) && (!T || have.has(T) || this.rand() < .25)) o.push(k); }
    this.offer = o; this.emit('offer', {});
  }
  take(k) {
    if (!this.offer?.includes(k)) return false; const f = FINDS[k];
    this.finds.push(k); this.offer = null; if (f.gold) this.gold += this.chestGold(); if (f.lives) this.lives = Math.min(this.maxLives, this.lives + f.lives); return true;
  }
  towerAt(x, y) { return this.towers.find(t => t.x === x && t.y === y); }
  canBuild(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !this.blocked.has(x + ',' + y) && !this.towerAt(x, y); }
  build(type, x, y) {
    if (this.over || !this.canBuild(x, y) || this.gold < TOWERS[type].cost) return null;
    this.gold -= TOWERS[type].cost;
    const t = this.makeTower(type, x, y, { fresh: !this.active }); this.towers.push(t);
    this.emit('build', { x, y }); return t;
  }
  upgradeOptions(t) { return t.level === 0 ? [1] : t.level === 1 ? [2, 3] : []; }
  upgrade(t, level) {
    const c = TOWERS[t.type].lv[level].cost;
    if (this.over || !this.upgradeOptions(t).includes(level) || this.gold < c) return false;
    this.gold -= c; t.spent += c; t.level = level; t.heat = []; this.emit('upgrade', { x: t.x, y: t.y }); return true;
  }
  refund(t) { return t.fresh ? t.spent : Math.floor(t.spent * .7); }
  sell(t) {
    if (this.over) return;
    this.gold += this.refund(t); this.towers.splice(this.towers.indexOf(t), 1); this.emit('sell', { x: t.x, y: t.y });
  }

  canStart() { return !this.over && !this.offer && !this.queue.length && (this.wave < this.last || this.endless); }
  earlyBonus() { return this.active ? 8 + this.wave * 2 : 0; }
  waveBonus() { return 22 + this.wave * 4; }
  startWave() {
    if (!this.canStart()) return false;
    if (this.active) { const b = this.earlyBonus() + this.waveBonus(); this.gold += b; this.flowers += flowersFor(this.level, this.wave); this.emit('bonus', { amount: b }); }
    this.wave++; this.active = true;
    for (const t of this.towers) t.fresh = false;
    let at = this.time + .3, n = 0;
    waveGroups(this.level, this.wave).forEach(({ type, count }, gi) => {
      let a = at + gi * 2.5;
      for (let i = 0; i < count; i++) { this.queue.push({ at: a, type, path: n++ % this.paths.length }); a += GAP[type] || 7; }
    });
    this.queue.sort((a, b) => a.at - b.at); this.emit('wave', { n: this.wave }); return true;
  }
  spawn({ type, path, d: from = 0 }) {
    const d = ENEMIES[type], hp = d.hp * hpScale(this.wave) * this.map.hp * (d.boss ? (.3 + .05 * Math.min(14, Math.max(0, this.last - 6))) * (this.map.big ? 1.35 : 1) : 1);
    this.enemies.push({ id: this.id, type, def: d, path: this.paths[path], lineNo: path, d: from, hp, max: hp, lane: ((this.id++ * 7) % 5 - 2) * .08,
      slow: 0, slowT: 0, dot: 0, dotT: 0, stun: 0, cd: 4, dash: 0, guard: 0, hit: 0, x: -2, y: 0 });
  }
  useLawine() {
    if (this.lawine > 0 || !this.enemies.length || this.over) return false;
    this.lawine = this.lawineCd();
    for (const e of [...this.enemies]) { this.hurt(e, 25 + e.max * .12, 1); e.push = e.def.boss ? 1 : 2.6; }
    this.emit('lawine', {}); return true;
  }
  hurt(e, dmg, pierce = 0, src = null) {
    if (e.dead) return;
    if (e.guard > 0) dmg *= .2;
    const armor = (e.def.armor || 0) * (1 - pierce);
    e.hp -= Math.max(dmg * .25, dmg - armor); e.hit = .1;
    if (e.hp <= 0) {
      e.dead = true; this.kills++;
      const g = Math.round(e.def.gold * (1 + this.each('loot'))) + (src?.loot || 0); this.gold += g; if (e.def.split) for (let i = 0; i < e.def.split; i++) this.born.push({ type: 'flitzer', path: e.lineNo, d: Math.max(0, e.d - i * .3) }); this.emit('kill', { x: e.x, y: e.y, gold: g, kind: e.type });
    }
  }
  bossMove(e, dt) { // Fähigkeiten der Endgegner
    e.dash -= dt; e.guard -= dt; if (e.type === 'haeuptling') { if (e.hp < e.max / 2) e.dash = 1; return; }
    if (e.d < 1 || (e.cd -= dt) > 0) return;
    if (e.type === 'keiler') { e.cd = 6; e.dash = 1.3; this.emit('dash', { x: e.x, y: e.y }); }
    else if (e.type === 'mammut') { e.cd = 8; e.guard = 2.5; this.emit('guard', { x: e.x, y: e.y }); }
    else if (e.type === 'hexe') { e.cd = 5; for (const k of [.5, -.5]) this.born.push({ type: 'flieger', path: e.lineNo, d: Math.max(0, e.d + k) }); this.emit('call', { x: e.x, y: e.y }); }
    else if (e.type === 'krampus') { e.cd = 7; for (const t of this.towers) if (Math.hypot(t.x - e.x, t.y - e.y) < 2.6) t.off = 2.5; this.emit('ink', { x: e.x, y: e.y, r: 2.6 }); }
  }
  splash(x, y, r, f, air = true) { for (const e of this.enemies) if ((air || !e.def.air) && Math.hypot(e.x - x, e.y - y) <= r + e.def.r) f(e); }
  targets(t, st, n) {
    const def = TOWERS[t.type];
    const c = this.enemies.filter(e => !e.dead && e.d > .8 && (def.air || !e.def.air) && Math.hypot(e.x - t.x, e.y - t.y) <= st.range + e.def.r * .5);
    const key = { first: e => e.d - e.path.len, strong: e => e.hp, weak: e => -e.hp, close: e => -Math.hypot(e.x - t.x, e.y - t.y) }[t.mode];
    // Schneekanonen bevorzugen Ziele, die noch nicht gebremst sind
    const cold = e => t.type === 'schnee' && e.slowT > .5 ? 1 : 0;
    return c.sort((a, b) => cold(a) - cold(b) || key(b) - key(a)).slice(0, n);
  }

  step(dt) {
    if (this.over) return;
    this.time += dt; this.lawine = Math.max(0, this.lawine - dt);
    while (this.queue.length && this.queue[0].at <= this.time) this.spawn(this.queue.shift());
    for (const e of this.enemies) {
      e.hit = Math.max(0, e.hit - dt); e.slowT -= dt; e.stun -= dt; if (e.def.boss) this.bossMove(e, dt);
      if (e.dotT > 0) { e.dotT -= dt; this.hurt(e, e.dot * dt, 1, e.dotSrc); e.hit = 0; }
      if (e.push > 0) { const p = Math.min(e.push, dt * 6); e.push -= p; e.d = Math.max(0, e.d - p); }
      else if (e.stun <= 0) e.d += e.def.speed * (e.dash > 0 ? e.type === 'keiler' ? 3.2 : 1.5 : e.guard > 0 ? .3 : 1) * (e.slowT > 0 ? 1 - e.slow * (e.def.boss ? .5 : 1) : 1) * dt;
      const p = pathAt(e.path, e.d); e.x = p.x - p.dy * e.lane; e.y = p.y + p.dx * e.lane; e.dx = p.dx; e.dy = p.dy;
      if (e.def.heal && !e.dead) for (const o of this.enemies) if (!o.dead && !o.def.boss && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 1.6)
        o.hp = Math.min(o.max, o.hp + o.max * e.def.heal * dt);
      if (e.d >= e.path.len && !e.dead) {
        e.dead = true; this.lives = Math.max(0, this.lives - (e.def.lives || 1)); this.emit('leak', { x: e.x, y: e.y });
        if (!this.lives) { this.over = 'lost'; this.emit('over', { won: false }); return; }
      }
    }
    for (const t of this.towers) this.fire(t, dt);
    for (const s of this.shots) {
      if (!s.lob && !s.to.dead) { s.tx = s.to.x; s.ty = s.to.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, l = Math.hypot(dx, dy), m = s.v * dt;
      if (l <= m) { s.done = true; this.land(s); } else { s.x += dx / l * m; s.y += dy / l * m; s.p = 1 - l / s.dist; }
    }
    this.shots = this.shots.filter(s => !s.done); this.enemies = this.enemies.filter(e => !e.dead); for (const b of this.born.splice(0)) this.spawn(b);
    if (this.active && !this.queue.length && !this.enemies.length) {
      this.active = false; const b = this.waveBonus(); this.gold += b; this.flowers += flowersFor(this.level, this.wave); this.emit('clear', { amount: b });
      if (this.wave === this.last && !this.endless) { this.over = 'won'; this.emit('over', { won: true }); }
      else if (this.finds.length < Math.floor(this.wave / 5)) this.makeOffer();
    }
  }
  fire(t, dt) {
    const def = TOWERS[t.type], st = this.stats(t); t.recoil = Math.max(0, t.recoil - dt * 5); if (t.off > 0) { t.off -= dt; t.beams = []; return; }
    if (def.beam) {
      const n = st.multi || 1;
      let keep = t.beams.filter(b => !b.e.dead && Math.hypot(b.e.x - t.x, b.e.y - t.y) <= st.range + b.e.def.r);
      if (keep.length < n) for (const e of this.targets(t, st, n + keep.length)) if (keep.length < n && !keep.some(b => b.e === e)) keep.push({ e, h: 0 });
      t.beams = keep;
      for (const b of keep) { b.h = Math.min(1, b.h + dt / 3); this.hurt(b.e, st.dmg * (1 + (st.heat - 1) * b.h) * dt, 1, st); b.e.hit = 0; t.aim = { x: b.e.x, y: b.e.y }; }
      return;
    }
    t.cd -= dt; if (t.cd > 0) return;
    const T = this.targets(t, st, st.multi || 1); if (!T.length) { t.cd = 0; return; }
    t.cd = 1 / st.rate; t.recoil = 1; t.aim = { x: T[0].x, y: T[0].y };
    for (const e of T) {
      const lob = t.type === 'boeller' || t.type === 'schnee', v = { armbrust: 14, boeller: 6.5, adler: 8, schnee: 8 }[t.type];
      let tx = e.x, ty = e.y;
      if (lob) { // Vorhalten: Flugzeit einrechnen
        const time = Math.hypot(tx - t.x, ty - t.y) / v, sp = e.stun > 0 ? 0 : e.def.speed * (e.slowT > 0 ? 1 - e.slow : 1);
        const p = pathAt(e.path, e.d + sp * time); tx = p.x; ty = p.y;
      }
      this.shots.push({ kind: t.type, level: t.level, st, x: t.x, y: t.y, tx, ty, to: e, v, lob, p: 0, dist: Math.max(.1, Math.hypot(tx - t.x, ty - t.y)) });
    }
    this.emit('shot', { kind: t.type });
  }
  land(s) {
    const st = s.st, def = TOWERS[s.kind];
    if (s.kind === 'boeller') {
      this.splash(s.tx, s.ty, st.splash, e => { this.hurt(e, st.dmg, 0); if (st.stun && !e.def.boss) e.stun = st.stun; }, false);
      this.emit('boom', { x: s.tx, y: s.ty, r: st.splash });
    } else if (s.kind === 'schnee') {
      this.splash(s.tx, s.ty, st.splash, e => {
        this.hurt(e, st.dmg, 0); if (e.slowT <= 0 || st.slow >= e.slow) e.slow = st.slow; e.slowT = Math.max(e.slowT, st.dur);
        if (st.dot) { e.dot = st.dot; e.dotT = st.dur; e.dotSrc = st; }
      });
      this.emit('snow', { x: s.tx, y: s.ty, r: st.splash });
    } else if (!s.to.dead) this.hurt(s.to, st.dmg * (s.to.def.air && def.airMul || 1), def.pierce || 0, st);
  }
}
export const starsFor = lost => lost <= 2 ? 3 : lost <= 10 ? 2 : 1;

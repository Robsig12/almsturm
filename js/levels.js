// 50 Level in fünf Regionen. Karten und Wellen entstehen aus festen Startwerten, sind also immer gleich.
export const W = 16, H = 10, LEVELS = 50, PER_REGION = 10;
export const REGIONS = [
  { name: 'Almwiese', age: 'Steinzeit', pools: 1, rocks: 5, grass: '#9cc65a', edge: '#82ae48', tuft: '#5f8a34', sand: '#ecd3a0', rim: '#c79f63', deep: '#8a7a5c', pool: ['#2f86b0', '#5fb6d8'], sea: ['#4b8a4c', '#2f6a3e'], fir: ['#2f6b46', '#4a8d5a'], sky: ['#7fc3ee', '#e4f3fb'], far: '#5f9a4e' },
  { name: 'Bergsee', age: 'Bronze bis Bajuwaren', pools: 4, rocks: 4, grass: '#7dba78', edge: '#62a062', tuft: '#437c48', sand: '#e2d5b6', rim: '#aa9870', deep: '#74705e', pool: ['#137a8c', '#35b3b8'], sea: ['#2f93a0', '#14606f'], fir: ['#1f5a4a', '#357960'], sky: ['#8fd0e8', '#f3f0dc'], far: '#46865c' },
  { name: 'Felswand', age: 'Mittelalter', pools: 1, rocks: 9, grass: '#b7bc9d', edge: '#9ca184', tuft: '#747c56', sand: '#eee4d2', rim: '#a39a8a', deep: '#6d6a68', pool: ['#3b7fa8', '#6fb4d2'], sea: ['#84909a', '#555f6b'], fir: ['#38594a', '#567a64'], sky: ['#a9c4dc', '#fbe6cf'], far: '#8a9278' },
  { name: 'Winterberg', age: 'Neuzeit', pools: 2, rocks: 6, snow: true, grass: '#eaf3f8', edge: '#cfe0ea', tuft: '#9dbccd', sand: '#cbb9a0', rim: '#a2937f', deep: '#8aa3b5', pool: ['#6fb2d8', '#b5def2'], sea: ['#a9c6d8', '#6f97b4'], fir: ['#2a5a50', '#447a68'], sky: ['#8dbbe0', '#f6eef0'], far: '#d3e2ec' },
  { name: 'Herbstgipfel', age: 'Moderne', pools: 2, rocks: 6, grass: '#dcb454', edge: '#c0963c', tuft: '#94692a', sand: '#efdcb8', rim: '#a87e50', deep: '#7a5c44', pool: ['#2f7fa0', '#62b2cc'], sea: ['#b5672e', '#7a3f22'], fir: ['#c25a1e', '#eb8a30'], sky: ['#8ab8dc', '#ffe3b5'], far: '#b98a3a' },
];
export const rng = seed => { let s = (seed * 48271 + 11) % 2147483647 || 1; for (let i = 0; i < 4; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const int = (R, a, b) => a + Math.floor(R() * (b - a + 1));

function makePaths(L, R) {
  const two = L > 10 && L % 3 === 0, kind = L === 1 ? 0 : R() < .66 ? 0 : 1; let p, second = null;
  if (kind === 0) { // senkrechte Schleifen
    const low = () => int(R, 1, 2), high = () => int(R, 6, 8); let x = int(R, 2, 4), up = R() < .5, y = up ? low() : high(); p = [[-1.5, y], [x, y]];
    for (;;) {
      up = !up; y = up ? low() : high(); p.push([x, y]);
      const nx = x + int(R, 3, L < 15 ? 4 : 5); if (nx > 12) break; x = nx; p.push([x, y]);
    }
    if (y < 2) { y = 2; p.at(-1)[1] = 2; } p.push([14, y]);
    if (two) second = [[-1.5, p[2][1]], ...p.slice(2)];
    else if (L > 5 && R() < .3) p[0] = [p[1][0], p[1][1] < 5 ? -1.5 : 10.5], p[1] = p[2], p.splice(2, 1);
  } else { // waagerechte Schleifen
    const flip = R() < .5, r = [int(R, 1, 2), int(R, 4, 5), 8].map(v => flip ? 9 - v : v), a = int(R, 11, 13), b = int(R, 2, 4);
    if (r[2] < 2) r[2] = 2, r[1] = 5, r[0] = 8;
    p = [[-1.5, r[0]], [a, r[0]], [a, r[1]], [b, r[1]], [b, r[2]], [14, r[2]]];
    if (two) second = [[-1.5, r[2]], [14, r[2]]];
  }
  p = p.filter((q, i) => !i || q[0] !== p[i - 1][0] || q[1] !== p[i - 1][1]);
  return second ? [p, second] : [p];
}
export function blockedCells(map) {
  const m = new Map(), inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  for (const p of map.paths) for (let i = 1; i < p.length; i++) {
    let x = Math.round(p[i - 1][0]), y = Math.round(p[i - 1][1]); const [bx, by] = p[i];
    for (;;) { if (inside(x, y)) m.set(x + ',' + y, 'path'); if (x === bx && y === by) break; x += Math.sign(bx - x); y += Math.sign(by - y); }
  }
  for (const c of map.pools) m.set(c + '', 'pool');
  for (const c of map.rocks) m.set(c + '', 'rock');
  const [ex, ey] = map.paths[0].at(-1);
  for (const c of [[ex, ey], [ex + 1, ey], [ex, ey - 1], [ex + 1, ey - 1]]) if (!m.has(c + '')) m.set(c + '', 'base');
  return m;
}
const memo = {};
export function getLevel(L) {
  if (memo[L]) return memo[L];
  const R = rng(L * 97 + 5), region = Math.min(4, Math.floor((L - 1) / PER_REGION)), z = REGIONS[region];
  const m = { L, region, paths: makePaths(L, R), pools: [], rocks: [], boss: bossOf(L), big: L % 5 === 0, waves: Math.min(20, 6 + Math.floor(L / 3)), gold: 230 + L * 5, hp: levelHp(L) };
  const taken = blockedCells(m), free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !taken.has(x + ',' + y), put = (list, x, y) => { list.push([x, y]); taken.set(x + ',' + y, 1); };
  for (let i = 0, tries = 0; i < z.pools && tries < 80; tries++) { let x = int(R, 0, W - 1), y = int(R, 0, H - 1); if (!free(x, y)) continue; i++; put(m.pools, x, y); for (let k = int(R, 1, 3); k--;) { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][int(R, 0, 3)]; if (free(x + d[0], y + d[1])) { x += d[0]; y += d[1]; put(m.pools, x, y); } } }
  for (let i = 0, tries = 0; i < z.rocks && tries < 80; tries++) { const x = int(R, 0, W - 1), y = int(R, 0, H - 1); if (free(x, y)) { put(m.rocks, x, y); i++; } }
  return memo[L] = m;
}
export const levelHp = L => .95 * 1.046 ** (L - 1) * (1 + .25 * Math.sin(Math.PI * (L - 1) / 49));
export const BOSSES = ['haeuptling', 'keiler', 'mammut', 'hexe', 'krampus'];
export const bossOf = L => BOSSES[(L - 1 + Math.floor((L - 1) / 5)) % 5];

// Ab welchem Level ein Gegner vorkommt und wie viel er vom Wellenbudget kostet
export const INTRO = { laeufer: 1, flitzer: 2, schild: 3, flieger: 4, heiler: 7, karren: 12, segler: 22 };
const PRICE = { laeufer: 1, flitzer: .55, schild: 1.9, flieger: 1.25, heiler: 4.5, karren: 2.6, segler: 2.2 };
export function waveGroups(L, w) {
  const m = getLevel(L), R = rng(L * 1013 + w * 31), neu = Object.keys(INTRO).find(t => INTRO[t] === L), out = [];
  const pool = Object.keys(INTRO).filter(t => INTRO[t] <= L), budget = 7 + 1.9 * w + .06 * w * w, share = w < 3 ? [1] : w < 6 ? [.65, .35] : [.5, .3, .2];
  if (w === 1) return [{ type: 'laeufer', count: 8 }];
  share.forEach((q, i) => {
    const left = pool.filter(t => !out.some(o => o.type === t) && (i || t !== 'heiler')); if (!left.length) return;
    const type = !i && neu && w % 2 === 0 ? neu : left[Math.floor(R() * left.length)];
    out.push({ type, count: Math.min(type === 'heiler' ? 7 : 50, Math.max(1, Math.round(budget * q / PRICE[type]))) });
  });
  if (w === m.waves) out.unshift({ type: m.boss, count: 1 });
  else if (w > m.waves && w % 5 === 0) out.unshift({ type: BOSSES[(w / 5) % 5], count: 1 + Math.floor((w - m.waves) / 10) });
  return out;
}

// Belohnungen
export const UNLOCK = { armbrust: 0, boeller: 0, schnee: 2, adler: 3, spiegel: 5 }; // nach gewonnenem Level
export const flowersFor = (L, w) => 1 + Math.floor(w / 6) + Math.floor(L / 12);
export const winFlowers = L => 8 + Math.round(L * 1.4);
export const chestFlowers = L => L % 5 ? 0 : 20 + Math.round(L * 1.5);
export const STAR_FLOWERS = 5;

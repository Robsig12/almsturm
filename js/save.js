// Spielstand. Liegt immer lokal (für offline) und, wenn das Spiel als Claude-Artifact läuft,
// zusätzlich im privaten Speicher des Artifacts. Der übersteht auch das Schließen des Fensters.
const KEYS = ['progress', 'wallet', 'seen', 'muted', 'run'], EMPTY = { progress: { stars: {}, best: {} }, wallet: { flowers: 0, perks: {} }, seen: [], muted: false, run: null };
const copy = v => JSON.parse(JSON.stringify(v ?? null)), same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null), mem = {};
const read = k => { try { return JSON.parse(localStorage.getItem('almsturm.' + k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem('almsturm.' + k, JSON.stringify(v)); } catch {} };
for (const k of KEYS) mem[k] = read(k) ?? copy(EMPTY[k]);
const state = () => copy(mem);
let base = read('synced') || state(), doc = null, ready = false, dirty = false, writing = false, fails = 0, timer = 0, tell = () => {}; const mine = new Set();

export const store = {
  get: (k, d) => copy(mem[k]) ?? d,
  set(k, v) { v = copy(v); if (same(mem[k], v)) return; mem[k] = v; write(k, v); dirty = true; plan(400); },
};
const plan = ms => { clearTimeout(timer); timer = setTimeout(flush, ms); };

// Fremder Stand plus alles, was hier seit dem letzten Abgleich dazukam
export function merge(base, here, there) {
  const max = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = Math.max(o[k] || 0, b[k]); return o; }, perks = {}; const p = [base, here, there].map(s => s.wallet?.perks || {});
  for (const k of new Set(p.flatMap(Object.keys))) perks[k] = Math.max(p[2][k] || 0, (p[2][k] || 0) + (p[1][k] || 0) - (p[0][k] || 0));
  const n = [base, here, there].map(s => s.wallet?.flowers || 0), pick = k => same(here[k], base[k]) ? there[k] : here[k];
  return { progress: { stars: max(here.progress.stars, there.progress?.stars), best: max(here.progress.best, there.progress?.best) }, wallet: { flowers: Math.max(0, n[2] + n[1] - n[0]), perks }, seen: [...new Set([...(there.seen || []), ...here.seen])], muted: !!pick('muted'), run: pick('run') ?? null };
}
async function flush() {
  if (!ready || writing || !dirty) return; writing = true; dirty = false; const s = state(), rev = Date.now() + '-' + Math.random().toString(36).slice(2, 8); mine.add(rev);
  try { await doc.set({ ...s, rev }); base = s; write('synced', s); fails = 0; tell('gesichert'); } catch (e) { dirty = true; fails++; tell('fehler'); if (!['invalid_argument', 'revoked', 'not_granted', 'quota_exceeded', 'capability_disabled', 'capability_removed'].includes(e?.code)) plan(Math.min(30000, 1500 * 2 ** fails)); }
  writing = false; if (dirty && !fails) plan(400);
}
// apply(): Stand hat sich geändert; status: 'laden' | 'gesichert' | 'fehler' | 'lokal'
export async function connect(apply, status) {
  tell = status; const claude = globalThis.claude; if (!claude?.use) return tell('lokal'); tell('laden');
  const late = setTimeout(() => ready || tell('fehler'), 10000);
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = await user?.id(); if (!db || !id) { clearTimeout(late); return tell('fehler'); }
    doc = db.doc(`data/users/${id}/spielstand`);
    doc.onSnapshot(snap => {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return; clearTimeout(late); const d = snap.exists ? copy(snap.data()) : null; if (d && mine.has(d.rev)) return; const first = !ready; ready = true;
      if (d) { const { rev, ...there } = d, now = merge(base, state(), there); const changed = !same(now, state()); Object.assign(mem, now); for (const k of KEYS) write(k, mem[k]); base = there; write('synced', there); dirty = !same(now, { ...EMPTY, ...there }) && KEYS.some(k => !same(now[k], there[k])); if (changed) apply(); } else if (first) dirty = !same(state(), EMPTY);
      tell('gesichert'); if (dirty) plan(50);
    }, () => { clearTimeout(late); ready = false; tell('fehler'); });
  } catch { clearTimeout(late); tell('fehler'); }
}
globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

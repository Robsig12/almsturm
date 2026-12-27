// Kleine Klänge aus WebAudio, damit keine Tondateien geladen werden müssen.
let ac = null, muted = false, out = null, noise = null; const lastAt = {};
export const setMuted = m => { muted = m; };
export function unlock() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .35; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch {}
}
function tone(f0, f1, len, vol, type = 'triangle', at = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
function hiss(f0, f1, len, vol) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = 'lowpass'; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + len); }
const S = {
  armbrust: [.07, () => tone(620, 180, .09, .16)], boeller: [.1, () => { tone(140, 50, .2, .4, 'sine'); hiss(900, 200, .12, .2); }], adler: [.25, () => tone(1300, 1700, .07, .04, 'sine')], schnee: [.12, () => hiss(2500, 500, .12, .1)],
  boom: [.09, () => hiss(1400, 90, .3, .4)], kill: [.05, () => tone(420, 760, .08, .13, 'square')], leak: [.1, () => tone(300, 80, .4, .5, 'sawtooth')], build: [0, () => { tone(200, 120, .1, .5); tone(500, 700, .1, .2, 'triangle', .07); }],
  upgrade: [0, () => [523, 659, 880].forEach((f, i) => tone(f, f, .14, .25, 'triangle', i * .07))], sell: [0, () => { tone(900, 900, .07, .2); tone(1200, 1200, .12, .2, 'triangle', .07); }], no: [0, () => tone(180, 140, .15, .3, 'square')],
  ink: [0, () => hiss(700, 80, .5, .5)], dash: [0, () => hiss(400, 2600, .35, .35)], guard: [0, () => tone(240, 480, .2, .3, 'sine')], call: [0, () => { tone(880, 1200, .18, .15, 'sine'); tone(1100, 1500, .2, .15, 'sine', .12); }],
  lawine: [0, () => hiss(300, 3000, 1.1, .7)], wave: [0, () => { tone(196, 196, .22, .35, 'sawtooth'); tone(294, 294, .35, .35, 'sawtooth', .2); }],
  win: [0, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .35, .35, 'triangle', i * .13))], lose: [0, () => [392, 330, 262, 196].forEach((f, i) => tone(f, f, .4, .35, 'triangle', i * .18))],
};
export function sfx(n) { if (muted || !ac || ac.state !== 'running' || !S[n]) return; const t = ac.currentTime; if (t - (lastAt[n] ?? -9) < S[n][0]) return; lastAt[n] = t; S[n][1](); }

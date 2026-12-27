// Alle Figuren werden gezeichnet, es gibt keine Bilddateien. 1 Einheit = 1 Feld, Licht von links oben.
import { TAU, ell, poly, line, rr } from './draw.js';
import { drawPerson } from './people.js';
export { ell };
const age = L => Math.min(4, Math.floor((L - 1) / 10));
const lids = (c, x, y, g, s, a = .05) => { for (const k of [-1, 1]) { ell(c, x + k * g, y, s, s, '#fff'); ell(c, x + k * g, y + s * .2, s * .5, s * .5, '#16222b'); line(c, [[x + k * (g + s), y - s * 1.3], [x + k * (g - s * .8), y - s * 1.3 + a]], s * .5, '#16222b'); } };
const wheel = (c, x, y, r, t, f = '#8a5a34') => { ell(c, x, y, r, r, '#3a2415'); ell(c, x, y, r * .72, r * .72, f); for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 6; line(c, [[x - Math.cos(a) * r * .7, y - Math.sin(a) * r * .7], [x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7]], .02, '#3a2415'); } };
const crow = (c, t) => { const w = Math.sin(t * 9) * .15; poly(c, [[-.15, .02], [-.36, -.04], [-.34, .08]], '#1f2836'); poly(c, [[-.1, 0], [.08, 0], [-.04, -.26 - w], [-.2, -.2 - w]], '#1f2836'); ell(c, 0, .03, .19, .1, '#2f3a4c'); ell(c, .17, -.04, .09, .085, '#2f3a4c'); poly(c, [[.24, -.07], [.38, -.01], [.23, .02]], '#f0a12b'); ell(c, .19, -.06, .026, .026, '#fff'); ell(c, .197, -.057, .013, .013, '#16222b'); poly(c, [[-.1, .02], [.08, .02], [-.06, -.18 - w], [-.2, -.12 - w]], '#46546b'); };

const E = {
  laeufer: (c, t, s, L) => drawPerson(c, L, t),
  flitzer(c, t, s, L) { c.save(); c.scale(.82, .82); drawPerson(c, L, t, { run: 1, item: false }); c.restore(); },
  schild(c, t, s, L) { // Der Schild wächst mit der Zeit mit
    drawPerson(c, L, t, { item: false }); c.save(); c.translate(.16, .04); const a = age(L);
    if (a === 0) { ell(c, 0, 0, .19, .25, '#6e4526'); ell(c, -.015, -.01, .16, .22, '#b58350'); for (const [x, y] of [[-.05, -.09], [.06, .02], [-.03, .11]]) ell(c, x, y, .035, .025, '#6e4526'); }
    else if (a === 1 && L < 17) { ell(c, 0, 0, .22, .22, '#8a5a1c'); ell(c, -.01, -.01, .2, .2, '#dba844'); ell(c, 0, 0, .12, .12, '#8a5a1c'); ell(c, 0, 0, .1, .1, '#f0cb74'); ell(c, 0, 0, .035, .035, '#8a5a1c'); }
    else if (a === 1) { rr(c, -.16, -.27, .32, .54, .06, '#7a1f18'); rr(c, -.15, -.26, .27, .52, .05, '#c0392b'); line(c, [[0, -.22], [0, .22]], .025, BRASS); line(c, [[-.11, 0], [.09, 0]], .025, BRASS); ell(c, 0, 0, .05, .05, BRASS); }
    else if (a === 2) { const q = [[-.19, -.24], [.19, -.24], [.18, .04], [0, .29], [-.18, .04]]; poly(c, q, '#f4f8fb'); c.save(); c.beginPath(); q.forEach(p => c.lineTo(...p)); c.clip(); for (let i = -2; i < 3; i++) for (let j = -3; j < 5; j++) if ((i + j) % 2 === 0) poly(c, [[i * .09, j * .08 - .08], [i * .09 + .09, j * .08], [i * .09, j * .08 + .08], [i * .09 - .09, j * .08]], '#3b7cc4'); c.restore(); line(c, [...q, q[0]], .025, '#5b6d79'); }
    else if (a === 3) { rr(c, -.15, -.29, .31, .58, .02, '#5d3a20'); for (let i = 0; i < 3; i++) rr(c, -.135 + i * .095, -.275, .085, .55, .01, '#a87040'); line(c, [[-.12, -.18], [.13, -.18]], .03, '#3a3f48'); line(c, [[-.12, .18], [.13, .18]], .03, '#3a3f48'); ell(c, .1, 0, .022, .022, BRASS); }
    else { poly(c, [[0, -.29], [.27, .2], [-.27, .2]], '#d8362a'); poly(c, [[0, -.19], [.19, .15], [-.19, .15]], '#fff'); line(c, [[0, -.08], [0, .04]], .04, '#16222b'); ell(c, 0, .1, .022, .022, '#16222b'); }
    c.restore();
  },
  flieger(c, t, s, L) { const a = age(L);
    if (a < 3) return crow(c, t);
    if (a === 3) { ell(c, 0, -.12, .27, .28, '#d8362a'); c.save(); c.beginPath(); c.ellipse(0, -.12, .27, .28, 0, 0, TAU); c.clip(); for (const x of [-.27, -.055, .16]) rr(c, x, -.42, .11, .6, 0, '#fff3d6'); c.restore(); ell(c, -.1, -.24, .06, .09, 'rgba(255,255,255,.4)', .4); line(c, [[-.14, .11], [-.07, .24]], .015, '#5d3a20'); line(c, [[.14, .11], [.07, .24]], .015, '#5d3a20'); rr(c, -.09, .22, .18, .13, .03, '#a87040'); ell(c, 0, .2, .05, .05, '#e8b48a'); return; }
    const w = Math.sin(t * 2.5) * .03; c.fillStyle = '#e0457a'; c.beginPath(); c.moveTo(-.4, -.08 + w); c.quadraticCurveTo(0, -.52, .4, -.08 - w); c.quadraticCurveTo(0, -.3, -.4, -.08 + w); c.fill(); for (let i = -3; i < 4; i += 2) line(c, [[i * .11, -.2 - (9 - i * i) * .009], [0, .1]], .01, '#fff'); poly(c, [[-.12, -.33], [.12, -.33], [.1, -.24], [-.1, -.24]], '#ffd35c'); c.save(); c.translate(0, .17); c.scale(.55, .55); drawPerson(c, L, 0, { item: false }); c.restore();
  },
  heiler(c, t, s, L) { const g = .1 + Math.sin(t * 4) * .02; line(c, [[-.17, .3], [-.2, -.38]], .035, '#8a5a34'); ell(c, -.2, -.42, g, g, 'rgba(140,235,130,.45)'); ell(c, -.2, -.42, .05, .05, '#7fd86a'); drawPerson(c, L, t, { item: false, robe: age(L) > 2 ? '#f4f8fa' : '#5b9a6a' }); rr(c, -.025, -.08, .05, .14, .01, age(L) > 2 ? '#d8362a' : '#f4efe4'); rr(c, -.07, -.035, .14, .05, .01, age(L) > 2 ? '#d8362a' : '#f4efe4'); },
  karren(c, t, s, L) { const a = age(L); c.save(); c.translate(0, .02);
    if (a < 4) { if (a === 3) { rr(c, -.3, -.34, .56, .42, .12, '#1f4478'); rr(c, -.3, -.34, .5, .2, .1, '#2f65a8'); rr(c, -.18, -.24, .14, .15, .03, '#dff0ff'); rr(c, .03, -.24, .14, .15, .03, '#dff0ff'); line(c, [[-.3, .02], [.26, .02]], .025, BRASS); } else { c.save(); c.translate(-.08, -.16); c.scale(.62, .62); drawPerson(c, L, 0, { item: false }); c.translate(.32, .05); drawPerson(c, L, 1, { item: false }); c.restore(); rr(c, -.34, -.08, .62, .2, .03, '#7a4a26'); rr(c, -.34, -.08, .62, .08, .03, '#a86a3a'); } line(c, [[.28, .08], [.44, .14]], .035, '#7a4a26'); wheel(c, -.18, .16, .14, t); wheel(c, .15, .16, .14, t); }
    else { rr(c, -.38, -.26, .76, .42, .12, '#2f8fa8'); rr(c, -.38, -.28, .76, .22, .11, '#fbf4e2'); for (const x of [-.31, -.11, .09]) rr(c, x, -.21, .16, .13, .03, '#5b7488'); rr(c, .28, -.21, .08, .13, .03, '#9adcff'); ell(c, .34, .04, .035, .035, '#ffe48a'); rr(c, -.4, .12, .8, .05, .02, '#dfe6ea'); wheel(c, -.21, .18, .1, t, '#dfe6ea'); wheel(c, .2, .18, .1, t, '#dfe6ea'); }
    c.restore(); },
  segler(c, t, s, L) { const w = Math.sin(t * 5) * .04; c.save(); c.translate(-.02, .1); c.rotate(1.25); c.scale(.62, .62); drawPerson(c, L, 0, { item: false }); c.restore(); poly(c, [[.26, -.06], [-.3, -.4 - w], [-.14, -.1]], '#a87040'); poly(c, [[.26, -.06], [-.14, -.1], [-.36, .16 + w]], '#d9b27a'); line(c, [[.26, -.06], [-.3, -.4 - w]], .025, '#5d3a20'); line(c, [[.26, -.06], [-.14, -.1]], .025, '#5d3a20'); line(c, [[.26, -.06], [-.36, .16 + w]], .025, '#5d3a20'); },
  haeuptling(c, t, s, L) { c.save(); c.scale(1.75, 1.75); c.translate(0, -.08); drawPerson(c, L, t * .7, { cape: true }); poly(c, [[-.13, -.4], [-.15, -.52], [-.06, -.45], [.02, -.55], [.1, -.45], [.18, -.52], [.16, -.4]], BRASS); ell(c, .02, -.43, .022, .022, '#d8362a'); c.restore(); },
  keiler(c, t) { c.save(); c.scale(1.65, 1.65); const w = Math.sin(t * 9) * .05; for (const [x, k] of [[-.22, 1], [-.1, -1], [.08, 1], [.18, -1]]) line(c, [[x, .12], [x + w * k, .28]], .07, '#33231b'); line(c, [[-.32, -.05], [-.42, -.12 + w]], .025, '#33231b');
    for (let i = 0; i < 8; i++) poly(c, [[-.28 + i * .06, -.15], [-.3 + i * .06, -.31 + Math.abs(i - 3) * .012], [-.2 + i * .06, -.16]], '#33231b'); ell(c, -.06, .0, .3, .21, '#5a4133'); ell(c, -.08, -.03, .27, .16, '#735443'); ell(c, .22, .02, .17, .16, '#5a4133'); poly(c, [[.12, -.1], [.09, -.27], [.22, -.13]], '#5a4133'); ell(c, .37, .07, .07, .075, '#c98d7c'); ell(c, .39, .05, .014, .02, '#4a2a22'); ell(c, .39, .095, .014, .02, '#4a2a22'); line(c, [[.27, .12], [.33, .08], [.33, -.02]], .035, '#fffaf0'); lids(c, .24, -.03, .05, .032, .035); c.restore(); },
  mammut(c, t, s = {}) { c.save(); c.scale(1.7, 1.7); const w = Math.sin(t * 5) * .03, g = s?.guard > 0; for (const [x, k] of [[-.23, 1], [-.08, -1], [.08, 1], [.2, -1]]) { rr(c, x - .055 + w * k, .06, .11, .24, .03, '#5d3820'); rr(c, x - .055 + w * k, .26, .11, .04, .01, '#d9c39a'); }
    ell(c, -.08, -.05, .31, .25, '#6e4426'); ell(c, -.1, -.09, .28, .2, '#8f5c36'); for (let i = 0; i < 8; i++) poly(c, [[-.36 + i * .075, .08], [-.33 + i * .075, .22], [-.27 + i * .075, .08]], '#6e4426'); ell(c, .19, -.16, .18, .19, '#8f5c36'); ell(c, .16, -.31, .1, .07, '#6e4426'); ell(c, .06, -.12, .07, .1, '#6e4426', .2);
    line(c, [[.33, -.1], [.4, .06 + w], [.37, .2 + w], [.44, .24 + w]], .075, '#8f5c36'); c.strokeStyle = '#fffaf0'; c.lineWidth = .045; c.lineCap = 'round'; c.beginPath(); c.moveTo(.26, -.01); c.quadraticCurveTo(.3, .24, .5, .08); c.stroke(); lids(c, .24, -.16, .055, .032, .03);
    if (g) { c.strokeStyle = 'rgba(255,250,220,.95)'; c.lineWidth = .035; c.beginPath(); c.ellipse(0, -.04, .47, .38, 0, 0, TAU); c.stroke(); ell(c, 0, -.04, .46, .37, 'rgba(255,240,180,.25)'); } c.restore(); },
  hexe(c, t) { c.save(); c.scale(1.65, 1.65); const w = Math.sin(t * 6) * .03; line(c, [[-.3, .16], [.4, .06]], .035, '#8a5a34'); poly(c, [[-.28, .1], [-.5, .06 + w], [-.52, .18], [-.5, .28 - w], [-.27, .2]], '#d9b04a'); line(c, [[-.28, .1], [-.27, .21]], .03, '#8a5a34'); poly(c, [[-.04, -.12], [.12, -.1], [.17, .14], [-.02, .22], [-.24, .2 + w]], '#4a3270'); poly(c, [[-.04, -.12], [-.32, .02 + w], [-.24, .16], [.02, .1]], '#6a4a9a'); line(c, [[.08, -.03], [.22, .08]], .055, '#6a4a9a'); ell(c, .23, .08, .03, .03, '#b9d08a');
    poly(c, [[-.1, -.28], [-.2, -.05], [0, -.12]], '#e8e4da'); ell(c, .06, -.2, .12, .12, '#b9d08a'); poly(c, [[.15, -.22], [.28, -.15], [.15, -.15]], '#9ab46a'); lids(c, .09, -.22, .045, .03, .03); line(c, [[.07, -.12], [.15, -.13]], .015, '#4a2a22'); ell(c, .04, -.29, .21, .035, '#2b2145'); poly(c, [[-.08, -.3], [-.06, -.46], [-.14, -.56], [.05, -.47], [.16, -.3]], '#3a2c5c'); line(c, [[-.07, -.315], [.15, -.315]], .025, '#d8362a'); c.restore(); },
  krampus(c, t) { c.save(); c.scale(1.7, 1.7); const w = Math.sin(t * 7) * .04; for (const k of [-1, 1]) { line(c, [[k * .08, .12], [k * .1 + w * k, .27]], .1, '#2f2320'); rr(c, k * .1 + w * k - .055, .25, .11, .05, .02, '#8a7a6a'); } for (let i = 0; i < 9; i++) { const a = Math.PI * (.05 + i * .115); poly(c, [[Math.cos(a) * .17, Math.sin(a) * .17], [Math.cos(a + .1) * .3, Math.sin(a + .1) * .27], [Math.cos(a + .25) * .17, Math.sin(a + .25) * .17]], '#2f2320'); }
    ell(c, 0, .02, .22, .2, '#3f2f2a'); ell(c, -.03, -.02, .18, .15, '#57423a'); line(c, [[-.18, .1], [.18, .1]], .045, '#8a4f2c'); for (const x of [-.1, .1]) { ell(c, x, .15, .05, .055, BRASS); ell(c, x, .19, .015, .015, '#5d3a20'); } line(c, [[.17, 0], [.3, .02 + w]], .07, '#3f2f2a'); for (const k of [-.05, 0, .05]) line(c, [[.3, .03 + w], [.36 + k, -.24 + w]], .018, '#8a5a34'); line(c, [[-.17, 0], [-.27, .1 - w]], .07, '#3f2f2a');
    for (const k of [-1, 1]) { c.strokeStyle = '#d9c9a4'; c.lineWidth = .06; c.lineCap = 'round'; c.beginPath(); c.moveTo(k * .09, -.3); c.quadraticCurveTo(k * .26, -.38, k * .2, -.56); c.stroke(); } ell(c, 0, -.2, .165, .16, '#2f2320'); ell(c, 0, -.18, .135, .13, '#a8322a'); lids(c, 0, -.21, .06, .036, .04); ell(c, 0, -.15, .035, .03, '#7a1f18'); rr(c, -.08, -.115, .16, .05, .02, '#3a0f0c'); for (const x of [-.06, .035]) poly(c, [[x, -.115], [x + .03, -.115], [x + .015, -.06]], '#fff'); line(c, [[.02, -.08], [.05, -.0]], .035, '#ff6a6a'); c.restore(); },
};
export const drawEnemy = (c, type, t, s, L = 1) => E[type](c, t, s, L);

// ---------- Türme ----------
const WOOD = '#a8683a', WOODD = '#7c4826', IRON = '#3d4c57', IROND = '#26333c', BRASS = '#f2b632';
function base(c, level) {
  ell(c, .06, .2, .44, .26, 'rgba(40,60,20,.28)');
  ell(c, 0, .17, .4, .25, '#8d9a9c'); ell(c, 0, .1, .4, .25, '#dfe5de'); ell(c, .02, .11, .31, .185, level > 1 ? '#ff6a45' : level ? '#2aa3a8' : '#b9c4bf');
}
const turn = (c, a, f) => { c.save(); c.translate(0, -.08); if (Math.cos(a) < 0) { c.scale(-1, 1); a = Math.PI - a; } c.rotate(a); f(); c.restore(); };
const T = {
  armbrust(c, l, a, t, r) {
    rr(c, -.09, -.08, .18, .24, .04, WOODD); rr(c, -.09, -.08, .11, .22, .04, WOOD);
    turn(c, a, () => {
      const b = l > 1 ? .4 : .32; line(c, [[-.02, -b], [.13, -b * .55], [.17, 0], [.13, b * .55], [-.02, b]], l === 2 ? .09 : .065, l > 1 ? IRON : WOODD);
      const pull = -.22 + (1 - r) * 0; line(c, [[-.02, -b], [r > .3 ? .05 : pull, 0], [-.02, b]], .02, '#fff6e0');
      rr(c, -.32, -.065, .55, .13, .04, WOOD); rr(c, -.32, -.065, .55, .05, .03, '#c98a55');
      if (r < .6) { line(c, [[-.18, 0], [.38, 0]], .035, '#eef3f4'); poly(c, [[.5, 0], [.34, -.08], [.38, 0], [.34, .08]], '#eef3f4'); }
      if (l === 3) for (const k of [-1, 1]) { line(c, [[-.15, k * .11], [.32, k * .11]], .025, '#eef3f4'); ell(c, -.2, k * .12, .07, .07, BRASS); }
    });
  },
  boeller(c, l, a, t, r) {
    turn(c, l === 2 ? a - .5 * Math.sign(Math.cos(a) || 1) : a, () => {
      const g = l === 2 ? 1.25 : 1; c.translate(-r * .1, 0); ell(c, -.16, 0, .19 * g, .19 * g, IROND); rr(c, -.16, -.16 * g, .5, .32 * g, .05, IROND); rr(c, -.16, -.16 * g, .5, .17 * g, .05, '#5b6d79');
      rr(c, .28, -.2 * g, .11, .4 * g, .04, l > 1 ? BRASS : IRON); rr(c, -.02, -.17 * g, .06, .34 * g, .02, l ? BRASS : IRON); ell(c, .39, 0, .035, .13 * g, '#0d151a');
      if (l === 3) { rr(c, .28, -.25, .14, .5, .05, BRASS); }
    });
    ell(c, 0, .12, .15, .15, WOODD); ell(c, -.01, .11, .12, .12, WOOD); ell(c, 0, .11, .04, .04, BRASS);
  },
  adler(c, l, a, t) {
    rr(c, -.05, -.2, .1, .36, .02, WOODD); ell(c, 0, -.14, .3, .15, '#6f4a25'); ell(c, 0, -.18, .28, .11, '#c9995a'); ell(c, .01, -.17, .2, .07, '#6f4a25');
    for (let i = 0; i < 8; i++) line(c, [[-.27 + i * .075, -.12], [-.2 + i * .07, -.06 + (i % 3) * .02]], .02, '#e3bd80');
    const g = l === 2 ? [[-.16, -.24, .8], [.16, -.24, .8], [0, -.3, 1]] : [[0, -.27, 1.1]];
    for (const [x, y, s] of g) { c.save(); c.translate(x, y + Math.sin(t * 3 + x * 9) * .01); c.scale(Math.cos(a) < 0 ? -s : s, s); bird(c, l === 3); c.restore(); }
    if (l === 1) line(c, [[.26, -.2], [.26, -.5]], .025, WOODD), poly(c, [[.26, -.5], [.44, -.43], [.26, -.36]], '#ff6a45');
  },
  schnee(c, l, a, t, r) {
    rr(c, -.26, -.12, .52, .26, .06, WOODD); rr(c, -.26, -.12, .52, .1, .05, WOOD);
    const f = l === 2 ? '#8fd0ff' : l === 3 ? '#5f8fd8' : '#dfeefb', h = '#28558a';
    turn(c, a, () => {
      c.translate(-r * .08, -.04); poly(c, [[-.18, -.09], [.26, -.2], [.26, .2], [-.18, .09]], IRON); poly(c, [[-.18, -.09], [.26, -.2], [.26, -.02], [-.18, -.01]], '#6b7e8a');
      ell(c, .27, 0, .13, .2, f); c.strokeStyle = h; c.lineWidth = .02; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(.27 + i * .045, -.17); c.lineTo(.27 + i * .045, .17); c.moveTo(.17, i * .07); c.lineTo(.38, i * .07); c.stroke(); }
      if (l === 3) for (let i = 0; i < 6; i++) { const q = i - 2.5; line(c, [[.36, q * .06], [.46, q * .1]], .025, '#eaf6ff'); }
    });
  },
  spiegel(c, l, a, t, r, hot = 0) {
    poly(c, [[-.18, .16], [.18, .16], [.07, -.12], [-.07, -.12]], WOODD); poly(c, [[-.18, .16], [0, .16], [0, -.12], [-.07, -.12]], WOOD);
    c.save(); c.translate(0, -.22); const x = Math.cos(a) * .05, y = Math.sin(a) * .04;
    ell(c, 0, 0, .29, .29, '#a8701a'); ell(c, -.01, -.01, .27, .27, BRASS);
    if (l === 2) { for (let i = 0; i < 3; i++) { const q = i * TAU / 3 - Math.PI / 2; ell(c, Math.cos(q) * .115, Math.sin(q) * .115, .1, .1, '#bff3ff'); ell(c, Math.cos(q) * .115 - .03, Math.sin(q) * .115 - .03, .04, .04, '#fff'); } }
    else { ell(c, x, y, .21, .21, l === 3 ? '#ffd9a0' : '#8fdcec'); ell(c, x - .05, y - .06, .1, .08, '#f1fdff', -.6); }
    if (hot > .02) ell(c, x, y, .1 + hot * .12, .1 + hot * .12, `rgba(255,${250 - hot * 90 | 0},150,.85)`);
    if (l > 0) for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + t * .2; line(c, [[Math.cos(q) * .3, Math.sin(q) * .3], [Math.cos(q) * .36, Math.sin(q) * .36]], .035, BRASS); }
    c.restore();
  },
};
export function bird(c, thief) {
  poly(c, [[-.16, -.02], [-.34, .04], [-.16, .1]], thief ? '#16222b' : '#4a2f1c'); ell(c, -.02, .03, .19, .105, thief ? '#f4f8fa' : '#7a4f2c', -.1); ell(c, -.07, .01, .15, .075, thief ? '#1f3a5c' : '#5d3a20', .1); ell(c, .13, -.07, .085, .08, thief ? '#16222b' : '#fff');
  poly(c, [[.2, -.1], [.32, -.05], [.27, .01], [.19, -.03]], '#ffb52b'); ell(c, .15, -.085, .018, .018, thief ? '#fff' : '#16222b');
}
export function flyBird(c, t) {
  const w = Math.sin(t * 22) * .16; poly(c, [[-.05, 0], [.06, 0], [.0, -.12 - w], [-.2, -.2 - w]], '#5d3a20'); poly(c, [[-.05, 0], [.06, 0], [-.02, .1 + w], [-.2, .18 + w]], '#8a5f38'); ell(c, .0, 0, .14, .05, '#7a4f2c'); ell(c, .12, 0, .05, .045, '#fff'); poly(c, [[.14, -.03], [.24, 0], [.14, .03]], '#ffa726');
}
export function drawTower(c, type, level, a = 0, t = 0, r = 0, hot = 0) { base(c, level); c.save(); if (level > 1) c.scale(1.08, 1.08); T[type](c, level, a, t, r, hot); c.restore(); }

// Berghütte: Fußpunkt bei 0,0, Breite ungefähr w
export function drawHut(c, w, t = 0, dmg = 0) {
  c.save(); c.scale(w, w); ell(c, .06, .0, .54, .08, 'rgba(20,40,30,.28)');
  rr(c, -.4, -.27, .8, .28, .01, '#e2dccb'); rr(c, -.4, -.27, .56, .28, .01, '#fffaf0'); rr(c, -.4, -.05, .8, .06, .01, '#a9a493');
  poly(c, [[-.4, -.26], [.4, -.26], [.4, -.44], [0, -.7], [-.4, -.44]], '#8a5530'); poly(c, [[-.4, -.26], [.16, -.26], [.16, -.62], [0, -.7], [-.4, -.44]], '#a86a3a'); for (let i = 0; i < 6; i++) line(c, [[-.38, -.3 - i * .055], [.38, -.3 - i * .055]].map(([x, y]) => [Math.sign(x) * Math.min(Math.abs(x), (.7 + y) * 1.5), y]), .007, '#6e4426');
  rr(c, -.09, -.17, .16, .18, .015, '#5d3a20'); rr(c, -.075, -.155, .06, .16, .01, '#7a4a26'); ell(c, .045, -.07, .01, .01, BRASS);
  for (const x of [-.31, .17]) { rr(c, x, -.19, .14, .11, .01, '#5d3a20'); rr(c, x + .015, -.175, .11, .08, 0, '#ffe9a0'); line(c, [[x + .07, -.175], [x + .07, -.095]], .01, '#5d3a20'); rr(c, x - .04, -.19, .035, .11, .005, '#2f7a4a'); rr(c, x + .145, -.19, .035, .11, .005, '#2f7a4a'); }
  for (const x of [-.2, .1]) { rr(c, x, -.45, .1, .11, .01, '#fffaf0'); rr(c, x + .012, -.44, .076, .09, 0, dmg ? '#8a7a60' : '#ffe9a0'); } ell(c, 0, -.56, .035, .035, '#fffaf0'); ell(c, 0, -.56, .02, .02, '#d8362a');
  rr(c, -.44, -.33, .88, .075, .01, '#6e4426'); for (let i = 0; i < 15; i++) { rr(c, -.42 + i * .058, -.325, .03, .06, .005, '#a86a3a'); } for (let i = 0; i < 21; i++) ell(c, -.42 + i * .042, -.335 - (i % 2) * .012, .024, .02, i % 3 ? '#d8362a' : '#4f9a45');
  poly(c, [[0, -.79], [.53, -.44], [.5, -.36], [0, -.69], [-.5, -.36], [-.53, -.44]], '#4f3524'); poly(c, [[0, -.79], [-.53, -.44], [-.51, -.4], [0, -.735]], '#7d5a40'); for (const [x, y] of [[-.38, -.555], [-.2, -.675], [.2, -.675], [.38, -.555]]) ell(c, x, y, .045, .026, '#b3bcc0');
  rr(c, .2, -.86, .09, .2, .01, '#c9c2b0'); rr(c, .185, -.88, .12, .03, .01, '#8f8878'); for (let i = 0; i < 3; i++) { const q = (t * .25 + i / 3) % 1; ell(c, .245 + Math.sin(q * 5) * .03, -.92 - q * .22, .03 + q * .035, .025 + q * .03, `rgba(255,255,255,${.6 * (1 - q)})`); }
  line(c, [[-.47, .01], [-.47, -.62]], .016, '#fffaf0'); const f = Math.sin(t * 3) * .012; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) poly(c, [[-.47 - i * .05, -.61 + j * .045 + f * i], [-.52 - i * .05, -.61 + j * .045 + f * (i + 1)], [-.52 - i * .05, -.565 + j * .045 + f * (i + 1)], [-.47 - i * .05, -.565 + j * .045 + f * i]], (i + j) % 2 ? '#fff' : '#3b8fd8'); c.restore();
}
export function drawFir(c, s = 1, a = '#2f6b46', b = '#4a8d5a', snow = false) { c.save(); c.scale(s, s); ell(c, .07, .3, .28, .08, 'rgba(20,40,30,.28)'); rr(c, -.045, .16, .09, .15, .01, '#5d3a20'); for (const [y, w] of [[.2, .29], [.0, .235], [-.2, .17]]) { poly(c, [[-w, y], [0, y - .32], [w, y]], a); poly(c, [[-w, y], [0, y - .32], [w * .15, y]], b); if (snow) poly(c, [[-w * .45, y - .17], [0, y - .33], [w * .45, y - .17], [.02, y - .2]], '#fff'); } c.restore(); }
export function drawChest(c) {
  ell(c, .06, .36, .55, .1, 'rgba(60,40,10,.25)'); rr(c, -.46, -.02, .92, .38, .05, WOODD); rr(c, -.46, -.02, .62, .38, .05, WOOD);
  c.fillStyle = '#5a3018'; c.beginPath(); c.roundRect(-.46, -.42, .92, .3, [.2, .2, .03, .03]); c.fill(); rr(c, -.4, -.36, .8, .22, .1, '#3a1d0d');
  for (let i = 0; i < 9; i++) ell(c, -.34 + i * .085, -.05 - (i % 3) * .05, .09, .08, i % 2 ? BRASS : '#ffd95e');
  ell(c, -.16, -.13, .07, .07, '#fff'); ell(c, .18, -.14, .06, .06, '#ffe3ea'); poly(c, [[0, -.24], [.08, -.15], [0, -.06], [-.08, -.15]], '#ef4a35');
  for (const x of [-.36, .27]) rr(c, x, -.02, .09, .38, .01, BRASS); rr(c, -.09, .02, .18, .16, .03, BRASS); ell(c, 0, .09, .03, .04, '#3a1d0d');
}
export function drawRock(c, s = 1) { c.save(); c.scale(s, s); ell(c, .06, .2, .42, .16, 'rgba(40,60,20,.28)'); poly(c, [[-.38, .2], [-.3, -.1], [-.08, -.3], [.16, -.24], [.36, .02], [.38, .22], [0, .3]], '#7b8b93'); poly(c, [[-.38, .2], [-.3, -.1], [-.08, -.3], [.02, -.04], [-.1, .27]], '#b3c0c2'); poly(c, [[-.3, -.1], [-.08, -.3], [.02, -.04]], '#d7dfdc'); c.restore(); }

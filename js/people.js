// 50 Stufen vom Neandertaler bis heute. Jede Stufe beschreibt Zeit, Name und Aussehen.
// Felder: Zeit | Name | Haar | Bart | Hut | Oberteil | Hose | Stil | Gegenstand
import { ell, poly, line, rr } from './draw.js';
export const STAGES = `vor 60.000 Jahren|Neandertaler|#6b3d22|1||#9a6a3c||fell|keule
vor 50.000 Jahren|Feuerhüter|#5a3018|1||#7d5230||fell|fackel
vor 45.000 Jahren|Speerjäger|#3f2616|1||#b07c46||fell|speer
vor 40.000 Jahren|Früher Homo sapiens|#2f1c12|0|band|#a3683a||fell|speer
vor 30.000 Jahren|Mammutjäger|#4a2c1a|1|fell|#8a5a34|#6e4526|fell|speer
vor 17.000 Jahren|Höhlenmaler|#2f1c12|0|band|#c98f56|#7d5230|fell|fackel
vor 12.000 Jahren|Rentierjäger|#6b3d22|1|fell|#a98860|#7a5c3c|fell|bogen
vor 9.000 Jahren|Seefischer|#8a5a2c|0||#b8a070|#7a6a48|kittel|speer
5500 v. Chr.|Erste Bauern|#4a2c1a|1||#d8c596|#8d7448|kittel|hacke
3300 v. Chr.|Ötzis Nachbarn|#3a2415|1|fell|#94734c|#6b4a2c|fell|axt
2200 v. Chr.|Bronzegießer|#5a3018|1|band|#b5653a|#6f5433|kittel|axt
1500 v. Chr.|Hügelgräberleute|#8a5a2c|0|band|#7d8a4a|#5b4a30|kittel|schwert
1200 v. Chr.|Urnenfelderkrieger|#3a2415|1|helm|#a8483a|#5b4a30|kittel|speer
800 v. Chr.|Salzbergleute|#5a3018|1|kappe|#8a7a68|#4d4238|kittel|hacke
500 v. Chr.|Kelten|#c9782c|1|helm|#3f7a5a|#a8483a|karo|schwert
200 v. Chr.|Vindeliker|#d59a3c|1||#4a6fa0|#b58a3c|karo|speer
15 v. Chr.|Römische Legionäre|#3a2415|0|roemer|#c0392b||panzer|speer
100 n. Chr.|Römische Händler|#2f1c12|0|lorbeer|#f1ead8|#f1ead8|robe|sack
300 n. Chr.|Limeswächter|#5a3018|0|roemer|#7a2f28|#8a6a48|panzer|speer
550 n. Chr.|Erste Bajuwaren|#d59a3c|1||#2f6fa8|#8a5a34|kittel|axt
800 n. Chr.|Karls Gefolge|#8a5a2c|1|kappe|#8e3b52|#3f4d6b|kittel|schwert
955 n. Chr.|Lechfeldreiter|#5a3018|1|helm|#8b98a3|#5b4a3a|panzer|speer
1158|Münchner Marktleute|#8a5a2c|0|kappe|#d98a2b|#4a6b3f|kittel|sack
1250|Ritter|#3a2415|0|ritter|#2f6fa8|#8b98a3|raute|schwert
1350|Bogenschützen|#8a5a2c|0|gugel|#4f7f45|#7a5230|kittel|bogen
1420|Geharnischte|#3a2415|0|ritter|#a9b6c0|#8b98a3|panzer|schwert
1500|Landsknechte|#c9782c|1|barett|#d9b02f|#b03a48|streifen|hellebarde
1525|Bauernhaufen|#5a3018|1|kappe|#9a7a52|#5f4a34|kittel|gabel
1632|Musketiere|#3a2415|1|schlapp|#3d5f8f|#a8483a|mantel|flinte
1680|Barockherren|#e8dfcf|0|dreispitz|#a03a5a|#e8dfcf|mantel|stock
1705|Oberländer|#5a3018|1|tirol|#f1ead8|#6b4a2c|leder|gabel
1750|Rokokoherren|#f4efe4|0|dreispitz|#7fb0c9|#f1ead8|mantel|stock
1810|Erste Wiesngäste|#8a5a2c|0|tirol|#f1ead8|#7a5230|leder|krug
1835|Eisenbahner|#3a2415|1|muetze|#2f3f5c|#3a3f48|mantel|hammer
1869|Schlossbauer|#5a3018|1|kappe|#b9a98a|#4a5260|leder|hammer
1886|Autopioniere|#3a2415|1|brille|#7a5a3a|#4a3a2c|mantel|koffer
1900|Sommerfrischler|#8a5a2c|0|stroh|#f4efe4|#e2d6bc|streifen|koffer
1905|Bergsteiger|#5a3018|1|tirol|#7d8a5a|#5b4a3a|leder|pickel
1912|Skipioniere|#d59a3c|0|bommel|#b03a48|#3f4d6b|shirt|ski
1925|Goldene Zwanziger|#2f1c12|0|zylinder|#2b2f3a|#2b2f3a|mantel|stock
1955|Wirtschaftswunder|#5a3018|0|schlapp|#8f9aa5|#5f6872|mantel|koffer
1962|Rock 'n' Roller|#1f1612|0|tolle|#22262e|#3d5f8f|shirt|gitarre
1969|Hippies|#8a5a2c|1|band|#e0862c|#7a4f9a|batik|gitarre
1972|Olympioniken|#5a3018|0|band|#4fb0dc|#f4f4f4|shirt|ball
1979|Discotänzer|#2f1c12|0|afro|#f0d04a|#e9e4d8|shirt|radio
1986|Punks|#e0398a|0|iro|#22262e|#b03a48|shirt|radio
1994|Raver|#f0d04a|0|brille|#c4e83a|#5a3f9a|shirt|radio
2006|Fußballfans|#5a3018|0|muetze|#fafafa|#22262e|shirt|ball
2016|Wanderer|#8a5a2c|1|muetze|#e0562c|#4a5260|ruck|stoecke
heute|Selfie-Touristen|#3a2415|0|brille|#2fb5a0|#3d5f8f|ruck|handy`.split('\n').map(z => { const [when, name, hair, beard, hat, top, legs, style, item] = z.split('|'); return { when, name, hair, beard: +beard, hat, top, legs, style, item }; });
const SKIN = '#e8b48a', SKIND = '#c98d62', STEEL = '#c3ced6', WOOD = '#8a5a34', BRASS = '#f2b632';
const dark = 'rgba(20,20,40,.2)';

const ITEM = { // Ursprung ist die Hand
  keule(c) { line(c, [[0, .1], [.07, -.14]], .06, WOOD); ell(c, .1, -.24, .085, .13, '#a8703f', .3); ell(c, .07, -.27, .03, .05, '#c9925a', .3); },
  fackel(c, t) { line(c, [[0, .12], [.04, -.16]], .045, WOOD); const f = Math.sin(t * 17) * .015; ell(c, .05, -.26, .075, .12 + f, '#f0701e'); ell(c, .05, -.23, .04, .07 + f, '#ffd95e'); },
  speer(c) { line(c, [[-.04, .28], [.06, -.4]], .03, WOOD); poly(c, [[.02, -.38], [.075, -.56], [.12, -.37]], STEEL); },
  bogen(c) { c.strokeStyle = WOOD; c.lineWidth = .035; c.beginPath(); c.arc(-.06, 0, .24, -1.2, 1.2); c.stroke(); line(c, [[.027, -.22], [.027, .22]], .01, '#fff'); line(c, [[-.1, 0], [.2, 0]], .02, '#fff6e0'); },
  hacke(c) { line(c, [[-.02, .2], [.05, -.3]], .035, WOOD); line(c, [[.05, -.29], [.2, -.22]], .055, '#6f7d87'); },
  axt(c) { line(c, [[-.01, .14], [.05, -.24]], .04, WOOD); poly(c, [[.04, -.27], [.2, -.32], [.21, -.12], [.05, -.16]], '#c9823c'); },
  schwert(c) { line(c, [[0, 0], [.11, -.38]], .055, STEEL); line(c, [[-.05, -.06], [.09, -.02]], .035, BRASS); },
  sack(c) { ell(c, .04, .06, .12, .14, '#c9a56a'); line(c, [[0, -.05], [.08, -.06]], .03, WOOD); },
  hellebarde(c) { line(c, [[-.03, .28], [.06, -.42]], .03, WOOD); poly(c, [[.04, -.4], [.17, -.42], [.16, -.24], [.05, -.27]], STEEL); poly(c, [[.03, -.4], [.07, -.58], [.09, -.4]], STEEL); },
  gabel(c) { line(c, [[-.03, .26], [.05, -.26]], .03, WOOD); for (const x of [-.06, 0, .06]) line(c, [[.05 + x, -.27], [.065 + x, -.44]], .02, '#6f7d87'); line(c, [[-.01, -.27], [.11, -.27]], .02, '#6f7d87'); },
  flinte(c) { line(c, [[-.12, .1], [.02, 0]], .07, WOOD); line(c, [[0, .01], [.32, -.2]], .035, '#5b6872'); },
  stock(c) { line(c, [[.03, .28], [.03, -.04]], .025, '#4a3018'); ell(c, .03, -.05, .03, .03, BRASS); },
  krug(c) { rr(c, 0, -.12, .15, .18, .03, '#ffc83d'); ell(c, .075, -.13, .09, .045, '#fff'); c.strokeStyle = '#e8eef2'; c.lineWidth = .025; c.beginPath(); c.arc(.16, -.03, .045, -1.4, 1.4); c.stroke(); },
  hammer(c) { line(c, [[0, .1], [.05, -.22]], .035, WOOD); rr(c, -.04, -.31, .19, .1, .02, '#6f7d87'); },
  koffer(c) { rr(c, -.09, .06, .24, .17, .03, '#8a4f2c'); line(c, [[-.03, .06], [0, .02], [.07, .02], [.09, .06]], .02, '#5a3018'); rr(c, -.02, .06, .03, .17, 0, BRASS); },
  pickel(c) { line(c, [[-.01, .26], [.05, -.24]], .03, WOOD); line(c, [[-.08, -.2], [.05, -.27], [.18, -.18]], .035, STEEL); },
  ski(c) { for (const x of [0, .06]) line(c, [[x - .03, .28], [x + .03, -.4], [x + .07, -.46]], .035, x ? '#d9a35c' : '#b57a38'); },
  gitarre(c) { ell(c, -.08, .1, .12, .1, '#c9702c'); ell(c, 0, .03, .08, .07, '#c9702c'); ell(c, -.05, .07, .03, .03, '#3a1d0d'); line(c, [[0, .03], [.2, -.16]], .035, '#5a3018'); },
  ball(c, t) { const y = -Math.abs(Math.sin(t * 6)) * .12; ell(c, .1, .2 + y, .085, .085, '#fff'); ell(c, .1, .2 + y, .03, .03, '#22262e'); ell(c, .15, .16 + y, .02, .02, '#22262e'); ell(c, .05, .24 + y, .02, .02, '#22262e'); },
  radio(c) { rr(c, -.1, .02, .3, .18, .03, '#3a3f48'); ell(c, -.03, .11, .055, .055, '#c3ced6'); ell(c, .13, .11, .055, .055, '#c3ced6'); line(c, [[-.05, .02], [-.02, -.04], [.12, -.04], [.15, .02]], .02, '#c3ced6'); },
  stoecke(c) { line(c, [[-.02, -.04], [.12, .28]], .022, '#dfe6ea'); line(c, [[-.32, -.02], [-.22, .28]], .022, '#dfe6ea'); },
  handy(c) { line(c, [[0, 0], [.17, -.26]], .02, '#3a3f48'); rr(c, .13, -.42, .1, .17, .02, '#22262e'); rr(c, .145, -.4, .07, .13, .01, '#9adcff'); },
};
const HAT = { // Ursprung ist die Kopfmitte, Kopfradius etwa .15
  band(c) { line(c, [[-.14, -.05], [0, -.07], [.145, -.05]], .04, '#d8362a'); }, fell(c) { ell(c, -.01, -.1, .17, .1, '#5f4025'); ell(c, -.03, -.13, .1, .05, '#83603a'); }, kappe(c, p) { ell(c, -.01, -.1, .15, .085, '#7a5a3a'); rr(c, -.16, -.09, .31, .045, .02, '#5d4226'); },
  helm(c) { poly(c, [[-.16, -.05], [-.1, -.17], [0, -.27], [.1, -.17], [.16, -.05]], '#d29a3c'); poly(c, [[-.16, -.05], [-.1, -.17], [0, -.27], [-.02, -.05]], '#f0c56a'); }, roemer(c) { ell(c, 0, -.08, .165, .11, '#c9a13c'); c.strokeStyle = '#d8362a'; c.lineWidth = .07; c.beginPath(); c.arc(0, -.05, .19, -2.7, -.5); c.stroke(); rr(c, -.16, -.03, .05, .14, .02, '#a8822c'); },
  lorbeer(c) { for (let i = 0; i < 6; i++) ell(c, -.13 + i * .052, -.08 - Math.sin(i / 5 * 3) * .03, .035, .018, '#5b9a4a', i % 2 ? .6 : -.6); }, ritter(c) { rr(c, -.16, -.17, .32, .3, .09, '#8b98a3'); rr(c, -.16, -.17, .2, .3, .09, '#c3ced6'); rr(c, -.03, -.05, .19, .035, 0, '#1b2430'); for (let i = 0; i < 3; i++) ell(c, .04 + i * .04, .05, .01, .01, '#1b2430'); poly(c, [[-.03, -.16], [-.2, -.32], [.03, -.27]], '#d8362a'); },
  gugel(c) { poly(c, [[-.16, .08], [-.17, -.08], [-.05, -.18], [.1, -.14], [.05, -.05], [-.06, .1]], '#3a6636'); poly(c, [[-.12, -.14], [-.3, -.06], [-.14, -.02]], '#3a6636'); }, barett(c) { ell(c, -.02, -.13, .2, .075, '#b03a48', -.1); poly(c, [[-.05, -.14], [-.3, -.3], [-.16, -.12]], '#fff'); },
  schlapp(c) { ell(c, 0, -.08, .25, .05, '#4a3324'); rr(c, -.12, -.21, .23, .13, .05, '#5f4330'); rr(c, -.12, -.12, .23, .03, 0, '#d8362a'); }, dreispitz(c) { poly(c, [[-.25, -.1], [-.02, -.23], [.23, -.1], [.1, -.05], [-.12, -.05]], '#2b2f3a'); line(c, [[-.23, -.1], [-.1, -.06], [.1, -.06], [.21, -.1]], .018, BRASS); },
  tirol(c) { ell(c, 0, -.08, .21, .045, '#2f5a38'); poly(c, [[-.13, -.08], [-.1, -.23], [.06, -.21], [.13, -.08]], '#3f7348'); line(c, [[-.12, -.1], [.12, -.1]], .025, '#d8c26a'); poly(c, [[-.1, -.12], [-.17, -.36], [-.05, -.34], [-.05, -.12]], '#f4efe4'); }, muetze(c) { ell(c, -.01, -.09, .155, .095, '#2f5f9e'); line(c, [[.05, -.055], [.23, -.04]], .04, '#1f4478'); },
  brille(c) { rr(c, -.02, -.055, .19, .075, .035, '#1b2430'); ell(c, .05, -.03, .02, .012, '#8fd0ff'); line(c, [[-.14, -.03], [0, -.03]], .02, '#1b2430'); }, stroh(c) { ell(c, 0, -.08, .22, .045, '#e3c56e'); rr(c, -.12, -.19, .24, .11, .02, '#f0d88c'); rr(c, -.12, -.12, .24, .035, 0, '#28558a'); },
  bommel(c) { ell(c, 0, -.1, .155, .1, '#28558a'); rr(c, -.16, -.09, .32, .05, .02, '#f4efe4'); ell(c, -.01, -.22, .05, .05, '#f4efe4'); }, zylinder(c) { ell(c, 0, -.09, .2, .035, '#1b1f28'); rr(c, -.11, -.34, .22, .26, .02, '#2b2f3a'); rr(c, -.11, -.14, .22, .035, 0, '#d8362a'); },
  tolle(c, p) { ell(c, .06, -.15, .12, .065, p.hair, -.25); }, afro(c, p) { ell(c, -.03, -.1, .24, .19, p.hair); }, iro(c, p) { for (let i = 0; i < 5; i++) poly(c, [[-.13 + i * .055, -.11], [-.14 + i * .06, -.31 + Math.abs(i - 2) * .02], [-.06 + i * .055, -.12]], p.hair); },
};
export function drawPerson(c, L, t, { run = 0, item = true, cape = false, hat = null, robe = null } = {}) {
  const p = STAGES[L - 1], cave = L < 4, w = Math.sin(t * (run ? 18 : 10)) * (run ? .1 : .065), skin = cave ? '#dba274' : SKIN;
  c.save(); if (run) c.rotate(.18); if (cape) poly(c, [[-.08, -.1], [-.3, .24 + w * .3], [.02, .24]], '#b3261c');
  const bare = !p.legs || robe; for (const k of [1, -1]) { line(c, [[k * .05, .12], [k * .05 + w * k, .29]], .085, bare ? k > 0 ? SKIND : skin : p.legs); line(c, [[k * .05 + w * k, .3], [k * .05 + w * k + .05, .3]], .06, cave ? skin : '#4a3324'); }
  if (p.style === 'ruck') { rr(c, -.24, -.12, .16, .25, .05, '#d8a02b'); rr(c, -.24, .02, .13, .08, .03, '#b57f1c'); }
  line(c, [[-.1, -.05], [-.16, .06 - w * .5]], .065, p.style === 'fell' ? SKIND : p.top);
  const top = robe || p.top, long = robe || ['kittel', 'robe', 'mantel', 'fell', 'karo', 'panzer', 'raute'].includes(p.style);
  poly(c, [[-.1, -.12], [.1, -.12], [.14, long ? .19 : .12], [-.14, long ? .19 : .12]], top); c.save(); c.beginPath(); c.moveTo(-.1, -.13); c.lineTo(.1, -.13); c.lineTo(.14, .19); c.lineTo(-.14, .19); c.clip();
  if (!robe) { const s = p.style;
    if (s === 'fell') { ell(c, .07, -.12, .07, .1, skin); for (const [x, y] of [[-.06, 0], [.05, .06], [-.03, .13], [.09, .15]]) ell(c, x, y, .022, .016, 'rgba(60,30,10,.5)'); }
    if (s === 'streifen') for (let i = -2; i < 4; i++) rr(c, i * .055, -.14, .026, .35, 0, L > 30 ? '#5b8fc0' : '#b03a48');
    if (s === 'karo') { for (let i = -2; i < 4; i++) { rr(c, i * .07, -.14, .02, .35, 0, 'rgba(255,240,180,.5)'); rr(c, -.15, i * .07, .3, .02, 0, 'rgba(255,240,180,.5)'); } }
    if (s === 'panzer') { rr(c, -.15, -.13, .3, .2, 0, '#a9b6c0'); for (let i = 0; i < 4; i++) rr(c, -.15, -.09 + i * .045, .3, .012, 0, '#74838f'); }
    if (s === 'raute') for (let i = -3; i < 4; i++) for (let j = -1; j < 5; j++) if ((i + j) % 2 === 0) poly(c, [[i * .05, j * .07 - .11], [i * .05 + .05, j * .07 - .07], [i * .05, j * .07 - .03], [i * .05 - .05, j * .07 - .07]], '#f4f8fb');
    if (s === 'leder') { rr(c, -.15, .05, .3, .15, 0, p.legs); for (const x of [-.065, .045]) rr(c, x, -.13, .022, .2, 0, p.legs); rr(c, -.06, -.04, .12, .025, 0, p.legs); }
    if (s === 'mantel') { rr(c, .02, -.13, .015, .33, 0, 'rgba(0,0,0,.35)'); for (let i = 0; i < 3; i++) ell(c, .055, -.05 + i * .07, .012, .012, BRASS); }
    if (s === 'batik') for (const [r, f] of [[.13, '#d8362a'], [.09, '#f0d04a'], [.05, '#4fb0dc']]) ell(c, 0, .02, r, r, f);
  } c.fillStyle = dark; c.fillRect(-.15, -.14, .07, .35); c.restore();
  if (long && !['panzer', 'mantel'].includes(p.style)) line(c, [[-.125, .07], [.125, .07]], .025, '#4a3018');
  // Kopf, früh weiter vorn und mit Augenwulst
  c.save(); c.translate(cave ? .07 : .02, cave ? -.21 : -.25); const h = p.hair; if (p.hat !== 'afro' && p.hat !== 'iro') { ell(c, -.035, -.02, .16, .16, h); if (L < 17 || L === 43) rr(c, -.18, -.04, .12, .19, .05, h); }
  if (p.hat === 'afro') HAT.afro(c, p); ell(c, .015, .01, .145, .145, skin); ell(c, .15, .03, .035, .03, SKIND);
  if (p.beard) { c.fillStyle = h; c.beginPath(); c.moveTo(-.12, .03); c.quadraticCurveTo(.0, .07, .14, .06); c.quadraticCurveTo(.13, .22, .02, .22); c.quadraticCurveTo(-.11, .19, -.12, .03); c.fill(); line(c, [[.05, .105], [.11, .1]], .018, '#7b2f20'); } else line(c, [[.05, .085], [.11, .075]], .018, '#7b2f20');
  for (const x of [.03, .1]) { ell(c, x, -.01, .025, .032, '#fff'); ell(c, x + .008, -.005, .013, .017, '#1b2430'); } line(c, [[-.01, -.055], [.14, -.05]], cave ? .045 : .02, cave ? SKIND : h);
  if (!['afro', 'ritter', 'brille'].includes(p.hat)) { ell(c, -.02, -.1, .13, .06, h); } const H = hat || p.hat; if (H && H !== 'afro') HAT[H](c, p); c.restore();
  const hx = .17, hy = .04 + w * .4; line(c, [[.09, -.05], [hx, hy]], .065, p.style === 'fell' && !robe ? skin : top); if (item && p.item) { c.save(); c.translate(hx, hy); ITEM[p.item](c, t); c.restore(); } ell(c, hx, hy, .04, .04, skin); c.restore();
}

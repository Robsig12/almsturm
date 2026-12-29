// Baukasten: setzt Grundkörper zu einem einzigen Netz mit Eckpunktfarben zusammen. So bleibt die Zahl der Zeichenaufrufe klein.
import * as T from '../vendor/three.module.min.js';
export { T };
const cache = new Map(), geo = (k, f) => cache.get(k) || (cache.set(k, f()), cache.get(k));
function roundBox(w, h, d, b) {
  const g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2]; b = Math.min(b, ...H);
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)].map((q, a) => { const s = Math.sign(q), k = Math.abs(q); return s * (k > .4 ? H[a] : k > .2 ? H[a] - b * .4 : H[a] - b); });
    const c = v.map((q, a) => Math.max(-(H[a] - b), Math.min(H[a] - b, q))), e = v.map((q, a) => q - c[a]), l = Math.hypot(...e) || 1;
    p.setXYZ(i, c[0] + e[0] / l * b, c[1] + e[1] / l * b, c[2] + e[2] / l * b); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l);
  }
  return g;
}
const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), N3 = new T.Matrix3(), C = new T.Color(), C2 = new T.Color(), UP = new T.Vector3(0, 1, 0);
export class Kit {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.met = []; this.stack = [new T.Matrix4()]; }
  push(p = [0, 0, 0], r = [0, 0, 0], s = 1) { const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)); this.stack.push(this.stack.at(-1).clone().multiply(m)); return this; }
  pop() { this.stack.pop(); return this; }
  // o: r Drehung, s Skalierung, m Metall 0..1, g Verlauf nach unten, paint(x,y,z) Farbe je Fläche
  add(g0, color, p = [0, 0, 0], o = {}) {
    this.push(p, o.r, o.s ?? 1); const m = this.stack.pop(); const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal; N3.getNormalMatrix(m);
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = Math.max(1e-5, g.boundingBox.max.y - y0), k = o.g ?? .2; C.set(color);
    for (let i = 0; i < P.count; i++) {
      if (o.paint && i % 3 === 0) C.set(o.paint((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3) || color);
      const q = 1 - k + k * 1.25 * (P.getY(i) - y0) / yh; V.fromBufferAttribute(P, i).applyMatrix4(m); this.pos.push(V.x, V.y, V.z); V.fromBufferAttribute(N, i).applyMatrix3(N3).normalize(); this.nor.push(V.x, V.y, V.z); this.col.push(C.r * q, C.g * q, C.b * q); this.met.push(o.m || 0);
    }
    return this;
  }
  sph(r, p, c, o = {}) { const n = o.n || (r < .035 ? 7 : r < .09 ? 10 : 14); return this.add(geo('s' + n + (o.th || ''), () => new T.SphereGeometry(1, n, Math.ceil(n * .7), 0, Math.PI * 2, 0, o.th || Math.PI)), c, p, { ...o, s: (o.s || [1, 1, 1]).map(q => q * r) }); }
  cyl(a, b, h, p, c, o = {}) { const n = o.n || 18; return this.add(geo(['c', a, b, h, n, o.hs || 1].join(), () => new T.CylinderGeometry(a, b, h, n, o.hs || 1)), c, p, o); }
  cone(r, h, p, c, o = {}) { return this.cyl(.0001, r, h, p, c, o); }
  box(w, h, d, p, c, o = {}) { const b = o.b ?? Math.min(w, h, d) * .22; return this.add(geo(['b', w, h, d, b].join(), () => roundBox(w, h, d, b)), c, p, o); }
  cap(r, l, p, c, o = {}) { return this.add(geo(['k', r, l].join(), () => new T.CapsuleGeometry(r, l, 5, 12)), c, p, o); }
  tor(R, r, p, c, o = {}) { return this.add(geo(['t', R, r, o.arc || 0].join(), () => new T.TorusGeometry(R, r, 8, 28, o.arc || Math.PI * 2)), c, p, { g: 0, ...o }); }
  lat(pts, p, c, o = {}) { return this.add(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), o.n || 22), c, p, o); }
  tube(pts, r, c, o = {}) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), 14, r, 8), c, [0, 0, 0], { g: 0, ...o }); }
  rod(a, b, r, c, o = {}) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), e = new T.Euler().setFromQuaternion(Q.setFromUnitVectors(UP, d.normalize())); return this.cyl(o.r2 ?? r, r, l, A.add(B).multiplyScalar(.5).toArray(), c, { n: 9, g: 0, ...o, r: [e.x, e.y, e.z] }); }
  plate(pts, d, p, c, o = {}) { const s = new T.Shape(pts.map(q => new T.Vector2(...q))), g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: d * .25, bevelThickness: d * .25, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return this.add(g, c, p, { g: .1, ...o }); }
  geo() { const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', this.pos, 3], ['normal', this.nor, 3], ['color', this.col, 3], ['metal', this.met, 1]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k)); return g; }
}
export const make = f => { const k = new Kit(); f(k); return k.geo(); };
// Ein Material für alles: Farbe und Metall kommen aus den Eckpunkten
export const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0, envMapIntensity: .8 });
mat.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float metal; varying float vMetal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMetal = metal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vMetal;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .28, vMetal);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMetal * .85;');
};

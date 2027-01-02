/* 🧍 S.F.T Koleji · gerçek insanlar (kolej_insan.js)
   Bedenler ve hareketler: Microsoft Rocketbox (MIT lisansı). Parmak, göz ve yüz kasları ayrı ayrı oynar; dudak sese göre kıpırdar. */
(function () {
'use strict';
const { THREE: T, GLTFLoader, SkeletonUtils } = window.__LIB, PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), ka = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const YOL = 'models/kolej/', MOD = {}, CLP = {}; let HAR = null;
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), q1 = Q(), q2 = Q(), q3 = Q(), m1 = new T.Matrix4();
async function hareketYukle() {
  return HAR || (HAR = { J: Object.assign(...await Promise.all(['hareket', 'hareket2'].map(hareketDosya))) });
}
async function hareketDosya(ad) {
  const r = await fetch(YOL + ad + '.gz'); let b = await r.arrayBuffer(); const u = new Uint8Array(b);
  if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), A = new Int16Array(b, 4 + n + (4 - n % 4) % 4); for (const k in J) J[k].A = A; return J;
}
function oku(A, ofs, n, w) { const o = new Float32Array(n * w); for (let c = 0; c < w; c++) { let s = 0; for (let i = 0; i < n; i++) { s += A[ofs + c * n + i]; o[i * w + c] = s; } } return o; }
function klip(ad, M) {   // iskelete göre hareket: açılar aynı, kalça yüksekliği bedene göre
  const k = M.ad + '|' + ad; if (CLP[k]) return CLP[k]; const e = HAR.J[ad]; if (!e) throw Error('hareket yok: ' + ad); const tr = [], tm = n => Float32Array.from({ length: n }, (_, i) => i / e.f);
  for (const b in e.b) { if (!M.kemik.has(b)) continue; const [o, n] = e.b[b], q = oku(e.A, o, n, 4); for (let i = 0; i < n; i++) { q1.fromArray(q, i * 4); if (b === 'Pelvis') q1.premultiply(M.kq); q1.normalize().toArray(q, i * 4); } tr.push(new T.QuaternionKeyframeTrack(b + '.quaternion', n > 1 ? tm(n) : [0], q)); }
  const p = oku(e.A, e.p, e.n, 3), s = M.kh / .93; let ho = 0; for (let i = 0; i < e.n; i++) { const x = p[i * 3] / 1e4 * s, y = p[i * 3 + 1] / 1e4 * s, z = p[i * 3 + 2] / 1e4 * s; if (i === e.n - 1) ho = z; v1.set(0, y, z - (ad.includes('walk') || ad.includes('run') ? p[2] / 1e4 * s + (z ? 0 : 0) : 0)); v1.x = x; v1.toArray(p, i * 3); }
  const ilk = p[2], yol = p[(e.n - 1) * 3 + 2] - ilk; if (Math.abs(yol) > .3) for (let i = 0; i < e.n; i++) p[i * 3 + 2] -= yol * i / (e.n - 1);   // yürüyüş yerinde sayar; yolu sahne yürütür
  for (let i = 0; i < e.n; i++) v1.fromArray(p, i * 3).applyMatrix4(M.ki).toArray(p, i * 3);
  tr.push(new T.VectorKeyframeTrack('Pelvis.position', tm(e.n), p)); const c = new T.AnimationClip(ad, (e.n - 1) / e.f, tr); c.hiz = Math.abs(yol) > .3 ? yol / c.duration : 0; return CLP[k] = c;
}
async function modelYukle(ad) {
  if (MOD[ad]) return MOD[ad]; return MOD[ad] = (async () => {
    const L = new GLTFLoader(); L.setMeshoptDecoder(window.MeshoptDecoder); const g = await L.loadAsync(YOL + ad + '.glb'), s = g.scene, M = { ad, s, kemik: new Set() }; s.updateMatrixWorld(true);
    s.traverse(o => { if (o.isBone) M.kemik.add(o.name); if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material; m.envMapIntensity = 1; if (m.map) m.map.anisotropy = 4; if (/opacity/.test(m.name)) { m.transparent = false; m.alphaTest = .42; m.side = T.DoubleSide; m.alphaToCoverage = true; o.castShadow = false; } } });
    const P = s.getObjectByName('Pelvis'), k = P.parent; M.ki = k.matrixWorld.clone().invert(); M.kq = Q().setFromRotationMatrix(m1.extractRotation(M.ki)); M.kh = P.getWorldPosition(v1).y; const b = new T.Box3().setFromObject(s); M.boy = b.max.y; return M;
  })();
}
/* dünya ekseninde kemik döndürme */
function don(b, q) { b.parent.getWorldQuaternion(q3); b.quaternion.premultiply(q3).premultiply(q).premultiply(q3.invert()).normalize(); b.updateMatrixWorld(true); }
const ses2 = { a: 'aa', ı: 'E', e: 'E', i: 'I', o: 'O', ö: 'U', u: 'U', ü: 'U', b: 'PP', p: 'PP', m: 'PP', f: 'FF', v: 'FF', s: 'SS', z: 'SS', ş: 'SS', ç: 'SS', c: 'SS', j: 'SS', t: 'SS', d: 'SS', n: 'SS', l: 'E', r: 'E', y: 'I', k: 'E', g: 'E', ğ: '', h: 'aa' };
const RUH = { notr: {}, gulumse: { smile: .5, squint: .15, browU: .12 }, gul: { smile: .95, squint: .5, jaw: .28, browU: .2 }, kizgin: { browD: .95, squint: .35, sneer: .35, frown: .3 }, uzgun: { browI: .9, frown: .7, blink: .12 }, korku: { wide: .9, browI: .8, browU: .5, stretch: .45, jaw: .18 }, sasir: { wide: .85, browU: .9, jaw: .3, O: .25 }, dusun: { browD: .3, squint: .3, PP: .25 }, ciddi: { browD: .35, PP: .12 }, alay: { smile: .6, sneer: .4, browU: .35, squint: .3 }, aci: { blink: .7, stretch: .6, browD: .7, jaw: .2 }, guven: { smile: .3, browD: .12 } };
const DUR = { ac: 0, yum: 1.25, tut: .85, gev: .28, isaret: 1.3, cimdik: 1 };
class Insan {
  constructor(M, ad, o = {}) {
    this.ad = ad; this.M = M; this.g = new T.Group(); this.m = SkeletonUtils.clone(M.s); this.g.add(this.m); this.B = {}; this.mor = []; this.boy = o.boy ?? 1; this.g.scale.setScalar(this.boy); this.kadin = !!o.kadin;
    this.m.traverse(x => { if (x.isBone) this.B[x.name] = x; if (x.isMesh && x.morphTargetInfluences) { x.material = x.material.clone(); this.mor.push(x); } });
    this.mx = new T.AnimationMixer(this.m); this.act = null; this.ruh = 'notr'; this.F = {}; this.hedefF = {}; this.goz = null; this.bakG = 0; this.kirp = 1 + Math.random() * 3; this.kT = 0; this.kon = null; this.ik = { L: null, R: null }; this.parmak = { L: null, R: null }; this.pk = { L: 0, R: 0 }; this.nefes = Math.random() * 6; this.sak = V((Math.random() - .5) * .04, (Math.random() - .5) * .03, 0); this.sakT = 0; this.ekH = null; this.eksen(); this.bY = 0; this.bP = 0; this.gY = 0; this.gP = 0;
  }
  eksen() {   // eller ve gözler için yerel eksenler (duruş pozundan)
    this.m.updateMatrixWorld(true); const B = this.B, E = this.E = {}, inv = new T.Quaternion();
    for (const s of ['L', 'R']) { const h = B[s + 'Hand'], p = b => B[b].getWorldPosition(V()), a = p(s + 'Hand'), f = p(s + 'Finger2').sub(a).normalize(), i = p(s + 'Finger1').sub(p(s + 'Finger4')).normalize(); const n = V().crossVectors(f, i).multiplyScalar(s === 'L' ? 1 : -1).normalize(); h.getWorldQuaternion(inv).invert(); E[s] = { f: f.clone().applyQuaternion(inv), n: n.clone().applyQuaternion(inv), p: [] };   // f: parmak yönü, n: avuç içi yönü
      const ek = V().crossVectors(f, n).normalize(); for (let j = 1; j <= 4; j++) for (const u of ['', '1', '2']) { const b = B[s + 'Finger' + j + u]; if (b) { b.getWorldQuaternion(inv).invert(); E[s].p.push([b, ek.clone().applyQuaternion(inv), b.quaternion.clone(), j]); } }
      const t = B[s + 'Finger0'], ti = B[s + 'Finger01']; for (const b of [t, ti, B[s + 'Finger02']]) if (b) { b.getWorldQuaternion(inv).invert(); E[s].p.push([b, V().crossVectors(p(s + 'Finger02').sub(p(s + 'Finger0')).normalize(), n).normalize().applyQuaternion(inv), b.quaternion.clone(), 0]); } }
  }
  get p() { return this.g.position; }
  basi(o = v1) { this.B.Head.getWorldPosition(o); o.y += .09 * this.boy; return o; }
  olcek(b) { this.boy = b; this.g.scale.setScalar(b); }
  oyna(ad, o = {}) {
    const c = klip(ad, this.M); if (this.act && this.act.ad === ad && !o.bastan) { this.act.timeScale = o.hiz ?? 1; return this.act; } const a = this.mx.clipAction(o.bir || o.tut ? c.clone() : c), f = o.gecis ?? .35;
    a.reset(); a.ad = ad; a.hiz = c.hiz; a.setLoop(o.bir ? T.LoopOnce : T.LoopRepeat); a.clampWhenFinished = true; a.time = o.at ?? (o.bir ? 0 : Math.random() * c.duration * .9); a.timeScale = o.hiz ?? 1; a.setEffectiveWeight(1); a.play(); if (this.act) a.crossFadeFrom(this.act, f, false); else a.fadeIn(.001); this.act = a; this.birT = o.bir ? c.duration / a.timeScale : 0; return a;
  }
  yuz(r, g = 1) { this.ruh = r; this.ruhG = g; }
  bak(h) { this.goz = h; }
  uzan(s, h, o = {}) { this.ik[s] = h ? Object.assign({ h, w: this.ik[s] ? this.ik[s].w : 0, hiz: 7 }, o) : this.ik[s] ? Object.assign(this.ik[s], { bit: true }) : null; }
  el(s, d) { this.parmak[s] = d; }
  konus(k) { this.kon = k; }   // k: { z(): şu anki saniye, v: [[t, ses, güç]…], son }
  update(dt) {
    const B = this.B; if (this.asil) for (const [o, q, p] of this.asil) { o.quaternion.copy(q); o.position.copy(p); } this.mx.update(dt); this.nefes += dt * 1.5; this.asil = this.ekH || this.ik.L || this.ik.R ? ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LThigh', 'RThigh', 'LCalf', 'RCalf', 'LFoot', 'RFoot', 'LUpperArm', 'RUpperArm', 'LForearm', 'RForearm', 'LHand', 'RHand'].filter(a => B[a]).map(a => [B[a], B[a].quaternion.clone(), B[a].position.clone()]) : null; if (this.ekH) this.ekH(dt); this.g.updateMatrixWorld(true);   // elle kurulan duruş üst üste binmesin
    { q1.setFromAxisAngle(v1.set(1, 0, 0).applyQuaternion(this.g.getWorldQuaternion(q2)), Math.sin(this.nefes) * (this.nfG || .012)); don(B.Spine2, q1); }
    this.bakis(dt); for (const s of ['L', 'R']) { this.kol(s, dt); this.parmakla(s, dt); } this.surat(dt);
  }
  bakis(dt) {
    let hy = 0, hp = 0; const B = this.B; if (this.goz) {
      const h = this.goz.basi ? this.goz.basi(v2) : this.goz.isVector3 ? v2.copy(this.goz) : this.goz.getWorldPosition(v2); this.basi(v3); v2.sub(v3); this.g.getWorldQuaternion(q2).invert(); v2.applyQuaternion(q2); hy = Math.atan2(v2.x, v2.z); hp = Math.atan2(v2.y, Math.hypot(v2.x, v2.z)); if (Math.abs(hy) > 2.3) hy = hp = 0; hy = cl(hy, -1.25, 1.25); hp = cl(hp, -.95, .8); }
    this.sakT -= dt; if (this.sakT < 0) { this.sakT = .5 + Math.random() * 1.8; this.sak.set((Math.random() - .5) * .16, (Math.random() - .5) * .09, 0); }
    this.bY = ka(this.bY, hy, 5, dt); this.bP = ka(this.bP, hp, 5, dt); this.bakG = ka(this.bakG, this.goz ? 1 : 0, 4, dt); if (this.bakG < .01) return;
    this.g.getWorldQuaternion(q2); const up = v4.set(0, 1, 0).applyQuaternion(q2), rt = v5.set(1, 0, 0).applyQuaternion(q2); // başın şu anki yönü
    B.Head.getWorldQuaternion(q1); if (!this.E.bas) { const s = SkeletonUtils.clone(this.M.s); s.updateMatrixWorld(true); this.E.bas = s.getObjectByName('Head').getWorldQuaternion(Q()).invert(); this.E.gz = {}; for (const e of ['LEye', 'REye']) this.E.gz[e] = s.getObjectByName(e).quaternion.clone(); }
    const f = v6.set(0, 0, 1).applyQuaternion(this.E.bas).applyQuaternion(q1).applyQuaternion(q3.copy(q2).invert()), cy = Math.atan2(f.x, f.z), cp = Math.asin(cl(f.y, -1, 1)), w = this.bakG, dy = cl(this.bY * .82 - cy, -1.1, 1.1) * w, dp = cl(this.bP * .8 - cp, -.8, .8) * w;
    for (const [b, k] of [['Spine2', .16], ['Neck', .34], ['Head', .5]]) { q1.setFromAxisAngle(up, dy * k); don(B[b], q1); q1.setFromAxisAngle(rt, -dp * k); don(B[b], q1); }
    const gy = cl(this.bY * .3 + this.sak.x, -.45, .45), gp = cl(this.bP * .3 + this.sak.y, -.3, .3); this.gY = ka(this.gY, gy, 26, dt); this.gP = ka(this.gP, gp, 26, dt);
    B.Head.updateMatrixWorld(true); B.Head.getWorldQuaternion(q1); v4.set(0, 1, 0).applyQuaternion(this.E.bas).applyQuaternion(q1); v5.set(1, 0, 0).applyQuaternion(this.E.bas).applyQuaternion(q1); for (const e of ['LEye', 'REye']) if (B[e]) { B[e].quaternion.copy(this.E.gz[e]); q1.setFromAxisAngle(v4, this.gY); don(B[e], q1); q1.setFromAxisAngle(v5, -this.gP); don(B[e], q1); }
  }
  kol(s, dt) {
    const k = this.ik[s]; if (!k) return; k.w = ka(k.w, k.bit ? 0 : 1, k.hiz, dt); if (k.bit && k.w < .01) { this.ik[s] = null; return; } const w = k.w * (k.g ?? 1), B = this.B, A = B[s + 'UpperArm'], F = B[s + 'Forearm'], H = B[s + 'Hand'];
    const t = k.h.isVector3 ? v1.copy(k.h) : k.h.getWorldPosition ? k.h.getWorldPosition(v1) : v1.copy(k.h()); const a = A.getWorldPosition(v2), b = F.getWorldPosition(v3), c = H.getWorldPosition(v4), qe = H.getWorldQuaternion(new T.Quaternion()); t.lerpVectors(c.clone(), t, w);
    const lab = a.distanceTo(b), lcb = b.distanceTo(c), lat = cl(a.distanceTo(t), .05, (lab + lcb) * .998), ac = (x, y) => Math.acos(cl(x.dot(y), -1, 1)), n = v => v.clone().normalize(), AC = n(c.clone().sub(a)), AB = n(b.clone().sub(a)), BA = AB.clone().negate(), BC = n(c.clone().sub(b));
    const x0 = ac(AC, AB), y0 = ac(BA, BC), x1 = Math.acos(cl((lab * lab + lat * lat - lcb * lcb) / (2 * lab * lat), -1, 1)), y1 = Math.acos(cl((lab * lab + lcb * lcb - lat * lat) / (2 * lab * lcb), -1, 1)); let ek = V().crossVectors(AC, AB); if (ek.lengthSq() < 1e-4) ek.set(s === 'L' ? -1 : 1, 0, 0).applyQuaternion(this.g.quaternion); ek.normalize();
    don(A, q1.setFromAxisAngle(ek, x1 - x0)); don(F, q1.setFromAxisAngle(ek, y1 - y0)); H.getWorldPosition(v4); don(A, q1.setFromUnitVectors(n(v4.clone().sub(a)), n(t.clone().sub(a))));
    if (k.dirsek) { F.getWorldPosition(v3); const y = n(t.clone().sub(a)), e = v3.clone().sub(a).projectOnPlane(y), d = V().copy(k.dirsek).applyQuaternion(this.g.quaternion).projectOnPlane(y); if (e.lengthSq() > 1e-6 && d.lengthSq() > 1e-6) { let an = e.angleTo(d); if (V().crossVectors(e, d).dot(y) < 0) an = -an; don(A, q1.setFromAxisAngle(y, an * w)); } }
    if (k.yon) { const f = V().copy(k.yon), av = V().copy(k.avuc || v5.set(0, -1, 0)); if (!k.dunya) { f.applyQuaternion(this.g.quaternion); av.applyQuaternion(this.g.quaternion); } f.normalize(); av.projectOnPlane(f).normalize(); const E = this.E[s], L = m1.makeBasis(E.f, E.n, V().crossVectors(E.f, E.n)), ql = Q().setFromRotationMatrix(L).invert(), qd = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(f, av, V().crossVectors(f, av))).multiply(ql); H.parent.getWorldQuaternion(q3).invert(); H.quaternion.slerp(q3.multiply(qd), w); H.updateMatrixWorld(true); }
  }
  sarP(s, k, dt) {   // her parmak tuttuğu şeye (a-b ekseni, r yarıçap) değene kadar kapanır
    const E = this.E[s], G = E.gr || (E.gr = [1, 2, 3, 4, 0].map(j => E.p.filter(q => q[3] === j))), sc = this.sc || (this.sc = {}), w = this.pk[s], ab = V().subVectors(k.b, k.a), L = ab.lengthSq() || 1e-6, uz = p => v6.copy(p).sub(k.a).addScaledVector(ab, -cl(v6.dot(ab) / L, 0, 1)).length();
    for (const g of G) { const j = g[0][3], kur = c => { for (const [b, e, r] of g) { q2.copy(r).multiply(q1.setFromAxisAngle(e, j ? c : c * .55)); b.quaternion.slerp(q2, w === 1 ? 1 : Math.max(w, .01)); } g[0][0].updateMatrixWorld(true); }, bos = () => { const p = g[1][0].getWorldPosition(v1), q = (g[2] || g[1])[0].getWorldPosition(v2), u = v3.copy(q).sub(p).multiplyScalar(.9).add(q), m = k.r + .009 * this.boy; return uz(q) > m && uz(u) > m; }; let lo = 0, hi = j ? 1.3 : 1.5; kur(hi); if (!bos()) for (let i = 0; i < 5; i++) { const o = (lo + hi) / 2; kur(o); if (bos()) lo = o; else hi = o; } else lo = hi; const a = s + j; sc[a] = ka(sc[a] ?? .2, lo, 13, dt); kur(sc[a]); }
  }
  parmakla(s, dt) { const d = this.parmak[s]; if (d && d.kap) { this.pk[s] = ka(this.pk[s], 1, 9, dt); this.sonP = .6; this.sarP(s, d.kap(), dt); return; } this.pk[s] = ka(this.pk[s], d ? 1 : 0, 9, dt); if (this.pk[s] < .02) return; if (d) this.sonP = d; const a = typeof (d || this.sonP) === 'number' ? d || this.sonP : DUR[d || this.sonP] ?? 0, is = (d || this.sonP) === 'isaret'; for (const [b, e, r, j] of this.E[s].p) { const c = j === 0 ? a * .35 : is && j === 1 ? .05 : a * (1 + (j - 2) * .06); q2.copy(r).multiply(q1.setFromAxisAngle(e, c)); b.quaternion.slerp(q2, this.pk[s]); }
    if (d === 'cimdik') { const B = this.B, g = x => B[s + x].getWorldPosition(V()), uc = x => { const e = g(x + '2'); return e.addScaledVector(e.clone().sub(g(x + '1')), .55); }, k = B[s + 'Finger0']; B[s + 'Hand'].updateMatrixWorld(true); const o = g('Finger0'), y = uc('Finger1').sub(o).normalize(), u = uc('Finger0').sub(o).normalize(); don(k, q1.setFromUnitVectors(u, y).slerp(q2.identity(), .12)); } }   // baş parmak işaret parmağının ucuyla buluşur
  surat(dt) {
    const H = {}, R = RUH[this.ruh] || {}, rg = this.ruhG ?? 1; for (const k in R) H[k] = R[k] * rg;
    if (this.kon) { const z = this.kon.z(); if (z === null || z > this.kon.son) { this.kon = null; } else { const L = this.kon.v; let i = this.kon.i || 0; while (i < L.length - 1 && L[i + 1][0] <= z) i++; this.kon.i = i; for (let j = i; j < Math.min(L.length, i + 2); j++) { const [t, s, g] = L[j]; if (s && z >= t - .09) { const w = g * (j === i ? 1 : .45); H[s] = Math.max(H[s] || 0, s === 'PP' ? .9 : w * .85); if (s !== 'PP' && s !== 'FF') H.jaw = Math.max(H.jaw || 0, w * (s === 'aa' ? .38 : s === 'O' || s === 'E' ? .24 : .12)); } } if (H.smile) H.smile *= .7; } }
    this.kirp -= dt; if (this.kirp < 0) { this.kirp = 1.6 + Math.random() * 4.2; this.kT = .16; } if (this.kT > 0) { this.kT -= dt; H.blink = Math.max(H.blink || 0, Math.sin(cl(this.kT / .16, 0, 1) * PI)); }
    for (const x of this.mor) { const D = x.morphTargetDictionary; for (const k in D) { const h = H[k] || 0, hz = k === 'blink' ? 60 : /aa|^E$|^I$|^O$|^U$|PP|FF|SS|jaw/.test(k) ? 22 : 6; x.morphTargetInfluences[D[k]] = this.F[k + x.id] = ka(this.F[k + x.id] || 0, h, hz, dt); } }
  }
  at() { this.g.removeFromParent(); this.mx.stopAllAction(); }
}
/* yazıdan dudak dizisi: Türkçe yazıldığı gibi okunur; zarf (ses gücü) varsa sessiz yerlerde ağız kapanır */
function dudak(yazi, sure, zarf) {
  const h = [...yazi.toLocaleLowerCase('tr')].filter(c => ses2[c] !== undefined || c === ' ' || /[.,!?…]/.test(c)), S = c => 'aeıioöuü'.includes(c) ? 1.5 : c === ' ' ? .35 : /[.,!?…]/.test(c) ? 0 : .75, top = h.reduce((a, c) => a + S(c), 0) || 1, v = []; let z = null;
  if (zarf) { z = [0]; for (const c of zarf) z.push(z[z.length - 1] + (parseInt(c, 36) > 3 ? 1 : .04)); } const son = z ? z[z.length - 1] : 1, zaman = o => { if (!z) return .08 + o * (sure - .2); const h = o * son; let i = 0; while (i < z.length - 1 && z[i + 1] < h) i++; return i * sure / zarf.length; }; let t = 0;
  for (const c of h) { const at = zaman(t / top), g = zarf ? cl(parseInt(zarf[Math.min(zarf.length - 1, Math.floor(at / sure * zarf.length))], 36) / 22, .15, 1.1) : .8; v.push([at, ses2[c] || '', g]); t += S(c); } v.push([sure, '', 0]); return v;
}
/* ayakları yere basılı tutan bacak, hedefe uzanırken eğilme ve diz çökme (kolejde ve ana oyundaki dev arkadaşta ortak) */
const _a = V(), _b = V(), _c = V(), yum = q => { q = cl(q, 0, 1); return q * q * (3 - 2 * q); }, yonel = (k, b, c, h) => { const A = k.B[b], C = k.B[c]; if (!A || !C) return; A.getWorldPosition(_a); C.getWorldPosition(_b); _b.sub(_a).normalize(); don(A, q1.setFromUnitVectors(_b, _c.copy(h).normalize())); };
function bacak(k, s, t, kut) {   // ayak yerinde kalır, diz öne bükülür
  const fq = k.B[s + 'Foot'].getWorldQuaternion(new T.Quaternion()), A = k.B[s + 'Thigh'].getWorldPosition(V()), B = k.B[s + 'Calf'].getWorldPosition(V()), C = k.B[s + 'Foot'].getWorldPosition(V()), a = A.distanceTo(B), b = B.distanceTo(C), y = t.clone().sub(A), d = cl(y.length(), .05, (a + b) * .998); y.normalize(); const h = (kut ? kut.clone() : V(0, 0, 1).applyQuaternion(k.g.quaternion)).projectOnPlane(y).normalize(), c = cl((a * a + d * d - b * b) / (2 * a * d), -1, 1), z = A.clone().addScaledVector(y, a * c).addScaledVector(h, a * Math.sqrt(1 - c * c)); yonel(k, s + 'Thigh', s + 'Calf', z.clone().sub(A)); yonel(k, s + 'Calf', s + 'Foot', A.addScaledVector(y, d).sub(z)); k.B[s + 'Foot'].quaternion.copy(k.B[s + 'Calf'].getWorldQuaternion(new T.Quaternion()).invert().multiply(fq)); k.B[s + 'Foot'].updateMatrixWorld(true);
}
function egil(k, w, o = k.eg_) {
  if (w < .005) { k.egW = 0; return; } const b = k.boy, e = o || { y: 0, s: 'R' }, der = cl((.74 - (e.y - k.p.y) / b) / .5, 0, 1), cok = (e.d = der) > .6, on = e.s === 'L' ? 'R' : 'L', yn = k.g.quaternion, yan = V(1, 0, 0).applyQuaternion(yn), dn = (x, y, z) => V(x, y, z).multiplyScalar(b).applyQuaternion(yn), A = {}, P = k.B.Pelvis, p = P.getWorldPosition(V());
  for (const s of ['L', 'R']) { const c = k.B[s + 'Foot'].getWorldPosition(V()); if (cok) { const l = s === 'L' ? 1 : -1, q = s === on ? yum(w / .5) : yum((w - .2) / .6), h = s === on ? V(l * .13, c.y - k.p.y, .3) : V(l * .1, 0, -.36); if (s === on) h.y /= b; else h.y = (c.y - k.p.y) / b + .05; c.lerp(k.g.localToWorld(h), q).add(dn(0, Math.sin(q * PI) * .07, 0)); } A[s] = c; }
  const t = yum(w); if (cok) p.lerp(k.g.localToWorld(V(0, .47, -.05)), t); else p.add(dn(0, -.34 * der * t, -.17 * der * t)); P.parent.worldToLocal(p); P.position.copy(p); P.updateMatrixWorld(true);
  const kol = s => { const a = k.B[s + 'UpperArm'].getWorldPosition(V()), c = k.B[s + 'Forearm'].getWorldPosition(V()), d = k.B[s + 'Hand'].getWorldPosition(V()); return [a, (a.distanceTo(c) + c.distanceTo(d)) * .93]; };
  let ac = .35 * der; if (e.h) { const h = e.h(), [S_, L] = kol(e.s === 'L' ? 'L' : 'R'), m0 = P.getWorldPosition(V()), r = V().subVectors(S_, m0), q = new T.Quaternion(); let en = 1e9; for (let a = .1 * der; a < 1.3; a += .05) { const d = r.clone().applyQuaternion(q.setFromAxisAngle(yan, a)).add(m0).distanceTo(h); if (d < en) { en = d; ac = a; } if (d < L) break; } } k.egW = yum(w) * der; e.a = e.a === undefined ? ac : e.a + (ac - e.a) * .12; const g = e.a * yum((w - .1) / .9);
  for (const [n, q] of [['Pelvis', .58], ['Spine', .2], ['Spine1', .13], ['Spine2', .09], ['Neck', -.3]]) don(k.B[n], new T.Quaternion().setFromAxisAngle(yan, g * q)); P.updateMatrixWorld(true);
  for (const s of ['L', 'R']) { bacak(k, s, A[s]); if (cok && s !== on) { const q = yum((w - .2) / .6); don(k.B[s + 'Foot'], new T.Quaternion().setFromAxisAngle(yan, .95 * q)); } } e.diz = k.B[on + 'Calf'].getWorldPosition(e.diz || V());
}
/* çok uzun birinin tepesi siste kaybolmasın: sis onun boyuna göre seyrelir */
function sisAz(k) { const S = { value: 1 }; k.m.traverse(m => { if (!m.isMesh) return; const q = m.material, o = q.onBeforeCompile, c = m.material = q.clone(); c.onBeforeCompile = (h, r) => { if (o) o.call(c, h, r); h.uniforms.fS = S; h.vertexShader = 'uniform float fS;\n' + h.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth /= fS;\n#endif'); }; c.customProgramCacheKey = () => 'sisAz' + (o ? o.toString().length : ''); }); return S; }
window.__KI = { T, V, Q, cl, ka, don, yonel, bacak, egil, sisAz, klip, dudak, RUH, MOD, hareketYukle, modelYukle, Insan, yap: async (model, ad, o) => { const [M] = await Promise.all([modelYukle(model), hareketYukle()]); return new Insan(M, ad || model, o); } };
})();

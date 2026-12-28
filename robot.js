/* 🤖 S.F.T · robot.js — dönüşgen minibüsün robot hâli.
   Minibüs parça parça açılır, parçalar robotun üstüne oturur: orta boy, sarı, kokpitsiz; güçleri meka.js'ten gelir (TYPES.sari).
   0: robot ⇄ minibüs (sürüş modu) · 9: biçim al (eller ve ayaklar dört canavar kamyon tekerleği) · X: uçur (büyük uçak gelip sırta takılır).
   Tekerlek ve uçak biçimleri araclar.js'in aracıdır (dnw, dnu): sürüş, arayüz ve çok oyunculu oradan; gövdeleri bu dosyadaki robottur. */
(function boot() {
'use strict';
const G = window.__sftG, MA = window.__meka, AR = window.__arac; if (!G || !MA || !AR || !AR.look) { setTimeout(boot, 300); return; }
const T = G.THREE, X = MA.T, MK = MA.MK, A = AR.A, PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tt = (a, b) => G.LANG === 'en' ? b : a, mpOn = () => !!(G.MP && G.MP.on);
const H0 = 15, S0 = H0 / 10, SAR = 0xffc400, YUP = V3(0, 1, 0), v = Array.from({ length: 8 }, () => V3()), q = Array.from({ length: 5 }, () => new T.Quaternion()), m4 = new T.Matrix4();
const R = { M: null, col: SAR, vid: 0, gone: [], bl: null, pc: V3(), pl: V3(), rem: {} };
const own = () => MK.pilot && MK.pilot.t.sari && MK.pilot.st === 'pilot' ? MK.pilot : null;   // şu an robot muyuz

/* ---------- ✂️ minibüsün gövdesini parçalara böl ---------- */
const BOX = [['yuz', -9, 9, -9, 1.36, 1.72, 9], ['cam', -9, 9, 1.36, 9, 1.0, 9], ['tavL', 0, 9, 2.3, 9, -9, 1.0], ['tavR', -9, 0, 2.3, 9, -9, 1.0], ['onL', .78, 9, -9, 2.3, -.45, 9], ['onR', -9, -.78, -9, 2.3, -.45, 9], ['yanL', .78, 9, -9, 2.3, -2.7, -.45], ['yanR', -9, -.78, -9, 2.3, -2.7, -.45], ['arL', 0, 9, -9, 2.3, -9, -2.7], ['arR', -9, 0, -9, 2.3, -9, -2.7], ['ic', -9, 9, -9, 9, -9, 9]];
/* parçanın robottaki yeri: [eklem, x, y, z, rx, ry, rz, ölçek] (robot birimi); burada olmayan parçalar içeri katlanır */
const YER = {
  yuz: [J => J.chest, 0, .98, .78, .04, 0, 0, 1.5], cam: [J => J.hips, 0, -.12, -.62, .25, PI, 0, .98],
  tavL: [J => J.chest, .92, 1.5, -1.05, -1.45, .35, .25, .74], tavR: [J => J.chest, -.92, 1.5, -1.05, -1.45, -.35, -.25, .74],
  onL: [J => J.arm[0].el, .42, -.72, 0, PI / 2, 0, 0, .62], onR: [J => J.arm[1].el, -.42, -.72, 0, PI / 2, 0, 0, .62],
  yanL: [J => J.leg[0].hip, .5, -1.1, 0, PI / 2, 0, 0, .78], yanR: [J => J.leg[1].hip, -.5, -1.1, 0, PI / 2, 0, 0, .78],
  arL: [J => J.leg[0].kn, .06, -1.15, -.42, 0, 0, 0, .8], arR: [J => J.leg[1].kn, -.06, -1.15, -.42, 0, 0, 0, .8],
  t0: [J => J.arm[0].sh, .68, -.02, 0, 0, 0, .3, 1.55], t1: [J => J.arm[1].sh, -.68, -.02, 0, 0, 0, -.3, 1.55], t2: [J => J.leg[0].kn, .52, -.6, -.12, 0, 0, 0, 1.2], t3: [J => J.leg[1].kn, -.52, -.6, -.12, 0, 0, 0, 1.2] };
let CUT = null;
function kes() {
  if (CUT) return CUT; const D = AR.geoOf('dnv'), P = {}; for (const b of BOX) P[b[0]] = {};
  const at = (g, off) => { const n = {}; for (const k in g) { const o = g[k], ix = o.index, N = ix ? ix.count : o.attributes.position.count, p = o.attributes.position, id = i => ix ? ix.getX(i) : i; for (let i = 0; i < N; i += 3) { const a = id(i), b = id(i + 1), c = id(i + 2), x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3 + off[0], y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3 + off[1], z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3 + off[2], B = BOX.find(q => x >= q[1] && x <= q[2] && y >= q[3] && y <= q[4] && z >= q[5] && z <= q[6]); const L = (P[B[0]][k] || (P[B[0]][k] = [])); L.push([o, off, a, b, c]); } } return n; };
  at(D.body, [0, 0, 0]); for (const d of D.dr) at(d.geo, d.piv);
  CUT = {}; for (const id in P) { const bb = new T.Box3(), S = {}; for (const k in P[id]) { const L = P[id][k], pos = new Float32Array(L.length * 9), nor = new Float32Array(L.length * 9), col = L[0][0].attributes.color ? new Float32Array(L.length * 9) : null; let o = 0; for (const [g, off, ...I] of L) for (const i of I) { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; for (let e = 0; e < 3; e++) { pos[o + e] = p.array[i * 3 + e] + off[e]; nor[o + e] = n.array[i * 3 + e]; if (col) col[o + e] = c ? c.array[i * c.itemSize + e] : 1; } bb.expandByPoint(v[0].set(pos[o], pos[o + 1], pos[o + 2])); o += 3; } const B = S[k] = new T.BufferGeometry(); B.setAttribute('position', new T.BufferAttribute(pos, 3)); B.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (col) B.setAttribute('color', new T.BufferAttribute(col, 3)); }
    const c = bb.getCenter(V3()); for (const k in S) S[k].translate(-c.x, -c.y, -c.z); CUT[id] = { S, c }; }
  return CUT;
}
/* minibüsün bütün parçaları (gövde dilimleri + 4 tekerlek); boya robotun kendi malzemesi olur */
function parcalar(M) {
  const C = kes(), L = [], Z = AR.build('dnv', M.col || SAR), ms = { ...AR.MAT, paint: Z.paint, hl: Z.hl, tl: Z.tl }; Z.hl.emissiveIntensity = 1.6; Z.tl.emissiveIntensity = 1;
  for (const id in C) { const g = new T.Group(); for (const k in C[id].S) { const m = new T.Mesh(C[id].S[k], ms[k]); m.castShadow = k !== 'glass' && k !== 'glow'; if (k === 'glass') m.renderOrder = 3; g.add(m); } L.push({ id, g, c: C[id].c }); }
  Z.wheels.forEach((w, i) => { const g = new T.Group(); w.piv.removeFromParent(); w.piv.position.set(0, 0, 0); g.add(w.piv); L.push({ id: 't' + i, g, c: V3(w.x, w.y, w.z) }); });
  const K = ['tavL', 'tavR', 'cam', 'onL', 'onR', 'yanL', 'yanR', 'arL', 'arR', 'yuz', 't0', 't1', 't2', 't3', 'ic']; for (const p of L) { p.i = K.indexOf(p.id); p.y = YER[p.id]; p.out = V3(p.c.x * 1.6, p.id[0] === 't' && p.id.length > 2 ? 2.4 : .9, p.c.z * .55); p.ax = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); }
  M.boya = [Z.paint, Z.hl, Z.tl]; Z.g.traverse(o => { if (o.isSprite) o.material.dispose(); }); return L;
}
const yerM = (p, M, out) => { const y = p.y; return out.compose(v[0].set(y[1], y[2], y[3]), q[0].setFromEuler(E.set(y[4], y[5], y[6], 'YXZ')), v[1].setScalar(y[7] / S0)); }, E = new T.Euler();
function giy(M) {   // parçalar robotun üstünde sabit
  const L = M.kib || (M.kib = parcalar(M).filter(p => p.y || (p.g = null))); for (const p of L) { const J = p.y[0](M.J); J.add(p.g); yerM(p, M, m4).decompose(p.g.position, p.g.quaternion, p.g.scale); p.g.visible = true; p.g.traverse(o => { if (o.isMesh) o.userData.mk = 1; }); }
}
const sirt = (M, on) => { if (M.srt !== on) { M.srt = on; for (const p of M.kib || []) if (/^tav/.test(p.id)) p.g.visible = on; } };   // uçak takılıyken sırttaki tavan parçaları gizli
function boya(M) { if (!M.boya) return; const c = M.col || SAR; M.boya[0].color.setHex(c); M.m.ti.color.setHex(c); M.m.boot.color.setHex(c); }

/* ---------- 🤖 robotu kur ---------- */
function yap(col, remote, giyik = true) {
  const M = MA.spawn('sari', H0, remote ? { noCine: true, remote } : { noCine: true }); if (!M) return null; M.col = col; M.fast = false; M.act = null; if (giyik) giy(M); boya(M); return M;
}
function pilotOl(M) { const y = G.yaw, p = G.pitch; M.st = 'bot'; X.enterPilot(M); G.yaw = y; G.pitch = p; MK.cmode = 0; MK.camK = 1; }
function birak(M) { const y = G.yaw, p = G.pitch; X.forceOut(M); G.yaw = y; G.pitch = p; }
function sil(M) { if (M && M.boya) for (const m of M.boya) m.dispose(); if (M && MK.list.includes(M)) MA.removeMech(M); }
const bak = (t = .8) => { R.bl = { t: 0, T: t, c: R.pc.clone(), l: R.pl.clone() }; };   // kamera yeni görünüme yumuşak geçer
const blok = () => { const M = own(); return !!(M && (M.tr || M.uc)); };

/* ---------- 🔁 dönüşüm: minibüs ⇄ robot ---------- */
const KAT = { hy: -4.1, hz: -.5, sx: .75, cx: .55, nx: .3, ex: .6, llf: 2.25, rlf: 2.25, llk: 2.7, rlk: 2.7, lln: .5, rln: .5, lsf: .9, rsf: .9, lsa: .1, rsa: .1, le: 2.3, re: 2.3 };
function trBas(M, d, p, h) {   // d: 1 minibüsten robota, -1 robottan minibüse
  const L = M.kib && d < 0 ? parcaTam(M) : parcalar(M); M.kib = null; for (const o of L) { G.scene.add(o.g); o.g.visible = true; }
  M.tr = { d, t: 0, T: d > 0 ? 2.7 : 1.9, L, m0: new T.Matrix4().compose(p.clone(), new T.Quaternion().setFromAxisAngle(YUP, h), V3(1, 1, 1)), base: Object.assign({}, M.P), n: 0, sn: 0 }; M.act = null; M.sit = M.dance = M.crawl = false;
}
function parcaTam(M) { const L = M.kib; const T2 = parcalarEk(M); return L.concat(T2); }
function parcalarEk(M) { const b = M.boya, L = parcalar(M).filter(p => !p.y); for (const p of L) p.g.traverse(o => { if (o.isMesh) { const i = M.boya.indexOf(o.material); if (i >= 0) o.material = b[i]; } }); for (const m of M.boya) m.dispose(); M.boya = b; return L; }
function trTick(M, dt) {
  const A0 = M.tr; if (!A0) return; A0.t += dt; const J = M.J, k = clamp(A0.t / A0.T, 0, 1), u = A0.d > 0 ? k : 1 - k, S = M.S, P = M.P, f = 1 - ss((u - .12) / .72), rk = S * lerp(.34, 1, ss((u - .06) / .6)), at = (a, b) => ss((u - a) / (b - a));
  for (const n of X.PK) P[n] = lerp(A0.d > 0 ? M.tg[n] : A0.base[n], KAT[n] || 0, f); X.apply(M); const s1 = Math.max(.02, at(.1, .46)), s2 = Math.max(.02, at(.2, .58)), a1 = Math.max(.02, at(.3, .66)), a2 = Math.max(.02, at(.4, .76)), hd = Math.max(.02, at(.62, .84));
  for (const s of [0, 1]) { J.leg[s].hip.scale.setScalar(s1); J.leg[s].kn.scale.setScalar(s2 / 1); J.arm[s].sh.scale.setScalar(a1); J.arm[s].el.scale.setScalar(a2); } J.headG.scale.setScalar(hd);
  const r = J.root; r.scale.setScalar(rk); r.position.copy(M.pos); r.rotation.set(0, M.h + Math.sin(u * PI) * .35, 0); r.updateMatrixWorld(true);
  if (!M.fly) { const lo = Math.min(J.leg[0].sole.getWorldPosition(v[2]).y, J.leg[1].sole.getWorldPosition(v[3]).y); r.position.y += (M.pos.y - lo) + (1 - s1) * .5; r.updateMatrixWorld(true); }
  J.neck.visible = u > .5; J.root.visible = u > .03;
  for (const p of A0.L) {
    const a = .02 + p.i * .028, w = at(a, a + .5), e = Math.sin(w * PI), g = p.g; m4.makeTranslation(p.c.x, p.c.y, p.c.z).premultiply(A0.m0); m4.decompose(v[4], q[1], v[5]);
    if (p.y) { const j = p.y[0](J); yerM(p, M, m4).premultiply(j.matrixWorld); m4.decompose(v[6], q[2], v[7]); } else { J.hips.getWorldPosition(v[6]); q[2].copy(q[1]); v[7].setScalar(.001); }
    v[3].copy(p.out).applyAxisAngle(YUP, M.h).multiplyScalar(e * 1.15); g.position.lerpVectors(v[4], v[6], w).add(v[3]); g.quaternion.slerpQuaternions(q[1], q[2], w); if (e > .001) g.quaternion.multiply(q[3].setFromAxisAngle(p.ax, e * 1.1)); g.scale.lerpVectors(v[5], v[7], w); if (!p.y) g.visible = w < .97;
  }
  { const st = (u * 13) | 0; if (st !== A0.n) { A0.n = st; const c = J.chest.getWorldPosition(v[2]); X.snd(['roboarm', 'robohit', 'door', 'roboarm'][st % 4], { at: c, gain: .55, gap: 0 }); try { const F = G.admFxInit(); for (let i = 0; i < 9; i++) G.admEmit(F.sp, c.x + rnd(-2, 2), c.y + rnd(-2, 1), c.z + rnd(-2, 2), rnd(-5, 5), rnd(1, 6), rnd(-5, 5), .6, 1.4, 2.2, .22, -9, 1); } catch (e) {} } }
  if (k < 1) return;
  for (const s of [0, 1]) for (const o of [J.leg[s].hip, J.leg[s].kn, J.arm[s].sh, J.arm[s].el]) o.scale.setScalar(1); J.headG.scale.setScalar(1); J.neck.visible = true; J.root.visible = true; r.scale.setScalar(S);
  const L = A0.L; M.tr = null;
  if (A0.d > 0) { for (const p of L) if (!p.y) G.scene.remove(p.g); M.kib = L.filter(p => p.y); giy(M); X.ring(M.pos, S, M.H * .9, 0x9fefff, .7); X.snd('stomp', { at: M.pos, gain: .7 }); X.snd('magic', { at: M.pos, gain: .5 }); if (MK.pilot === M) { X.shake(.35); M.act = { k: 'flex', t: 0, d: 2.2 }; } }
  else { for (const p of L) G.scene.remove(p.g); M.kib = null; if (M === R.M) minibusBit(M); else if (M.remote) M.J.root.visible = false; }
}
function robotOl() {   // sürdüğün minibüs → robot
  const V = AR.cur(); if (!V || V.pas || V.id !== 'dnv') return false; const p = V.pos.clone(), h = V.h, vv = V.v.clone(), i = A.own.indexOf(V); R.col = V.col; R.vid = V.vid; bak(1.1); if (i >= 0) A.own.splice(i, 1); AR.kill(V);
  const M = yap(R.col, null, false); if (!M) return false; R.M = M; M.pos.copy(p); M.h = h; M.vel.set(vv.x * .5, 0, vv.z * .5); pilotOl(M); trBas(M, 1, p, h); trTick(M, 0); yolla(1, p, h); return true;
}
function minibusOl() {   // robot → minibüs
  const M = own(); if (!M || M.tr || M.uc) return false; if (M.hold) X.startThrow(M); if (M.fuseOn) MA.fuseEnd(M); M.ik = 0; ekler(M, 0); if (M.H !== H0) { M.H = H0; M.S = S0; } M.beam = false; M.sup = 0; bak(.9); trBas(M, -1, M.pos, M.h); yolla(-1, M.pos, M.h); return true;
}
function minibusBit(M) {
  const p = M.pos.clone(), h = M.h; bak(.7); birak(M); sil(M); R.M = null; kur('dnv', p, h); 
}
function kur(id, p, h) { const V = AR.newV(id, R.col, true, R.vid); AR.put(V, p.x, p.y, p.z, h); while (A.own.filter(q => !q.bot).length >= 4) { const o = A.own.find(q => !q.bot); A.own.splice(A.own.indexOf(o), 1); AR.kill(o); } A.own.push(V); G.player.position.copy(p); AR.enter(V); return V; }

/* ---------- 🛞 biçim al: el ve ayaklar canavar kamyon tekerleği ---------- */
function ekler(M, k) { const s = Math.max(.001, 1 - k); for (const i of [0, 1]) { M.J.arm[i].hb.scale.setScalar(s); M.J.leg[i].an.scale.setScalar(s); } }
function tekerOl() {
  const M = own(); if (!M || M.tr || M.uc) return false; if (M.hold) X.startThrow(M); if (M.fuseOn) MA.fuseEnd(M); if (M.H !== H0) { M.H = H0; M.S = S0; M.J.root.scale.setScalar(S0); } const p = M.pos.clone(), h = M.h; M.act = null; M.beam = false; M.sup = 0; M.sit = M.dance = M.crawl = false; bak(1); birak(M); M.st = 'arac'; M.ik = 0; const V = kur('dnw', p, h); V.rb = M; V.yk = 4; X.snd('roboarm', { open: true, at: p, gain: .9 }); X.snd('grow', { at: p, gain: .5 }); return true;
}
function tekerBirak() {   // tekerlek biçiminden ayağa kalk
  const V = AR.cur(); if (!V || V.id !== 'dnw' || !V.rb) return false; const M = R.M = V.rb; R.vid = V.vid; R.col = V.col; bak(1); A.own.splice(A.own.indexOf(V), 1); V.rb = null; G.rideExit(); V.uc = true; R.gone.push({ V, t: 0, k: 't' }); M.fly = false; M.pos.copy(V.pos); M.h = V.h; M.vel.set(0, 0, 0); M.vy = 0; pilotOl(M); X.snd('roboarm', { at: M.pos, gain: .9 }); return true;
}

/* ---------- ✈️ uçur: büyük uçak gelir, sırta takılır ---------- */
const UY = 1.55, UZ = -1.9, UTX = 1.42;   // uçağın sıfır noktasına göre robotun kalçası
const ucKok = (M, out) => out.set(0, UY - M.J.HIP * M.S, UZ);
function ucakCagir() {
  const M = own(); if (!M || M.tr || M.uc) return false; if (M.hold) X.startThrow(M); if (M.fuseOn) MA.fuseEnd(M); if (M.H !== H0) { M.H = H0; M.S = S0; M.J.root.scale.setScalar(S0); } M.act = null; M.beam = false; M.sup = 0; M.sit = M.dance = M.crawl = false; M.ik = 0; ekler(M, 0);
  const V = AR.newV('dnu', R.col, true, R.vid); V.uc = true; V.driver = true; V.landed = false; V.fly = 1; V.g.visible = false; M.uc = { t: 0, V, s: 0 }; X.snd('whistle', { gain: .7 }); X.snd('jet', { gain: .8 }); X.say('✈️ ' + tt('Uçak geliyor! Yukarı bak', 'The plane is coming! Look up'), 2); return true;
}
function inp(M, dt) {   // dönüşürken / uçak gelirken robot kendi oynar
  const I = { mv: V3(), run: false, up: false, down: false, face: null }, U = M.uc; if (!U) return I; U.t += dt;
  if (U.t > .95 && U.s === 0) { U.s = 1; if (!M.fly) X.startLaunch(M); } if (U.t > 1.25) { I.mv.set(Math.sin(M.h), 0, Math.cos(M.h)); I.up = U.t < 2.7; I.run = true; I.face = M.h; } return I;
}
function ucTick(M, dt) {
  const U = M.uc, V = U.V, w = clamp(U.t / 3, 0, 1), e = ss(w), fx = Math.sin(M.h), fz = Math.cos(M.h), d = Math.pow(1 - e, 1.4) * 210, o = ucKok(M, v[0]);
  V.g.visible = true; V.h = M.h; V.rol = Math.sin(U.t * 2.2) * .35 * (1 - e); V.pit = (1 - e) * -.12; const tx = M.pos.x - fz * 0 - fx * o.z, tz = M.pos.z - fz * o.z, ty = M.pos.y - o.y; V.pos.set(tx - fx * d + fz * d * .35, ty + (1 - e) * 46 + (w > .72 ? (1 - ss((w - .72) / .28)) * 3 : 3), tz - fz * d - fx * d * .35); V.sp = 60; V.steer = 0; AR.look(V, dt);
  if (U.t < 1.2) { const P = M.P, a = Math.min(1, U.t * 4) * (U.t > .9 ? clamp((1.2 - U.t) / .3, 0, 1) : 1); P.rsf = lerp(P.rsf, 2.9, a * .3); P.ex = lerp(P.ex, -.55, a * .3); }
  if (U.t < 3) return; M.uc = null; X.snd('robohit', { at: M.pos, gain: 1 }); X.snd('slam', { at: M.pos, gain: .6 }); X.snd('boost', { gain: .8 }); X.shake(.5); X.ring(M.pos, S0, M.H * .7, 0x9fefff, .5); bak(1);
  const h = M.h, vy = Math.max(4, M.vy), sp = Math.max(V.D.vs * 1.7, M.sp); birak(M); M.st = 'arac'; V.uc = false; V.rb = M; M.uk = 0; V.key = G.curKey; V.h = V.th = h; V.pit = V.rol = 0; V.sp = sp; V.vy = vy; V.landed = false; V.lastG = V.pos.y - 9; V.hov = 0; if (!A.own.includes(V)) A.own.push(V); G.player.position.copy(V.pos); AR.enter(V); V.landed = false; G.pitch = .3; X.say('✈️ ' + tt('Uçak sırtına takıldı! Baktığın yöne uçarsın', 'Plane docked! You fly where you look'), 2.4);
}
function ucakBirak(yer) {   // uçak sırttan ayrılır; robot havadaysa kendi iticileriyle sürer
  const V = AR.cur(); if (!V || V.id !== 'dnu' || !V.rb) return false; const M = R.M = V.rb, sp = V.sp; R.vid = V.vid; R.col = V.col; bak(1); A.own.splice(A.own.indexOf(V), 1); V.rb = null; G.rideExit(); V.uc = true; V.sp = Math.max(sp, 30); R.gone.push({ V, t: 0, k: 'u', vy: 6 });
  M.pos.copy(V.pos).add(ucKok(M, v[0]).applyAxisAngle(YUP, V.h)); M.h = V.h; const g = X.gnd(M.pos.x, M.pos.z); M.fly = !yer && M.pos.y > g + 2; if (!M.fly) M.pos.y = Math.max(g, yer ? g : M.pos.y); M.flyK = 1; M.vel.set(Math.sin(V.h) * sp * (yer ? .4 : 1), 0, Math.cos(V.h) * sp * (yer ? .4 : 1)); M.vy = 0; M.bank = 0; pilotOl(M); X.snd('robohit', { at: M.pos, gain: .8 }); X.snd('jet', { gain: .7 }); if (yer) { X.snd('land', { k: 1, at: M.pos }); X.shake(.4); X.ring(M.pos, S0, M.H * .8, 0x9fefff, .5); } return true;
}

/* ---------- 🦾 iki kemikli uzuv: hedefe uzan ---------- */
function uz(a, b, L1, L2, hedef, kutup, sgn, k) {   // a: üst eklem, b: alt eklem, sgn: +1 dirsek (öne), -1 diz (arkaya)
  if (k <= 0) return; const p = a.getWorldPosition(v[0]), d = v[1].subVectors(hedef, p), D = clamp(d.length(), .05, (L1 + L2) * .999); d.normalize(); const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), al = Math.acos(ca), be = PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
  const n = v[2].copy(kutup).addScaledVector(d, -kutup.dot(d)).normalize(), up = v[3].copy(d).multiplyScalar(Math.cos(al)).addScaledVector(n, Math.sin(al)).normalize(), lo = v[4].copy(d).multiplyScalar(D).addScaledVector(up, -L1).normalize();
  const y = v[5].copy(up).negate(), z = v[6].copy(lo).addScaledVector(up, -lo.dot(up)).multiplyScalar(sgn).normalize(), x = v[7].crossVectors(y, z); m4.makeBasis(x, y, z); q[1].setFromRotationMatrix(m4); a.parent.getWorldQuaternion(q[2]).invert(); q[1].premultiply(q[2]); a.quaternion.slerp(q[1], k); q[3].setFromAxisAngle(v[0].set(1, 0, 0), sgn > 0 ? -be : be); b.quaternion.slerp(q[3], k); a.updateMatrixWorld(true);
}
const TEK = { hy: -2.75, hz: -1.35, hrx: 1.02, sx: .16, cx: .12, nx: -.5, ex: -.62, lc0: .9, rc0: .9 }, HB = V3(3.15, 1.75, 4.7), hd = V3(), ku = V3();
function dort(M, V, k) {   // k: 0 ayakta … 1 dört tekerlek üstünde; hedefler kök çerçevesinde (V yokken de çalışır)
  const r = M.J.root, S = M.S, qr = r.getWorldQuaternion(new T.Quaternion()); for (const s of [0, 1]) { const g = s ? -1 : 1, Ar = M.J.arm[s], L = M.J.leg[s];
    hd.set(g * (HB.x - 1.05), HB.y, HB.z).applyQuaternion(qr).add(r.position); ku.set(g * .9, .5, -.6).applyQuaternion(qr); uz(Ar.sh, Ar.el, 1.75 * S, 1.56 * S, hd, ku, 1, k);
    hd.set(g * (HB.x - 1.05), HB.y, -HB.z).applyQuaternion(qr).add(r.position); ku.set(g * .8, 1, .55).applyQuaternion(qr); uz(L.hip, L.kn, 2.45 * S, 2.38 * S, hd, ku, -1, k); } ekler(M, ss((k - .35) / .5));
}
/* araç olarak görünen robot: tekerlek ve uçak biçimi (kendi + uzaktaki) */
function vis(V, dt) {
  if (V.uc || V.box) return; let M = V.rb; if (M && !MK.list.includes(M)) M = V.rb = null; if (!M) { M = V.rb = yap(V.col, V.own ? null : V.owner || 'x'); if (!M) return; M.ik = V.id === 'dnw' ? 1 : 0; M.uk = 1; if (V.id === 'dnw') V.yk = 4; }
  M.st = 'arac'; if (M.col !== V.col) { M.col = V.col; boya(M); } const J = M.J, r = J.root, tg = M.tg, tek = V.id === 'dnw'; r.visible = V.g.visible; if (!r.visible) return; M.h = V.h; M.sp = Math.abs(V.sp); V.g.updateMatrixWorld(true); V.b.getWorldQuaternion(r.quaternion);
  if (tek) {
    sirt(M, true); M.ik = Math.min(1, (M.ik || 0) + dt / .95); const k = ss(M.ik), b = Math.sin(G.elapsed * 9 + V.pos.x) * .012 * Math.min(1, M.sp / 12); for (const n of X.PK) tg[n] = TEK[n] || 0; tg.hy += b + (V.air ? .18 : 0); tg.ny = clamp(V.steer * .5, -.5, .5); tg.hrz = clamp(-V.steer * M.sp * .003, -.12, .12); for (let f = 0; f < 5; f++) tg['lc' + f] = tg['rc' + f] = 1; M.fly = false; M.flyK = 0; M.rate = 6; X.smooth(M, dt); X.apply(M); r.position.copy(V.b.localToWorld(v[0].set(0, 0, 0))); r.updateMatrixWorld(true); dort(M, V, k);
    V.wheels.forEach((w, i) => { const c = ss((M.ik - .3 - (i % 2) * .08) / .55); w.piv.scale.setScalar(Math.max(.001, c)); }); V.b.children.forEach(o => { if (o.isMesh) o.visible = M.ik > .7; });
  } else {
    sirt(M, false); M.uk = Math.min(1, (M.uk ?? 1) + dt / .8); M.fly = true; M.flyK = 1; M.fwdK = 1.3; M.bank = 0; X.pose(M, dt); tg.tx = lerp(M.P.tx, UTX, M.uk); tg.rsf = .1; tg.lsf = .1; tg.rsa = tg.lsa = .34 + Math.abs(V.steer) * .2; tg.re = tg.le = .35; tg.ex = -.75; tg.nx = -.45; tg.ny = clamp(V.steer * .5, -.5, .5); tg.lla = tg.rla = .1; tg.sx = tg.cx = -.05; M.rate = 7; X.smooth(M, dt); X.apply(M); ucKok(M, v[0]); v[0].y += J.HIP * M.S; V.b.localToWorld(v[0]); v[1].set(0, -J.HIP * M.S, 0).applyQuaternion(r.quaternion); r.position.copy(v[0]).add(v[1]); if (V.own && V.landed && V.pos.y - V.lastG < .3 && !M.in) M.in = V === AR.cur() ? 1 : 2; r.updateMatrixWorld(true);
  }
  M.pos.copy(r.position); if (M.beamG) M.beamG.visible = M.beamHit.visible = false; if (M.B.pist) try { X.pistTick(M); } catch (e) {} try { X.hairTick(M, dt); } catch (e) {}
}
/* ayakta (meka) hâlin son düzeltmesi: dönüşüm, uçak bekleme, tekerlekten kalkış */
function post(M, dt) {
  if (M.srt === false && !M.uc) sirt(M, true);
  if (M.tr) { trTick(M, dt); return; } if (M.uc) ucTick(M, dt); if (M.ik > 0) { M.ik = Math.max(0, M.ik - dt / .8); if (M.ik > 0) dort(M, null, ss(M.ik)); else ekler(M, 0); }
}
function tick(dt) {
  if (!dt) return; for (let i = R.gone.length - 1; i >= 0; i--) { const o = R.gone[i], V = o.V; o.t += dt;
    if (o.k === 't') { const c = 1 - ss(o.t / .6); V.wheels.forEach(w => w.piv.scale.setScalar(Math.max(.001, c))); V.b.visible = false; if (o.t < .6) continue; }
    else { V.sp = Math.min(95, V.sp + 40 * dt); o.vy += 14 * dt; V.pos.x += Math.sin(V.h) * V.sp * dt; V.pos.z += Math.cos(V.h) * V.sp * dt; V.pos.y += o.vy * dt; V.pit = Math.min(.5, V.pit + dt * .3); V.rol += (-.5 - V.rol) * dt; V.br = 0; V.nit = true; AR.look(V, dt); if (o.t < 4.5) continue; }
    R.gone.splice(i, 1); AR.kill(V); }
  for (const V of A.own) if (V.id === 'dnu' && V.rb && !V.uc) { if (V === AR.cur()) { if (V.rb.in === 1) { V.rb.in = 0; ucakBirak(true); break; } } else if (V.rb.in || V !== AR.cur()) { const M = V.rb, p = M.pos.clone(); p.y = V.pos.y; A.own.splice(A.own.indexOf(V), 1); V.rb = null; V.uc = true; V.sp = Math.max(30, V.sp); R.gone.push({ V, t: 0, k: 'u', vy: 6 }); sil(M); const W = AR.newV('dnv', V.col, true, V.vid); AR.put(W, p.x, p.y, p.z, V.h); W.air = true; W.landed = false; A.own.push(W); break; } }   // havada inersen robot minibüse döner
  for (const M of MK.list) if (M.t.sari && M.st === 'arac' && !(A.own.some(V => V.rb === M) || [...A.rem.values()].some(V => V.rb === M))) { sil(M); break; }   // aracı kalmayan robot
  if (R.M && !MK.list.includes(R.M)) R.M = null; arayuz();
}
/* ---------- 🎥 geçişlerde kamera ---------- */
function cam(c, look, dt) { const b = R.bl; if (b) { b.t += dt; const e = ss(b.t / b.T); c.position.lerpVectors(b.c, c.position, e); look.lerpVectors(b.l, look, e); if (b.t >= b.T) R.bl = null; const g = X.gnd(c.position.x, c.position.z) + .6; if (c.position.y < g) c.position.y = g; c.lookAt(look); } R.pc.copy(c.position); R.pl.copy(look); }

/* ---------- 🌐 çok oyunculu: dönüşümü arkadaşlar da görsün ---------- */
function yolla(d, p, h) { if (mpOn()) try { G.mpSend({ t: 'gv', o: 'rb', i: R.vid, d, c: R.col, p: [p.x, p.y, p.z].map(x => Math.round(x * 100) / 100), h: Math.round(h * 100) / 100 }); } catch (e) {} }
function net(m, f) { const o = { d: m.d, p: V3(...m.p), h: m.h, c: m.c, t: G.elapsed }; if (m.d > 0) { R.rem[f] = o; const V = A.rem.get(f + ':' + m.i); if (V) { A.rem.delete(f + ':' + m.i); AR.kill(V); } } else for (const M of MK.list) if (M.remote === f && M.st === 'ghost' && M.t.sari && !M.tr) { trBas(M, -1, o.p, o.h); break; } }
function ghost(M, f, col) { M.col = col || SAR; const o = R.rem[f]; if (o && o.d > 0 && G.elapsed - o.t < 1.2) { delete R.rem[f]; M.pos.copy(o.p); M.h = o.h; trBas(M, 1, o.p, o.h); boya(M); } else { giy(M); boya(M); } }

/* ---------- ⌨️ tuşlar + 🖥️ düğmeler ---------- */
const does = { rob: () => { const V = AR.cur(); return !V ? false : V.id === 'dnv' ? robotOl() : V.id === 'dnw' ? tekerBirak() : V.id === 'dnu' ? ucakBirak() : false; }, mini: () => { if (own()) return minibusOl(); return does.rob() && minibusOl(); }, tek: () => { if (own()) return tekerOl(); return does.rob() && tekerOl(); }, uc: () => { if (own()) return ucakCagir(); return does.rob() && ucakCagir(); } };
const yap1 = k => { if (blok() || G.paused || G.dead) return; try { if (!does[k]()) return; } catch (e) { console.warn('robot', e); } };
function key(code) { if (blok()) return true; code = code.replace('Numpad', 'Digit'); const k = code === 'Digit0' ? 'mini' : code === 'Digit9' ? 'tek' : code === 'KeyX' ? 'uc' : ''; if (MA.VR.m >= 2 && k !== 'uc' || !k) return false; yap1(k); return true; }   // robotken
function vkey(V, code) { code = code.replace('Numpad', 'Digit'); const k = V.id === 'dnv' ? { Digit0: 'rob' } : V.id === 'dnw' ? { Digit0: 'mini', Digit9: 'rob', Digit8: 'uc' } : V.id === 'dnu' ? { Digit0: 'mini', Digit9: 'tek', KeyX: 'rob' } : {}; if (!k[code]) return false; yap1(k[code]); return true; }   // araç biçimindeyken
const BT = { rob: ['🤖', tt('Robot', 'Robot')], mini: ['🚐', tt('Sürüş modu', 'Drive mode')], tek: ['🛞', tt('Biçim al', 'Wheel form')], uc: ['✈️', tt('Uçur', 'Fly')], ayr: ['🤖', tt('Uçağı bırak', 'Drop plane')] };
const MOD = { dnv: [['rob', '0', tt('Robota dönüş', 'Become robot')]], robot: [['mini', '0'], ['tek', '9'], ['uc', 'X']], dnw: [['rob', '9', tt('Ayağa kalk', 'Stand up')], ['uc', '8'], ['mini', '0']], dnu: [['rob', 'X', tt('Uçağı bırak', 'Drop plane')], ['tek', '9'], ['mini', '0']] };
document.head.insertAdjacentHTML('beforeend', `<style>#rbBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:7;display:none;gap:8px;user-select:none;-webkit-user-select:none;touch-action:none}#rbBar.on{display:flex}#rbBar button{position:relative;min-width:96px;padding:7px 12px 7px;border-radius:14px;border:2px solid #22252b;background:linear-gradient(180deg,#ffd338,#ffb700);color:#17181b;font:900 13px/1.1 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;box-shadow:0 0 0 2px rgba(255,196,0,.8),0 4px 12px rgba(0,0,0,.45);touch-action:none}#rbBar i{font-style:normal;font-size:22px;line-height:1}#rbBar u{position:absolute;right:6px;top:4px;text-decoration:none;font:900 11px system-ui;background:#22252b;color:#ffd338;border-radius:6px;padding:1px 6px}body.touch #rbBar u{display:none}#rbBar.bek{opacity:.35;pointer-events:none}body.mechSari #mechHud{bottom:84px}body.touch #rbBar button{min-width:74px;padding:6px 8px;font-size:11px}body.touch #rbBar.m-dnv{bottom:calc(56px + env(safe-area-inset-bottom))}body.touch #rbBar.m-dnv button{flex-direction:row;gap:6px;padding:6px 12px}@media (max-width:760px) and (orientation:landscape){body.touch #rbBar.m-dnv{bottom:calc(84px + env(safe-area-inset-bottom))}}@media (orientation:portrait){body.touch #rbBar{bottom:calc(290px + env(safe-area-inset-bottom))}body.touch #rbBar.m-dnv{bottom:calc(334px + env(safe-area-inset-bottom))}body.touch #rbBar.m-robot{bottom:calc(322px + env(safe-area-inset-bottom))}body.touch.mechSari #mechHud{bottom:calc(386px + env(safe-area-inset-bottom))}}</style>`);
const BAR = document.createElement('div'); BAR.id = 'rbBar'; document.body.appendChild(BAR); for (const ev of ['mousedown', 'touchstart', 'click']) BAR.addEventListener(ev, e => e.stopPropagation()); BAR.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('button'); if (b) yap1(b.dataset.k); }); let son = ''; const arcF = document.getElementById('arcF');
function arayuz() {
  const V = AR.cur(), m = own() ? 'robot' : V && !V.pas && MOD[V.id] && !A.sade && !(G.touchMode && arcF && arcF.classList.contains('op')) ? V.id : '', bek = blok(), s = m + bek + !!G.touchMode; if (s === son) return; son = s; BAR.className = (m ? 'on m-' + m : '') + (bek ? ' bek' : ''); if (m) BAR.innerHTML = MOD[m].map(([k, t, ad]) => `<button type="button" data-k="${k}"><i>${BT[k][0]}</i>${ad || BT[k][1]}<u>${t}</u></button>`).join('');
}
function gizle() { if (!mpOn()) return; for (const M of MK.list) if (M.remote && M.t.sari && M.st === 'ghost') { const p = G.MP.players[M.remote]; if (p && p.av && p.av.holder) p.av.holder.visible = false; } }   // robot olan arkadaşın çöp adamı görünmez
window.__rob = { gizle, R, vis, inp, post, trTick, tick, cam, net, ghost, key, vkey, does, yap1, own, yap, giy, YER, TEK, HB, kes, k0: () => { const V = AR.cur(); return !!(own() || V && !V.pas && (AR.tf() || MOD[V.id])); } };
})();

/* 📱✈️ S.F.T · Telefon + uçak (ucak.js) — sehir.js yükler, window.__sx yoluyla bağlanır.
   Şehirde 📱 telefondan (F4) uçak çağır: gökten süzülüp yanındaki caddeye iner. V ile bin, uç:
   W/S tırman-dal · A/D dön · Shift gaz · Ctrl/Q yavaşla · Space füze · X patlat · V/E in (havadaysan paraşüt).
   Telefondan 🎮 uzaktan kumanda, 🤖 otomatik takip (seni izler, devlere/uzaylılara füze atar), 💥 uzaktan patlat. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a);
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), Q1 = new T.Quaternion(), E1 = new T.Euler(0, 0, 0, 'YXZ');
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built, A = () => G.AREAS.city, SH = () => window.__sehir || {};
const burst = (...a) => { try { SH().burst(...a); } catch (e) {} };
const PL = { g: null, st: 'off', p: new T.Vector3(), yaw: 0, pitch: 0, roll: 0, v: 0, thr: .5, keys: {}, mv: { p: 0, y: 0, t: 0 }, rc: false, auto: false, pilot: false, path: null, t: 0, cd: 0, msl: [], camP: new T.Vector3(), camL: new T.Vector3(), chute: 0, chuteM: null, coolT: 0, fireT: 0, prop: null, lights: [], snd: null, smoke: [] };
const busy = () => PL.pilot || PL.rc;
const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .45 }, o));
const GLOW = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });

/* ---------- ✈️ uçak modeli ---------- */
function model() {
  const g = new T.Group(), body = new T.Group(); g.add(body); const white = M(0xf7f9fc, { metalness: .35 }), blue = M(0x1565c0, { metalness: .3 }), grey = M(0x90a4ae, { metalness: .7, roughness: .3 }), dark = M(0x263238), glass = M(0x0d1b2a, { roughness: .05, metalness: .8 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = body) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; par.add(m); return m; };
  add(new T.CylinderGeometry(1.05, .9, 12, 18), white, 0, 1.9, 0, Math.PI / 2); add(new T.SphereGeometry(1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 1.9, 6, Math.PI / 2).scale.set(1, 1.6, 1);
  add(new T.ConeGeometry(.9, 3, 16), white, 0, 2.15, -7.4, -Math.PI / 2); for (const s of [-1, 1]) add(new T.BoxGeometry(.04, .28, 11), blue, s * 1.0, 1.55, -.3);
  add(new T.SphereGeometry(.75, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), glass, 0, 2.55, 5.4, .55).scale.set(1.2, .7, 1.6);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) add(new T.CircleGeometry(.17, 10), glass, s * 1.04, 2.15, 3.4 - i * 1.1, 0, s * Math.PI / 2);
  const wing = new T.Shape(); wing.moveTo(0, 1.6); wing.lineTo(8.6, -.8); wing.lineTo(8.6, -1.9); wing.lineTo(0, -1.8); wing.closePath(); const wg = new T.ExtrudeGeometry(wing, { depth: .22, bevelEnabled: false }); wg.rotateX(Math.PI / 2); const white2 = M(0xf7f9fc, { metalness: .35, side: T.DoubleSide });
  for (const s of [-1, 1]) { const w = add(wg, white2, 0, 1.45, 0); w.scale.x = s; add(new T.CylinderGeometry(.5, .42, 2.6, 14), grey, s * 3.4, .95, .6, Math.PI / 2); const ex = add(new T.CircleGeometry(.36, 14), GLOW(0xff8a3d), s * 3.4, .95, -.72, 0, Math.PI); ex.userData.ex = true; PL.lights.push(ex);
    const nl = add(new T.SphereGeometry(.13, 8, 6), GLOW(s < 0 ? 0x00e676 : 0xff1744), s * 8.5, 1.5, -1.2); PL.lights.push(nl); }
  const fin = new T.Shape(); fin.moveTo(0, 0); fin.lineTo(2.4, 0); fin.lineTo(2.9, 3.2); fin.lineTo(1.7, 3.2); fin.closePath(); const fg = new T.ExtrudeGeometry(fin, { depth: .18, bevelEnabled: false }); fg.rotateY(Math.PI / 2); const f = add(fg, blue, -.09, 2.6, -5.2); f.rotation.y = 0;
  for (const s of [-1, 1]) { const st = add(new T.BoxGeometry(3.6, .14, 1.3), white, s * 1.8, 2.5, -7.2); st.rotation.y = s * .15; }
  const strobe = add(new T.SphereGeometry(.15, 8, 6), GLOW(0xffffff), 0, 5.85, -7.6); PL.strobe = strobe;
  const gear = new T.Group(); body.add(gear); for (const [x, z] of [[0, 4.2], [-1.6, -.4], [1.6, -.4]]) { add(new T.CylinderGeometry(.06, .06, 1.1, 6), grey, x, .75, z, 0, 0, 0, gear); add(new T.CylinderGeometry(.32, .32, .25, 12), dark, x, .32, z, 0, 0, Math.PI / 2, gear); } PL.gear = gear;
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#1565c0'; x.font = 'bold 70px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SFT AIR ✈', 256, 52); const tt = new T.CanvasTexture(c); tt.colorSpace = T.SRGBColorSpace;
  for (const s of [-1, 1]) { const lb = new T.Mesh(new T.PlaneGeometry(4.2, .8), new T.MeshBasicMaterial({ map: tt, transparent: true })); lb.position.set(s * 1.07, 2.5, 1); lb.rotation.y = s * Math.PI / 2; body.add(lb); }
  const pilot = G.createStickman(0x263238); pilot.stick.scale.setScalar(.6); pilot.stick.position.set(0, 1.6, 5.2); body.add(pilot.stick); PL.pilotM = pilot.stick; pilot.stick.visible = false;
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); PL.body = body; return g;
}

/* ---------- 🔊 motor sesi ---------- */
function snd(on) { try { if (!PL.snd) { const C = new (window.AudioContext || window.webkitAudioContext)(), o = C.createOscillator(), o2 = C.createOscillator(), f = C.createBiquadFilter(), g = C.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = 70; o2.frequency.value = 141; f.type = 'lowpass'; f.frequency.value = 600; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(C.destination); o.start(); o2.start(); PL.snd = { C, o, o2, f, g }; }
  if (!on) PL.snd.g.gain.value = 0; } catch (e) {} }
function sndTick() { const S = PL.snd; if (!S) return; let gain = 0; if (PL.g && PL.st !== 'off' && PL.st !== 'park') { const d = PL.p.distanceTo(G.camera.position); gain = Math.min(.12, (.05 + PL.thr * .08) * Math.max(0, 1 - d / 500)); } S.g.gain.setTargetAtTime(gain, S.C.currentTime, .1); const fr = 60 + PL.v * 1.6 + PL.thr * 40; S.o.frequency.setTargetAtTime(fr, S.C.currentTime, .1); S.o2.frequency.setTargetAtTime(fr * 2.02, S.C.currentTime, .1); S.f.frequency.setTargetAtTime(400 + PL.v * 12, S.C.currentTime, .1); }

/* ---------- 📞 çağır: gökten iner ---------- */
function roadSpot(P) {   // oyuncuya en yakın, metro hattı olmayan cadde + iniş yönü
  const C = A(), lx = P.x - C.cx, lz = P.z - C.cz, roads = []; for (let k = 0; k <= 8; k++) roads.push(-280 + 70 * k);
  let best = null; for (const ax of ['x', 'z']) for (const r of roads) { if (Math.abs(r) === 140) continue; const d = Math.abs((ax === 'x' ? lz : lx) - r); if (!best || d < best.d) best = { ax, r, d }; }
  const along = best.ax === 'x' ? lx : lz, stop = Math.max(-230, Math.min(230, along)), sgn = stop > 0 ? -1 : 1;   // şehrin ortasından kenara doğru teker koyar
  const dir = best.ax === 'x' ? new T.Vector3(-sgn, 0, 0) : new T.Vector3(0, 0, -sgn), at = best.ax === 'x' ? new T.Vector3(C.cx + stop, 0, C.cz + best.r) : new T.Vector3(C.cx + best.r, 0, C.cz + stop);
  return { at, dir };
}
function call() {
  if (!inCity()) { G.showMsg('✈️ ' + adT('Uçak yalnızca şehirde iner'), 1.8); return; } if (PL.coolT > 0) { G.showMsg('⏳ ' + adT('Yeni uçak hazırlanıyor…'), 1.4); return; }
  if (PL.g && PL.st !== 'off') { G.showMsg('✈️ ' + adT('Uçağın zaten burada'), 1.4); return; }
  if (!PL.g) { PL.g = model(); } G.scene.add(PL.g); PL.g.visible = true; snd(true);
  approach(null); PL.rc = PL.auto = PL.pilot = false; PL.gear.visible = false;
  G.showMsg('📞 ' + adT('Uçak çağrıldı! Gökyüzüne bak ✈️'), 2.4); try { G.play('ui'); } catch (e) {} phone(false);
}
function approach(from) {   // 🛬 iniş yolu: (gökten ya da bulunduğu yerden) caddeye eğri
  const S = roadSpot(G.player.position), stop = S.at.clone().addScaledVector(S.dir, 12), td = stop.clone().addScaledVector(S.dir, -95), start = from ? from.clone() : td.clone().addScaledVector(S.dir, -560).setY(140), cp = td.clone().addScaledVector(S.dir, -280).setY(Math.min(70, start.y));
  PL.path = { start, cp, td, stop, dir: S.dir, dur: from ? Math.max(6, start.distanceTo(td) / 45) : 11, yaw0: from ? PL.yaw : Math.atan2(S.dir.x, S.dir.z) }; PL.st = 'call'; PL.t = 0; PL.v = 70; PL.thr = .5; if (!from) PL.yaw = PL.path.yaw0; PL.p.copy(start);
}
function callTick(dt) {
  const P = PL.path; PL.t += dt; const u = Math.min(1, PL.t / P.dur), e = u * (2 - u), a = 1 - e;
  if (u < 1) { PL.p.set(0, 0, 0).addScaledVector(P.start, a * a).addScaledVector(P.cp, 2 * a * e).addScaledVector(P.td, e * e); const gy = (() => { try { return G.groundAt(PL.p.x, PL.p.z, 300); } catch (er) { return 0; } })(); if (PL.p.y < gy) PL.p.y = gy;
    V1.set(0, 0, 0).addScaledVector(P.cp, 2 * a).addScaledVector(P.start, -2 * a).addScaledVector(P.td, 2 * e).addScaledVector(P.cp, -2 * e); const yT = Math.atan2(V1.x, V1.z); let dy = yT - PL.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); PL.yaw += dy * Math.min(1, dt * 2.5); PL.roll += (-Math.max(-.6, Math.min(.6, dy * 2)) - PL.roll) * Math.min(1, dt * 3);
    PL.pitch = Math.max(-.25, Math.min(.15, Math.atan2(V1.y, Math.hypot(V1.x, V1.z)))) + (u > .9 ? (u - .9) * 2 : 0); PL.v = 70 * (1 - u) + 38 * u; if (u > .6) PL.gear.visible = true; }
  else { PL.yaw = Math.atan2(P.dir.x, P.dir.z); const d = Math.max(0, V1.subVectors(P.stop, PL.p).dot(P.dir)); PL.v = Math.max(0, Math.min(PL.v, Math.sqrt(2 * 7 * d))); PL.p.addScaledVector(P.dir, PL.v * dt); PL.p.y = groundY(PL.p); PL.pitch *= .9; PL.roll = 0; if (PL.v < .3) { PL.st = 'park'; PL.v = 0; PL.thr = 0; G.showMsg('🛬 ' + adT('Uçağın indi! Yanına git, V: bin'), 2.4); ui(); } if (PL.t - P.dur < .1 && !P.thud) { P.thud = 1; try { G.shake = Math.max(G.shake, .3); } catch (er) {} burst(PL.p.x, .3, PL.p.z, 14, 4, [0xcfd8dc, 0x9e9e9e], .9); } }
}
const groundY = p => { try { return G.groundAt(p.x, p.z, p.y + 3); } catch (e) { return 0; } };

/* ---------- 🕹️ uçuş ---------- */
function board() { if (PL.st !== 'park' && PL.st !== 'fly') return; PL.pilot = true; PL.rc = false; PL.auto = false; PL.st = 'fly'; PL.thr = 0; G.player.visible = false; PL.pilotM.visible = true; G.yaw = PL.yaw + Math.PI; G.pitch = .3; G.showMsg('🛫 ' + adT('Baktığın yöne uçar · Gaz: Shift · Tırman: W · Dön: A/D · Füze: Space · In: V'), 3.4); PL.camP.copy(G.camera.position); ui(); snd(true); for (const k in G.keys) G.keys[k] = false; }
function exitPlane() {
  if (!PL.pilot) return; PL.pilot = false; G.player.visible = true; PL.pilotM.visible = false; const P = G.player.position, f = fwd(V1), air = PL.p.y - groundY(PL.p) > 4;
  if (air) { P.copy(PL.p).addScaledVector(UP, -2.5); PL.chute = 9; try { G.vel.set(f.x * 6, -2, f.z * 6); } catch (e) {} G.showMsg('🪂 ' + adT('Paraşütle atladın!'), 2); PL.st = 'drift'; }
  else { const sd = V2.set(Math.cos(PL.yaw), 0, -Math.sin(PL.yaw)); P.copy(PL.p).addScaledVector(sd, 5); P.y = groundY(P) + .1; try { G.vel.set(0, 0, 0); } catch (e) {} PL.st = 'park'; PL.v = 0; G.showMsg('🚶 ' + adT('Uçaktan indin'), 1.4); }
  ui();
}
const fwd = out => out.set(Math.sin(PL.yaw) * Math.cos(PL.pitch), Math.sin(PL.pitch), Math.cos(PL.yaw) * Math.cos(PL.pitch));
function flyTick(dt, ctrl) {
  const K = PL.keys, m = PL.mv; let pi = 0, yi = 0, ti = 0;
  if (ctrl) { pi = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + m.p; yi = (K.KeyA || K.ArrowLeft ? 1 : 0) - (K.KeyD || K.ArrowRight ? 1 : 0) + m.y; ti = (K.ShiftLeft || K.ShiftRight ? 1 : 0) - (K.ControlLeft || K.ControlRight || K.KeyQ ? 1 : 0) + m.t; }
  else if (PL.st === 'drift') { pi = -.25; }
  yi = G.slowSt(PL, yi, dt); let bk = null; if (ctrl) { G.yaw += yi * dt * 1.5; G.pitch = Math.max(-.55, Math.min(1.2, G.pitch - pi * dt * .8)); let e = G.yaw + Math.PI - PL.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); yi = Math.max(-1, Math.min(1, e * 1.9)); bk = Math.max(-1, Math.min(.85, .3 - G.pitch)); pi = bk > .06 ? 1 : bk < -.06 ? -1 : 0; }   // 👀 baktığın yöne uçar
  const gy = groundY(PL.p), onG = PL.p.y - gy < .4; PL.thr = Math.max(0, Math.min(1, PL.thr + ti * dt * .6)); const tv = onG ? PL.thr * 60 : 22 + PL.thr * 68;
  PL.v += Math.max(-12, Math.min(9, (tv - PL.v) * .6)) * dt; if (onG && !pi) PL.v *= Math.exp(-(PL.thr < .05 ? 1.2 : .05) * dt);
  const lift = Math.min(1, Math.max(0, (PL.v - 24) / 16)); PL.yaw += yi * dt * (onG ? .9 : 1.1) * (onG ? Math.min(1, PL.v / 6) : 1); PL.roll += ((onG ? 0 : -yi * .7) - PL.roll) * Math.min(1, dt * 3);
  let tp = bk != null ? (pi ? bk : 0) * lift : pi * .5 * lift; if (bk != null && !onG && PL.p.y - gy < 16) tp = Math.max(tp, -.05 - (PL.p.y - gy) * .012); if (!onG && lift < .6) tp = Math.min(tp, -.2 * (1 - lift)); if (onG && pi <= 0) tp = 0; PL.pitch += (tp - PL.pitch) * Math.min(1, dt * 2.2);
  fwd(V1); PL.p.addScaledVector(V1, PL.v * dt); if (PL.p.y < gy) PL.p.y = gy; if (PL.p.y > 420) PL.p.y = 420; PL.gear.visible = PL.p.y - gy < 25;
  // 💥 çarpma: bina / yer
  if (hitBld(PL.p) || (!onG && PL.p.y - gy < .5 && (PL.pitch < -.18 || PL.v > 55))) { boom(true); return; }
  if (onG && PL.v < .5 && PL.st === 'drift') { PL.st = 'park'; }
  if (ctrl && (K.Space || m.fire) && PL.fireT <= 0) { PL.fireT = .35; missile(); }
  const C = A(); if (Math.hypot(PL.p.x - C.cx, PL.p.z - C.cz) > 1500) { PL.yaw += dt * 1.4; }
}
function hitBld(p) { if (!inCity()) return false; let L = []; try { L = G.cyBldAt(p.x, p.z, 1.5); } catch (e) {} for (const k of L) { const b = G.CITY.bld[k]; if (!b.dead && b[4] > p.y + .5) return true; } return false; }
function autoTick(dt) {   // 🤖 sahibini izler, devlere / uzaylılara füze atar
  const P = G.player.position, t = G.elapsed, gy = groundY(PL.p); const want = V2.set(P.x + Math.cos(t * .35) * 55, Math.max(gy, P.y) + 48, P.z + Math.sin(t * .35) * 55);
  if (PL.st === 'park') { PL.st = 'fly'; PL.thr = 1; } const to = V3.subVectors(want, PL.p), d = to.length(), yawT = Math.atan2(to.x, to.z); let dy = yawT - PL.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  const onG = PL.p.y - gy < .4; PL.thr = 1; PL.v += ((onG ? 60 : Math.min(70, 26 + d * .25)) - PL.v) * Math.min(1, dt * .8);
  if (!onG || PL.v > 30) { PL.yaw += Math.max(-1, Math.min(1, dy * 1.5)) * dt; PL.roll += (-Math.max(-.7, Math.min(.7, dy * 1.2)) - PL.roll) * Math.min(1, dt * 2); }
  const pT = Math.max(-.35, Math.min(.45, Math.atan2(want.y - PL.p.y, Math.hypot(to.x, to.z)) * 1.2)); PL.pitch += ((onG && PL.v < 30 ? 0 : pT) - PL.pitch) * Math.min(1, dt * 1.5);
  fwd(V1); PL.p.addScaledVector(V1, PL.v * dt); if (PL.p.y < gy) PL.p.y = gy; PL.gear.visible = PL.p.y - gy < 25;
  if (hitBld(PL.p)) { PL.p.y += 30 * dt; PL.pitch = .4; } if (hitBld(PL.p)) { boom(true); return; }
  PL.cd -= dt; if (PL.cd <= 0 && PL.p.y - gy > 20) { PL.cd = 2.4; let L = []; try { L = SH().targets ? SH().targets() : []; } catch (e) {} let b = null, bd = 320; for (const q of L) { const dd = q.p.distanceTo(PL.p); if (dd < bd) { bd = dd; b = q; } } if (b) { missile(b); if (!PL.saidAtk) { PL.saidAtk = 1; G.showMsg('🤖 ' + adT('Uçağın saldırıyor!'), 1.6); } } }
}

/* ---------- 🚀 füze + 💥 patlama ---------- */
const mslGeo = new T.CylinderGeometry(.12, .12, 1.4, 8).rotateX(Math.PI / 2), mslMat = M(0xeceff1, { metalness: .6 }), flameM = GLOW(0xffab40);
function missile(tgt) { const m = new T.Mesh(mslGeo, mslMat), fl = new T.Mesh(new T.ConeGeometry(.16, .7, 8).rotateX(-Math.PI / 2), flameM); fl.position.z = -1; m.add(fl); fwd(V1); const side = (PL.msl.length % 2 ? 1 : -1) * 2.4; m.position.copy(PL.p).add(V2.set(Math.cos(PL.yaw) * side, .9, -Math.sin(PL.yaw) * side)); G.scene.add(m);
  const v = V1.clone().multiplyScalar(PL.v + 75); PL.msl.push({ m, v, t: 0, tgt }); try { G.play('shoot', { gain: .5 }); } catch (e) {} }
function mslTick(dt) {
  for (let i = PL.msl.length - 1; i >= 0; i--) { const s = PL.msl[i]; s.t += dt; if (s.tgt) { V1.copy(s.tgt.p).setY(s.tgt.p.y + s.tgt.h * .55).sub(s.m.position); const sp = s.v.length(); s.v.lerp(V1.normalize().multiplyScalar(sp), Math.min(1, dt * 4)); }
    s.m.position.addScaledVector(s.v, dt); s.m.lookAt(V2.copy(s.m.position).add(s.v)); if (Math.random() < .6) burst(s.m.position.x, s.m.position.y, s.m.position.z, 1, .6, [0xbdbdbd, 0xffcc80], .7, -.2);
    let hit = s.t > 4 || s.m.position.y < groundY(s.m.position) + .2 || hitBld(s.m.position); if (!hit) { let L = []; try { L = SH().targets ? SH().targets() : []; } catch (e) {} for (const q of L) if (Math.hypot(q.p.x - s.m.position.x, q.p.z - s.m.position.z) < q.r + 1.5 && s.m.position.y > q.p.y && s.m.position.y < q.p.y + q.h + 1) { hit = true; break; } }
    if (hit) { explode(s.m.position, 9, 700); G.scene.remove(s.m); PL.msl.splice(i, 1); } }
}
function explode(p, r, dmg) { const x = p.x, y = p.y, z = p.z; try { G.cyBlast(x, y, z, r, dmg); } catch (e) {} try { SH().blast(x, y, z, r, dmg); } catch (e) {} burst(x, y, z, 30, r * 1.3, [0xffd54f, 0xff7043, 0xff3d00, 0x616161], 1.4, .3); burst(x, y, z, 14, r * .6, [0x424242, 0x757575], 2.4, -.15);
  try { const d = G.camera.position.distanceTo(p); G.shake = Math.max(G.shake, Math.max(0, 1.4 - d / 120)); G.play('boom', { gain: Math.max(.2, 1 - d / 300) }); } catch (e) {} try { SH().ring && SH().ring(new T.Vector3(x, y, z), r * 1.5); } catch (e) {} }
function boom(crash) {
  if (!PL.g || PL.st === 'off') return; const p = PL.p.clone(); if (PL.pilot) { exitPlane(); G.player.position.copy(p).add(V1.set(0, 14, 0)); PL.chute = 10; }
  explode(p, 18, 2600); for (let k = 0; k < 3; k++) setTimeout(() => explode(p.clone().add(V1.set(R(-6, 6), R(0, 4), R(-6, 6))), 9, 600), 180 + k * 220);
  PL.st = 'off'; PL.rc = PL.auto = false; PL.g.visible = false; G.scene.remove(PL.g); PL.coolT = 6; G.showMsg(crash ? '💥 ' + adT('Uçak düştü!') : '💥 ' + adT('Uçak patlatıldı!'), 2); ui(); snd(false);
  try { G.cyNews(adT('🔥 Şehirde uçak kazası! İtfaiye yolda.')); } catch (e) {}
}

/* ---------- 🎥 kamera ---------- */
function cam(c) {
  if (!PL.g || PL.st === 'off' || !(PL.pilot || PL.rc)) return null; const yw = G.yaw, pt = G.pitch, back = V2.set(Math.sin(yw) * Math.cos(pt), Math.sin(pt), Math.cos(yw) * Math.cos(pt)).multiplyScalar(25).add(PL.p), gy = groundY(back); if (back.y < gy + 2) back.y = gy + 2;
  PL.camP.lerp(back, 1 - Math.exp(-14 * (G.dtLast || .016))); c.position.copy(PL.camP); PL.camL.copy(PL.p).add(V3.set(0, 2.4, 0)); c.lookAt(PL.camL); return PL.camL;
}

/* ---------- ⏱️ her kare ---------- */
function tick(dt, ic) {
  PL.coolT -= dt; PL.fireT -= dt; G.dtLast = dt; if (!ic) { if (PL.pilot) exitPlane(); if (PL.g && PL.st !== 'off') { PL.st = 'off'; PL.g.visible = false; G.scene.remove(PL.g); snd(false); } $('ucPh').style.display = 'none'; return; } $('ucPh').style.display = G.giant || (window.__daire && __daire.on()) ? 'none' : 'block';
  if (PL.chute > 0) { PL.chute -= dt; const onG = G.player.position.y - groundY(G.player.position) < .3; if (!PL.chuteM) { PL.chuteM = new T.Mesh(new T.SphereGeometry(2.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xff7043, { side: T.DoubleSide })); G.scene.add(PL.chuteM); } PL.chuteM.visible = !onG; PL.chuteM.position.copy(G.player.position).add(V1.set(0, 4.2, 0)); try { if (!onG && G.vel.y < -5) G.vel.y = -5; } catch (e) {} if (onG || PL.chute <= 0) { PL.chute = 0; PL.chuteM.visible = false; } }
  mslTick(dt); sndTick();
  if (!PL.g || PL.st === 'off') return;
  if (PL.st === 'call') callTick(dt); else if (PL.auto) autoTick(dt); else if (PL.st === 'fly' || PL.st === 'drift') flyTick(dt, PL.pilot || PL.rc);
  if (PL.st === 'off') return;
  PL.g.position.copy(PL.p); E1.set(-PL.pitch, PL.yaw, PL.roll, 'YXZ'); PL.g.quaternion.setFromEuler(E1);
  const t = G.elapsed; PL.strobe.visible = (t * 1.3) % 1 < .12; for (const l of PL.lights) if (l.userData.ex) l.scale.setScalar(.6 + PL.thr * .6 + Math.random() * .1);
  if (PL.pilot) { const P = G.player.position; P.copy(PL.p).add(V1.set(0, 1.2, 0)); try { G.vel.set(0, 0, 0); } catch (e) {} }
  if (PL.v > 30 && Math.random() < .3) { const s = V1.set(-Math.sin(PL.yaw), 0, -Math.cos(PL.yaw)).multiplyScalar(9).add(PL.p); burst(s.x, s.y + 1.4, s.z, 1, .5, [0xffffff], 1.2, -.05); }
}
function prompt() { if (!PL.g || PL.pilot || PL.rc || G.giant) return null; if (PL.st !== 'park') return null; const P = G.player.position; if (P.distanceTo(PL.p) > 10) return null; return [(G.touchMode ? '👆 ' : 'V — ') + '✈️ ' + adT('Uçağa bin'), () => board()]; }

/* ---------- 📱 telefon ---------- */
function phone(on) { const el = $('ucPanel'); if (on === undefined) on = el.style.display !== 'block'; el.style.display = on ? 'block' : 'none'; if (on) { ui(); if (document.pointerLockElement) document.exitPointerLock(); try { G.play('ui'); } catch (e) {} } }
function ui() {
  const el = $('ucApps'); if (!el) return; const have = PL.g && PL.st !== 'off', A2 = [['call', '✈️', 'Uçak çağır', !have], ['board', '🛫', 'Uçağa bin', have && PL.st === 'park' && !PL.pilot], ['rc', '🎮', PL.rc ? 'Kumandayı bırak' : 'Uzaktan kumanda', have && !PL.pilot], ['auto', '🤖', PL.auto ? 'Takibi kapat' : 'Otomatik takip', have && !PL.pilot], ['boom', '💥', 'Uzaktan patlat', have], ['gone', '👋', 'Uçağı gönder', have && !PL.pilot]];
  el.innerHTML = A2.filter(a => a[3]).map(([k, ic, t]) => `<button data-u="${k}"><b>${ic}</b><small>${adT(t)}</small></button>`).join('') || `<div class="ucE">${adT('Yeni uçak hazırlanıyor…')}</div>`;
  $('ucFly').style.display = (PL.pilot || PL.rc) ? 'grid' : 'none';
}
function app(k) {
  if (k === 'call') call(); else if (k === 'board') { if (G.player.position.distanceTo(PL.p) > 14) { G.showMsg('🚶 ' + adT('Önce uçağın yanına git'), 1.4); return; } board(); phone(false); }
  else if (k === 'rc') { PL.rc = !PL.rc; PL.auto = false; if (PL.rc) { G.yaw = PL.yaw + Math.PI; G.pitch = .3; if (PL.st === 'park') PL.st = 'fly'; PL.camP.copy(G.camera.position); G.showMsg('🎮 ' + adT('Uzaktan kumanda: W/S A/D Shift Space · Esc: bırak'), 3); phone(false); } }
  else if (k === 'auto') { PL.auto = !PL.auto; PL.rc = false; PL.saidAtk = 0; G.showMsg(PL.auto ? '🤖 ' + adT('Uçak seni takip ediyor') : '🤖 ' + adT('Takip kapandı — uçak süzülüyor'), 2); if (!PL.auto && (PL.st === 'fly' || PL.st === 'drift') && !PL.pilot) approach(PL.p); }
  else if (k === 'boom') boom(false); else if (k === 'gone') { PL.st = 'off'; PL.rc = PL.auto = false; PL.g.visible = false; G.scene.remove(PL.g); snd(false); G.showMsg('👋 ' + adT('Uçak üsse döndü'), 1.4); }
  ui();
}
document.head.insertAdjacentHTML('beforeend', `<style>#ucPh{position:fixed;right:10px;top:calc(46% + env(safe-area-inset-top));z-index:22;display:none;width:44px;height:44px;border-radius:14px;border:1px solid #fff4;background:#101820cc;font-size:22px;cursor:pointer}
#ucPanel{position:fixed;right:62px;top:28%;z-index:45;display:none;width:220px;padding:14px 12px 18px;border-radius:30px;border:6px solid #1c1c1e;background:linear-gradient(160deg,#1e3c72,#2a5298 60%,#6a3093);box-shadow:0 12px 40px #000a;color:#fff;font:13px system-ui}
#ucPanel .ucT{display:flex;justify-content:space-between;font:700 12px system-ui;opacity:.9;margin:0 4px 10px}#ucApps{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
#ucApps button{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:#ffffff22;color:#fff;border-radius:16px;padding:8px 2px;cursor:pointer;font:600 10px system-ui}#ucApps b{font-size:24px}.ucE{grid-column:1/4;text-align:center;opacity:.8;padding:20px 0}
#ucFly{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:44;display:none;grid-template-columns:repeat(4,50px);gap:6px}#ucFly button{height:50px;border-radius:12px;border:1px solid #fff4;background:#0d1b2acc;color:#fff;font:700 18px system-ui}</style>`);
document.body.insertAdjacentHTML('beforeend', `<button id="ucPh" title="F4">📱</button><div id="ucPanel"><div class="ucT"><span>📶 SFT</span><span>🔋 100%</span></div><div id="ucApps"></div></div>
<div id="ucFly"><button data-f="up">⬆️</button><button data-f="dn">⬇️</button><button data-f="l">⬅️</button><button data-f="r">➡️</button><button data-f="gas">⏩</button><button data-f="brk">⏪</button><button data-f="fire">🚀</button><button data-f="out">🚪</button></div>`);
for (const id of ['ucPh', 'ucPanel', 'ucFly']) for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) $(id).addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('ucPh').addEventListener('click', () => phone()); $('ucApps').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) app(b.dataset.u); });
for (const ev of ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) $('ucFly').addEventListener(ev, e => { const b = e.target.closest('[data-f]'); if (!b) return; const on = ev === 'pointerdown' ? 1 : 0, k = b.dataset.f, m = PL.mv;
  if (k === 'up') m.p = on; if (k === 'dn') m.p = -on; if (k === 'l') m.y = on; if (k === 'r') m.y = -on; if (k === 'gas') m.t = on; if (k === 'brk') m.t = -on; if (k === 'fire') m.fire = on; if (k === 'out' && on) { if (PL.pilot) exitPlane(); else { PL.rc = false; ui(); } } });
addEventListener('keydown', e => {
  if (e.code === 'F4' && G.started && inCity()) { e.preventDefault(); e.stopImmediatePropagation(); phone(); return; }
  if (!(PL.pilot || PL.rc)) return; if (e.target && e.target.matches && e.target.matches('input,textarea')) return; e.stopImmediatePropagation(); if (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow')) e.preventDefault(); PL.keys[e.code] = true; if (e.repeat) return;
  if (e.code === 'KeyX') boom(false); else if (e.code === 'KeyV' || e.code === 'KeyE') { if (PL.pilot) exitPlane(); } else if (e.code === 'Escape') { if (PL.rc) { PL.rc = false; ui(); } else if (PL.pilot) exitPlane(); }
}, true);
addEventListener('keyup', e => { PL.keys[e.code] = false; if (PL.pilot || PL.rc) e.stopImmediatePropagation(); }, true);
try { const cat = G.ADM_LIST.find(c => c[0] === '🏙️ Şehir'); if (cat) cat[2].push(['uc_call', '✈️', 'Uçak çağır (telefon)', 'Call a plane', () => { PL.coolT = 0; call(); }]); } catch (e) {}
(window.__sx = window.__sx || []).push({ tick, cam, prompt });
window.__ucak = { PL, call, board, exitPlane, boom, phone, app, busy };
})(window.__sftG);

/* 🦍 S.F.T · Goril (goril.js) — Ayarlar → 🧸 Karakter → 🦍 Goril seçilince kollarla hareket sistemi çalışır.
   Bacakla yürümezsin: ellerin yere, duvara, tavana değince tutunur; tutunan eli iterek gövdeni ters yöne atarsın.
   Yere bastırıp geri çek: ileri · iki elle aşağı bastır, bırak: zıpla · duvarda yukarı uzanıp aşağı çek: tırman · eli savurup bırak: fırla.
   📷 Kamerayla oyna: kamera bedenini (omuz, dirsek, bilek) görür, sanal kolların seninkini izler · başını sağa-sola eğ: dön · iki kolunu birden aşağı vur: zıpla
   (görüntü cihazında kalır, hiçbir yere gönderilmez; beden göremezse el izlemeye, o da yoksa hareket algılamaya geçer).
   Kamera yoksa: W A S D / joystick ile eller kendiliğinden yere vurup çeker · fare tuşu basılıyken o el fareyle oynar (aşağı sürükle: bastır).
   Görünüş bu oyuna özgü: çöp adam tarzı, uzun kollu goril. index.html bunu yükler; oyunun değişkenlerine window.__sftG (G) ile erişir. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), CL = (v, a, b) => Math.max(a, Math.min(b, v));
const HEAD_H = 1.08, ARM = 1.78, HR = .1, UA = .86, FA = .92, FOV = 88;   // 💪 kollar uzun (eskiden 0,64 + 0,68)
const GAIN = 2, REST = [.4, -1.1, .85], STRETCH = 6;   // 🤸 kolu dümdüz öne uzatınca kol 6 m'ye kadar uzar ve değdiği yeri tutar
   // 📷 kameradaki kol hareketi oyuna 2 katı yansır (dinlenme yerinin çevresinde büyütülür)
const TURNS = [[1, 'Normal', 'Normal'], [2, 'Hızlı', 'Fast'], [3.2, 'Çok hızlı', 'Very fast']];   // 🔄 başla dönüş hızı (HUD tuşu)
const MPV = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const MODELS_POSE = ['models/pose_landmarker_lite.task', 'https://cdn.jsdelivr.net/gh/buketkbrn-pixel/sft-oyun@main/models/pose_landmarker_lite.task', 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'];
const MODELS = ['models/hand_landmarker.task', 'https://cdn.jsdelivr.net/gh/buketkbrn-pixel/sft-oyun@main/models/hand_landmarker.task', 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'];
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const SW = V3(), SW0 = V3();   // uzayan kol için geçici vektörler
const GR = { fv: V3(), wn: V3(), ts: (() => { try { const v = +localStorage.getItem('sftGorTurn'); return v >= 0 && v < 3 && localStorage.getItem('sftGorTurn') != null ? v : 1; } catch (e) { return 1; } })(), on: false, fp: true, H: V3(), V: V3(), prev: V3(), last: V3(), area: null, ph: 0, jump: 0, jumpHit: false, spPrev: false, mb: [false, false], ly: 0, lp: 0, ground: false, prevEq: null, tapT: 0, M: null, tried: false, vh: [], wasC: false, camJump: false };
const F = V3(), Rt = V3(), UP = V3(0, 1, 0), TMP = V3(), TMP2 = V3(), TMP3 = V3(), CORR = V3(), CNEW = V3(), PEN = V3(), SP = V3();
const hands = [-1, 1].map(side => ({ side, loc: V3(side * .4, -1.1, .85), tgt: V3(), pos: V3(), n: V3(0, 1, 0), c: false, man: V3(), cam: V3(side * .4, -1.1, .85), camRaw: V3(), camT: 0 }));
function basis() { const y = G.yaw; F.set(-Math.sin(y), 0, -Math.cos(y)); Rt.set(Math.cos(y), 0, -Math.sin(y)); }
const toWorld = (loc, out) => out.copy(GR.H).addScaledVector(Rt, loc.x).addScaledVector(UP, loc.y).addScaledVector(F, loc.z);
const shoulder = (h, out) => out.copy(GR.H).addScaledVector(Rt, h.side * .22).addScaledVector(UP, -.3);

/* ---------- 🧱 katılar: küre (p, r) bir yerin içindeyse dışarı itme ---------- */
let NB = [], NBt = 0; const NBc = V3(1e9, 0, 0);
function nearby(dt) {   // yalnızca yakındaki engeller (her kare binlerce engeli taramamak için)
  NBt -= dt; const H = GR.H; if (NBt > 0 && Math.abs(H.x - NBc.x) < 2.5 && Math.abs(H.z - NBc.z) < 2.5) return;
  NBt = .35; NBc.copy(H); NB = [];
  for (const o of G.obstacles) { if (o.pass) continue; const e = (o.box ? Math.max(o.hx, o.hz) : (o.r || .5)) + 7; if (Math.abs(o.x - H.x) < e && Math.abs(o.z - H.z) < e) NB.push(o); }
}
function solidPush(p, r, out) {
  out.set(0, 0, 0); SP.copy(p); let hit = false;
  const g = G.groundAt(SP.x, SP.z, SP.y + r * .5);
  if (SP.y - r < g) { const d = g - (SP.y - r); SP.y += d; out.y += d; hit = true; }
  for (const o of NB) {
    if (o.pass) continue;
    const ex = (o.box ? o.hx : (o.r || .5)) + r, ez = (o.box ? o.hz : (o.r || .5)) + r, dx = SP.x - o.x, dz = SP.z - o.z;
    if (dx > ex || dx < -ex || dz > ez || dz < -ez) continue;
    const top = o.stand ? o.h : o.top, bot = o.tb != null ? o.tb : (o.y0 !== undefined ? o.y0 : -1e9);
    if (!(top > -1e8) || SP.y - r >= top || SP.y + r <= bot) continue;
    let side, nx = 0, nz = 0;
    if (o.box) { const px = ex - Math.abs(dx), pz = ez - Math.abs(dz); if (px < pz) { side = px; nx = Math.sign(dx) || 1; } else { side = pz; nz = Math.sign(dz) || 1; } }
    else { const d = Math.hypot(dx, dz); side = (o.r || .5) + r - d; if (side <= 0) continue; nx = d > 1e-4 ? dx / d : 1; nz = d > 1e-4 ? dz / d : 0; }
    const up = top - (SP.y - r), dn = bot > -1e8 ? (SP.y + r) - bot : 1e9;
    if (up <= side && up <= dn) { SP.y += up; out.y += up; }
    else if (dn <= side) { SP.y -= dn; out.y -= dn; }
    else { SP.x += nx * side; SP.z += nz * side; out.x += nx * side; out.z += nz * side; }
    hit = true;
  }
  return hit ? out : null;
}

/* ---------- ✋ ellerin istenen yeri (yerel: x sağ, y yukarı, z ileri) ---------- */
function autoLoc(h, i, mv, dx, dz, run, wallD, out) {
  out.set(h.side * .4, -1.1, .85);
  if (GR.jump > 0) return out.set(h.side * .38, -1.7, .7);   // iki elle yere vur
  if (mv < .1) return out;
  const u = ((GR.ph + (i ? .5 : 0)) % 1 + 1) % 1, L = run ? .96 : .73;   // uzun kollarla daha uzun adım
  if (wallD) {   // 🧗 duvarda: yukarı uzan, aşağı çek
    const z = wallD - .03;   // el duvarın yüzeyinde (içine bastırmaz: gövde duvardan itilmez)
    if (u < .55) { const k = u / .55; return out.set(h.side * .34, .6 - 1.3 * k, z); }
    const k = (u - .55) / .45; return out.set(h.side * .42, -.7 + 1.3 * k, z - .4 * Math.sin(k * Math.PI));
  }
  if (u < .55) { const k = u / .55, s = L - 2 * L * k; return out.set(h.side * .4 + dx * s, -1.14, .7 + dz * s); }   // yere bas, geri it → gövde ileri
  const k = (u - .55) / .45, s = -L + 2 * L * k; return out.set(h.side * .4 + dx * s, -1.14 + .55 * Math.sin(k * Math.PI), .7 + dz * s);   // kaldır, öne savur
}
function wallAhead() {   // önünde (bakış yönünde) duvar var mı: 1,4 m içinde
  for (let d = .35; d <= 1.4; d += .15) { TMP3.copy(GR.H).addScaledVector(F, d); TMP3.y -= .3; if (solidPush(TMP3, .04, PEN) && Math.abs(PEN.y) < .02) return d; }
  return 0;
}

/* ---------- 🦍 Gorilla Tag yürüyüşü: sıradaki el öne uzanır → yere şaplak atıp tutunur → gövdeyi geri çekişle fırlatır → havada süzülürken öteki el uzanır ---------- */
const GA = { i: 0, pull: false, v: 0, w: 0, s: 0, y: -1.2, t: 0 };
function gait(dt, dx, dz, run) {
  const L = run ? .95 : .7, a = hands[GA.i], b = hands[1 - GA.i], put = (h, s, y) => h.loc.set(h.side * .34 + dx * s, y, .12 + dz * s), vT = run ? 7.2 : 4; GA.t += dt;
  if (!GA.pull && a.c && a.n.y > .5) {   // ✋ değdi: gövdenin o anki hızıyla çekmeye başlar (durup sarsılmaz)
    const X = a.pos.x - GR.H.x, Z = a.pos.z - GR.H.z, lx = X * Rt.x + Z * Rt.z, lz = X * F.x + Z * F.z; GA.pull = true; GA.t = 0; GA.s = (lx - a.side * .34) * dx + (lz - .12) * dz; GA.y = a.pos.y - GR.H.y; GA.v = CL((GR.fv.x * Rt.x + GR.fv.z * Rt.z) * dx + (GR.fv.x * F.x + GR.fv.z * F.z) * dz, 1.2, vT * 1.05); GA.w = CL(GR.fv.y, -1.5, 0);
  }
  if (GA.pull) {
    GA.v = Math.min(vT, GA.v + (run ? 34 : 17) * dt); GA.w += ((run ? 2 : 1.2) - GA.w) * Math.min(1, dt * 10); GA.s -= GA.v * dt; GA.y = CL(GA.y - GA.w * dt, -1.62, -.72); put(a, GA.s, GA.y);
    const k = CL(1 - (GA.s + L * .85) / (L * 1.85), 0, 1); put(b, -L * .8 + L * 1.7 * k, -.62 + .28 * Math.sin(k * Math.PI));   // öteki el havadan öne savrulur
    if (GA.s < -L * .85 || !a.c && GA.t > .05) { a.c = false; GA.pull = false; GA.i = 1 - GA.i; GA.t = 0; }
  } else { put(a, L, GR.V.y > .6 && GA.t < .22 ? -.75 : -1.3 - Math.min(.3, Math.max(0, GA.t - .5))); const k = Math.min(1, GA.t / .3); put(b, -L * .85 + L * 1.1 * k, -1 + .5 * Math.sin(k * Math.PI)); }   // havada: öndeki el yeri bekler
}
/* ✋ parmakla / fareyle el: aşağı kaydır = yere bas ve geri çek (ileri fırlarsın) · yukarı kaydır = el havadan öne uzanır */
const PAD = [0, 1].map(() => ({ on: false, p: 0, q: 0, v: 0, d: 1 }));
function padLoc(h, P, dt) {
  const v = (P.p - (P.l == null ? P.p : P.l)) / Math.max(dt, 1e-3); P.l = P.p; P.v = P.v * .5 + v * .5; if (P.v > .5) P.d = 1; else if (P.v < -.5) P.d = -1; const t = (P.p + 1) / 2;
  h.loc.set(h.side * .38 + P.q * .7, P.d > 0 ? -1.22 - .34 * CL((t - .55) / .45, 0, 1) + .5 * CL((.18 - t) / .18, 0, 1) : -.6 + .75 * CL((.3 - t) / .3, 0, 1), 1.4 - 2.05 * t);
}

/* ---------- ⚙️ fizik ---------- */
function step(dt) {
  const H = GR.H, V = GR.V; GR.prev.copy(H);
  const anyC = hands.some(h => h.c);
  const camM = hands.some(h => h.camT > 0);   // 📷 kamerayla oynarken eski ayarlar · değilse Gorilla Tag: yerçekimi 9,8, havada fren yok
  if (!anyC) { V.y -= (camM ? 13 : 9.8) * dt; if (camM) V.multiplyScalar(Math.exp(-.15 * dt)); }
  if (V.y < -30) V.y = -30;
  H.addScaledVector(V, dt);
  CORR.set(0, 0, 0); CNEW.set(0, 0, 0); let nc = 0, nn = 0;
  for (const h of hands) {
    const lv = (h.loc.y - (h.ly0 == null ? h.loc.y : h.ly0)) / Math.max(dt, 1e-3), ls = TMP3.copy(h.loc).sub(h.l0 || h.loc).length() / Math.max(dt, 1e-3); h.ly0 = h.loc.y; (h.l0 || (h.l0 = V3())).copy(h.loc); h.lv = (h.lv || 0) * .4 + lv * .6; h.ls = (h.ls || 0) * .4 + ls * .6; h.lz = (h.lz || 0) * .4 + (h.loc.z - (h.lz0 == null ? h.loc.z : h.lz0)) / Math.max(dt, 1e-3) * .6; h.lz0 = h.loc.z;
    const reach = h.st > 0 && h.camT > 0 ? STRETCH : ARM; if (h.c && reach > ARM && (h.reach || ARM) <= ARM * 1.05) h.c = false;   // kol uzamaya başladı: eski tutuşu bırak, ileri fırlasın
    h.reach = h.c ? Math.max(h.reach || ARM, reach) : reach;
    toWorld(h.loc, h.tgt); shoulder(h, TMP); TMP2.copy(h.tgt).sub(TMP); if (TMP2.length() > reach) h.tgt.copy(TMP).add(TMP2.setLength(reach));
    if (h.c && (h.reach || ARM) > ARM * 1.05) {   // 🤸 uzayan kolla bir yeri tuttun: kol uzalıyken orada asılı kalırsın, kolu geri çekince gövde oraya çekilir
      if (h.pos.distanceTo(TMP) < .8) { h.c = false; h.reach = ARM; V.multiplyScalar(.45); }   // vardın: bırak
      else { SW.copy(h.pos).sub(H); if (h.n.y > .6 && SW.y < 0) SW.y = 0; SW.normalize(); const t = TMP2.copy(h.pos).sub(h.tgt).dot(SW); if (t > 0) CORR.addScaledVector(SW, t); nc++; }   // yere tuttuysan yatay çekilirsin
    } else if (h.c) {   // tutunuyor: el yerinde kalır, gövde ele göre kayar · istenen yer yüzeyden dışarı çıkarsa el kalkar
      const out = TMP2.copy(h.tgt).sub(h.pos).dot(h.n);
      const cam = h.auto === false && h.n.y > .6, grip = cam && h.lz < .5;   // 📷 kamerayla: geri çekerken yeri bırakma, öne uzatınca hemen bırak (geri sürüklemesin)
      if (out > (grip ? .6 : .07) || (cam && h.lz > .8 && !(h.st > 0)) || h.pos.distanceTo(TMP) > Math.max(ARM, h.reach || ARM) * 1.08) h.c = false;
      else { TMP2.copy(h.pos).sub(h.tgt); if (out > .07 && TMP2.y < 0) TMP2.y = 0;   // tutarken gövdeyi yere çekme, yalnız ileri it
        if (h.n.y < .6) { const o = TMP2.dot(h.n); if (o > 0 && !h.fast) TMP2.addScaledVector(h.n, -o * .9); if (TMP2.y > 0) TMP2.y *= 1.35; }   // 🧗 duvar: yavaş değdiysen seni duvardan itmez, yukarı çekiş güçlü
        if (h.n.y > .6 && h.pos.y > H.y - .55) { TMP2.y += 2.4 * dt; TMP2.addScaledVector(TMP3.copy(h.pos).sub(H).setY(0).normalize(), 1.3 * dt); GR.mt = .3; }   // 🧱 el kenarın üstünde (göğüs hizası): gövdeyi yukarı ve üstüne çek
        CORR.add(TMP2); nc++; }
    }
    if (!h.c) {
      if (h.st > .05 && h.camT > 0) { shoulder(h, SW0); h.pos.copy(h.tgt); }   // 🤸 uzayan kol omuzdan dümdüz fırlar: yoldaki ilk şeyi tutar
      else { SW0.copy(h.pos); h.pos.lerp(h.tgt, 1 - Math.exp(-34 * dt)); }
      const mvd = SW0.distanceTo(h.pos); if (h.st > 0 && mvd > .3) { const n = Math.ceil(mvd / .25); for (let k = 1; k < n; k++) { SW.lerpVectors(SW0, h.pos, k / n); if (solidPush(SW, HR, PEN)) { h.pos.copy(SW); break; } } }   // uzayan el ince duvarı delip geçmesin
      if (solidPush(h.pos, HR, PEN)) {   // ✋ değdi: tutun
        h.pos.add(PEN); h.n.copy(PEN).normalize(); h.c = true;
        h.fast = -V.dot(h.n) > 6 || (h.auto === false && h.ls > 7 && !(h.st > 0));   // duvara hızlı çarptın (gövdeyle ya da elle)
        if (h.n.y > .6 && h.auto === false && !(h.st > 0) && -h.lv > 6 && GR.jump <= 0) { h.slT = GR.t || 0; const o = hands.find(q => q !== h), both = o.slT != null && Math.abs((GR.t || 0) - o.slT) < .25; if (both || -h.lv > 11) GR.slamV = Math.max(GR.slamV || 0, -h.lv); }   // 🦍 eli yere hızlı vurdun
        if (h.n.y > .6) { CNEW.add(TMP2.copy(h.pos).sub(h.tgt)); nn++; }   // ilk değiş: yerdeyse gövdeyi kaldır (hız vermez) · duvarda el yüzeyde durur
        if (GR.tapT <= 0 && h.pos.distanceTo(h.tgt) > .02) { GR.tapT = .12; try { G.play('land', { k: .18, gap: .1 }); } catch (e) {} }
      }
    }
  }
  if (GR.slamV) {   // ⤒ yere ne kadar hızlı vurursan o kadar yükseğe zıpla
    const v = GR.slamV, k = CL(1 + (v - 6) * 1.3, 1, 10); GR.slamV = 0; V.y = Math.max(V.y, 6.8 * Math.sqrt(k));   // ⤒ yükseklik: normal zıplamanın 1–10 katı (vuruş hızına göre)
  }
  if (nc || nn) { CORR.add(CNEW).multiplyScalar(1 / (nc + nn)); if (CORR.length() > .45) CORR.setLength(.45); H.add(CORR); if (nn) { CNEW.multiplyScalar(1 / (nc + nn)); GR.prev.add(CNEW); } if (GR.jump > 0) GR.jumpHit = true; }
  // 🧍 gövde: kafa ve karın küresi duvarların, yerin içine girmesin
  GR.ground = false;
  for (let k = 0; k < 2; k++) {
    if (solidPush(H, .3, PEN)) { H.add(PEN); const n = TMP.copy(PEN).normalize(), vn = V.dot(n); if (vn < 0) V.addScaledVector(n, -vn); }
    TMP2.copy(H).addScaledVector(F, -.2); TMP2.y -= .62;
    if (solidPush(TMP2, .38, PEN)) { H.add(PEN); const n = TMP.copy(PEN).normalize(), vn = V.dot(n); if (vn < 0) V.addScaledVector(n, -vn); if (PEN.y > 0) GR.ground = true; }
  }
  if (nc || nn) {   // tutunurken hız elin itişinden
    TMP.copy(H).sub(GR.prev).divideScalar(Math.max(dt, 1e-3)); if (TMP.length() > 14) TMP.setLength(14); if (GR.jump > 0 && TMP.y > 2.5) TMP.y = 2.5; if (GR.mt > 0 && TMP.y > 4.5) TMP.y = 4.5;   // kenara çıkarken fırlamasın
    if (!GR.wasC) GR.fv.copy(V); if (nc) { GR.vh.push(TMP.clone()); if (GR.vh.length > 6) GR.vh.shift(); if (!camM) V.set(0, 0, 0); }   // tutunurken serbest hız yok: hızı el verir
  } else {
    if (GR.wasC && GR.vh.length) {   // 🦍 iki el de kalktı: son itişlerin ortalamasıyla fırla (Gorilla Tag gibi)
      TMP.set(0, 0, 0); for (const v of GR.vh) TMP.add(v); TMP.multiplyScalar((camM ? 1.22 : 1.1) / GR.vh.length); { const mx = camM ? 10.5 : 9; if (TMP.length() > mx) TMP.setLength(mx); }
      const wh = hands.find(h => h.n.y < .6 && !h.fast); if (wh) { const o = TMP.dot(wh.n); if (o > 0) TMP.addScaledVector(wh.n, -o * .9); }   // duvardan yavaşça bırakınca fırlamazsın
      if (TMP.lengthSq() > V.lengthSq()) V.copy(TMP); GR.vh.length = 0;
    }
    if (GR.ground) { V.x *= Math.exp(-7 * dt); V.z *= Math.exp(-7 * dt); if (V.y < 0) V.y = 0; }
  }
  for (const h of hands) if (h.c && Math.abs(h.n.y) < .5) { GR.wn.copy(h.n); GR.wT = GR.t || 0; }
  GR.wasC = nc + nn > 0; GR.mt = (GR.mt || 0) - dt; GR.t = (GR.t || 0) + dt;
  // alan sınırı
  const A = G.AREAS && G.AREAS[G.curKey];
  if (A && A.r) { const dx = H.x - A.cx, dz = H.z - A.cz, d = Math.hypot(dx, dz); if (d > A.r) { H.x = A.cx + dx / d * A.r; H.z = A.cz + dz / d * A.r; } }
}

/* ---------- 🦍 görünüş: çöp adam tarzı goril ---------- */
const CYL = new T.CylinderGeometry(1, 1, 1, 10), SPH = new T.SphereGeometry(1, 18, 14);
function seg(m, a, b, r) { TMP.copy(b).sub(a); const L = TMP.length() || 1e-3; m.position.copy(a).addScaledVector(TMP, .5); m.quaternion.setFromUnitVectors(UP, TMP.divideScalar(L)); m.scale.set(r, L, r); }
function build() {
  const col = (() => { try { return new T.Color($('bodyColor').value || '#1d1d24'); } catch (e) { return new T.Color(0x1d1d24); } })();
  const body = new T.MeshStandardMaterial({ color: col, roughness: .75 }), skin = new T.MeshStandardMaterial({ color: 0xf4f4f4, roughness: .6 }), dark = new T.MeshStandardMaterial({ color: 0x24242a, roughness: .55 }), face = new T.MeshStandardMaterial({ color: 0xd9d4cc, roughness: .7 });
  const g = new T.Group(), mk = (geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; };
  const head = new T.Group(); g.add(head);
  const P_ = (mat, sx, sy, sz, x, y, z) => { const m = new T.Mesh(SPH, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); head.add(m); return m; };
  const white = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .25 }), pink = new T.MeshStandardMaterial({ color: 0xff9eb5, roughness: .8 }), peach = new T.MeshStandardMaterial({ color: 0xffd9c2, roughness: .7 });
  P_(skin, .29, .27, .28, 0, 0, 0).castShadow = true;   // 🐵 büyük yuvarlak kafa
  P_(peach, .2, .15, .1, 0, -.06, -.2);   // yüz / ağız çevresi
  for (const s of [-1, 1]) {
    P_(white, .072, .085, .04, s * .085, .05, -.245);   // iri gözler
    P_(dark, .042, .05, .03, s * .085, .045, -.27); P_(white, .014, .014, .01, s * .07, .065, -.295);   // göz bebeği + parıltı
    P_(pink, .035, .022, .01, s * .15, -.05, -.24);   // yanak pembesi
    P_(skin, .085, .085, .045, s * .28, .03, 0); P_(pink, .05, .05, .02, s * .29, .03, -.03);   // yuvarlak kulak
  }
  P_(dark, .028, .018, .015, 0, -.03, -.3);   // minik burun
  const smile = new T.Mesh(new T.TorusGeometry(.05, .009, 6, 16, Math.PI), dark); smile.rotation.z = Math.PI; smile.position.set(0, -.085, -.29); head.add(smile);   // gülümseme
  P_(skin, .06, .07, .06, 0, .28, -.02); P_(skin, .045, .06, .045, .04, .3, .03);   // perçem
  const torso = mk(CYL, body), chest = mk(SPH, body);
  const arms = hands.map(() => ({ up: mk(CYL, body), fo: mk(CYL, body), el: mk(SPH, body), fist: mk(SPH, dark), sh: mk(SPH, body) }));
  const legs = [];   // 🦍 bacak yok: yalnızca gövde ve uzun kollar
  return { g, head, torso, chest, arms, legs, body };
}
const EL = V3(), KN = V3(), PO = V3();
function ik(s, p, a, b, pole, out) {   // iki kemikli uzuv: dirsek / diz noktası
  TMP.copy(p).sub(s); let d = TMP.length(); if (d < 1e-4) return out.copy(s); d = Math.min(d, a + b - 1e-3); TMP.normalize();
  const x = (a * a - b * b + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, a * a - x * x));
  PO.copy(pole).addScaledVector(TMP, -pole.dot(TMP)); if (PO.lengthSq() < 1e-6) PO.set(0, 1, 0); PO.normalize();
  return out.copy(s).addScaledVector(TMP, x).addScaledVector(PO, hh);
}
function pose() {
  const M = GR.M, H = GR.H; if (!M) return;
  M.head.position.copy(H); M.head.rotation.set(-G.pitch * .5, G.yaw, 0, 'YXZ'); M.head.visible = !GR.fp;
  M.torso.visible = M.chest.visible = !GR.fp; for (const L of M.legs) L.a.visible = L.b.visible = L.kn.visible = L.ft.visible = !GR.fp;
  const chest = TMP2.copy(H).addScaledVector(UP, -.36).addScaledVector(F, .02), hips = V3().copy(H).addScaledVector(UP, -.72).addScaledVector(F, -.34);
  seg(M.torso, hips, chest, .14); M.chest.position.copy(chest); M.chest.scale.set(.26, .2, .2); M.chest.quaternion.copy(M.torso.quaternion);
  hands.forEach((h, i) => {
    const A = M.arms[i], S = shoulder(h, V3());
    TMP3.copy(Rt).multiplyScalar(h.side * .8).addScaledVector(F, -.45).addScaledVector(UP, -.2);
    if (S.distanceTo(h.pos) > (UA + FA) * 1.02) EL.lerpVectors(S, h.pos, UA / (UA + FA)); else if (h.elbT > 0 && !h.c) toWorld(h.elb, EL); else ik(S, h.pos, UA, FA, TMP3, EL); seg(A.up, S, EL, .075); seg(A.fo, EL, h.pos, .068);   // uzamış kol dümdüz
    A.el.position.copy(EL); A.el.scale.setScalar(.075); A.sh.position.copy(S); A.sh.scale.setScalar(.1);
    A.fist.position.copy(h.pos); A.fist.scale.setScalar(h.c ? .135 : .125);
  });
  for (let i = 0; i < M.legs.length; i++) {
    const L = M.legs[i], s = i ? 1 : -1, hp = V3().copy(hips).addScaledVector(Rt, s * .13);
    let ft;
    if (GR.ground || hands.some(h => h.c)) { ft = V3().copy(hp).addScaledVector(Rt, s * .1).addScaledVector(F, .14 + Math.sin(GR.ph * 6.283 + i * 3.14) * .06); ft.y = Math.max(G.groundAt(ft.x, ft.z, hp.y) + .07, hp.y - .62); ft.addScaledVector(F, -.1); }
    else ft = V3().copy(hp).addScaledVector(UP, -.55).addScaledVector(F, .12);
    ik(hp, ft, .34, .34, TMP3.copy(F).addScaledVector(Rt, s * .3), KN); seg(L.a, hp, KN, .07); seg(L.b, KN, ft, .065);
    L.kn.position.copy(KN); L.kn.scale.setScalar(.07); L.ft.position.copy(ft).addScaledVector(F, .05); L.ft.scale.set(.08, .055, .12); L.ft.rotation.y = G.yaw;
  }
}
function camSet() {
  const cam = G.camera, y = G.yaw, p = G.pitch;
  if (GR.fp) { const fv = Math.min(125, FOV + G.WIDE.add()) / Math.max(1, (G.FPT && G.FPT.z) || 1); if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix(); } }   // geniş görüş · tekerlek / iki parmak: yakınlaş
  if (GR.fp) { cam.position.copy(GR.H).addScaledVector(F, .05); cam.position.y += .03; TMP.set(-Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)).add(cam.position); cam.lookAt(TMP); return; }
  const d = 3.6; TMP2.copy(GR.H); TMP2.y += .2;
  cam.position.set(TMP2.x + Math.sin(y) * Math.cos(p) * d, TMP2.y + Math.sin(p) * d + .35, TMP2.z + Math.cos(y) * Math.cos(p) * d);
  if (G.curKey === 'blok' && window.__blk) try { __blk.cam(TMP2, cam.position); } catch (e) {}
  const gy = G.groundAt(cam.position.x, cam.position.z, cam.position.y + 1) + .3; if (cam.position.y < gy) cam.position.y = gy;
  cam.lookAt(TMP2);
}

/* ---------- 📷 kamerayla oyna ----------
   1) beden izleme (MediaPipe Pose): omuz-dirsek-bilek; kollar omza göre ölçülür (kameraya uzaklığın önemli değil)
      kolunu öne uzat → el önde · aşağı-geri bastır → yere bas, gövde ileri · kollarını kaldır → yukarı uzan (duvarda tırman)
      başını sağa / sola eğ → dön · iki kolunu birden hızla aşağı vur → zıpla
   2) beden görünmezse (çok yakınsan) el izleme (MediaPipe Hands) · 3) ikisi de yüklenemezse hareket algılama */
const CAM = { on: false, mode: '', pose: null, lm: null, last: 0, stream: null, prevG: null, loading: false, hLoading: false, sc: null, sx: null, miss: 0, turn: 0, slam: 0, wy: [null, null], wv: [0, 0], sk: null, V: null, fs: null };
function camPut(h, lx, ly, lz, t) {   // görüntüden gelen el yeri → oyuna 2 katı (dinlenme yerinden uzaklık ikiye katlanır)
  const x = CL(h.side * REST[0] + (lx - h.side * REST[0]) * GAIN, -1.75, 1.75), y = CL(REST[1] + (ly - REST[1]) * GAIN, -2.4, 1.7), z = CL(REST[2] + (lz - REST[2]) * GAIN, .02, 1.8);
  h.camRaw.set(x, y, z); if (h.camT <= 0) h.cam.copy(h.camRaw); h.camT = t;
}
function camLocSet(h, mx, y, s) {   // el izleme / hareket algılama: görüntüdeki yer → sanal el
  const lx = CL((mx - .5) * 1.9 + h.side * .05, -1.05, 1.05), ly = CL((.5 - y) * 2.0 - .35, -1.6, .8), lz = CL(.72 + (s - .14) * 2.6 + (ly + .35) * .35, .1, 1.15);
  camPut(h, lx, ly, lz, .5);
}
async function camStart() {
  if (CAM.on) { camStop(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { G.showMsg('📷 ' + adT('Bu cihazda kamera kullanılamıyor'), 2.5); return; }
  setSt(adT('kamera açılıyor…'));
  try { CAM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } }, audio: false }); }
  catch (e) { G.showMsg('📷 ' + adT('Kamera izni verilmedi'), 2.5); setSt(''); return; }
  const v = $('gorVid'); v.srcObject = CAM.stream; try { await v.play(); } catch (e) {}
  CAM.on = true; CAM.mode = 'motion'; CAM.prevG = null; CAM.miss = 0; CAM.turn = 0; setSt(adT('hareket algılama')); ui();
  G.showMsg('📷 ' + adT('Kameradan 1-2 adım geri dur, omuzların görünsün · kolunu öne uzat, aşağı-geri bastır: ilerle · başını sağa-sola eğ: dön · iki kolu birden aşağı vur: zıpla'), 7);
  if (!CAM.pose && !CAM.loading) loadMP(); else if (CAM.pose) { CAM.mode = 'pose'; setSt(adT('beden izleme')); }
}
async function mpBase() {
  if (!CAM.V) { CAM.V = await import(MPV + '/vision_bundle.mjs'); CAM.fs = await CAM.V.FilesetResolver.forVisionTasks(MPV + '/wasm'); }
  return CAM.V;
}
async function loadMP() {
  CAM.loading = true;
  try {
    const V = await mpBase();
    outer: for (const url of MODELS_POSE) for (const dg of ['GPU', 'CPU']) {
      try { CAM.pose = await V.PoseLandmarker.createFromOptions(CAM.fs, { baseOptions: { modelAssetPath: url, delegate: dg }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .45, minPosePresenceConfidence: .45, minTrackingConfidence: .4 }); break outer; } catch (e) {}
    }
  } catch (e) { console.warn('🦍 beden izleyici yüklenemedi', e); }
  CAM.loading = false;
  if (CAM.pose && CAM.on) { CAM.mode = 'pose'; setSt(adT('beden izleme')); }
  else { loadHands(); }
}
async function loadHands() {
  if (CAM.lm || CAM.hLoading) return; CAM.hLoading = true;
  try {
    const V = await mpBase();
    outer: for (const url of MODELS) for (const dg of ['GPU', 'CPU']) {
      try { CAM.lm = await V.HandLandmarker.createFromOptions(CAM.fs, { baseOptions: { modelAssetPath: url, delegate: dg }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .45, minHandPresenceConfidence: .45, minTrackingConfidence: .4 }); break outer; } catch (e) {}
    }
  } catch (e) { console.warn('🦍 el izleyici yüklenemedi', e); }
  CAM.hLoading = false;
  if (CAM.on && !CAM.pose) { CAM.mode = CAM.lm ? 'hand' : 'motion'; setSt(CAM.lm ? adT('el izleme') : adT('hareket algılama')); }
}
function camStop() {
  try { if (CAM.stream) CAM.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
  CAM.stream = null; CAM.on = false; CAM.prevG = null; CAM.turn = 0; CAM.sk = null; for (const h of hands) h.camT = 0; const v = $('gorVid'); if (v) v.srcObject = null; setSt(''); ui();
}
const MIR = p => ({ x: 1 - p.x, y: p.y, z: p.z || 0, v: p.visibility == null ? 1 : p.visibility });   // aynalı (ayna gibi: senin solun solda)
const U1 = V3(), U2 = V3();
function dirOf(a, b, W, asp, out) {   // iki nokta arası yön → oyun ekseni (x sağ, y yukarı, z ileri = kameraya doğru); aynalı
  if (W) return out.set(-(b.x - a.x), -(b.y - a.y), -(b.z - a.z)).normalize();   // metre cinsinden 3B (MediaPipe dünya noktaları)
  return out.set(((1 - b.x) - (1 - a.x)) * asp, -(b.y - a.y), -((b.z || 0) - (a.z || 0)) * asp).normalize();
}
function poseApply(L, dtc, Wl, asp = 4 / 3) {
  const sL = MIR(L[11]), sR = MIR(L[12]), sw = Math.max(.05, Math.hypot(sR.x - sL.x, sR.y - sL.y)), mx = (sL.x + sR.x) / 2;
  CAM.sk = L;
  [[0, sL, MIR(L[13]), MIR(L[15])], [1, sR, MIR(L[14]), MIR(L[16])]].forEach(([i, sh, el, w]) => {
    const h = hands[i];
    let rx = (w.x - sh.x) / sw, ry = (sh.y - w.y) / sw, rz = -(w.z - sh.z) / sw;   // omza göre: sağa, yukarı, kameraya doğru (omuz genişliği birimi)
    if (w.v < .4) {   // bilek görüntüden çıktı: en son aşağıdaysa yere bastırıyor say
      if (CAM.wy[i] != null && CAM.wy[i] < -.9) { ry = -2.3; rx = h.side * .35; rz = 0; } else return;
    }
    CAM.wv[i] = CAM.wy[i] == null ? 0 : CAM.wv[i] * .4 + (ry - CAM.wy[i]) / Math.max(dtc, .016) * .6; CAM.wy[i] = ry;
    const ek = i ? 14 : 13, wk = i ? 16 : 15, ev = L[ek].visibility == null ? 1 : L[ek].visibility;
    h.st0 = h.st; h.st = 0; if (ev > .4 && w.v > .4) {   // 💪 birebir: kameradaki kol çizgisi neyse oyundaki kol o (uzun kollarla aynı açılar)
      const P = Wl || L; dirOf(P[i ? 12 : 11], P[ek], Wl, asp, U1); dirOf(P[ek], P[wk], Wl, asp, U2);
      (h.elb || (h.elb = V3())).set(h.side * .22, -.3, 0).addScaledVector(U1, UA); h.elbT = .45;
      h.camRaw.copy(h.elb).addScaledVector(U2, FA);
      SW.copy(U1).multiplyScalar(UA).addScaledVector(U2, FA); const sl = SW.length() / (UA + FA); SW.normalize();   // omuz→el yönü, düzlük (1 = dümdüz)
      const sg = CL((SW.z - .55) / .3, 0, 1) * CL((sl - .88) / .09, 0, 1) * CL((SW.y + .35) / .1, 0, 1); h.st = sg > (h.st0 ? .3 : .6) ? 1 : 0;   // omuz hizasında öne + dirsek düz → direk uzar (yere kürek çekerken değil)
      if (h.st > 0) { const len = (UA + FA) + h.st * (STRETCH - UA - FA); h.camRaw.set(h.side * .22, -.3, 0).addScaledVector(SW, len); h.elb.set(h.side * .22, -.3, 0).addScaledVector(SW, len * UA / (UA + FA)); h.cam.copy(h.camRaw); }
      if (h.camT <= 0) h.cam.copy(h.camRaw); h.camT = .45; return;
    }
    const lx = CL(h.side * .28 + rx * .52, -1.15, 1.15), ly = CL(-.3 + ry * .64, -1.8, 1.0), lz = CL(.55 + ry * .32 + CL(rz, -1, 1.6) * .32, .02, 1.25);
    camPut(h, lx, ly, lz, .45);
  });
  // ↩️ dönüş: başını sağa-sola eğ (burun omuzların ortasından kayar)
  const nose = MIR(L[0]), tx = (nose.x - mx) / sw, dz = .11, a = Math.abs(tx) - dz, k = TURNS[GR.ts][0];
  CAM.turn = nose.v > .4 && a > 0 ? -Math.sign(tx) * Math.min(6.5, (a * 8 + a * a * 18) * k) : 0;   // eskisinden ~5 kat hızlı (Hızlı'da ~10 kat)
  // ⤒ zıplama: iki kolunu birden hızla aşağı vur
  CAM.slam -= dtc; if (CAM.slam <= 0 && CAM.wv[0] < -7 && CAM.wv[1] < -7) { CAM.slam = .6; GR.camJump = Math.min(-CAM.wv[0], -CAM.wv[1]); }   // iki kolu birden aşağı vurma hızı
}
function camStep(dt) {
  if (!CAM.on) return; const v = $('gorVid'), now = performance.now();
  if (!v || v.readyState < 2 || now - CAM.last < 33) return; const dtc = (now - CAM.last) / 1000; CAM.last = now;
  let used = false;
  if (CAM.pose) {
    let res = null; try { res = CAM.pose.detectForVideo(v, now); } catch (e) {}
    const L = res && res.landmarks && res.landmarks[0];
    if (L && (L[11].visibility == null || (L[11].visibility > .4 && L[12].visibility > .4))) { poseApply(L, dtc, res.worldLandmarks && res.worldLandmarks[0], v.videoWidth / Math.max(1, v.videoHeight)); CAM.miss = 0; used = true; if (CAM.mode !== 'pose') { CAM.mode = 'pose'; setSt(adT('beden izleme')); } }
    else { CAM.miss += dtc; CAM.turn = 0; CAM.sk = null; if (CAM.miss > 1.2) { if (!CAM.lm) loadHands(); if (CAM.mode === 'pose') setSt(adT('omuzların görünmüyor · biraz geri çekil')); } }
  }
  if (!used && CAM.lm && (!CAM.pose || CAM.miss > 1.2)) {   // ✋ el izleme (çok yakınken)
    let res = null; try { res = CAM.lm.detectForVideo(v, now + .5); } catch (e) {}
    const list = (res && res.landmarks || []).map(lm => { let x = 0, y = 0; for (const k of [0, 5, 9, 17]) { x += lm[k].x / 4; y += lm[k].y / 4; } return { mx: 1 - x, y, s: Math.hypot(lm[0].x - lm[9].x, lm[0].y - lm[9].y) }; }).sort((a, b) => a.mx - b.mx);
    if (list.length >= 2) { camLocSet(hands[0], list[0].mx, list[0].y, list[0].s); camLocSet(hands[1], list[list.length - 1].mx, list[list.length - 1].y, list[list.length - 1].s); }
    else if (list.length === 1) camLocSet(hands[list[0].mx < .5 ? 0 : 1], list[0].mx, list[0].y, list[0].s);
    if (list.length) { used = true; if (CAM.mode !== 'hand') { CAM.mode = 'hand'; setSt(adT('el izleme')); } }
  }
  if (!used && !CAM.pose && !CAM.lm) {   // hareket algılama: görüntünün sol / sağ yarısında hareket eden yerin ortası = o el
    if (!CAM.sc) { CAM.sc = document.createElement('canvas'); CAM.sc.width = 64; CAM.sc.height = 48; CAM.sx = CAM.sc.getContext('2d', { willReadFrequently: true }); }
    const W = 64, Hh = 48, c = CAM.sx; c.save(); c.scale(-1, 1); c.drawImage(v, -W, 0, W, Hh); c.restore();
    const d = c.getImageData(0, 0, W, Hh).data, g = new Uint8Array(W * Hh); for (let i = 0; i < W * Hh; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
    if (CAM.prevG) { const A = [[0, 0, 0], [0, 0, 0]]; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (Math.abs(g[i] - CAM.prevG[i]) > 26) { const s = x < W / 2 ? 0 : 1; A[s][0] += x; A[s][1] += y; A[s][2]++; } }
      A.forEach((a, s) => { if (a[2] > 12) camLocSet(hands[s], a[0] / a[2] / W, a[1] / a[2] / Hh, .14); }); }
    CAM.prevG = g;
  }
  // önizleme: beden iskeleti ya da el noktaları
  const cv = $('gorCv'); if (!cv) return; const x = cv.getContext('2d'), W = cv.width, Hh = cv.height; x.clearRect(0, 0, W, Hh);
  if (CAM.sk) {
    const P = k => [(1 - CAM.sk[k].x) * W, CAM.sk[k].y * Hh];
    x.lineWidth = 3; x.lineCap = 'round';
    for (const [a, b, c] of [[11, 12, '#ffffff'], [11, 13, '#4d96ff'], [13, 15, '#4d96ff'], [12, 14, '#ff595e'], [14, 16, '#ff595e']]) { const p = P(a), q = P(b); x.strokeStyle = c; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
    const n = P(0); x.fillStyle = CAM.turn ? '#ffd166' : '#ffffff'; x.beginPath(); x.arc(n[0], n[1], 5, 0, 7); x.fill();
    if (CAM.turn) { x.fillStyle = '#ffd166'; x.font = '800 16px system-ui'; x.fillText(CAM.turn > 0 ? '↶' : '↷', W / 2 - 6, 18); }
  } else hands.forEach(h => { if (h.camT <= 0) return; const mx = (h.camRaw.x - h.side * .05) / 1.9 + .5, my = .5 - (h.camRaw.y + .35) / 2.0; x.fillStyle = h.side < 0 ? '#4d96ff' : '#ff595e'; x.beginPath(); x.arc(mx * W, my * Hh, 7, 0, 7); x.fill(); });
}

/* ---------- 🔁 her kare ---------- */
function tick(dt) {
  if (!GR.on) {   // kayıtlıysa oyun başlayınca kendiliğinden goril ol
    if (!GR.tried && G.started) { GR.tried = true; try { if (localStorage.getItem('copAdamKarakter') === 'goril') set(true, true); } catch (e) {} }
    return;
  }
  const P = G.player.position;
  if (P.distanceTo(GR.last) > 2.5 || GR.area !== G.curKey) resync();   // ışınlandın / bölge değişti
  G.charHolder.visible = false;
  if (G.photoMode) { GR.M.g.visible = true; GR.M.head.visible = true; return; }
  basis();
  if (dt > 0 && !G.dead) {
    nearby(dt);
    const K = G.keys, J = G.joy; GR.tapT -= dt;
    let ix = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), iz = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0);
    if (J && J.id !== null) { ix = CL(ix + J.x, -1, 1); iz = CL(iz - J.y, -1, 1); }
    const mv = Math.min(1, Math.hypot(ix, iz)), dl = mv > .01 ? 1 / Math.hypot(ix, iz) : 0, dx = ix * dl, dz = iz * dl, run = !!(K.ShiftLeft || K.ShiftRight) || (J && J.id !== null && Math.hypot(J.x, J.y) > .92);   // joystick sonuna kadar: koş
    GR.ph += dt * (run ? 2.9 : 2.1) * mv;
    const sp = !!K.Space; if (sp && !GR.spPrev && GR.jump <= 0) { if ((GR.t || 0) - (GR.wT ?? -9) < .4) { GR.V.copy(GR.wn).multiplyScalar(4.8).setY(6); for (const h of hands) { h.c = false; h.pos.addScaledVector(GR.wn, .3); } GR.wasC = false; GR.vh.length = 0; GR.nw = .35; try { G.play('jump'); } catch (e) {} } else { GR.jump = .17; GR.jumpHit = false; } }   // 🧱 duvarda zıpla: duvardan sek
    GR.nw = Math.max(0, (GR.nw || 0) - dt);
    GR.spPrev = sp;
    if (GR.jump > 0) { GR.jump -= dt; if (GR.jump <= 0 && GR.jumpHit) { GR.V.y = Math.max(GR.V.y, 0) * .3 + 6.2; GR.V.addScaledVector(F, dz * 2.6).addScaledVector(Rt, dx * 2.6); for (const h of hands) h.c = false; try { G.play('jump'); } catch (e) {} } }
    // 🖱️ fare tuşu basılıyken o el fareyle oynar (bakış dönmez)
    if (GR.mb[0] || GR.mb[1]) { const dY = G.yaw - GR.ly, dP = G.pitch - GR.lp; G.yaw = GR.ly; G.pitch = GR.lp; basis(); hands.forEach((h, i) => { if (!GR.mb[i]) return; const P = PAD[i]; P.q = CL(P.q - dY * 1.6, -1, 1); P.p = CL(P.p + dP * 2.6, -1, 1); }); }
    camStep(dt);
    CAM.ts = (CAM.ts || 0) + ((CAM.on ? CAM.turn : 0) - (CAM.ts || 0)) * Math.min(1, dt * 12); if (CAM.on && Math.abs(CAM.ts) > .01) { G.yaw += CAM.ts * dt; basis(); }   // 📷 başını eğerek dön (yumuşak)
    if (GR.camJump) { GR.camJump = false; if (hands.some(h => h.c) || GR.ground) { GR.V.y = Math.max(GR.V.y, 0) * .3 + 6.8 * Math.sqrt(CL(1 + ((+GR.camJump || 7) - 7) * .6, 1, 10)); GR.V.addScaledVector(F, 2.4); for (const h of hands) h.c = false; GR.vh.length = 0; try { G.play('jump'); } catch (e) {} } }
    if (mv > .1 && !hands.some(h => h.c) && !GR.ground) { GR.V.addScaledVector(F, dz * .8 * dt).addScaledVector(Rt, dx * .8 * dt); }   // havada çok hafif yön
    const wallD = dz > .7 && !GR.nw ? wallAhead() : 0;
    const padOn = i => GR.mb[i] || PAD[i].on, useG = mv > .1 && !wallD && GR.jump <= 0 && !padOn(0) && !padOn(1) && !hands.some(h => h.camT > 0); for (const h of hands) (h.l1 || (h.l1 = V3())).copy(h.loc); if (useG) gait(dt, dx, dz, run); else { GA.pull = false; GA.t = 0; }
    hands.forEach((h, i) => {
      if (!GR.mb[i]) h.man.multiplyScalar(Math.exp(-6 * dt));
      if (h.camT > 0) { h.camT -= dt; h.elbT = (h.elbT || 0) - dt; h.cam.lerp(h.camRaw, 1 - Math.exp(-28 * dt)); h.loc.copy(h.cam); }
      else if (padOn(i)) padLoc(h, PAD[i], dt);
      else if (!useG) autoLoc(h, i, mv, dx, dz, run, wallD, h.loc);
      h.auto = !(h.camT > 0);   // el kendiliğinden mi yürüyor (klavye / joystick): o zaman yere vurma zıplatmaz
      h.loc.add(h.man);
    });
    const n = dt > 1 / 50 ? 2 : 1; for (const h of hands) (h.l2 || (h.l2 = V3())).copy(h.loc); for (let k = 0; k < n; k++) { if (n > 1) for (const h of hands) h.loc.lerpVectors(h.l1, h.l2, (k + 1) / n); step(dt / n); }
  }
  P.set(GR.H.x, GR.H.y - HEAD_H, GR.H.z); GR.last.copy(P); G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; G.facing = G.yaw + Math.PI;
  GR.M.g.visible = true; pose(); camSet(); ui();
}
function resync() {
  const P = G.player.position; GR.area = G.curKey; GR.H.set(P.x, Math.max(P.y, G.groundAt(P.x, P.z, P.y + 2)) + HEAD_H, P.z); GR.V.set(0, 0, 0); GR.last.copy(P); NBt = 0; nearby(0); GR.vh.length = 0;
  basis(); for (const h of hands) { h.c = false; h.man.set(0, 0, 0); toWorld(h.loc.set(h.side * .4, -1.0, .85), h.pos); h.ly0 = null; h.l0 = null; h.lv = h.ls = 0; h.auto = true; } GR.slamV = 0;
}

/* ---------- 🖥️ ekran ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
#gorHud{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:6;display:none;gap:8px;align-items:center;font:700 13px system-ui,sans-serif;color:#fff}
#gorHud .pill{background:rgba(20,22,34,.72);border-radius:999px;padding:7px 12px}#gorHud button{background:#ffd166;color:#2b2f45;border:0;border-radius:999px;padding:7px 12px;font:800 13px system-ui,sans-serif;cursor:pointer}#gorHud button.on{background:#06d6a0}
#gorSt{opacity:.85;font-weight:600}
#gorPrev{position:fixed;left:14px;top:96px;width:176px;height:132px;border-radius:12px;overflow:hidden;z-index:6;display:none;box-shadow:0 4px 14px rgba(0,0,0,.35);background:#000}
#gorPrev video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}#gorPrev canvas{position:absolute;left:0;top:0;width:100%;height:100%}
#gorPrev small{position:absolute;left:0;right:0;bottom:0;font:600 9px system-ui;color:#fff;background:rgba(0,0,0,.45);text-align:center;padding:2px}
#gorPads{position:fixed;inset:0;z-index:3;pointer-events:none;display:none}#gorPads.on{display:block}#gorPads div{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));width:min(40vw,190px);height:min(52vh,230px);border-radius:26px;border:2px dashed rgba(255,255,255,.5);background:rgba(16,20,32,.28);pointer-events:auto;touch-action:none;color:#fff;font:700 11px system-ui,sans-serif;text-align:center}#gorPads div:first-child{left:calc(12px + env(safe-area-inset-left))}#gorPads div:last-child{right:calc(12px + env(safe-area-inset-right))}#gorPads i{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);font-style:normal;font-size:46px;pointer-events:none}#gorPads span{position:absolute;left:0;right:0;bottom:8px;opacity:.8;pointer-events:none}
body.gorPad #joyBase{display:none!important}body.gorPad #tbJump{left:50%!important;right:auto!important;bottom:18px!important;transform:translateX(-50%)}
body.touch #gorHud{top:calc(100px + env(safe-area-inset-top))}body.touch #gorPrev{top:calc(140px + env(safe-area-inset-top))}
body.gor #touchUI .tb:not(#tbJump),body.gor #webBar,body.gor #btnInv,body.gor #btnCar,body.gor #mode,body.gor #crosshair{display:none !important}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="gorHud"><span class="pill">🦍 ${adT('Goril')}</span><button id="gorCam" type="button">📷 ${adT('Kamerayla oyna')}</button> <button id="gorEl" type="button"></button><button id="gorTurn" type="button"></button><span class="pill" id="gorSt" style="display:none"></span></div>
<div id="gorPads"><div data-h="0"><i>🤚</i><span>${adT('aşağı kaydır: çek')}</span></div><div data-h="1"><i>✋</i><span>${adT('aşağı kaydır: çek')}</span></div></div><div id="gorPrev"><video id="gorVid" playsinline muted autoplay></video><canvas id="gorCv" width="176" height="132"></canvas><small>${adT('görüntü cihazında kalır')}</small></div>`);
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('gorCam').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('gorCam').addEventListener('click', e => { e.stopPropagation(); camStart(); });
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('gorTurn').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('gorTurn').addEventListener('click', e => { e.stopPropagation(); GR.ts = (GR.ts + 1) % TURNS.length; try { localStorage.setItem('sftGorTurn', GR.ts); } catch (x) {} ui(); G.showMsg('🔄 ' + adT('Başla dönüş') + ': ' + (G.LANG === 'en' ? TURNS[GR.ts][2] : TURNS[GR.ts][1]), 1.4); });
GR.pads = (() => { try { return localStorage.getItem('sftGorEl') === '1'; } catch (e) { return false; } })();
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('gorEl').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('gorEl').addEventListener('click', e => { e.stopPropagation(); GR.pads = !GR.pads; try { localStorage.setItem('sftGorEl', GR.pads ? '1' : '0'); } catch (x) {} ui(); if (GR.pads) G.showMsg('✋ ' + adT('Her parmak bir el: aşağı kaydır → yere bas, geri çek, fırla · iki elle birden: zıplayıp uç · ortadan sürükle: bak'), 5); });
for (const d of $('gorPads').children) { const i = +d.dataset.h, P = PAD[i], im = d.querySelector('i'), mv = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; P.q = CL(x * 2 - 1, -1, 1) * .8; P.p = CL(y * 2 - 1, -1, 1); im.style.left = CL(x, 0, 1) * 100 + '%'; im.style.top = CL(y, 0, 1) * 100 + '%'; };
  d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (P.on) return; P.on = true; P.id = e.pointerId; P.l = null; P.d = 1; try { d.setPointerCapture(e.pointerId); } catch (x) {} mv(e); }); d.addEventListener('pointermove', e => { if (P.on && e.pointerId === P.id) mv(e); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(ev, e => { if (e.pointerId !== P.id) return; P.on = false; P.id = null; im.style.left = '50%'; im.style.top = '34%'; }); }
function setSt(t) { const e = $('gorSt'); if (!e) return; e.textContent = t; e.style.display = t ? '' : 'none'; }
function ui() {
  const s = GR.on && !G.paused && !G.photoMode && G.started; $('gorHud').style.display = s ? 'flex' : 'none'; $('gorPrev').style.display = s && CAM.on ? 'block' : 'none';
  const pd = s && GR.pads && G.touchMode && !G.dead && !(G.ADM && G.ADM.open); if ($('gorPads').classList.contains('on') !== !!pd) { $('gorPads').classList.toggle('on', !!pd); document.body.classList.toggle('gorPad', !!pd); if (!pd) for (const P of PAD) P.on = false; } const eb = $('gorEl'); if (eb) { eb.style.display = G.touchMode ? '' : 'none'; const x = GR.pads ? '🕹️ ' + adT('Joystick') : '✋ ' + adT('Ellerimle'); if (eb.textContent !== x) eb.textContent = x; }
  const tb = $('gorTurn'); if (tb) { tb.style.display = CAM.on ? '' : 'none'; tb.textContent = '🔄 ' + (G.LANG === 'en' ? TURNS[GR.ts][2] : TURNS[GR.ts][1]); }
  const b = $('gorCam'); if (b) { b.classList.toggle('on', CAM.on); b.textContent = CAM.on ? '📷 ' + adT('Kamerayı kapat') : '📷 ' + adT('Kamerayla oyna'); }
  const f = $('btnFp'); if (f && GR.on) f.textContent = GR.fp ? '🎥 3' : '👁️ 1';
}
// 🧸 Ayarlar → Karakter: 🦍 Goril
try { const pk = document.querySelector('.charPick'); if (pk && !pk.querySelector('[data-char="goril"]')) pk.insertAdjacentHTML('beforeend', `<button data-char="goril"><span class="ci">🦍</span><b>${adT('Goril')}</b><small>${adT('Kollarla yürü, tırman, zıpla · 📷 kamerayla oyna')}</small></button>`); } catch (e) {}

/* ---------- 🔛 aç / kapa ---------- */
function set(on, quiet) {
  on = !!on; if (on === GR.on) return; GR.on = on; G.GOR_ON = on; document.body.classList.toggle('gor', on); if (!on) document.body.classList.remove('gorPad');
  if (on) {
    if (!GR.M) GR.M = build(); if (!GR.M.g.parent) G.scene.add(GR.M.g);
    try { if (G.INV.eq !== 'fist') { GR.prevEq = G.INV.eq; G.equip('fist'); } } catch (e) {}
    GR.fp = true; try { G.FPT.on = true; } catch (e) {} G.pitch = .38; resync();
    try { localStorage.setItem('copAdamKarakter', 'goril'); } catch (e) {}
    if (!quiet) G.showMsg('🦍 ' + adT('Goril! Kollarınla ilerle: W A S D / joystick → el yere vurur, çeker, fırlarsın · fare tuşunu basılı tutup aşağı çek (telefonda ✋ Ellerimle): kendi elinle it · Boşluk: iki elle zıpla · duvarda zıpla: duvardan sek'), 6);
  } else {
    camStop(); if (GR.M && GR.M.g.parent) GR.M.g.parent.remove(GR.M.g); G.charHolder.visible = true;
    try { G.FPT.on = false; if (G.dist < 4) G.dist = 6; } catch (e) {}
    const f = $('btnFp'); if (f) f.textContent = '👁️ 1';
    for (const h of hands) { h.c = false; h.camT = 0; }
  }
  ui();
}
function key(code) { if (code === 'KeyC') camStart(); return true; }   // goril modunda çöp adamın yetenek tuşları kapalı · C: kamera
function mouse(btn, down) { const i = btn === 0 ? 0 : btn === 2 ? 1 : -1; if (i < 0) return; GR.mb[i] = !!down; if (down) { PAD[i].p = -.35; PAD[i].q = 0; PAD[i].l = null; PAD[i].d = 1; } GR.ly = G.yaw; GR.lp = G.pitch; }
function fpToggle() { GR.fp = !GR.fp; try { G.FPT.on = GR.fp; } catch (e) {} ui(); G.showMsg(GR.fp ? '👁️ ' + adT('1. şahıs') : '🎥 ' + adT('3. şahıs'), 1); return true; }

window.__gor = { tick, set, GA, PAD, on: () => GR.on, key, mouse, fpToggle, camStart, camStop, GR, hands, solidPush, CAM, poseApply };
})(window.__sftG);

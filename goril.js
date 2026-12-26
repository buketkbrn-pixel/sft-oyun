/* 🦍 S.F.T · Goril (goril.js) — Ayarlar → 🧸 Karakter → 🦍 Goril seçilince kollarla hareket sistemi çalışır. Bacak yok, her şeyi kollar yapar.
   ⌨️ Klavye / joystick (loco): eller gerçekten yere, duvara, kenara basar; gövde onların üstünde akıcı gider. W A S D yürü · Shift koş · Boşluk zıpla (basılı: daha yükseğe)
   · duvara yürü: tırman, tepeye gelince kendini yukarı çeker · duvarda Boşluk: sek · sol / sağ tık basılı: o el baktığın yere tutunur, seni çeker, bırakınca fırlarsın (telefonda 🤚 ✋).
   ✋ Ellerimle (telefon) ve 📷 kamera (step): el nereye değerse tutunur; tutunan eli iterek gövdeni ters yöne atarsın (Gorilla Tag gibi).
   📷 Kamera bedenini (omuz, dirsek, bilek) görür, sanal kolların seninkini izler · başını sağa-sola eğ: dön · iki kolunu birden aşağı vur: zıpla
   (görüntü cihazında kalır, hiçbir yere gönderilmez; beden göremezse el izlemeye, o da yoksa hareket algılamaya geçer).
   Görünüş bu oyuna özgü: çöp adam tarzı, uzun kollu goril. index.html bunu yükler; oyunun değişkenlerine window.__sftG (G) ile erişir. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), CL = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI, mix = (a, b, k) => a + (b - a) * k, ez = k => k * k * (3 - 2 * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), fall = (r, dt) => 1 - Math.exp(-r * dt);
const HEAD_H = 1.08, ARM = 1.78, HR = .1, UA = .86, FA = .92, FOV = 88;   // 💪 kamerayla / parmakla oynarken kollar uzun
const LA = 1.36;   // klavyeyle oynarken bir yere basan kolun en çok uzayacağı boy
const GAIN = 3, REST = [.4, -1.1, .85], STRETCH = 6;   // 🤸 kolu dümdüz öne uzatınca kol 6 m'ye kadar uzar ve değdiği yeri tutar
   // 📷 kameradaki kol hareketi oyuna 3 katı yansır (dinlenme yerinin çevresinde büyütülür)
const TURNS = [[1, 'Normal', 'Normal'], [2, 'Hızlı', 'Fast'], [3.2, 'Çok hızlı', 'Very fast']];   // 🔄 başla dönüş hızı (HUD tuşu)
const MPV = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const MODELS_POSE = ['models/pose_landmarker_lite.task', 'https://cdn.jsdelivr.net/gh/buketkbrn-pixel/sft-oyun@main/models/pose_landmarker_lite.task', 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'];
const MODELS = ['models/hand_landmarker.task', 'https://cdn.jsdelivr.net/gh/buketkbrn-pixel/sft-oyun@main/models/hand_landmarker.task', 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'];
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const SW = V3(), SW0 = V3();   // uzayan kol için geçici vektörler
const GR = { ts: (() => { try { const v = +localStorage.getItem('sftGorTurn'); return v >= 0 && v < 3 && localStorage.getItem('sftGorTurn') != null ? v : 1; } catch (e) { return 1; } })(), on: false, fp: true, H: V3(), V: V3(), prev: V3(), last: V3(), wn: V3(), area: null, R: V3(), h0: V3(), by: 0, hy: 0, man: false, acc: 0, t: 0, f: 0, spd: 1, tint: null, spPrev: false, ground: false, prevEq: null, tapT: 0, M: null, tried: false, vh: [], wasC: false, camJump: false };
const F = V3(), Rt = V3(), UP = V3(0, 1, 0), TMP = V3(), TMP2 = V3(), TMP3 = V3(), CORR = V3(), CNEW = V3(), PEN = V3(), SP = V3();
const mkHands = () => [-1, 1].map(side => ({ side, loc: V3(side * .4, -1.1, .85), tgt: V3(), pos: V3(), n: V3(0, 1, 0), c: false, cam: V3(side * .4, -1.1, .85), camRaw: V3(), camT: 0, rel: V3(side * .4, -1.1, .4), fr: V3(), k: 1, sta: false, gr: 0, an: V3(), sq: 0 }));
let hands = mkHands(), BOT = false, CY = 0, CP = 0;   // BOT: şu an bir bot goril hesaplanıyor · CY, CP: bakış yönü
function basis(y) { F.set(-Math.sin(y), 0, -Math.cos(y)); Rt.set(Math.cos(y), 0, -Math.sin(y)); }
const toWorld = (loc, out) => out.copy(GR.H).addScaledVector(Rt, loc.x).addScaledVector(UP, loc.y).addScaledVector(F, loc.z);
const shoulder = (h, out, H = GR.H) => out.copy(H).addScaledVector(Rt, h.side * .22).addScaledVector(UP, -.3);
const snd = (id, o) => { try { if (BOT) { if (GR.H.distanceTo(G.player.position) > 26) return; o = { ...o, at: GR.H, range: 26 }; } G.play(id, o); } catch (e) {} }, buzz = ms => { if (G.touchMode && !BOT) try { navigator.vibrate(ms); } catch (e) {} };

/* ---------- 🧱 katılar: küre (p, r) bir yerin içindeyse dışarı itme ---------- */
let NB = [], NBt = 0, NBc = V3(1e9, 0, 0);
function nearby(dt) {   // yalnızca yakındaki engeller (her kare binlerce engeli taramamak için)
  NBt -= dt; const H = GR.H; if (NBt > 0 && Math.abs(H.x - NBc.x) < 2.5 && Math.abs(H.z - NBc.z) < 2.5) return;
  NBt = .35; NBc.copy(H); NB = [];
  for (const o of G.obstacles) { if (o.pass) continue; const e = (o.box ? Math.max(o.hx, o.hz) : (o.r || .5)) + 7; if (Math.abs(o.x - H.x) < e && Math.abs(o.z - H.z) < e) NB.push(o); }
}
function solidPush(p, r, out, noG) {   // noG: yere bakma (yalnız duvarlar ve eşyalar)
  out.set(0, 0, 0); SP.copy(p); let hit = false;
  if (!noG) { const g = G.groundAt(SP.x, SP.z, SP.y + r * .5); if (SP.y - r < g) { const d = g - (SP.y - r); SP.y += d; out.y += d; hit = true; } }
  for (const o of NB) {
    if (o.pass) continue;
    const ex = (o.box ? o.hx : (o.r || .5)) + r, ez = (o.box ? o.hz : (o.r || .5)) + r, dx = SP.x - o.x, dz = SP.z - o.z;
    if (dx > ex || dx < -ex || dz > ez || dz < -ez) continue;
    const top = o.stand ? o.h : o.top, bot = o.y0 !== undefined ? o.y0 : o.tb != null ? o.tb : -1e9;
    if (!(top > -1e8) || SP.y - r >= top || SP.y + r <= bot) continue;
    let side, nx = 0, nz = 0;
    if (o.poly) { PQ.copy(SP); if (!G.polyPush(o, PQ, r)) continue; nx = PQ.x - SP.x; nz = PQ.z - SP.z; side = Math.hypot(nx, nz) || 1e-4; nx /= side; nz /= side; }   // eğik binaların gerçek duvarı
    else if (o.box) { const px = ex - Math.abs(dx), pz = ez - Math.abs(dz); if (px < pz) { side = px; nx = Math.sign(dx) || 1; } else { side = pz; nz = Math.sign(dz) || 1; } }
    else { const d = Math.hypot(dx, dz); side = (o.r || .5) + r - d; if (side <= 0) continue; nx = d > 1e-4 ? dx / d : 1; nz = d > 1e-4 ? dz / d : 0; }
    const up = top - (SP.y - r), dn = bot > -1e8 ? (SP.y + r) - bot : 1e9;
    if (up <= side && up <= dn) { SP.y += up; out.y += up; }
    else if (dn <= side) { SP.y -= dn; out.y -= dn; }
    else { SP.x += nx * side; SP.z += nz * side; out.x += nx * side; out.z += nz * side; }
    hit = true;
  }
  return hit ? out : null;
}
const PQ = V3(), CQ = V3(), HIT = V3(), HN = V3();
function cast(p, d, L, r = .06, noG = true) {   // p'den d yönünde ilk yüzey: uzaklık (yoksa -1) · HIT: değdiği yer, HN: yüzeyin yönü
  for (let s = 0; s <= L; s += noG ? .08 : .12) { CQ.copy(p).addScaledVector(d, s); if (!solidPush(CQ, r, PEN, noG)) continue; HN.copy(PEN); if (HN.lengthSq() < 1e-8) HN.copy(d).negate(); HN.normalize(); HIT.copy(CQ).add(PEN).addScaledVector(HN, -r); return Math.max(0, CQ.copy(HIT).sub(p).dot(d)); }
  return -1;
}

/* ---------- ⌨️ klavye / joystick / fare: gövde fiziği ----------
   st: g yerde · a havada · w duvarda · m: kenardan yukarı çekiş */
const mkL = () => ({ st: 'g', n: V3(), gy: 0, gv: 0, ph: 0, jb: 0, co: 0, lock: 0, wt: 0, run: 0, land: 0, held: false, m: null, sp: 0 });
let L = mkL();
const WISH = V3(), CF = V3(), WT = V3(), LOOK = V3(), Q1 = V3(), Q2 = V3(), Q3 = V3();
const HT = 1.14, WALK = 6, RUN = 13, JUMP = 8.8;
const busy = h => h.gr === 1 || h.gr === 2, lookDir = out => { const y = CY, p = CP; return out.set(-Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)); };
function ledge(d, x, z, lo) {   // (x, z)'de üstüne çıkılacak bir yer var mı
  const H = GR.H, y = G.groundAt(x, z, H.y + .7); if (!(y > lo && y < H.y + 1.06)) return false;
  for (const [px, py, pz] of [[x, y + 1.05, z], [H.x, y + 1.05, H.z], [H.x, (H.y + y + 1.05) / 2, H.z]]) if (solidPush(Q2.set(px, py, pz), .2, PEN, true)) return false;   // yol açık mı (tavanın içinden geçmesin)
  Q2.set(x, y + HT, z); const up = Q2.y - H.y, sp = Math.hypot(GR.V.x, GR.V.z);
  L.m = { t: 0, d: CL(.17 + .17 * Math.max(0, up), .17, .5) / (1 + .25 * L.run), a: H.clone(), b: Q2.clone(), dir: d.clone(), v: Math.max(3, Math.min(sp, RUN)), e: V3(x, y, z).addScaledVector(d, -.3) };
  for (const h of hands) { h.gr = 0; plant(h, Q3.copy(L.m.e).addScaledVector(d, .06).add(PQ.set(-d.z, 0, d.x).multiplyScalar(h.side * .34)), UP, .3); } return true;
}
function front(d, reach) {   // önünde: 0 boş · 1 tırmanılacak duvar · 2 kenar (çekişe başladı)
  Q1.copy(GR.H); Q1.y -= .35; let s = cast(Q1, d, reach); const tall = s >= 0; if (!tall) { Q1.y -= .4; s = cast(Q1, d, reach); }
  if (s < 0 || HN.dot(d) > -.4) return 0; const n = Q3.copy(HN), hx = HIT.x + d.x * .4, hz = HIT.z + d.z * .4; L.n0 = (L.n0 || V3()).copy(n);
  if (ledge(d, hx, hz, L.st === 'a' ? GR.H.y - 1.1 : L.gy + .3)) return 2; return tall ? 1 : 0;
}
function jump(dir, up, fwd) {   // eller basılı kalıp iter, sonra havalanır
  const V = GR.V; V.y = Math.max(up, V.y * .4 + up); if (fwd) V.addScaledVector(dir, fwd); L.jb = L.co = 0; L.held = true; L.st = 'a'; snd('jump'); buzz(12);
  for (const h of hands) if (!h.sta && !busy(h) && L.pushG) plant(h, Q3.copy(GR.H).addScaledVector(Rt, h.side * .36).addScaledVector(F, .1).setY(L.gy), UP, 0);
}
function body(H, V) {   // 🧍 kafa ve gövde küreleri duvarların içine girmesin
  for (const [y, r] of [[0, .24], [-.42, .3], [-.72, .2]]) { Q1.copy(H); Q1.y += y; if (!solidPush(Q1, r, PEN, true)) continue; H.add(PEN); const n = Q2.copy(PEN).normalize(), v = V.dot(n); if (v < 0) V.addScaledVector(n, -v); }
}
function sub(dt, I) {
  const H = GR.H, V = GR.V, hang = hands.some(h => h.gr === 2), pull = hang && hands.some(h => h.gr === 2 && h.n.y > .6);
  L.gy = G.groundAt(H.x, H.z, H.y - 1.2); let h = H.y - L.gy; const lgv = L.gp == null ? 0 : CL((L.gy - L.gp) / dt, -9, 9); L.gp = L.gy; L.gv += (lgv - L.gv) * Math.min(1, dt * 18); if (Math.abs(lgv) >= 9) L.gv = 0;
  // ✋ tutunan el gövdeyi kendine çeker
  if (hang) for (const q of hands) if (q.gr === 2) {
    const S = shoulder(q, Q1), D = Q2.copy(q.an).sub(S), flat = q.n.y > .6; if (flat) { D.y = Math.max(0, D.y); } const d = D.length() || 1e-4; D.divideScalar(d); q.len = Math.max(flat ? .1 : .6, q.len - 24 * dt); if (!flat && D.y > .2) L.st = 'a';
    if (d > q.len) { const vr = V.dot(D); V.addScaledVector(D, CL((d - q.len) * 95 - vr * 4, 0, 170) * dt); } if (!flat && d < .9) V.multiplyScalar(Math.exp(-6 * dt));
    q.gt += dt; if (flat && (d < .5 || q.gt > .3 && Q3.copy(q.an).sub(H).setY(0).dot(Q2.copy(V).setY(0)) < 0)) { q.gr = 3; lift(q); V.y = Math.max(V.y, 3.8); L.st = 'a'; L.co = .12; }   // yerdeki tutuşun üstünden geçtin: hoplayıp fırla
  }
  if (L.st === 'w' && hang) L.st = 'a';
  if (L.st === 'w') {
    const n = L.n, into = -CF.dot(n), T1 = WT.set(n.z, 0, -n.x), mu = into > -.2 ? -WISH.dot(n) * (CP > 1 ? -1 : 1) : 0, ms = WISH.dot(T1), up = mu + (Math.abs(into) < .75 ? -Math.sin(CP) * I.z * .8 : 0);
    Q1.copy(H); Q1.y -= .35; let s = cast(Q1, Q2.copy(n).negate(), 1.2);
    if (L.jb > 0) { V.copy(n).multiplyScalar(6.6).addScaledVector(T1, ms * 3); if (into < .2) V.addScaledVector(CF, 3); L.lock = .3; L.pushG = false; jump(CF, 7.8, 0); H.addScaledVector(n, .1); }
    else if (into < .3 && WISH.dot(n) > .5) { V.copy(WISH).multiplyScalar(4.5).setY(2.5); L.lock = .3; L.st = 'a'; }   // uzağa bakıp yürü: bırakır
    else if (s < 0) { if (ledge(Q2.clone(), H.x - n.x * .95, H.z - n.z * .95, H.y - 1.3)) return; L.st = 'a'; if (up > .2) V.y = Math.max(V.y, 3); }
    else {
      n.lerp(Q3.copy(HN).setY(0).normalize(), fall(16, dt)).normalize(); const sp = mix(6.6, 10.5, L.run) * GR.spd * (1 + .22 * Math.cos(L.ph * 4 * PI)), k = Math.max(1, Math.hypot(ms, up));
      Q1.copy(T1).multiplyScalar(ms / k * sp).addScaledVector(UP, up / k * sp).addScaledVector(n, (.5 - s) * 11); V.lerp(Q1, fall(13, dt));
      if (up > .2) { Q1.copy(H); Q1.y += .12; if (cast(Q1, Q2.copy(n).negate(), 1.2) < 0 && ledge(Q2.clone(), H.x - n.x * .95, H.z - n.z * .95, H.y - 1.3)) return; }
      if (h < HT && up <= 0 && V.y <= .1) { L.st = 'g'; }
    }
  } else if (L.st === 'g') {
    L.co = .13; const sp = mix(WALK, RUN, L.run) * GR.spd * (1 + .09 * Math.cos(L.ph * 4 * PI)), cur = Math.hypot(V.x, V.z), wl = Math.hypot(WISH.x, WISH.z), tx = WISH.x * sp, tz = WISH.z * sp, dx = tx - V.x, dz = tz - V.z, dd = Math.hypot(dx, dz);
    const ac = (pull ? 3 : wl < .05 ? 30 : cur > sp * 1.08 && V.x * WISH.x + V.z * WISH.z > 0 ? 8 : 62) * dt; if (dd > 1e-4) { const k = Math.min(1, ac / dd); V.x += dx * k; V.z += dz * k; }   // hızlı geldiysen hızını hemen kaybetmezsin
    const run = Math.min(1, cur / RUN), ht = HT - .12 * run + run * .1 * Math.abs(Math.sin(L.ph * 2 * PI)) + (wl < .05 && cur < .3 ? Math.sin(G.elapsed * 1.9) * .012 : 0); V.y += ((L.gy + ht - H.y) * 210 - (V.y - L.gv) * 25) * dt;
    if (L.jb > 0) { L.pushG = true; V.y = 0; jump(WISH, JUMP, 1.3); } else if (h > HT + .45) L.st = 'a';
  } else {
    const g = V.y > 0 ? (I.jump || !L.held ? 14 : 21) : 18; V.y = Math.max(-34, V.y - g * (hang ? .55 : 1) * dt); const cur = Math.hypot(V.x, V.z), lim = Math.max(cur, 7);
    V.x += WISH.x * 24 * dt; V.z += WISH.z * 24 * dt; const c2 = Math.hypot(V.x, V.z); if (c2 > lim) { V.x *= lim / c2; V.z *= lim / c2; }
    if (L.jb > 0 && L.co > 0) { L.pushG = true; jump(WISH, JUMP, 1.3); }
    else if (L.jb > 0 && L.lock <= 0) { Q1.copy(H); Q1.y -= .35; if (solidPush(Q1, .75, PEN, true) && Math.abs(PEN.y) < .02) { const n = Q3.copy(PEN).normalize(); V.multiplyScalar(.5).addScaledVector(n, 5.4); L.lock = .2; L.pushG = false; jump(WISH, 7.8, 2.2); } }   // duvarın yanında havada zıpla: sek
    if (h <= HT && V.y <= 0 && L.st === 'a') land();
  }
  if (V.lengthSq() > 576 && hang) V.setLength(24);
  H.addScaledVector(V, dt); if (H.y < L.gy + .5) { H.y = L.gy + .5; if (V.y < 0) V.y = 0; } body(H, V);
}
function land() {
  const v = -GR.V.y, k = CL((v - 2) / 14, 0, 1); L.st = 'g'; L.held = false; L.land = k; if (v < 1.5) return; snd('land', { k: .3 + k * .7 }); if (k > .2) { buzz(10 + k * 25); for (let i = 0; i < 6 + k * 14; i++) G.spawnDust(GR.H.x, L.gy, GR.H.z, .8, .8 + k, 0, 0, G.groundDust()); }
  for (const h of hands) if (!busy(h)) { Q3.copy(GR.H).addScaledVector(Rt, h.side * .42).addScaledVector(F, (GR.fp ? .8 : .4) + Math.min(.3, Math.hypot(GR.V.x, GR.V.z) * .05)); Q3.y = G.groundAt(Q3.x, Q3.z, GR.H.y - .7); plant(h, Q3, UP, 0); }
}
function loco(dt, I) {
  const H = GR.H, V = GR.V; WISH.copy(F).multiplyScalar(I.z).addScaledVector(Rt, I.x); CF.copy(F); lookDir(LOOK);
  if (GR.fp) GR.by = CY; else { const t = hands.some(busy) ? CY : L.st === 'w' ? Math.atan2(L.n.x, L.n.z) : Math.hypot(V.x, V.z) > .7 ? Math.atan2(-V.x, -V.z) : GR.by; GR.by += wrap(t - GR.by) * fall(11, dt); } basis(GR.by);   // 3. şahısta gövde gittiği yöne döner
  if (!BOT && G.vy > 3) { V.y = Math.max(V.y, G.vy); L.st = 'a'; L.held = false; } if (!BOT && G.vel.x * G.vel.x + G.vel.z * G.vel.z > 4) V.add(TMP.copy(G.vel).setY(0));   // trambolin, patlama: oyunun verdiği hız
  L.jb = I.hit ? .14 : L.jb - dt; L.co -= dt; L.lock -= dt; L.run += ((I.run ? 1 : 0) - L.run) * fall(7, dt); L.land *= Math.exp(-6 * dt);
  if (L.jb > 0 && hands.some(h => h.gr === 2)) { for (const h of hands) h.gr = 0; V.multiplyScalar(.6).addScaledVector(LOOK, 8); L.pushG = false; L.lock = .25; jump(LOOK, Math.max(5, 5 + LOOK.y * 4), 0); }   // asılıyken zıpla: baktığın yöne fırla
  for (const h of hands) grabTick(h, dt);
  const ox = H.x, oz = H.z, wl = Math.hypot(WISH.x, WISH.z);
  if (L.m) {   // 🧗 kenardan yukarı çekiş
    const m = L.m; m.t += dt / m.d; const k = Math.min(1, m.t), y = 1 - (1 - Math.min(1, k * 1.25)) ** 3, x = ez(CL((k - .12) / .88, 0, 1)); H.set(mix(m.a.x, m.b.x, x), mix(m.a.y, m.b.y, y), mix(m.a.z, m.b.z, x));
    if (k >= 1) { L.m = null; L.st = 'g'; L.gp = null; V.copy(m.dir).multiplyScalar(wl > .1 ? m.v : 1.2).setY(0); if (L.jb > 0) { L.gy = m.b.y - HT; } }
  } else {
    if (wl > .3 && L.st !== 'w' && L.lock <= 0 && !hands.some(h => h.gr === 2)) {   // önünde duvar ya da kenar var mı
      const d = Q3.copy(WISH).normalize().clone(), sp = Math.max(0, V.x * d.x + V.z * d.z), r = front(d, .5 + sp * .045);
      if (r === 1 && ((L.wt += dt) > .1 || L.st === 'a' || sp > 5)) { L.st = 'w'; L.n.copy(L.n0).setY(0).normalize(); const t = V.dot(L.n); V.addScaledVector(L.n, -t); V.y = CL(V.y, -2, 6) + sp * .4; for (const h of hands) if (!busy(h)) { h.sta = false; h.c = false; h.k = 0; h.fr.copy(h.pos).sub(H); } L.ph = 0; snd('land', { k: .25 }); } else if (!r) L.wt = 0;
    } else L.wt = 0;
    if (!L.m) { const n = Math.ceil(dt / .0125); for (let k = 0; k < n && !L.m; k++) sub(dt / n, I); }
    if (!L.m) { TMP2.set(H.x, Math.max(H.y - HEAD_H, L.st === 'g' ? L.gy + .02 : -1e9), H.z); G.collideObstacles(TMP2, .3); const ax = TMP2.x - H.x, az = TMP2.z - H.z, a = Math.hypot(ax, az); if (a > 1e-4 && a < 3) { H.x = TMP2.x; H.z = TMP2.z; const v = (V.x * ax + V.z * az) / a; if (v < 0) { V.x -= ax / a * v; V.z -= az / a * v; } } }   // oda ve bölge sınırları
  }
  L.sp = Math.hypot(H.x - ox, H.z - oz) / Math.max(dt, 1e-4);
}

/* ---------- 🤚 baktığın yere tutunma: gr 0 boş · 1 uzanıyor · 2 tuttu · 3 bıraktı (tuş hâlâ basılı) ---------- */
const REACH = 6;   // tutunan el bu kadar uzağa uzar
function aim() {   // ekranın ortasındaki yer: HIT / HN
  const c = GR.fp ? GR.R : G.camera.position; TMP3.copy(LOOK); Q1.copy(c).addScaledVector(TMP3, Math.max(.25, Q2.copy(GR.H).sub(c).dot(TMP3))); return cast(Q1, TMP3, REACH, .07, false) >= 0;
}
function grabTick(h, dt) {
  if (!h.hold) { if (h.gr) { if (h.gr === 2) { GR.V.addScaledVector(LOOK, 3.2); L.co = .1; L.held = false; h.fr.copy(h.pos).sub(GR.H); } h.gr = 0; h.sta = h.c = false; h.k = 0; h.fr.copy(h.pos).sub(GR.H); } return; }
  if (h.gr === 0) { h.gr = 1; h.gt = 0; h.sta = h.c = false; h.fr.copy(h.pos).sub(GR.H); h.ok = aim(); if (h.ok) { h.an.copy(HIT); h.n.copy(HN); } }
  if (h.gr === 1) {
    h.gt += dt; const S = shoulder(h, Q1), k = Math.min(1, h.gt / .09); if (!h.ok) { Q2.copy(S).addScaledVector(LOOK, 1.5); if (k >= 1 && solidPush(Q2, .16, PEN)) { h.ok = true; h.an.copy(Q2).add(PEN); h.n.copy(PEN).normalize(); } } else Q2.copy(h.an);
    h.pos.lerpVectors(Q3.copy(h.fr).add(GR.H), Q2, ez(k)); h.c = false; if (h.ok && k >= 1) { h.gr = 2; h.c = true; h.pos.copy(h.an); h.len = h.an.distanceTo(S); h.sq = 1; if (L.m) L.m = null; L.st = L.st === 'w' ? 'a' : L.st; snd('land', { k: .35 }); buzz(14); }
  } else if (h.gr === 2) h.pos.copy(h.an);
}

/* ---------- 🦍 eller: gerçek yüzeye bas, gövde geçerken yerinde kal, kaldır, öne savur ---------- */
function plant(h, p, n, k) {
  h.sta = h.c = true; h.pos.copy(p).addScaledVector(n, .035); h.n.copy(n); h.sq = 1;
  if (k && GR.tapT <= 0) { GR.tapT = .07; snd('land', { k, gain: .8 }); }
}
function lift(h) { h.sta = h.c = false; h.k = 0; h.fr.copy(h.pos).sub(GR.H); }
function slope(x, z, y, out) { const e = .25, a = G.groundAt(x + e, z, y) - G.groundAt(x - e, z, y), b = G.groundAt(x, z + e, y) - G.groundAt(x, z - e, y); return Math.abs(a) > .5 || Math.abs(b) > .5 ? out.copy(UP) : out.set(-a, e * 2, -b).normalize(); }
const GD = V3(), TR = V3(), NS = V3();
function arms(dt) {
  const H = GR.H, V = GR.V, hs = Math.hypot(V.x, V.z);
  if (L.m) return;
  if (L.st === 'w') {
    const n = L.n, R = WT.set(n.z, 0, -n.x), ms = V.dot(R), mu = V.y, sp = Math.hypot(ms, mu), go = sp > .5, D = .55, S = 1.9; if (go) L.ph += sp * dt / S;
    hands.forEach((h, i) => {
      if (busy(h)) return; const u = (L.ph + i * .5) % 1, a = go ? D * S / 2 : 0, want = () => {   // omuz hizasının üstünde, gidilen yöne uzanıp duvarı tutar
        for (const w of [.34, .15, 0]) for (const lo of [0, .45]) { TR.copy(R).multiplyScalar(h.side * w + (go ? ms / sp * a : 0)); TR.y += -.12 - lo + (go ? mu / sp * a : .1); Q1.copy(H).add(TR).addScaledVector(n, .1); if (cast(Q1, Q2.copy(n).negate(), 1.3) >= 0 && HN.y < .5) { TR.copy(HIT).sub(H); return true; } } return false; };
      if (h.sta) { if (go ? u >= D : false) lift(h); else if (h.pos.distanceTo(shoulder(h, Q1)) > LA * 1.12) { lift(h); h.sk = true; } else return; }
      const ok = want(); if (!ok) TR.copy(R).multiplyScalar(h.side * .3).setY(.1).addScaledVector(n, -.4);
      if (go && !h.sk && u < D && ok) { plant(h, HIT, HN, .16); return; } if (u >= D) h.sk = false;
      h.k = go && !h.sk ? CL((u - D) / (1 - D), 0, 1) : Math.min(1, h.k + dt / .16); if (!go && h.k >= 1 && ok) { plant(h, HIT, HN, .12); return; }
      h.pos.copy(H).add(Q1.lerpVectors(h.fr, TR, ez(h.k))).addScaledVector(n, .2 * Math.sin(PI * h.k));
    }); return;
  }
  if (L.st === 'a') {
    const up = V.y > 1, near = V.y < 0 && H.y - L.gy < 2.2; hands.forEach((h, i) => {
      if (busy(h)) return; if (h.sta) { if (h.pos.distanceTo(shoulder(h, Q1)) < LA * 1.08) return; lift(h); }   // iten el yerde kalır, kol açılınca bırakır
      const fl = Math.sin(G.elapsed * 7 + i * 2.4) * .05; TR.copy(Rt).multiplyScalar(h.side * (up ? .46 : near ? .44 : .62)).addScaledVector(F, up ? .02 : near ? .5 : .42); TR.y = up ? -.98 : near ? -.95 : -.42 + fl;
      h.fr.lerp(TR, fall(up ? 9 : 11, dt)); h.pos.copy(H).add(h.fr); h.k = 0;
    }); return;
  }
  const go = hs > .8, S = mix(2.4, 5.6, CL((hs - 4) / 8, 0, 1)), D = Math.min(.55, 1.2 / S), run = CL((hs - 5) / 7, 0, 1); if (go) { if (!L.go) L.ph = Math.round(L.ph * 2) / 2; L.ph += hs * dt / S; GD.set(V.x / hs, 0, V.z / hs); } L.go = go; const fw = GR.fp ? .46 : 0;   // 1. şahısta eller önde: görürsün
  hands.forEach((h, i) => {
    if (busy(h)) return; const o = hands[1 - i], u = (L.ph + i * .5) % 1;
    if (go) TR.copy(GD).multiplyScalar(D * S / 2 + .06).addScaledVector(F, fw).addScaledVector(Rt, h.side * mix(.4, .32, run)); else TR.copy(Rt).multiplyScalar(h.side * .42).addScaledVector(F, .42 + fw);
    const x = H.x + TR.x, z = H.z + TR.z, y = G.groundAt(x, z, H.y - .7), deep = H.y - y > 1.75; TR.y = deep ? -1.05 : y - H.y + .035;
    if (h.sta) { const far = h.pos.distanceTo(shoulder(h, Q1)) > LA * 1.1; if (go ? u >= D || far : far || (o.sta || busy(o)) && Math.hypot(h.pos.x - x, h.pos.z - z) > .4) { lift(h); h.sk = go && u < D; } else return; }
    if (go && !h.sk && u < D && !deep) { plant(h, Q3.set(x, y, z), slope(x, z, y + .1, NS), .13 + run * .12); if (run > .5) for (let k = 0; k < 2; k++) G.spawnDust(x, y, z, .25, .7, -GD.x, -GD.z, G.groundDust()); return; }
    if (u >= D) h.sk = false; h.k = go && !h.sk ? CL((u - D) / (1 - D), 0, 1) : Math.min(1, h.k + dt / .19);
    if (!go && h.k >= 1 && !deep) { plant(h, Q3.set(x, y, z), slope(x, z, y + .1, NS), .1); return; }
    const e = ez(Math.min(1, h.k * 1.12)); h.pos.copy(H).add(Q1.lerpVectors(h.fr, TR, e)); h.pos.y += Math.sin(PI * h.k) * (.18 + .08 * run); h.pos.addScaledVector(Rt, h.side * .1 * Math.sin(PI * h.k));
  });
}

/* ✋ parmakla el: aşağı kaydır = yere bas ve geri çek (ileri fırlarsın) · yukarı kaydır = el havadan öne uzanır */
const PAD = [0, 1].map(() => ({ on: false, p: 0, q: 0, v: 0, d: 1 }));
function padLoc(h, P, dt) {
  const v = (P.p - (P.l == null ? P.p : P.l)) / Math.max(dt, 1e-3); P.l = P.p; P.v = P.v * .5 + v * .5; if (P.v > .5) P.d = 1; else if (P.v < -.5) P.d = -1; const t = (P.p + 1) / 2;
  h.loc.set(h.side * .38 + P.q * .7, P.d > 0 ? -1.22 - .34 * CL((t - .55) / .45, 0, 1) + .5 * CL((.18 - t) / .18, 0, 1) : -.6 + .75 * CL((.3 - t) / .3, 0, 1), 1.4 - 2.05 * t);
}

/* ---------- ⚙️ parmakla / kamerayla: el fiziği ---------- */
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
        if (h.n.y > .6 && h.auto === false && !(h.st > 0) && -h.lv > 6) { h.slT = GR.t || 0; const o = hands.find(q => q !== h), both = o.slT != null && Math.abs(GR.t - o.slT) < .25; if (both || -h.lv > 11) GR.slamV = Math.max(GR.slamV || 0, -h.lv); }   // 🦍 eli yere hızlı vurdun
        if (h.n.y > .6) { CNEW.add(TMP2.copy(h.pos).sub(h.tgt)); nn++; }   // ilk değiş: yerdeyse gövdeyi kaldır (hız vermez) · duvarda el yüzeyde durur
        if (GR.tapT <= 0 && h.pos.distanceTo(h.tgt) > .02) { GR.tapT = .12; try { G.play('land', { k: .18, gap: .1 }); } catch (e) {} }
      }
    }
  }
  if (GR.slamV) {   // ⤒ yere ne kadar hızlı vurursan o kadar yükseğe zıpla
    const v = GR.slamV, k = CL(1 + (v - 6) * 1.3, 1, 10); GR.slamV = 0; V.y = Math.max(V.y, 6.8 * Math.sqrt(k));   // ⤒ yükseklik: normal zıplamanın 1–10 katı (vuruş hızına göre)
  }
  if (nc || nn) { CORR.add(CNEW).multiplyScalar(1 / (nc + nn)); if (CORR.length() > .45) CORR.setLength(.45); H.add(CORR); if (nn) { CNEW.multiplyScalar(1 / (nc + nn)); GR.prev.add(CNEW); } }
  // 🧍 gövde: kafa ve karın küresi duvarların, yerin içine girmesin
  GR.ground = false;
  for (let k = 0; k < 2; k++) {
    if (solidPush(H, .3, PEN)) { H.add(PEN); const n = TMP.copy(PEN).normalize(), vn = V.dot(n); if (vn < 0) V.addScaledVector(n, -vn); }
    TMP2.copy(H).addScaledVector(F, -.2); TMP2.y -= .62;
    if (solidPush(TMP2, .38, PEN)) { H.add(PEN); const n = TMP.copy(PEN).normalize(), vn = V.dot(n); if (vn < 0) V.addScaledVector(n, -vn); if (PEN.y > 0) GR.ground = true; }
  }
  if (nc || nn) {   // tutunurken hız elin itişinden
    TMP.copy(H).sub(GR.prev).divideScalar(Math.max(dt, 1e-3)); if (TMP.length() > 22) TMP.setLength(22); if (GR.mt > 0 && TMP.y > 4.5) TMP.y = 4.5;   // kenara çıkarken fırlamasın
    if (nc) { GR.vh.push(TMP.clone()); if (GR.vh.length > 6) GR.vh.shift(); if (!camM) V.set(0, 0, 0); }   // tutunurken serbest hız yok: hızı el verir
  } else {
    if (GR.wasC && GR.vh.length) {   // 🦍 iki el de kalktı: son itişlerin ortalamasıyla fırla (Gorilla Tag gibi)
      TMP.set(0, 0, 0); for (const v of GR.vh) TMP.add(v); TMP.multiplyScalar((camM ? 1.5 : 1.35) / GR.vh.length); { const mx = 16; if (TMP.length() > mx) TMP.setLength(mx); }
      const wh = hands.find(h => h.n.y < .6 && !h.fast); if (wh) { const o = TMP.dot(wh.n); if (o > 0) TMP.addScaledVector(wh.n, -o * .9); }   // duvardan yavaşça bırakınca fırlamazsın
      if (TMP.lengthSq() > V.lengthSq()) V.copy(TMP); GR.vh.length = 0;
    }
    if (GR.ground) { V.x *= Math.exp(-7 * dt); V.z *= Math.exp(-7 * dt); if (V.y < 0) V.y = 0; }
  }
  for (const h of hands) if (h.c && Math.abs(h.n.y) < .5) { GR.wn.copy(h.n); GR.wT = GR.t || 0; }
  GR.wasC = nc + nn > 0; GR.mt = (GR.mt || 0) - dt; GR.t += dt;
  // alan sınırı
  const A = G.AREAS && G.AREAS[G.curKey];
  if (A && A.r) { const dx = H.x - A.cx, dz = H.z - A.cz, d = Math.hypot(dx, dz); if (d > A.r) { H.x = A.cx + dx / d * A.r; H.z = A.cz + dz / d * A.r; } }
}

function manual(dt, I) {   // sabit 60 adımlı: her ekran hızında aynı his
  const V = GR.V, off = () => { for (const h of hands) h.c = false; GR.wasC = false; GR.vh.length = 0; snd('jump'); buzz(12); }, touchs = GR.ground || hands.some(h => h.c);
  if (I.hit) { if (GR.t - (GR.wT ?? -9) < .4) { V.copy(GR.wn).multiplyScalar(4.8).setY(6); for (const h of hands) h.pos.addScaledVector(GR.wn, .3); off(); } else if (touchs) { V.y = Math.max(V.y, 0) * .3 + 6.6; off(); } }   // 🧱 duvarda zıpla: duvardan sek
  camStep(dt);
  CAM.ts = (CAM.ts || 0) + ((CAM.on ? CAM.turn : 0) - (CAM.ts || 0)) * Math.min(1, dt * 12); if (CAM.on && Math.abs(CAM.ts) > .01) { G.yaw += CAM.ts * dt; basis(G.yaw); }   // 📷 başını eğerek dön (yumuşak)
  if (GR.camJump) { const k = +GR.camJump; GR.camJump = false; if (touchs) { V.y = Math.max(V.y, 0) * .3 + 6.8 * Math.sqrt(CL(1 + (k - 7) * .6, 1, 10)); V.addScaledVector(F, 2.4); off(); } }
  if (!touchs) V.addScaledVector(F, I.z * .8 * dt).addScaledVector(Rt, I.x * .8 * dt);   // havada çok hafif yön
  hands.forEach((h, i) => {
    if (h.camT > 0) { h.camT -= dt; h.elbT = (h.elbT || 0) - dt; h.cam.lerp(h.camRaw, fall(28, dt)); h.loc.copy(h.cam); } else if (PAD[i].on) padLoc(h, PAD[i], dt); else h.loc.set(h.side * .4, -1.1, .85);
    h.auto = !(h.camT > 0); (h.l2 || (h.l2 = V3())).copy(h.loc); if (!h.l1) h.l1 = h.loc.clone();
  });
  GR.acc = Math.min(GR.acc + dt, .1); const n = GR.acc * 60 + 1e-6 | 0; GR.acc -= n / 60; for (let k = 0; k < n; k++) { for (const h of hands) h.loc.lerpVectors(h.l1, h.l2, (k + 1) / n); GR.h0.copy(GR.H); step(1 / 60); } if (n) for (const h of hands) h.l1.copy(h.l2);
  GR.R.lerpVectors(GR.h0, GR.H, CL(GR.acc * 60, 0, 1));
}

/* ---------- 🦍 görünüş: çöp adam tarzı goril ---------- */
const lathe = (P, n) => new T.LatheGeometry(P.map(p => new T.Vector2(p[0], p[1])), n);
const SPH = new T.SphereGeometry(1, 18, 14), GEO = {
  torso: lathe([[0, -.06], [.1, -.05], [.165, .02], [.185, .14], [.18, .28], [.215, .46], [.262, .64], [.27, .76], [.225, .88], [.13, .96], [0, .98]], 20),   // y 0-1: kalça → omuz
  up: lathe([[.088, 0], [.104, .18], [.1, .4], [.082, .75], [.07, 1]], 12), fo: lathe([[.07, 0], [.088, .16], [.098, .38], [.086, .7], [.062, 1]], 12), fin: new T.CapsuleGeometry(.021, .045, 3, 8) };
function build(color) {
  const col = new T.Color(color), S = (c, r = .7) => new T.MeshStandardMaterial({ color: c, roughness: r }), body = S(col), chest = S(col.clone().lerp(new T.Color(0x8a8f9c), .22)), skin = S(0xf4f4f4, .6), dark = S(0x24242a, .55), palm = S(0x34343d, .6);
  const g = new T.Group(), mk = (geo, mat, par = g) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; par.add(m); return m; };
  const head = new T.Group(), eyes = new T.Group(); g.add(head); head.add(eyes);
  const P_ = (mat, sx, sy, sz, x, y, z, par = head) => { const m = new T.Mesh(SPH, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); par.add(m); return m; };
  const white = S(0xffffff, .25), pink = S(0xff9eb5, .8), peach = S(0xffd9c2);
  P_(skin, .29, .27, .28, 0, 0, 0).castShadow = true;   // 🐵 büyük yuvarlak kafa
  P_(peach, .2, .15, .1, 0, -.06, -.2);   // yüz / ağız çevresi
  eyes.position.set(0, .05, -.245); for (const s of [-1, 1]) {
    P_(white, .072, .085, .04, s * .085, 0, 0, eyes);   // iri gözler
    P_(dark, .042, .05, .03, s * .085, -.005, -.025, eyes); P_(white, .014, .014, .01, s * .07, .015, -.05, eyes);   // göz bebeği + parıltı
    P_(pink, .035, .022, .01, s * .15, -.05, -.24);   // yanak pembesi
    P_(skin, .085, .085, .045, s * .28, .03, 0); P_(pink, .05, .05, .02, s * .29, .03, -.03);   // yuvarlak kulak
  }
  P_(dark, .028, .018, .015, 0, -.03, -.3);   // minik burun
  const smile = new T.Mesh(new T.TorusGeometry(.05, .009, 6, 16, PI), dark); smile.rotation.z = PI; smile.position.set(0, -.085, -.29); head.add(smile);   // gülümseme
  P_(skin, .06, .07, .06, 0, .28, -.02); P_(skin, .045, .06, .045, .04, .3, .03);   // perçem
  const torso = new T.Group(); g.add(torso); mk(GEO.torso, body, torso).scale.z = .82; for (const s of [-1, 1]) { const m = mk(SPH, chest, torso); m.scale.set(.128, .135, .07); m.position.set(s * .088, .68, -.152); }   // göğüs
  const arms = [-1, 1].map(side => {
    const hand = new T.Group(); g.add(hand); const p = mk(SPH, palm, hand); p.scale.set(.092, .04, .1); const back = mk(SPH, body, hand); back.scale.set(.078, .036, .085); back.position.set(0, .02, .02);
    const fin = [-.066, -.022, .022, .066].map((x, i) => { const a = new T.Group(), b = new T.Group(); a.position.set(x, .004, -.075 - (i % 3 ? .012 : 0)); a.rotation.y = -x * 2.2; const m1 = mk(GEO.fin, palm, a), m2 = mk(GEO.fin, palm, b); for (const m of [m1, m2]) { m.rotation.x = PI / 2; m.position.z = -.034; } b.position.z = -.066; a.add(b); hand.add(a); return [a, b]; });
    const th = new T.Group(), tm = mk(GEO.fin, palm, th); tm.rotation.x = PI / 2; tm.position.z = -.036; tm.scale.setScalar(1.15); th.position.set(-side * .078, .002, -.01); th.rotation.y = side * .85; hand.add(th);
    return { up: mk(GEO.up, body), fo: mk(GEO.fo, body), el: mk(SPH, body), sh: mk(SPH, body), wr: mk(SPH, body), hand, fin, th, q: new T.Quaternion(), cu: .3 };
  });
  return { g, head, eyes, torso, arms, mats: [body, chest], hip: V3(0, -.7, .3), bl: 2, dip: 0 };
}
const EL = V3(), PO = V3(), BX = V3(), BY = V3(), BZ = V3(), MB = new T.Matrix4(), QB = new T.Quaternion();
function ik(s, p, a, b, pole, out) {   // iki kemikli uzuv: dirsek noktası
  TMP.copy(p).sub(s); let d = TMP.length(); if (d < 1e-4) return out.copy(s); d = Math.min(d, a + b - 1e-3); TMP.normalize();
  const x = (a * a - b * b + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, a * a - x * x));
  PO.copy(pole).addScaledVector(TMP, -pole.dot(TMP)); if (PO.lengthSq() < 1e-6) PO.set(0, 1, 0); PO.normalize();
  return out.copy(s).addScaledVector(TMP, x).addScaledVector(PO, hh);
}
function seg(m, a, b, w) { TMP.copy(b).sub(a); const l = TMP.length() || 1e-3; m.position.copy(a); m.quaternion.setFromUnitVectors(UP, TMP.divideScalar(l)); m.scale.set(w, l, w); }
const orient = (y, z, q) => { BY.copy(y); BZ.copy(z).negate(); BZ.addScaledVector(BY, -BZ.dot(BY)); if (BZ.lengthSq() < 1e-5) BZ.copy(F).negate().addScaledVector(BY, F.dot(BY)); BZ.normalize(); BX.crossVectors(BY, BZ); return q.setFromRotationMatrix(MB.makeBasis(BX, BY, BZ)); };   // y: elin üstü, z: parmakların yönü
function pose(M, S, dt) {   // S: { H, by, hy, hp, V, fp, st, man, hands } — F ve Rt gövdeye göre ayarlı
  const H = S.H, V = S.V, wall = S.st === 'w', sp = Math.hypot(V.x, V.z), run = CL((sp - 4) / 8, 0, 1), vf = V.x * F.x + V.z * F.z, vr = V.x * Rt.x + V.z * Rt.z;
  M.head.position.copy(H); M.head.rotation.set(CL(-S.hp * .75, -.9, .9), S.hy, -CL(vr * .018, -.16, .16), 'YXZ'); M.head.visible = M.torso.visible = !S.fp; M.bl -= dt; if (M.bl < -.11) M.bl = 1.5 + Math.random() * 4; M.eyes.scale.y = M.bl < 0 ? .1 : 1;
  // gövde: hıza göre yatar, kalça arkadan savrulur
  if (wall) TMP2.copy(UP).multiplyScalar(-.84).addScaledVector(F, -.06); else if (S.st === 'a') TMP2.copy(UP).multiplyScalar(-.72 + CL(-V.y * .02, -.1, .2)).addScaledVector(F, -.3 - CL(vf * .02, -.1, .16)); else TMP2.copy(UP).multiplyScalar(-.74 + .16 * run).addScaledVector(F, -.34 - .14 * run);
  TMP2.addScaledVector(Rt, -CL(vr * .025, -.15, .15)); M.hip.lerp(TMP2, fall(12, dt));
  const top = V3().copy(H).addScaledVector(UP, -.24).addScaledVector(F, .02), hips = V3().copy(H).add(M.hip); TMP3.copy(top).sub(hips); const len = TMP3.length(); TMP3.divideScalar(len); orient(TMP3, F, QB); M.torso.position.copy(hips); M.torso.quaternion.copy(QB); const br = 1 + Math.sin(G.elapsed * 1.9) * .012; M.torso.scale.set(br, len / .92, br);
  S.hands.forEach((h, i) => {
    const A = M.arms[i], s = shoulder(h, V3(), H), d = s.distanceTo(h.pos), tot = S.man ? UA + FA : Math.max(1.1, d * 1.035), ua = tot * .48, fa = tot * .52; TMP3.copy(Rt).multiplyScalar(h.side * (wall ? .75 : .42)).addScaledVector(F, wall ? -.1 : -.65).addScaledVector(UP, wall ? -.65 : -.3);
    if (h.elbT > 0 && !h.c && d < (ua + fa) * 1.02) toWorld(h.elb, EL); else if (d > (ua + fa) * .999) EL.lerpVectors(s, h.pos, ua / (ua + fa)); else ik(s, h.pos, ua, fa, TMP3, EL);
    const w = CL(1.75 / Math.max(d, .1), .6, 1); A.el.position.copy(EL); A.el.scale.setScalar(.071 * w); A.sh.position.copy(s); A.sh.scale.setScalar(.122); if (S.fp) A.sh.visible = false; else A.sh.visible = true;
    // el: yüzeye yapışır, havada bileğin yönüne bakar · tutunca parmaklar kıvrılır
    const fd = V3().copy(h.pos).sub(EL).normalize(), g = h.gr === 2, up = h.c ? h.n : TMP2.copy(UP).addScaledVector(fd, -fd.y).addScaledVector(F, -.25 * (1 - Math.abs(fd.y))).normalize(), wl = h.c && Math.abs(h.n.y) < .6;
    if (h.c) { if (wl) TMP3.copy(UP).addScaledVector(fd, .45); else TMP3.copy(F).addScaledVector(Rt, h.side * .22); } else TMP3.copy(fd); orient(up, TMP3, QB); A.q.slerp(QB, fall(h.c ? 38 : 16, dt)); h.sq = (h.sq || 0) * Math.exp(-9 * dt);
    A.hand.quaternion.copy(A.q); A.hand.position.copy(h.pos); const sq = h.sq * .22; A.hand.scale.set(1.18 + sq, 1.18 - sq, 1.18 + sq); TMP3.set(0, .012, .075).applyQuaternion(A.q).add(h.pos); A.wr.position.copy(TMP3); A.wr.scale.setScalar(.063 * w); seg(A.up, s, EL, w); seg(A.fo, EL, TMP3, w);
    A.cu += ((h.c ? g ? .75 : wl ? .5 : .06 : h.gr === 1 ? .1 : .5) - A.cu) * fall(18, dt); for (const [a, b] of A.fin) { a.rotation.x = -A.cu * .9; b.rotation.x = -A.cu * 1.25; } A.th.rotation.x = -A.cu * .6;
  });
}

/* ---------- 🎥 kamera: 1. şahısta adım sarsıntısı süzülür, 3. şahısta duvara girmez ---------- */
const CM = { y: 0, roll: 0, fk: 0, f: V3(), d: 4, t: 0 };
function camSet(dt) {
  CY = G.yaw; CP = G.pitch;
  const cam = G.camera, y = G.yaw, p = G.pitch, H = GR.R, V = GR.V, sp = V.length();
  if (Math.abs(CM.y - H.y) > 1.5) CM.y = H.y; CM.y += (H.y - CM.y) * fall(!GR.man && L.st === 'g' ? 13 : 32, dt); CM.y = CL(CM.y, H.y - .2, H.y + .2);
  if (GR.fp) {
    CM.fk += (CL((sp - 9) / 11, 0, 1) * 13 - CM.fk) * fall(5, dt); CM.roll += (CL(-(V.x * Math.cos(y) - V.z * Math.sin(y)) * .0045, -.035, .035) - CM.roll) * fall(8, dt);
    const fv = Math.min(125, FOV + CM.fk + G.WIDE.add()) / Math.max(1, (G.FPT && G.FPT.z) || 1); if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix(); }   // geniş görüş · tekerlek / iki parmak: yakınlaş
    cam.position.set(H.x - Math.sin(y) * .05, CM.y + .03 - L.land * .16, H.z - Math.cos(y) * .05); lookDir(TMP).add(cam.position); cam.lookAt(TMP); cam.rotateZ(CM.roll); return;
  }
  TMP2.set(H.x, CM.y + .25, H.z); if (CM.f.distanceTo(TMP2) > 5) CM.f.copy(TMP2); CM.f.lerp(TMP2, fall(18, dt));
  const b = lookDir(V3()).negate(), d0 = CL(G.dist * .8, 2, 24); let d = cast(CM.f, b, d0, .16, d0 > 9); d = d < 0 ? d0 : Math.max(.5, d - .12); CM.d += (d - CM.d) * (d < CM.d ? 1 : fall(5, dt));
  GR.M.g.visible = CM.d > .9; cam.position.copy(CM.f).addScaledVector(b, CM.d); if (G.curKey === 'blok' && window.__blk) try { __blk.cam(CM.f, cam.position); } catch (e) {}
  const gy = G.groundAt(cam.position.x, cam.position.z, cam.position.y + .4) + .25; if (cam.position.y < gy) cam.position.y = gy; cam.lookAt(TMP.copy(CM.f).addScaledVector(b, -.01));
}

/* ---------- 📷 kamerayla oyna ----------
   1) beden izleme (MediaPipe Pose): omuz-dirsek-bilek; kollar omza göre ölçülür (kameraya uzaklığın önemli değil)
      kolunu öne uzat → el önde · aşağı-geri bastır → yere bas, gövde ileri · kollarını kaldır → yukarı uzan (duvarda tırman)
      başını sağa / sola eğ → dön · iki kolunu birden hızla aşağı vur → zıpla
   2) beden görünmezse (çok yakınsan) el izleme (MediaPipe Hands) · 3) ikisi de yüklenemezse hareket algılama */
const CAM = { on: false, mode: '', pose: null, lm: null, last: 0, stream: null, prevG: null, loading: false, hLoading: false, sc: null, sx: null, miss: 0, turn: 0, slam: 0, wy: [null, null], wv: [0, 0], sk: null, V: null, fs: null };
function camPut(h, lx, ly, lz, t) {   // görüntüden gelen el yeri → oyuna 3 katı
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
const bodyCol = () => { try { return $('bodyColor').value || '#1d1d24'; } catch (e) { return '#1d1d24'; } };
function tick(dt) {
  GR.f++;
  for (let i = REM.length; i--;) if (GR.f % 60 === 0 && (REM[i].p.gor !== REM[i] || !Object.values(G.MP.players).includes(REM[i].p))) { G.scene.remove(REM[i].g); REM.splice(i, 1); }   // giden arkadaşın gorili
  if (!GR.on) {   // kayıtlıysa oyun başlayınca kendiliğinden goril ol
    if (!GR.tried && G.started) { GR.tried = true; try { if (localStorage.getItem('copAdamKarakter') === 'goril') set(true, true); } catch (e) {} }
    return;
  }
  const P = G.player.position;
  if (P.distanceTo(GR.last) > 2.5 || GR.area !== G.curKey) resync();   // ışınlandın / bölge değişti
  G.charHolder.visible = false; if (GR.f % 10 === 0) { const c = GR.tint || bodyCol(); if (c !== GR.col) paint(GR.M, GR.col = c); }
  if (G.photoMode) { GR.M.g.visible = GR.M.head.visible = GR.M.torso.visible = true; return; }
  CY = G.yaw; CP = G.pitch; basis(CY);
  if (dt > 0 && !G.dead) {
    nearby(dt); GR.tapT -= dt; const K = G.keys, J = G.joy, joy = J && J.id !== null, sp = !!K.Space;
    let x = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), z = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0); if (joy) { x += J.x; z -= J.y; } const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
    const I = { x, z, run: !!(K.ShiftLeft || K.ShiftRight || K.KeyE) || joy && Math.hypot(J.x, J.y) > .92, jump: sp, hit: sp && !GR.spPrev }; GR.spPrev = sp;   // joystick sonuna kadar: koş
    const man = hands.some(h => h.camT > 0) || !!(GR.pads && G.touchMode); if (CAM.on && !man) camStep(dt);
    if (man !== GR.man) { GR.man = man; GR.acc = 0; GR.h0.copy(GR.H); GR.vh.length = 0; GR.wasC = false; L.st = 'a'; L.m = L.gp = null; for (const h of hands) { h.hold = h.c = h.sta = false; h.gr = 0; h.k = 0; h.l1 = null; h.elbT = 0; h.fr.copy(h.pos).sub(GR.H); } }
    if (man) { GR.by = G.yaw; manual(dt, I); } else { loco(dt, I); arms(dt); GR.R.copy(GR.H); }
  }
  const dy = wrap(G.yaw - GR.by); GR.hy = GR.by + CL(dy, -1.1, 1.1) * CL((2.7 - Math.abs(dy)) / .8, 0, 1);
  P.set(GR.H.x, !GR.man && L.st === 'g' ? Math.max(L.gy, GR.H.y - HEAD_H) : GR.H.y - HEAD_H, GR.H.z); GR.last.copy(P); G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; G.facing = GR.by + PI;
  GR.M.g.visible = true; pose(GR.M, { H: GR.R, V: GR.V, by: GR.by, hy: GR.hy, hp: G.pitch, fp: GR.fp, st: GR.man ? 'a' : L.st, hands, man: GR.man }, dt); camSet(dt); ui();
}
function resync() {
  const P = G.player.position; GR.area = G.curKey; GR.H.set(P.x, Math.max(P.y, G.groundAt(P.x, P.z, P.y + 2)) + HEAD_H, P.z); GR.V.set(0, 0, 0); GR.last.copy(P); GR.R.copy(GR.H); GR.h0.copy(GR.H); GR.vh.length = 0; GR.slamV = 0; NBt = 0; nearby(0);
  L.st = 'a'; L.m = L.gp = null; L.held = false; CY = G.yaw; CP = G.pitch; basis(CY); for (const h of hands) { h.c = h.sta = false; h.gr = 0; h.k = 0; toWorld(h.loc.set(h.side * .4, -1.0, .5), h.pos); h.fr.copy(h.pos).sub(GR.H); h.ly0 = h.l0 = h.l1 = null; h.lv = h.ls = 0; h.auto = true; }
}

/* ---------- 🖥️ ekran ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
#gorHud{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:6;display:none;gap:8px;align-items:center;font:700 13px system-ui,sans-serif;color:#fff}
#gorHud .pill{background:rgba(20,22,34,.72);border-radius:999px;padding:7px 12px}#gorHud button{background:#ffd166;color:#2b2f45;border:0;border-radius:999px;padding:7px 12px;font:800 13px system-ui,sans-serif;cursor:pointer}#gorHud button.on{background:#06d6a0}
#gorHud button,#gorHud .pill{white-space:nowrap}@media (max-width:560px){#gorHud{gap:6px}#gorHud .pill:first-child{display:none}#gorHud button{padding:6px 10px;font-size:12px}}
#gorSt{opacity:.85;font-weight:600}
#gorPrev{position:fixed;left:14px;top:96px;width:176px;height:132px;border-radius:12px;overflow:hidden;z-index:6;display:none;box-shadow:0 4px 14px rgba(0,0,0,.35);background:#000}
#gorPrev video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}#gorPrev canvas{position:absolute;left:0;top:0;width:100%;height:100%}
#gorPrev small{position:absolute;left:0;right:0;bottom:0;font:600 9px system-ui;color:#fff;background:rgba(0,0,0,.45);text-align:center;padding:2px}
#gorPads{position:fixed;inset:0;z-index:3;pointer-events:none;display:none}#gorPads.on{display:block}#gorPads div{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));width:min(40vw,190px);height:min(52vh,230px);border-radius:26px;border:2px dashed rgba(255,255,255,.5);background:rgba(16,20,32,.28);pointer-events:auto;touch-action:none;color:#fff;font:700 11px system-ui,sans-serif;text-align:center}#gorPads div:first-child{left:calc(12px + env(safe-area-inset-left))}#gorPads div:last-child{right:calc(12px + env(safe-area-inset-right))}#gorPads i{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);font-style:normal;font-size:46px;pointer-events:none}#gorPads span{position:absolute;left:0;right:0;bottom:8px;opacity:.8;pointer-events:none}
body.gorPad #joyBase{display:none!important}body.gorPad #tbJump{left:50%!important;right:auto!important;bottom:18px!important;transform:translateX(-50%)}
body.touch #gorHud{top:calc(100px + env(safe-area-inset-top))}body.touch #gorPrev{top:calc(140px + env(safe-area-inset-top))}@media (max-width:560px){body.touch #gorHud{top:calc(148px + env(safe-area-inset-top))}body.touch #gorPrev{top:calc(190px + env(safe-area-inset-top))}}
body.gor #touchUI .tb:not(#tbJump),body.gor #webBar,body.gor #btnInv,body.gor #btnCar,body.gor #mode,body.gor #crosshair{display:none !important}
#gorDot{position:fixed;left:50%;top:50%;width:7px;height:7px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 3px rgba(0,0,0,.6);z-index:4;pointer-events:none;display:none;transition:transform .12s,background .12s}#gorDot.on{background:#ffd166;transform:scale(1.7)}
.gorG{position:fixed;z-index:5;width:66px;height:66px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(10,20,35,.55);color:#fff;font-size:26px;line-height:1;display:none;padding:0;touch-action:none}.gorG.dn{background:rgba(255,209,102,.6)}.gorG small{display:block;font:700 10px system-ui,sans-serif;margin-top:2px}
body.gorT .gorG{display:block}#gorG1{right:calc(18px + env(safe-area-inset-right));bottom:calc(104px + env(safe-area-inset-bottom))}#gorG0{right:calc(112px + env(safe-area-inset-right));bottom:calc(92px + env(safe-area-inset-bottom))}body.gorT #tbJump{width:76px;height:76px;right:calc(18px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom))}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="gorDot"></div><button class="gorG" id="gorG0" type="button">🤚<small>${adT('Sol el')}</small></button><button class="gorG" id="gorG1" type="button">✋<small>${adT('Sağ el')}</small></button><div id="gorHud"><span class="pill">🦍 ${adT('Goril')}</span><button id="gorCam" type="button">📷 ${adT('Kamerayla oyna')}</button> <button id="gorEl" type="button"></button><button id="gorTurn" type="button"></button><span class="pill" id="gorSt" style="display:none"></span></div>
<div id="gorPads"><div data-h="0"><i>🤚</i><span>${adT('azıcık aşağı kaydır: çek')}</span></div><div data-h="1"><i>✋</i><span>${adT('azıcık aşağı kaydır: çek')}</span></div></div><div id="gorPrev"><video id="gorVid" playsinline muted autoplay></video><canvas id="gorCv" width="176" height="132"></canvas><small>${adT('görüntü cihazında kalır')}</small></div>`);
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('gorCam').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('gorCam').addEventListener('click', e => { e.stopPropagation(); camStart(); });
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('gorTurn').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('gorTurn').addEventListener('click', e => { e.stopPropagation(); GR.ts = (GR.ts + 1) % TURNS.length; try { localStorage.setItem('sftGorTurn', GR.ts); } catch (x) {} ui(); G.showMsg('🔄 ' + adT('Başla dönüş') + ': ' + (G.LANG === 'en' ? TURNS[GR.ts][2] : TURNS[GR.ts][1]), 1.4); });
GR.pads = (() => { try { return localStorage.getItem('sftGorEl') === '1'; } catch (e) { return false; } })();
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('gorEl').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('gorEl').addEventListener('click', e => { e.stopPropagation(); GR.pads = !GR.pads; try { localStorage.setItem('sftGorEl', GR.pads ? '1' : '0'); } catch (x) {} ui(); if (GR.pads) G.showMsg('✋ ' + adT('Her parmak bir el: aşağı kaydır → yere bas, geri çek, fırla · iki elle birden: zıplayıp uç · ortadan sürükle: bak'), 5); });
for (const d of $('gorPads').children) { const i = +d.dataset.h, P = PAD[i], im = d.querySelector('i'), mv = (e, dn) => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (dn) { P.p = -.55; P.q = 0; } else { P.q = CL(P.q + (x - P.x) * 3.4, -.9, .9); P.p = CL(P.p + (y - P.y) * 6.4, -1, 1); } P.x = x; P.y = y;   // 🤏 parmak az oynar, kol çok oynar
      im.style.left = CL(x, 0, 1) * 100 + '%'; im.style.top = CL(y, 0, 1) * 100 + '%'; };
  d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (P.on) return; P.on = true; P.id = e.pointerId; P.l = null; P.d = 1; try { d.setPointerCapture(e.pointerId); } catch (x) {} mv(e, true); }); d.addEventListener('pointermove', e => { if (P.on && e.pointerId === P.id) mv(e); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(ev, e => { if (e.pointerId !== P.id) return; P.on = false; P.id = null; im.style.left = '50%'; im.style.top = '34%'; }); }
for (const i of [0, 1]) { const b = $('gorG' + i), go = on => { hands[i].hold = on; b.classList.toggle('dn', on); }; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (x) {} go(true); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => go(false)); for (const ev of ['touchstart', 'mousedown', 'click']) b.addEventListener(ev, e => e.stopPropagation(), { passive: true }); }
addEventListener('blur', () => { for (const h of hands) h.hold = false; });
function setSt(t) { const e = $('gorSt'); if (!e) return; e.textContent = t; e.style.display = t ? '' : 'none'; }
function ui() {
  const s = GR.on && !G.paused && !G.photoMode && G.started; $('gorHud').style.display = s ? 'flex' : 'none'; $('gorPrev').style.display = s && CAM.on ? 'block' : 'none';
  const pd = s && GR.pads && G.touchMode && !G.dead && !(G.ADM && G.ADM.open); if ($('gorPads').classList.contains('on') !== !!pd) { $('gorPads').classList.toggle('on', !!pd); document.body.classList.toggle('gorPad', !!pd); if (!pd) for (const P of PAD) P.on = false; } const gt = s && G.touchMode && !GR.man && !G.dead && !(G.ADM && G.ADM.open); if (document.body.classList.contains('gorT') !== !!gt) { document.body.classList.toggle('gorT', !!gt); if (!gt) for (const h of hands) h.hold = false; }
  const dt = $('gorDot'); dt.style.display = s && !GR.man && !G.dead ? 'block' : 'none'; if (s && !GR.man && GR.f % 4 === 0) dt.classList.toggle('on', aim());
  const eb = $('gorEl'); if (eb) { eb.style.display = G.touchMode ? '' : 'none'; const x = GR.pads ? '🕹️ ' + adT('Joystick') : '✋ ' + adT('Ellerimle'); if (eb.textContent !== x) eb.textContent = x; }
  const tb = $('gorTurn'); if (tb) { tb.style.display = CAM.on ? '' : 'none'; tb.textContent = '🔄 ' + (G.LANG === 'en' ? TURNS[GR.ts][2] : TURNS[GR.ts][1]); }
  const b = $('gorCam'); if (b) { b.classList.toggle('on', CAM.on); b.textContent = CAM.on ? '📷 ' + adT('Kamerayı kapat') : '📷 ' + adT('Kamerayla oyna'); }
  const f = $('btnFp'); if (f && GR.on) f.textContent = GR.fp ? '🎥 3' : '👁️ 1';
}
// 🧸 Ayarlar → Karakter: 🦍 Goril
try { const pk = document.querySelector('.charPick'); if (pk && !pk.querySelector('[data-char="goril"]')) pk.insertAdjacentHTML('beforeend', `<button data-char="goril"><span class="ci">🦍</span><b>${adT('Goril')}</b><small>${adT('Kollarla yürü, tırman, zıpla · 📷 kamerayla oyna')}</small></button>`); } catch (e) {}

/* ---------- 🌐 çok oyunculu: arkadaşlar gorili ve ellerinin bastığı yeri görür ---------- */
const EBE = '#ff5a1f';   // 🔥 ebelemecede ebenin rengi
const r2 = x => Math.round(x * 100) / 100, REM = [], ST = ['g', 'a', 'w'];
function netOut(m) {
  if (!GR.on) return; const P = G.player.position, a = m.gl = [r2(GR.by), r2(GR.hy), r2(G.pitch), GR.man ? 1 : Math.max(0, ST.indexOf(L.st)), GR.col, r2(GR.R.x - P.x), r2(GR.R.y - P.y), r2(GR.R.z - P.z), GR.man ? 1 : 0];
  for (const h of hands) a.push(r2(h.pos.x - P.x), r2(h.pos.y - P.y), r2(h.pos.z - P.z), Math.round(h.n.x * 10) / 10, Math.round(h.n.y * 10) / 10, Math.round(h.n.z * 10) / 10, h.c ? h.gr === 2 ? 2 : 1 : 0);
}
function netIn(p, av, st, dt, here) {
  const a = st.gl; let M = p.gor;
  if (!Array.isArray(a) || a.length < 23) { if (M) { G.scene.remove(M.g); p.gor = null; av.body.visible = true; } return; }
  if (!M) { M = p.gor = build(a[4]); G.scene.add(M.g); M.p = p; M.col = null; REM.push(M); M.S = { H: V3(), V: V3(), by: a[0], hy: a[1], hp: 0, fp: false, hands: [-1, 1].map(side => ({ side, pos: V3(), n: V3(0, 1, 0), c: false, gr: 0, new: true })) }; }
  M.g.visible = here; if (!here) return; av.body.visible = false; const S = M.S, H = av.holder.position, v = st.v || [0, 0, 0], k = fall(14, dt);
  S.by += wrap(a[0] - S.by) * k; S.hy += wrap(a[1] - S.hy) * k; S.hp += (a[2] - S.hp) * k; S.st = ST[a[3]]; S.man = !!a[8]; S.H.set(H.x + a[5], H.y + a[6], H.z + a[7]); S.V.set(v[0], v[1], v[2]); basis(S.by);
  S.hands.forEach((h, i) => { const o = 9 + i * 7; TMP.set(st.p[0] + a[o], st.p[1] + a[o + 1], st.p[2] + a[o + 2]); if (h.new || h.pos.distanceTo(TMP) > 4) h.pos.copy(TMP); h.new = false; h.pos.lerp(TMP, fall(20, dt)); h.n.set(a[o + 3], a[o + 4], a[o + 5]).normalize(); const c = a[o + 6]; if (c && !h.c) h.sq = 1; h.c = c > 0; h.gr = c === 2 ? 2 : 0; });
  if (M.col !== a[4]) { M.col = a[4]; paint(M, a[4]); } pose(M, S, dt);
}
const paint = (M, c) => { M.mats[0].color.set(c); M.mats[1].color.set(c).lerp(new T.Color(0x8a8f9c), .22); const e = c === EBE ? .55 : 0; for (const m of M.mats) { m.emissive.set(e ? 0xff3a00 : 0); m.emissiveIntensity = e; } };
try { if (!G.VIEW) { const N = G.fx.api.net.hook; N.outs.push(netOut); N.avs.push(netIn); } } catch (e) {}

/* ---------- 🤖 bot goriller: oyuncuyla aynı fizik (ebelemece için, oyunlar.js) ---------- */
function mkBot(col, x, z) {
  const b = { H: V3(x, G.groundAt(x, z, G.player.position.y + 6) + HT, z), V: V3(), R: V3(), by: 0, hy: 0, spd: 1, tapT: 0, L: mkL(), hands: mkHands(), NB: [], NBt: 0, NBc: V3(1e9, 0, 0), M: build(col), col, dt: 0, n: 0 };
  b.R.copy(b.H); b.L.st = 'a'; for (const h of b.hands) { h.pos.copy(b.H).add(h.rel); h.fr.copy(h.rel); } G.scene.add(b.M.g); return b;
}
function botStep(b, dt, I) {   // I: { yaw, pitch, z, run, jump, hit }
  b.dt += dt; if (++b.n % 2 && b.H.distanceTo(G.camera.position) > (G.IS_COARSE ? 14 : 40)) return; dt = Math.min(b.dt, .06); b.dt = 0;   // uzaktakiler yarı hızda hesaplanır
  const o = { H: GR.H, V: GR.V, R: GR.R, by: GR.by, hy: GR.hy, spd: GR.spd, tapT: GR.tapT, fp: GR.fp }, l = L, hn = hands, nb = NB, nt = NBt, nc = NBc, cy = CY, cp = CP;
  try {
    BOT = true; Object.assign(GR, { H: b.H, V: b.V, R: b.R, by: b.by, spd: b.spd, tapT: b.tapT - dt, fp: false }); L = b.L; hands = b.hands; NB = b.NB; NBt = b.NBt; NBc = b.NBc; CY = I.yaw; CP = I.pitch || 0; basis(CY); nearby(dt);
    loco(dt, { x: 0, z: I.z, run: I.run, jump: I.jump, hit: I.hit }); arms(dt); b.R.copy(b.H); b.by = GR.by; b.tapT = GR.tapT; b.NB = NB; b.NBt = NBt;
    pose(b.M, { H: b.R, V: b.V, by: b.by, hy: b.by, hp: 0, fp: false, st: L.st, hands, man: false }, dt);
  } finally { BOT = false; Object.assign(GR, o); L = l; hands = hn; NB = nb; NBt = nt; NBc = nc; CY = cy; CP = cp; basis(GR.by); }
}
function dropBot(b) { G.scene.remove(b.M.g); }

/* ---------- 🔛 aç / kapa ---------- */
function set(on, quiet) {
  on = !!on; if (on === GR.on) return; GR.on = on; G.GOR_ON = on; document.body.classList.toggle('gor', on); if (!on) document.body.classList.remove('gorPad', 'gorT');
  if (on) {
    GR.col = GR.tint || bodyCol(); if (!GR.M) GR.M = build(GR.col); if (!GR.M.g.parent) G.scene.add(GR.M.g); paint(GR.M, GR.col);
    try { if (G.INV.eq !== 'fist') { GR.prevEq = G.INV.eq; G.equip('fist'); } } catch (e) {}
    GR.fp = true; try { G.FPT.on = true; } catch (e) {} G.pitch = .15; resync();
    try { localStorage.setItem('copAdamKarakter', 'goril'); } catch (e) {}
    if (!quiet) G.showMsg('🦍 ' + adT(G.touchMode ? 'Goril! Joystick: yürü, sonuna kadar it: koş · zıpla tuşuna basılı tut: daha yükseğe · duvara yürü: tırman · 🤚 ✋ basılı tut: baktığın yere tutun, bırak: fırla' : 'Goril! W A S D yürü · Shift koş · Boşluk zıpla (basılı: daha yükseğe) · duvara yürü: tırman · sol / sağ tık basılı: baktığın yere tutun, bırak: fırla'), 7);
  } else {
    camStop(); if (GR.M && GR.M.g.parent) GR.M.g.parent.remove(GR.M.g); G.charHolder.visible = true;
    try { G.FPT.on = false; if (G.dist < 4) G.dist = 6; } catch (e) {}
    const f = $('btnFp'); if (f) f.textContent = '👁️ 1';
    for (const h of hands) { h.c = h.sta = h.hold = false; h.gr = 0; h.camT = 0; }
  }
  ui();
}
function key(code) { if (code === 'KeyC') camStart(); return true; }   // goril modunda çöp adamın yetenek tuşları kapalı · C: kamera
function mouse(btn, down) { const i = btn === 0 ? 0 : btn === 2 ? 1 : -1; if (i >= 0) hands[i].hold = !!down; }   // sol / sağ tık: o el tutunur
function fpToggle() { GR.fp = !GR.fp; try { G.FPT.on = GR.fp; if (!GR.fp && G.dist < 3) G.dist = 6; } catch (e) {} ui(); G.showMsg(GR.fp ? '👁️ ' + adT('1. şahıs') : '🎥 ' + adT('3. şahıs'), 1); return true; }

window.__gor = { tick, set, PAD, on: () => GR.on, key, mouse, fpToggle, camStart, camStop, GR, L, hands, solidPush, CAM, poseApply, mkBot, botStep, dropBot, paint, EBE };
})(window.__sftG);

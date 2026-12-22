/* 🕐🚌 S.F.T · Günlük yaşam + otobüs + trafik (hayat.js) — sehir.js yükler, window.__sx yoluyla bağlanır.
   Saate göre şehir değişir: sabah işe koşan kalabalık ve trafik, öğlen dolu kafeler, akşam eve dönüş, gece sakin sokaklar.
   Çöp kamyonu (akşam / sabah erken) çöp toplar, süpürgeciler kaldırımı süpürür. 2 otobüs hattı duraklarda durur,
   insanlar iner biner; sen de V ile binip istediğin durakta inersin. Yayalar yeşil ışığı bekler, sıkışan arabalar korna çalar,
   arada bir küçük kaza olur: sürücüler konuşur, çekici gelip arabayı götürür. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), M4 = new T.Matrix4(), S0 = new T.Vector3(0, 0, 0);
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built, A = () => G.AREAS.city;
const road = k => -280 + 70 * k, mid = i => -245 + 70 * i, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hash = i => { let h = Math.imul(i + 1, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
const GLOW = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });
function bx(w, h, d, mat, x, y, z, par, cast = true) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; par.add(m); return m; }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { c }; return t; }
function txt(t, bg, fg, w = 512, h = 96, font = 'bold 54px system-ui') { return tex(w, h, (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2 + 3, W - 16); }); }
function plane(w, h, map, par, x, y, z, ry = 0, glow) { const m = new T.Mesh(new T.PlaneGeometry(w, h), glow ? new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }) : new T.MeshStandardMaterial({ map, roughness: .6, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; }
const HY = { built: false, g: new T.Group(), ph: null, phKey: '', denT: 0, itT: 0, RV: [], stops: [], pool: [], walk: [], hornT: 0, acc: null, accT: R(150, 260), sw: [null, null], seats: [], waiter: null, ride: null, camP: null, camL: new T.Vector3(), lines: [], obsT: 0, trash: null, tow: null };

/* ---------- 🕐 günün bölümleri ---------- */
const PH = [   // [saat, anahtar, simge, ad, yaya oranı, araba oranı, kafe doluluğu, durak sıklığı (sn)]
  [0, 'night', '🌙', 'Gece — sokaklar sakin', .3, .3, 0, 45], [5, 'dawn', '🌅', 'Şafak — şehir uyanıyor', .45, .45, .1, 22], [7, 'rushAM', '🚶', 'Sabah işe gidiş saati', 1, 1, .35, 5],
  [9.5, 'day', '☀️', 'Gündüz', .85, .7, .35, 12], [12, 'lunch', '🍽️', 'Öğle arası — kafeler dolu', 1, .75, .95, 9], [14, 'day2', '☀️', 'Öğleden sonra', .85, .7, .4, 12],
  [17, 'rushPM', '🏠', 'Akşam eve dönüş saati', 1, 1, .45, 5], [19.5, 'eve', '🌆', 'Akşam — yemek ve gezinti', .75, .55, .85, 14], [23, 'night', '🌙', 'Gece — sokaklar sakin', .3, .3, 0, 45]];
const NEWS = { rushAM: '🚦 Sabah trafiği başladı: caddeler yoğun, duraklar kalabalık!', lunch: '🍽️ Öğle arası! Kafeler ve büfeler doldu taştı.', rushPM: '🏠 Akşam trafiği: herkes eve dönüyor, otobüsler dolu.', eve: '🌆 Akşam oldu: kafelerde akşam yemeği, sokaklar sakinleşiyor.', night: '🌙 Gece yarısı: sokaklar sessiz, çöp kamyonları iş başında.', dawn: '🌅 Günaydın! Fırınlar açıldı, süpürgeciler iş başında.' };
const hour = () => (G.DAY && G.DAY.t) || 10;
function phaseAt(h) { let p = PH[0]; for (const q of PH) if (h >= q[0]) p = q; return p; }
const hhmm = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
function chip(p) { const el = $('hyChip'); el.textContent = p[2] + ' ' + adT(p[3]) + ' · ' + hhmm(hour()); el.style.opacity = 1; el.style.display = 'block'; clearTimeout(HY.chipT); HY.chipT = setTimeout(() => { el.style.opacity = 0; }, 6000); }

/* ---------- 🧍 çöp adam havuzu (durak kalabalığı, iniş, sürücüler, süpürgeciler, kafeler) ---------- */
const SCOL = [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00, 0x00897b, 0x6d4c41, 0x546e7a, 0xec407a, 0x3949ab, 0x7cb342, 0x00acc1, 0xf06292];
function stick(col) {
  let s = HY.pool.find(p => !p.used); if (!s) { if (HY.pool.length >= 80) return null; const r = G.createStickman(0xffffff), h = new T.Group(); h.add(r.stick); r.stick.traverse(o => { if (o.isMesh) o.castShadow = true; }); G.scene.add(h); s = { r, h, holder: h, used: false }; HY.pool.push(s); }
  s.used = true; s.h.visible = true; if (s.h.parent !== G.scene) G.scene.attach(s.h); s.h.scale.setScalar(1); s.h.rotation.set(0, 0, 0); s.r.hips.position.y = 1; s.r.bodyMat.color.setHex(col ?? pick(SCOL)); s.t = 0; s.st = null; s.sit = false; return s;
}
function free(s) { if (!s) return; s.used = false; s.h.visible = false; if (s.item) { if (s.item.parent) s.item.parent.remove(s.item); s.item = null; } if (s.h.parent !== G.scene) G.scene.attach(s.h); }
function walk(s, x, z, sp, dt) { const p = s.h.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > .12) { const m = Math.min(d, sp * dt); p.x += dx / d * m; p.z += dz / d * m; s.h.rotation.y = Math.atan2(dx, dz); try { G.animateStick(s.r, dt, { speed: sp, running: sp > 4 }); } catch (e) {} return false; } try { G.animateStick(s.r, dt, { speed: 0 }); } catch (e) {} return true; }
const say = (o, t, d = 2.6) => { try { G.cySay(o, adT(t), d); } catch (e) {} };
const near = (x, z, r) => { const P = G.player.position; return Math.hypot(P.x - x, P.z - z) < r; };

/* ---------- 🛣️ şerit yolları (köşeleri yuvarlatılmış) ---------- */
function mkPath(corners, loop, rad = 6) {
  const pts = [], n = corners.length, C = i => corners[(i + n) % n];
  for (let i = 0; i < n; i++) { const c = C(i); if (!loop && (i === 0 || i === n - 1)) { pts.push({ x: c[0], z: c[1] }); continue; }
    const a = C(i - 1), b = C(i + 1), ax = c[0] - a[0], az = c[1] - a[1], al = Math.hypot(ax, az) || 1, bxx = b[0] - c[0], bz = b[1] - c[1], bl = Math.hypot(bxx, bz) || 1, r = Math.min(rad, al / 2.2, bl / 2.2), p0 = [c[0] - ax / al * r, c[1] - az / al * r], p1 = [c[0] + bxx / bl * r, c[1] + bz / bl * r];
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push({ x: u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], z: u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1] }); } }
  if (loop) pts.push({ x: pts[0].x, z: pts[0].z });
  const D = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z), k = Math.max(1, Math.ceil(L / 2)); for (let j = 0; j < k; j++) D.push({ x: a.x + (b.x - a.x) * j / k, z: a.z + (b.z - a.z) * j / k }); } D.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < D.length; i++) cum.push(cum[i - 1] + Math.hypot(D[i].x - D[i - 1].x, D[i].z - D[i - 1].z));
  const path = { D, cum, len: cum[cum.length - 1], loop, ent: [] }; let inI = false;
  for (let i = 0; i < D.length; i++) { const p = D[i], a = Math.round((p.x + 280) / 70), b = Math.round((p.z + 280) / 70), ins = a >= 0 && a <= 8 && b >= 0 && b <= 8 && Math.abs(p.x - road(a)) < 7.3 && Math.abs(p.z - road(b)) < 7.3;
    if (ins && !inI && i > 0) { const q = D[i - 1]; path.ent.push({ d: cum[i], ax: Math.abs(p.x - q.x) > Math.abs(p.z - q.z) ? 'x' : 'z' }); } inI = ins; }
  return path;
}
function at(path, s, out) { const L = path.len; s = path.loop ? ((s % L) + L) % L : Math.max(0, Math.min(L, s)); const C = path.cum; let lo = 0, hi = C.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m] <= s) lo = m; else hi = m; }
  const a = path.D[lo], b = path.D[Math.min(lo + 1, path.D.length - 1)], seg = (C[lo + 1] - C[lo]) || 1, u = Math.min(1, (s - C[lo]) / seg); out.x = a.x + (b.x - a.x) * u; out.z = a.z + (b.z - a.z) * u; const tx = b.x - a.x, tz = b.z - a.z, tl = Math.hypot(tx, tz) || 1; out.tx = tx / tl; out.tz = tz / tl; return out; }
function nearestD(path, x, z) { let b = 0, bd = 1e9; path.D.forEach((p, i) => { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = i; } }); return path.cum[b]; }
const ahead = (path, from, to) => { const d = to - from; return path.loop ? ((d % path.len) + path.len) % path.len : d; };

/* ---------- 🚗 yol aracı: ışığa uyar, öndekini bekler, yayaya / sana durur ---------- */
const PT = {};
function mkVeh(kind, g, path, o) { const v = Object.assign({ kind, g, path, s: 0, v: 0, want: 9, len: 11.6, W: 2.55, stops: [], si: 0, dwell: 0, on: true, wx: 0, wz: 0, tx: 1, tz: 0, yaw: 0, stuck: 0, ghost: 0, wheels: [], obs: { box: true, x: 0, z: 0, hx: 1, hz: 1, r: 6, h: Infinity, top: 3.3, tb: 0, stand: false, pass: false, cityB: true } }, o); G.scene.add(g); HY.RV.push(v); return v; }
function vehPlace(v, dt) {
  const Ar = A(), p = at(v.path, v.s, PT); v.tx = p.tx; v.tz = p.tz; v.wx = Ar.cx + p.x; v.wz = Ar.cz + p.z; const yaw = Math.atan2(p.tx, p.tz);
  if (!v.init) { v.yaw = yaw; v.init = true; } v.yaw += wrap(yaw - v.yaw) * Math.min(1, dt * 6); v.g.position.set(v.wx, 0, v.wz); v.g.rotation.y = v.yaw;
  for (const w of v.wheels) w.rotation.x += v.v * dt / .5;
  const o = v.obs, ax = Math.abs(p.tx) > Math.abs(p.tz); o.x = v.wx; o.z = v.wz; o.hx = ax ? v.len / 2 : v.W / 2; o.hz = ax ? v.W / 2 : v.len / 2; o.r = Math.hypot(o.hx, o.hz); o.pass = !v.g.visible || !!(HY.ride && HY.ride.v === v);
}
function vehTick(v, dt) {
  if (!v.on) { v.g.visible = false; v.obs.pass = true; return; }
  v.g.visible = true; const C = G.CITY, L = v.path.len, half = v.len / 2;
  if (v.dwell > 0) { v.dwell -= dt; v.v = 0; if (v.dwell <= 0) { const st = v.stops[v.si]; v.si = v.path.loop ? (v.si + 1) % Math.max(1, v.stops.length) : v.si + 1; if (v.onLeave) v.onLeave(v, st); } vehPlace(v, dt); return; }
  let lim = 1e9, why = '';
  if (v.stops.length && v.si < v.stops.length) { const st = v.stops[v.si]; let d = ahead(v.path, v.s, st.d); if (v.path.loop && d > L - 2) d = 0; if (d > -1 && d < .35 && v.v < .7) { v.v = 0; v.s = st.d; v.dwell = st.dur || 6; vehPlace(v, dt); if (v.onArrive) v.onArrive(v, st); return; } if (d > -1) { lim = d; why = 'stop'; } }
  if (!v.noLight) { const front = v.s + half; let best = null, bd = 1e9; for (const e of v.path.ent) { const d = ahead(v.path, front, e.d); if (d > .2 && d < bd) { bd = d; best = e; } }
    if (best && bd < 9 && C.tl !== best.ax && !(C.tl === '-' && bd < v.v * v.v / 8 + .5)) { if (bd - .4 < lim) { lim = bd - .4; why = 'light'; } } }
  if (v.ghost > 0) v.ghost -= dt;
  const fx = v.tx, fz = v.tz; let pl = 1e9; const chk = (px, pz, lat0, extra) => { const dx = px - v.wx, dz = pz - v.wz, ah = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); if (ah > 0 && lat < lat0) { const g2 = ah - half - extra; if (g2 < 16 && g2 < lim) { lim = g2; why = 'blk'; return g2; } } return 1e9; };
  if (v.ghost <= 0) { for (const c of C.cars) if (c.g.visible && !c.g.userData.flying) chk(c.g.position.x, c.g.position.z, 2.1, 2.7);
    for (const o of HY.RV) if (o !== v && o.on && o.g.visible) chk(o.wx, o.wz, 2.3, o.len / 2 + 1.4); }
  for (const n of C.peds) if (n.holder.visible && !n.dead && n.state !== 'held' && n.state !== 'thrown') chk(n.holder.position.x, n.holder.position.z, 1.5, .9);
  const P = G.player.position; if (P.y < 3 && !(HY.ride && HY.ride.v === v)) pl = chk(P.x, P.z, 1.8, 1);
  if (pl < 5 && v.v < 1 && near(v.wx, v.wz, 60) && Math.random() < dt * .6) { try { G.play('horn', { at: v.g.position, gain: .5, gap: 1.5 }); } catch (e) {} }
  if (why === 'blk' && v.v < .1) { v.stuck += dt; if (v.stuck > 12) { v.ghost = 3; v.stuck = 0; } } else v.stuck = 0;
  const vt = Math.min(v.want, Math.sqrt(2 * 2.6 * Math.max(0, lim))); v.v += Math.max(-6 * dt, Math.min(2 * dt, vt - v.v)); if (v.v < 0) v.v = 0;
  v.s += v.v * dt; if (v.path.loop) v.s = ((v.s % L) + L) % L; else if (v.s >= L) { v.s = L; if (v.onEnd) v.onEnd(v); }
  vehPlace(v, dt);
}
function block(me, fx, fz) {   // oyuna kanca: şehir arabaları otobüsün / kamyonun arkasında durur
  for (const v of HY.RV) { if (!v.on || !v.g.visible) continue; const dx0 = v.wx - me.x, dz0 = v.wz - me.z; if (dx0 * dx0 + dz0 * dz0 > 700) continue;
    for (const k of [-.45, 0, .45]) { const px = v.wx + v.tx * v.len * k, pz = v.wz + v.tz * v.len * k, dx = px - me.x, dz = pz - me.z, ah = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); if (ah > 0 && ah < 6.5 && lat < 2.4) return true; } }
  return false;
}
function wheels(g, list, zs, W, r = .5) { const tire = M(0x141414, { roughness: .95 }), hub = M(0xb0bec5, { metalness: .7, roughness: .3 }); for (const z of zs) for (const s of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(r, r, .32, 14).rotateZ(Math.PI / 2), tire); w.position.set(s * (W / 2 - .18), r, z); g.add(w); list.push(w); const hb = new T.Mesh(new T.CylinderGeometry(r * .5, r * .5, .34, 10).rotateZ(Math.PI / 2), hub); w.add(hb); } }
const paxGeo = new T.CapsuleGeometry(.16, .42, 3, 6), headGeo = new T.SphereGeometry(.15, 8, 6), headM = M(0xf1d3b3);
function pax(x, y, z, par, col) { const p = new T.Group(), b = new T.Mesh(paxGeo, M(col ?? pick(SCOL))), h = new T.Mesh(headGeo, headM); b.position.y = .8; h.position.y = 1.35; p.add(b, h); p.position.set(x, y, z); par.add(p); return p; }

/* ---------- 🚌 otobüs ---------- */
function busMesh(col, num, dest) {
  const g = new T.Group(), L = 11.6, W = 2.55, white = M(0xf4f6f8, { metalness: .25, roughness: .4 }), str = M(col, { roughness: .45 }), dark = M(0x263238, { roughness: .7 });
  const glass = new T.MeshStandardMaterial({ color: 0x223344, roughness: .08, metalness: .4, transparent: true, opacity: .42, depthWrite: false });
  bx(W, .32, L, dark, 0, .4, 0, g); bx(W - .1, .08, L - .2, M(0x8d8d8d), 0, .6, 0, g, false);
  for (const s of [-1, 1]) { bx(.07, 1.05, L, white, s * W / 2, 1.1, 0, g); bx(.08, .3, L - .3, str, s * (W / 2 + .005), 1.25, 0, g, false); bx(.07, .45, L, white, s * W / 2, 2.9, 0, g); bx(.03, 1.05, L - .3, glass, s * (W / 2 + .012), 2.15, 0, g, false); }
  bx(W, .12, L, white, 0, 3.16, 0, g); bx(W, 1.05, .08, white, 0, 1.1, L / 2, g); bx(W, 1.05, .08, white, 0, 1.1, -L / 2, g); bx(W, .5, .08, white, 0, 2.9, -L / 2, g); bx(W, .3, .08, str, 0, 3.0, L / 2, g, false);
  bx(W - .1, 1.25, .03, glass, 0, 2.12, L / 2 + .02, g, false); bx(W - .3, 1.0, .03, glass, 0, 2.15, -L / 2 - .02, g, false);
  for (let z = -L / 2 + .9; z < L / 2 - .3; z += 1.55) for (const s of [-1, 1]) bx(.09, 1.05, .1, white, s * W / 2, 2.15, z, g, false);
  bx(W - .4, .04, L - 1.2, GLOW(0xfff8e1), 0, 3.08, 0, g, false);   // tavan ışığı
  const doorM = new T.MeshStandardMaterial({ color: 0x2a3b4c, roughness: .1, metalness: .5, transparent: true, opacity: .75 }), doors = [];
  for (const z of [L / 2 - 1.4, -.8]) { const d = bx(.05, 2.25, 1.15, doorM, -W / 2 - .035, 1.75, z, g, false); d.userData.z0 = z; doors.push(d); }
  plane(W - .3, .38, txt(num + '  ' + adT(dest), '#111', '#ffb300', 512, 72, 'bold 44px system-ui'), g, 0, 2.95, L / 2 + .06, 0, true);
  const side = txt('SFT OTOBÜS · ' + num, null, '#' + new T.Color(col).getHexString(), 512, 80, 'bold 50px system-ui'); for (const s of [-1, 1]) plane(4.2, .62, side, g, s * (W / 2 + .025), .75, .5, s * Math.PI / 2);
  const back = txt(num, '#111', '#ffb300', 128, 96, 'bold 70px system-ui'); plane(.7, .5, back, g, 0, 2.85, -L / 2 - .06, Math.PI, true);
  bx(1.5, .3, 2.6, M(0xe0e0e0), 0, 3.37, -2, g);
  for (const s of [-1, 1]) { const hl = new T.Mesh(new T.CircleGeometry(.15, 12), GLOW(0xfffde7)); hl.position.set(s * .85, .95, L / 2 + .05); g.add(hl); const tl = new T.Mesh(new T.PlaneGeometry(.22, .4), GLOW(0xff1744)); tl.position.set(s * 1.05, 1.05, -L / 2 - .05); tl.rotation.y = Math.PI; g.add(tl); }
  const wl = []; wheels(g, wl, [L / 2 - 2.3, -L / 2 + 2.6], W);
  const drv = pax(.62, .6, L / 2 - 1.1, g, 0x37474f), P = []; for (let k = 0; k < 10; k++) P.push(pax(k % 2 ? .6 : -.6, .6, L / 2 - 2.6 - (k >> 1) * 1.75, g));
  return { g, doors, wheels: wl, pax: P, drv, L, W };
}

/* ---------- 🚏 duraklar ---------- */
const LINES = [
  { num: '1', col: 0xff6d00, i: [1, 7], j: [3, 5], st: [['A', 2, 'Lokanta Sokağı'], ['A', 5, 'Hastane'], ['B', 3, 'SFT Plaza'], ['C', 5, 'Lezzet Sokağı'], ['C', 2, 'Karakol'], ['D', 4, 'SFT Market']] },
  { num: '2', col: 0x1e88e5, i: [3, 5], j: [1, 7], st: [['A', 3, 'Kuzey Meydanı'], ['B', 2, 'İş Merkezi'], ['B', 5, 'Şehir Bankası'], ['C', 4, 'SFT Otopark'], ['D', 5, 'Spor Salonu'], ['D', 2, 'Evler Mahallesi']] }];
function lineCorners(i, j) { return [[road(i[0]) + 3.2, road(j[0]) + 3.2], [road(i[1]) - 3.2, road(j[0]) + 3.2], [road(i[1]) - 3.2, road(j[1]) - 3.2], [road(i[0]) + 3.2, road(j[1]) - 3.2]]; }
function lanePt(seg, b, i, j) { return seg === 'A' ? [mid(b), road(j[0]) + 3.2] : seg === 'B' ? [road(i[1]) - 3.2, mid(b)] : seg === 'C' ? [mid(b), road(j[1]) - 3.2] : [road(i[0]) + 3.2, mid(b)]; }
function shelter(st, Ln) {
  const g = new T.Group(), Ar = A(); g.position.set(Ar.cx + st.sx, 0, Ar.cz + st.sz); g.rotation.y = Math.atan2(-st.rx, -st.rz); HY.g.add(g);
  const metal = M(0x546e7a, { metalness: .5, roughness: .4 }), glass = new T.MeshStandardMaterial({ color: 0x9ad3ff, transparent: true, opacity: .32, roughness: .1, depthWrite: false });
  bx(4.6, .1, 1.9, metal, 0, 2.62, -.1, g); bx(4.4, 2.3, .06, glass, 0, 1.3, -.95, g, false); for (const s of [-1, 1]) { bx(.06, 2.3, 1.2, glass, s * 2.2, 1.3, -.4, g, false); bx(.08, 2.6, .08, metal, s * 2.25, 1.3, -.95, g); bx(.08, 2.6, .08, metal, s * 2.25, 1.3, .7, g); }
  bx(2.6, .08, .45, M(0x8d6e63), -.6, .48, -.6, g); bx(2.6, .4, .06, M(0x8d6e63), -.6, .7, -.82, g);
  const ad = plane(1.4, 2, txt('S.F.T', '#1b1b2f', '#ffd166', 256, 360, 'bold 90px system-ui'), g, 1.4, 1.2, -.9, 0, true);
  const pole = bx(.1, 3.1, .1, metal, 2.75, 1.55, .6, g); const sg = new T.Mesh(new T.CircleGeometry(.36, 20), new T.MeshBasicMaterial({ map: txt('🚌', '#ffd166', '#000', 128, 128, 'bold 80px system-ui'), toneMapped: false, side: T.DoubleSide })); sg.position.set(2.75, 3.25, .6); g.add(sg);
  const nm = tex(512, 96, (c, W, H) => { c.fillStyle = '#0d47a1'; c.fillRect(0, 0, W, H); c.fillStyle = '#' + new T.Color(Ln.col).getHexString(); c.beginPath(); c.arc(48, H / 2, 32, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 40px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Ln.num, 48, H / 2 + 2); c.textAlign = 'left'; c.font = 'bold 42px system-ui'; c.fillText(adT(st.nm), 96, H / 2 + 3, W - 110); });
  plane(3.2, .6, nm, g, -.4, 2.95, .86, 0, true); const nb = plane(3.2, .6, nm, g, -.4, 2.95, -1.0, Math.PI, true);
  st.eta = tex(256, 64, () => {}); plane(1.1, .28, st.eta, g, -1.5, 2.3, .85, 0, true); st.etaS = '';
  st.g = g;
}
function etaDraw(st) {
  const Ln = st.line; let best = 1e9, here = false; for (const v of Ln.buses) { if (!v.on) continue; if (v.dwell > 0 && v.stops[v.si] === st) here = true; const d = ahead(v.path, v.s, st.d); best = Math.min(best, d / 8 + 7 * v.stops.filter(q => { const dq = ahead(v.path, v.s, q.d); return dq > 0 && dq < d; }).length); }
  const s = here ? adT('durakta') : best < 25 ? adT('geliyor!') : Math.ceil(best / 60) + ' ' + adT('dk'); if (s === st.etaS) return; st.etaS = s; const c = st.eta.userData.c, g = c.getContext('2d');
  g.fillStyle = '#111'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffb300'; g.font = 'bold 30px monospace'; g.textBaseline = 'middle'; g.fillText(Ln.num + ' ▸ ' + s, 10, 34, 236); st.eta.needsUpdate = true;
}
function buildBuses() {
  for (const D of LINES) { const path = mkPath(lineCorners(D.i, D.j), true, 6), Ln = { num: D.num, col: D.col, path, stops: [], buses: [] }; HY.lines.push(Ln);
    for (const [seg, b, nm] of D.st) { const [x, z] = lanePt(seg, b, D.i, D.j), d = nearestD(path, x, z), p = at(path, d, {}), rx = -p.tz, rz = p.tx;
      const st = { nm, d, line: Ln, x, z, rx, rz, sx: x + rx * 5.6, sz: z + rz * 5.6, cx: x + rx * 4.3, cz: z + rz * 4.3, wait: [], spawnT: R(0, 4), dur: 7 }; Ln.stops.push(st); HY.stops.push(st); shelter(st, Ln); }
    Ln.stops.sort((a, b) => a.d - b.d);
    for (let k = 0; k < 2; k++) { const B = busMesh(D.col, D.num, Ln.stops[Ln.stops.length - 1].nm), v = mkVeh('bus', B.g, path, { B, line: Ln, stops: Ln.stops, s: path.len * k / 2, want: 9.5, len: B.L, W: B.W, wheels: B.wheels, occ: (R(5, 14) | 0), onArrive: busArrive, onLeave: busLeave, idx: k });
      v.si = Ln.stops.findIndex(st => st.d > v.s); if (v.si < 0) v.si = 0; Ln.buses.push(v); } }
}
function doorW(v, k, out) { const B = v.B; return v.g.localToWorld(out.set(-B.W / 2 - .7, 0, B.doors[k].userData.z0)); }
function busArrive(v, st) {
  v.doorK = 1; const ride = HY.ride && HY.ride.v === v; if (ride) { G.showMsg('🚏 ' + adT(st.nm) + ' · ' + adT('V: in'), 3); try { G.play('ui'); } catch (e) {} }
  if (!near(v.wx, v.wz, 140)) { v.occ = Math.max(0, v.occ - (R(0, 3) | 0)) + st.wait.length; for (const s of st.wait) free(s); st.wait.length = 0; return; }
  const ph = HY.ph || PH[3], rush = ph[1] === 'rushAM' || ph[1] === 'rushPM', n = Math.min(v.occ, (R(0, rush ? 5 : 3) | 0) + (v.occ > 30 ? 4 : 0));
  for (let k = 0; k < n; k++) { const s = stick(); if (!s) break; doorW(v, k % 2, V1); s.h.position.set(V1.x + R(-.3, .3), 0, V1.z + R(-.3, .3)); s.st = 'off'; s.t = -k * .7; const al = R(-8, 8), of = R(4.6, 5.6), sg = al < 0 ? -1 : 1, Ar = A(); s.tgt = [Ar.cx + st.x + st.rx * of + st.rz * al, Ar.cz + st.z + st.rz * of - st.rx * al]; s.tgt2 = [s.tgt[0] + st.rz * sg * 18, s.tgt[1] - st.rx * sg * 18]; HY.walk.push(s); v.occ--; }
  for (const s of st.wait) { s.st = 'board'; s.bus = v; s.sit = false; s.r.hips.position.y = 1; }
}
function busLeave(v, st) { v.doorK = 0; for (let i = st.wait.length - 1; i >= 0; i--) { const s = st.wait[i]; if (s.st === 'board') s.st = 'come'; } if (HY.ride && HY.ride.v === v) G.showMsg('🚌 ' + adT('Sonraki durak') + ': ' + adT(v.stops[v.si].nm), 2.4); }
function busExtra(v, dt) {
  const B = v.B; v.dk = (v.dk || 0) + ((v.doorK ? 1 : 0) - (v.dk || 0)) * Math.min(1, dt * 4); for (const d of B.doors) { d.position.z = d.userData.z0 + v.dk * .62; d.position.x = -B.W / 2 - .035 - v.dk * .08; }
  const show = Math.min(10, Math.ceil(v.occ / 2)); B.pax.forEach((p, i) => { p.visible = i < show; });
}
function stopTick(st, dt) {
  const Ar = A(), wx = Ar.cx + st.cx, wz = Ar.cz + st.cz, isNear = near(wx, wz, 150), ph = HY.ph || PH[3];
  if (!isNear) { if (st.wait.length) { for (const s of st.wait) free(s); st.wait.length = 0; } return; }
  st.spawnT -= dt; if (st.spawnT <= 0) { st.spawnT = ph[7] * R(.7, 1.3); if (st.wait.length < 6) { const s = stick(); if (s) { const sit = Math.random() < .35 && st.wait.filter(q => q.sit).length < 2, along = sit ? R(-.3, 1.5) : R(-2.5, 2.5), off = sit ? 6.05 : R(4.3, 5.2), lx = Ar.cx + st.x, lz = Ar.cz + st.z; s.home = new T.Vector3(lx + st.rx * off + st.rz * along, 0, lz + st.rz * off - st.rx * along); const fr = (Math.random() < .5 ? -1 : 1) * R(8, 13); s.h.position.set(s.home.x + st.rz * fr, 0, s.home.z - st.rx * fr); s.st = 'come'; s.sit = sit; s.phone = Math.random() < .4; st.wait.push(s); } } }
  for (let i = st.wait.length - 1; i >= 0; i--) { const s = st.wait[i]; s.t += dt;
    if (s.st === 'come') { if (walk(s, s.home.x, s.home.z, 1.6, dt)) s.st = 'wait'; }
    else if (s.st === 'wait') { s.h.rotation.y = Math.atan2(-st.rx, -st.rz) + Math.sin(s.t * .3 + i) * .4; try { G.animateStick(s.r, dt, { speed: 0, sit: s.sit }); } catch (e) {} if (s.phone && !s.sit) { s.r.armR.sh.rotation.x = -1.4; s.r.armR.el.rotation.x = -1.3; s.r.head.rotation.x = .25; } }
    else if (s.st === 'board') { const v = s.bus; if (!v || v.dwell <= 0) { s.st = 'come'; continue; } doorW(v, i % 2, V1); if (walk(s, V1.x, V1.z, 2, dt)) { v.occ++; free(s); st.wait.splice(i, 1); } } }
}
function walkersTick(dt) { for (let i = HY.walk.length - 1; i >= 0; i--) { const s = HY.walk[i]; s.t += dt; if (s.t < 0) { try { G.animateStick(s.r, dt, { speed: 0 }); } catch (e) {} continue; } const tg = s.t < 6 ? s.tgt : s.tgt2; walk(s, tg[0], tg[1], 1.9, dt); if (s.t > 12 || !near(s.h.position.x, s.h.position.z, 170)) { free(s); HY.walk.splice(i, 1); } } }
function busPrompt() {
  const V = G.touchMode ? '👆 ' : 'V — ';
  if (HY.ride) { const v = HY.ride.v; if (v.dwell > 0) { const st = v.stops[v.si]; return [V + '🚏 ' + adT(st.nm) + ' ' + adT('durağında in'), () => rideEnd(st)]; } return ['🚌 ' + adT('Sonraki durak') + ': ' + adT(v.stops[v.si].nm), () => {}]; }
  if (G.giant || G.player.position.y > 2) return null;
  for (const Ln of HY.lines) for (const v of Ln.buses) { if (!v.on || v.dwell <= 0) continue; for (let k = 0; k < 2; k++) { doorW(v, k, V1); if (near(V1.x, V1.z, 3.6)) { const nx = v.stops[(v.si + 1) % v.stops.length]; return [V + '🚌 ' + adT('Otobüse bin') + ' · ' + adT('Hat') + ' ' + Ln.num + ' → ' + adT(nx.nm) + ' (5 🪙)', () => rideStart(v)]; } } }
  return null;
}
function rideStart(v) {
  let paid = false; try { paid = G.progSpend(5); } catch (e) {}
  G.showMsg(paid ? '🚌 ' + adT('Bindin! −5 🪙 · durakta V ile in') : '🚌 ' + adT('Kartında para yok — şoför bu seferlik bedava aldı 😊'), 2.6); try { G.play(paid ? 'coin' : 'ui'); } catch (e) {}
  HY.ride = { v }; HY.camP = null; v.occ++; G.player.visible = false; v.dwell = Math.max(v.dwell, 1.2);
}
function rideEnd(st) {
  const r = HY.ride; if (!r) return; HY.ride = null; const v = r.v; v.occ = Math.max(0, v.occ - 1); G.player.visible = true; const Ar = A(); G.player.position.set(Ar.cx + st.cx, .05, Ar.cz + st.cz); try { G.vel.set(0, 0, 0); G.facing = Math.atan2(st.rx, st.rz); } catch (e) {}
  G.showMsg('🚏 ' + adT(st.nm), 1.6);
}
function rideCam(c) {
  const r = HY.ride; if (!r) return null; const v = r.v, f = V1.set(v.tx, 0, v.tz), sd = V2.set(-v.tz, 0, v.tx), p = V3.set(v.wx - f.x * 13 + sd.x * 6, 6.2, v.wz - f.z * 13 + sd.z * 6);
  if (!HY.camP) HY.camP = p.clone(); HY.camP.lerp(p, .1); c.position.copy(HY.camP); HY.camL.set(v.wx + f.x * 3, 2, v.wz + f.z * 3); c.lookAt(HY.camL); return HY.camL;
}

/* ---------- 🗑️ çöp kamyonu ---------- */
function trashMesh() {
  const g = new T.Group(), W = 2.5, grn = M(0x2e7d32, { roughness: .5 }), wht = M(0xf1f3f4, { roughness: .45 }), dark = M(0x212121), glass = M(0x1b2b3a, { roughness: .08, metalness: .5 });
  bx(W, .4, 8.6, dark, 0, .55, 0, g); bx(W, 2.1, 2.0, wht, 0, 1.75, 3.2, g); bx(W - .1, .9, .05, glass, 0, 2.2, 4.22, g, false); for (const s of [-1, 1]) bx(.05, .7, 1.1, glass, s * (W / 2 + .01), 2.2, 3.3, g, false);
  bx(W, 2.9, 5.4, grn, 0, 2.2, -.6, g); bx(W - .2, 2.3, 1.0, M(0x1b5e20), 0, 1.95, -3.7, g); bx(W - .6, 1.0, .1, dark, 0, 1.7, -4.22, g, false); bx(1.9, .1, .45, M(0x9e9e9e, { metalness: .6 }), 0, .62, -4.45, g);
  const lab = txt('SFT TEMİZLİK ♻️', null, '#ffffff', 512, 80, 'bold 48px system-ui'); for (const s of [-1, 1]) plane(4.2, .66, lab, g, s * (W / 2 + .02), 2.4, -.6, s * Math.PI / 2);
  const bc = new T.Mesh(new T.CylinderGeometry(.16, .16, .22, 10), GLOW(0xff9100)); bc.position.set(0, 2.92, 3.2); g.add(bc);
  const wl = []; wheels(g, wl, [3.1, -1.6, -2.9], W, .52);
  return { g, wheels: wl, bc, L: 8.6, W };
}
function findBin(x, z) { try { for (const C of G.cyPropsCache()) { const m = C.m; if (!m.material || !m.material.color || m.material.color.getHex() !== 0x37474f) continue; for (const e of C.list) if (!e.dead && Math.abs(e.x - x) < .4 && Math.abs(e.z - z) < .4) return { C, e }; } } catch (e) {} return null; }
function binVis(b, on) { if (!b) return; const e = b.e; M4.compose(on ? V1.set(e.x, e.y, e.z) : V1.set(e.x, -50, e.z), e.q, on ? e.s : S0); b.C.m.setMatrixAt(e.i, M4); b.C.m.instanceMatrix.needsUpdate = true; }
function buildTrash() {
  const path = mkPath(lineCorners([1, 7], [1, 7]), true, 6), Tm = trashMesh(), stops = [], lots = (G.CITY && G.CITY.lots) || {};
  for (let i = 1; i <= 6; i++) { const k1 = i + ',1', k2 = i + ',6'; if (!/pond|plaza|kent/.test(lots[k1] || '')) { const bxx = -273 + 70 * i + 4.5; stops.push({ d: nearestD(path, bxx + 4.4, road(1) + 3.2), bin: [bxx, -273 + 70 * 1 + 1.1], dur: 6.2 }); }
    if (!/pond|plaza|kent/.test(lots[k2] || '')) { const bxx = -273 + 70 * i + 56 - 4.5; stops.push({ d: nearestD(path, bxx - 4.4, road(7) - 3.2), bin: [bxx, -273 + 70 * 6 + 56 - 1.1], dur: 6.2 }); } }
  stops.sort((a, b) => a.d - b.d);
  HY.trash = mkVeh('trash', Tm.g, path, { T: Tm, stops, want: 6.5, len: Tm.L, W: Tm.W, wheels: Tm.wheels, on: false, onArrive: trashArrive, onLeave: trashLeave });
}
const binGeo = new T.CylinderGeometry(.32, .27, .9, 10), binM = M(0x37474f, { roughness: .6 });
function beep() { try { if (!HY.ac) HY.ac = new (window.AudioContext || window.webkitAudioContext)(); const C = HY.ac, t = C.currentTime; for (const d of [0, .32]) { const o = C.createOscillator(), g = C.createGain(); o.type = 'square'; o.frequency.value = 1150; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.05, t + d + .02); g.gain.setValueAtTime(.05, t + d + .16); g.gain.linearRampToValueAtTime(0, t + d + .2); o.connect(g); g.connect(C.destination); o.start(t + d); o.stop(t + d + .22); } } catch (e) {} }
function trashArrive(v, st) {
  if (!near(v.wx, v.wz, 120)) return; beep(); const s = v.worker; if (!s) return; const Ar = A(); s.job = { t: 0, st, bin: findBin(st.bin[0], st.bin[1]), bp: [Ar.cx + st.bin[0], Ar.cz + st.bin[1]] }; G.scene.attach(s.h); s.h.rotation.x = 0;
}
function trashLeave(v) { const s = v.worker; if (!s || !s.job) return; if (s.item) { s.h.remove(s.item); s.item = null; } binVis(s.job.bin, true); s.job = null; trashMount(v); }
function trashMount(v) { const s = v.worker; if (!s) return; v.g.add(s.h); s.h.position.set(-.6, .66, -4.5); s.h.rotation.set(0, Math.PI, 0); }
function trashTick(dt) {
  const v = HY.trash; if (!v) return; const h = hour(), want = h >= 20.5 || h < 1 || (h >= 5 && h < 9.5);
  if (want && !v.on) { let bs = 0, bd = -1; for (let k = 0; k < 12; k++) { const s = v.path.len * k / 12; at(v.path, s, PT); const d = Math.hypot(A().cx + PT.x - G.player.position.x, A().cz + PT.z - G.player.position.z); if (d > bd) { bd = d; bs = s; } } v.s = bs; v.init = false; v.on = true; v.si = v.stops.findIndex(q => q.d > v.s); if (v.si < 0) v.si = 0; if (!v.worker) { v.worker = stick(0xff6d00); } trashMount(v); }
  else if (!want && v.on && !near(v.wx, v.wz, 110)) { v.on = false; if (v.worker) { free(v.worker); v.worker = null; } }
  if (!v.on) return; vehTick(v, dt); v.T.bc.visible = (G.elapsed * 3) % 1 < .5;
  const s = v.worker; if (!s) return; if (!s.job) { try { G.animateStick(s.r, dt, { speed: 0 }); } catch (e) {} s.r.armL.sh.rotation.x = -2.6; return; }
  const J = s.job; J.t += dt; const rear = v.g.localToWorld(V2.set(-.3, 0, -5.1)), [bxp, bzp] = J.bp, t = J.t;
  if (t < 1.4) walk(s, bxp, bzp, 2.6, dt);
  else if (t < 2.6) { if (!s.item && J.bin) { binVis(J.bin, false); s.item = new T.Mesh(binGeo, binM); s.item.position.set(0, .5, .5); s.h.add(s.item); } walk(s, rear.x, rear.z, 2.2, dt); s.r.armL.sh.rotation.x = s.r.armR.sh.rotation.x = -.9; }
  else if (t < 3.6) { s.h.rotation.y = v.yaw; if (s.item) { s.item.rotation.x = -Math.min(2.2, (t - 2.6) * 4); s.item.position.y = .5 + Math.min(1, (t - 2.6) * 3) * .9; } s.r.armL.sh.rotation.x = s.r.armR.sh.rotation.x = -2.4; if (Math.random() < .4) try { G.spawnDust(rear.x, 1.6, rear.z, .3, .4, 0, 0, pick([0x795548, 0x9e9e9e, 0x4caf50])); } catch (e) {} }
  else if (t < 4.9) { if (s.item) { s.item.rotation.x = 0; s.item.position.y = .5; } walk(s, bxp, bzp, 2.6, dt); s.r.armL.sh.rotation.x = s.r.armR.sh.rotation.x = -.9; }
  else { if (s.item) { s.h.remove(s.item); s.item = null; binVis(J.bin, true); J.bin = null; } if (walk(s, rear.x, rear.z, 2.6, dt) || t > 6) { v.dwell = Math.min(v.dwell, .05); } }
}

/* ---------- 🧹 süpürgeciler ---------- */
const broomGeo = [new T.CylinderGeometry(.025, .025, 1.3, 6), new T.BoxGeometry(.5, .1, .14)], broomM = [M(0x8d6e63), M(0xffd54f)];
function swTick(dt) {
  const h = hour(), on = h >= 5.5 && h < 12, C = G.CITY, Ar = A(), P = G.player.position;
  for (let k = 0; k < 2; k++) { let s = HY.sw[k];
    if (!on) { if (s && !near(s.h.position.x, s.h.position.z, 50)) { free(s); HY.sw[k] = null; } continue; }
    if (s && !near(s.h.position.x, s.h.position.z, 140)) { free(s); s = HY.sw[k] = null; }
    if (!s) { const L = C.nodes.map((n, i) => [i, Math.hypot(Ar.cx + n.x - P.x, Ar.cz + n.z - P.z)]).filter(q => q[1] > 25 && q[1] < 75); if (!L.length) continue; const [ni] = pick(L); s = HY.sw[k] = stick(0xff6d00); if (!s) continue; const n = C.nodes[ni]; s.h.position.set(Ar.cx + n.x, 0, Ar.cz + n.z); s.node = ni;
      const br = new T.Group(), a = new T.Mesh(broomGeo[0], broomM[0]), b = new T.Mesh(broomGeo[1], broomM[1]); a.position.y = -.2; b.position.y = -.85; br.add(a, b); br.position.set(0, -.3, .1); br.rotation.x = .5; s.r.armR.el.add(br); s.item = br; s.dustT = 0; s.next = null; }
    if (!s) continue;
    if (s.next == null) { const n = C.nodes[s.node], same = n.nb.filter(q => C.nodes[q].i === n.i && C.nodes[q].j === n.j); s.next = same.length ? pick(same) : pick(n.nb); }
    const nn = C.nodes[s.next]; s.t += dt; if (walk(s, Ar.cx + nn.x, Ar.cz + nn.z, .9, dt)) { s.node = s.next; s.next = null; }
    const w = s.t * 5; s.r.armR.sh.rotation.x = -.8 + Math.sin(w) * .35; s.r.armL.sh.rotation.x = -.7 + Math.sin(w) * .35; s.r.armR.el.rotation.x = -.4; s.r.armL.el.rotation.x = -.5; s.r.torso.rotation.x = .25; if (s.item) s.item.rotation.z = Math.sin(w) * .5;
    s.dustT -= dt; if (s.dustT <= 0 && near(s.h.position.x, s.h.position.z, 60)) { s.dustT = .5; const f = s.h.rotation.y; try { G.spawnDust(s.h.position.x + Math.sin(f) * .9, .05, s.h.position.z + Math.cos(f) * .9, .25, .5, 0, 0, 0xbcaaa4); } catch (e) {} } }
}

/* ---------- ☕ kafe terası (Tapır Kahve) + 🌯 yemek alanı (otopark yanı) ---------- */
const TALK = ['Bu dürüm harika! 🌯', 'Kahve çok güzel ☕', 'Bugün iş çok yoğundu 😮‍💨', 'Akşam sinemaya gidelim mi? 🎬', 'Afiyet olsun!', 'Hesabı ben ödüyorum 😄', 'Toplantı uzadı yine…', 'Hafta sonu ne yapıyoruz?', 'Şu tatlıyı denemelisin! 🍰'];
function buildTerraces() {
  const Ar = A(), g = new T.Group(); g.position.set(Ar.cx, 0, Ar.cz); HY.g.add(g); HY.tg = g;
  const wood = M(0x8d6e63, { roughness: .6 }), metal = M(0x37474f, { metalness: .5, roughness: .4 }), plate = M(0xffffff), cup = M(0xfff3e0);
  const table = (x, z, umb) => { const t = new T.Mesh(new T.CylinderGeometry(.5, .5, .05, 14), wood); t.position.set(x, .74, z); g.add(t); bx(.06, .72, .06, metal, x, .37, z, g, false);
    const items = [plate, cup].map((m, i) => { const q = new T.Mesh(i ? new T.CylinderGeometry(.05, .04, .1, 8) : new T.CylinderGeometry(.14, .12, .02, 12), m); q.position.set(x + (i ? .18 : -.12), .79, z + (i ? .1 : -.05)); g.add(q); return q; });
    if (umb) { bx(.05, 2.2, .05, metal, x, 1.1, z, g, false); const u = new T.Mesh(new T.ConeGeometry(1.4, .55, 10, 1, true), M(umb, { side: T.DoubleSide, roughness: .8 })); u.position.set(x, 2.35, z); g.add(u); }
    for (const sx of [-1, 1]) { bx(.42, .05, .42, wood, x + sx * .78, .46, z, g, false); bx(.05, .45, .42, wood, x + sx * 1.0, .7, z, g, false); HY.seats.push({ x: Ar.cx + x + sx * .78, z: Ar.cz + z, ry: sx > 0 ? -Math.PI / 2 : Math.PI / 2, items, s: null, k: hash(HY.seats.length + 77) }); } };
  for (const x of [161, 167, 183, 189]) for (const z of [-17.5, -12.5]) table(x, z, (x + z) % 2 ? 0xc62828 : 0xfff3e0);
  const menu = plane(.9, 1.2, txt('☕ TAPIR', '#2e2018', '#ffcc80', 256, 340, 'bold 60px system-ui'), g, 175, .7, -9.5, 0); menu.rotation.x = -.15;
  for (const x of [158.5, 191.5]) { bx(1.2, .6, 1.2, M(0x795548), x, .3, -15, g); const b2 = new T.Mesh(new T.IcosahedronGeometry(.7, 0), M(0x43a047)); b2.position.set(x, 1.0, -15); g.add(b2); }
  for (const z of [161, 168, 175, 182]) table(56.5, z, null);
  const tr = new T.Group(); tr.position.set(57.5, 0, 190.5); g.add(tr); bx(2.3, 2.5, 5, M(0xff7043), 0, 1.6, 0, tr); bx(2.4, .35, 5.1, M(0x263238), 0, .35, 0, tr); bx(.05, 1.0, 2.6, M(0x212121), 1.18, 1.9, 0, tr, false);
  const aw = bx(1.2, .06, 2.8, M(0xfff59d), 1.7, 2.6, 0, tr, false); aw.rotation.z = -.25; plane(3.6, .7, txt('🌯 SFT DÜRÜM', '#d84315', '#fff', 512, 100, 'bold 60px system-ui'), tr, 1.17, 3.2, 0, Math.PI / 2);
  const cook = G.createStickman(0xffffff); cook.stick.position.set(.6, .6, 0); cook.stick.rotation.y = Math.PI / 2; tr.add(cook.stick); HY.cook = cook;
  const wl = []; wheels(tr, wl, [1.6, -1.6], 2.3, .42);
}
function terraceTick(dt) {
  const ph = HY.ph || PH[3], occ = ph[6], t = G.elapsed, nearT = near(A().cx + 175, A().cz - 14, 95) || near(A().cx + 56, A().cz + 175, 95);
  for (const se of HY.seats) { const want = nearT && se.k < occ;
    if (want && !se.s) { const s = stick(); if (!s) continue; se.s = s; s.h.position.set(se.x, 0, se.z); s.h.rotation.y = se.ry; s.ph = hash((se.x * 7 + se.z * 13) | 0) * 6; }
    else if (!want && se.s) { free(se.s); se.s = null; }
    for (const it of se.items) it.visible = !!se.s;
    const s = se.s; if (!s) continue; try { G.animateStick(s.r, dt, { speed: 0, sit: true }); } catch (e) {} const e = Math.max(0, Math.sin(t * 1.3 + s.ph)); s.r.armR.sh.rotation.x = -.7 - e * 1.1; s.r.armR.el.rotation.x = -.5 - e * 1.3; s.r.armL.sh.rotation.x = -.5; s.r.armL.el.rotation.x = -.4;
    if (Math.random() < dt * .012 && near(se.x, se.z, 40)) say(s, pick(TALK), 2.6); }
  if (HY.cook) { HY.cook.armR.sh.rotation.x = -1.2 + Math.sin(t * 6) * .3; HY.cook.armL.sh.rotation.x = -1 + Math.cos(t * 5) * .2; }
  // 🧑‍🍳 garson
  const busy = nearT && occ > .5 && near(A().cx + 175, A().cz - 14, 95); if (busy && !HY.waiter) { const s = stick(0x212121); if (s) { HY.waiter = s; s.h.position.set(A().cx + 175, 0, A().cz - 15); s.tray = new T.Mesh(new T.CylinderGeometry(.25, .25, .03, 12), M(0xbdbdbd, { metalness: .6 })); s.tray.position.set(0, -.3, .25); s.r.armR.el.add(s.tray); s.item = s.tray; s.tg = null; } }
  else if (!busy && HY.waiter) { free(HY.waiter); HY.waiter = null; }
  const w = HY.waiter; if (w) { if (!w.tg) { const L = HY.seats.filter(q => q.s && q.x > A().cx + 100); const q = L.length ? pick(L) : null; w.tg = q ? [q.x + (q.ry > 0 ? -.9 : .9) * 0, q.z + (Math.random() < .5 ? .7 : -.7)] : [A().cx + 175, A().cz - 15]; w.wt = R(1.5, 3); }
    if (walk(w, w.tg[0], w.tg[1], 1.7, dt)) { w.wt -= dt; if (w.wt <= 0) w.tg = null; } w.r.armR.sh.rotation.x = -1.3; w.r.armR.el.rotation.x = -.6; }
}

/* ---------- 💼 sabah çanta, 🛍️ akşam alışveriş poşeti ---------- */
const caseGeo = new T.BoxGeometry(.36, .26, .1), caseM = M(0x3e2723), bagGeo = new T.BoxGeometry(.24, .32, .14), bagM = [M(0xfff3e0), M(0xc62828), M(0x1565c0), M(0x2e7d32)];
function itemsTick() {
  const ph = (HY.ph || PH[3])[1], C = G.CITY;
  C.peds.forEach((n, i) => { if (!n.rig || !n.rig.armR) return; const vis = n.holder.visible && near(n.holder.position.x, n.holder.position.z, 70);
    let want = null; if (vis && (ph === 'rushAM' || ph === 'rushPM') && (n.role === 'office' || n.role === 'banker' || (n.role === 'walker' && hash(i + 7) < .45))) want = 'case';
    if (vis && !want && (ph === 'rushPM' || ph === 'eve' || ph === 'day2') && (n.role === 'walker' || n.role === 'shop') && hash(i + 31) < .4) want = 'bag';
    if ((n.hyIt && n.hyIt.userData.k) !== want) { if (n.hyIt) { n.hyIt.parent && n.hyIt.parent.remove(n.hyIt); n.hyIt = null; } if (want) { const m = new T.Mesh(want === 'case' ? caseGeo : bagGeo, want === 'case' ? caseM : bagM[i % 4]); m.position.set(0, -.42, 0); m.userData.k = want; n.rig.armR.el.add(m); n.hyIt = m; } } });
}

/* ---------- 👥 saate göre kalabalık + 🚗 trafik yoğunluğu ---------- */
function density() {
  const ph = HY.ph || PH[3], C = G.CITY, P = G.player.position, evp = (C.ev && C.ev.peds) || [];
  C.peds.forEach((n, i) => { const keep = hash(i + 11) < ph[4] || n.role === 'police' || n.follow || n.grp || n.task || evp.includes(n) || n.state === 'held' || n.inc || n.sick || n.stuck || n.beach || n.miaCtl;
    const d = Math.hypot(n.holder.position.x - P.x, n.holder.position.z - P.z); if (!keep && !n.off && d > 45) n.off = true; else if (keep && n.off && (d > 60 || n.follow || n.grp || evp.includes(n))) n.off = false; });
  C.cars.forEach((c, i) => { if (c.police || c.taxi || c.chase || c.pursuitCar || c.wreck || c.held || c.hyAcc || c.g.userData.flying) return; const want = hash(i + 101) < ph[5], d = c.g.position.distanceTo(P);
    if (!want) { if (c.g.visible && d > 90) { c.g.visible = false; c.hOff = true; } } else if (c.hOff && !c.g.visible && d > 90) { c.hOff = false; c.g.visible = true; } });
}
function extraCars() {
  if (HY.extra) return; HY.extra = true; const C = G.CITY; try { for (let k = 0; k < 14; k++) { const c = { police: false, taxi: false, col: 0xffffff }; c.g = G.cyCarMesh(c); G.scene.add(c.g); G.cyCarPlace(c); C.cars.push(c); const o = c.g.userData.obs; o.cityB = true; if (C.obsIn) G.obstacles.push(o); } } catch (e) { console.warn('hayat cars', e); }
  try { window.__kent && __kent.upCars && __kent.upCars(); } catch (e) {}
}

/* ---------- 🚶 yaya geçidi: yeşil ışığı bekle (oyuna kanca) ---------- */
function cross(n, a, b, nx) {
  if (!a || !b || (a.i === b.i && a.j === b.j)) return true; const C = G.CITY, t = C.tlT || 0, ok = a.i !== b.i ? (C.tl === 'x' && t < 4) : (C.tl === 'z' && t >= 9 && t < 13);
  if (ok) return true; if (n.xNext !== nx) { n.xNext = nx; n.jay = Math.random() < .04; }
  if (n.jay) { n.jay = false; honkAt(n.holder.position, '😠'); return true; }
  const Ar = A(); n.facing = Math.atan2(Ar.cx + b.x - n.holder.position.x, Ar.cz + b.z - n.holder.position.z); return false;
}
const HONK = ['📯 Düt düt!', 'Hadi ama! 😤', 'Yeşil yandı, yürüsene!', 'Of bu trafik… 😩', 'Geç kalıyorum! ⏰'];
function honkAt(p, mood) { let b = null, bd = 25; for (const c of G.CITY.cars) { if (!c.g.visible || c.wreck) continue; const d = c.g.position.distanceTo(p); if (d < bd) { bd = d; b = c; } } if (!b) return; try { G.play('horn', { at: b.g.position, gain: .55, gap: 1.2 }); } catch (e) {} say({ holder: b.g }, mood === '😠' ? 'Kırmızıda geçilmez! 😠' : pick(HONK), 1.8); }
function hornTick(dt) {
  HY.hornT -= dt; const C = G.CITY;
  for (const c of C.cars) { if (!c.g.visible || c.wreck || c.hyAcc) { c.hyStill = 0; continue; } if ((c.sp || 0) < .3 && C.tl === c.axis) c.hyStill = (c.hyStill || 0) + dt; else c.hyStill = 0;
    if (c.hyStill > 4 && HY.hornT <= 0 && near(c.g.position.x, c.g.position.z, 70) && Math.random() < dt * 1.2) { HY.hornT = R(2.5, 5); c.hyStill = 0; try { G.play('horn', { at: c.g.position, gain: .5, gap: 1 }); } catch (e) {} say({ holder: c.g }, pick(HONK), 1.8); } }
}

/* ---------- 💥 küçük kaza + 🚛 çekici ---------- */
function towMesh() {
  const g = new T.Group(), W = 2.5, y = M(0xffb300, { roughness: .45 }), dark = M(0x263238), steel = M(0x90a4ae, { metalness: .6, roughness: .35 }), glass = M(0x1b2b3a, { roughness: .08, metalness: .5 });
  bx(W, .4, 8, dark, 0, .55, 0, g); bx(W - .1, 1.9, 2.2, y, 0, 1.7, 2.8, g); bx(W - .2, .8, .05, glass, 0, 2.2, 3.92, g, false); for (const s of [-1, 1]) bx(.05, .7, 1.2, glass, s * (W / 2 - .03), 2.2, 2.9, g, false);
  bx(W, .15, 5.2, steel, 0, 1.0, -1.3, g); for (const s of [-1, 1]) bx(.1, .35, 5.2, y, s * W / 2, 1.2, -1.3, g);
  const bar = bx(1.4, .18, .3, GLOW(0xffa000), 0, 2.74, 2.8, g, false); const lab = txt('ÇEKİCİ 7/24', null, '#212121', 512, 90, 'bold 60px system-ui'); for (const s of [-1, 1]) plane(1.8, .34, lab, g, s * (W / 2 - .03 + .01), 1.25, 2.8, s * Math.PI / 2);
  const wl = []; wheels(g, wl, [2.8, -1.5, -2.8], W, .5); return { g, bar, wheels: wl, L: 8, W };
}
const hazGeo = new T.SphereGeometry(.09, 6, 4), hazM = GLOW(0xff9100);
function hazards(c, on) { if (on) { const H = new T.Group(); H.userData.hz = true; for (const [x, z] of [[.85, 2.15], [-.85, 2.15], [.85, -2.15], [-.85, -2.15]]) { const m = new T.Mesh(hazGeo, hazM); m.position.set(x, .8, z); H.add(m); } c.g.add(H); c.hyHaz = H; } else if (c.hyHaz) { c.g.remove(c.hyHaz); c.hyHaz = null; } }
function carW(c) { return c.g.position; }
function accStart(force) {
  const C = G.CITY, P = G.player.position; if (HY.acc || !inCity()) return false; const road0 = s => { let m = 1e9; for (let k = 0; k <= 8; k++) m = Math.min(m, Math.abs(s - road(k))); return m; };
  const ok = c => c.g.visible && !c.wreck && !c.police && !c.taxi && !c.chase && !c.held && !c.g.userData.flying && !c.hyAcc;
  const L = C.cars.filter(c => ok(c) && (c.sp || 0) > 2 && road0(c.s) > 17 && road0(c.s - 6.4 * c.dir) > 13 && Math.abs(c.s) < 255 && c.g.position.distanceTo(P) > (force ? 18 : 40) && c.g.position.distanceTo(P) < (force ? 90 : 140));
  if (!L.length) return false; const c2 = pick(L); let c1 = C.cars.find(o => ok(o) && o !== c2 && o.axis === c2.axis && o.line === c2.line && o.dir === c2.dir && (c2.s - o.s) * c2.dir > 0 && (c2.s - o.s) * c2.dir < 30);
  if (!c1) { const far = C.cars.filter(o => ok(o) && o !== c2 && o.g.position.distanceTo(P) > 150); c1 = far.length ? pick(far) : null; } if (!c1) return false;
  c1.axis = c2.axis; c1.line = c2.line; c1.dir = c2.dir; c1.s = c2.s - 6.1 * c2.dir; c1.init = false; c1.sp = 0; c2.sp = 0;
  for (const c of [c1, c2]) { c.stopT = 999; c.hyAcc = true; hazards(c, true); c.driver.visible = false; }
  const Ar = A(), f = c2.axis === 'x' ? [c2.dir, 0] : [0, c2.dir], rt = [-f[1], f[0]], pos = s => c2.axis === 'x' ? [Ar.cx + s, Ar.cz + road(c2.line) + 3.2 * c2.dir] : [Ar.cx + road(c2.line) - 3.2 * c2.dir, Ar.cz + s];
  const p1 = pos(c1.s), p2 = pos(c2.s), mk = (p, col) => { const s = stick(col); if (s) { s.h.position.set(p[0] + rt[0] * 2.1, 0, p[1] + rt[1] * 2.1); } return s; };
  const d1 = mk([(p1[0] + p2[0]) / 2 - f[0] * 1.2, (p1[1] + p2[1]) / 2 - f[1] * 1.2], 0x5d4037), d2 = mk([(p1[0] + p2[0]) / 2 + f[0] * 1.2, (p1[1] + p2[1]) / 2 + f[1] * 1.2], 0x283593);
  const tri = new T.Mesh(new T.ConeGeometry(.35, .6, 3), GLOW(0xff1744)); tri.position.set(p1[0] - f[0] * 9, .3, p1[1] - f[1] * 9); G.scene.add(tri);
  HY.acc = { c1, c2, d1, d2, tri, t: 0, f, rt, p1, step: 0 }; try { G.cyNews(adT('💥 Küçük bir kaza oldu: trafik yavaşladı, çekici yolda.')); } catch (e) {}
  if (near(p1[0], p1[1], 90)) { try { G.play('slam', { gain: .5 }); G.spawnDust(p1[0] + f[0] * 2.5, .8, p1[1] + f[1] * 2.5, .6, 1, 0, 0, 0x9e9e9e); } catch (e) {} }
  return true;
}
function accTick(dt) {
  const a = HY.acc; if (!a) { HY.accT -= dt * (((HY.ph || PH[3])[1] || '').startsWith('rush') ? 1.6 : 1); if (HY.accT <= 0) { HY.accT = R(200, 380); if (!(G.CITY.ev) && !accStart()) HY.accT = R(30, 60); } return; }
  a.t += dt; const t = a.t, blink = (G.elapsed * 2.5) % 1 < .5; for (const c of [a.c1, a.c2]) if (c.hyHaz) c.hyHaz.visible = blink;
  const face = (s, o) => { if (s && o) s.h.rotation.y = Math.atan2(o.h.position.x - s.h.position.x, o.h.position.z - s.h.position.z); };
  for (const s of [a.d1, a.d2]) if (s && !(s === a.d1 && a.load)) { try { G.animateStick(s.r, dt, { speed: 0 }); } catch (e) {} } face(a.d1, a.d2); face(a.d2, a.d1);
  const L = [[1.5, 'd1', 'Ay! Kusura bakma, fren yapamadım 😣'], [4.5, 'd2', 'Önüne baksana! Yeni aldım bu arabayı 😤'], [7.5, 'd1', 'Sigortam var, tutanak tutalım 📝'], [10.5, 'd2', 'Tamam… neyse ki kimse yaralanmadı 😮‍💨'], [13, 'd1', 'Alo, çekici? Bir kaza oldu… 📞']];
  while (a.step < L.length && t > L[a.step][0]) { const [, who, tx] = L[a.step]; const s = a[who]; if (s && near(s.h.position.x, s.h.position.z, 60)) say(s, tx, 2.8); a.step++; }
  if (a.d1 && t > 13 && t < 16) { a.d1.r.armR.sh.rotation.x = -1.6; a.d1.r.armR.el.rotation.x = -1.9; }
  if (t > 14 && !a.tow) towSend(a);
  if (a.tow && a.towDone != null) { if (!a.bye) { a.bye = true; if (a.d2) say(a.d2, 'Hoşça kalın! 👋', 2); } if (t > a.towDone + 2.5) accEnd(); }
}
function towSend(a) {
  const c = a.c1, d = c.dir, ax = c.axis, lane = ax === 'x' ? road(c.line) - 3.2 * d : road(c.line) + 3.2 * d, s0 = Math.max(-285, Math.min(285, c.s + 170 * d)), s1 = -290 * d;
  const pts = ax === 'x' ? [[s0, lane], [s1, lane]] : [[lane, s0], [lane, s1]], path = mkPath(pts, false), stopD = Math.abs(c.s + 1.2 * d - s0);
  if (!HY.tow) { const TM = towMesh(); HY.tow = mkVeh('tow', TM.g, path, { on: false, Tm: TM, wheels: TM.wheels }); } const tm = HY.tow;
  Object.assign(tm, { path, s: 0, v: 9, on: true, init: false, want: 10, len: 8, W: 2.5, stops: [{ d: stopD, dur: 9 }], si: 0, dwell: 0, onArrive: towArrive, onLeave: towLeave, onEnd: towEnd, acc: a }); a.tow = tm;
}
function towArrive(v) { const a = v.acc; if (!a) return; const c = a.c1; a.load = { t: 0, clone: null }; c.g.visible = false; const ud = c.g.userData; c.g.userData = {}; const cl = c.g.clone(true); c.g.userData = ud; cl.visible = true; cl.traverse(o => { if (o.userData && o.userData.hz) o.visible = false; }); cl.position.copy(c.g.position); cl.rotation.copy(c.g.rotation); G.scene.add(cl); a.load.clone = cl; a.load.p0 = cl.position.clone(); a.load.r0 = cl.rotation.y; if (a.d1) { a.d1.st = 'tow'; } }
function towLeave(v) { const a = v.acc; if (!a || !a.load) return; v.g.attach(a.load.clone); a.towDone = a.t; }
function towEnd(v) { v.on = false; const a = v.acc; if (a && a.load && a.load.clone) { a.load.clone.parent && a.load.clone.parent.remove(a.load.clone); } if (a) { const c = a.c1; c.hyAcc = false; hazards(c, false); try { G.cyCarPlace(c); } catch (e) { c.g.visible = true; } c.stopT = 0; } }
function towTick(dt) {
  const v = HY.tow; if (!v || !v.on) return; vehTick(v, dt); if (v.Tm && v.Tm.bar) v.Tm.bar.material.color.setHex((G.elapsed * 3) % 1 < .5 ? 0xffa000 : 0x5d3a00);
  const a = v.acc; if (!a || !a.load || v.dwell <= 0) return; const L = a.load; L.t += dt; const k = Math.min(1, Math.max(0, (L.t - 1.5) / 4.5)), e = k * k * (3 - 2 * k), bed = v.g.localToWorld(V1.set(0, 1.1, -1.4));
  if (L.clone) { L.clone.position.lerpVectors(L.p0, bed, e); L.clone.position.y = L.p0.y + (bed.y - L.p0.y) * e + Math.sin(e * Math.PI) * 2.2; L.clone.rotation.y = L.r0 + wrap(v.yaw + Math.PI - L.r0) * e; }
  if (a.d1) { const s = a.d1, w = v.g.localToWorld(V2.set(1.6, 0, 3)); if (walk(s, w.x, w.z, 1.6, dt) && L.t > 3) { free(s); a.d1 = null; } }
  if (L.t > 7 && v.dwell > .3) v.dwell = .3;
}
function relCar(c) { c.hyAcc = false; hazards(c, false); c.stopT = 0; c.driver.visible = true; }
function accEnd() { const a = HY.acc; if (!a) return; for (const s of [a.d1, a.d2]) free(s); if (a.tri) G.scene.remove(a.tri); relCar(a.c2); if (!a.tow || !a.tow.on) { relCar(a.c1); a.c1.g.visible = true; } HY.acc = null; }
function accAbort() { const a = HY.acc; if (a) { if (a.tri) G.scene.remove(a.tri); relCar(a.c1); relCar(a.c2); HY.acc = null; } const v = HY.tow; if (v && v.on) { v.on = false; const b = v.acc; if (b && b.load && b.load.clone && b.load.clone.parent) b.load.clone.parent.remove(b.load.clone); if (b) relCar(b.c1); } }

/* ---------- ⏱️ her kare ---------- */
function build() {
  if (HY.built) return; HY.built = true; G.scene.add(HY.g);
  try { buildBuses(); } catch (e) { console.warn('hayat otobüs', e); } try { buildTrash(); } catch (e) { console.warn('hayat çöp', e); } try { buildTerraces(); } catch (e) { console.warn('hayat kafe', e); } extraCars();
}
function tick(dt, ic) {
  if (!ic) { if (HY.ride) { HY.ride = null; G.player.visible = true; } if (HY.built) { HY.g.visible = false; for (const v of HY.RV) { v.g.visible = false; v.obs.pass = true; } for (const s of HY.pool) if (s.used) free(s); HY.walk.length = 0; HY.sw = [null, null]; for (const st of HY.stops) st.wait.length = 0; for (const se of HY.seats) se.s = null; HY.waiter = null; if (HY.trash) { HY.trash.worker = null; HY.trash.on = false; } accAbort(); } HY.phKey = ''; return; }
  build(); HY.g.visible = true; const ph = phaseAt(hour()); HY.ph = ph;
  if (ph[1] !== HY.phKey) { const first = !HY.phKey; HY.phKey = ph[1]; chip(ph); if (!first && NEWS[ph[1]]) try { G.cyNews(adT(NEWS[ph[1]])); } catch (e) {} }
  HY.denT -= dt; if (HY.denT <= 0) { HY.denT = .5; density(); } HY.itT -= dt; if (HY.itT <= 0) { HY.itT = 1; itemsTick(); for (const st of HY.stops) if (near(A().cx + st.sx, A().cz + st.sz, 70)) etaDraw(st); }
  HY.obsT -= dt; if (HY.obsT <= 0) { HY.obsT = 1; for (const v of HY.RV) if (G.CITY.obsIn && !G.obstacles.includes(v.obs)) G.obstacles.push(v.obs); }
  const night = ph[1] === 'night'; for (const Ln of HY.lines) for (const v of Ln.buses) { if (night && v.idx === 1) { if (v.on && !near(v.wx, v.wz, 120) && !(HY.ride && HY.ride.v === v)) v.on = false; } else if (!v.on && !near(v.wx, v.wz, 120)) { v.on = true; v.init = false; } vehTick(v, dt); if (v.on) busExtra(v, dt); }
  for (const st of HY.stops) stopTick(st, dt); walkersTick(dt);
  try { trashTick(dt); } catch (e) { console.warn('çöp', e); } try { swTick(dt); } catch (e) { console.warn('süpürge', e); } try { terraceTick(dt); } catch (e) { console.warn('kafe', e); }
  hornTick(dt); try { accTick(dt); towTick(dt); } catch (e) { console.warn('kaza', e); }
  if (HY.ride) { const v = HY.ride.v; G.player.position.set(v.wx, .6, v.wz); try { G.vel.set(0, 0, 0); } catch (e) {} if (G.giant) { HY.ride = null; G.player.visible = true; } }
}
function blast(x, y, z, r) { for (const v of HY.RV) { if (!v.on || !v.g.visible) continue; if (Math.hypot(x - v.wx, z - v.wz) < r + v.len / 2) { v.ghost = 0; v.dwell = Math.max(v.dwell, 4); try { G.spawnDust(v.wx, 2, v.wz, 1.2, 2, 0, 0, 0x616161); } catch (e) {} } } }

/* ---------- 🖥️ arayüz + bağlantılar ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>#hyChip{position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);z-index:21;display:none;opacity:0;transition:opacity .6s;padding:6px 14px;border-radius:14px;background:#101820d9;color:#fff;font:700 13px system-ui;pointer-events:none;white-space:nowrap}</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="hyChip"></div>`);
const setH = h => { try { G.DAY.t = h; G.DAY.goto = null; } catch (e) {} };
try { const cat = G.ADM_LIST.find(c => c[0] === '🏙️ Şehir'); if (cat) cat[2].push(['hy_acc', '💥', 'Küçük kaza + çekici', 'Small crash + tow truck', () => { if (!accStart(true)) G.showMsg(adT('Uygun araba yok, biraz sonra dene'), 1.6); }], ['hy_am', '🚦', 'Saat 08:00 (sabah trafiği)', 'Time 08:00 (morning rush)', () => setH(8)], ['hy_noon', '🍽️', 'Saat 12:30 (öğle arası)', 'Time 12:30 (lunch)', () => setH(12.5)], ['hy_pm', '🏠', 'Saat 17:30 (akşam trafiği)', 'Time 17:30 (evening rush)', () => setH(17.5)], ['hy_night', '🌙', 'Saat 23:30 (gece)', 'Time 23:30 (night)', () => setH(23.5)]); } catch (e) {}
(window.__sx = window.__sx || []).unshift({ tick, cam: rideCam, prompt: busPrompt, blast });
window.__hayat = { HY, cross, block, accStart, rideStart, rideEnd, phaseAt, LINES };
})(window.__sftG);

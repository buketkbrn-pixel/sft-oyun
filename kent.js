/* 🏙️ S.F.T · Şehir dünyası (kent.js) — şehrin çevresinde ⛰️ dağlar ve dağ üstü evler, 🛣️ katman katman üst yollar, 🚇 dağın içinden tünel,
   🌳 fıskiyeli park, 🅿️ katlı otopark, 🛒 içi olan SFT Market, 🏢 içi olan SFT Plaza (Tapır Kahve, açık ofis), 🌃 Tokyo gibi ışıklı reklam panoları,
   🚗 daha kaliteli arabalar ve her yerde SFT yazıları. index.html bunu yükler; oyunun değişkenlerine window.__sftG (G) ile erişir. Tasarımlar bu oyuna özgüdür. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const V1 = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), dmy = new T.Object3D();
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built, CA = () => G.AREAS.city;
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const K = { brkB: [], pil: [], parked: [], built: false, g: new T.Group(), obs: [], decks: [], bld: [], anim: [], npcs: [], cars: [], fount: [], doors: [], cut: [], boards: [], U: { t: { value: 0 } } };
K.g.name = 'kentRoot'; K.g.visible = false;
const IC = (...ms) => { for (const m of ms) try { if (G.icReg) G.icReg(m); } catch (e) {} };   // 🎥 kameranın arkasındaki örnekler (kaya, çalı, palmiye, lamba…) çizilmez
let rs = 777; const rr = () => (rs = (rs * 48271) % 2147483647) / 2147483647;   // tohumlu rastgele (herkeste aynı dünya)
const RR = (a, b) => a + rr() * (b - a);
const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .75 }, o));
const GLOW = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ---------- ⛰️ dağlar: yükseklik alanı (şehrin batısı ve kuzeyi) ---------- */
const MS = 1.4, HS = 1.12;   // 🏜️ dağlar şehirden uzakta: alan bu oranla dışa açıldı (arası kum çölü), biraz da yükseldi
const PEAKS = [[-660, -40, 230, 150], [-610, -450, 270, 205], [-260, -680, 240, 160], [120, -700, 260, 185], [460, -640, 220, 125], [-780, 250, 200, 105]];
const TUN = { z: -300, hw: 6.4, x0: -400, x1: -1100, top: 7.2 };   // tünel koridoru (x0: giriş, x1: çıkış; yapılırken bulunur)
const SUM = { x: 120 * MS, z: -700 * MS, top: 0 };   // 🏡 dağ köyü (zirve düzlüğü)
const hsh = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function vn(x, z) { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), a = hsh(i, j), b = hsh(i + 1, j), c = hsh(i, j + 1), d = hsh(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function ridged(x, z) { let s = 0, a = .5, f = 1, w = 1; for (let o = 0; o < 5; o++) { let n = 1 - Math.abs(vn(x * f, z * f) * 2 - 1); n *= n * w; w = Math.min(1, n * 2); s += n * a; a *= .5; f *= 2.03; } return s; }   // sivri sırtlar, vadiler
function fbm(x, z) { let s = 0, a = .5, f = 1; for (let o = 0; o < 4; o++) { s += vn(x * f, z * f) * a; a *= .5; f *= 2.1; } return s; }
const LAKE = { x: -470 * MS, z: -560 * MS, y: null };
function mhRaw(X, Z) { const x = X / MS, z = Z / MS; let h = mhCore(x, z); const d = Math.hypot(x - LAKE.x / MS, z - LAKE.z / MS); if (d < 85) { if (LAKE.y == null) LAKE.y = mhCore(LAKE.x / MS, LAKE.z / MS) * .8; const floor = LAKE.y - 5 * Math.max(0, 1 - d / 38); h = d < 38 ? floor : floor + (h - floor) * sst(38, 85, d) * (h > floor ? 1 : 0) + (h <= floor ? h - floor : 0); } return h * HS; }   // 🏞️ gölün çanağı
function mhCore(x, z) {
  const r = Math.hypot(x, z); let m = sst(505, 610, r); if (z > 250 && x > -640) m = 0; if (x > 250 && z > -430) m = 0; if (m <= 0) return 0;
  let env = 0; for (const [px, pz, pr, H] of PEAKS) { const d = Math.hypot(x - px, z - pz) / pr; if (d < 2) env = Math.max(env, H * Math.exp(-d * d * 1.25)); }
  const rg = ridged(x * .0042 + 11, z * .0042 + 7), hills = fbm(x * .011, z * .011);
  let h = env * (.55 + rg * .85) + 22 * hills + 6 * fbm(x * .05 + 3, z * .05);   // dağ gövdesi × sırtlar + tepecikler + pürüz
  { const d = Math.hypot(x - SUM.x / MS, z - SUM.z / MS); if (d < 70) { const top = SUM.top ? SUM.top / HS : 150; h = h > top ? top + (h - top) * sst(40, 70, d) : h; } }   // zirve düzlüğü
  return Math.max(0, h * m);
}
function inTunnel(x, z) { return Math.abs(z - TUN.z) < TUN.hw && x < TUN.x0 + 2 && x > TUN.x1 - 2; }
const RG = new Map(); let RGon = false;   // dağ yolu: arazi yolun altında düzleşir
function rgNear(x, z) { const cx = Math.floor(x / 8), cz = Math.floor(z / 8); let bd = 1e9, by = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = RG.get((cx + i) + ',' + (cz + j)); if (!L) continue; for (const p of L) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; by = p.y; } } } return [bd, by]; }
function mh(x, z) { let h = mhRaw(x, z); if (RGon && h > 0) { const [d, y] = rgNear(x, z); if (d < 9) h = d < 4.6 ? y - .05 : y - .05 + (h - y + .05) * sst(4.6, 9, d); } if (Math.abs(z - TUN.z) < TUN.hw + 2.5 && x < -290 && x > -1180 * MS && h < 11) return 0; if (h > 0) { if (x > 700) h *= 1 - sst(700, 845, x); if (x < -1560) h *= 1 - sst(1560, 1645, -x); if (z < -1480) h *= 1 - sst(1480, 1562, -z); if (z > 640 && x < -880) h *= 1 - sst(640, 722, z); } return h; }   // tünel ağzına giden yol kesiği

/* ---------- 🛣️ yollar: üst geçitler (katlı), tünel, dağ yolu ---------- */
const ROADS = [];   // { pts:[{x,z,y}], w, deck(bool) }
function addRoad(pts, w, deck) { const r = { pts, w, deck, len: 0, cum: [0] }; for (let i = 1; i < pts.length; i++) { r.len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); r.cum.push(r.len); } ROADS.push(r); return r; }
function roadAt(r, s, out) { s = Math.max(0, Math.min(r.len, s)); let i = 1; while (i < r.cum.length - 1 && r.cum[i] < s) i++; const a = r.pts[i - 1], b = r.pts[i], u = (s - r.cum[i - 1]) / Math.max(1e-6, r.cum[i] - r.cum[i - 1]); out.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u); out.dir = Math.atan2(b.x - a.x, b.z - a.z); return out; }
function dense(pts, step) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / step)); for (let k = 0; k < n; k++) { const u = k / n; out.push({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, y: a.y + (b.y - a.y) * u }); } } out.push(pts[pts.length - 1]); return out; }
function ease(pts) { for (let k = 0; k < 2; k++) for (let i = 1; i < pts.length - 1; i++) pts[i].y = (pts[i - 1].y + pts[i].y * 2 + pts[i + 1].y) / 4; return pts; }   // rampalar yumuşak başlar ve biter
const roadTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#2b2d31'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.fillStyle = '#e9e5d6'; g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h); g.fillStyle = '#f5c518'; g.fillRect(w / 2 - 3, 0, 2, h); g.fillRect(w / 2 + 1, 0, 2, h); g.fillStyle = '#e9e5d6'; for (const x of [w * .27, w * .73]) for (let y = 0; y < h; y += 64) g.fillRect(x - 1.5, y, 3, 34); });
roadTex.wrapS = roadTex.wrapT = T.RepeatWrapping;
function ribbon(pts, w, mat, yOff = 0, sideH = 0) {   // yol şeridi (pts zaten yoğun)
  const pos = [], uv = [], idx = []; let v = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, nx = dz / L, nz = -dx / L, p = pts[i];
    if (i) v += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z) / (w * 2);
    const yl = p.yl != null ? p.yl : p.y, yr = p.yr != null ? p.yr : p.y;
    pos.push(p.x + nx * w / 2, yl + yOff, p.z + nz * w / 2, p.x - nx * w / 2, yr + yOff, p.z - nz * w / 2); uv.push(0, v, 1, v);
    if (i) { const o = (i - 1) * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new T.Mesh(geo, mat); m.receiveShadow = true; return m;
}
function wallStrip(pts, off, h, mat) {   // köprü korkuluğu (beton duvar)
  const pos = [], idx = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, nx = dz / L * off, nz = -dx / L * off, p = pts[i];
    pos.push(p.x + nx, p.y, p.z + nz, p.x + nx, p.y + h, p.z + nz); if (i) { const o = (i - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); m.material.side = T.DoubleSide; return m;
}

/* ---------- 🚗 daha kaliteli araba gövdesi: yuvarlatılmış profil, çamurluk kavisleri, eğimli ön cam ---------- */
const CD = { sedan: { L: 4.3, W: 1.86, bh: .58, by: .62, ch: .54, cl: 2.05, cz: -.2, wr: .36, wz: 1.36 }, hatch: { L: 3.9, W: 1.8, bh: .58, by: .62, ch: .58, cl: 2.0, cz: -.55, wr: .35, wz: 1.25 }, suv: { L: 4.6, W: 1.98, bh: .78, by: .8, ch: .62, cl: 2.6, cz: -.35, wr: .43, wz: 1.48 }, sport: { L: 4.4, W: 1.9, bh: .5, by: .55, ch: .42, cl: 1.7, cz: -.35, wr: .36, wz: 1.4 } };
const BODY = {};
function carProfile(t, lite) {
  const key = t + (lite ? 'L' : ''); if (BODY[key]) return BODY[key]; const D = CD[t], { L, W, bh, by, ch, cl, cz, wr, wz } = D, y0 = wr * .55, belt = by + bh / 2, roof = belt + ch, aR = wr + .07;
  const fz = L / 2, bz = -L / 2, wsB = cz + cl / 2 + (t === 'sport' ? .65 : .45), wsT = cz + cl / 2 - .12, rT = cz - cl / 2 + .22, rB = t === 'hatch' ? cz - cl / 2 - .05 : cz - cl / 2 - (t === 'sport' ? .6 : .38);
  const s = new T.Shape(); s.moveTo(bz + .25, y0);
  s.lineTo(-wz - aR, y0); s.absarc(-wz, y0, aR, Math.PI, 0, true); s.lineTo(wz - aR, y0); s.absarc(wz, y0, aR, Math.PI, 0, true); s.lineTo(fz - .25, y0);
  s.quadraticCurveTo(fz + .02, y0, fz, y0 + .25); s.quadraticCurveTo(fz, belt - .08, fz - .32, belt - .04);   // ön tampon ve burun
  s.lineTo(wsB, belt); s.lineTo(wsT, roof - .03); s.quadraticCurveTo(wsT - .1, roof, wsT - .25, roof); s.lineTo(rT + .2, roof); s.quadraticCurveTo(rT, roof, rT - .05, roof - .06);
  if (t === 'hatch') { s.lineTo(bz + .02, belt + .1); } else { s.lineTo(rB, belt + .01); s.lineTo(bz + .25, belt); }
  s.quadraticCurveTo(bz, belt - .02, bz, belt - .25); s.lineTo(bz, y0 + .2); s.quadraticCurveTo(bz, y0, bz + .25, y0);
  const body = new T.ExtrudeGeometry(s, lite ? { depth: W, bevelEnabled: false, curveSegments: 3 } : { depth: W - .12, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -(lite ? W : W - .12) / 2).rotateY(-Math.PI / 2);
  const o = .018, g = new T.Shape(); g.moveTo(wsB - .06 + o, belt + .05); g.lineTo(wsT - .02 + o, roof - .07); g.lineTo(rT + .12 - o, roof - .07); if (t === 'hatch') g.lineTo(bz + .07 - o, belt + .14); else g.lineTo(rB + .06 - o, belt + .05); g.closePath();
  const glass = new T.ExtrudeGeometry(g, { depth: W - .02, bevelEnabled: false }).translate(0, 0, -(W - .02) / 2).rotateY(-Math.PI / 2);
  return BODY[key] = { body, glass, D, belt, roof };
}
const CMAT = { glass: new T.MeshStandardMaterial({ color: 0x14202c, roughness: .05, metalness: .6 }), tire: M(0x141416, { roughness: .9 }), rim: M(0xcfd5db, { metalness: .9, roughness: .25 }), dark: M(0x1c1f23, { roughness: .6 }), hl: new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: .9 }), tl: new T.MeshStandardMaterial({ color: 0x5a0000, emissive: 0xff2020, emissiveIntensity: .7 }) };
const plateTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a3d9c'; g.fillRect(0, 0, 34, h); g.fillStyle = '#fff'; g.font = 'bold 18px system-ui'; g.fillText('TR', 5, 40); g.fillStyle = '#111'; g.font = '900 42px system-ui'; g.textAlign = 'center'; g.fillText('34 SFT 01', 145, 48); });
CMAT.plate = new T.MeshStandardMaterial({ map: plateTex, roughness: .5 });
const tireGeoL = new T.CylinderGeometry(1, 1, .26, 8).rotateZ(Math.PI / 2);
const hubGeo = (() => { const g = new T.CylinderGeometry(.21, .21, .04, 16).rotateZ(Math.PI / 2); return g; })(), tireGeo = new T.CylinderGeometry(1, 1, .26, 18).rotateZ(Math.PI / 2), spokeGeo = new T.BoxGeometry(.03, .36, .05);
function detailCar(g, D, paint, opts = {}) {
  if (opts.lite) { const { W, wr, wz } = D; for (const s of [-1, 1]) for (const zz of [-wz, wz]) { const tw = new T.Mesh(tireGeoL, CMAT.tire); tw.position.set(s * (W / 2 - .1), wr, zz); tw.scale.set(1, wr, wr); g.add(tw); } return; }   // aynalar, jantlar, kapı çizgileri, plakalar, tampon, anten
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; }, { L, W, by, bh, wr, wz } = D, belt = by + bh / 2;
  for (const s of [-1, 1]) { const mir = add(new T.BoxGeometry(.14, .1, .2), paint, s * (W / 2 + .07), belt + .1, (D.cz + D.cl / 2) - .05); mir.rotation.y = s * .2;
    add(new T.BoxGeometry(.01, bh * .7, .01), CMAT.dark, s * (W / 2 + .005), by, D.cz + .1);   // kapı çizgisi
    add(new T.BoxGeometry(.04, .04, .16), CMAT.rim, s * (W / 2 + .01), belt - .1, D.cz + .45); add(new T.BoxGeometry(.04, .04, .16), CMAT.rim, s * (W / 2 + .01), belt - .1, D.cz - .5);   // kapı kolları
    if (opts.wheels) for (const zz of [-wz, wz]) { const tw = add(tireGeo, CMAT.tire, s * (W / 2 - .1), wr, zz); tw.scale.set(1, wr, wr); }
    for (const zz of [-wz, wz]) { add(hubGeo, CMAT.rim, s * (W / 2 + .005), wr, zz).scale.set(1, wr / .36, wr / .36); for (let k = 0; k < 5; k++) add(spokeGeo, CMAT.dark, s * (W / 2 + .03), wr, zz, k / 5 * Math.PI, 0, 0).scale.set(1, wr / .36, 1); } }
  for (const s of [-1, 1]) add(new T.BoxGeometry(.52, .12, .02), CMAT.plate, 0, wr + .12, s * (L / 2 + .07), 0, s > 0 ? 0 : Math.PI, 0);
  if (opts.lights) for (const s of [-1, 1]) { add(new T.BoxGeometry(.4, .12, .05), CMAT.hl, s * W * .33, belt - .15, L / 2 - .05); add(new T.BoxGeometry(.42, .1, .05), CMAT.tl, s * W * .33, belt - .1, -L / 2 + .04); }
  add(new T.CylinderGeometry(.008, .008, .5, 4), CMAT.dark, W * .3, D.by + bh / 2 + D.ch + .25, D.cz - D.cl / 2 + .3);
}
const DET = {}, CMAT2 = { red: M(0xc62828, { roughness: .45, metalness: .3 }), fog: new T.MeshStandardMaterial({ color: 0xfff6cf, emissive: 0xfff1b0, emissiveIntensity: .9 }) };
function carDetail(t, D) {
  if (DET[t]) return DET[t]; const { L, W, by, bh, ch, cl, cz, wr, wz } = D, belt = by + bh / 2, B = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => [new T.BoxGeometry(w, h, d), MX(x, y, z, rx, ry, rz)], C = (r, l, x, y, z, rx = 0, ry = 0, rz = 0) => [new T.CylinderGeometry(r, r, l, 8), MX(x, y, z, rx, ry, rz)];
  const dark = [B(W * .55, bh * .34, .05, 0, by - bh * .08, L / 2 + .02), B(W * .96, .13, .26, 0, wr * .78, L / 2 - .06), B(W * .96, .15, .24, 0, wr * .82, -L / 2 + .06), B(W * .7, .06, .2, 0, wr * .55, -L / 2 + .02)];
  for (const sx of [-1, 1]) { dark.push(B(.07, .1, L * .52, sx * (W / 2 + .005), wr * .78, 0)); dark.push(B(.48, .015, .03, sx * .26, belt + .06, cz + cl / 2 + .18, 0, sx * .12, 0)); }
  const chrome = [B(.03, .03, .1, 0, by + bh * .12, L / 2 + .05), B(.03, .03, .1, 0, belt + .02, -L / 2 + .02)];
  for (let k = 0; k < 3; k++) chrome.push(B(W * .5, .02, .02, 0, by - bh * .18 + k * bh * .1, L / 2 + .05));
  for (const sx of [-1, 1]) { chrome.push(C(.045, .22, sx * W * .26, wr * .58, -L / 2 - .03, Math.PI / 2)); chrome.push(B(.015, .02, cl * .95, sx * (W / 2) * .94, belt + .03, cz));
    if (t === 'suv') chrome.push(B(.04, .04, cl * .9, sx * W * .36, belt + ch + .03, cz)); }
  if (t === 'sport') { dark.push(B(W * .9, .04, .3, 0, belt + .38, -L / 2 + .28)); for (const sx of [-1, 1]) dark.push(B(.04, .3, .08, sx * W * .32, belt + .22, -L / 2 + .3)); }
  const red = []; for (const sx of [-1, 1]) for (const zz of [-wz, wz]) red.push(B(.05, wr * .55, wr * .35, sx * (W / 2 - .2), wr, zz + .06));
  const fog = []; for (const sx of [-1, 1]) fog.push(B(.16, .06, .04, sx * W * .36, wr * .85, L / 2 + .02));
  return (DET[t] = { dark: mergeGeo(dark), chrome: mergeGeo(chrome), red: mergeGeo(red), fog: mergeGeo(fog) });
}
function addDetail(g, t, D, lite) { const d = carDetail(t, D); g.add(new T.Mesh(d.dark, CMAT.dark), new T.Mesh(d.chrome, CMAT.rim), new T.Mesh(d.red, CMAT2.red)); if (!lite) g.add(new T.Mesh(d.fog, CMAT2.fog)); }
const PAINT = {};
function makeCar(col, t = pick(['sedan', 'sedan', 'hatch', 'suv', 'sport']), lite) {   // otopark / otoyol arabaları (park edilenler sade)
  const P = carProfile(t, lite), g = new T.Group(), paint = lite ? (PAINT[col] = PAINT[col] || new T.MeshStandardMaterial({ color: col, metalness: .55, roughness: .3 })) : new T.MeshStandardMaterial({ color: col, metalness: .55, roughness: .3 });
  g.add(new T.Mesh(P.body, paint), new T.Mesh(P.glass, CMAT.glass)); detailCar(g, P.D, paint, { wheels: true, lights: !lite, lite }); try { addDetail(g, t, P.D, lite); } catch (e) {}
  g.children[0].castShadow = true; g.userData.paint = paint; return g;
}
function upgradeCityCars() {   // şehirdeki arabaların gövdesini yuvarlak profille değiştir
  for (const c of G.CITY.cars) { if (c.g.userData.kUp) continue; c.g.userData.kUp = true; const t = c.kind; if (!CD[t]) { detailCar(c.g, { L: 4.9, W: 2.0, bh: 1.55, by: 1.2, ch: 0, cl: 0, cz: 0, wr: .38, wz: 1.6 }, c.paint); continue; }
    const P = carProfile(t); for (const m of c.g.children) { if (!m.isMesh) continue; if (m.material === c.paint && m.geometry.type !== 'BoxGeometry') { m.geometry.dispose(); m.geometry = P.body.clone(); } else if (m.material && m.material.transparent && m.material.opacity === .8) { m.geometry.dispose(); m.geometry = P.glass.clone(); m.material = CMAT.glass; } else if (m.material && m.material.color && m.material.color.getHex() === 0xf2f2f2 && !m.material.map) { m.material.map = plateTex; m.material.needsUpdate = true; } }
    detailCar(c.g, P.D, c.paint); }
}

/* ---------- 🌃 Tokyo gibi animasyonlu, ışıklı reklam panoları ---------- */
const NIGHT = { value: 0 };
const AD_TXT = [['SFT', '#ffffff', 0xff2e88, 0x00e5ff], ['TAPIR KAHVE ☕', '#fff4e0', 0x6d3b1f, 0xffb74d], ['SFT MARKET', '#ffffff', 0xd50000, 0xffd600], ['NEON RAMEN 🍜', '#fff', 0xff1744, 0xff9100], ['UZAY TURU 🚀', '#e0f7ff', 0x311b92, 0x00b0ff],
  ['SÜPER DEV KOLA', '#fff', 0xb71c1c, 0xff5252], ['KOZMİK KÜRE 🔮', '#f3e5ff', 0x4a148c, 0xe040fb], ['ŞİMŞEK ENERJİ ⚡', '#111', 0xffea00, 0x00e5ff], ['BUZ GİBİ ❄️', '#003049', 0x80deea, 0xffffff], ['ATLANTİS TATİL 🌊', '#fff', 0x01579b, 0x26c6da],
  ['ÇÖP ADAM TV 📺', '#fff', 0x1b5e20, 0x76ff03], ['ROBO KOL 🤖', '#fff', 0x263238, 0xff6d00], ['DÖNER 🥙 7/24', '#fff', 0xbf360c, 0xffca28], ['SFT PLAZA', '#fff', 0x0d47a1, 0x40c4ff], ['PLEY 6 🎮', '#fff', 0x1a237e, 0x2979ff], ['GECE KULÜBÜ 🪩', '#fff', 0x880e4f, 0xff4081]];
const adVert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const adFrag = `uniform sampler2D map; uniform float t, mode, ph, night; uniform vec3 c1, c2; varying vec2 vUv;
void main(){ vec2 uv = vUv; float tt = t + ph;
  vec3 bg = mix(c1, c2, 0.5 + 0.5 * sin(uv.x * 5.0 - tt * 1.7 + uv.y * 2.0));
  if (mode > 0.5 && mode < 1.5) uv.x = fract(uv.x + tt * 0.12);
  vec4 tx = texture2D(map, uv);
  float scan = 0.88 + 0.12 * sin(vUv.y * 180.0 + tt * 6.0);
  float spark = step(0.985, fract(sin(dot(floor(vUv * vec2(60.0, 24.0)), vec2(12.9898, 78.233)) + floor(tt * 6.0)) * 43758.5453));
  vec3 col = mix(bg * 0.75, tx.rgb * 1.25, tx.a) * scan + spark * 0.6;
  float bx = min(min(vUv.x, 1.0 - vUv.x) * 18.0, min(vUv.y, 1.0 - vUv.y) * 9.0);
  float bulbs = step(0.5, fract((vUv.x + vUv.y) * 14.0 - tt * 2.5));
  if (bx < 0.35) col = mix(vec3(1.0, 0.85, 0.4) * (0.4 + bulbs), c2 * 1.4, step(1.5, mode));
  float blink = mode > 2.5 ? 0.55 + 0.45 * step(0.35, fract(tt * 0.8)) : 1.0;
  if (mode > 3.5) { vec2 c = vUv - vec2(.25 + .1 * sin(tt * .9), .5); float rr = length(c * vec2(2., 1.)); float ring = smoothstep(.02, 0., abs(rr - .25 - .05 * sin(tt * 3.))); float burst = smoothstep(.35, 0., rr) * (.5 + .5 * sin(atan(c.y, c.x) * 12. + tt * 4.));
    col = mix(col, c2 * 1.6, ring) + c1 * burst * .6; }   // 🎬 animasyonlu ürün reklamı: dönen ışın patlaması
  gl_FragColor = vec4(col * blink * (1.15 + night * .9), 1.0); }`;
function adTex(text, fg, vert) { return canvasTex(vert ? 128 : 512, vert ? 512 : 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = fg; g.shadowBlur = 18;
  if (vert) { const ch = [...text.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9 ]/g, '')].filter(c => c !== ' ').slice(0, 9); g.font = `900 ${Math.min(56, h / ch.length * .85)}px system-ui`; ch.forEach((c, i) => g.fillText(c, w / 2, (i + .5) * h / ch.length)); }
  else { let fs = 110; g.font = `900 ${fs}px system-ui`; while (g.measureText(text).width > w * .88 && fs > 30) { fs -= 6; g.font = `900 ${fs}px system-ui`; } g.fillText(text, w / 2, h / 2 + 4); } }); }
function adBoard(w, h, k, mode, vert) {
  const [tx, fg, c1, c2] = AD_TXT[k % AD_TXT.length], mat = new T.ShaderMaterial({ uniforms: { map: { value: adTex(tx, fg, vert) }, t: K.U.t, night: NIGHT, mode: { value: mode }, ph: { value: rr() * 20 }, c1: { value: new T.Color(c1) }, c2: { value: new T.Color(c2) } }, vertexShader: adVert, fragmentShader: adFrag, toneMapped: false, side: T.DoubleSide });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); K.boards.push(m); return m;
}
function cityBoards() {
  const B = G.CITY.bld, g = new T.Group(); K.g.add(g); let k = 0; const used = new Set();
  const cand = B.map((b, i) => [b, i]).filter(([b]) => !b[5] && !b.office && b[4] >= 14 && Math.hypot(b[0], b[1]) < 330).sort((a, b) => Math.hypot(a[0][0], a[0][1]) - Math.hypot(b[0][0], b[0][1]));
  for (const [b, i] of cand) { if (k >= 80) break; const [x, z, w, d, h] = b, faces = [[0, 1], [0, -1], [1, 0], [-1, 0]].sort(() => rr() - .5).slice(0, rr() < .4 ? 2 : 1);
    for (const [fx, fz] of faces) { const vert = rr() < .35, bw = vert ? 3.2 : Math.min(fx ? d : w, 16) * RR(.55, .85), bh = vert ? Math.min(16, h * .45) : bw * RR(.42, .6), y = vert ? h * RR(.45, .65) : h * RR(.55, .8);
      const m = adBoard(bw, bh, k++, (k % 5), vert); m.position.set(x + fx * (w / 2 + .12), Math.min(y, h - bh / 2 - .5), z + fz * (d / 2 + .12)); if (vert) m.position.x += fz ? RR(-w / 3, w / 3) : 0; m.rotation.y = Math.atan2(fx, fz); g.add(m); } }
  nightShow(g, B);
  // 🔤 çatıda kocaman SFT neonları (en yüksek kuleler)
  const tall = B.map((b, i) => [b, i]).filter(([b]) => !b[5] && b[4] > 40).sort((a, b) => b[0][4] - a[0][4]).slice(0, 4);
  const sftT = canvasTex(512, 220, (g2, w, h) => { g2.clearRect(0, 0, w, h); g2.font = '900 190px system-ui'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowBlur = 30; g2.shadowColor = '#ff2e88'; g2.strokeStyle = '#ff7ac0'; g2.lineWidth = 10; g2.strokeText('SFT', w / 2, h / 2 + 8); g2.shadowColor = '#00e5ff'; g2.fillStyle = '#e8fdff'; g2.fillText('SFT', w / 2, h / 2 + 8); });
  for (const [b] of tall) { const s = new T.Mesh(new T.PlaneGeometry(b[2] * .9, b[2] * .39), new T.MeshBasicMaterial({ map: sftT, transparent: true, side: T.DoubleSide, toneMapped: false, depthWrite: false })); s.position.set(b[0], b[4] + b[2] * .25, b[1]); s.rotation.y = rr() * Math.PI; g.add(s); K.anim.push(t => { s.material.opacity = .82 + .18 * Math.sin(t * 9 + b[0]) * (Math.sin(t * .7 + b[1]) > .9 ? 1 : 0); s.rotation.y += .002; });
    const fr = new T.Mesh(new T.BoxGeometry(b[2] * .9, .4, .4), M(0x37474f, { metalness: .6 })); fr.position.set(b[0], b[4] + .2, b[1]); g.add(fr); }
}

/* ---------- 🌃 gece şöleni: neon kenar çizgileri, çatı panoları, ışık huzmeleri, ışık zincirleri, hologram ---------- */
const NEON = [0xff2e88, 0x00e5ff, 0xb388ff, 0xffea00, 0x76ff03, 0xff6d00, 0xff4081, 0x18ffff];
function nightShow(g, B) {
  const big = B.filter(b => !b[5] && b[4] >= 16 && Math.hypot(b[0], b[1]) < 360).sort((a, b) => b[4] - a[4]).slice(0, 70);
  // neon kenarlar: dikey köşeler + çatı çevresi
  const segs = []; big.forEach((b, i) => { const [x, z, w, d, h] = b, c = NEON[i % NEON.length], hx = w / 2 + .08, hz = d / 2 + .08; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) segs.push([x + sx * hx, h / 2, z + sz * hz, .18, h, .18, c]); segs.push([x, h + .1, z + hz, w + .2, .18, .18, c], [x, h + .1, z - hz, w + .2, .18, .18, c], [x + hx, h + .1, z, .18, .18, d + .2, c], [x - hx, h + .1, z, .18, .18, d + .2, c]);
    if (i % 3 === 0) for (let y = 6; y < h - 2; y += 9) segs.push([x, y, z + hz, w + .2, .1, .1, c], [x, y, z - hz, w + .2, .1, .1, c]); });
  const nm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), segs.length); const col = new T.Color();
  segs.forEach(([x, y, z, sx, sy, sz, c], i) => { dmy.position.set(x, y, z); dmy.rotation.set(0, 0, 0); dmy.scale.set(sx, sy, sz); dmy.updateMatrix(); nm.setMatrixAt(i, dmy.matrix); nm.setColorAt(i, col.setHex(c)); }); g.add(nm); K.neon = nm; K.neonBase = segs.map(s => s[6]);
  // çatı panoları (iskele üstünde, iki yüzlü, animasyonlu)
  let k = 40; big.slice(4, 30).forEach((b, i) => { const [x, z, w, d, h] = b, bw = Math.min(w, d) * 1.1, bh = bw * .45, ry = rr() * Math.PI, st = new T.Group(); st.position.set(x, h, z); st.rotation.y = ry; g.add(st);
    for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(.25, bh * .8, .25), M(0x37474f, { metalness: .6 })); p.position.set(s * bw * .35, bh * .4, 0); st.add(p); }
    const f = adBoard(bw, bh, k++, 4 - (i % 3), false); f.position.y = bh * .8 + bh / 2; st.add(f); const bk = adBoard(bw, bh, k++, i % 4, false); bk.position.set(0, bh * .8 + bh / 2, -.1); bk.rotation.y = Math.PI; st.add(bk); });
  // dev LED ekran duvarları (Tokyo kavşağı gibi) — en büyük 6 binanın yan yüzleri
  big.slice(0, 6).forEach((b, i) => { const [x, z, w, d, h] = b, sw = Math.min(w, 26) * .95, sh = Math.min(h * .5, sw * .62), m = adBoard(sw, sh, 20 + i, 4, false); m.position.set(x, h * .55, z + d / 2 + .25); g.add(m); const m2 = adBoard(sw * .8, sh * .8, 26 + i, 4, false); m2.position.set(x + w / 2 + .25, h * .45, z); m2.rotation.y = Math.PI / 2; g.add(m2); });
  // ışık huzmeleri (gece gökyüzünü tarar)
  K.beams = []; big.slice(0, 8).forEach((b, i) => { const bm = new T.Mesh(new T.CylinderGeometry(1.2, 9, 260, 16, 1, true).translate(0, 130, 0), new T.MeshBasicMaterial({ color: NEON[(i * 3) % 8], transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); bm.position.set(b[0], b[4] + .5, b[1]); g.add(bm); K.beams.push({ m: bm, ph: i * 1.3 }); });
  // ışık zincirleri (caddeler boyunca sarkan renkli ampuller)
  const bulbs = []; for (let q = 0; q < 26; q++) { const n1 = G.CITY.nodes[(rr() * G.CITY.nodes.length) | 0], nb = (n1.nb || [])[0]; if (nb == null) continue; const n2 = G.CITY.nodes[nb]; for (let u = 0; u <= 1.001; u += .05) bulbs.push([n1.x + (n2.x - n1.x) * u, 7.5 - Math.sin(u * Math.PI) * 1.8, n1.z + (n2.z - n1.z) * u]); }
  const bl = new T.InstancedMesh(new T.SphereGeometry(.16, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbs.length); bulbs.forEach(([x, y, z], i) => { dmy.position.set(x, y, z); dmy.scale.setScalar(1); dmy.rotation.set(0, 0, 0); dmy.updateMatrix(); bl.setMatrixAt(i, dmy.matrix); bl.setColorAt(i, col.setHex(NEON[i % 8])); }); g.add(bl); K.bulbs = bl;
  // 🪐 meydanda dönen hologram
  const L = G.CITY.lots.plaza || { x: 0, z: 0 }, ho = new T.Group(); ho.position.set(L.x, 26, L.z); g.add(ho); K.holo = ho;
  const hm = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, wireframe: true });
  ho.add(new T.Mesh(new T.IcosahedronGeometry(6, 2), hm(0x00e5ff))); const rg = new T.Mesh(new T.TorusGeometry(10, .25, 6, 60), hm(0xff2e88)); rg.rotation.x = 1.2; ho.add(rg); const rg2 = new T.Mesh(new T.TorusGeometry(13, .2, 6, 60), hm(0xffea00)); rg2.rotation.x = 1.9; ho.add(rg2);
  const tx = canvasTex(512, 160, (g2, w, h) => { g2.clearRect(0, 0, w, h); g2.font = '900 120px system-ui'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowBlur = 25; g2.shadowColor = '#00e5ff'; g2.fillStyle = '#e0ffff'; g2.fillText('S.F.T', w / 2, h / 2); });
  const ts = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); ts.scale.set(18, 5.6, 1); ts.position.y = -9; ho.add(ts);
  const cone = new T.Mesh(new T.CylinderGeometry(.5, 5, 20, 20, 1, true).translate(0, -16, 0), new T.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: .12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ho.add(cone);
}
const poolMat = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), poolGeo = new T.CircleGeometry(5.5, 24).rotateX(-Math.PI / 2), headMat = new T.MeshBasicMaterial({ color: 0x555555, toneMapped: false });
function lampPost(x, z, y = 0, par) {   // 🏮 gece yanan lamba + yerde ışık halkası
  const g = new T.Group(); g.position.set(x, y, z); (par || K.g).add(g); const pole = new T.Mesh(new T.CylinderGeometry(.09, .12, 6, 6), M(0x37474f, { metalness: .6 })); pole.position.y = 3; const arm = new T.Mesh(new T.BoxGeometry(1.1, .08, .08), pole.material); arm.position.set(.5, 5.95, 0);
  const hd = new T.Mesh(new T.BoxGeometry(.7, .14, .35), headMat); hd.position.set(1, 5.85, 0); const pool = new T.Mesh(poolGeo, poolMat); pool.position.set(1, .06, 0); g.add(pole, arm, hd, pool); }
function nightTick(t, lit) {
  poolMat.opacity = lit * .35; headMat.color.setRGB(.33 + lit * .9, .33 + lit * .8, .33 + lit * .55);
  NIGHT.value = lit; if (K.neon) { K.neon.visible = lit > .05; if (K.neon.visible) { const col = new T.Color(); for (let i = 0; i < K.neon.count; i += 7) { const on = Math.sin(t * 2 + i * .37) > -.6 || lit < .5 ? 1 : .25; K.neon.setColorAt(i, col.setHex(K.neonBase[i]).multiplyScalar((.4 + lit * 1.4) * on)); } K.neon.instanceColor.needsUpdate = true; } }
  for (const b of K.beams || []) { b.m.material.opacity = lit * .16; b.m.visible = lit > .05; b.m.rotation.set(Math.sin(t * .4 + b.ph) * .45, 0, Math.cos(t * .33 + b.ph) * .45); }
  if (K.bulbs) { K.bulbs.visible = lit > .05; if (K.bulbs.visible && ((t * 4) | 0) % 2 !== K.bp) { K.bp = ((t * 4) | 0) % 2; const col = new T.Color(); for (let i = 0; i < K.bulbs.count; i++) K.bulbs.setColorAt(i, col.setHex(NEON[(i + K.bp) % 8]).multiplyScalar(.5 + lit)); K.bulbs.instanceColor.needsUpdate = true; } }
  if (K.holo) { K.holo.visible = lit > .2; K.holo.rotation.y = t * .3; K.holo.children[1].rotation.z = t * .8; K.holo.children[2].rotation.z = -t * .5; K.holo.position.y = 26 + Math.sin(t) * .8; }
}

/* ---------- 🧱 yardımcılar: kutu, engel, etiket ---------- */
function box(w, h, d, mat, x, y, z, par) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (par || K.g).add(m); return m; }
function obsBox(x, z, hx, hz, top, y0, stand = false) { const A = CA(), o = { box: true, x: A.cx + x, z: A.cz + z, hx, hz, r: Math.hypot(hx, hz), h: stand ? top : Infinity, top, y0, tb: y0 || 0, stand, pass: false, cityB: true, kent: true }; K.obs.push(o); return o; }
function clearPillars() {   // 🌉 alt geçit: köprü ayağı alttan geçen yolun üstüne denk gelirse kaldırılır, yolun iki yanına ince ayaklar konur
  const conc = M(0xb7b1a6, { roughness: .9 }), lane = (x, z) => { for (const r of ROADS) { if (r.h2) continue; const P = r.pts; for (let i = 0; i < P.length; i += 1) { const p = P[i]; if (p.y > 1.5) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < r.w / 2 + 2.2) return { r, p, i }; if (d > 60) i += Math.floor(d / 6); } } return null; };
  let n = 0; for (const q of K.pil) { const hit = lane(q.x, q.z); if (!hit) continue; q.m.visible = false; const k = K.obs.indexOf(q.o); if (k >= 0) K.obs.splice(k, 1); n++;
    const P = hit.r.pts, a = P[Math.max(0, hit.i - 1)], b = P[Math.min(P.length - 1, hit.i + 1)], tx = b.x - a.x, tz = b.z - a.z, L = Math.hypot(tx, tz) || 1, nx = tz / L, nz = -tx / L, off = hit.r.w / 2 + 2.4;   // alttaki yola dik yönde iki yana
    for (const s of [-1, 1]) { const x = q.x + nx * off * s, z = q.z + nz * off * s; if (lane(x, z)) continue; const h = q.y - .6, pm = new T.Mesh(new T.CylinderGeometry(.55, .7, h, 8), conc); pm.position.set(x, h / 2, z); pm.castShadow = true; K.g.add(pm); obsCyl(x, z, .7, h); } }
  K.pilCut = n;
}
function obsCyl(x, z, r, top) { const A = CA(), o = { x: A.cx + x, z: A.cz + z, r, h: Infinity, top, tb: 0, stand: false, pass: false, cityB: true, kent: true }; K.obs.push(o); return o; }
function label(text, bg, fg, w, h) { const t = canvasTex(512, 128, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = '900 64px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 64; while (g.measureText(text).width > W * .92 && fs > 20) { fs -= 4; g.font = `900 ${fs}px system-ui`; } g.fillText(text, W / 2, H / 2 + 3); }); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false, side: T.DoubleSide })); }
function stick(col, x, y, z, ry, par, pose) { const r = G.createStickman(col), h = new T.Group(); h.add(r.stick); h.position.set(x, y, z); h.rotation.y = ry || 0; (par || K.g).add(h); const n = { r, h, pose: pose || 'stand', ph: rr() * 6, home: new T.Vector3(x, y, z) }; K.npcs.push(n); return n; }
const VIV = [0xff3b30, 0xff9500, 0xffcc00, 0x34c759, 0x00c7be, 0x30b0ff, 0x007aff, 0x5856d6, 0xaf52de, 0xff2d55, 0xff6f61, 0x7bd148];
const viv = () => VIV[(rr() * VIV.length) | 0];
function deck(kind, d) { d.kind = kind; K.decks.push(d); return d; }   // yürünebilir katlar / rampalar

/* ---------- 🏗️ dünyayı kur ---------- */
function build() {
  if (K.built) return; K.built = true; const A = CA(); K.g.position.set(A.cx, 0, A.cz); G.scene.add(K.g);
  // tünel giriş / çıkış: koridor boyunca dağ 11 m'yi aşınca giriş, sonra yine 11 m'nin altına inince çıkış
  { let x = -300, inT = false; for (; x > -1180 * MS; x -= 2) { const h = Math.min(mhRaw(x, TUN.z - TUN.hw), mhRaw(x, TUN.z + TUN.hw), mhRaw(x, TUN.z)); if (!inT && h > 12) { TUN.x0 = x + 4; inT = true; } else if (inT && h < 11) { TUN.x1 = x - 4; break; } } if (!inT) TUN.x0 = -480 * MS; if (x <= -1180 * MS) TUN.x1 = -1170 * MS; }
  SUM.top = 0; { let mx = 0; for (let a = 0; a < 6.28; a += .5) mx = Math.max(mx, mhRaw(SUM.x + Math.cos(a) * 30, SUM.z + Math.sin(a) * 30)); SUM.top = Math.round(mx * .92); }
  mountainPts(); terrain(); highways(); tunnel(); mountainRoad(); villages(); try { lifePlaces(); } catch (e) { console.warn('kent hayat', e); window.__kentLifeErr = String(e && e.stack); } try { desert(); } catch (e) { console.warn('kent çöl', e); } try { clearPillars(); } catch (e) { console.warn('kent ayak', e); } clearBlocks(); park(); parkingLot(); market(); plaza(); garage(); try { metro(); } catch (e) { console.warn('kent metro', e); } try { streetDetail(); } catch (e) { console.warn('kent detay', e); } cityBoards(); hubSign();
  try { upgradeCityCars(); } catch (e) { console.warn('kent cars', e); }
  for (const o of K.obs) { G.CITY.obs.push(o); if (G.CITY.obsIn) G.obstacles.push(o); }
  try { harita(); } catch (e) { console.warn('kent harita', e); }
}
function terrain() {
  const X0 = -1180 * MS, X1 = 680 * MS, Z0 = -1120 * MS, Z1 = 520 * MS, S = 9, nx = Math.round((X1 - X0) / S), nz = Math.round((Z1 - Z0) / S);
  const geo = new T.PlaneGeometry(X1 - X0, Z1 - Z0, nx, nz).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = mh(x, z), hx = mh(x + 3, z) - mh(x - 3, z), hz = mh(x, z + 3) - mh(x, z - 3), sl = Math.min(1.2, Math.hypot(hx, hz) / 7);
    p.setY(i, x > 845 ? -60 : h > .02 ? h : -14); const n = Math.sin(x * .3) * Math.cos(z * .27) * .04;   // düzlükler kum zeminin altında kalır
    const gr = fbm(x * .02, z * .02), rk = sl * (.35 + sst(40, 170, h) * .85) + (gr - .5) * .35, band = Math.sin(h * .42 + gr * 3) * .035;   // 🏜️ kum tepeler: kumtaşı katmanları, dik yerler kızıl kaya, karsız
    if (rk > .9) c.setRGB(.56 + n + band + gr * .06, .39 + n + band * .8, .27 + n); else if (rk > .62) c.setRGB(.68 + n + band, .51 + n + band, .35 + n + gr * .04); else if (h > 140) c.setRGB(.78 + band, .63 + band, .44); else c.setRGB(.76 + gr * .06 + n + band * .5, .62 + gr * .05 + n + band * .4, .43 + gr * .04); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true })); m.receiveShadow = true; m.castShadow = false; K.g.add(m); K.terr = m;
  // 🌲 çam ağaçları
  const pts = []; for (let k = 0; k < 9000 && pts.length < 0; k++) {   // 🏜️ çölde çam yok (kuru çalılar çöl kısmında)
    const x = RR(X0, X1), z = RR(Z0, Z1), h = mh(x, z); if (h < 4 || h > 150 || inTunnel(x, z)) continue; const sl = Math.hypot(mh(x + 3, z) - mh(x - 3, z), mh(x, z + 3) - mh(x, z - 3)); if (sl > 6.5) continue; if (K.mroad && false) continue; if (Math.hypot(x - SUM.x, z - SUM.z) < 75 * MS) continue; pts.push([x, h, z, RR(.8, 1.6)]); }
  const cone = new T.InstancedMesh(new T.ConeGeometry(2.2, 7, 7), M(0x2e6b34, { flatShading: true }), pts.length), trunk = new T.InstancedMesh(new T.CylinderGeometry(.3, .4, 2, 5), M(0x5d4037), pts.length);
  pts.forEach(([x, y, z, s], i) => { dmy.position.set(x, y + 4.4 * s, z); dmy.scale.setScalar(s); dmy.rotation.set(0, 0, 0); dmy.updateMatrix(); cone.setMatrixAt(i, dmy.matrix); dmy.position.y = y + .9 * s; dmy.updateMatrix(); trunk.setMatrixAt(i, dmy.matrix); });
  K.g.add(cone, trunk);
  const rocks = []; for (let k = 0; k < 6000 && rocks.length < 700; k++) { const x = RR(X0, X1), z = RR(Z0, Z1), h = mh(x, z); if (h < 6 || inTunnel(x, z)) continue; const sl = Math.hypot(mh(x + 3, z) - mh(x - 3, z), mh(x, z + 3) - mh(x, z - 3)) / 6; if (sl < .45 && rr() > .08) continue; if (K.mP && rgNear(x, z)[0] < 9) continue; rocks.push([x, h, z, RR(1, 5.5)]); }
  const rk = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), M(0x9c7a58, { flatShading: true, roughness: 1 }), rocks.length); rocks.forEach(([x, y, z, s], i) => { dmy.position.set(x, y - s * .3, z); dmy.rotation.set(rr() * 3, rr() * 3, rr() * 3); dmy.scale.set(s, s * RR(.5, .9), s * RR(.7, 1.2)); dmy.updateMatrix(); rk.setMatrixAt(i, dmy.matrix); }); K.g.add(rk); IC(rk);
  const bush = []; for (let k = 0; k < 4000 && bush.length < 900; k++) { const x = RR(X0, X1), z = RR(Z0, Z1), h = mh(x, z); if (h < 1 || h > 120 || inTunnel(x, z)) continue; if (K.mP && rgNear(x, z)[0] < 6) continue; bush.push([x, h, z, RR(.6, 1.6)]); }
  const bm = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), M(0x8a7a52, { flatShading: true }), bush.length); bush.forEach(([x, y, z, s], i) => { dmy.position.set(x, y + s * .3, z); dmy.rotation.set(0, rr() * 3, 0); dmy.scale.set(s * 1.3, s * .7, s); dmy.updateMatrix(); bm.setMatrixAt(i, dmy.matrix); bm.setColorAt(i, new T.Color().setHSL(.1 + rr() * .05, .35, .32 + rr() * .1)); }); K.g.add(bm); IC(bm);
  // 🏞️ dağ gölü (vadide)
  const lake = new T.Mesh(new T.CircleGeometry(38, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { t: K.U.t }, transparent: true, vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
    fragmentShader: 'uniform float t; varying vec3 w; void main(){ float r = sin(w.x * .35 + t * 1.3) * sin(w.z * .3 - t) * .5 + .5; vec3 c = mix(vec3(.08,.3,.42), vec3(.45,.75,.85), r * .5); gl_FragColor = vec4(c, .9); }' }));
  const LX = LAKE.x, LZ = LAKE.z; lake.scale.setScalar(MS); lake.position.set(LX, (LAKE.y != null ? LAKE.y * HS : mh(LX, LZ)) - 1.2, LZ); K.g.add(lake); K.lake = { x: LX, z: LZ, y: lake.position.y };
}
function highways() {
  const conc = M(0xb0aca4, { roughness: .9 }), concD = M(0xa09c94, { roughness: .9, side: T.DoubleSide }), rmat = new T.MeshStandardMaterial({ map: roadTex, roughness: .85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), wallM = M(0xc8c4bb, { roughness: .9 });
  const mk = (raw, w, deckOn, pillarStep, name) => {
    const P = ease(dense(raw, 4)), r = addRoad(P, w, deckOn); r.name = name;
    const top = ribbon(P, w, rmat, .02), under = ribbon(P, w + .6, concD, -.6); K.g.add(top, under);
    const low = P.map(p => ({ x: p.x, z: p.z, y: p.y - .6 })); for (const s of [1, -1]) { K.g.add(wallStrip(low, s * (w / 2 + .3), 1.6, wallM)); K.g.add(wallStrip(P, s * (w / 2 + .05), 1, wallM)); }
    r.bb = [Math.min(...P.map(p => p.x)) - 10, Math.max(...P.map(p => p.x)) + 10, Math.min(...P.map(p => p.z)) - 10, Math.max(...P.map(p => p.z)) + 10];
    let acc = 0; for (let i = 1; i < P.length; i++) { acc += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); const p = P[i]; if (acc >= pillarStep && p.y > 3.5) { acc = 0; const pl = new T.Mesh(new T.CylinderGeometry(.9, 1.1, p.y - .6, 10), conc); pl.position.set(p.x, (p.y - .6) / 2, p.z); pl.castShadow = true; K.g.add(pl); K.pil.push({ m: pl, o: obsCyl(p.x, p.z, 1.05, p.y - .6), x: p.x, z: p.z, dx: P[i].x - P[i - 1].x, dz: P[i].z - P[i - 1].z, y: p.y });
      const cap = new T.Mesh(new T.BoxGeometry(w + 1, .7, 1.6), conc); cap.position.set(p.x, p.y - .95, p.z); cap.rotation.y = Math.atan2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); K.g.add(cap);
      if (i % 3 === 0) { const lamp = new T.Group(); const pole = new T.Mesh(new T.CylinderGeometry(.08, .1, 5, 6), M(0x546e7a, { metalness: .6 })); pole.position.y = 2.5; const hd = new T.Mesh(new T.BoxGeometry(1.2, .15, .4), GLOW(0xfff4d0)); hd.position.set(0, 5, 0); lamp.add(pole, hd); lamp.position.set(p.x, p.y, p.z); K.g.add(lamp); } } }
    return r;
  };
  // A: şehrin kuzey kenarında 10 m'de, batıda yere inip tünele girer · B: üstünden 18 m'de geçen ikinci kat, şehrin içinde bir caddenin üstünden uzanır
  K.hwA = mk([{ x: 340, z: -300, y: 0 }, { x: 255, z: -300, y: 10 }, { x: -300, z: -300, y: 10 }, { x: -385, z: -300, y: 0 }, { x: TUN.x0 + 1, z: -300, y: 0 }], 12, true, 22, 'A');
  K.hwB = mk([{ x: -210, z: -520, y: 0 }, { x: -210, z: -430, y: 18 }, { x: -210, z: -300, y: 18 }, { x: -210, z: 210, y: 18 }, { x: -210, z: 298, y: 0 }], 10, true, 25, 'B');
  K.hwT = mk([{ x: TUN.x0, z: -300, y: 0 }, { x: TUN.x1, z: -300, y: 0 }, { x: TUN.x1 - 420, z: -300, y: 0 }], 12, false, 1e9, 'T');
  const sgn = label('🛣️ SFT OTOYOLU · ' + adT('Tünel') + ' →', '#0b6b2e', '#ffffff', 9, 1.6); sgn.position.set(-150, 16.2, -300); sgn.rotation.y = Math.PI / 2; K.g.add(sgn);
  const s2 = label('⬆ ' + adT('Dağ Köyü') + ' · ⬇ ' + adT('Plaj'), '#0b6b2e', '#ffffff', 8, 1.5); s2.position.set(-210, 24, -280); K.g.add(s2);
  for (const z of [-292, -308]) { const gp = new T.Mesh(new T.BoxGeometry(.3, 5, .3), M(0x37474f)); gp.position.set(-150, 13.5, z); K.g.add(gp); }
  // 🚗 otoyol trafiği
  const lanes = [[K.hwA, 3, 1], [K.hwA, -3, -1], [K.hwA, 3, 1], [K.hwA, -3, -1], [K.hwA, 3, 1], [K.hwB, 2.3, 1], [K.hwB, -2.3, -1], [K.hwB, 2.3, 1], [K.hwT, 3, 1], [K.hwT, -3, -1]];
  lanes.forEach(([r, off, dir], i) => { const c = makeCar(viv()); c.scale.setScalar(1); K.g.add(c); K.cars.push({ g: c, r, off, dir, s: rr() * r.len, sp: RR(14, 20) }); });
}
function tunnel() {
  const L = TUN.x0 - TUN.x1, cx = (TUN.x0 + TUN.x1) / 2, R2 = TUN.hw + .6, g = new T.Group(); g.position.set(cx, 0, TUN.z); K.g.add(g);
  const tube = new T.Mesh(new T.CylinderGeometry(R2, R2, L, 20, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), M(0x8f8a82, { side: T.DoubleSide, roughness: .9 })); tube.position.y = 0; tube.scale.set(1, 1.08, 1); g.add(tube);
  const tile = M(0xe8e4da, { roughness: .6 }); for (const s of [-1, 1]) box(L, 2.2, .2, tile, 0, 1.1, s * (TUN.hw + .2), g);
  const lights = new T.InstancedMesh(new T.BoxGeometry(2.2, .12, .4), GLOW(0xffe9b0), Math.floor(L / 12) * 2); let k = 0;
  for (let x = -L / 2 + 6; x < L / 2 - 6 && k < lights.count - 1; x += 12) for (const s of [-1, 1]) { dmy.position.set(x, R2 * .95, s * 2.6); dmy.scale.setScalar(1); dmy.rotation.set(0, 0, 0); dmy.updateMatrix(); lights.setMatrixAt(k++, dmy.matrix); } lights.count = k; g.add(lights);
  const strip = new T.InstancedMesh(new T.BoxGeometry(1.5, .25, .05), GLOW(0x00e5ff), Math.floor(L / 9) * 2); k = 0; for (let x = -L / 2; x < L / 2 && k < strip.count - 1; x += 9) for (const s of [-1, 1]) { dmy.position.set(x, 1.6, s * (TUN.hw + .08)); dmy.updateMatrix(); strip.setMatrixAt(k++, dmy.matrix); } strip.count = k; g.add(strip);
  for (const ex of [TUN.x0, TUN.x1]) { const pg = new T.Group(); pg.position.set(ex, 0, TUN.z); K.g.add(pg); const sd = ex === TUN.x0 ? 1 : -1;
    const arch = new T.Mesh(new T.TorusGeometry(R2 + .6, .9, 8, 24, Math.PI).rotateY(Math.PI / 2), M(0x9e9a92)); arch.position.x = sd * .3; pg.add(arch);
    const face = new T.Mesh(new T.BoxGeometry(3, 6, 22), M(0x8a857c, { flatShading: true })); face.position.set(-sd * 1.2, R2 + 3.4, 0); pg.add(face);
    const lb = label(ex === TUN.x0 ? '🚇 SFT TÜNELİ' : '🚇 SFT TÜNELİ · ' + adT('Şehir') + ' →', '#263238', '#ffeb3b', 9, 1.4); lb.position.set(sd * 1.1, R2 + 2.4, 0); lb.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; pg.add(lb); }
  for (const s of [-1, 1]) obsBox((TUN.x0 + TUN.x1) / 2, TUN.z + s * (TUN.hw + .3), L / 2, .3, 6.5);
}
function mountainPts() {   // yol çizgisi araziden önce: arazi yolun altında düzleşsin
  const C = SUM, st = { x: 40 * MS, z: -500 * MS }, r0 = Math.hypot(st.x - C.x, st.z - C.z), a0 = Math.atan2(st.z - C.z, st.x - C.x), pts = [];
  pts.push({ x: 40, z: -455, y: .05 });
  for (let t = 0; t <= 1.0001; t += .004) { const r = r0 * (1 - t) + 48 * MS * t, a = a0 - t * Math.PI * 2 * 1.75, x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r; pts.push({ x, z, y: 0 }); }
  const P = dense(pts, 3.5); for (const p of P) p.y = mhRaw(p.x, p.z); for (let k = 0; k < 6; k++) for (let i = 1; i < P.length - 1; i++) P[i].y = (P[i - 1].y + P[i].y * 2 + P[i + 1].y) / 4;
  for (const p of P) { p.y = Math.max(.05, p.y); const key = Math.floor(p.x / 8) + ',' + Math.floor(p.z / 8); if (!RG.has(key)) RG.set(key, []); RG.get(key).push(p); } RGon = true; K.mP = P;
}
function mountainRoad() {   // 🏔️ zirvedeki köye kıvrıla kıvrıla çıkan dağ yolu
  const C = SUM;
  const P = K.mP, rmat = new T.MeshStandardMaterial({ map: roadTex, roughness: .85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const m = ribbon(P, 7, rmat, .22); K.g.add(m); const sh = ribbon(P, 8.4, M(0x8d8270, { roughness: 1 }), .12); K.g.add(sh); K.mroad = addRoad(P, 7, false);
  const g1 = makeCar(0xff5252, 'suv'), g2 = makeCar(0x2979ff, 'hatch'); K.g.add(g1, g2); K.cars.push({ g: g1, r: K.mroad, off: 1.6, dir: 1, s: 30, sp: 9, ground: true }, { g: g2, r: K.mroad, off: -1.6, dir: -1, s: K.mroad.len * .6, sp: 8, ground: true });
  const s = label('🏔️ ' + adT('Dağ Köyü') + ' ↑', '#2e7d32', '#ffffff', 6, 1.3); s.position.set(40, 3.2, -452); K.g.add(s); const ps = new T.Mesh(new T.BoxGeometry(.2, 2.6, .2), M(0x555555)); ps.position.set(40, 1.3, -452.2); K.g.add(ps);
}
function villages() {   // 🏡 dağ üstü evler
  const V = G.HOUSE_VARIANTS || [], spots = [];
  for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + .2, r = (22 + (k % 3) * 9) * MS; spots.push([SUM.x + Math.cos(a) * r, SUM.z + Math.sin(a) * r, a + Math.PI]); }
  if (K.mroad) for (let s = 80; s < K.mroad.len - 60; s += 95) { const p = roadAt(K.mroad, s, V1.clone()); const a = Math.atan2(p.z - SUM.z, p.x - SUM.x); spots.push([p.x + Math.cos(a) * 12, p.z + Math.sin(a) * 12, a + Math.PI]); }
  for (const [px, pz, k] of [[-640, -60, 0], [-560, -420, 0], [-280, -640, 0], [440, -600, 0], [-760, 230, 0]]) for (let j = 0; j < 2; j++) { const a = rr() * 6.28; spots.push([px * MS + Math.cos(a) * 70, pz * MS + Math.sin(a) * 70, a]); }
  spots.forEach(([x, z, ry], i) => { const y = Math.min(mh(x, z), mh(x + 3, z), mh(x - 3, z), mh(x, z + 3), mh(x, z - 3)); if (y < 3 && i >= 11) return; const v = i % Math.max(1, V.length); let h;
    try { h = G.staticPH('kh' + v, () => G.buildHouse(V[v])); } catch (e) { h = new T.Mesh(new T.BoxGeometry(6, 5, 6), M(0xe0d6c4)); }
    h.position.set(x, y - .3, z); h.rotation.y = ry; h.scale.setScalar(1.15); K.g.add(h); const base = new T.Mesh(new T.CylinderGeometry(5.2, 6, 3, 8), M(0x7a6e62, { flatShading: true })); base.position.set(x, y - 1.6, z); K.g.add(base); obsBox(x, z, 3.4, 3.4, y + 5); });
  const sg = label('🏡 ' + adT('DAĞ KÖYÜ') + ' · SFT', '#4e342e', '#fff3e0', 7, 1.4); sg.position.set(SUM.x, SUM.top + 4, SUM.z + 40); K.g.add(sg);
  for (let k = 0; k < 6; k++) stick(viv(), SUM.x + Math.cos(k) * 14, SUM.top, SUM.z + Math.sin(k) * 14, rr() * 6, null, k % 2 ? 'walk' : 'talk');
}

/* ---------- 🏜️ çöl: kum zemin, kuru çalılar, palmiyeler, çevre otobanı (köprü + kavşaklar), benzinlikler, hafif trafik ---------- */
const DS = { cars: [], R: 600, roads: [] };
function mergeGeo(list) {   // birkaç geometriyi tek parça yapar (çalı dalları, palmiye yaprakları)
  const pos = [], nor = []; for (const [geo, m] of list) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); g.computeVertexNormals(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return out;
}
const MX = (x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
function palmGeos() {
  const trunk = new T.CylinderGeometry(.2, .34, 1, 7, 6, false).translate(0, .5, 0);   // boyu ölçekle verilir
  { const p = trunk.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 2.2) * .06 + y * y * .12); } trunk.computeVertexNormals(); }   // hafif kavisli gövde
  const leaves = [], leaf = new T.BoxGeometry(.55, .05, 4.4, 1, 1, 6).translate(0, 0, 2.2);
  { const p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) - z * z * .055); p.setX(i, p.getX(i) * (1 - z / 5.2)); } }   // aşağı sarkan, ucu incelen yaprak
  for (let k = 0; k < 9; k++) leaves.push([leaf, MX(0, 0, 0, -.25 + (k % 2) * .18, k / 9 * Math.PI * 2, 0)]);
  for (let k = 0; k < 4; k++) leaves.push([new T.SphereGeometry(.2, 6, 4), MX(Math.cos(k * 1.6) * .3, -.25, Math.sin(k * 1.6) * .3, 0, 0, 0)]);   // hindistancevizi
  return { trunk, crown: mergeGeo(leaves) };
}
function bushGeo() {   // 🌾 kuru çalı: dallanan ince çubuklar
  const L = [], br = new T.CylinderGeometry(.025, .05, 1, 4).translate(0, .5, 0);
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + (k % 3) * .3, t = .5 + (k % 4) * .17; L.push([br, MX(0, 0, 0, t, a, 0, 1, .7 + (k % 3) * .25, 1)]);
    L.push([br, MX(Math.sin(a) * Math.sin(t) * .5, Math.cos(t) * .5, Math.cos(a) * Math.sin(t) * .5, t + .6, a + .5, 0, .7, .45, .7)]); }
  return mergeGeo(L);
}
function truckMesh(col, kind) {   // 🚛 tır / 🚌 otobüs / 🛢️ tanker (önü +z)
  const g = new T.Group(), paint = M(col, { metalness: .4, roughness: .45 }), dark = M(0x222428), glass = M(0x8fb3c9, { metalness: .5, roughness: .1 }), wh = new T.CylinderGeometry(.55, .55, .4, 12).rotateZ(Math.PI / 2);
  if (kind === 'bus') { box(2.5, 2.9, 11.5, paint, 0, 1.95, 0, g); box(2.52, .9, 10.6, glass, 0, 2.55, -.2, g); box(2.3, 1.2, .1, glass, 0, 2.3, 5.76, g); box(2.55, .25, 11.6, M(0xffffff), 0, 1.15, 0, g); for (const z of [-3.8, 3.6]) for (const s of [-1, 1]) { const w = new T.Mesh(wh, dark); w.position.set(s * 1.15, .55, z); g.add(w); } }
  else { box(2.4, 2.6, 2.4, paint, 0, 1.9, 5.2, g); box(2.3, 1, .08, glass, 0, 2.5, 6.42, g); box(2.42, .4, 2.42, dark, 0, .75, 5.2, g);
    if (kind === 'tank') { const t = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 8.2, 16).rotateX(Math.PI / 2), M(0xd8dde2, { metalness: .8, roughness: .25 })); t.position.set(0, 2.05, -.6); t.castShadow = true; g.add(t); box(.4, .6, .8, M(0xff7043), 0, 3.3, 3, g); }
    else { box(2.5, 3, 8.6, M(pick([0xf5f5f5, 0xeceff1, 0xffcc80, 0x90caf9])), 0, 2.25, -.7, g); box(2.52, .5, 8.62, paint, 0, 3.55, -.7, g); }
    for (const z of [5.4, -2.2, -3.6]) for (const s of [-1, 1]) { const w = new T.Mesh(wh, dark); w.position.set(s * 1.1, .55, z); g.add(w); } }
  for (const s of [-1, 1]) { const hl = new T.Mesh(new T.BoxGeometry(.4, .25, .05), GLOW(0xfff6d8)); hl.position.set(s * .85, 1.1, kind === 'bus' ? 5.78 : 6.44); g.add(hl); }
  return g;
}
function desert() {
  const conc = M(0xb7b1a6, { roughness: .9 }), concD = M(0xa8a296, { roughness: .9, side: T.DoubleSide }), wallM = M(0xd2ccc0, { roughness: .9 });
  const rmat = DS.rmat = new T.MeshStandardMaterial({ map: roadTex, roughness: .85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const lineM = new T.MeshStandardMaterial({ color: 0xf0efe6, roughness: .55, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  const shM = new T.MeshStandardMaterial({ color: 0x9a8a6e, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const railM = M(0xc9ced3, { metalness: .75, roughness: .3 });
  DS.mat = { conc, concD, wallM, rmat, lineM, shM, railM };
  // 🟫 kum zemin: şehrin çevresindeki büyük arazi çöl (oyun.html cyGreen) · 🛣️ yol yapıcı: banket, kenar çizgisi, reflektörlü dikme, köprülü kısımlarda ayak + korkuluk
  const POST = DS.posts = [], runs = (P, ok, fn) => { let seg = []; for (const p of P) { if (ok(p)) seg.push(p); else { if (seg.length > 2) fn(seg); seg = []; } } if (seg.length > 2) fn(seg); };
  const mk = (P, w, name, opt = {}) => {
    const r = addRoad(P, w, P.some(p => p.y > .5)); r.name = name; DS.roads.push(r);
    if (opt.brk && r.deck) brkRoad(r, P, w, { rmat, concD, wallM, railM }, K.g, true);
    else { K.g.add(ribbon(P, w, rmat, .03)); if (r.deck) K.g.add(ribbon(P, w + .6, concD, -.6));
      for (const s of [1, -1]) runs(P, p => p.y > .8, seg => { K.g.add(wallStrip(seg, s * (w / 2 + .05), 1, wallM)); K.g.add(wallStrip(seg.map(p => ({ x: p.x, y: p.y + .95, z: p.z })), s * (w / 2 + .12), .14, railM)); }); }
    if (!opt.noEdge) runs(P, p => p.y < .5, seg => { K.g.add(ribbon(seg, w + 3.6, shM, .012)); for (const s of [1, -1]) K.g.add(ribbon(offP(seg, s * (w / 2 - .4)), .17, lineM, .037)); });
    if (opt.median) K.g.add(wallStrip(P, 0, .85, wallM));
    if (!opt.noPost) { let acc = 0; for (let i = 1; i < P.length; i++) { acc += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (acc < 34 || P[i].y > .4) continue; acc = 0; const dx = P[i].x - P[i - 1].x, dz = P[i].z - P[i - 1].z, L = Math.hypot(dx, dz) || 1; for (const s of [1, -1]) POST.push([P[i].x + dz / L * s * (w / 2 + 2.1), P[i].z - dx / L * s * (w / 2 + 2.1)]); } }
    r.bb = [Math.min(...P.map(p => p.x)) - 10, Math.max(...P.map(p => p.x)) + 10, Math.min(...P.map(p => p.z)) - 10, Math.max(...P.map(p => p.z)) + 10];
    let acc = 0; for (let i = 1; i < P.length; i++) { acc += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); const p = P[i]; if (acc >= (opt.ps || 26) && p.y > 3.5) { acc = 0; const pl = new T.Mesh(new T.CylinderGeometry(1, 1.25, p.y - .6, 10), conc); pl.position.set(p.x, (p.y - .6) / 2, p.z); pl.castShadow = true; K.g.add(pl); K.pil.push({ m: pl, o: obsCyl(p.x, p.z, 1.2, p.y - .6), x: p.x, z: p.z, dx: P[i].x - P[i - 1].x, dz: P[i].z - P[i - 1].z, y: p.y });
      const cap = new T.Mesh(new T.BoxGeometry(w + 1, .8, 1.8), conc); cap.position.set(p.x, p.y - 1, p.z); cap.rotation.y = Math.atan2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); K.g.add(cap); } }
    return r;
  };
  const R = DS.R, bump = (t, a0, a1, rp) => sst(a0 - rp, a0, t) * (1 - sst(a1, a1 + rp, t)), ringY = deg => 9 * Math.max(bump(deg, 18, 155, 10), bump(deg, 198, 222, 10), bump(deg, 243, 282, 10));
  const ringP = []; for (let d = 0; d <= 360; d += 1.5) { const a = d * Math.PI / 180; ringP.push({ x: Math.cos(a) * R, z: Math.sin(a) * R, y: ringY(d % 360) }); } ringP[ringP.length - 1] = { ...ringP[0] };
  const ring = DS.ring = mk(ringP, 17, 'Ç', { median: true, ps: 24, noPost: true });
  const at = deg => { const a = deg * Math.PI / 180; return { x: Math.cos(a) * R, z: Math.sin(a) * R, y: ringY(((deg % 360) + 360) % 360) }; };
  const curve = (a, c, b, n = 26) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; out.push({ x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, z: v * v * a.z + 2 * v * u * c.z + u * u * b.z, y: a.y + (b.y - a.y) * (u * u * (3 - 2 * u)) }); } return dense(out, 4); };
  const round = (pts, rc = 60) => { const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const A0 = pts[i - 1], B = pts[i], C = pts[i + 1], la = Math.hypot(A0.x - B.x, A0.z - B.z), lc = Math.hypot(C.x - B.x, C.z - B.z), r1 = Math.min(rc, la * .45, lc * .45);
      const s = { x: B.x + (A0.x - B.x) / la * r1, z: B.z + (A0.z - B.z) / la * r1, y: B.y }, e = { x: B.x + (C.x - B.x) / lc * r1, z: B.z + (C.z - B.z) / lc * r1, y: B.y }; out.push(s); for (let k = 1; k < 8; k++) { const u = k / 8, v = 1 - u; out.push({ x: v * v * s.x + 2 * v * u * B.x + u * u * e.x, z: v * v * s.z + 2 * v * u * B.z + u * u * e.z, y: B.y }); } out.push(e); } out.push(pts[pts.length - 1]); return dense(out, 4); };
  const ground0 = P => { P.forEach(p => p.y = 0); return P; };
  // 🔀 kavşaklar: doğuda A otoyolundan çevre yoluna bağlantı (T kavşak + iki kol), kuzeyde ve batıda alttan geçen yola rampalar (elmas kavşak)
  const E0 = at(330), con = mk(dense([{ x: 342, z: -300, y: 0 }, { x: E0.x - 9, z: -300, y: 0 }], 4), 11, 'D');
  mk(curve({ x: 440, z: -294, y: 0 }, { x: 492, z: -294, y: 0 }, at(322)), 7, 'D1', { noPost: true }); mk(curve({ x: 440, z: -306, y: 0 }, { x: 492, z: -306, y: 0 }, at(338)), 7, 'D2', { noPost: true });
  const nB = mk(dense([{ x: -210, z: -522, y: 0 }, { x: -210, z: -700, y: 0 }, { x: -170, z: -780, y: 0 }], 4), 10, 'B+');
  mk(curve({ x: -216, z: -528, y: 0 }, { x: -216, z: -585, y: 0 }, at(255)), 7, 'BN1', { noPost: true }); mk(curve({ x: -204, z: -650, y: 0 }, { x: -204, z: -585, y: 0 }, at(244)), 7, 'BN2', { noPost: true });
  mk(curve({ x: -440, z: -306, y: 0 }, { x: -495, z: -306, y: 0 }, at(204)), 7, 'AW1', { noPost: true }); mk(curve({ x: -600, z: -294, y: 0 }, { x: -545, z: -294, y: 0 }, at(216)), 7, 'AW2', { noPost: true });
  // 🛣️ doğu otobanı: çevre yolundan sahil yoluna (boğazın kıyısı)
  const eP = dense([at(347), { x: 690, z: -150, y: 0 }, { x: 797, z: -150, y: 0 }], 4); eP[0].y = 0; const eR = DS.east = mk(eP, 14, 'E', { median: true });
  // 🌊 sahil yolu: çevre yolundan kuzeydoğuya, boğaz boyunca güneye, sonra denizin arkasından batıya (köprüler ve tünel buna bağlanır)
  const a310 = at(310), sR = DS.S = mk(ground0(round([{ x: a310.x * 1.016, z: a310.z * 1.016, y: 0 }, { x: 520, z: -560, y: 0 }, { x: 800, z: -560, y: 0 }, { x: 800, z: 1250, y: 0 }, { x: -850, z: 1250, y: 0 }], 70)), 10, 'S');
  // 🏙️ şehre bağlanan yollar: kuzey (A otoyolunun ve çevre yolunun altından geçer), batı (çevre yoluna T kavşak), doğu (çevre yolunun altından sahile)
  const nC = mk(dense([{ x: 70, z: -284, y: 0 }, { x: 70, z: -655, y: 0 }], 4), 9, 'NC'), wC = mk(dense([{ x: -284, z: 0, y: 0 }, { x: -607, z: 0, y: 0 }], 4), 9, 'WC'), eC = mk(dense([{ x: 284, z: 230, y: 0 }, { x: 796, z: 230, y: 0 }], 4), 9, 'EC');
  const tA = DS.TA = mk(dense([{ x: R * 1.012, z: 0, y: 0 }, { x: 742, z: 0, y: 0 }], 4), 12, 'TA', { median: true });   // 🌊 denizaltı tüneline giden yol
  // 🌉 üst geçit: x=720'deki çöl yolu otobanın, tünel yolunun ve doğu bağlantısının üstünden geçer (dev iken yıkılabilir)
  const vP = ease(dense([{ x: 720, z: -555, y: 0 }, { x: 720, z: -262, y: 0 }, { x: 720, z: -198, y: 9 }, { x: 720, z: 266, y: 9 }, { x: 720, z: 330, y: 0 }, { x: 720, z: 430, y: 0 }], 4)); const vR = mk(vP, 9, 'V', { brk: true, ps: 24 });
  // 🪧 tabelalar
  const sign = (x, z, ry, txt, y = 6, hw = 7) => { const s = label(txt, '#0b6b2e', '#ffffff', 10, 1.7); s.position.set(x, y, z); s.rotation.y = ry; K.g.add(s); const gm = M(0x37474f); for (const o of [-hw, hw]) { const gp = new T.Mesh(new T.BoxGeometry(.3, y + .9, .3), gm); gp.position.set(x + Math.cos(ry) * o, (y + .9) / 2, z - Math.sin(ry) * o); K.g.add(gp); obsCyl(gp.position.x, gp.position.z, .25, y + .9); } const bar = new T.Mesh(new T.BoxGeometry(hw * 2, .22, .22), gm); bar.position.set(x, y + .95, z); bar.rotation.y = ry; K.g.add(bar); };   // köprü tabela: ayaklar yolun dışında
  sign(400, -300, Math.PI / 2, '⬆ ' + adT('Çevre Yolu') + ' · ⬅ ' + adT('Şehir') + ' · ➡ ' + adT('Sahil')); sign(-210, -610, 0, '⬆ ' + adT('Dağlar') + ' · ↗ ' + adT('Çevre Yolu'), 6, 6.6); sign(-470, -300, -Math.PI / 2, '⬆ ' + adT('Tünel') + ' · ↗ ' + adT('Çevre Yolu'), 6, 9);
  sign(660, -150, Math.PI / 2, '➡ ' + adT('Sahil Yolu') + ' · 🌉 ' + adT('Köprüler') + ' · ' + adT('İkinci Şehir'), 6, 8.6); sign(650, 0, Math.PI / 2, '🌊 ' + adT('Denizaltı Tüneli') + ' → ' + adT('İkinci Şehir'), 6, 7.8); sign(800, -380, Math.PI, '⬆ 🌉 ' + adT('Kızıl Köprü') + ' · ⬇ ' + adT('Beyaz Köprü'), 6, 6.8);
  sign(330, 230, Math.PI / 2, '➡ ' + adT('Sahil') + ' · ⛽', 6, 6.2); sign(70, -340, 0, '⬆ ' + adT('Kuzey Köyü'), 6, 6.2); sign(-330, 0, -Math.PI / 2, '⬅ ' + adT('Çevre Yolu') + ' · ' + adT('Dağlar'), 6, 6.2);
  // ⛽ benzinlikler: çevre yolunda üç tane, sahil yolunda, kuzey köyünde, güney sahilinde ve tünelin ötesinde
  const ST = DS.st = []; DS.stG = [];
  const fuelAt = (cx, cz, ry) => { const g = new T.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; K.g.add(g);
    const W = (lx, lz) => [cx + Math.cos(ry) * lx + Math.sin(ry) * lz, cz - Math.sin(ry) * lx + Math.cos(ry) * lz];
    box(44, .14, 30, M(0x45484d, { roughness: .9 }), 0, .07, 0, g);
    const red = M(0xd32f2f), wht = M(0xf5f5f5); box(24, .9, 13, wht, 0, 5.6, -2, g); box(24.2, .5, 13.2, red, 0, 5.05, -2, g); const lit = new T.Mesh(new T.PlaneGeometry(22, 11).rotateX(Math.PI / 2), GLOW(0xfffbe8)); lit.position.set(0, 4.78, -2); g.add(lit);
    for (const [px, pz] of [[-10, -7], [10, -7], [-10, 3], [10, 3]]) { box(.5, 5, .5, wht, px, 2.5, pz, g); const w = W(px, pz); obsCyl(w[0], w[1], .4, 5); }
    for (const px of [-6, 0, 6]) { box(1.1, 1.7, .8, M(0xeceff1), px, .85, -2, g); box(.8, .5, .06, GLOW(0x80deea), px, 1.3, -1.58, g); box(1.2, .3, .9, red, px, 1.85, -2, g); const w = W(px, -2); obsBox(w[0], w[1], .6, .6, 1.8); }
    const lb = label('⛽ SFT PETROL', '#d32f2f', '#ffffff', 10, 1.3); lb.position.set(0, 5.5, 4.62); g.add(lb); const lb2 = lb.clone(); lb2.position.z = -8.62; lb2.rotation.y = Math.PI; g.add(lb2);
    box(16, 4.6, 8, M(0xfafafa), 0, 2.3, 10, g); box(14, 2.2, .1, GLOW(0xfff3c4), 0, 2.1, 5.96, g); box(16.4, .5, 8.4, red, 0, 4.85, 10, g); const ml = label('🛒 SFT ' + adT('Market') + ' · 7/24', '#ffffff', '#c62828', 8, 1.1); ml.position.set(0, 4.85, 5.75); g.add(ml); { const w = W(0, 10); obsBox(w[0], w[1], 8.2, 8.2, 4.6, 0, true); }
    box(.5, 9, .5, M(0x546e7a), -18, 4.5, -12, g); const pr = label('⛽ 52,40  🛢️ 54,10', '#1a237e', '#ffeb3b', 3.4, 2.2); pr.position.set(-18, 8.6, -11.7); g.add(pr);
    box(1.6, 1.2, 1.6, M(0x90a4ae, { metalness: .5 }), 17, .6, 11, g); box(3, 2.6, .1, M(0x1565c0), 19, 1.3, -8, g);   // hava-su direği, araç yıkama tabelası
    for (let k = 0; k < 2; k++) { const c = makeCar(viv(), pick(['sedan', 'hatch', 'suv']), true); c.position.set(-6 + k * 12, 0, -2.1); g.add(c); K.parked.push({ g: c, o: null }); }
    { const w = W(9, 6); stick(viv(), w[0], 0, w[1], ry, null, 'stand').r.noTalk = true; }
    const c0 = W(0, -2); ST.push(c0); DS.stG.push({ g }); return c0;
  };
  const fuel = deg => { const a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a); return fuelAt(ux * (R + 34), uz * (R + 34), Math.atan2(ux, uz)); };
  for (const d of [4, 186, 300]) { fuel(d); const a = at(d); mk(dense([{ x: a.x * 1.012, z: a.z * 1.012, y: 0 }, { x: a.x * (R + 22) / R, z: a.z * (R + 22) / R, y: 0 }], 3), 8, 'F' + d, { noEdge: true, noPost: true }); }
  const fuelRd = (cx, cz, ry, len) => { fuelAt(cx, cz, ry); const fx = -Math.sin(ry), fz = -Math.cos(ry); mk(dense([{ x: cx + fx * 14, z: cz + fz * 14, y: 0 }, { x: cx + fx * len, z: cz + fz * len, y: 0 }], 3), 8, 'Fx', { noEdge: true, noPost: true }); };
  fuelRd(800 - 32, -330, -Math.PI / 2, 27); fuelRd(70 + 31, -620, Math.PI / 2, 27); fuelRd(-120, 1250 + 31, 0, 27); fuelRd(560, 1250 - 31, Math.PI, 27);
  const TE = TUN.x1 - 420; fuelRd(TE + 120, -300 + 33, 0, 28);
  // 🏘️ minik evler: kuzey köyü, sahil köyü, güney sahilinde iki köy, tünelin ötesinde batı köyü, doğuda küçük bir mahalle
  const HS = DS.houses = [], RDS = ROADS, inSea = (x, z) => (z > 340 && Math.abs(x) < 690 && z < 1160) || (x > HX0 - 26);
  const onRoad = (x, z, pad) => { for (const rd of RDS) { if (!rd.bb) rd.bb = [Math.min(...rd.pts.map(p => p.x)) - 10, Math.max(...rd.pts.map(p => p.x)) + 10, Math.min(...rd.pts.map(p => p.z)) - 10, Math.max(...rd.pts.map(p => p.z)) + 10]; if (x < rd.bb[0] - pad || x > rd.bb[1] + pad || z < rd.bb[2] - pad || z > rd.bb[3] + pad) continue; for (let i = 0; i < rd.pts.length; i += 2) { const p = rd.pts[i]; if (Math.abs(p.x - x) < rd.w / 2 + pad && Math.abs(p.z - z) < rd.w / 2 + pad && Math.hypot(p.x - x, p.z - z) < rd.w / 2 + pad) return true; } } return false; };
  const nearSt = (x, z, d) => ST.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < d);
  const village = (cx, cz, rx, rz, n, face) => { let made = 0; for (let k = 0; k < n * 14 && made < n; k++) { const x = cx + RR(-rx, rx), z = cz + RR(-rz, rz); if (Math.hypot(x, z) < 480 || inSea(x, z) || lifeR(x, z) || mh(x, z) > .6 || nearSt(x, z, 34) || onRoad(x, z, 7.5)) continue; if (HS.some(h => Math.abs(h[0] - x) < 9.6 && Math.abs(h[1] - z) < 9.6)) continue;
      const w = RR(4.2, 6.6), d = RR(4.2, 6.2), h = RR(2.9, 3.9) * (rr() < .18 ? 1.8 : 1), ry = (face != null ? face : 0) + (rr() < .5 ? 0 : Math.PI) + (rr() - .5) * .1, flat = rr() < .45; HS.push([x, z, w, d, h, ry, flat, (rr() * 8) | 0]); made++; } };
  // 🏘️ köy sokakları (evler bunların kenarına dizilir)
  mk(dense([{ x: 690, z: 500, y: 0 }, { x: 797, z: 500, y: 0 }], 4), 6, 'k1', { noPost: true }); mk(dense([{ x: 690, z: 640, y: 0 }, { x: 797, z: 640, y: 0 }], 4), 6, 'k2', { noPost: true }); mk(dense([{ x: -430, z: 1253, y: 0 }, { x: -430, z: 1390, y: 0 }], 4), 6, 'k3', { noPost: true }); mk(dense([{ x: 400, z: 1253, y: 0 }, { x: 400, z: 1390, y: 0 }], 4), 6, 'k4', { noPost: true }); mk(dense([{ x: TE, z: -297, y: 0 }, { x: TE, z: -420, y: 0 }], 4), 6, 'k5', { noPost: true });
  village(70, -662, 120, 30, 24, 0); village(738, 560, 55, 175, 55, Math.PI / 2); village(745, 990, 45, 200, 45, Math.PI / 2); village(-430, 1325, 240, 72, 85, 0); village(400, 1325, 210, 72, 72, 0); village(TE + 60, -300, 160, 140, 70, 0); village(664, -400, 38, 120, 22, Math.PI / 2); village(300, -700, 40, 40, 6, 0); village(-60, 1560, 300, 90, 60, 0);
  tinyHouses(HS);
  try { workers(HS, onRoad, ST); } catch (e) { console.warn('kent işçi', e); }
  // 🌴 palmiyeler: bütün yollar boyunca, şehrin kenarında, benzinliklerde, köylerde ve vahalarda
  const PS = [], free = (x, z) => { const r = Math.hypot(x, z); if (r < 470 || mh(x, z) > 1.5 || inSea(x, z) || lifeR(x, z)) return false; if (x > 730 && (Math.abs(z) < 13 || Math.abs(Math.abs(z) - 450) < 11)) return false; /* tünel çukuru ve köprü rampaları */ if (Math.abs(z + 300) < 12 && x > 330) return false; if (nearSt(x, z, 27)) return false; if (HS.some(h => Math.abs(h[0] - x) < h[2] / 2 + 2 && Math.abs(h[1] - z) < h[3] / 2 + 2)) return false; return !onRoad(x, z, 2.2); };
  for (let d = 0; d < 360; d += 2.4) { const a = d * Math.PI / 180, y = ringY(d); if (y > 1.5) continue; for (const rr2 of [R - 13, R + 13]) { const x = Math.cos(a) * rr2, z = Math.sin(a) * rr2; if (free(x, z)) PS.push([x, z]); } }
  for (const [rd, st, o] of [[eR, 26, 11], [sR, 28, 9], [eC, 26, 8], [tA, 24, 10], [nC, 30, 8], [wC, 30, 8], [vR, 26, 8], [nB, 34, 9]]) for (let s = 20; s < rd.len - 10; s += st) { const p = roadAt(rd, s, V1.clone()); if (p.y > .5) continue; const nx = Math.cos(p.dir), nz = -Math.sin(p.dir); for (const sd of [-o, o]) { const x = p.x + nx * sd + RR(-1, 1), z = p.z + nz * sd + RR(-1, 1); if (free(x, z)) PS.push([x, z]); } }
  for (let d = 0; d < 360; d += 4.2) { const a = d * Math.PI / 180, x = Math.cos(a) * 458, z = Math.sin(a) * 458; if (z > 280 || (x > 310 && Math.abs(z) < 130) || Math.abs(z + 300) < 14 || Math.abs(x + 210) < 12 || Math.abs(x - 40) < 9 || Math.abs(x - 70) < 9 || Math.abs(z) < 9 || Math.abs(z - 230) < 9) continue; PS.push([x, z]); }   // şehrin kenarında palmiye bulvarı
  for (const [sx, sz] of ST) for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, x = sx + Math.cos(a) * 30, z = sz + Math.sin(a) * 30; if (free(x, z)) PS.push([x, z]); }
  for (const h of HS) if (rr() < .4) { const a = rr() * 6.283, x = h[0] + Math.cos(a) * (h[2] / 2 + 3.5), z = h[1] + Math.sin(a) * (h[3] / 2 + 3.5); if (free(x, z)) PS.push([x, z]); }   // avlu palmiyeleri
  for (const [ox, oz, n] of [[-640, 330, 9], [520, 120, 9], [-330, -560, 9], [330, -520, 9], [660, 980, 26], [-120, 1520, 30], [300, 1650, 24], [-700, 1600, 24], [TE - 120, -120, 20], [TE + 160, -520, 18], [-1800, 300, 22], [-1500, -1450, 14]]) for (let k = 0; k < n; k++) { const x = ox + RR(-30, 30) * (n > 10 ? 2 : 1), z = oz + RR(-30, 30) * (n > 10 ? 2 : 1); if (free(x, z)) PS.push([x, z]); }   // vahalar ve palmiye bahçeleri
  const PG = palmGeos(), pt = new T.InstancedMesh(PG.trunk, M(0x8d6e4f, { roughness: .95, flatShading: true }), PS.length), pc = new T.InstancedMesh(PG.crown, M(0x4f8a35, { roughness: .8, flatShading: true, side: T.DoubleSide }), PS.length);
  PS.forEach(([x, z], i) => { const h = RR(6.5, 11.5), ry = rr() * 6.28, y = Math.max(0, mh(x, z)); dmy.position.set(x, y, z); dmy.rotation.set(0, ry, 0); dmy.scale.set(1, h, 1); dmy.updateMatrix(); pt.setMatrixAt(i, dmy.matrix); const tip = h * .12; dmy.position.set(x + Math.cos(ry) * tip, y + h - .1, z - Math.sin(ry) * tip); dmy.scale.setScalar(RR(.85, 1.2)); dmy.updateMatrix(); pc.setMatrixAt(i, dmy.matrix); pc.setColorAt(i, new T.Color().setHSL(.24 + rr() * .07, .45, .3 + rr() * .1)); if (h > 7) obsCyl(x, z, .4, h); });
  pt.castShadow = pc.castShadow = true; K.g.add(pt, pc); IC(pt, pc); K.palms = PS.length;
  // 🌾 kuru çalılar ve kayalar: çölün her yanında, dağ eteklerinde (boğazın batı yakası; doğu yakası ikinci şehrin aynası)
  const BS = [], inCap = (x, z) => x < 0 ? Math.hypot(x, z) < HRB - 15 : Math.abs(z) < HRB - 15; for (let k = 0; k < 20000 && BS.length < 2100; k++) { const x = RR(-2150, HX0 - 30), z = RR(-2150, 2150); if (Math.hypot(x, z) < 480 || inSea(x, z) || !inCap(x, z) || lifeR(x, z)) continue; const h = mh(x, z); if (h > 130) continue; if (h < 1 && !free(x, z)) continue; BS.push([x, Math.max(0, h), z, RR(.6, 1.8)]); }
  const bm = new T.InstancedMesh(bushGeo(), M(0x7a5f3f, { roughness: 1 }), BS.length); BS.forEach(([x, y, z, s], i) => { dmy.position.set(x, y - .05, z); dmy.rotation.set(0, rr() * 6.28, 0); dmy.scale.set(s, s * RR(.6, 1.1), s); dmy.updateMatrix(); bm.setMatrixAt(i, dmy.matrix); bm.setColorAt(i, new T.Color().setHSL(.08 + rr() * .04, .3 + rr() * .2, .26 + rr() * .12)); }); K.g.add(bm); IC(bm);
  const RS = []; for (let k = 0; k < 6000 && RS.length < 420; k++) { const x = RR(-2100, HX0 - 30), z = RR(-2100, 2100); if (Math.hypot(x, z) < 480 || inSea(x, z) || !inCap(x, z) || mh(x, z) > 1 || !free(x, z)) continue; RS.push([x, z, RR(.5, 2.8)]); }
  const rk = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), M(0xa9845d, { flatShading: true, roughness: 1 }), RS.length); RS.forEach(([x, z, s], i) => { dmy.position.set(x, s * .25, z); dmy.rotation.set(rr() * 3, rr() * 3, rr() * 3); dmy.scale.set(s, s * RR(.45, .8), s * RR(.7, 1.3)); dmy.updateMatrix(); rk.setMatrixAt(i, dmy.matrix); }); K.g.add(rk); IC(rk);
  // 🚧 reflektörlü yol dikmeleri
  { const pg = new T.InstancedMesh(new T.BoxGeometry(.14, 1, .14).translate(0, .5, 0), M(0xf4f4f0), POST.length), pr = new T.InstancedMesh(new T.BoxGeometry(.16, .14, .16), GLOW(0xff8f00), POST.length);
    POST.forEach(([x, z], i) => { dmy.position.set(x, 0, z); dmy.rotation.set(0, 0, 0); dmy.scale.setScalar(1); dmy.updateMatrix(); pg.setMatrixAt(i, dmy.matrix); dmy.position.y = .86; dmy.updateMatrix(); pr.setMatrixAt(i, dmy.matrix); }); K.g.add(pg, pr); IC(pg, pr); }
  // 💡 otoban lambaları (orta refüjde) ve sahil yolu lambaları (kenarda)
  const LP = []; for (const rd of [ring, eR, tA]) for (let s = 10; s < rd.len; s += 46) { const p = roadAt(rd, s, V1.clone()); LP.push([p.x, p.y, p.z, p.dir]); }
  for (const rd of [sR, eC, nC, wC]) for (let s = 12; s < rd.len; s += 52) { const p = roadAt(rd, s, V1.clone()), nx = Math.cos(p.dir), nz = -Math.sin(p.dir); LP.push([p.x + nx * (rd.w / 2 + 1.2), p.y, p.z + nz * (rd.w / 2 + 1.2), p.dir]); }
  const pole = new T.InstancedMesh(new T.CylinderGeometry(.09, .12, 9, 6).translate(0, 4.5, 0), M(0x78909c, { metalness: .6 }), LP.length), head = new T.InstancedMesh(new T.BoxGeometry(5, .16, .45), GLOW(0xfff1c6), LP.length);
  LP.forEach(([x, y, z, d], i) => { dmy.position.set(x, y, z); dmy.rotation.set(0, d + Math.PI / 2, 0); dmy.scale.setScalar(1); dmy.updateMatrix(); pole.setMatrixAt(i, dmy.matrix); dmy.position.y = y + 9; dmy.updateMatrix(); head.setMatrixAt(i, dmy.matrix); }); K.g.add(pole, head); IC(pole, head);
  // 🚗 hafif ve çeşitli trafik: arabalar, cipler, spor arabalar, tır, tanker, otobüs
  const kinds = ['sedan', 'hatch', 'suv', 'sport', 'sedan', 'suv', 'truck', 'bus', 'tank', 'hatch', 'truck', 'sedan'];
  const addV = (r, off, dir, s, k, open) => { const big = ['truck', 'bus', 'tank'].includes(k), g = big ? truckMesh(k === 'bus' ? 0xfbc02d : viv(), k) : makeCar(viv(), k); K.g.add(g); DS.cars.push({ g, r, off, dir, s, sp: big ? RR(13, 17) : RR(17, 25), big, open }); };
  kinds.forEach((k, i) => addV(ring, (i % 2 ? -1 : 1) * (i % 4 > 1 ? 6.1 : 2.4), i % 2 ? -1 : 1, (i / kinds.length) * ring.len + rr() * 40, k, false));
  ['sedan', 'truck', 'suv'].forEach((k, i) => addV(eR, i % 2 ? -4.2 : 4.2, i % 2 ? -1 : 1, rr() * eR.len, k, true));
  ['sedan', 'suv', 'truck', 'hatch', 'bus', 'sport', 'sedan', 'tank'].forEach((k, i) => addV(sR, i % 2 ? -2.6 : 2.6, i % 2 ? -1 : 1, (i / 8) * sR.len, k, true));
  ['hatch', 'sedan', 'suv'].forEach((k, i) => addV(eC, i % 2 ? -2.3 : 2.3, i % 2 ? -1 : 1, rr() * eC.len, k, true));
  ['sedan', 'suv', 'sport'].forEach((k, i) => addV(vR, i % 2 ? -2.3 : 2.3, i % 2 ? -1 : 1, (i / 3) * vR.len, k, true));
  ['suv', 'hatch'].forEach((k, i) => addV(tA, i % 2 ? -3.4 : 3.4, i % 2 ? -1 : 1, rr() * tA.len, k, true));
  ['sedan', 'hatch'].forEach((k, i) => addV(nC, i % 2 ? -2.3 : 2.3, i % 2 ? -1 : 1, rr() * nC.len, k, true));
}
// 👷 çalışan çöp adamlar: köylerde (çapa, sulama, süpürge, çamaşır, odun, boya, tamir, kasa taşıma), benzinlikte pompacı, yolda yol işçileri, boğaz kıyısında balıkçılar · konuşmazlar, dik dururlar
function mergeC(list) { let n = 0; const G2 = list.map(([geo, m, c]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); g.computeVertexNormals(); n += g.attributes.position.count; return [g, c]; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), cc = new T.Color(); let o = 0;
  for (const [g, c] of G2) { const p = g.attributes.position.array, q = g.attributes.normal.array; cc.setHex(c); pos.set(p, o * 3); nor.set(q, o * 3); for (let i = 0; i < p.length / 3; i++) { col[(o + i) * 3] = cc.r; col[(o + i) * 3 + 1] = cc.g; col[(o + i) * 3 + 2] = cc.b; } o += p.length / 3; g.dispose(); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3)); return out; }
function workers(HS, onRoad, ST) {
  const PR = [], mx = (x, y, z, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1));
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r1, r2, h, s = 8) => new T.CylinderGeometry(r1, r2, h, s);
  const wood = 0x8d6e4f, soil = 0x6b4a32, leaf = 0x5f9e3a, metal = 0x9aa3ab, CLOTH = [0xe53935, 0x1e88e5, 0xfdd835, 0xffffff, 0x43a047, 0xab47bc, 0xff8f00];
  const hat = (n, k) => { const h = n.r.head, mk = (geo, c, y, z = 0) => { const m = new T.Mesh(geo, M(c, { roughness: .7 })); m.position.set(0, y, z); h.add(m); return m; };
    if (k === 'straw') { mk(cyl(.34, .34, .025, 16), 0xe8c872, .12); mk(cyl(.15, .18, .13, 12), 0xdcb860, .19); mk(cyl(.185, .185, .03, 12), 0x8d2f1f, .14); }
    else if (k === 'hard') { mk(new T.SphereGeometry(.2, 12, 6, 0, 6.283, 0, 1.45), 0xfacc15, .06); mk(cyl(.25, .25, .02, 14), 0xfacc15, .07); }
    else if (k === 'cap') { mk(new T.SphereGeometry(.19, 12, 6, 0, 6.283, 0, 1.4), 0xd32f2f, .07); mk(box(.26, .02, .16), 0xd32f2f, .08, .16); }
    else if (k === 'scarf') mk(new T.SphereGeometry(.205, 12, 8, 0, 6.283, 0, 1.75), CLOTH[(rr() * 7) | 0], .02); };
  const tool = (n, k) => { const e = n.r.armR.el, g = new T.Group(); g.position.set(0, -.36, 0); e.add(g); const wm = M(wood, { roughness: .85 }), mm = M(metal, { metalness: .7, roughness: .35 }), add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
    if (k === 'hoe') { add(cyl(.025, .025, 1.5, 6), wm, 0, -.5, 0); add(box(.26, .03, .17), mm, 0, -1.25, .08); }
    else if (k === 'shovel') { add(cyl(.025, .025, 1.3, 6), wm, 0, -.42, 0); add(box(.24, .32, .02), mm, 0, -1.2, .02, .35); }
    else if (k === 'broom') { add(cyl(.022, .022, 1.3, 6), wm, 0, -.45, 0); add(box(.36, .14, .07), M(0xc9a35a, { roughness: 1 }), 0, -1.15, 0); }
    else if (k === 'axe') { add(cyl(.025, .025, .85, 6), wm, 0, -.3, 0); add(box(.04, .14, .22), mm, 0, -.68, .08); }
    else if (k === 'can') { add(box(.2, .2, .14), M(0x2e7d32), 0, -.12, .02); add(cyl(.018, .025, .3, 6), M(0x2e7d32), 0, -.1, .22, 1.1); }
    else if (k === 'roller') { add(cyl(.02, .02, .5, 6), wm, 0, -.2, 0); add(cyl(.05, .05, .3, 10), M(0xffffff, { roughness: .9 }), 0, -.46, 0, 0, 0, Math.PI / 2); }
    else if (k === 'hammer') { add(cyl(.02, .02, .32, 6), wm, 0, -.1, 0); add(box(.05, .06, .14), mm, 0, -.26, .03); }
    else if (k === 'flag') { add(cyl(.018, .018, .9, 6), wm, 0, -.3, 0); add(box(.02, .32, .44), M(0xff6d00, { side: T.DoubleSide }), 0, -.62, .22); }
    else if (k === 'nozzle') { add(box(.07, .08, .24), M(0x212121), 0, -.04, .08); add(cyl(.015, .015, .2, 6), mm, 0, -.03, .26, Math.PI / 2); }
    else if (k === 'rod') { add(cyl(.012, .02, 2.6, 6), M(0x37474f), 0, -1.2, .2, .15); add(cyl(.04, .04, .08, 8), mm, 0, -.08, .05, 0, 0, Math.PI / 2); }
    else if (k === 'crate') { add(box(.55, .32, .38), wm, -.3, -.02, .12); add(box(.5, .06, .34), M(0xff7043), -.3, .17, .12); } };
  const W = DS.workers = [], put = (x, z, ry, pose, hk, tk, col) => { const n = stick(col != null ? col : viv(), x, 0, z, ry, null, pose); n.r.noTalk = true; n.work = true; n.ph = rr() * 6.28; try { hat(n, hk); tool(n, tk); } catch (e) {} W.push(n); return n; };
  const free = (x, z, pad) => !onRoad(x, z, pad) && mh(x, z) < .5 && !HS.some(h => Math.abs(h[0] - x) < h[2] / 2 + .6 && Math.abs(h[1] - z) < h[3] / 2 + .6);
  // 🏡 köy evlerinin önü
  const JOBS = ['hoe', 'water', 'sweep', 'laundry', 'wood', 'paint', 'fix', 'carry', 'hoe', 'sweep'];
  HS.forEach((h, i) => { if (i % 5 !== 2) return; const [x, z, w, d, hh, ry] = h, fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry), job = JOBS[(i / 5 | 0) % JOBS.length];
    const fr = (a, b) => [x + fx * a + sx * b, z + fz * a + sz * b];   // evin önünden a kadar, yanından b kadar
    if (job === 'hoe' || job === 'water') { const [gx, gz] = fr(d / 2 + 3.4, w / 2 + 1); if (!free(gx, gz, 2.5)) return; PR.push([box(3.6, .12, 2.6), mx(gx, .06, gz, ry), soil]); for (let r2 = -1; r2 <= 1; r2++) for (let c = -3; c <= 3; c++) PR.push([new T.ConeGeometry(.16, .34, 5), mx(gx + sx * c * .45 + fx * r2 * .8, .27, gz + sz * c * .45 + fz * r2 * .8, rr() * 3), leaf]);
      const [wx, wz] = fr(d / 2 + 3.4 - 1.9, w / 2 + 1); put(wx, wz, ry, job, rr() < .6 ? 'straw' : 'scarf', job === 'hoe' ? 'hoe' : 'can'); }
    else if (job === 'laundry') { const [lx, lz] = fr(-(d / 2 + 2.6), 0); if (!free(lx, lz, 2.5)) return; for (const s of [-1.9, 1.9]) PR.push([cyl(.05, .05, 2.2, 6), mx(lx + sx * s, 1.1, lz + sz * s), wood]); PR.push([cyl(.008, .008, 3.8, 4), mx(lx, 2.1, lz, ry, 0, Math.PI / 2), 0xeeeeee]);
      for (let c = -1.3; c <= 1.31; c += .65) PR.push([box(.48, .62 + rr() * .2, .015), mx(lx + sx * c, 1.74, lz + sz * c, ry), CLOTH[(rr() * 7) | 0]]); put(lx + fx * -.85, lz + fz * -.85, ry, 'laundry', 'scarf', null); }
    else if (job === 'wood') { const [ox, oz] = fr(0, w / 2 + 2.6); if (!free(ox, oz, 2)) return; PR.push([cyl(.36, .4, .48, 10), mx(ox, .24, oz), wood]); for (let k = 0; k < 6; k++) PR.push([cyl(.13, .13, 1.2, 7), mx(ox + sx * 1.3 + fx * (k % 3 - 1) * .27, .14 + (k / 3 | 0) * .25, oz + sz * 1.3 + fz * (k % 3 - 1) * .27, ry, 0, Math.PI / 2), 0x9c7a55]);
      put(ox - sx * -.0 - fx * 1.05, oz - fz * 1.05, ry, 'wood', 'straw', 'axe'); }
    else if (job === 'sweep') { const [sx2, sz2] = fr(d / 2 + 1.6, .8); if (!free(sx2, sz2, 1.2)) return; put(sx2, sz2, ry + Math.PI / 2, 'sweep', 'scarf', 'broom'); }
    else if (job === 'paint' || job === 'fix') { const [px, pz] = fr(d / 2 + .9, -.6); if (!free(px, pz, 1)) return; put(px, pz, ry + Math.PI, job, job === 'fix' ? 'cap' : 'scarf', job === 'paint' ? 'roller' : 'hammer'); if (job === 'paint') PR.push([cyl(.13, .12, .22, 10), mx(px + sx * .5, .11, pz + sz * .5), 0xffffff]); }
    else if (job === 'carry') { const [cx, cz] = fr(d / 2 + 2.2, w / 2 - .5); if (!free(cx, cz, 1.2)) return; put(cx, cz, ry + 1.2, 'carry', 'straw', 'crate'); for (let k = 0; k < 3; k++) PR.push([box(.55, .32, .38), mx(cx + sx * 1.2, .16 + k * .33, cz + sz * 1.2, ry + k * .2), wood]); } });
  // ⛽ pompacı: her benzinlikte, pompanın önünde arabaya yakıt koyar
  for (const s of DS.stG || []) { const g = s.g, ry = g.rotation.y, wl = (lx, lz) => [g.position.x + Math.cos(ry) * lx + Math.sin(ry) * lz, g.position.z - Math.sin(ry) * lx + Math.cos(ry) * lz]; const [ax, az] = wl(-3.2, -3.3); put(ax, az, ry - Math.PI / 2, 'pump', 'cap', 'nozzle', 0x1565c0); }
  // 🚧 yol çalışması: sahil yolunda ve doğu bağlantısında koniler, bariyer, işçiler (bayrakçı, kürekçi)
  const CONE = [], site = (rd, s, side) => { const p = roadAt(rd, s, V1.clone()), nx = Math.cos(p.dir), nz = -Math.sin(p.dir), tx = Math.sin(p.dir), tz = Math.cos(p.dir), o = side * (rd.w / 2 + 2.6);
      for (let k = -4; k <= 4; k++) CONE.push([p.x + nx * side * (rd.w / 2 - .4) + tx * k * 3, p.z + nz * side * (rd.w / 2 - .4) + tz * k * 3]);
      PR.push([box(3.2, .9, .12), mx(p.x + nx * o + tx * -9, .7, p.z + nz * o + tz * -9, p.dir + Math.PI / 2), 0xff6f00]); PR.push([box(3.2, .18, .13), mx(p.x + nx * o + tx * -9, .78, p.z + nz * o + tz * -9, p.dir + Math.PI / 2), 0xffffff]);
      PR.push([box(2.6, 1, 1.8), mx(p.x + nx * (o + 2.5), .5, p.z + nz * (o + 2.5), p.dir), 0x8d8f91]);   // malzeme yığını
      put(p.x + nx * o + tx * -12, p.z + nz * o + tz * -12, p.dir + (side > 0 ? -Math.PI / 2 : Math.PI / 2), 'flag', 'hard', 'flag', 0xff8f00);
      for (const k of [2, 6]) put(p.x + nx * (o - .6) + tx * k, p.z + nz * (o - .6) + tz * k, p.dir + (side > 0 ? Math.PI / 2 : -Math.PI / 2), 'shovel', 'hard', 'shovel', 0xff8f00); };
  if (DS.S) { site(DS.S, 900, 1); site(DS.S, 2350, -1); } const ec = DS.roads.find(r => r.name === 'EC'); if (ec) site(ec, 140, -1);
  if (CONE.length) { const cm = new T.InstancedMesh(new T.ConeGeometry(.22, .7, 10).translate(0, .35, 0), M(0xff6d00, { roughness: .6 }), CONE.length), cb = new T.InstancedMesh(new T.CylinderGeometry(.13, .16, .12, 10), M(0xffffff, { roughness: .5 }), CONE.length);
    CONE.forEach(([x, z], i) => { dmy.position.set(x, 0, z); dmy.rotation.set(0, 0, 0); dmy.scale.setScalar(1); dmy.updateMatrix(); cm.setMatrixAt(i, dmy.matrix); dmy.position.y = .4; dmy.updateMatrix(); cb.setMatrixAt(i, dmy.matrix); }); K.g.add(cm, cb); }
  // 🎣 boğaz kıyısında balıkçılar (karşı kıyıda da aynası)
  for (const z of [-330, -180, 120, 300, 620]) { const x = HX0 - 3; put(x, z, Math.PI / 2, 'fish', 'straw', 'rod'); PR.push([cyl(.18, .15, .32, 10), mx(x - .1, .16, z + .6), 0x607d8b]); }
  if (PR.length) { const m = new T.Mesh(mergeC(PR), new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 })); m.castShadow = m.receiveShadow = true; K.g.add(m); }
}
// 🏘️ minik evler (tek seferde çizilen yüzlerce ev): sıvalı duvar, pencereler, kapı; kiremit çatılı ya da düz damlı (su deposu)
function tinyHouses(HS) {
  if (!HS.length) return;
  const wt = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,100,80,${Math.random() * .06})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.fillStyle = '#e9e2d6'; g.fillRect(0, H - 14, W, 14); for (const x of [14, 82]) { g.fillStyle = '#6d4c41'; g.fillRect(x - 3, 38, 38, 36); g.fillStyle = '#2c4a63'; g.fillRect(x, 41, 32, 30); g.fillStyle = '#88b4d6'; g.fillRect(x + 2, 43, 12, 12); g.fillStyle = '#d7ccc8'; g.fillRect(x + 15, 41, 2, 30); g.fillRect(x, 55, 32, 2); }
    g.fillStyle = '#5d4037'; g.fillRect(54, 74, 22, 40); g.fillStyle = '#ffd54f'; g.fillRect(71, 94, 3, 3); });
  const n = HS.length, walls = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), new T.MeshStandardMaterial({ map: wt, roughness: .9 }), n);
  const flats = HS.filter(h => h[6]), pits = HS.filter(h => !h[6]);
  const roofs = new T.InstancedMesh(new T.ConeGeometry(.74, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0), M(0xffffff, { roughness: .8, flatShading: true }), Math.max(1, pits.length));
  const para = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), M(0xffffff, { roughness: .9 }), Math.max(1, flats.length));
  const tank = new T.InstancedMesh(new T.CylinderGeometry(.55, .55, 1.1, 10).translate(0, .55, 0), M(0xd9dde0, { metalness: .5, roughness: .35 }), Math.max(1, flats.length));
  const WC = [0xfaf6ee, 0xf3e5c8, 0xf0d2b0, 0xe8c4a0, 0xfff3e0, 0xdfe9ef, 0xf6dcd0, 0xeee6d8], RC = [0xb5452f, 0xa63d2a, 0x8d4b32, 0xc0603a, 0x7d5a44, 0x9e3b2c, 0x6f7f74, 0xb86b3c], c = new T.Color();
  let ip = 0, ifl = 0;
  HS.forEach(([x, z, w, d, h, ry, flat, ci], i) => { dmy.position.set(x, 0, z); dmy.rotation.set(0, ry, 0); dmy.scale.set(w, h, d); dmy.updateMatrix(); walls.setMatrixAt(i, dmy.matrix); walls.setColorAt(i, c.setHex(WC[ci])); const hx = (Math.abs(Math.cos(ry)) * w + Math.abs(Math.sin(ry)) * d) / 2, hz = (Math.abs(Math.sin(ry)) * w + Math.abs(Math.cos(ry)) * d) / 2, o = obsBox(x, z, hx, hz, h + (flat ? .5 : 0), 0, true), inst = [[walls, i]];
    if (!flat) { dmy.position.set(x, h, z); dmy.scale.set(w * 1.12, RR(1.5, 2.3), d * 1.12); dmy.updateMatrix(); roofs.setMatrixAt(ip, dmy.matrix); inst.push([roofs, ip]); roofs.setColorAt(ip++, c.setHex(RC[ci])); }
    else { dmy.position.set(x, h, z); dmy.scale.set(w + .2, .45, d + .2); dmy.updateMatrix(); para.setMatrixAt(ifl, dmy.matrix); para.setColorAt(ifl, c.setHex(WC[(ci + 3) % 8]).multiplyScalar(.93)); dmy.position.set(x + Math.cos(ry) * w * .22, h + .45, z - Math.sin(ry) * w * .22); dmy.scale.setScalar(rr() < .6 ? 1 : 0); dmy.updateMatrix(); tank.setMatrixAt(ifl, dmy.matrix); inst.push([para, ifl], [tank, ifl]); ifl++; }
    K.brkB.push({ ms: [], inst, x, z, hx, hz, h, col: WC[ci], obs: [o], broken: false, hp: .5, name: 'ev' }); });   // 🏚️ dev iken her ev ayrı yıkılır
  for (const m of [walls, roofs, para, tank]) { m.castShadow = m.receiveShadow = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; K.g.add(m); }
}
const offP = (P, o) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1; return { x: p.x + dz / L * o, y: p.y, z: p.z - dx / L * o }; });
// 🧱 yıkılabilir köprü / üst geçit: tabliye parça parça çizilir; dev çarparsa, üstüne basarsa ya da üstüne bir şey düşerse o parça çöker
function brkRoad(r, P, w, mats, par, mirror) {
  r.bad = new Uint8Array(P.length); r.segs = []; r.brkOn = true; r.par = par; r.mir = !!mirror; H2B.brk.push(r);
  let i0 = 0; const cut = [];   // yüksek kısımlar ~24 m'lik parçalara bölünür
  for (let i = 0; i < P.length; i++) { const hi = P[i].y > 2.2; if (i === 0) { cut.push(0); continue; } const prevHi = P[i - 1].y > 2.2; if (hi !== prevHi || (hi && r.cum[i] - r.cum[cut[cut.length - 1]] > 24)) cut.push(i); } cut.push(P.length - 1);
  for (let k = 0; k < cut.length - 1; k++) { const a = cut[k], b = cut[k + 1]; if (b - a < 1) continue; const S = P.slice(a, b + 1), hi = S.reduce((m, p) => Math.max(m, p.y), 0) > 2.2, ms = [];
    ms.push(ribbon(S, w, mats.rmat, .03)); if (S.some(p => p.y > .5)) ms.push(ribbon(S, w + .6, mats.concD, -.6));
    for (const s of [1, -1]) { const hs = S.filter(p => p.y > .8); if (hs.length > 1) { ms.push(wallStrip(hs, s * (w / 2 + .05), 1, mats.wallM)); ms.push(wallStrip(hs.map(p => ({ x: p.x, y: p.y + .95, z: p.z })), s * (w / 2 + .12), .14, mats.railM)); } }
    for (const m of ms) par.add(m); const c = S[(S.length / 2) | 0];
    r.segs.push({ i0: a, i1: b, m: ms, x: c.x, y: c.y, z: c.z, half: (r.cum[b] - r.cum[a]) / 2 + 2, hi, hp: 1, broken: false, w }); }
}
/* ---------- 🗺️ İKİZ HARİTA: ikinci şehir (birincinin 180° dönük eşi), arada derin boğaz, iki köprü, denizaltı tüneli, iki şehri saran dağ halkası ---------- */
const HD = 2000, HMID = 1000, HX0 = 852, HX1 = 1148, HZL = 1800, HRB = 2150, QPI = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI), V3m = new T.Vector3();
const H2B = { built: false, g: new T.Group(), brk: [], deb: [], obs: [], roads: [], cars: [], c2c: null, c2k: null, cc: new Map(), carObs: [], fs: null, wat: null, k: 0, chk: 0 };
const h2on = () => !!(G.H2 && G.H2.on);
function chDepth(x, z) { if (x <= HX0 || x >= HX1) return 0; const az = Math.abs(z); if (az >= HZL) return 0; return 36 * sst(HX0, HX0 + 85, x) * (1 - sst(HX1 - 85, HX1, x)) * (1 - sst(HZL - 170, HZL, az)); }
const TW = { x0: 740, x1: 1260, hw: 6.2, p0: 812, p1: 1188, fl: -29 };
function twFloor(x) { const u = Math.abs(x - HMID); if (u >= 260) return 0; if (u >= 188) return -7.5 * sst(260, 188, u); if (u >= 100) return -7.5 + (TW.fl + 7.5) * sst(188, 100, u); return TW.fl; }
function h2Ground(x, z, y, g) {   // yerel (gerçek) koordinat: boğazda su / derin taban, tünel çukuru ve tüpü, köprüler
  if (x < 700 || x > 1300) return g;
  const d = chDepth(x, z); if (d > .3 && g < .6) g = -Math.min(1.3, d);   // derin suda yüzersin (göğüs boyu)
  if (Math.abs(z) < TW.hw + .25 && x > TW.x0 && x < TW.x1) { const f = twFloor(x); if (y < f + 8) g = f; }
  for (const r of H2B.roads) g = roadGround(r, x, z, y, g);
  return g;
}
function hRoad(P, w) { const r = { pts: P, w, deck: true, len: 0, cum: [0], h2: true }; for (let i = 1; i < P.length; i++) { r.len += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); r.cum.push(r.len); } r.bb = [Math.min(...P.map(p => p.x)) - 10, Math.max(...P.map(p => p.x)) + 10, Math.min(...P.map(p => p.z)) - 10, Math.max(...P.map(p => p.z)) + 10]; H2B.roads.push(r); return r; }
function hObs(o) { const A = CA(); o.x += A.cx; o.z += A.cz; Object.assign(o, { h: o.stand ? o.top : Infinity, tb: 0, pass: false, cityB: true, kent: true, h2: true }); if (o.box) o.r = Math.hypot(o.hx, o.hz); H2B.obs.push(o); return o; }
function badAt(r, s) { if (!r.bad) return false; const c = r.cum; let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; } return !!r.bad[lo]; }
function beamGeo(a, b, rad, seg = 6) { const d = new T.Vector3().subVectors(b, a), L = d.length(), g = new T.CylinderGeometry(rad, rad, L, seg, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; }
function harita() {
  if (!h2on() || H2B.built) return; H2B.built = true; const A = CA(), g = H2B.g; g.position.set(A.cx, 0, A.cz); G.scene.add(g);
  const mats = DS.mat || { rmat: new T.MeshStandardMaterial({ map: roadTex }), concD: M(0xa8a296, { side: T.DoubleSide }), wallM: M(0xd2ccc0), railM: M(0xc9ced3, { metalness: .7 }) }, conc = M(0xb9b3a8, { roughness: .9 });
  // 🟫 boğazın iki yakası ve deniz tabanı: kumla aynı doku, derinleştikçe koyulaşır (parça parça çizilir)
  { const src = G.CYG && G.CYG.mesh && G.CYG.mesh.material; let sm; if (src) { sm = src.clone(); sm.onBeforeCompile = src.onBeforeCompile; sm.vertexColors = true; sm.customProgramCacheKey = () => 'cyGreen2v'; } else sm = M(0xd6bb88, { vertexColors: true, roughness: 1 });
    const X0 = 620, X1 = 1380, SX = 6, nx = Math.round((X1 - X0) / SX), c = new T.Color();
    for (let z0 = -HZL - 70; z0 < HZL + 70; z0 += 310) { const z1 = Math.min(HZL + 70, z0 + 310), SZ = 10, nz = Math.max(1, Math.round((z1 - z0) / SZ)), pos = [], col = [], idx = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * SX, z = z0 + (z1 - z0) * j / nz, d = chDepth(x, z); pos.push(x, d > 0 ? -d - .05 : -.05, z); const k = Math.min(1, d / 10), k2 = Math.min(1, d / 36); c.setRGB(1 - .32 * k - .28 * k2, 1 - .24 * k - .26 * k2, 1 - .14 * k - .2 * k2); col.push(c.r, c.g, c.b); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const cx = X0 + (i + .5) * SX, cz = z0 + (z1 - z0) * (j + .5) / nz; if (Math.abs(cz) < TW.hw + .6 && ((cx > TW.x0 - 1 && cx < TW.p0 + 1) || (cx > TW.p1 - 1 && cx < TW.x1 + 1))) continue; const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new T.Mesh(geo, sm); m.receiveShadow = true; g.add(m); } }
  // 🌊 boğazın suyu (koyu, derin) + kıyıda köpük
  { const W = HX1 - HX0 + 6, L = HZL * 2 + 6, geo = new T.PlaneGeometry(W, L, 24, 180).rotateX(-Math.PI / 2), col = [], p = geo.attributes.position, c = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + HMID, z = p.getZ(i), d = chDepth(x, z), k = Math.min(1, d / 30); c.setRGB(.36 - .3 * k, .72 - .38 * k, .82 - .3 * k); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const w = H2B.wat = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .12, metalness: .3, transparent: true, opacity: .84, side: T.DoubleSide, depthWrite: false })); w.position.set(HMID, .25, 0); w.renderOrder = 2; g.add(w);
    const foam = M(0xffffff, { transparent: true, opacity: .55, roughness: .8 }); for (const x of [HX0 + 9, HX1 - 9]) { const f = new T.Mesh(new T.PlaneGeometry(2.4, HZL * 2 - 200).rotateX(-Math.PI / 2), foam); f.position.set(x, .27, 0); g.add(f); } }
  // 🌉 iki köprü: kuzeyde kızıl asma köprü, güneyde beyaz eğik askılı köprü (ikisi de dev iken yıkılabilir)
  const bridge = (z, red) => {
    const P = ease(dense([{ x: 794, z, y: 0 }, { x: 826, z, y: 2.6 }, { x: 886, z, y: 16 }, { x: 1114, z, y: 16 }, { x: 1174, z, y: 2.6 }, { x: 1206, z, y: 0 }], 4)), r = hRoad(P, 13);
    brkRoad(r, P, 13, mats, g, false); r.name = red ? 'KK' : 'BK';
    for (let i = 4; i < P.length - 4; i += 6) { const p = P[i]; if (p.y < 3.5 || Math.abs(p.x - (red ? 930 : 1000)) < 14 || (red && Math.abs(p.x - 1070) < 14)) continue; const base = -chDepth(p.x, z) - .2, h = p.y - .6 - base; const pl = new T.Mesh(new T.CylinderGeometry(1.1, 1.4, h, 10), conc); pl.position.set(p.x, base + h / 2, z); pl.castShadow = true; g.add(pl); hObs({ x: p.x, z, r: 1.3, top: p.y - .6 }); }
    const tc = red ? M(0xb3362b, { metalness: .35, roughness: .45 }) : M(0xf3f4f6, { metalness: .25, roughness: .4 }), geos = [];
    if (red) {   // iki kule + ana kablolar + askılar
      for (const tx of [930, 1070]) { const b0 = -chDepth(tx, z) - .5; for (const s of [-8.4, 8.4]) { geos.push(new T.BoxGeometry(2.6, 84 - b0, 2.6).translate(tx, (84 + b0) / 2, z + s)); hObs({ x: tx, z: z + s, r: 1.8, top: 84 }); } for (const y of [28, 52, 78, 84]) geos.push(new T.BoxGeometry(2.2, y === 84 ? 1.6 : 2.4, 19.4).translate(tx, y, z)); geos.push(new T.BoxGeometry(5, 1.2, 22).translate(tx, 16 - .8, z)); }
      const cy = x => x < 930 ? 17 + 67 * Math.pow((x - 858) / 72, 1.7) : x > 1070 ? 17 + 67 * Math.pow((1142 - x) / 72, 1.7) : 22 + 62 * Math.pow((x - 1000) / 70, 2);
      for (const s of [-7.6, 7.6]) { const pts = []; for (let x = 858; x <= 1142; x += 4) pts.push(new T.Vector3(x, cy(x), z + s)); geos.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .45, 6)); for (let x = 866; x <= 1134; x += 8) { const yy = cy(x); if (yy < 18) continue; geos.push(new T.BoxGeometry(.14, yy - 16.6, .14).translate(x, (yy + 16.6) / 2, z + s)); } }
    } else {   // tek A kule + yelpaze gibi eğik askılar
      const b0 = -chDepth(1000, z) - .5, top = new T.Vector3(1000, 92, z); for (const s of [-10, 10]) { geos.push(beamGeo(new T.Vector3(1000, b0, z + s * 1.25), top, 1.6, 8)); hObs({ x: 1000, z: z + s * 1.1, r: 2.2, top: 92 }); }
      geos.push(new T.BoxGeometry(3, 2.4, 24).translate(1000, 30, z)); geos.push(new T.BoxGeometry(4, 1.2, 24).translate(1000, 15.2, z));
      for (let k = 1; k <= 11; k++) for (const sx of [-1, 1]) for (const s of [-6.4, 6.4]) { const dx = sx * (14 + k * 9.6), y0 = 62 + k * 2.4; geos.push(beamGeo(new T.Vector3(1000, y0, z + s * .35), new T.Vector3(1000 + dx, 17, z + s), .13, 4)); }
    }
    const tm = new T.Mesh(mergeGeo(geos.map(q => [q, new T.Matrix4()])), tc); tm.castShadow = true; g.add(tm);
    const lp = []; for (let i = 6; i < P.length - 6; i += 8) for (const s of [-1, 1]) lp.push([P[i].x, P[i].y, z + s * 7.1]);
    const pole = new T.InstancedMesh(new T.CylinderGeometry(.08, .1, 6, 6).translate(0, 3, 0), M(0x90a4ae, { metalness: .6 }), lp.length), hd = new T.InstancedMesh(new T.BoxGeometry(.9, .14, .35), GLOW(0xfff3d0), lp.length);
    lp.forEach(([x, y, zz], i) => { dmy.position.set(x, y, zz); dmy.rotation.set(0, 0, 0); dmy.scale.setScalar(1); dmy.updateMatrix(); pole.setMatrixAt(i, dmy.matrix); dmy.position.y = y + 6; dmy.updateMatrix(); hd.setMatrixAt(i, dmy.matrix); }); g.add(pole, hd);
    for (const [x, ry] of [[815, Math.PI / 2], [1185, -Math.PI / 2]]) { const s = label('🌉 ' + adT(red ? 'Kızıl Köprü' : 'Beyaz Köprü') + ' · SFT', red ? '#8e1d16' : '#0d47a1', '#ffffff', 9, 1.5); s.position.set(x, 6.5, z); s.rotation.y = ry; g.add(s); }
    for (let k = 0; k < 4; k++) { const c = makeCar(viv(), pick(['sedan', 'suv', 'sport', 'hatch'])); g.add(c); H2B.cars.push({ g: c, r, off: k % 2 ? -3.2 : 3.2, dir: k % 2 ? -1 : 1, s: rr() * r.len, sp: RR(16, 24) }); }
  };
  bridge(-450, true); bridge(450, false);
  // 🌊 denizaltı tüneli: kıyıda açık yarma (sahil yolu üstünden geçer), sonra boğazın altından cam tüp
  { const P = []; for (let x = TW.x0; x <= TW.x1 + .1; x += 4) P.push({ x, z: 0, y: twFloor(x) });
    g.add(ribbon(P, 12.2, mats.rmat, .03)); g.add(ribbon(P, 14, conc, -1));
    const yel = M(0xf2c230, { roughness: .6 }); g.add(ribbon(offP(P, .25), .14, yel, .05)); g.add(ribbon(offP(P, -.25), .14, yel, .05));
    const vWall = (Q, zo, topF, mat) => { const pos = [], idx = []; Q.forEach((p, i) => { pos.push(p.x, p.y, zo, p.x, topF(p), zo); if (i) { const o = (i - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); m.material.side = T.DoubleSide; m.receiveShadow = true; g.add(m); return m; };
    const wallC = M(0xc9c3b6, { roughness: .9, side: T.DoubleSide }), glassM = new T.MeshStandardMaterial({ color: 0xa8defa, transparent: true, opacity: .34, roughness: .05, metalness: .2, side: T.DoubleSide, depthWrite: false }), arcC = M(0xb8b2a6, { roughness: .9, side: T.DoubleSide }), rail = M(0xc9ced3, { metalness: .75, roughness: .3 });
    const tr1 = P.filter(p => p.x <= TW.p0 + .1), tr2 = P.filter(p => p.x >= TW.p1 - .1), tube = P.filter(p => p.x >= TW.p0 - .1 && p.x <= TW.p1 + .1);
    for (const T2 of [tr1, tr2]) for (const s of [-1, 1]) { vWall(T2, s * (TW.hw + .25), () => .9, wallC); g.add(wallStrip(T2.map(p => ({ x: p.x, y: 1, z: 0 })), s * (TW.hw + .4), .16, rail)); }
    for (const s of [-1, 1]) vWall(tube, s * 6.8, p => p.y + 1.4, wallC);
    // tüp: ortası cam (denizi görürsün), kıyıya yakın kısımları beton
    const arch = (Q, mat) => { const N = 16, pos = [], idx = []; Q.forEach((p, i) => { for (let k = 0; k <= N; k++) { const a = k / N * Math.PI; pos.push(p.x, p.y + 1.4 + Math.sin(a) * 6.8, Math.cos(a) * 6.8); } if (i) for (let k = 0; k < N; k++) { const o = (i - 1) * (N + 1) + k, o2 = o + N + 1; idx.push(o, o2, o + 1, o + 1, o2, o2 + 1); } }); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); g.add(m); return m; };
    arch(tube.filter(p => p.x <= 892), arcC); arch(tube.filter(p => p.x >= 888 && p.x <= 1112), glassM).renderOrder = 3; arch(tube.filter(p => p.x >= 1108), arcC);
    const rg = []; for (let x = 896; x <= 1104; x += 12) { const f = twFloor(x); rg.push(new T.TorusGeometry(6.85, .2, 6, 18, Math.PI).rotateY(Math.PI / 2).translate(x, f + 1.4, 0)); if (x % 24 === 8) { const sb = -chDepth(x, 0); if (f - 1 - sb > 1) rg.push(new T.CylinderGeometry(.9, 1.2, f - 1 - sb, 8).translate(x, (f - 1 + sb) / 2, 0)); } }
    const rm = new T.Mesh(mergeGeo(rg.map(q => [q, new T.Matrix4()])), M(0x8fa3ad, { metalness: .7, roughness: .3 })); g.add(rm);
    g.add(ribbon(tube.map(p => ({ x: p.x, y: p.y + 8.15, z: 0 })), .5, GLOW(0xd8f4ff), 0)); for (const s of [-1, 1]) g.add(ribbon(offP(tube.map(p => ({ x: p.x, y: p.y + .02, z: 0 })), s * 6.4), .25, GLOW(0x7fd8ff), .03));
    for (const x of [TW.p0, TW.p1]) { const f = twFloor(x), s = x < HMID ? -1 : 1; box(2.4, 2.2, 17, conc, x + s * 1.2, f + 8.6, 0, g); for (const zz of [-7.6, 7.6]) box(2.4, 9, 1.4, conc, x + s * 1.2, f + 4.5, zz, g); const lb = label('🌊 ' + adT('DENİZALTI TÜNELİ'), '#01579b', '#ffffff', 10, 1.5); lb.position.set(x - s * .2, f + 8.6, 0); lb.rotation.y = s < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(lb); }
    // sahil yolu çukurun üstünden köprüyle geçer (alt geçit)
    for (const x of [800, 1200]) { hRoad(dense([{ x, z: -9, y: 0 }, { x, z: 9, y: 0 }], 2), 10.4); box(11, .7, TW.hw * 2 + 1.6, conc, x, -.38, 0, g); }
    // duvarlar: çukurun kenarında korkuluk (üstten düşmezsin), içeride yan duvarlar
    const wb = (xa, xb, zz, top) => hObs({ box: true, x: (xa + xb) / 2, z: zz, hx: (xb - xa) / 2, hz: .25, top });
    for (const s of [-1, 1]) { const zz = s * (TW.hw + .45); wb(TW.x0 + 2, 794, zz, 1.1); wb(794, 806, zz, -1.2); wb(806, TW.p0, zz, 1.1); wb(TW.p1, 1194, zz, 1.1); wb(1194, 1206, zz, -1.2); wb(1206, TW.x1 - 2, zz, 1.1); wb(TW.p0, TW.p1, s * 6.9, -3); }
    for (let k = 0; k < 4; k++) { const c = makeCar(viv(), pick(['sedan', 'suv', 'hatch'])); g.add(c); const r = { pts: P, w: 12, len: 0, cum: [0] }; for (let i = 1; i < P.length; i++) { r.len += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); r.cum.push(r.len); } H2B.cars.push({ g: c, r, off: k % 2 ? -3 : 3, dir: k % 2 ? -1 : 1, s: rr() * r.len, sp: RR(15, 21), tun: true }); }
  }
  // ⛰️ iki şehri saran dağ halkası (sınırın dışında, devken görünür)
  { const geos = [], per = 2 * HD + 2 * Math.PI * HRB, at = s => { if (s < HD) return [s, -HRB, 0, -1]; s -= HD; if (s < Math.PI * HRB) { const a = -Math.PI / 2 + s / HRB; return [HD + Math.cos(a) * HRB, Math.sin(a) * HRB, Math.cos(a), Math.sin(a)]; } s -= Math.PI * HRB; if (s < HD) return [HD - s, HRB, 0, 1]; s -= HD; const a = Math.PI / 2 + s / HRB; return [Math.cos(a) * HRB, Math.sin(a) * HRB, Math.cos(a), Math.sin(a)]; };
    const cA = new T.Color(.8, .66, .47), cB = new T.Color(.6, .43, .3), cC = new T.Color(.74, .6, .43), cc = new T.Color();
    for (const [step, o0, o1, w0, w1, h0, h1] of [[160, 140, 400, 300, 560, 150, 380], [240, 520, 1050, 480, 820, 300, 640]]) for (let s = rr() * 60; s < per; s += step * RR(.75, 1.25)) { const [x, z, nx, nz] = at(s), off = RR(o0, o1), w = RR(w0, w1), h = RR(h0, h1), q = new T.ConeGeometry(w, h, 9, 5), p = q.attributes.position, col = [];
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) + h / 2; if (y < h - 1) { const k = .78 + .44 * Math.abs(Math.sin(Math.round(p.getX(i)) * 12.9898 + Math.round(p.getY(i)) * 78.233 + Math.round(p.getZ(i)) * 3.71 + s) * 43758.5453 % 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) + (k - 1) * h * .12); } const u = y / h; cc.copy(cA).lerp(cB, sst(.25, .6, u)).lerp(cC, sst(.75, 1, u)); col.push(cc.r, cc.g, cc.b); }
      q.setAttribute('color', new T.Float32BufferAttribute(col, 3)); q.translate(x + nx * off, h / 2 - 6, z + nz * off); q.deleteAttribute('uv'); geos.push(q.toNonIndexed()); }
    const mg = G.mergeGeometries(geos); mg.computeVertexNormals(); const mt = new T.Mesh(mg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); g.add(mt); geos.forEach(q => q.dispose()); }
  // 🧭 sınır: iki şehri kapsayan kapsül (dağların eteğinde durursun)
  { const N = 1440, tab = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2 - Math.PI, ux = Math.cos(th), uz = Math.sin(th); let t = 200; for (; t < 5600; t += 6) { const x = ux * t, z = uz * t, cx = Math.max(0, Math.min(HD, x)); if (Math.hypot(x - cx, z) > HRB - 40) break; } tab[i] = t; }
    H2B.rtab = tab; G.AREAS.city.rFn = th => { const f = (th + Math.PI) / (Math.PI * 2) * N, i = Math.max(0, Math.min(N - 1, f | 0)), u = f - i; return tab[i] * (1 - u) + tab[i + 1] * u; }; }
  // 🏙️ ikinci şehir: birincinin geometrisini paylaşan, 180° dönük eşi (bina, yol, park, dağlar, köyler, trafik)
  const C = G.CITY; if (C && C.g) H2B.c2c = c2Make(C.g); H2B.c2k = c2Make(K.g);
  // 🧱 engeller: birinci şehrin engellerinin aynası + köprü / tünel engelleri
  if (C && C.obs) { const src = C.obs.slice(); for (const o of src) { if (o.h2 || o.mirOf) continue; if (o.x - A.cx > HMID - 1) continue; C.obs.push(mirObs(o)); } for (const o of H2B.obs) C.obs.push(o); if (C.obsIn) { for (const o of H2B.obs) G.obstacles.push(o); try { G.obgBuild(C.obs); } catch (e) {} } }
  { const n = 80, fg = new T.ConeGeometry(.32, 1.3, 5).rotateZ(-Math.PI / 2), fm = new T.InstancedMesh(fg, M(0xffffff, { roughness: .4, metalness: .2 }), n), F = H2B.fish = { m: fm, d: [] };   // 🐟 tüpün çevresinde balık sürüleri
    for (let i = 0; i < n; i++) { const sch = i % 8; F.d.push({ cx: 900 + (sch * 31) % 200 + RR(-6, 6), cz: (sch % 2 ? 1 : -1) * RR(10, 34), y: RR(-30, -9), r: RR(5, 16), w: RR(.25, .6) * (sch % 3 ? 1 : -1), ph: rr() * 6.28 }); fm.setColorAt(i, new T.Color().setHSL([.08, .13, .55, .95, .3][sch % 5] + rr() * .03, .8, .55)); }
    fm.frustumCulled = false; g.add(fm); }
  try { cygClear(); } catch (e) { console.warn('cyg', e); }
  const s2 = label('🏙️ ' + adT('İKİNCİ ŞEHİR') + ' · SFT', '#4a148c', '#ffffff', 12, 2); s2.position.set(1260, 8, 230); s2.rotation.y = -Math.PI / 2; g.add(s2);
}
function cygClear() {   // 🌴 çöl ağaçları yeni yolların, evlerin, benzinliklerin, tünel çukurunun üstünde kalmasın
  const Y = G.CYG; if (!Y || !Y.T || !Y.tk) return; const Z4 = new T.Matrix4().makeScale(0, 0, 0), RD = ROADS.filter(r => r.bb), HS = DS.houses || [], ST = DS.st || [];
  const bad = (x, z) => { if (Math.abs(z) < 13 && x > 732 && x < 1268) return true; if (lifeR(x > HMID ? HD - x : x, x > HMID ? -z : z)) return true; for (const r of H2B.roads) { if (x < r.bb[0] || x > r.bb[1] || z < r.bb[2] || z > r.bb[3]) continue; for (const p of r.pts) if (Math.hypot(p.x - x, p.z - z) < r.w / 2 + 3) return true; }
    if (x > HMID) { x = HD - x; z = -z; } if (ST.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 32)) return true; if (HS.some(h => Math.abs(h[0] - x) < h[2] / 2 + 3 && Math.abs(h[1] - z) < h[3] / 2 + 3)) return true;
    for (const r of RD) { if (r.h2 || x < r.bb[0] || x > r.bb[1] || z < r.bb[2] || z > r.bb[3]) continue; for (let i = 0; i < r.pts.length; i += 2) { const p = r.pts[i]; if (Math.abs(p.x - x) < r.w / 2 + 4 && Math.abs(p.z - z) < r.w / 2 + 4 && Math.hypot(p.x - x, p.z - z) < r.w / 2 + 3.5) return true; } } return false; };
  let n = 0; for (const t of Y.T) { if (t.gone || !bad(t.x, t.z)) continue; t.gone = true; n++; Y.tk.setMatrixAt(t.i, Z4); (t.pine ? Y.pn : Y.lf).setMatrixAt(t.j, Z4); const key = Math.floor(t.x / Y.cell) + ',' + Math.floor(t.z / Y.cell), L = Y.grid.get(key); if (L) { const k = L.indexOf(t); if (k >= 0) L.splice(k, 1); } }
  if (n) { Y.tk.instanceMatrix.needsUpdate = true; Y.lf.instanceMatrix.needsUpdate = true; Y.pn.instanceMatrix.needsUpdate = true; } H2B.cygN = n;
}
function mirObs(o) { const A = CA(), m = Object.create(o, { x: { get() { return 2 * A.cx + HD - o.x; }, set() {}, enumerable: true }, z: { get() { return 2 * A.cz - o.z; }, set() {}, enumerable: true } });
  if (o.poly) { const P = o.poly, Q = new Array(P.length); for (let i = 0; i < P.length; i += 2) { Q[i] = 2 * A.cx + HD - P[i]; Q[i + 1] = 2 * A.cz - P[i + 1]; } Object.defineProperty(m, 'poly', { value: Q, writable: true, enumerable: true }); }
  m.mirOf = o; m.cg = false; m._st = 0; return m; }
function c2Make(src) { const A = CA(), dst = new T.Group(); dst.position.set(A.cx + HD, 0, A.cz); dst.rotation.y = Math.PI; G.scene.add(dst); const S = { src, dst, map: new Map(), k: 0 }; c2Sync(S, true); return S; }
function c2Clone(o) {
  if (o.isLight || (o.userData && (o.userData.noC2 || o.userData.chunk))) return null;
  let c; const sv = []; o.traverse(n => { sv.push([n, n.userData]); n.userData = {}; }); try { c = o.clone(true); } catch (e) { c = null; } finally { for (const [n, u] of sv) n.userData = u; } if (!c) return null;   // userData kopyalanmaz (dokular JSON'a çevrilmesin)
  const sA = [], dA = []; o.traverse(n => sA.push(n)); c.traverse(n => dA.push(n));
  for (let i = 0; i < sA.length && i < dA.length; i++) { const s = sA[i], d = dA[i]; if (s.isInstancedMesh) { d.instanceMatrix = s.instanceMatrix; if (s.instanceColor) d.instanceColor = s.instanceColor; d.count = s.count; try { if (G.icTwin) G.icTwin(s, d); } catch (e) {} d.boundingSphere = null; try { d.computeBoundingSphere(); d.frustumCulled = true; } catch (e) {} } else if (d.isMesh) d.frustumCulled = true; if (d.isLight) d.visible = false; }
  if (sA.length > 1 && sA.length < 400 && o.children.length) c.userData.c2deep = [sA, dA];
  return c;
}
const c2Col = (s, d) => { if (s.isInstancedMesh && s.instanceColor && d.instanceColor !== s.instanceColor) { d.instanceColor = s.instanceColor; for (const m of [].concat(d.material)) if (m) m.needsUpdate = true; } };   // 🌳 renkler sonradan boyanınca ikinci şehre de geçer (beyaz ağaç kalmasın)
function c2Sync(S, full) {
  const { src, dst, map } = S, col = full || S.k % 30 === 0;
  const A = CA(), cp = G.camera.position, ex = cp.x - A.cx - HD, ez = cp.z - A.cz;   // kamera, ikinci şehrin yerel (dönük) çerçevesinde: (-ex, -ez)
  for (const o of src.children) { let c = map.get(o); if (c === undefined) { c = c2Clone(o); map.set(o, c); if (c) { dst.add(c); let rad = 1e4; try { if (!o.isInstancedMesh && !o.isPoints) { const bx = new T.Box3().setFromObject(o, true), sz = bx.getSize(V2); rad = Number.isFinite(sz.x) ? Math.max(sz.x, sz.y, sz.z) / 2 : 1e4; } } catch (e) {} c.userData.rad = rad; } } if (!c) continue;
    c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); if (!o.matrixAutoUpdate) { c.matrixAutoUpdate = false; c.matrix.copy(o.matrix); }
    const rad = c.userData.rad; c.visible = o.visible && (rad > 22 || Math.hypot(o.position.x + ex, o.position.z + ez) < (rad < 5 ? 240 : 620) + rad);   // 🔭 uzaktaki küçük eşyalar çizilmez
    if (o.isInstancedMesh) { c.count = o.count; if (col) c2Col(o, c); } else if (col && c.userData.c2deep) { const [sA, dA] = c.userData.c2deep; for (let i = 0; i < sA.length && i < dA.length; i++) c2Col(sA[i], dA[i]); } }
  if (full || ++S.k % 90 === 0) for (const [o, c] of map) if (o.parent !== src) { if (c) dst.remove(c); map.delete(o); }
}
function c2Deep(c, near) { const dp = c.userData.c2deep; if (!dp || !near) return; const [sA, dA] = dp; for (let i = 1; i < sA.length; i++) { const s = sA[i], d = dA[i]; if (!d) break; d.position.copy(s.position); d.quaternion.copy(s.quaternion); d.scale.copy(s.scale); d.visible = s.visible; } }
function c2Cars(on) {   // 🚕 şehir trafiği ikinci şehirde de akar (ayna)
  const C = G.CITY, A = CA(); if (!C || !C.cars) return;
  for (const car of C.cars) { let v = H2B.cc.get(car); if (!v) { const d = c2Clone(car.g); if (!d) continue; G.scene.add(d); v = { d, o: null }; H2B.cc.set(car, v); const so = car.g.userData && car.g.userData.obs; if (so) { v.o = mirObs(so); H2B.carObs.push(v.o); } }
    const s = car.g, d = v.d; d.visible = on && s.visible && !!s.parent; if (!d.visible) continue; d.position.set(2 * A.cx + HD - s.position.x, s.position.y, 2 * A.cz - s.position.z); d.quaternion.copy(QPI).multiply(s.quaternion); d.scale.copy(s.scale); c2Deep(d, true); }
  if (++H2B.chk % 60 === 0) { for (const [car, v] of H2B.cc) if (C.cars.indexOf(car) < 0) { G.scene.remove(v.d); H2B.cc.delete(car); const i = H2B.carObs.indexOf(v.o); if (i >= 0) H2B.carObs.splice(i, 1); }
    const ob = G.obstacles; if (C.obsIn) { for (const o of H2B.carObs) if (ob.indexOf(o) < 0) ob.push(o); } }
}
// 💥 yıkılan köprü parçası: tabliye kopar, beton parçaları düşer, toz kalkar
function brkSeg(r, sg, at) {
  if (sg.broken) return; sg.broken = true; for (const m of sg.m) m.visible = false; for (let i = sg.i0; i < sg.i1; i++) r.bad[i] = 1;
  const par = r.par || K.g, geo = DS.debG || (DS.debG = new T.BoxGeometry(1, 1, 1)), mat = DS.debM || (DS.debM = M(0xa7a196, { roughness: .95, flatShading: true }));
  for (let k = 0; k < 7; k++) { const u = (k + .5) / 7, i = Math.min(r.pts.length - 1, Math.round(sg.i0 + (sg.i1 - sg.i0) * u)), p = r.pts[i], m = new T.Mesh(geo, mat); m.scale.set(RR(2.5, sg.w * .6), RR(.7, 1.1), RR(2.5, 4.5)); m.position.set(p.x + RR(-2, 2), p.y - .3, p.z + RR(-2, 2)); m.rotation.set(rr(), rr() * 6, rr()); m.castShadow = true; m.userData.chunk = false; par.add(m);
    H2B.deb.push({ m, par, v: new T.Vector3(RR(-3, 3), RR(-1, 3), RR(-3, 3)), w: new T.Vector3(RR(-2, 2), RR(-2, 2), RR(-2, 2)), t: 0, rest: false }); }
  while (H2B.deb.length > 170) { const d = H2B.deb.shift(); d.par.remove(d.m); }
  const A = CA(); let wx = A.cx + sg.x, wz = A.cz + sg.z; if (at && r.mir && at.x - A.cx > HMID) { wx = 2 * A.cx + HD - wx; wz = 2 * A.cz - wz; }
  try { for (let k = 0; k < 14; k++) G.spawnDust(wx + RR(-8, 8), sg.y + RR(-1, 2), wz + RR(-8, 8), 3 + rr() * 2, 2.4, RR(-3, 3), RR(-3, 3), 0xa59c8e); } catch (e) {}
  try { G.play('boom', { gain: .9 }); setTimeout(() => G.play('crack', { gain: .8 }), 140); G.shake = Math.max(G.shake || 0, .5); } catch (e) {}
}
function brkAt(p, R, pow = 1) {   // fırlatılan parça / lazer / patlama / dev adımı köprüye ya da binaya değerse
  if (!p) return; const A = CA();
  { let x = p.x - A.cx, z = p.z - A.cz; if (x > HMID) { x = HD - x; z = -z; } for (const B of K.brkB) { if (B.broken) continue; if (Math.abs(x - B.x) < B.hx + R && Math.abs(z - B.z) < B.hz + R && p.y < B.h + R) { B.hp = (B.hp == null ? 1.6 : B.hp) - pow; if (B.hp <= 0) brkBld(B, p); } } }
  if (!H2B.brk.length) return;
  for (const r of H2B.brk) { let x = p.x - A.cx, z = p.z - A.cz; if (r.mir && x > HMID) { x = HD - x; z = -z; } if (r.bb && (x < r.bb[0] - R || x > r.bb[1] + R || z < r.bb[2] - R || z > r.bb[3] + R)) continue;
    for (const sg of r.segs) { if (sg.broken || !sg.hi) continue; if (Math.hypot(x - sg.x, z - sg.z) < R + sg.half && Math.abs(p.y - sg.y) < R + 3) { sg.hp -= pow; if (sg.hp <= 0) brkSeg(r, sg, p); } } }
}
function brkRepair() { try { brkBldRepair(); } catch (e) {} for (const r of H2B.brk) { r.bad.fill(0); for (const sg of r.segs) { sg.broken = false; sg.hp = 1; for (const m of sg.m) m.visible = true; } } for (const d of H2B.deb) d.par.remove(d.m); H2B.deb.length = 0; }
function brkTick(dt) {
  if (!G.giant) return; const S = G.giantS || 1; if (S < 2.2) return; const A = CA(), P = G.player.position, V = G.vel, mv = V ? Math.hypot(V.x, V.z) : 0;
  { let x = P.x - A.cx, z = P.z - A.cz; if (x > HMID) { x = HD - x; z = -z; } for (const B of K.brkB) { if (B.broken) continue; const dx = Math.abs(x - B.x), dz = Math.abs(z - B.z), pad = S * .3;
      if (dx > B.hx + pad || dz > B.hz + pad) continue; const inside = dx < B.hx && dz < B.hz && P.y < B.h - .5, body = P.y < B.h && P.y + 1.7 * S > B.h * .3, roof = Math.abs(P.y - B.h) < 1.5 && S > 6;
      if (inside || (body && mv > .5)) brkBld(B, P); else if (roof) { B.hp = (B.hp == null ? 1 : B.hp) - dt * 1.2; if (B.hp <= 0) brkBld(B, P); } } }
  if (S < 4.5) return;
  for (const r of H2B.brk) { let x = P.x - A.cx, z = P.z - A.cz; if (r.mir && x > HMID) { x = HD - x; z = -z; } if (r.bb && (x < r.bb[0] - 60 || x > r.bb[1] + 60 || z < r.bb[2] - 60 || z > r.bb[3] + 60)) continue;
    for (const sg of r.segs) { if (sg.broken || !sg.hi) continue; const d = Math.hypot(x - sg.x, z - sg.z); if (d > sg.half + sg.w / 2 + S * .32) continue;
      const body = sg.y > P.y + .4 && sg.y < P.y + 1.7 * S, top = Math.abs(P.y - sg.y) < 1.3 && S > 7;
      if (body && mv > .5) { sg.hp = 0; brkSeg(r, sg, P); } else if (top) { sg.hp -= dt * 1.4; if (sg.hp <= 0) brkSeg(r, sg, P); } } }
}
function h2DebTick(dt) {
  for (const d of H2B.deb) { d.t += dt; if (d.rest) continue; d.v.y -= 24 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt; d.m.rotation.z += d.w.z * dt;
    const q = d.m.position, gy = d.par === H2B.g ? -chDepth(q.x, q.z) + .3 : (Math.hypot(q.x, q.z) > 490 ? Math.max(0, mh(q.x, q.z)) : 0) + .35; if (q.y < gy) { q.y = gy; if (Math.abs(d.v.y) < 3) { d.rest = true; } else { d.v.y *= -.25; d.v.x *= .5; d.v.z *= .5; d.w.multiplyScalar(.5); } } }
}
function h2Tick(dt) {
  if (!H2B.built) return; const A = CA(), cam = G.camera, cp = cam.position, cf = cam.far || 400; H2B.g.visible = true;
  const dc = Math.hypot(cp.x - A.cx - HD, cp.z - A.cz), vC = dc < cf + 800, vK = dc < cf + 2200;
  if (H2B.c2c) { H2B.c2c.dst.visible = vC; if (vC) c2Sync(H2B.c2c); }
  if (H2B.c2k) { H2B.c2k.dst.visible = vK; if (vK) { c2Sync(H2B.c2k); const P = G.player.position; if (dc < 900) for (const n of K.npcs) { if (n.h.parent !== K.g) continue; const c = H2B.c2k.map.get(n.h); if (c) c2Deep(c, Math.hypot(A.cx + HD - n.h.position.x - P.x, A.cz - n.h.position.z - P.z) < 120); } } }
  c2Cars(vC);
  const lx = cp.x - A.cx, lz = cp.z - A.cz, t = K.U.t.value;
  if (H2B.wat && Math.abs(lx - HMID) < cf + 250 && Math.abs(lz) < HZL + cf) { const p = H2B.wat.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sin(x * .07 + t * 1.2) * .16 + Math.cos(z * .05 + t * .9) * .12); } p.needsUpdate = true; }
  // 🫧 suyun altında / tüpün içinde: mavi sis
  { const inTube = lx > TW.p0 - 6 && lx < TW.p1 + 6 && Math.abs(lz) < 7.2 && cp.y < twFloor(lx) + 8.3 && cp.y < -1.5, inW = chDepth(lx, lz) > .8 && cp.y < .1 && !inTube, sc = G.scene;
    if (inTube || inW) { if (!H2B.fs) H2B.fs = { c: sc.fog.color.clone(), b: sc.background && sc.background.isColor ? sc.background.clone() : null }; const col = inW ? 0x0b4a68 : 0x2a86a6; sc.fog.color.setHex(col); sc.fog.near = inW ? 1 : 8; sc.fog.far = inW ? 48 : 150; if (sc.background && sc.background.isColor) sc.background.setHex(col); }
    else if (H2B.fs) { sc.fog.color.copy(H2B.fs.c); if (H2B.fs.b && sc.background && sc.background.isColor) sc.background.copy(H2B.fs.b); H2B.fs = null; } }
  brkTick(dt); h2DebTick(dt);
  if (H2B.fish) { const F = H2B.fish, on = Math.abs(lx - HMID) < 260 && Math.abs(lz) < 300 && cp.y < 30; F.m.visible = on; if (on) { for (let i = 0; i < F.d.length; i++) { const f = F.d[i], a = f.ph + t * f.w; dmy.position.set(f.cx + Math.cos(a) * f.r, f.y + Math.sin(t * 1.3 + i) * .4, f.cz + Math.sin(a) * f.r); dmy.rotation.set(0, -a - (f.w > 0 ? Math.PI / 2 : -Math.PI / 2), Math.sin(t * 8 + i) * .15); dmy.scale.setScalar(1); dmy.updateMatrix(); F.m.setMatrixAt(i, dmy.matrix); } F.m.instanceMatrix.needsUpdate = true; } }
  for (const c of H2B.cars) { const ah = c.s + c.dir * 9; if (c.r.bad && badAt(c.r, ah)) { if (badAt(c.r, c.s)) c.g.visible = false; continue; } c.s += c.dir * c.sp * dt; if (c.s > c.r.len) c.s -= c.r.len; if (c.s < 0) c.s += c.r.len; const p = roadAt(c.r, c.s, V1), nx = Math.cos(p.dir), nz = -Math.sin(p.dir); c.g.position.set(p.x + nx * c.off, p.y + .05, p.z + nz * c.off); c.g.rotation.y = p.dir + (c.dir < 0 ? Math.PI : 0); c.g.visible = c.s > 8 && c.s < c.r.len - 8; }
}
/* ---------- 🧬 HAYAT MODU YERLERİ: okul kampüsü, üniversite, market, AVM, otel + havuz + iskele + tur teknesi (hepsi dev iken yıkılabilir) ---------- */
const BKL = i => -245 + 70 * i;   // (BK aşağıda tanımlı; burada erken lazım)
const LIFE = { school: { x: BKL(6), z: BKL(5), door: { x: BKL(6) - 27, z: BKL(5) } }, market: { x: BKL(2), z: BKL(6), door: { x: BKL(2), z: BKL(6) - 6 } }, avm: { x: BKL(6), z: BKL(1), door: { x: BKL(6), z: BKL(1) + 16 } },
  uni: { x: -420, z: 145, door: { x: -420, z: 44 } }, hotel: { x: 335, z: 314, door: { x: 335, z: 300 } }, pier: { x: 335, z: 426 }, track: { x: -420, z: 205 }, R: [], boat: null };
const lifeR = (x, z) => LIFE.R.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]);
function facadeTex(cols, rows, wall, win, frame, door) {
  return canvasTex(256, 256, (g, W, H) => { g.fillStyle = wall; g.fillRect(0, 0, W, H); const cw = W / cols, rh = H / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (door && r === rows - 1 && Math.abs(c - (cols - 1) / 2) < .6) { g.fillStyle = '#5d4037'; g.fillRect(c * cw + cw * .2, r * rh + rh * .25, cw * .6, rh * .75); continue; }
      g.fillStyle = frame; g.fillRect(c * cw + cw * .14, r * rh + rh * .2, cw * .72, rh * .6); g.fillStyle = win; g.fillRect(c * cw + cw * .19, r * rh + rh * .25, cw * .62, rh * .5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(c * cw + cw * .2, r * rh + rh * .26, cw * .2, rh * .2); }
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let r = 1; r < rows; r++) g.fillRect(0, r * rh - 1, W, 2); });
}
function lbld(w, h, d, x, z, tex, roof, par, name) {   // pencereli bina kutusu + çatı + engel, yıkılabilir listeye yazılır
  const side = new T.MeshStandardMaterial({ map: tex, roughness: .8 }), top = M(roof || 0x9e9e9e, { roughness: .9 }), m = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, top, top, side, side]);
  m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; (par || K.g).add(m); const o = obsBox(x, z, w / 2, d / 2, h, 0, true);
  const B = { ms: [m], x, z, hx: w / 2, hz: d / 2, h, col: (tex && tex.userData && tex.userData.col) || 0xd7ccc8, obs: [o], broken: false, name }; K.brkB.push(B); return B;
}
function lifePlaces() {
  const conc = M(0xd8d4cc, { roughness: .9 }), metal = M(0x90a4ae, { metalness: .6, roughness: .35 }), glass = new T.MeshStandardMaterial({ color: 0x9fd3f0, roughness: .08, metalness: .5, transparent: true, opacity: .55 }), red = M(0xd32f2f), white = M(0xfafafa), grass = M(0x6aa84f, { roughness: 1 });
  const sign = (t, bg, fg, w, h, x, y, z, ry = 0, par) => { const s = label(t, bg, fg, w, h); s.position.set(x, y, z); s.rotation.y = ry; (par || K.g).add(s); return s; };
  const flag = (x, z, h = 12) => { box(.14, h, .14, metal, x, h / 2, z); const ft = canvasTex(192, 128, (g, W, H) => { g.fillStyle = '#e30a17'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.beginPath(); g.arc(W * .37, H / 2, H * .25, 0, 6.283); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(W * .42, H / 2, H * .2, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(W * .58, H / 2); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? H * .055 : H * .125; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); });
    const f = new T.Mesh(new T.PlaneGeometry(2.4, 1.6, 8, 1), new T.MeshStandardMaterial({ map: ft, side: T.DoubleSide, roughness: .8 })); f.position.set(x + 1.27, h - .9, z); K.g.add(f); K.anim.push(t => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 1.2) / 2.4; p.setZ(i, Math.sin(t * 5 + u * 5) * .12 * u); } p.needsUpdate = true; }); };
  const kid = (x, z, ry, pose) => { const n = stick(viv(), x, 0, z, ry, null, pose || 'stand'); n.h.scale.setScalar(.66); n.r.noTalk = true; n.kid = true; return n; };
  const ppl = (x, z, ry, pose, col) => { const n = stick(col != null ? col : viv(), x, 0, z, ry, null, pose || 'stand'); n.r.noTalk = true; return n; };
  // 🏫 okul kampüsü: ilk-ortaokul + lise, bahçe, bayrak direği, basket potası, okul servisi
  { const S = LIFE.school, x0 = S.x, z0 = S.z; LIFE.R.push([x0 - 30, x0 + 30, z0 - 30, z0 + 30]);
    box(56, .06, 56, M(0xbdbab3, { roughness: .95 }), x0, .03, z0); for (const [a, b, w, d] of [[0, 27.6, 56, .4], [0, -27.6, 56, .4], [27.6, 0, .4, 56], [-27.6, -16, .4, 24], [-27.6, 16, .4, 24]]) { box(w, .7, d, conc, x0 + a, .35, z0 + b); box(w, .05, d, metal, x0 + a, 1.6, z0 + b); }
    for (let k = -26; k <= 26; k += 4) for (const [a, b] of [[k, 27.6], [k, -27.6], [27.6, k]]) box(.06, 1.6, .06, metal, x0 + a, .8, z0 + b);
    const t1 = facadeTex(10, 3, '#f4e3c3', '#4a7fb0', '#ffffff', true); t1.userData.col = 0xf4e3c3; t1.wrapS = T.RepeatWrapping;
    lbld(14, 12.6, 46, x0 + 19, z0 + 2, t1, 0xb5452f, null, 'okul'); sign('🏫 SFT CUMHURİYET İLK-ORTAOKULU', '#c62828', '#ffffff', 26, 2.4, x0 + 11.9, 10, z0 + 2, -Math.PI / 2);
    const t2 = facadeTex(9, 4, '#e3ecf3', '#35607f', '#fafafa', true); t2.userData.col = 0xe3ecf3; lbld(30, 16.8, 12, x0 - 6, z0 - 20, t2, 0x607d8b, null, 'lise'); sign('🎓 SFT LİSESİ', '#1565c0', '#ffffff', 16, 2.2, x0 - 6, 14, z0 - 13.9);
    box(6, .3, 4, white, x0 + 10.5, 3.6, z0 + 2); for (const s of [-1.6, 1.6]) box(.2, 3.6, .2, white, x0 + 8, 1.8, z0 + 2 + s);   // giriş saçağı
    flag(x0 - 18, z0 + 12); box(1.4, .6, 1.4, conc, x0 - 18, .3, z0 + 12);
    box(17, .02, 10, M(0xd17b45, { roughness: .9 }), x0 - 6, .07, z0 + 10); for (const s of [-1, 1]) { box(.14, 3.2, .14, metal, x0 - 6 + s * 7.6, 1.6, z0 + 10); box(.06, 1, 1.4, white, x0 - 6 + s * 7.4, 3.2, z0 + 10); const hoop = new T.Mesh(new T.TorusGeometry(.24, .02, 6, 14), M(0xff6d00)); hoop.rotation.x = Math.PI / 2; hoop.position.set(x0 - 6 + s * 7.05, 2.95, z0 + 10); K.g.add(hoop); }
    const bus = truckMesh(0xfbc02d, 'bus'); bus.position.set(x0 - 33, 0, z0 - 18); bus.rotation.y = 0; K.g.add(bus);
    for (let k = 0; k < 10; k++) kid(x0 - 14 + (k % 5) * 3.4, z0 + 4 + Math.floor(k / 5) * 7 + rr() * 2, rr() * 6.28, k % 3 ? 'stand' : 'walk');
    ppl(x0 - 24, z0 + 1.6, -Math.PI / 2, 'stand', 0x37474f);   // nöbetçi öğretmen
    for (const [a, b] of [[-22, -8], [-22, 22], [4, 24]]) { box(1.8, .45, .5, M(0x8d6e4f), x0 + a, .45, z0 + b); } }
  // 🛒 market: cam vitrin, otopark, alışveriş arabaları, poşetli müşteriler
  { const S = LIFE.market, x0 = S.x, z0 = S.z; LIFE.R.push([x0 - 30, x0 + 30, z0 - 30, z0 + 30]);
    box(56, .06, 56, M(0x5f6368, { roughness: .9 }), x0, .03, z0); for (let k = -20; k <= 20; k += 5) box(.16, .02, 5, white, x0 + k, .07, z0 - 18);
    const t = facadeTex(1, 1, '#f5f5f5', '#f5f5f5', '#f5f5f5', false); t.userData.col = 0xeeeeee; const B = lbld(40, 7, 24, x0, z0 + 12, t, 0x9e9e9e, null, 'market');
    const gl = box(36, 4.4, .2, glass, x0, 2.3, z0 - .1); B.ms.push(gl); const sb = box(40.4, 1.6, .5, red, x0, 6.4, z0 - .2); B.ms.push(sb); B.ms.push(sign('🛒 SFT MARKET · 7/24', '#ffd600', '#c62828', 18, 1.5, x0, 6.4, z0 - .5));
    for (let k = 0; k < 6; k++) { const c = makeCar(viv(), pick(['sedan', 'hatch', 'suv']), true); c.position.set(x0 - 17.5 + k * 7, 0, z0 - 18); c.rotation.y = Math.PI; K.g.add(c); K.parked.push({ g: c, o: obsBox(x0 - 17.5 + k * 7, z0 - 18, 1.1, 2.3, 1.6) }); }
    for (let k = 0; k < 5; k++) { const cg = new T.Group(); cg.position.set(x0 + 14 + k * .7, 0, z0 - 3); K.g.add(cg); box(.6, .5, .9, metal, 0, .7, 0, cg); box(.04, .45, .04, metal, -.25, .25, .4, cg); box(.04, .45, .04, metal, .25, .25, .4, cg); }
    { const IN = new T.Group(); IN.visible = false; K.g.add(IN); const W = 40, D = 24, H = 7, cx = x0, cz = z0 + 12, wm = new T.MeshStandardMaterial({ map: t, roughness: .8 });   // 🦖 çatısı sökülünce görünen iç: raflar, ürünler, dolaplar, kasalar
      box(W, H, .4, wm, cx, H / 2, cz + D / 2 - .2, IN); box(.4, H, D, wm, cx - W / 2 + .2, H / 2, cz, IN); box(.4, H, D, wm, cx + W / 2 - .2, H / 2, cz, IN); box(W, H - 4.4, .4, wm, cx, H - (H - 4.4) / 2, cz - D / 2 + .2, IN);
      box(W - .8, .1, D - .8, M(0xe8e4dc, { roughness: .5 }), cx, .08, cz, IN); const sh = M(0xb0bec5, { metalness: .4, roughness: .5 }), N = 6 * 2 * 3 * 24, pg = new T.BoxGeometry(.34, .42, .3), pm = new T.MeshStandardMaterial({ roughness: .6 }), PI2 = new T.InstancedMesh(pg, pm, N); PI2.castShadow = true; IN.add(PI2);
      const q = new T.Matrix4(), pc = [0xe53935, 0xfdd835, 0x43a047, 0x1e88e5, 0xfb8c00, 0x8e24aa, 0xffffff, 0x6d4c41, 0x00acc1, 0xf06292], cc = new T.Color(); let ii = 0;
      for (let r = 0; r < 6; r++) { const sx = cx - 15 + r * 6; box(1.3, 2.3, 13, sh, sx, 1.15, cz + 1.5, IN); for (let lv = 0; lv < 3; lv++) box(1.7, .05, 13, sh, sx, .45 + lv * .72, cz + 1.5, IN);
        for (const sd of [-1, 1]) for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 24; k++) { q.makeTranslation(sx + sd * .62, .7 + lv * .72, cz - 4.2 + k * .5); PI2.setMatrixAt(ii, q); PI2.setColorAt(ii, cc.setHex(pc[(r * 3 + lv + (k >> 2)) % pc.length])); ii++; } }
      PI2.instanceMatrix.needsUpdate = true; if (PI2.instanceColor) PI2.instanceColor.needsUpdate = true;
      box(36, 2.4, 1, new T.MeshStandardMaterial({ color: 0xbbdefb, roughness: .1, metalness: .3, transparent: true, opacity: .75 }), cx, 1.2, cz + D / 2 - 1, IN); box(36, .3, 1.1, M(0x1565c0), cx, 2.5, cz + D / 2 - 1, IN);
      for (let k = 0; k < 3; k++) { box(2.6, 1, 1, M(0x37474f), cx - 10 + k * 6, .5, cz - D / 2 + 3, IN); box(.5, .4, .1, M(0x212121), cx - 10 + k * 6, 1.25, cz - D / 2 + 3, IN); }
      const cs = stick(0xc62828, cx - 10, 0, cz - D / 2 + 4.2, Math.PI, IN, 'cashier'); cs.r.noTalk = true;
      const RF = box(W + .3, .45, D + .3, M(0x9e9e9e, { roughness: .9 }), cx, H + .22, cz); RF.visible = false; for (const [a, b] of [[-12, 4], [6, -5], [14, 6]]) box(3, 1.2, 2, metal, a, .8, b, RF);
      LIFE.mk = { B, IN, RF, PI: PI2, N, cx, cz, H, D, st: 0, k: 0, taken: [] }; K.anim.push(() => mkRoofTick()); }
    for (let k = 0; k < 6; k++) { const n = ppl(x0 - 12 + k * 5, z0 - 6 - rr() * 6, rr() * 6.28, 'shop'); n.bag = true; try { for (const s of [1, -1]) { const b = new T.Mesh(new T.BoxGeometry(.32, .38, .16), M(0xffffff, { roughness: .8 })); b.position.set(0, -.55, 0); (s > 0 ? n.r.armR : n.r.armL).el.add(b); } } catch (e) {} } }
  // 🛍️ AVM: cam atriyum, dev tabela, mağaza afişleri, fıskiye
  { const S = LIFE.avm, x0 = S.x, z0 = S.z; LIFE.R.push([x0 - 30, x0 + 30, z0 - 30, z0 + 30]);
    box(56, .06, 56, M(0xd9d4ca, { roughness: .6 }), x0, .03, z0); const t = facadeTex(6, 3, '#eceff1', '#90a4ae', '#cfd8dc', false); t.userData.col = 0xeceff1;
    const B = lbld(50, 17, 34, x0, z0 - 8, t, 0xb0bec5, null, 'avm'); const at = box(18, 15, .3, glass, x0, 7.5, z0 + 9.2); B.ms.push(at);
    B.ms.push(sign('🛍️ SFT AVM', '#6a1b9a', '#ffffff', 20, 3, x0, 14.5, z0 + 9.5)); for (const [k, txt, c] of [[-17, '👗 MODA', '#ad1457'], [-9, '💍 KUYUMCU', '#ff8f00'], [9, '📱 TEKNO', '#1565c0'], [17, '🧸 OYUNCAK', '#2e7d32']]) B.ms.push(sign(txt, c, '#ffffff', 6.4, 1.6, x0 + k, 4.2, z0 + 9.25));
    const fo = new T.Mesh(new T.CylinderGeometry(3, 3.2, .6, 24), conc); fo.position.set(x0, .3, z0 + 18); K.g.add(fo); const fw = new T.Mesh(new T.CylinderGeometry(2.7, 2.7, .1, 24), M(0x4fc3f7, { roughness: .1 })); fw.position.set(x0, .58, z0 + 18); K.g.add(fw);
    for (let k = 0; k < 8; k++) { const n = ppl(x0 - 18 + k * 5, z0 + 13 + rr() * 9, rr() * 6.28, k % 2 ? 'shop' : 'stand'); if (k % 2) try { const b = new T.Mesh(new T.BoxGeometry(.36, .42, .14), M([0xec407a, 0x7e57c2, 0xffca28][k % 3])); b.position.set(0, -.55, 0); n.r.armR.el.add(b); } catch (e) {} } }
  // 🎓 SFT Üniversitesi: kapı, rektörlük (sütunlu), fakülteler, kütüphane, koşu pisti ve futbol sahası
  { const S = LIFE.uni, x0 = S.x, z0 = S.z; LIFE.R.push([x0 - 125, x0 + 125, z0 - 105, z0 + 108]);
    box(240, .05, 200, grass, x0, .025, z0 + 2); box(8, .06, 200, M(0xcfc8b8), x0, .055, z0 + 2); box(200, .06, 6, M(0xcfc8b8), x0, .057, z0 - 40);
    for (const s of [-1, 1]) box(1.6, 8, 1.6, M(0xb0a48c), x0 + s * 7, 4, z0 - 100); box(16, 1.4, 1.8, M(0xb0a48c), x0, 8.4, z0 - 100); sign('🎓 SFT ÜNİVERSİTESİ', '#0d47a1', '#ffffff', 14, 1.6, x0, 8.4, z0 - 101);
    const tR = facadeTex(7, 3, '#efe6d2', '#3c5a70', '#ffffff', true); tR.userData.col = 0xefe6d2; const BR = lbld(44, 15, 20, x0, z0 - 62, tR, 0x8d6e63, null, 'rektörlük');
    for (let k = -18; k <= 18; k += 4.5) BR.ms.push(box(1.1, 13, 1.1, white, x0 + k, 6.5, z0 - 51.2)); const ped = new T.Mesh(new T.CylinderGeometry(0, 1, 1, 3, 1).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), white); ped.scale.set(46, 3.6, 2.4); ped.position.set(x0, 15.6, z0 - 51.5); K.g.add(ped); BR.ms.push(ped);
    BR.ms.push(sign('REKTÖRLÜK', '#5d4037', '#ffffff', 10, 1.3, x0, 13.2, z0 - 50.5));
    for (const [dx, nm, c] of [[-80, '🏥 TIP FAKÜLTESİ', '#c62828'], [-48, '💻 MÜHENDİSLİK', '#1565c0'], [48, '⚖️ HUKUK FAKÜLTESİ', '#4e342e'], [80, '📚 EĞİTİM FAKÜLTESİ', '#2e7d32']]) { const tf = facadeTex(6, 4, '#e8e2d6', '#3a5874', '#fafafa', true); tf.userData.col = 0xe8e2d6; lbld(26, 16, 18, x0 + dx, z0 - 10, tf, 0x795548, null, nm); sign(nm, c, '#ffffff', 16, 1.8, x0 + dx, 13, z0 - .9); }
    const lib = new T.Mesh(new T.CylinderGeometry(11, 11, 12, 28), glass); lib.position.set(x0, 6, z0 - 10); K.g.add(lib); const lr = new T.Mesh(new T.CylinderGeometry(11.6, 11.6, .8, 28), white); lr.position.set(x0, 12.3, z0 - 10); K.g.add(lr); obsCyl(x0, z0 - 10, 11, 12);
    K.brkB.push({ ms: [lib, lr], x: x0, z: z0 - 10, hx: 11, hz: 11, h: 12, col: 0x9fd3f0, obs: [K.obs[K.obs.length - 1]], broken: false, name: 'kütüphane' }); sign('📖 KÜTÜPHANE', '#263238', '#ffffff', 10, 1.4, x0, 13.4, z0 + 1.5);
    // 🏃 koşu pisti (kırmızı oval) + futbol sahası
    const T0 = LIFE.track, tp = []; for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2; tp.push({ x: T0.x + Math.cos(t) * 52, z: T0.z + Math.sin(t) * 30, y: 0 }); } K.g.add(ribbon(tp, 7, M(0xc0392b, { roughness: .9 }), .06));
    box(80, .03, 44, M(0x4caf50, { roughness: 1 }), T0.x, .07, T0.z); box(.3, .02, 44, white, T0.x, .09, T0.z); const cc = new T.Mesh(new T.RingGeometry(6, 6.3, 32).rotateX(-Math.PI / 2), white); cc.position.set(T0.x, .1, T0.z); K.g.add(cc);
    for (const s of [-1, 1]) { const gl = new T.Group(); gl.position.set(T0.x + s * 39, 0, T0.z); K.g.add(gl); box(.15, 2.4, .15, white, 0, 1.2, -3.6, gl); box(.15, 2.4, .15, white, 0, 1.2, 3.6, gl); box(.15, .15, 7.4, white, 0, 2.4, 0, gl); }
    for (let k = 0; k < 14; k++) ppl(x0 - 60 + rr() * 120, z0 - 35 + rr() * 30, rr() * 6.28, k % 3 ? 'walk' : 'stand');
    for (let k = 0; k < 6; k++) ppl(T0.x - 30 + k * 12, T0.z + (k % 2 ? 6 : -6), rr() * 6.28, 'walk', 0xff7043);
    for (let k = 0; k < 18; k++) { const x = x0 - 110 + rr() * 220, z = z0 - 95 + rr() * 60; if (Math.abs(x - x0) < 14) continue; const tr = new T.Group(); tr.position.set(x, 0, z); K.g.add(tr); box(.35, 2.4, .35, M(0x6d4c41), 0, 1.2, 0, tr); const cr = new T.Mesh(new T.IcosahedronGeometry(1.8, 0), M(0x4f8a35, { flatShading: true })); cr.position.y = 3.4; tr.add(cr); obsCyl(x, z, .4, 3); } }
  // 🏨 otel + havuz + şezlonglar + iskele + tur teknesi
  { const S = LIFE.hotel, x0 = S.x, z0 = S.z; LIFE.R.push([x0 - 30, x0 + 30, z0 - 28, z0 + 40]);
    const t = facadeTex(8, 6, '#fff8ee', '#5aa0c8', '#e0d6c4', true); t.userData.col = 0xfff8ee; const B = lbld(46, 21, 16, x0, z0, t, 0xd7ccc8, null, 'otel');
    for (let f = 1; f < 6; f++) B.ms.push(box(46.6, .22, 1.4, white, x0, f * 3.5, z0 + 8.6)); B.ms.push(sign('🏨 SFT OTEL ★★★★★', '#00695c', '#ffffff', 22, 2.6, x0, 22.6, z0)); B.ms.push(sign('🏨 SFT OTEL', '#00695c', '#ffffff', 12, 1.6, x0, 4.2, z0 - 8.2, Math.PI));
    box(22, .4, 10, M(0xeceff1), x0 - 8, .2, z0 + 20); const pool = box(19, .1, 7.4, M(0x29b6f6, { roughness: .05, metalness: .2 }), x0 - 8, .42, z0 + 20);
    for (let k = 0; k < 5; k++) { box(.8, .25, 1.9, M(0xffffff), x0 + 7 + k * 2.4, .35, z0 + 18); const um = new T.Mesh(new T.ConeGeometry(1.3, .6, 8), M([0xff7043, 0x26a69a, 0xffca28][k % 3])); um.position.set(x0 + 7 + k * 2.4, 2.4, z0 + 19.6); K.g.add(um); box(.05, 2.2, .05, white, x0 + 7 + k * 2.4, 1.1, z0 + 19.6); }
    for (let k = 0; k < 4; k++) ppl(x0 - 14 + k * 5, z0 + 25, Math.PI, k % 2 ? 'stand' : 'walk');
    // iskele (tahta) — denize uzanır
    const P0 = LIFE.pier, wood = M(0x9c7a55, { roughness: .9 }); box(4, .3, 82, wood, P0.x, .55, P0.z + 36 - 41 + 4); for (let k = 0; k <= 80; k += 8) for (const s of [-1.8, 1.8]) box(.3, 3, .3, wood, P0.x + s, -.8, P0.z - 4 + k);
    sign('🛥️ TEKNE TURU · SFT Mavi Tur', '#01579b', '#ffffff', 9, 1.3, P0.x, 3, P0.z - 6, Math.PI); box(.14, 3, .14, metal, P0.x - 3, 1.5, P0.z - 6); box(.14, 3, .14, metal, P0.x + 3, 1.5, P0.z - 6);
    LIFE.pierRoad = addRoad(dense([{ x: P0.x, z: P0.z - 6, y: .7 }, { x: P0.x, z: P0.z + 78, y: .7 }], 2), 4.2, true);
    // ⛵ tur teknesi: iskelede bekler, sonra koyda tur atar
    const bt = new T.Group(); K.g.add(bt); const hullS = new T.Shape(); hullS.moveTo(-2.4, -6); hullS.lineTo(2.4, -6); hullS.lineTo(2.6, 3); hullS.quadraticCurveTo(0, 8.2, -2.6, 3); hullS.lineTo(-2.4, -6);
    const hg = new T.ExtrudeGeometry(hullS, { depth: 1.6, bevelEnabled: false }).rotateX(Math.PI / 2); const hull = new T.Mesh(hg, M(0xffffff, { roughness: .5 })); hull.position.y = 1.5; bt.add(hull); box(5.4, .3, 12.4, M(0x1565c0), 0, .2, .8, bt);
    box(4.6, .12, 11, wood, 0, 1.55, .6, bt); box(3.6, 2.2, 4.2, M(0xeceff1), 0, 2.7, -1.4, bt); box(3.8, .2, 4.6, M(0x01579b), 0, 3.9, -1.4, bt); box(3.62, .8, 4.22, glass, 0, 3, -1.4, bt);
    for (const s of [-1, 1]) box(.06, .7, 10, metal, s * 2.3, 1.95, .6, bt); box(.1, 4, .1, metal, 0, 5.8, -1.4, bt); const fl2 = new T.Mesh(new T.PlaneGeometry(1.2, .8), new T.MeshStandardMaterial({ color: 0xe30a17, side: T.DoubleSide })); fl2.position.set(.6, 7.4, -1.4); bt.add(fl2);
    const nm = label('SFT MAVİ TUR', '#ffffff', '#01579b', 3.6, .6); nm.position.set(2.62, 1.2, 0); nm.rotation.y = Math.PI / 2; bt.add(nm); const nm2 = nm.clone(); nm2.position.x = -2.62; nm2.rotation.y = -Math.PI / 2; bt.add(nm2);
    for (let k = 0; k < 5; k++) { const n = stick(viv(), -1.2 + (k % 3) * 1.2, 1.6, 1.8 + Math.floor(k / 3) * 2.4, Math.PI, bt, 'stand'); n.r.noTalk = true; }
    const route = [[335, 432], [230, 500], [40, 538], [-200, 505], [-300, 432], [-120, 398], [140, 404], [335, 432]].map(([x, z]) => new T.Vector3(x, 0, z)), cv = new T.CatmullRomCurve3(route, true, 'catmullrom', .2);
    LIFE.boat = { g: bt, cv, len: cv.getLength(), s: 0, wait: 18, state: 'dock', riders: 0 }; bt.position.set(335, 0, 432); }
  K.anim.push(t => lifeBoatTick());
  // 🧱 dev iken yıkılabilir: köy evleri de (her ev ayrı)
}
function lifeBoatTick() {   // tekne: iskelede bekle → turu at → geri dön
  const B = LIFE.boat; if (!B) return; const dt = Math.min(.05, K.dtL || .016);
  if (B.state === 'dock') { B.wait -= dt; B.g.position.set(335, Math.sin(K.U.t.value * 1.4) * .08, 432); B.g.rotation.set(0, Math.PI, Math.sin(K.U.t.value) * .02); if (B.wait <= 0) { B.state = 'tour'; B.s = 0; } return; }
  B.s += dt * 10 / B.len; if (B.s >= 1) { B.state = 'dock'; B.wait = 22; return; }
  const p = B.cv.getPointAt(B.s), q = B.cv.getTangentAt(B.s); B.g.position.set(p.x, Math.sin(K.U.t.value * 1.4) * .12, p.z); B.g.rotation.set(Math.sin(K.U.t.value * .9) * .02, Math.atan2(q.x, q.z), Math.sin(K.U.t.value * 1.1) * .03);
}
// 🏪 dev markete gelince çatıyı söker (yana yaslar), alışveriş bitip uzaklaşınca çatı yerine konur
function mkRoofTick() {
  const R = LIFE.mk; if (!R || R.st === 0) return; const dt = Math.min(.05, K.dtL || .016);
  if (R.B.broken) { R.st = 0; R.k = 0; R.IN.visible = false; R.RF.visible = false; return; }
  if (R.st === 1) { R.k = Math.min(1, R.k + dt / 1.5); if (R.k >= 1) R.st = 2; } else if (R.st === 3) { R.k = Math.max(0, R.k - dt / 1.5); if (R.k <= 0) { R.st = 0; R.B.ms[0].visible = true; R.IN.visible = false; R.RF.visible = false; mkRestock(); return; } }
  const k = R.k, e = k * k * (3 - 2 * k), a = -1.22 * e, hz = R.D / 2 + .25;
  R.RF.rotation.set(a, 0, Math.sin(k * Math.PI) * .08); R.RF.position.set(R.cx, (R.H + .22) * (1 - e) + Math.sin(k * Math.PI) * 15 + e * (Math.sin(-a) * hz + .3), R.cz + e * (hz + 1.2 - Math.cos(-a) * hz));
}
function mkRoof(open) {
  const R = LIFE.mk; if (!R || R.B.broken) return false;
  if (open) { if (R.st === 1 || R.st === 2) return false; R.B.ms[0].visible = false; R.IN.visible = true; R.RF.visible = true; R.st = 1; try { G.play('uproot', { gain: .8 }); G.shake = Math.max(G.shake || 0, .25); } catch (e) {}
    try { const A = CA(); for (let i = 0; i < 26; i++) G.spawnDust(A.cx + R.cx + RR(-20, 20), R.H + .5, A.cz + R.cz + RR(-12, 12), .8, 1.4, 0, 0, 0xbdbdbd); } catch (e) {} return true; }
  if (R.st === 0 || R.st === 3) return false; R.st = 3; try { G.play('land', { gain: .6 }); } catch (e) {} return true;
}
function mkTake(n) { const R = LIFE.mk; if (!R) return; const Z = new T.Matrix4().makeScale(0, 0, 0), q = new T.Matrix4(); for (let c = 0; c < n; c++) { const i = (Math.random() * R.N) | 0; if (R.taken.some(x => x[0] === i)) continue; R.PI.getMatrixAt(i, q); R.taken.push([i, q.clone()]); R.PI.setMatrixAt(i, Z); } R.PI.instanceMatrix.needsUpdate = true; }
function mkRestock() { const R = LIFE.mk; if (!R || !R.taken.length) return; for (const [i, q] of R.taken) R.PI.setMatrixAt(i, q); R.taken.length = 0; R.PI.instanceMatrix.needsUpdate = true; }
// 💥 kent binası yıkımı: parça parça kopar, beton blokları düşer, toz kalkar; yakındaki işçiler kaçmış sayılır (kimse ezilmez)
function brkBld(B, at) {
  if (B.broken) return; B.broken = true; for (const m of B.ms) m.visible = false; if (B.inst) { const Z = new T.Matrix4().makeScale(0, 0, 0); B.sv = B.inst.map(([m, i]) => { const q = new T.Matrix4(); m.getMatrixAt(i, q); m.setMatrixAt(i, Z); m.instanceMatrix.needsUpdate = true; return q; }); } for (const o of B.obs) { if (!o) continue; o.pass = true; o._top = o.top; o.top = 0; o._h = o.h; o.h = 0; }
  const geo = DS.debG || (DS.debG = new T.BoxGeometry(1, 1, 1)), mat = M(B.col, { roughness: .95, flatShading: true }), n = Math.min(26, 8 + Math.round((B.hx + B.hz) * .5));
  for (let k = 0; k < n; k++) { const m = new T.Mesh(geo, mat), s = RR(1.2, 3.6); m.scale.set(s, s * RR(.5, 1), s * RR(.6, 1.4)); m.position.set(B.x + RR(-B.hx, B.hx), RR(1, B.h), B.z + RR(-B.hz, B.hz)); m.rotation.set(rr() * 3, rr() * 3, rr() * 3); m.castShadow = true; K.g.add(m);
    H2B.deb.push({ m, par: K.g, v: new T.Vector3((m.position.x - B.x) * RR(.2, .6), RR(-1, 4), (m.position.z - B.z) * RR(.2, .6)), w: new T.Vector3(RR(-3, 3), RR(-3, 3), RR(-3, 3)), t: 0, rest: false }); }
  while (H2B.deb.length > 220) { const d = H2B.deb.shift(); d.par.remove(d.m); }
  const rub = new T.Mesh(new T.ConeGeometry(Math.max(B.hx, B.hz) * .9, Math.min(5, B.h * .25), 7), mat); rub.position.set(B.x, Math.min(5, B.h * .25) / 2 - .2, B.z); rub.scale.z = B.hz / Math.max(B.hx, B.hz); rub.scale.x = B.hx / Math.max(B.hx, B.hz); K.g.add(rub); B.rub = rub;
  for (const w of K.npcs) { if (w.fled || !w.h.visible || w.h.parent !== K.g) continue; if (Math.abs(w.h.position.x - B.x) < B.hx + 8 && Math.abs(w.h.position.z - B.z) < B.hz + 8) { w.fled = true; w.h.visible = false; } }   // önce herkes kaçar
  const A = CA(); let wx = A.cx + B.x, wz = A.cz + B.z; if (at && at.x - A.cx > HMID) { wx = 2 * A.cx + HD - wx; wz = 2 * A.cz - wz; }
  try { for (let k = 0; k < 22; k++) G.spawnDust(wx + RR(-B.hx, B.hx), RR(0, B.h * .6), wz + RR(-B.hz, B.hz), 4 + rr() * 3, 3, RR(-4, 4), RR(-4, 4), 0xb0a796); G.play('boom', { gain: 1 }); setTimeout(() => G.play('crack', { gain: .9 }), 160); setTimeout(() => G.play('creak', { gain: .7 }), 420); G.shake = Math.max(G.shake || 0, .7); } catch (e) {}
  if (B.onBreak) try { B.onBreak(); } catch (e) {}
}
function brkBldRepair() { try { const R = LIFE.mk; if (R && R.st) { R.st = 0; R.k = 0; R.IN.visible = false; R.RF.visible = false; mkRestock(); } } catch (e) {} for (const B of K.brkB) { if (!B.broken) continue; B.broken = false; for (const m of B.ms) m.visible = true; if (B.inst && B.sv) B.inst.forEach(([m, i], k) => { m.setMatrixAt(i, B.sv[k]); m.instanceMatrix.needsUpdate = true; }); B.hp = B.inst ? .5 : null; for (const o of B.obs) if (o) { o.pass = false; o.top = o._top != null ? o._top : o.top; o.h = o._h != null ? o._h : o.h; } if (B.rub) { K.g.remove(B.rub); B.rub = null; } }
  for (const w of K.npcs) if (w.fled) { w.fled = false; w.h.visible = true; } }

/* ---------- 🚀 RTX modu: GitHub'daki ücretsiz (CC0) Kenney 3B modelleri — çöl yol üstü köyü, oto tamirciler, kamp çadırları, kamyonetler ---------- */
const KN = { on: false, M: null, built: false, objs: [], cars: [] };
function kenney(on, Md) { KN.on = !!on; if (Md) KN.M = Md; if (KN.on && KN.M && !KN.built && K.built) buildKenney(); for (const o of KN.objs) o.visible = KN.on; }
function buildKenney() {
  KN.built = true; const Md = KN.M;
  const put = (k, x, z, ry, s, y = 0) => { const src = Md[k]; if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); o.visible = KN.on; K.g.add(o); KN.objs.push(o); return o; };
  // 🏘️ doğu çöl otobanının kenarında küçük bir yol üstü kasabası (iki sıra ev, ortada çeşme)
  const B = ['b_a', 'b_b', 'b_c', 'b_d', 'b_a', 'b_c', 'b_b', 'b_d'], E = DS.S;
  if (E) for (let i = 0; i < 8; i++) { const s = E.len - 1010 + i * 26; const p = roadAt(E, s, V1.clone()), nx = Math.cos(p.dir), nz = -Math.sin(p.dir);
    for (const sd of [-1, 1]) { const x = p.x + nx * 30 * sd, z = p.z + nz * 30 * sd, k = B[(i + (sd > 0 ? 3 : 0)) % B.length], sc = 13 + (i % 3); put(k, x, z, Math.atan2(-nx * sd, -nz * sd), sc); obsBox(x, z, sc * .5, sc * .5, sc * 1.7, 0, true); } }
  if (E) { const p = roadAt(E, E.len - 918, V1.clone()), nx = Math.cos(p.dir), nz = -Math.sin(p.dir); put('fountain', p.x + nx * 52, p.z + nz * 52, 0, 7); for (const o of [-14, 14]) put('trees', p.x + nx * 52 + o, p.z + nz * 52 + o * .3, o, 9); }
  // 🔧 benzinliklerin yanında oto tamirci, 🏍️ park etmiş motorlar
  for (const d of [4, 186, 300]) { const a = d * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), x = ux * (DS.R + 72), z = uz * (DS.R + 72) + 0; put('garage', x, z, Math.atan2(-ux, -uz), 16); obsBox(x, z, 8, 8, 9, 0, true);
    for (let k = 0; k < 2; k++) put('moto', ux * (DS.R + 50) - uz * (8 + k * 2.2), uz * (DS.R + 50) + ux * (8 + k * 2.2), Math.atan2(ux, uz), 1.6, .48); }
  // ⛺ vahalarda kamp çadırları
  for (const [x, z] of [[-540, 170], [-150, 1560], [-330, -585]]) put('tents', x, z, rr() * 6, 1.3);
  // 🛻 çevre yolunda ve doğu otobanında kamyonetler
  const T4 = ['truck_r', 'truck_y', 'truck_g', 'truck_p', 'truck_y', 'truck_r'];
  T4.forEach((k, i) => { const src = Md[k]; if (!src) return; const g = new T.Group(), o = src.clone(true); o.scale.setScalar(1.45); o.position.y = .44; o.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.add(o); g.visible = KN.on; K.g.add(g);
    const r = i < 4 ? DS.ring : DS.S; const c = { g, r, off: (i % 2 ? -1 : 1) * (r === DS.ring ? 6.1 : 2.6), dir: i % 2 ? -1 : 1, s: rr() * r.len, sp: RR(18, 24), rtx: true, open: r !== DS.ring }; DS.cars.push(c); KN.cars.push(c); });
}
function parkNear(wp) {   // 🅿️ yakındaki park etmiş araba (binilebilir)
  { const A = CA(); if (H2B.built && wp.x - A.cx > HMID) wp = new T.Vector3(2 * A.cx + HD - wp.x, wp.y, 2 * A.cz - wp.z); }
  let best = null, bd = 3.4; for (const pk of K.parked) { if (!pk.g.visible) continue; if (!pk.wp) { pk.g.updateWorldMatrix(true, false); pk.wp = pk.g.getWorldPosition(new T.Vector3()); } const d = Math.hypot(pk.wp.x - wp.x, pk.wp.z - wp.z); if (d < bd && Math.abs(pk.wp.y - wp.y) < 2.2) { bd = d; best = pk; } } return best;
}
function parkTake(pk) { pk.g.visible = false; if (pk.o) { pk.o0 = pk.o0 || [pk.o.top, pk.o.h]; pk.o.pass = true; pk.o.top = pk.o.h = 0; } }
function parkPut(pk, wpos, yaw) {   // bıraktığın yerde yeniden park eder
  { const A = CA(); if (H2B.built && wpos.x - A.cx > HMID) { wpos = new T.Vector3(2 * A.cx + HD - wpos.x, wpos.y, 2 * A.cz - wpos.z); yaw += Math.PI; } }
  const par = pk.g.parent; par.updateWorldMatrix(true, false); const lp = par.worldToLocal(wpos.clone()); pk.g.position.copy(lp); const pq = par.getWorldQuaternion(new T.Quaternion()), py = new T.Euler().setFromQuaternion(pq, 'YXZ').y; pk.g.rotation.y = yaw - py; pk.g.visible = true; pk.wp = null;
  if (pk.o) { const A = CA(); pk.o.x = wpos.x; pk.o.z = wpos.z; pk.o.pass = false; if (pk.o0) [pk.o.top, pk.o.h] = pk.o0; }
}
function desertTick(dt) {
  for (const c of DS.cars) { if (c.r.bad && badAt(c.r, c.s + c.dir * 9)) { if (badAt(c.r, c.s)) c.g.visible = false; continue; } c.s += c.dir * c.sp * dt; if (c.s > c.r.len) c.s -= c.r.len; if (c.s < 0) c.s += c.r.len; const p = roadAt(c.r, c.s, V1); const a = p.dir + (c.dir < 0 ? Math.PI : 0), nx = Math.cos(p.dir), nz = -Math.sin(p.dir);
    c.g.position.set(p.x + nx * c.off, p.y + .05, p.z + nz * c.off); c.g.rotation.y = a; c.g.visible = (!c.rtx || KN.on) && (!c.open || (c.s > 35 && c.s < c.r.len - 25)); }
  if (KN.on && KN.M && !KN.built && K.built) buildKenney();   // açık uçlu yolda uçlarda görünmez (kavşakta belirir)
}

/* ---------- 🌳 fıskiyeli park ---------- */
const NW = 900, wPos = new Float32Array(NW * 3).fill(-1e5), wD = [...Array(NW)].map(() => ({ l: 0, v: new T.Vector3() })), wGeo = new T.BufferGeometry(); wGeo.setAttribute('position', new T.BufferAttribute(wPos, 3));
const wPts = new T.Points(wGeo, new T.PointsMaterial({ color: 0xcfefff, size: .32, transparent: true, opacity: .85, depthWrite: false })); wPts.frustumCulled = false;
let wI = 0; function wEmit(x, y, z, vx, vy, vz, l) { const i = wI = (wI + 1) % NW, d = wD[i]; d.l = l; d.v.set(vx, vy, vz); wPos[i * 3] = x; wPos[i * 3 + 1] = y; wPos[i * 3 + 2] = z; }
function fountain(x, z, r, jets) {
  const g = new T.Group(); g.position.set(x, 0, z); K.g.add(g); const st = M(0xd7d2c8, { roughness: .7 });
  const rim = new T.Mesh(new T.TorusGeometry(r, .35, 8, 40).rotateX(Math.PI / 2), st); rim.position.y = .6; g.add(rim); const wall = new T.Mesh(new T.CylinderGeometry(r, r, .6, 40, 1, true), st); wall.position.y = .3; g.add(wall);
  const water = new T.Mesh(new T.CircleGeometry(r - .1, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { t: K.U.t }, transparent: true, vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float t; varying vec2 p; void main(){ float d = length(p); float w = 0.5 + 0.5 * sin(d * 5.0 - t * 4.0) * sin(p.x * 3.0 + t) ; vec3 c = mix(vec3(0.1, 0.45, 0.7), vec3(0.75, 0.95, 1.0), w * 0.6); gl_FragColor = vec4(c, 0.85); }' })); water.position.y = .45; g.add(water);
  const col = new T.Mesh(new T.CylinderGeometry(.35, .6, 1.8, 10), st); col.position.y = .9; g.add(col); const bowl = new T.Mesh(new T.CylinderGeometry(1.4, .5, .4, 16), st); bowl.position.y = 1.9; g.add(bowl);
  const lights = new T.Mesh(new T.TorusGeometry(r - .3, .06, 4, 40).rotateX(Math.PI / 2), GLOW(0x80deea)); lights.position.y = .5; g.add(lights);
  obsCyl(x, z, r + .3, .9); K.fount.push({ x, z, r, jets, ph: rr() * 6 });
}
function park() {   // 🌳 fıskiyeli park artık şehrin içinde (bir blok boşaltıldı)
  const g = new T.Group(); K.g.add(g); const cx = BK(PKB[0]), cz = BK(PKB[1]), H = 27, X0 = cx - H, X1 = cx + H, Z0 = cz - H, Z1 = cz + H;
  box(X1 - X0, .3, Z1 - Z0, M(0x5aa040, { roughness: 1 }), cx, .15, cz, g);   // çimen (kaldırımın üstünde)
  const path = M(0xd9c9a3, { roughness: .95 }); box(X1 - X0, .32, 3.4, path, cx, .16, cz, g); box(3.4, .32, Z1 - Z0, path, cx, .16, cz, g);
  const ring = new T.Mesh(new T.RingGeometry(7.2, 9.6, 40).rotateX(-Math.PI / 2), path); ring.position.set(cx, .33, cz); g.add(ring);
  fountain(cx, cz, 4.8, 8); fountain(cx - 16, cz + 16, 2.6, 4); fountain(cx + 16, cz - 16, 2.6, 4); K.g.add(wPts);
  const trees = []; for (let k = 0; k < 60 && trees.length < 22; k++) { const x = RR(X0 + 3, X1 - 3), z = RR(Z0 + 3, Z1 - 3); if (Math.abs(z - cz) < 4 || Math.abs(x - cx) < 4 || Math.hypot(x - cx, z - cz) < 11 || Math.hypot(x - cx + 16, z - cz - 16) < 5 || Math.hypot(x - cx - 16, z - cz + 16) < 5) continue; trees.push([x, z, RR(.8, 1.25)]); }
  const tk = new T.InstancedMesh(new T.CylinderGeometry(.25, .35, 3, 6), M(0x6d4c41), trees.length), lf = new T.InstancedMesh(new T.IcosahedronGeometry(2.3, 0), M(0x4caf50, { flatShading: true }), trees.length), lf2 = new T.InstancedMesh(new T.IcosahedronGeometry(1.6, 0), M(0xffb7c5, { flatShading: true }), trees.length);
  trees.forEach(([x, z, s], i) => { dmy.rotation.set(0, i, 0); dmy.position.set(x, 1.5 * s, z); dmy.scale.setScalar(s); dmy.updateMatrix(); tk.setMatrixAt(i, dmy.matrix); dmy.position.y = 4.2 * s; dmy.updateMatrix(); lf.setMatrixAt(i, dmy.matrix); dmy.position.y = 5.4 * s; dmy.scale.setScalar(i % 3 ? 0 : s); dmy.updateMatrix(); lf2.setMatrixAt(i, dmy.matrix); obsCyl(x, z, .4, 3); });
  tk.castShadow = lf.castShadow = true; g.add(tk, lf, lf2);
  const fl = [0xff4081, 0xffd740, 0xe040fb, 0xff6e40, 0xffffff]; for (const [bx, bz] of [[cx - 15, cz - 8], [cx + 15, cz + 8], [cx - 8, cz + 15], [cx + 8, cz - 15]]) { box(4, .3, 2, M(0x5d4037), bx, .15, bz, g); for (let j = 0; j < 14; j++) { const f = new T.Mesh(new T.SphereGeometry(.18, 6, 4), M(fl[j % 5])); f.position.set(bx + RR(-1.8, 1.8), .45, bz + RR(-.8, .8)); g.add(f); } }
  const wood = M(0x8d6e63), iron = M(0x37474f, { metalness: .6 });
  [[cx - 6, cz - 10.6, 0], [cx + 6, cz - 10.6, 0], [cx - 6, cz + 10.6, Math.PI], [cx + 6, cz + 10.6, Math.PI], [cx - 10.6, cz + 6, Math.PI / 2], [cx + 10.6, cz - 6, -Math.PI / 2], [cx - 22, cz + 3, Math.PI], [cx + 22, cz - 3, 0]].forEach(([x, z, ry], i) => {
    const b = new T.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); box(2, .1, .5, wood, 0, .5, 0, b); box(2, .5, .08, wood, 0, .85, -.22, b); for (const s2 of [-.85, .85]) box(.08, .5, .5, iron, s2, .25, 0, b); obsBox(x, z, 1, 1, .6);
    if (i < 5) { const n = stick(viv(), x, 0, z, ry, null, 'sit'); n.h.position.set(x + Math.sin(ry) * .05, .02, z + Math.cos(ry) * .05); } });
  for (const [x, z] of [[cx - 24, cz - 2.4], [cx + 24, cz + 2.4], [cx - 2.4, cz - 24], [cx + 2.4, cz + 24], [cx - 12, cz - 2.4], [cx + 12, cz + 2.4], [cx - 2.4, cz + 12], [cx + 2.4, cz - 12]]) lampPost(x, z, 0, g);
  for (let k = 0; k < 4; k++) { const n = stick(viv(), cx + RR(-20, 20), 0, cz, 0, null, 'stroll'); n.path = k % 2 ? [[cx - 24, cz], [cx + 24, cz]] : [[cx, cz - 24], [cx, cz + 24]]; n.pi = k % 2; n.sp = RR(1, 1.4); if (!(k % 2)) n.h.position.set(cx, 0, cz + RR(-20, 20)); }
  const sg = label('🌳 SFT ' + adT('PARKI') + ' · ' + adT('Fıskiyeler'), '#2e7d32', '#ffffff', 8, 1.5); sg.position.set(cx, 3.2, Z1 + .4); g.add(sg); box(.25, 2.5, .25, iron, cx - 3.5, 1.25, Z1 + .3, g); box(.25, 2.5, .25, iron, cx + 3.5, 1.25, Z1 + .3, g);
}
function parkingLot() {   // 🅿️ marketin önündeki açık otopark (şehrin içinde)
  const g = new T.Group(); K.g.add(g); const X = -175, Z = 49; box(50, .06, 22, M(0x34373b, { roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), X, .03, Z, g); const lm = M(0xf5f5f5);
  for (let k = 0; k <= 10; k++) { box(.15, .02, 5, lm, X - 25 + k * 5, .07, Z - 7, g); box(.15, .02, 5, lm, X - 25 + k * 5, .07, Z + 7, g); }
  for (let k = 0; k < 10; k++) for (const [zz, ry] of [[Z - 7, 0], [Z + 7, Math.PI]]) { if (rr() < .45) continue; const c = makeCar(viv(), undefined, true); c.position.set(X - 22.5 + k * 5, 0, zz); c.rotation.y = ry; g.add(c); K.parked.push({ g: c, o: obsBox(X - 22.5 + k * 5, zz, 1, 2.2, 1.5) }); }
  for (let k = 0; k < 3; k++) lampPost(X - 20 + k * 20, Z, 0, g);
  const p = label('🅿️ ' + adT('OTOPARK'), '#1565c0', '#ffffff', 4, 1.2); p.position.set(X - 26, 3, Z); p.rotation.y = Math.PI / 2; g.add(p);
}

/* ---------- 🛒 SFT Market (içine girilir) ---------- */
function market() {
  const cx = -175, cz = 18, W = 34, D = 22, H = 6, g = new T.Group(); g.position.set(cx, 0, cz); K.g.add(g); const roofG = new T.Group(); g.add(roofG);
  const wall = M(0xf5f1e8), glass = new T.MeshStandardMaterial({ color: 0x9fd6ff, transparent: true, opacity: .28, roughness: .05, metalness: .2, depthWrite: false }), frame = M(0x37474f, { metalness: .5 });
  box(W, .06, D, M(0xe9e5dc, { roughness: .4 }), 0, .03, 0, g);
  for (let x = -W / 2 + 1; x < W / 2; x += 2) box(.04, .01, D, M(0xd6d0c4), x, .065, 0, g);
  box(W, H, .4, wall, 0, H / 2, -D / 2, g); obsBox(cx, cz - D / 2, W / 2, .3, H);
  for (const s of [-1, 1]) { box(.4, H, D, wall, s * W / 2, H / 2, 0, g); obsBox(cx + s * W / 2, cz, .3, D / 2, H); }
  for (const [x0, x1] of [[-W / 2, -4], [4, W / 2]]) { const w = x1 - x0, mx = (x0 + x1) / 2; box(w, H - 1, .1, glass, mx, (H - 1) / 2, D / 2, g); box(w, 1, .4, wall, mx, H - .5, D / 2, g); for (let x = x0; x <= x1; x += 3) box(.12, H - 1, .14, frame, x, (H - 1) / 2, D / 2, g); obsBox(cx + mx, cz + D / 2, w / 2, .3, H); }
  box(8, 1, .4, wall, 0, H - .5, D / 2, g);
  const dl = box(4, H - 1, .08, glass, -2, (H - 1) / 2, D / 2 + .1, g), dr = box(4, H - 1, .08, glass, 2, (H - 1) / 2, D / 2 + .1, g); K.doors.push({ l: dl, r: dr, x: cx, z: cz + D / 2, k: 0, w: 2 });
  const roof = box(W + .4, .4, D + .4, M(0xcfd8dc), 0, H + .2, 0, roofG); for (let x = -12; x <= 12; x += 6) for (let z = -7; z <= 7; z += 7) box(3, .05, .6, GLOW(0xffffff), x, H - .05, z, roofG);
  for (const x of [-14, 14]) lampPost(x, D / 2 + 3.5, 0, g);
  const sign = label('🛒 SFT MARKET', '#d50000', '#ffffff', 14, 2.2); sign.position.set(0, H + 1.5, D / 2 + .3); g.add(sign); K.boards.push(sign);
  const aw = box(W, .15, 2.4, M(0xd50000), 0, H - .7, D / 2 + 1.2, g); aw.rotation.x = .12;
  K.cut.push({ x: cx, z: cz, hx: W / 2, hz: D / 2, hide: [roofG], ymax: 99 });
  // 🧃 raflar ve ürünler
  const shelfM = M(0xeceff1, { metalness: .2 }), prodCols = [0xe53935, 0xfdd835, 0x43a047, 0x1e88e5, 0xfb8c00, 0x8e24aa, 0xffffff, 0x6d4c41, 0x00acc1];
  const prods = new T.InstancedMesh(new T.BoxGeometry(.32, .38, .26), M(0xffffff, { roughness: .5 }), 3 * 2 * 3 * 50); let pi = 0; const col = new T.Color();
  for (const z of [-6, -1.5, 3]) { box(20, 2.2, .7, shelfM, -2, 1.1, z, g); obsBox(cx - 2, cz + z, 10, .6, 2.2); box(20, .1, 1.3, shelfM, -2, 2.25, z, g); for (const lv of [.45, 1.15, 1.85]) box(20, .04, 1.3, M(0xcfd8dc, { metalness: .4 }), -2, lv, z, g);
    for (const lv of [.45, 1.15, 1.85]) for (const s of [-1, 1]) for (let k = 0; k < 50 && pi < prods.count; k++) { dmy.position.set(-11.6 + k * .39, lv + .21, z + s * .5); dmy.rotation.set(0, 0, 0); dmy.scale.set(1, .7 + (k * 7 % 5) * .1, 1); dmy.updateMatrix(); prods.setMatrixAt(pi, dmy.matrix); prods.setColorAt(pi++, col.setHex(prodCols[(k + Math.round(lv * 10) + (z | 0)) % prodCols.length])); } }
  prods.count = pi; g.add(prods);
  for (let x = -14; x <= 14; x += 3.5) { box(3.2, 2.4, .9, M(0xb0bec5, { metalness: .3 }), x, 1.2, -D / 2 + .7, g); const fg = box(3, 2, .05, new T.MeshStandardMaterial({ color: 0xe1f5fe, emissive: 0x80d8ff, emissiveIntensity: .45, transparent: true, opacity: .7 }), x, 1.25, -D / 2 + 1.17, g); }
  obsBox(cx, cz - D / 2 + .7, 16, .5, 2.4);
  const veg = [0xff7043, 0x7cb342, 0xffee58, 0xe53935, 0xff9800]; for (let k = 0; k < 4; k++) { const z = -6 + k * 3; box(2.4, .9, 1.4, M(0x8d6e63), 13.5, .45, z, g); obsBox(cx + 13.5, cz + z, 1.2, .7, .9); for (let j = 0; j < 16; j++) { const f = new T.Mesh(new T.SphereGeometry(.14, 6, 5), M(veg[(k + j) % 5])); f.position.set(13.5 + RR(-1, 1), 1, z + RR(-.55, .55)); g.add(f); } }
  for (const x of [-12, -7, -2]) { box(2.6, .9, .8, M(0x455a64), x, .45, 7, g); box(2.4, .05, .5, M(0x212121), x, .92, 7, g); obsBox(cx + x, cz + 7, 1.3, .45, .9); stick(viv(), x + .4, 0, 7.9, Math.PI, g, 'cashier'); const lt = box(.3, .3, .3, GLOW(0x76ff03), x + 1.1, 1.6, 7, g); }
  for (let k = 0; k < 6; k++) { const ct = cart(); ct.position.set(10 + (k % 3) * .7, 0, 8.5 + (k / 3 | 0) * 1.4); g.add(ct); }
  // 🧍 alışveriş yapanlar: sepetli / arabalı, rafların arasında dolaşır
  const loop = [[-14, 9.5], [-14, -3.8], [10, -3.8], [10, .8], [-14, .8], [-14, 5.2], [10, 5.2], [10, 9.5]];
  for (let k = 0; k < 6; k++) { const n = stick(viv(), loop[k][0], 0, loop[k][1], 0, g, 'shop'); n.path = loop; n.pi = k; n.sp = RR(.9, 1.3); if (k % 2) { n.cart = cart(); g.add(n.cart); } else bag(n); }
  stick(0x43a047, 6, 0, -8, 0, g, 'stock');
}
function cart() { const g = new T.Group(), m = M(0xb0bec5, { metalness: .7, roughness: .3 }), r = M(0xd50000); const b = new T.Mesh(new T.BoxGeometry(.6, .45, .9), new T.MeshStandardMaterial({ color: 0xcfd8dc, metalness: .6, wireframe: true })); b.position.y = .75; g.add(b); const h = new T.Mesh(new T.BoxGeometry(.6, .05, .05), r); h.position.set(0, 1.05, -.5); g.add(h); for (const [x, z] of [[-.25, -.35], [.25, -.35], [-.25, .35], [.25, .35]]) { const w = new T.Mesh(new T.CylinderGeometry(.06, .06, .04, 8).rotateZ(Math.PI / 2), m); w.position.set(x, .06, z); g.add(w); } const it = new T.Mesh(new T.BoxGeometry(.4, .25, .5), M(pick([0xff7043, 0x42a5f5, 0x66bb6a]))); it.position.y = .72; g.add(it); return g; }
function bag(n) { const b = new T.Mesh(new T.BoxGeometry(.22, .3, .1), M(pick([0xfff3e0, 0xffcdd2, 0xc8e6c9, 0xbbdefb]))); b.position.set(0, -.5, 0); n.r.armR.el.add(b); }

/* ---------- 🏢 SFT Plaza: lobi, Tapır Kahve, açık ofis (içine girilir, iki kat) ---------- */
const PL = { cx: 175, cz: -35, W: 38, D: 28, F2: 4.5, st: { x0: -18.6, x1: -15.4, z0: 10, z1: -2 } };
function plaza() {
  const { cx, cz, W, D, F2 } = PL, g = new T.Group(); g.position.set(cx, 0, cz); K.g.add(g); const f2G = new T.Group(), topG = new T.Group(); g.add(f2G, topG);
  const glass = new T.MeshStandardMaterial({ color: 0x8ecae6, transparent: true, opacity: .3, roughness: .05, metalness: .4, depthWrite: false }), frame = M(0x263238, { metalness: .6, roughness: .35 }), slab = M(0xe0e0e0);
  box(W, .06, D, M(0xf3efe7, { roughness: .3 }), 0, .03, 0, g);
  // dış cam cephe (zemin kat: ön tarafta kapı)
  const facade = (y0, h, par, door) => { for (const [x0, x1, z, rot] of [[-W / 2, W / 2, -D / 2, 0], [-W / 2, W / 2, D / 2, 0], [-D / 2, D / 2, -W / 2, 1], [-D / 2, D / 2, W / 2, 1]]) { const segs = door && z === D / 2 && !rot ? [[x0, -4], [4, x1]] : [[x0, x1]];
      for (const [a, b] of segs) { const w = b - a, m = (a + b) / 2; const gm = box(rot ? .1 : w, h, rot ? w : .1, glass, rot ? z : m, y0 + h / 2, rot ? m : z, par); for (let q = a; q <= b + .01; q += 3.2) box(.14, h, .14, frame, rot ? z : q, y0 + h / 2, rot ? q : z, par);
        obsBox(cx + (rot ? z : m), cz + (rot ? m : z), rot ? .25 : w / 2, rot ? w / 2 : .25, y0 + h, y0 > 0 ? y0 : undefined); } } };
  facade(0, F2, g, true); box(8, .6, .3, frame, 0, F2 - .3, D / 2, g);
  { const s = PL.st, X = W / 2 + .15, Z = D / 2 + .15; box(X - s.x1, .3, 2 * Z, slab, (s.x1 + X) / 2, F2 - .15, 0, f2G); box(s.x1 + X, .3, Z + s.z1, slab, (-X + s.x1) / 2, F2 - .15, (-Z + s.z1) / 2, f2G); box(s.x1 + X, .3, Z - s.z0, slab, (-X + s.x1) / 2, F2 - .15, (s.z0 + Z) / 2, f2G); }   // 2. kat zemini (merdiven boşluğu açık)
  facade(F2, 4.2, f2G, false);
  // üst katlar (dıştan): koyu cam kule, kat çizgileri, ışıklı pencereler
  const towerM = new T.MeshStandardMaterial({ color: 0x1b2a3a, metalness: .7, roughness: .15, emissive: 0x102030, emissiveIntensity: .3 });
  const tw = box(W, 18, D, towerM, 0, F2 + 4.2 + 9, 0, topG); for (let y = F2 + 4.2; y < F2 + 22.3; y += 3.6) box(W + .3, .25, D + .3, frame, 0, y, 0, topG);
  const winT = canvasTex(256, 256, (g2, w, h) => { g2.fillStyle = '#0d1b2a'; g2.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g2.fillStyle = Math.random() < .55 ? `hsl(${45 + Math.random() * 15},90%,${60 + Math.random() * 25}%)` : '#1c3550'; g2.fillRect(x * 32 + 3, y * 32 + 5, 26, 20); } });
  for (const [x, z, ry, w] of [[0, D / 2 + .02, 0, W], [0, -D / 2 - .02, Math.PI, W], [W / 2 + .02, 0, Math.PI / 2, D], [-W / 2 - .02, 0, -Math.PI / 2, D]]) { const p = new T.Mesh(new T.PlaneGeometry(w, 18), new T.MeshBasicMaterial({ map: winT, transparent: true, opacity: .55, toneMapped: false })); winT.wrapS = winT.wrapT = T.RepeatWrapping; p.position.set(x, F2 + 4.2 + 9, z); p.rotation.y = ry; topG.add(p); }
  box(W + .6, .5, D + .6, frame, 0, F2 + 22.45, 0, topG);
  const logo = adBoard(16, 7, 0, 3, false); logo.position.set(0, F2 + 27, D / 2 - 2); topG.add(logo); const logo2 = adBoard(16, 7, 0, 3, false); logo2.position.set(0, F2 + 27, -D / 2 + 2); logo2.rotation.y = Math.PI; topG.add(logo2);
  const scr = adBoard(10, 5.6, 13, 0, false); scr.position.set(W / 2 + .3, F2 + 12, 0); scr.rotation.y = Math.PI / 2; topG.add(scr);
  for (const x of [-14, -7, 7, 14]) lampPost(x, D / 2 + 4, 0, g);
  const ent = label('SFT PLAZA', '#0d47a1', '#ffffff', 10, 1.6); ent.position.set(0, F2 + .8, D / 2 + .25); g.add(ent);
  K.cut.push({ x: cx, z: cz, hx: W / 2, hz: D / 2, hide: [topG], ymax: 99 }, { x: cx, z: cz, hx: W / 2, hz: D / 2, hide: [f2G], ymax: F2 - 1.2 });
  // 🪜 merdiven (batı duvarı boyunca)
  const { x0, x1, z0, z1 } = PL.st, stG = new T.Group(); g.add(stG); const stepM = M(0xbdbdbd);
  for (let k = 0; k < 15; k++) { const u = k / 15; box(x1 - x0, .3, .82, stepM, (x0 + x1) / 2, F2 * u + .15, z0 + (z1 - z0) * u, stG); }
  box(.08, 1, Math.abs(z1 - z0) + 1, frame, x1 + .05, F2 / 2 + .5, (z0 + z1) / 2, stG).rotation.x = Math.atan2(F2, z0 - z1);
  // 🛎️ lobi: resepsiyon, koltuklar, bitkiler, turnikeler, duvarda SFT
  const wood = M(0x8d6e63), white = M(0xfafafa), sofaM = M(0x37474f);
  box(7, 1.1, 1.2, white, -4, .55, 5, g); box(7.2, .1, 1.4, wood, -4, 1.15, 5, g); obsBox(cx - 4, cz + 5, 3.6, .7, 1.2); stick(0xec407a, -4, 0, 4, 0, g, 'desk');
  const wl = adBoard(12, 3.2, 0, 2, false); wl.position.set(0, 2.4, -D / 2 + .25); g.add(wl);
  for (const [x, z, ry] of [[-10, 0, Math.PI / 2], [-10, -5, Math.PI / 2]]) { box(1, .45, 3, sofaM, x, .3, z, g); box(.3, .8, 3, sofaM, x - .5, .6, z, g); obsBox(cx + x, cz + z, .6, 1.5, .7); }
  stick(0xff9800, -10, .05, -.6, Math.PI / 2, g, 'sit'); stick(0x7e57c2, -10, .05, -5.2, Math.PI / 2, g, 'phone');
  for (const [x, z] of [[-17, -12], [17, -12], [-7, 12], [7, 12], [-17, 12]]) { const p = new T.Mesh(new T.CylinderGeometry(.4, .3, .7, 10), M(0xeeeeee)); p.position.set(x, .35, z); g.add(p); const l = new T.Mesh(new T.IcosahedronGeometry(.8, 0), M(0x388e3c, { flatShading: true })); l.position.set(x, 1.4, z); g.add(l); }
  for (let x = -6; x <= 4; x += 2.5) { box(.25, 1, 1, M(0x90a4ae, { metalness: .6 }), x, .5, -1, g); box(.05, .4, 1, GLOW(0x00e676), x, 1.05, -1, g); }
  for (const x of [-13, -10, -7]) { box(2.2, 3.2, .1, M(0xb0bec5, { metalness: .8, roughness: .2 }), x, 1.6, -D / 2 + .3, g); box(.2, .2, .05, GLOW(0xffab00), x, 3.4, -D / 2 + .32, g); }
  // ☕ Tapır Kahve
  const tapir = canvasTex(512, 256, (g2, w, h) => { g2.fillStyle = '#3e2723'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#ffcc80'; g2.beginPath(); g2.ellipse(110, 128, 70, 52, 0, 0, 7); g2.fill(); g2.beginPath(); g2.ellipse(40, 145, 34, 18, -.3, 0, 7); g2.fill(); g2.fillStyle = '#3e2723'; g2.beginPath(); g2.arc(120, 112, 9, 0, 7); g2.fill(); g2.fillStyle = '#ffcc80'; g2.beginPath(); g2.ellipse(150, 78, 16, 24, .3, 0, 7); g2.fill(); g2.fillStyle = '#fff3e0'; g2.font = '900 64px system-ui'; g2.fillText('TAPIR', 200, 115); g2.font = '700 48px system-ui'; g2.fillText('KAHVE ☕', 205, 175); });
  const tk = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshBasicMaterial({ map: tapir, toneMapped: false })); tk.position.set(13, 3, -D / 2 + .25); g.add(tk);
  const tko = new T.Mesh(new T.PlaneGeometry(5, 2.5), new T.MeshBasicMaterial({ map: tapir, toneMapped: false, side: T.DoubleSide })); tko.position.set(W / 2 + .2, 3.2, 8); tko.rotation.y = Math.PI / 2; g.add(tko);
  box(10, 1.1, 1, M(0x5d4037), 13, .55, -9, g); box(10.2, .08, 1.2, M(0xfff8e1), 13, 1.12, -9, g); obsBox(cx + 13, cz - 9, 5, .6, 1.2);
  box(1, .8, .6, M(0x9e9e9e, { metalness: .8 }), 10, 1.55, -9.2, g); box(1.6, .6, .7, new T.MeshStandardMaterial({ color: 0xfff3e0, emissive: 0xffcc80, emissiveIntensity: .4, transparent: true, opacity: .8 }), 15, 1.45, -9, g);
  const menu = label('☕ ' + adT('Latte · Mocha · Tapır Special'), '#212121', '#ffe0b2', 7, 1); menu.position.set(13, 4, -D / 2 + .28); g.add(menu);
  stick(0x6d4c41, 13, 0, -10, 0, g, 'barista'); stick(viv(), 12, 0, -7.6, Math.PI, g, 'queue'); stick(viv(), 12.2, 0, -6.4, Math.PI, g, 'phone');
  for (const [x, z] of [[9, -3], [15, -3], [9, 3], [15, 3], [12, 8]]) { const t = new T.Mesh(new T.CylinderGeometry(.6, .6, .05, 14), wood); t.position.set(x, .75, z); g.add(t); const lg = new T.Mesh(new T.CylinderGeometry(.06, .06, .75, 6), M(0x212121)); lg.position.set(x, .37, z); g.add(lg); obsCyl(x, z, .65, .8);
    for (const s of [-1, 1]) { const ch = stick(viv(), x + s * 1.05, .02, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, g, 'coffee'); const cup = new T.Mesh(new T.CylinderGeometry(.06, .05, .12, 8), M(0xffffff)); cup.position.set(x + s * .4, .84, z); g.add(cup); } }
  // 💻 2. kat: açık ofis (bilgisayar başındakiler, boş yapanlar, toplantı odası)
  const deskM = M(0xfafafa), legM = M(0x546e7a), chairM = M(0x263238);
  const codeT = canvasTex(256, 160, (g2, w, h) => { g2.fillStyle = '#1e1e2e'; g2.fillRect(0, 0, w, h); const c = ['#89b4fa', '#a6e3a1', '#f9e2af', '#f38ba8', '#cba6f7']; for (let y = 10; y < h; y += 12) { let x = 8 + (y * 7 % 30); for (let k = 0; k < 4; k++) { g2.fillStyle = c[(y + k) % 5]; const L = 14 + (y * k * 13) % 40; g2.fillRect(x, y, L, 6); x += L + 6; } } });
  const graphT = canvasTex(256, 160, (g2, w, h) => { g2.fillStyle = '#fff'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#1e88e5'; g2.lineWidth = 5; g2.beginPath(); g2.moveTo(10, 140); for (let x = 10; x < w; x += 20) g2.lineTo(x, 140 - x * .45 - Math.sin(x) * 12); g2.stroke(); g2.fillStyle = '#43a047'; for (let k = 0; k < 6; k++) g2.fillRect(20 + k * 38, 150 - k * 15 - 20, 22, k * 15 + 20); });
  const gameT = canvasTex(256, 160, (g2, w, h) => { g2.fillStyle = '#4fc3f7'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#66bb6a'; g2.fillRect(0, 115, w, 45); g2.fillStyle = '#ff7043'; g2.fillRect(60, 90, 20, 25); g2.fillStyle = '#fff'; g2.font = 'bold 22px system-ui'; g2.fillText('SFT 2', 160, 30); g2.fillStyle = '#ffd54f'; for (let k = 0; k < 5; k++) { g2.beginPath(); g2.arc(110 + k * 25, 80, 7, 0, 7); g2.fill(); } });
  const scrM = [codeT, graphT, codeT, codeT].map(t => new T.MeshBasicMaterial({ map: t, toneMapped: false })), gameM = new T.MeshBasicMaterial({ map: gameT, toneMapped: false });
  let di = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) { const x = -8 + col * 6.2, z = -6 + row * 6.2; const dg = new T.Group(); dg.position.set(x, F2, z); f2G.add(dg);
    box(2.8, .06, 1.1, deskM, 0, .75, 0, dg); for (const s of [-1.3, 1.3]) box(.06, .75, 1, legM, s, .375, 0, dg); obsBox(cx + x, cz + z, 1.4, .55, F2 + .8, F2);
    for (const s of [-.65, .65]) { box(.7, .45, .04, M(0x111111), s, 1.15, -.35, dg); const sc = new T.Mesh(new T.PlaneGeometry(.64, .38), di === 7 && s > 0 ? gameM : scrM[(di + (s > 0 ? 1 : 0)) % 4]); sc.position.set(s, 1.15, -.325); dg.add(sc); box(.06, .25, .06, legM, s, .9, -.35, dg); box(.45, .02, .15, M(0x424242), s, .79, 0, dg); }
    const roles = ['type', 'type', 'type', 'sleep', 'type', 'type', 'game', 'type', 'type', 'type', 'phone', 'type'];
    for (const s of [-.65, .65]) { const role = s < 0 ? roles[di] : 'type'; if (s > 0 && di % 3 === 1) continue; box(.5, .08, .5, chairM, s, .48, .55, dg); const n = stick(viv(), x + s, F2 + .02, z + .62, Math.PI, f2G, role); } di++; }
  const pp = new T.Group(); pp.position.set(13, F2, 9); f2G.add(pp); box(2.7, .08, 1.5, M(0x1565c0), 0, .76, 0, pp); box(.04, .15, 1.5, M(0xffffff), 0, .87, 0, pp); for (const [x, z] of [[-1.2, -.6], [1.2, -.6], [-1.2, .6], [1.2, .6]]) box(.06, .76, .06, legM, x, .38, z, pp); obsBox(cx + 13, cz + 9, 1.4, .8, F2 + .9, F2);
  const ball = new T.Mesh(new T.SphereGeometry(.05, 8, 6), M(0xffffff)); pp.add(ball); K.anim.push(t => { const u = (Math.sin(t * 3) + 1) / 2; ball.position.set(-1.1 + u * 2.2, .95 + Math.abs(Math.sin(t * 6)) * .3, Math.sin(t * 1.7) * .3); });
  stick(viv(), 13 - 1.9, F2, 9, Math.PI / 2, f2G, 'pong'); stick(viv(), 13 + 1.9, F2, 9, -Math.PI / 2, f2G, 'pong');
  for (const [x, z, c] of [[16, -11, 0xff7043], [14.6, -11.6, 0x7e57c2]]) { const bb = new T.Mesh(new T.SphereGeometry(.7, 10, 8), M(c)); bb.scale.set(1, .6, 1); bb.position.set(x, F2 + .35, z); f2G.add(bb); }
  stick(viv(), 16, F2 + .5, -11, -2.4, f2G, 'lazy');
  box(.5, 1.3, .5, M(0x90caf9), -16, F2 + .65, -12, f2G); stick(viv(), -15, F2, -11.2, 2.4, f2G, 'talk'); stick(viv(), -16.6, F2, -10.5, 2.0, f2G, 'talk');
  for (const [w, x, z, rot] of [[10, -9, -8, 0], [6, -4, -11, 1]]) { box(rot ? .08 : w, 3.6, rot ? w : .08, glass, x, F2 + 1.8, z, f2G); obsBox(cx + x, cz + z, rot ? .1 : w / 2, rot ? w / 2 : .1, F2 + 3.6, F2); }
  box(5, .06, 1.8, wood, -9, F2 + .75, -11.4, f2G); obsBox(cx - 9, cz - 11.4, 2.5, .9, F2 + .8, F2); const wb = label('📈 SFT 2027 ' + adT('HEDEFLER') + ': ' + adT('Ay\'a şube!'), '#ffffff', '#1565c0', 4.5, 1.6); wb.position.set(-9, F2 + 1.9, -13.75); f2G.add(wb);
  for (const [x, z, ry] of [[-11, -10.8, Math.PI], [-7, -10.8, Math.PI], [-11, -12.1, 0], [-7, -12.1, 0], [-12.3, -11.4, Math.PI / 2]]) stick(viv(), x, F2, z, ry, f2G, 'meet');
  const zz = canvasTex(128, 64, (g2) => { g2.fillStyle = '#fff'; g2.font = '900 44px system-ui'; g2.fillText('Zzz', 10, 48); }); K.zzz = new T.Sprite(new T.SpriteMaterial({ map: zz, transparent: true, depthWrite: false })); K.zzz.scale.set(.8, .4, 1); f2G.add(K.zzz);
  deck('plaza', { x: cx, z: cz, hx: W / 2, hz: D / 2 });
}

/* ---------- 🅿️ katlı otopark ---------- */
const GP = { cx: 35, cz: 175, W: 30, D: 40, L: [0, 3.6, 7.2], r1: { x0: 9, x1: 14, z0: 14, z1: -6 }, r2: { x0: -14, x1: -9, z0: -6, z1: 14 } };
function garage() {
  const { cx, cz, W, D, L } = GP, g = new T.Group(); g.position.set(cx, 0, cz); K.g.add(g); const conc = M(0xa8a59e, { roughness: .9 }), yel = M(0xffd600), lm = M(0xf5f5f5);
  box(W, .05, D, M(0x5f6368), 0, .03, 0, g);
  for (const [lv, hole] of [[1, GP.r1], [2, GP.r2]]) { const y = L[lv]; const hx0 = hole.x0, hx1 = hole.x1, hz0 = Math.min(hole.z0, hole.z1), hz1 = Math.max(hole.z0, hole.z1);
    box(hx0 + W / 2, .35, D, conc, (-W / 2 + hx0) / 2, y - .17, 0, g); box(W / 2 - hx1, .35, D, conc, (hx1 + W / 2) / 2, y - .17, 0, g);
    box(hx1 - hx0, .35, hz0 + D / 2, conc, (hx0 + hx1) / 2, y - .17, (-D / 2 + hz0) / 2, g); box(hx1 - hx0, .35, D / 2 - hz1, conc, (hx0 + hx1) / 2, y - .17, (hz1 + D / 2) / 2, g);
    for (const s of [-1, 1]) { box(W, 1, .3, conc, 0, y + .5, s * D / 2, g); obsBox(cx, cz + s * D / 2, W / 2, .25, y + 1, y); box(.3, 1, D, conc, s * W / 2, y + .5, 0, g); obsBox(cx + s * W / 2, cz, .25, D / 2, y + 1, y); }
    const ln = label(adT('KAT') + ' ' + lv, '#ffd600', '#212121', 2.4, .8); ln.position.set(0, y + 2.4, -D / 2 + .5); g.add(ln); }
  for (const x of [-12, -4, 4]) for (const z of [-16, -8, 0, 8, 16]) { box(.6, L[2], .6, conc, x, L[2] / 2, z, g); obsCyl(cx + x, cz + z, .45, L[2]); }
  for (const r of [GP.r1, GP.r2]) { const lenZ = Math.abs(r.z1 - r.z0), y0 = r === GP.r1 ? 0 : 3.6, ang = Math.atan2(3.6, lenZ); const m = box(r.x1 - r.x0, .3, Math.hypot(lenZ, 3.6), conc, (r.x0 + r.x1) / 2, y0 + 1.8 - .15, (r.z0 + r.z1) / 2, g); m.rotation.x = (r.z1 < r.z0 ? 1 : -1) * ang; for (let k = 0; k < 6; k++) { const s = box(r.x1 - r.x0, .02, .3, yel, (r.x0 + r.x1) / 2, 0, 0, g); const u = (k + .5) / 6; s.position.set((r.x0 + r.x1) / 2, y0 + 3.6 * u + .03, r.z0 + (r.z1 - r.z0) * u); s.rotation.x = m.rotation.x; } }
  for (const y of L) for (let k = 0; k < 10; k++) { const z = -17 + k * 3.8; box(.12, .02, 4, lm, -13.8, y + .05, z, g); if (rr() < .55) { const c = makeCar(viv(), undefined, true); c.position.set(-11.6, y, z + 1.9); c.rotation.y = Math.PI / 2; g.add(c); K.parked.push({ g: c, o: obsBox(cx - 11.6, cz + z + 1.9, 2.2, 1, y + 1.5, y || undefined) }); } box(.12, .02, 4, lm, 6, y + .05, z, g); if (rr() < .5) { const c = makeCar(viv(), undefined, true); c.position.set(3.8, y, z + 1.9); c.rotation.y = -Math.PI / 2; g.add(c); K.parked.push({ g: c, o: obsBox(cx + 3.8, cz + z + 1.9, 2.2, 1, y + 1.5, y || undefined) }); } }
  for (const y of [L[1], L[2]]) for (let z = -16; z <= 16; z += 8) box(2, .06, .3, GLOW(0xfff8e1), -2, y - .38, z, g);
  const sg = label('🅿️ SFT OTOPARK · 3 ' + adT('KAT'), '#1565c0', '#ffffff', 10, 1.6); sg.position.set(0, L[2] + 2.5, D / 2 + .2); g.add(sg); const sg2 = adBoard(8, 4, 14, 1, false); sg2.position.set(W / 2 + .2, L[2] + 2.6, 0); sg2.rotation.y = Math.PI / 2; g.add(sg2);
  deck('garage', { x: cx, z: cz, hx: W / 2, hz: D / 2 });
}
function hubSign() {   // 🏞️ köyün tepesinde kocaman S.F.T yazısı
  const H = G.AREAS.hub; let best = null, bs = -1; const holders = [].concat(...['house', 'tree', 'pine', 'rock', 'lamp'].map(k => (G.slotHolders && G.slotHolders[k]) || []));
  for (let a = 0; a < 6.28; a += .2) { const x = H.cx + Math.cos(a) * 196, z = H.cz + Math.sin(a) * 196; let dm = 1e9; for (const h of holders) dm = Math.min(dm, Math.hypot(h.position.x - x, h.position.z - z)); if (dm > bs) { bs = dm; best = [x, z, a]; } }
  if (!best) return; const [x, z, a] = best, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = -a - Math.PI / 2; G.scene.add(g); K.hub = g;
  const hill = new T.Mesh(new T.SphereGeometry(16, 20, 10, 0, 6.29, 0, Math.PI / 2), M(0x6a9a45, { flatShading: true })); hill.scale.set(1.6, .45, 1); g.add(hill);
  const lt = 'S.F.T'; [...lt].forEach((ch, i) => { const t = canvasTex(128, 160, (g2, w, h) => { g2.clearRect(0, 0, w, h); g2.fillStyle = '#ffffff'; g2.font = '900 150px system-ui'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(ch, w / 2, h / 2 + 8); });
    const p = new T.Mesh(new T.PlaneGeometry(ch === '.' ? 3 : 6.5, 8), new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); p.position.set((i - 2) * 5.2, 9.5, 0); p.rotation.x = -.12; g.add(p);
    if (ch !== '.') for (const s of [-1.6, 1.6]) { const pole = new T.Mesh(new T.CylinderGeometry(.08, .08, 4, 5), M(0x5d4037)); pole.position.set((i - 2) * 5.2 + s, 6, -.6); g.add(pole); } });
}

/* ---------- 👣 yürünebilir zemin: dağlar, otoyollar, katlar, rampalar ---------- */
function roadGround(r, x, z, y, g) {
  if (r.bb && (x < r.bb[0] || x > r.bb[1] || z < r.bb[2] || z > r.bb[3])) return g;
  const P = r.pts, hw = r.w / 2 + .3; let best = -Infinity;   // yol yoksa zemine dokunmaz (çukur / su altı da olabilir)
  for (let i = 0; i < P.length - 1; i += 1) { const a = P[i], b = P[i + 1]; if (Math.abs(a.x - x) > 12 && Math.abs(b.x - x) > 12) continue; if (Math.abs(a.z - z) > 12 && Math.abs(b.z - z) > 12) continue;
    if (r.bad && r.bad[i]) continue; const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2)), px = a.x + dx * u, pz = a.z + dz * u; if (Math.hypot(x - px, z - pz) > hw) continue; const yy = a.y + (b.y - a.y) * u; if (yy <= y + 1.3 && yy > best) best = yy; }
  return best > g ? best : g;
}
function ground(wx, wz, y, g) {
  if (!K.built) return g; const A = CA(), tx = wx - A.cx, tz = wz - A.cz; let x = tx, z = tz; if (H2B.built && x > HMID) { x = HD - x; z = -z; wx = A.cx + x; wz = A.cz + z; } const r = Math.hypot(x, z);
  if (inTunnel(x, z) && y < TUN.top + 1) g = Math.max(g, 0); else if (r > 490) { const h = mh(x, z); if (h > g) g = h; }
  if (G.cyLakeDepth && z > 340) { const d = G.cyLakeDepth(x, z); if (d > .3 && g < .6) g = -Math.min(1.3, d); }   // 🌊 derin denizde yüzersin
  for (const rd of ROADS) if (rd.deck) g = roadGround(rd, wx - A.cx, wz - A.cz, y, g);
  // 🏢 Plaza katları + merdiven
  { const lx = x - PL.cx, lz = z - PL.cz; if (Math.abs(lx) < PL.W / 2 && Math.abs(lz) < PL.D / 2) { const s = PL.st, onSt = lx > s.x0 && lx < s.x1 && lz < s.z0 + .5 && lz > s.z1 - .5;
    if (onSt) { const yy = PL.F2 * Math.max(0, Math.min(1, (s.z0 - lz) / (s.z0 - s.z1))); if (yy <= y + 1.3) g = Math.max(g, yy); }
    else if (y >= PL.F2 - 1.3) g = Math.max(g, PL.F2); } }
  // 🅿️ otopark katları + rampalar
  { const lx = x - GP.cx, lz = z - GP.cz; if (Math.abs(lx) < GP.W / 2 && Math.abs(lz) < GP.D / 2) { const inR = (q) => lx > q.x0 && lx < q.x1 && lz > Math.min(q.z0, q.z1) - .3 && lz < Math.max(q.z0, q.z1) + .3, ry = (q, y0) => y0 + 3.6 * Math.max(0, Math.min(1, (lz - q.z0) / (q.z1 - q.z0)));
    const c = []; if (!inR(GP.r1)) c.push(GP.L[1]); if (!inR(GP.r2)) c.push(GP.L[2]); if (inR(GP.r1)) c.push(ry(GP.r1, 0)); if (inR(GP.r2)) c.push(ry(GP.r2, 3.6));
    for (const yy of c) if (yy <= y + 1.3 && yy > g) g = yy; } }
  g = mtGround(x, z, y, g); return H2B.built ? h2Ground(tx, tz, y, g) : g;
}

/* ---------- 🏙️ yeni yerler şehrin içinde: bloklar boşaltılır ---------- */
const BK = i => -245 + 70 * i, PKB = [1, 1], KBLK = [[6, 3], [1, 4], [4, 6], PKB, [6, 5], [2, 6], [6, 1]];   // + 🧬 okul, market, AVM   // PKB: parkın bloğu
function clearBlocks() {
  const C = G.CITY; if (!C || !C.bld) return; let m = null, PC = []; try { m = G.cyBldMesh(); PC = G.cyPropsCache(); } catch (e) {}
  const M4 = new T.Matrix4().makeScale(0, 0, 0);
  for (const [i, j] of KBLK) { const bx = BK(i), bz = BK(j), inB = (x, z, p = 0) => Math.abs(x - bx) < 28 + p && Math.abs(z - bz) < 28 + p;
    C.bld.forEach((b, k) => { if (!inB(b[0], b[1])) return; b.dead = true; b[5] = 'kent'; b[4] = 0; if (m) { M4.makeScale(0, 0, 0).setPosition(b[0], -300, b[1]); m.setMatrixAt(k, M4); } try { G.cyHideOnRoof(k); } catch (e) {} const o = C.obs[k]; if (o) { o.pass = true; o.top = o.h = 0; } });
    for (const P of PC) { let ch = false; for (const e of P.list) if (inB(e.x, e.z, -1)) { e.dead = true; e.x = e.z = 9e4; ch = true; M4.makeScale(0, 0, 0).setPosition(9e4, -300, 9e4); P.m.setMatrixAt(e.i, M4); } if (ch) P.m.instanceMatrix.needsUpdate = true; }
    for (const o of C.g.children) if (!o.isInstancedMesh && o.position.y > .4 && inB(o.position.x, o.position.z, -2)) o.position.y -= 600;
    C.lots[i + ',' + j] = 'kent'; }
  if (m) m.instanceMatrix.needsUpdate = true;
}

/* ---------- 🚇 elektrikli metro: şehrin üstünde 24 m'de dolaşan hat ---------- */
const MT = { pts: [], cum: [], len: 0, Y: 24, cars: [], st: [], s: 0, v: 0, dw: 0, at: -1, ride: false, plat: -1, g: null, nextI: 0, wire: null };
function mtAt(s, out) { const L = MT.len; s = ((s % L) + L) % L; let lo = 0, hi = MT.cum.length - 1; while (hi - lo > 1) { const md = (lo + hi) >> 1; if (MT.cum[md] <= s) lo = md; else hi = md; } const a = MT.pts[lo], b = MT.pts[(lo + 1) % MT.pts.length], u = (s - MT.cum[lo]) / Math.max(1e-6, MT.cum[lo + 1] - MT.cum[lo]); out.x = a[0] + (b[0] - a[0]) * u; out.z = a[1] + (b[1] - a[1]) * u; out.ry = Math.atan2(b[0] - a[0], b[1] - a[1]); return out; }
function metro() {
  const L = 140, r = 7, raw = []; for (const [cx, cz, a0] of [[L - r, L - r, 0], [-L + r, L - r, Math.PI / 2], [-L + r, -L + r, Math.PI], [L - r, -L + r, Math.PI * 1.5]]) for (let k = 0; k <= 6; k++) { const a = a0 + k / 6 * Math.PI / 2; raw.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  raw.push(raw[0]); const P = MT.pts; for (let i = 0; i < raw.length - 1; i++) { const a = raw[i], b = raw[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  MT.cum = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; MT.cum.push(MT.cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } MT.len = MT.cum[P.length];
  const Y = MT.Y, g = MT.g = new T.Group(); K.g.add(g); const conc = M(0xb8b5ad, { roughness: .85 }), steel = M(0x90a4ae, { metalness: .7, roughness: .35 }), led = GLOW(0x29b6f6);
  const n = P.length, beam = new T.InstancedMesh(new T.BoxGeometry(3.4, 1.1, 1), conc, n), railM = new T.InstancedMesh(new T.BoxGeometry(.12, .16, 1), steel, n * 2), ledM = new T.InstancedMesh(new T.BoxGeometry(.06, .12, 1), led, n * 2);
  const q = new T.Quaternion(), S3 = new T.Vector3(), p3 = new T.Vector3(), Mx = new T.Matrix4();
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], ln = Math.hypot(b[0] - a[0], b[1] - a[1]) + .05, ry = Math.atan2(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, c = Math.cos(ry), s = Math.sin(ry); q.setFromAxisAngle(UP, ry);
    beam.setMatrixAt(i, Mx.compose(p3.set(mx, Y - .55, mz), q, S3.set(1, 1, ln)));
    for (const k of [0, 1]) { const o = k ? .72 : -.72; railM.setMatrixAt(i * 2 + k, Mx.compose(p3.set(mx + c * o, Y + .08, mz - s * o), q, S3.set(1, 1, ln))); const e = k ? 1.72 : -1.72; ledM.setMatrixAt(i * 2 + k, Mx.compose(p3.set(mx + c * e, Y - .5, mz - s * e), q, S3.set(1, 1, ln))); } }
  beam.receiveShadow = true; g.add(beam, railM, ledM); MT.led = led;
  const NAMES = [['SFT Plaza', 140, -35, 'z', 1], ['SFT Otopark', 35, 140, 'x', 1], ['SFT Market', -140, 35, 'z', -1], ['Belediye', -35, -140, 'x', -1]]; MT.stXY = NAMES.map(a => [a[1], a[2]]);
  const pil = [], pole = []; for (let i = 0; i < n; i += 10) { const [x, z] = P[i]; if (Math.abs(x + 210) < 9) continue; pil.push([x, z, i, obsCyl(x, z, .8, Y - 1)]); } for (let i = 5; i < n; i += 15) if (!MT.stXY.some(([x, z]) => Math.hypot(P[i][0] - x, P[i][1] - z) < 20)) pole.push(i);
  const pm = new T.InstancedMesh(new T.CylinderGeometry(.75, .9, Y - 1.1, 10), conc, pil.length), cap = new T.InstancedMesh(new T.BoxGeometry(3.6, .6, 2.2), conc, pil.length);
  pil.forEach(([x, z], i) => { pm.setMatrixAt(i, Mx.makeTranslation(x, (Y - 1.1) / 2, z)); cap.setMatrixAt(i, Mx.makeTranslation(x, Y - 1.3, z)); }); pm.castShadow = true; g.add(pm, cap);
  const po = new T.InstancedMesh(new T.BoxGeometry(.14, 4.8, .14), steel, pole.length), arm = new T.InstancedMesh(new T.BoxGeometry(2.2, .1, .1), steel, pole.length);
  pole.forEach((pi, i) => { const [x, z] = P[pi], b = P[(pi + 1) % n], ry = Math.atan2(b[0] - x, b[1] - z); const c = Math.cos(ry), s = Math.sin(ry); po.setMatrixAt(i, Mx.makeTranslation(x + c * 2.1, Y + 2.4, z - s * 2.1)); arm.setMatrixAt(i, Mx.compose(p3.set(x + c * 1.05, Y + 4.75, z - s * 1.05), q.setFromAxisAngle(UP, ry), S3.set(1, 1, 1))); }); g.add(po, arm);
  { const wp = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; wp.set([a[0], Y + 4.62, a[1], b[0], Y + 4.62, b[1]], i * 6); } const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3)); const w = new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0x263238 })); g.add(w); MT.wire = w; }
  MT.I = { beam, railM, ledM, pm, cap, po, arm }; MT.pil = pil; MT.poleI = pole; MT.brk = new Uint8Array(n); MT.m0 = {}; for (const k in MT.I) MT.I[k].userData.noIc = 1, MT.m0[k] = MT.I[k].instanceMatrix.array.slice(); MT.w0 = MT.wire.geometry.attributes.position.array.slice();
  // 🚉 duraklar
  const glass = new T.MeshStandardMaterial({ color: 0xa5d8ff, transparent: true, opacity: .3, roughness: .05, depthWrite: false }), pf = M(0xd7d3cb, { roughness: .6 }), yel = M(0xffd600), roofM = M(0x37474f, { metalness: .4 });
  for (const [nm, x, z, ax, sg] of NAMES) { const S = { nm, x, z, ax, sg }, along = ax === 'z', sx = along ? 1 : 0, sz = along ? 0 : 1; S.s = (() => { let bi = 0, bd = 1e9; P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; bi = i; } }); return MT.cum[bi]; })();
    const o = sg * 3.2, px = x + sx * o, pz = z + sz * o, w = along ? 2.6 : 32, d = along ? 32 : 2.6; S.px = px; S.pz = pz; S.hw = w / 2; S.hd = d / 2;
    box(w, .5, d, pf, px, Y + .55, pz, g); box(along ? .3 : 32, .02, along ? 32 : .3, yel, px - sx * sg * 1.1, Y + .81, pz - sz * sg * 1.1, g);
    for (const k of [-8.75, 8.75]) { const gx = px + sx * sg * 1.3 + sz * k, gz = pz + sz * sg * 1.3 + sx * k; box(along ? .1 : 14.5, 1.2, along ? 14.5 : .1, glass, gx, Y + 1.4, gz, g); obsBox(gx, gz, along ? .1 : 7.25, along ? 7.25 : .1, Y + 2.2, Y + .5); }
    const rf = box(along ? 4.2 : 34, .2, along ? 34 : 4.2, roofM, x + sx * sg * 1.4, Y + 4.9, z + sz * sg * 1.4, g); rf.castShadow = false;
    for (const k of [-14, 0, 14]) box(.18, 4.1, .18, roofM, px + sx * sg * 1.2 + sz * k, Y + 2.9, pz + sz * sg * 1.2 + sx * k, g);
    const lb = label('🚇 ' + nm, '#0d47a1', '#ffffff', 6, 1); lb.position.set(px + sx * sg * 1.25, Y + 3.8, pz + sz * sg * 1.25); lb.rotation.y = along ? -sg * Math.PI / 2 : (sg > 0 ? Math.PI : 0); g.add(lb);
    // 🛗 kaldırımdaki asansör kulesi + köprü
    const kx = x + sx * sg * 9.6, kz = z + sz * sg * 9.6; S.kx = kx; S.kz = kz; box(2.6, Y + 1.5, 2.6, glass, kx, (Y + 1.5) / 2, kz, g); box(2.8, .3, 2.8, roofM, kx, Y + 1.6, kz, g); box(2.8, .4, 2.8, roofM, kx, .2, kz, g); obsBox(kx, kz, 1.3, 1.3, Y + 1.6);
    box(along ? 5.4 : 2.2, .3, along ? 2.2 : 5.4, pf, (kx + px) / 2 + sx * sg * .3, Y + .65, (kz + pz) / 2 + sz * sg * .3, g);
    const cab = box(2.2, 2.4, 2.2, M(0xeceff1, { metalness: .5 }), kx, 1.4, kz, g); S.cab = cab; const kl = label('🚇 METRO', '#0d47a1', '#ffffff', 3, .8); kl.position.set(kx - sx * sg * 1.32, 3.2, kz - sz * sg * 1.32); kl.rotation.y = along ? -sg * Math.PI / 2 : (sg > 0 ? Math.PI : 0); g.add(kl);
    MT.st.push(S); }
  MT.st.sort((a, b) => a.s - b.s);
  // 🚃 3 vagonlu tren
  const white = M(0xf5f7fa, { metalness: .3, roughness: .35 }), blue = M(0x1565c0, { metalness: .3 }), win = new T.MeshStandardMaterial({ color: 0x1b2b3a, roughness: .1, metalness: .5, emissive: 0xfff2cc, emissiveIntensity: 0 }), dark = M(0x263238);
  MT.win = win; for (let c = 0; c < 3; c++) { const cg = new T.Group(), roof = new T.Group(); cg.add(roof); g.add(cg);
    box(3, 2.5, 13.4, white, 0, 1.85, 0, cg); box(3.04, .35, 13.4, blue, 0, 1.1, 0, cg); box(3.06, .9, 12.6, win, 0, 2.15, 0, cg); box(2.9, .3, 13, M(0xcfd8dc), 0, 3.25, 0, roof); box(2.6, .4, 13, dark, 0, .5, 0, cg);
    for (const z of [-3.2, 3.2]) for (const s of [-1, 1]) box(.04, 1.9, 1.5, M(0x90a4ae), s * 1.53, 1.6, z, cg);
    for (const z of [-4.5, 4.5]) for (const s of [-1, 1]) { const wh = new T.Mesh(new T.CylinderGeometry(.35, .35, .2, 10), dark); wh.rotation.z = Math.PI / 2; wh.position.set(s * .7, .35, z); cg.add(wh); }
    if (c !== 1) { const nose = box(3, 1.6, 1.4, white, 0, 1.4, 0, cg); nose.position.z = (c === 0 ? 1 : -1) * 7.3; nose.scale.y = .9; const wsc = box(2.6, 1, .1, win, 0, 2.3, (c === 0 ? 1 : -1) * 6.75, cg); wsc.rotation.x = (c === 0 ? -1 : 1) * .5;
      for (const s of [-1, 1]) { const hl = new T.Mesh(new T.CircleGeometry(.16, 10), GLOW(0xfffde7)); hl.position.set(s * 1, 1.3, (c === 0 ? 1 : -1) * 8.02); if (c !== 0) hl.rotation.y = Math.PI; cg.add(hl); } }
    if (c === 1) { const pa = new T.Group(); pa.position.y = 3.4; cg.add(pa); const ar = box(.06, 1.3, .06, dark, 0, .55, 0, pa); ar.rotation.x = .5; box(1.4, .06, .14, steel, 0, 1.05, .3, pa); const sp = new T.Mesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: 0x80d8ff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); sp.position.set(0, 1.05, .3); pa.add(sp); MT.spark = sp; }
    const lb = label('SFT METRO', '#ffffff', '#1565c0', 4, .5); lb.position.set(1.54, 1.15, 0); lb.rotation.y = Math.PI / 2; cg.add(lb); const lb2 = lb.clone(); lb2.position.x = -1.54; lb2.rotation.y = -Math.PI / 2; cg.add(lb2);
    for (let k = 0; k < 3; k++) if (c !== 1 || k) stick(viv(), RR(-.8, .8), .8, RR(-5, 5), rr() < .5 ? 0 : Math.PI, cg, k === 2 ? 'phone' : 'talk');
    MT.cars.push({ g: cg, roof }); }
  MT.s = MT.st[0].s - 2; MT.dw = 4; MT.at = 0;
}
function mtStation(s) { for (let i = 0; i < MT.st.length; i++) { let d = MT.st[i].s - s; if (d < -MT.len / 2) d += MT.len; if (Math.abs(d) < 1.5) return i; } return -1; }
/* ---------- 💥 dev metroyu yıkabilir (ayaklarına çarpan kolonlar, boyu yetiyorsa rayın kendisi) ---------- */
const MD = { deb: [], chkT: 0, repT: 0, list: [] }, debGeo = new T.BoxGeometry(1, 1, 1), debM = M(0xa8a59d, { roughness: .9 }), ZM = new T.Matrix4().makeScale(0, 0, 0);
function mtProtect(i) { const L = MT.len, s = MT.cum[i]; for (let c = 0; c < 3; c++) { const d = Math.abs((((s - (MT.s - c * 14.2)) % L) + L * 1.5) % L - L / 2); if (d < 13) return true; } return false; }
function debris(x, y, z, k) { for (let q = 0; q < (k > 1 ? 4 : 2); q++) { if (MD.deb.length > 70) { const o = MD.deb.shift(); K.g.remove(o.m); } const m = new T.Mesh(debGeo, debM), sc = RR(.8, 2.4); m.scale.set(sc, sc * RR(.4, .9), sc * RR(.6, 1.4)); m.position.set(x + RR(-1.5, 1.5), y, z + RR(-1.5, 1.5)); m.castShadow = true; K.g.add(m); MD.deb.push({ m, v: new T.Vector3(RR(-3, 3), RR(0, 3), RR(-3, 3)), w: new T.Vector3(RR(-3, 3), RR(-3, 3), RR(-3, 3)), rest: false }); } }
function debTick(dt) { const A = CA(); for (const o of MD.deb) { if (o.rest) continue; o.v.y -= 22 * dt; o.m.position.addScaledVector(o.v, dt); o.m.rotation.x += o.w.x * dt; o.m.rotation.y += o.w.y * dt; o.m.rotation.z += o.w.z * dt; const hy = o.m.scale.y / 2;
  if (o.m.position.y < hy) { o.m.position.y = hy; o.rest = true; o.m.rotation.x = o.m.rotation.z = 0; try { G.spawnDust(A.cx + o.m.position.x, .2, A.cz + o.m.position.z, 1, 1.6, 0, 0, 0x9e9e9e); } catch (e) {} } } }
function mtBreak(cx, cz, r) {
  const P = MT.pts, n = P.length, I = MT.I, wa = MT.wire.geometry.attributes.position.array, dead = []; let cnt = 0;
  for (let i = 0; i < n; i++) { if (MT.brk[i] || Math.hypot(P[i][0] - cx, P[i][1] - cz) > r || mtProtect(i)) continue; MT.brk[i] = 1; MD.list.push(MT.cum[i]); cnt++;
    I.beam.setMatrixAt(i, ZM); for (const k of [0, 1]) { I.railM.setMatrixAt(i * 2 + k, ZM); I.ledM.setMatrixAt(i * 2 + k, ZM); } for (let q = 0; q < 6; q++) wa[i * 6 + q] = 0; if (i % 2 === 0) debris(P[i][0], MT.Y - .5, P[i][1], 1); }
  MT.pil.forEach((pp, j) => { if (pp.dead || Math.hypot(pp[0] - cx, pp[1] - cz) > r * .8 || mtProtect(pp[2])) return; pp.dead = true; I.pm.setMatrixAt(j, ZM); I.cap.setMatrixAt(j, ZM); if (pp[3]) pp[3].pass = true; debris(pp[0], MT.Y * .5, pp[1], 2); dead.push(pp); cnt++; });
  MT.poleI.forEach((pi, j) => { if (MT.brk[pi]) { I.po.setMatrixAt(j, ZM); I.arm.setMatrixAt(j, ZM); } });
  if (!cnt) return false; for (const k in I) I[k].instanceMatrix.needsUpdate = true; MT.wire.geometry.attributes.position.needsUpdate = true;
  for (const pp of dead) mtBreak(pp[0], pp[1], 10);   // kolonu giden ray parçası da çöker
  const A = CA(), wx = A.cx + cx, wz = A.cz + cz; MD.repT = 100;
  try { G.shake = Math.max(G.shake, .9); G.play('slam', { gain: 1 }); } catch (e) {}
  if (!MD.said) { MD.said = true; try { G.cyNews(adT('🚇 Bir dev metro hattını yıktı! Seferler durdu, ekipler yolda.')); } catch (e) {} }
  for (const q of G.npcs || []) { if (!q.holder.visible || q.state === 'down' || q.state === 'held') continue; if (Math.hypot(q.holder.position.x - wx, q.holder.position.z - wz) < 35) { q.state = 'flee'; q.timer = 4; } }
  return true;
}
function mtRepair() { const I = MT.I; for (const k in I) { I[k].instanceMatrix.array.set(MT.m0[k]); I[k].instanceMatrix.needsUpdate = true; } MT.wire.geometry.attributes.position.array.set(MT.w0); MT.wire.geometry.attributes.position.needsUpdate = true; MT.brk.fill(0); MD.list.length = 0; for (const pp of MT.pil) { pp.dead = false; if (pp[3]) pp[3].pass = false; } for (const o of MD.deb) K.g.remove(o.m); MD.deb.length = 0; MT.halt = false; MD.said = false; try { G.cyNews(adT('🚧 Metro hattı onarıldı, seferler yeniden başladı.')); } catch (e) {} }
function mtBrkAhead() { let m = 1e9; for (const s of MD.list) { let d = s - MT.s; if (d < 0) d += MT.len; if (d < m) m = d; } return m; }
function mtGiant(dt, lx, lz) {
  debTick(dt); const gs = G.giantS || 1, py = G.player.position.y;
  if (G.giant && gs >= 3 && !MT.ride) { MD.chkT -= dt; if (MD.chkT <= 0) { MD.chkT = .12;
      for (const pp of MT.pil) if (!pp.dead && py < MT.Y && Math.hypot(pp[0] - lx, pp[1] - lz) < .45 * gs + 1.2) mtBreak(pp[0], pp[1], 10);
      if (py + 1.8 * gs > MT.Y - 1 && py < MT.Y + 2) { let bd = 1e9; const P = MT.pts; for (let i = 0; i < P.length; i += 2) { const d = Math.hypot(P[i][0] - lx, P[i][1] - lz); if (d < bd) bd = d; } if (bd < .35 * gs + 2.5) mtBreak(lx, lz, 4 + gs * .3); } } }
  if (MD.repT > 0) { MD.repT -= dt; if (MD.repT <= 0) { if (G.giant && Math.min(Math.abs(Math.abs(lx) - 140), Math.abs(Math.abs(lz) - 140)) < 30) MD.repT = 10; else mtRepair(); } }
}
function mtTick(dt, t, lit, P, lx, lz) {
  if (!MT.g) return; try { mtGiant(dt, lx, lz); } catch (e) { console.warn('metro yıkım', e); } const near = Math.min(Math.abs(Math.abs(lx) - 140), Math.abs(Math.abs(lz) - 140)) < 80 || MT.ride; MT.g.visible = true;
  if (MT.dw > 0) { MT.dw -= dt; MT.v = 0; if (MT.dw <= 0) { MT.nextI = (MT.at + 1) % MT.st.length; MT.at = -1; try { if (MT.ride) G.showMsg('🚇 ' + adT('Kapılar kapanıyor') + ' · ' + adT('Sonraki durak') + ': ' + MT.st[MT.nextI].nm, 2.4); } catch (e) {} } }
  else { const S = MT.st[MT.nextI]; let d = S.s - MT.s; if (d < 0) d += MT.len; const bk = mtBrkAhead(), hold = bk < d + 1, dd = hold ? Math.max(0, bk - 9) : d, tv = hold && dd < .4 ? 0 : Math.min(17, Math.sqrt(2 * 1.4 * Math.max(0, dd)) + (hold ? 0 : .4)); MT.v += Math.max(-3, Math.min(1.3, (tv - MT.v) * 2)) * dt; if (MT.v < 0) MT.v = 0; MT.s += MT.v * dt;
    if (hold) { if (dd < .6 && !MT.halt) { MT.halt = true; try { if (MT.ride) G.showMsg('⚠️ ' + adT('Hat hasarlı! Tren durdu, onarım bekleniyor'), 3); } catch (e) {} } } else MT.halt = false;
    if (!hold && d < .3) { MT.s = S.s; MT.at = MT.nextI; MT.dw = 9; try { G.play('ui'); if (MT.ride) G.showMsg('🚉 ' + S.nm + ' · ' + adT('V: in'), 3); } catch (e) {} } }
  const o = {}; MT.cars.forEach((c, i) => { mtAt(MT.s - i * 14.2, o); c.g.position.set(o.x, MT.Y + .15, o.z); c.g.rotation.y = o.ry; c.roof.visible = !(MT.ride && i === 1); });
  MT.win.emissiveIntensity = .2 + lit * 1.4; MT.led.color.setHSL(.55 + .05 * Math.sin(t * .7), 1, .45 + lit * .2);
  if (MT.spark) MT.spark.material.opacity = MT.v > 4 && Math.random() < .08 + lit * .15 ? 1 : MT.spark.material.opacity * .8;
  if (MT.ride) { const c = MT.cars[1].g, A = CA(); G.player.position.set(A.cx + c.position.x, MT.Y + .95, A.cz + c.position.z); try { G.vel.set(0, 0, 0); G.onGround = true; } catch (e) {} }
}
function mtGround(x, z, y, g) {
  if (!MT.g) return g; if (MT.ride) { const c = MT.cars[1].g.position; return Math.hypot(x - c.x, z - c.z) < 5 ? Math.max(g, MT.Y + .95) : g; }
  if (y < MT.Y - 2) return g; for (const S of MT.st) { if (Math.abs(x - S.px) < S.hw + .1 && Math.abs(z - S.pz) < S.hd + .1) return Math.max(g, MT.Y + .8); const bx = (S.kx + S.px) / 2, bz = (S.kz + S.pz) / 2; if (Math.abs(x - bx) < (S.ax === 'z' ? 4 : 1.2) && Math.abs(z - bz) < (S.ax === 'z' ? 1.2 : 4)) return Math.max(g, MT.Y + .8); }
  return g;
}
function mtGo(S, up) { const A = CA(), P = G.player.position; if (up) P.set(A.cx + S.px, MT.Y + 1, A.cz + S.pz); else P.set(A.cx + S.kx - (S.ax === 'z' ? S.sg * 2.2 : 0), .1, A.cz + S.kz - (S.ax === 'x' ? S.sg * 2.2 : 0)); try { G.vel.set(0, 0, 0); G.play('ui'); } catch (e) {} }
function mtPrompt() {
  if (!MT.g || G.curKey !== 'city') return null; const A = CA(), P = G.player.position, lx = P.x - A.cx, lz = P.z - A.cz, V = G.touchMode ? '👆 ' : 'V — ';
  if (MT.ride && MT.halt && MT.at < 0) return [V + '🪜 ' + adT('Acil çıkış: aşağı in'), () => { MT.ride = false; const c = MT.cars[1].g.position, A2 = CA(); G.player.position.set(A2.cx + c.x + 4, .1, A2.cz + c.z); try { G.vel.set(0, 0, 0); } catch (e) {} G.showMsg('🪜 ' + adT('Acil çıkıştan indin'), 1.6); }];
  if (MT.ride) return MT.at >= 0 ? [V + '🚪 ' + MT.st[MT.at].nm + ' ' + adT('durağında in'), () => { const S = MT.st[MT.at]; MT.ride = false; mtGo(S, true); G.showMsg('🚉 ' + S.nm, 1.4); }] : ['🚇 ' + adT('Sonraki durak') + ': ' + MT.st[MT.nextI].nm, () => {}];
  if (G.giant) return null;
  for (const S of MT.st) { if (Math.hypot(lx - S.kx, lz - S.kz) < 3.4 && P.y < 3) return [V + '🛗 ' + adT('Metro asansörü') + ' · ' + S.nm, () => mtGo(S, true)];
    if (P.y > MT.Y - 1 && Math.abs(lx - S.px) < S.hw + 2 && Math.abs(lz - S.pz) < S.hd + 2) { const here = MT.at >= 0 && MT.st[MT.at] === S; if (here) return [V + '🚇 ' + adT('Metroya bin') + ' (' + adT('Sonraki') + ': ' + MT.st[(MT.at + 1) % MT.st.length].nm + ')', () => { MT.ride = true; K.camP = null; G.showMsg('🚇 ' + adT('Metrodasın · durakta V ile in'), 2.4); }];
      let d = S.s - MT.s; if (d < 0) d += MT.len; return [V + '⬇️ ' + adT('Asansörle in') + ' · 🚇 ' + Math.ceil(d / 12 + 3) + ' ' + adT('sn'), () => mtGo(S, false)]; } }
  return null;
}

/* ---------- 🏪 sokaklar: tenteler, dükkân tabelaları, vitrinler, saksılar, antenler ---------- */
const SHOPS = [['☕ KAFE', '#6d3b1f', 0x8d5524], ['🥖 FIRIN', '#e65100', 0xff9800], ['💊 ECZANE', '#00897b', 0x26a69a], ['✂️ BERBER', '#c62828', 0xe53935], ['📚 KİTAP', '#283593', 0x3949ab], ['💐 ÇİÇEK', '#ad1457', 0xec407a], ['🍔 BURGER', '#f9a825', 0xfdd835], ['🥙 DÖNER', '#4e342e', 0x6d4c41]];
function streetDetail() {
  const B = G.CITY.bld, aw = [], ant = [], pots = [];
  B.forEach(b => { if (b.dead || b[5] || b.office) return; const [x, z, w, d, h] = b, cx = BK(Math.round((x + 245) / 70)), cz = BK(Math.round((z + 245) / 70));
    const faces = [[Math.sign(x - cx) || 1, 0], [0, Math.sign(z - cz) || 1]]; for (const [fx, fz] of faces) { if (rr() < .3) continue; const fw = fx ? d : w, nn = fw > 30 ? 3 : 1;
      for (let q = 0; q < nn; q++) { const off = nn > 1 ? (q - 1) * fw / 3.2 : RR(-fw / 6, fw / 6), px = x + fx * (w / 2 + .02) + (fz ? off : 0), pz = z + fz * (d / 2 + .02) + (fx ? off : 0); aw.push([px, pz, Math.atan2(fx, fz), Math.min(7, fw * .3), (rr() * SHOPS.length) | 0]); if (rr() < .5) pots.push([px + fx * .8 + fz * 3.6, pz + fz * .8 + fx * 3.6]); } }
    if (h > 38 && rr() < .7) ant.push([x + RR(-w / 4, w / 4), z + RR(-d / 4, d / 4), h]); });
  const g = new T.Group(); K.g.add(g); const Mx = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler(), p3 = new T.Vector3(), S3 = new T.Vector3(), col = new T.Color();
  const awM = new T.InstancedMesh(new T.BoxGeometry(1, .1, 1.7), M(0xffffff, { roughness: .9 }), aw.length), vit = new T.InstancedMesh(new T.PlaneGeometry(1, 2.4), new T.MeshStandardMaterial({ color: 0x223040, roughness: .15, metalness: .3, emissive: 0xffd9a0, emissiveIntensity: 0 }), aw.length);
  aw.forEach(([x, z, ry, w, k], i) => { E.set(.38, ry, 0, 'YXZ'); q.setFromEuler(E); const fx = Math.sin(ry), fz = Math.cos(ry); awM.setMatrixAt(i, Mx.compose(p3.set(x + fx * .75, 3.45, z + fz * .75), q, S3.set(w, 1, 1))); awM.setColorAt(i, col.setHex(SHOPS[k][2]));
    q.setFromAxisAngle(UP, ry); vit.setMatrixAt(i, Mx.compose(p3.set(x + fx * .03, 1.55, z + fz * .03), q, S3.set(w * .9, 1, 1))); });
  g.add(awM, vit); K.vit = vit.material;
  K.signM = SHOPS.map(([t, bg]) => { const tx = canvasTex(256, 64, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffffaa'; c.lineWidth = 4; c.strokeRect(3, 3, W - 6, H - 6); c.fillStyle = '#fff'; c.font = 'bold 34px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, H / 2 + 2); }); return new T.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .25 }); });
  SHOPS.forEach((s, k) => { const L = aw.filter(a => a[4] === k); if (!L.length) return; const im = new T.InstancedMesh(new T.PlaneGeometry(3.2, .8), K.signM[k], L.length); L.forEach(([x, z, ry], i) => { q.setFromAxisAngle(UP, ry); im.setMatrixAt(i, Mx.compose(p3.set(x + Math.sin(ry) * .06, 4.45, z + Math.cos(ry) * .06), q, S3.set(1, 1, 1))); }); g.add(im); });
  const pot = new T.InstancedMesh(new T.CylinderGeometry(.45, .35, .7, 8), M(0x8d6e63), pots.length), bush = new T.InstancedMesh(new T.IcosahedronGeometry(.55, 0), M(0x43a047), pots.length);
  pots.forEach(([x, z], i) => { pot.setMatrixAt(i, Mx.makeTranslation(x, .35, z)); bush.setMatrixAt(i, Mx.makeTranslation(x, .95, z)); bush.setColorAt(i, col.setHSL(.28 + rr() * .08, .55, .32 + rr() * .1)); }); g.add(pot, bush);
  const am = new T.InstancedMesh(new T.CylinderGeometry(.06, .12, 9, 5), M(0x9e9e9e, { metalness: .6 }), ant.length), bl = new T.InstancedMesh(new T.SphereGeometry(.28, 8, 6), new T.MeshBasicMaterial({ color: 0xff1744, transparent: true, toneMapped: false }), ant.length);
  ant.forEach(([x, z, h], i) => { am.setMatrixAt(i, Mx.makeTranslation(x, h + 4.5, z)); bl.setMatrixAt(i, Mx.makeTranslation(x, h + 9.1, z)); }); g.add(am, bl); K.blink = bl.material;
}
function detailTick(t, lit) { if (K.vit) K.vit.emissiveIntensity = lit * .9; if (K.signM) for (const m of K.signM) m.emissiveIntensity = .25 + lit * 1.1; if (K.blink) K.blink.opacity = (Math.sin(t * 3) > .3 ? 1 : .1); }

/* ---------- ⏱️ her kare ---------- */
let doorT = 0, cutT = 0;
// 🏃 kaçış: dev yaklaşınca ya da biri silah çekince kent insanları koşarak uzaklaşır, sakinleşince yerlerine döner (kimse ezilmez)
function fleeTick(n, dt) {
  const h = n.h, F = K.flee; if (h.parent !== K.g && !(LIFE.mk && h.parent === LIFE.mk.IN)) return false; if (!n.flee && h.position.y > 1.2) return false;
  if (F) { const dx = h.position.x - F.x, dz = h.position.z - F.z, d = Math.hypot(dx, dz) || 1;
    if (d < F.r) { if (!n.flee) n.flee = { x: h.position.x, y: h.position.y, z: h.position.z }; const sp = n.kid ? 6 : 7.2; h.position.x += dx / d * sp * dt; h.position.z += dz / d * sp * dt; h.position.y = 0; h.rotation.y = Math.atan2(dx, dz);
      try { G.animateStick(n.r, dt, { speed: sp, running: true }); } catch (e) {} n.r.armL.sh.rotation.x = n.r.armR.sh.rotation.x = -2.6 + Math.sin(K.U.t.value * 14 + n.ph) * .3; return true; }
    if (n.flee) { try { G.animateStick(n.r, dt, { speed: 0 }); } catch (e) {} h.rotation.y = Math.atan2(F.x - h.position.x, F.z - h.position.z); return true; } return false; }
  if (!n.flee) return false; const dx = n.flee.x - h.position.x, dz = n.flee.z - h.position.z, d = Math.hypot(dx, dz);
  if (d < .3) { h.position.set(n.flee.x, n.flee.y, n.flee.z); n.flee = null; return false; } const m = Math.min(d, 1.9 * dt); h.position.x += dx / d * m; h.position.z += dz / d * m; h.rotation.y = Math.atan2(dx, dz); try { G.animateStick(n.r, dt, { speed: 1.9 }); } catch (e) {} return true;
}
function npcTick(n, dt, t) {
  if ((K.flee || n.flee) && fleeTick(n, dt)) return;
  const r = n.r, h = n.h, p = n.pose, w = t * 8 + n.ph, S = (o, ax, v) => { o.rotation[ax] = v; };
  if (n.path) { const tp = n.path[n.pi], dx = tp[0] - h.position.x, dz = tp[1] - h.position.z, d = Math.hypot(dx, dz); if (d < .3) n.pi = (n.pi + 1) % n.path.length; else { h.position.x += dx / d * n.sp * dt; h.position.z += dz / d * n.sp * dt; h.rotation.y = Math.atan2(dx, dz); } try { G.animateStick(r, dt, { speed: n.sp }); } catch (e) {}
    if (n.cart) { n.cart.position.set(h.position.x + Math.sin(h.rotation.y) * .8, 0, h.position.z + Math.cos(h.rotation.y) * .8); n.cart.rotation.y = h.rotation.y; r.armL.sh.rotation.x = r.armR.sh.rotation.x = -1.2; } return; }
  try { G.animateStick(r, dt, { speed: p === 'walk' ? 1 : 0 }); } catch (e) {}
  const sit = () => { S(r.legL.hip, 'x', -1.5); S(r.legR.hip, 'x', -1.5); S(r.legL.kn, 'x', 1.5); S(r.legR.kn, 'x', 1.5); h.position.y = n.home.y - .3; };
  if (p === 'sit' || p === 'coffee' || p === 'type' || p === 'game' || p === 'sleep' || p === 'meet' || p === 'lazy') sit();
  if (p === 'type' || p === 'game') { S(r.armL.sh, 'x', -1.25 + Math.sin(w * 2.3) * .06); S(r.armR.sh, 'x', -1.25 + Math.cos(w * 2.1) * .06); S(r.armL.el, 'x', -.5); S(r.armR.el, 'x', -.5); if (p === 'game') S(r.head, 'y', Math.sin(t * 3) * .15); }
  else if (p === 'sleep') { S(r.armL.sh, 'x', -1.6); S(r.armR.sh, 'x', -1.6); S(r.armL.el, 'x', -1.4); S(r.armR.el, 'x', -1.4); if (r.neck) S(r.neck, 'x', .9); if (K.zzz && !K.zzzN) { K.zzzN = n; } }
  else if (p === 'coffee') { const k = Math.max(0, Math.sin(w * .4)); S(r.armR.sh, 'x', -.7 - k * 1.2); S(r.armR.el, 'x', -.6 - k * 1.1); }
  else if (p === 'phone' || p === 'lazy') { S(r.armR.sh, 'x', -1.4); S(r.armR.el, 'x', -1.3); S(r.head, 'x', .25); }
  else if (p === 'talk' || p === 'meet' || p === 'desk' || p === 'cashier' || p === 'barista') { S(r.armR.sh, 'x', -.5 + Math.sin(w * .8) * .45); S(r.armL.sh, 'x', -.3 + Math.sin(w * .6 + 1) * .3); if (p === 'barista' || p === 'cashier') S(r.armL.sh, 'x', -1 + Math.sin(w) * .2); }
  else if (p === 'pong') { S(r.armR.sh, 'x', -1.2 + Math.sin(t * 3 + n.ph) * .5); S(r.armR.sh, 'z', -.3); }
  else if (p === 'stock') { S(r.armL.sh, 'x', -1.6 + Math.sin(w * .5) * .4); S(r.armR.sh, 'x', -1.6 - Math.sin(w * .5) * .4); }
  else if (p === 'hoe' || p === 'shovel') { const k = (Math.sin(w * .42) + 1) / 2; S(r.armR.sh, 'x', -.55 - k * 1.25); S(r.armL.sh, 'x', -.45 - k * 1.15); S(r.armR.el, 'x', -.35); S(r.armL.el, 'x', -.5); }
  else if (p === 'sweep') { const k = Math.sin(w * .5); S(r.armR.sh, 'x', -.5); S(r.armL.sh, 'x', -.65); S(r.armR.sh, 'z', k * .35); S(r.armL.sh, 'z', k * .3); S(r.armR.el, 'x', -.2); S(r.armL.el, 'x', -.4); }
  else if (p === 'water') { S(r.armR.sh, 'x', -.8); S(r.armR.el, 'x', -.2 - (Math.sin(w * .3) + 1) * .22); }
  else if (p === 'laundry') { S(r.armR.sh, 'x', -2.75 + Math.sin(w * .4) * .15); S(r.armL.sh, 'x', -2.65 - Math.sin(w * .4) * .15); S(r.armR.el, 'x', -.15); S(r.armL.el, 'x', -.15); }
  else if (p === 'wood') { const c = (w * .35) % (Math.PI * 2), k = c < 3 ? c / 3 : c < 5.4 ? 1 : 1 - (c - 5.4) / .88; S(r.armR.sh, 'x', -.65 - k * 2.35); S(r.armL.sh, 'x', -.65 - k * 2.25); S(r.armR.el, 'x', -.2); S(r.armL.el, 'x', -.3); }
  else if (p === 'paint') { S(r.armR.sh, 'x', -1.4 + Math.sin(w * .5) * .55); S(r.armR.el, 'x', -.3); S(r.armL.sh, 'x', -.15); }
  else if (p === 'fix') { S(r.armR.sh, 'x', -1.05 - Math.abs(Math.sin(w * .9)) * .6); S(r.armR.el, 'x', -.6); S(r.armL.sh, 'x', -.9); S(r.armL.el, 'x', -.4); }
  else if (p === 'carry') { S(r.armR.sh, 'x', -1.1); S(r.armL.sh, 'x', -1.1); S(r.armR.el, 'x', -.85); S(r.armL.el, 'x', -.85); }
  else if (p === 'flag') { S(r.armR.sh, 'x', -2.5); S(r.armR.sh, 'z', Math.sin(w * .6) * .45); S(r.armR.el, 'x', -.1); }
  else if (p === 'pump') { S(r.armR.sh, 'x', -1.05); S(r.armR.el, 'x', -.3); S(r.armL.sh, 'x', -.12); }
  else if (p === 'fish') { S(r.armR.sh, 'x', -1.0 + Math.sin(w * .2) * .06); S(r.armL.sh, 'x', -.9); S(r.armR.el, 'x', -.35); S(r.armL.el, 'x', -.45); }
  else if (p === 'walk' || p === 'shop') { if (p === 'shop') { S(r.armR.sh, 'x', -.15); S(r.armL.sh, 'x', -.15); S(r.armR.el, 'x', -.1); S(r.armL.el, 'x', -.1); } h.position.x = n.home.x + Math.sin(t * .2 + n.ph) * 6; h.position.z = n.home.z + Math.cos(t * .2 + n.ph) * 6; h.rotation.y = t * .2 + n.ph + Math.PI; }
}
function tick(dt) {
  const ic = inCity(); if (K.hub) K.hub.visible = G.curKey === 'hub';
  if (!ic) { K.g.visible = false; if (H2B.built) { H2B.g.visible = false; if (H2B.c2c) H2B.c2c.dst.visible = false; if (H2B.c2k) H2B.c2k.dst.visible = false; for (const v of H2B.cc.values()) v.d.visible = false; } return; }
  if (!K.built) { try { build(); } catch (e) { console.warn('kent build', e); } }
  K.g.visible = true; if (!dt) return; K.dtL = dt; const t = (K.U.t.value += dt), A = CA(), P0 = G.player.position, P = H2B.built && P0.x - A.cx > HMID ? V3m.set(2 * A.cx + HD - P0.x, P0.y, 2 * A.cz - P0.z) : P0, lx = P.x - A.cx, lz = P.z - A.cz;
  { const S = G.giantS || 1, gi = G.giant && S >= 1.8; K.panicT = Math.max(0, (K.panicT || 0) - dt); const r = Math.min(80, Math.max(gi ? 9 + 5.5 * S : 0, K.panicT > 0 ? K.panicR || 0 : 0)); K.flee = r ? { x: lx, z: lz, r } : null; }   // 🏃 dev / silah: herkes kaçar
  for (const f of K.anim) f(t);
  if (DS.workers && (K.wkF = (K.wkF || 0) + 1) % 12 === 0) for (const n of DS.workers) n.h.visible = Math.hypot(n.h.position.x - lx, n.h.position.z - lz) < 150;   // 👷 uzaktaki işçiler çizilmez
  { let lit = 0; try { const N = G.CITY.uNight ? (G.CITY.uNight.value - .08) / .95 : (G.DAY.N || 0); lit = Math.max(0, Math.min(1, N)); } catch (e) {} nightTick(t, lit); detailTick(t, lit); mtTick(dt, t, lit, P, lx, lz); }
  // 🚗 otoyol / dağ yolu trafiği
  for (const c of K.cars) { c.s += c.dir * c.sp * dt; if (c.s > c.r.len) c.s -= c.r.len; if (c.s < 0) c.s += c.r.len; const p = roadAt(c.r, c.s, V1); const a = p.dir + (c.dir < 0 ? Math.PI : 0), nx = Math.cos(p.dir), nz = -Math.sin(p.dir); c.g.position.set(p.x + nx * c.off, p.y + (c.ground ? .22 : .05), p.z + nz * c.off); c.g.rotation.y = a; }
  try { desertTick(dt); } catch (e) {}   // 🏜️ çöl otobanı trafiği
  try { h2Tick(dt); } catch (e) { console.warn('h2', e); }   // 🗺️ ikinci şehir, boğaz, köprüler
  // 💧 fıskiyeler
  for (const f of K.fount) { if (Math.hypot(f.x - lx, f.z - lz) > 160) continue; for (let k = 0; k < f.jets; k++) { const a = k / f.jets * Math.PI * 2 + t * .4, s = 1 + .3 * Math.sin(t * 2 + k); wEmit(f.x + Math.cos(a) * (f.r - .8), .6, f.z + Math.sin(a) * (f.r - .8), -Math.cos(a) * 1.2, 4.5 * s, -Math.sin(a) * 1.2, 1.4); } wEmit(f.x, 2.1, f.z, R(-.4, .4), 7 + Math.sin(t * 3) * 2, R(-.4, .4), 1.6); wEmit(f.x, 2.1, f.z, R(-.6, .6), 6, R(-.6, .6), 1.5); }
  for (let i = 0; i < NW; i++) { const d = wD[i]; if (d.l <= 0) continue; d.l -= dt; if (d.l <= 0 || wPos[i * 3 + 1] < .45) { wPos[i * 3 + 1] = -1e5; d.l = 0; continue; } d.v.y -= 9.8 * dt; wPos[i * 3] += d.v.x * dt; wPos[i * 3 + 1] += d.v.y * dt; wPos[i * 3 + 2] += d.v.z * dt; } wGeo.attributes.position.needsUpdate = true;
  // 🚪 otomatik kapılar
  for (const d of K.doors) { const near = Math.hypot(P.x - (A.cx + d.x), P.z - (A.cz + d.z)) < 4.5; d.k += ((near ? 1 : 0) - d.k) * Math.min(1, dt * 5); d.l.position.x = -d.w - d.k * 3.6; d.r.position.x = d.w + d.k * 3.6; }
  // 🏠 içerideyken çatı / üst katlar gizlenir (içeriyi görürsün)
  cutT -= dt; if (cutT <= 0) { cutT = .15; const groups = new Map(); for (const c of K.cut) { const inside = Math.abs(lx - c.x) < c.hx && Math.abs(lz - c.z) < c.hz && P.y < c.ymax + 1; for (const h of c.hide) groups.set(h, (groups.get(h) || false) || inside); } for (const [h, hid] of groups) h.visible = !hid; }
  // 🧍 iç mekân ve park kişileri (yakındakiler)
  let k = 0; for (const n of K.npcs) { const wp = n.h.getWorldPosition(V2); if (Math.hypot(wp.x - P.x, wp.z - P.z) > 90) continue; npcTick(n, dt, t); if (++k > 70) break; }
  if (K.zzz && K.zzzN) { const wp = K.zzzN.h.position; K.zzz.position.set(wp.x + .3, wp.y + 1.9 + Math.sin(t * 2) * .1, wp.z); K.zzz.material.opacity = .5 + .5 * Math.sin(t * 2); }
}
window.__kent = { tick, ground, K, mh, makeCar, TUN, PL, GP, MT, BK, upCars: upgradeCityCars, mtBreak, mtRepair, MD, DS, kenney, parkNear, parkTake, parkPut, H2B, brkAt, brkRepair, chDepth, twFloor, LIFE, brkB: () => K.brkB, brkBld, mkRoof, mkTake, panic: (r, t) => { K.panicR = r; K.panicT = Math.max(K.panicT || 0, t); } };
function mtCam(c) { if (!MT.ride || !MT.g) return null; const car = MT.cars[1].g, A = CA(), ry = car.rotation.y, f = V1.set(Math.sin(ry), 0, Math.cos(ry)), p = V2.set(A.cx + car.position.x - f.x * 13 + f.z * 6, MT.Y + 8.5, A.cz + car.position.z - f.z * 13 - f.x * 6);
  if (!K.camP) K.camP = p.clone(); K.camP.lerp(p, .12); c.position.copy(K.camP); const l = (K.camL = K.camL || new T.Vector3()).set(A.cx + car.position.x, MT.Y + 1.6, A.cz + car.position.z); c.lookAt(l); return l; }
(window.__sx = window.__sx || []).push({ prompt: mtPrompt, cam: mtCam });
})(window.__sftG);

/* 🏫 S.F.T · Amerikan okulu (okul.js) — ışınlanma noktasından girilir (köyde 🏫 kapısı).
   Tek katlı ayrıntılı okul: koridor ve dolaplar, 4 sınıf (Matematik, Fen laboratuvarı, Resim, Tarih/Müzik), kafeterya, kütüphane, spor salonu,
   müdür odası, idare (sekreterlik), öğretmenler odası; bahçe: bayrak direği, basketbol sahası, çiçek bahçesi, banklar, okul servisleri, arka saha.
   Öğrenciler ve öğretmenler oyunun kendi çöp adamları: zil çalar, derse girerler, öğretmenler derste farklı şeyler yapar (tahtaya yazar, deney yapar,
   resim, harita/müzik, beden), öğrenciler fısıldaşır, parmak kaldırır, teneffüste dolaplarını açar, bahçede top oynar, zıplar, dedikodu yapar;
   öğle arasında kafeteryada yemek yerler. Yanlış bir şey yaparsan (derste konuşmak, kâğıt top atmak, dersi kırmak, koridorda koşmak,
   öğretmenler odasına girmek) uyarı alırsın; 3 uyarıda müdür odasına gidersin: müdürle konuşma, ceza süresi, gizlice kaçma, masadaki eşyaları devirme.
   ⚙️ Okul ayarları (sandbox): zil, ders süreleri, öğrenci sayısı, dersler, öğretmen sertliği, ceza aç/kapat, yangın tatbikatı, okul partisi, hızlı git.
   Okulda silah yok ve dev olunmaz. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => (G.adT ? G.adT(s) : s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI, TAU = PI * 2;
const LATER = [], later = (f, ms) => LATER.push([(G.elapsed || 0) + ms / 1000, f]);   // oyun zamanıyla gecikme (duraklatınca bekler)
const say = (t, d = 2.2) => { try { G.showMsg(t, d); } catch (e) {} }, snd = (k, o) => { try { G.play(k, o); } catch (e) {} };
const A = G.AREAS.school = { cx: 48000, cz: 15000, r: 70, box: { hx: 66, hz: 52 }, bg: 0xa8d6ff, fog: [110, 300], sky: 0xa8d6ff, gnd: 0x6aa84f, sunC: 0xfff4e0, sunI: 1.15 };
const inS = () => G.curKey === 'school';
const OK = { built: false, g: null, roof: null, acts: [], stu: [], tea: [], obs: [], items: [], boards: {}, per: 0, perT: 0, warn: 0, det: null, seat: null, rum: [], bubs: [], lastP: new T.Vector3(), spd: 0, outT: 0, lock: [], ball: null, set: null, fire: null, party: 0, msgT: 0, myLocker: 7, quiz: null, food: null, book: null };
const SET = OK.set = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('sftOkul') || '{}'); } catch (e) {} return Object.assign({ ders: 150, ten: 60, ogle: 90, n: 24, sert: 1, ceza: true, subj: ['mat', 'fen', 'resim', 'tarih'] }, s); })();
const save = () => { try { localStorage.setItem('sftOkul', JSON.stringify(SET)); } catch (e) {} };
const W = (x, z, y = 0, out = new T.Vector3()) => out.set(A.cx + x, y, A.cz + z);
/* ---------- birleşik statik geometri (az çizim çağrısı) ---------- */
const M4 = new T.Matrix4(), QQ = new T.Quaternion(), EE = new T.Euler(), VV = new T.Vector3(), SS = new T.Vector3();
let BAG = new Map();
const gB = new T.BoxGeometry(1, 1, 1), gC = new T.CylinderGeometry(.5, .5, 1, 14), gC6 = new T.CylinderGeometry(.5, .5, 1, 8), gS = new T.SphereGeometry(.5, 14, 10), gP = new T.PlaneGeometry(1, 1), gCone = new T.ConeGeometry(.5, 1, 10);
function put(mat, geo, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); M4.compose(VV.set(x, y, z), QQ.setFromEuler(EE.set(rx, ry, rz)), SS.set(sx, sy, sz)); g.applyMatrix4(M4); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); let L = BAG.get(mat); if (!L) BAG.set(mat, L = []); L.push(g); }
const B = (mat, x, y, z, w, h, d, ry = 0) => put(mat, gB, x, y, z, w, h, d, ry);
function flush(par, shadow = true) { for (const [mat, L] of BAG) { let g = null; try { g = G.mergeGeometries(L, false); } catch (e) {} if (!g) continue; const m = new T.Mesh(g, mat); m.castShadow = shadow && !(MAT.NOSH && MAT.NOSH.has(mat)); m.receiveShadow = true; par.add(m); for (const x of L) x.dispose(); } BAG = new Map(); }
const texC = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const MAT = {};
function mats() {
  if (MAT.wall) return MAT; const S = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: .05 }, o));
  const tile = texC(256, 256, (x, w) => { const cs = ['#e8e4dc', '#d9d4ca', '#e8e4dc', '#bfcbd6']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = cs[(i + j * 3 + (i * j)) % 4]; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, w); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(40, 20);
  const brick = texC(256, 128, (x, w, h) => { x.fillStyle = '#b5523b'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9d0c4'; for (let r = 0; r < 8; r++) { x.fillRect(0, r * 16, w, 2); for (let c = 0; c < 9; c++) x.fillRect(((c * 32) + (r % 2) * 16) % w, r * 16, 2, 16); } for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${90 + Math.random() * 60},${30 + Math.random() * 20},20,.25)`; x.fillRect(Math.random() * w, Math.random() * h, 14, 6); } }); brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(20, 2);
  const wood = texC(256, 256, (x, w) => { x.fillStyle = '#c99a5f'; x.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#d2a76c' : '#bf8f55'; x.fillRect(0, i * 16, w, 15); } x.strokeStyle = 'rgba(80,50,20,.25)'; for (let i = 0; i < 60; i++) { x.beginPath(); const y = Math.random() * w; x.moveTo(0, y); x.bezierCurveTo(80, y + 4, 160, y - 4, w, y); x.stroke(); } }); wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(6, 6);
  const carpet = texC(128, 128, (x, w) => { x.fillStyle = '#2f5d8a'; x.fillRect(0, 0, w, w); for (let i = 0; i < 400; i++) { x.fillStyle = Math.random() < .5 ? '#2a5480' : '#356797'; x.fillRect(Math.random() * w, Math.random() * w, 2, 2); } }); carpet.wrapS = carpet.wrapT = T.RepeatWrapping; carpet.repeat.set(8, 8);
  const grass = texC(128, 128, (x, w) => { x.fillStyle = '#5f9e45'; x.fillRect(0, 0, w, w); for (let i = 0; i < 600; i++) { x.fillStyle = Math.random() < .5 ? '#6aab4e' : '#558f3e'; x.fillRect(Math.random() * w, Math.random() * w, 1, 3); } }); grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(60, 60);
  const usa = texC(256, 135, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#fff' : '#b22234'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w * .4, h * 7 / 13); x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) for (let j = 0; j < (i % 2 ? 5 : 6); j++) { x.beginPath(); x.arc(8 + j * 17 + (i % 2) * 8, 6 + i * 8, 2, 0, TAU); x.fill(); } });
  Object.assign(MAT, { wall: S(0xf1ead9), wall2: S(0xdfe9f2), tile: S(0xffffff, { map: tile }), brick: S(0xffffff, { map: brick, roughness: .9 }), trim: S(0x2a4f7a), roof: S(0x5a5f66, { roughness: .9 }), ceil: S(0xf7f5ee, { side: T.BackSide }), ceilF: S(0xf7f5ee), win: S(0xbfe3ff, { emissive: 0x9fd4ff, emissiveIntensity: .55, metalness: .4, roughness: .15 }),
    frame: S(0xe8e8e8, { metalness: .4, roughness: .4 }), locker: S(0x2f6fb5, { metalness: .5, roughness: .45 }), locker2: S(0x1f4f8a, { metalness: .5, roughness: .45 }), metal: S(0x9aa3ad, { metalness: .7, roughness: .35 }), dark: S(0x2b2f36), wood: S(0xffffff, { map: wood }), woodD: S(0x7a4b2a), desk: S(0xd8b98a), chair: S(0x3b78c2, { roughness: .6 }), chairR: S(0xc7453b, { roughness: .6 }),
    white: S(0xffffff, { roughness: .5 }), green: S(0x2f5a3a), cork: S(0xb98c55), paperC: S(0xfafafa), redM: S(0xd32f2f), yel: S(0xf9c623), yelBus: S(0xf7b500, { metalness: .2, roughness: .5 }), blk: S(0x15171b), glass: S(0x9ad1ff, { transparent: true, opacity: .35, metalness: .3, roughness: .1 }), gold: S(0xd8b04a, { metalness: .9, roughness: .25 }),
    carpet: S(0xffffff, { map: carpet }), gym: S(0xffffff, { map: wood }), grass: S(0xffffff, { map: grass, roughness: 1 }), asph: S(0x3d4148, { roughness: .95 }), conc: S(0xbdbab2, { roughness: .95 }), court: S(0x2f6b8f, { roughness: .85 }), lineW: S(0xffffff, { emissive: 0x333333 }), track: S(0xb5543f, { roughness: .95 }), leaf: S(0x3f8f3a), trunk: S(0x6b4a2b), flower: [S(0xe53935), S(0xfdd835), S(0xab47bc), S(0xff8a65), S(0xffffff)],
    usa: new T.MeshStandardMaterial({ map: usa, side: T.DoubleSide, roughness: .8 }), lamp: S(0xffffff, { emissive: 0xfff6e0, emissiveIntensity: 1.2 }), plant: S(0x2e7d32), pot: S(0xa1552c), books: [S(0xc62828), S(0x1565c0), S(0x2e7d32), S(0xf9a825), S(0x6a1b9a), S(0x00838f)], food: S(0xe0a040), tray: S(0x9e9e9e), steel: S(0xc8ced6, { metalness: .8, roughness: .25 }) });
  for (const k of ['wall', 'wall2', 'desk', 'chair', 'chairR', 'woodD', 'locker', 'locker2', 'metal', 'white', 'blk', 'dark', 'cork', 'green', 'paperC', 'steel', 'tray', 'trim', 'redM', 'yel', 'gold', 'plant', 'pot', 'food', 'frame', 'ceilF']) { const m = MAT[k]; m.emissive = m.color.clone().multiplyScalar(.32); }
  for (const m of MAT.books) m.emissive = m.color.clone().multiplyScalar(.3);
  for (const k of ['tile', 'carpet', 'gym', 'wood']) { const m = MAT[k]; m.emissive = new T.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .32; }
  MAT.NOSH = new Set([MAT.ceilF, MAT.lamp, MAT.win, MAT.tile, MAT.carpet, MAT.gym, MAT.grass, MAT.asph, MAT.conc, MAT.court, MAT.lineW, MAT.track, MAT.glass]);
  return MAT;
}
const sign = (txt, w, h, bg = '#1f3b5c', fg = '#fff', fs = 0) => new T.MeshBasicMaterial({ map: texC(512, Math.round(512 * h / w), (x, W2, H2) => { x.fillStyle = bg; x.fillRect(0, 0, W2, H2); x.fillStyle = fg; x.font = `800 ${fs || Math.round(H2 * .55)}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W2 / 2, H2 / 2 + 2); }), toneMapped: false });
function plane(par, mat, x, y, z, w, h, ry = 0, rx = 0) { const m = new T.Mesh(gP, mat); m.position.set(x, y, z); m.scale.set(w, h, 1); m.rotation.set(rx, ry, 0, 'YXZ'); par.add(m); return m; }
/* ---------- yerleşim (okul yerel koordinatı; +z = ön bahçe) ---------- */
const HH = 4.2, WT = .3;   // kat yüksekliği, duvar kalınlığı
const ROOMS = {   // [x0, z0, x1, z1], kapı x (koridor duvarında), ad, tabela
  mat: { r: [-40, -30, -24, -12], dx: -32, ad: 'Matematik', tab: 'ROOM 101 · MATH', cls: true, sub: 0 },
  fen: { r: [-24, -30, -8, -12], dx: -16, ad: 'Fen laboratuvarı', tab: 'ROOM 102 · SCIENCE LAB', cls: true, sub: 1 },
  kaf: { r: [-8, -30, 8, -12], dx: 0, dw: 4, ad: 'Kafeterya', tab: 'CAFETERIA' },
  res: { r: [8, -30, 24, -12], dx: 16, ad: 'Resim', tab: 'ROOM 103 · ART', cls: true, sub: 2 },
  tar: { r: [24, -30, 40, -12], dx: 32, ad: 'Tarih / Müzik', tab: 'ROOM 104 · HISTORY', cls: true, sub: 3 },
  ogr: { r: [-40, -6, -26, 10], dx: -33, ad: 'Öğretmenler odası', tab: "TEACHERS' LOUNGE", south: true },
  mud: { r: [-26, -6, -14, 10], dx: -20, ad: 'Müdür odası', tab: "PRINCIPAL'S OFFICE", south: true },
  ida: { r: [-14, -6, -5, 10], dx: -9.5, ad: 'İdare / Sekreterlik', tab: 'MAIN OFFICE', south: true },
  lob: { r: [-5, -6, 5, 10], dx: 0, dw: 8, ad: 'Giriş holü', tab: 'WELCOME', south: true },
  kut: { r: [5, -6, 20, 10], dx: 12.5, ad: 'Kütüphane', tab: 'LIBRARY', south: true },
  spo: { r: [20, -6, 40, 10], dx: 30, dw: 3, ad: 'Spor salonu', tab: 'GYM', south: true },
};
const HALL = [-40, -12, 40, -6];
const SUBJ = { mat: ['📐', 'Matematik'], fen: ['🧪', 'Fen'], resim: ['🎨', 'Resim'], tarih: ['🗺️', 'Tarih'], muzik: ['🎵', 'Müzik'], ing: ['📖', 'İngilizce'] };
const doorPts = k => { const r = ROOMS[k], s = r.south; return { inn: [r.dx, s ? -4.6 : -13.4], out: [r.dx, s ? -7.6 : -10.4] }; };
function zoneAt(x, z) { if (x >= HALL[0] && x <= HALL[2] && z >= HALL[1] && z <= HALL[3]) return 'hall'; for (const k in ROOMS) { const r = ROOMS[k].r; if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return k; } return 'yard'; }
/* ---------- 🧱 inşa ---------- */
const OBS = [];   // G.obstacles'a eklenenler (okul yerel → dünya)
const obB = (x, z, w, d, top = HH, o = {}) => OBS.push(Object.assign({ box: true, x: A.cx + x, z: A.cz + z, hx: w / 2, hz: d / 2, top, h: top, sk: 1 }, o));
const obC = (x, z, r, top = 3) => OBS.push({ x: A.cx + x, z: A.cz + z, r, top, h: top, sk: 1 });
function wallX(z, x0, x1, gaps = [], mat, ext = null, win = null) {   // x boyunca duvar (kapı boşluklu)
  const segs = []; let a = x0; for (const [c, w] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (c - w / 2 > a) segs.push([a, c - w / 2]); a = c + w / 2; B(mat, c, 2.5 + (HH - 2.5) / 2, z, w, HH - 2.5, WT); if (ext) B(ext, c, 2.5 + (HH - 2.5) / 2, z + ext.o, w, HH - 2.5, .06); } if (x1 > a) segs.push([a, x1]);
  for (const [s, e] of segs) { const w = e - s, c = (s + e) / 2; B(mat, c, HH / 2, z, w, HH, WT); obB(c, z, w, WT + .1); if (ext) B(ext, c, HH / 2, z + ext.o, w, HH, .06); }
}
function wallZ(x, z0, z1, gaps = [], mat, ext = null) {
  const segs = []; let a = z0; for (const [c, w] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (c - w / 2 > a) segs.push([a, c - w / 2]); a = c + w / 2; B(mat, x, 2.5 + (HH - 2.5) / 2, c, WT, HH - 2.5, w); if (ext) B(ext, x + ext.o, 2.5 + (HH - 2.5) / 2, c, .06, HH - 2.5, w); } if (z1 > a) segs.push([a, z1]);
  for (const [s, e] of segs) { const d = e - s, c = (s + e) / 2; B(mat, x, HH / 2, c, WT, HH, d); obB(x, c, WT + .1, d); if (ext) B(ext, x + ext.o, HH / 2, c, .06, HH, d); }
}
const winX = (x, z, w, side) => { const M = mats(); for (const s of side) { put(M.win, gP, x, 1.95, z + s * .17, w, 1.5, 1, s > 0 ? 0 : PI); } B(M.frame, x, 1.2, z, w + .2, .08, WT + .12); B(M.frame, x, 2.72, z, w + .2, .08, WT + .12); for (let i = 0; i <= 3; i++) B(M.frame, x - w / 2 + i * w / 3, 1.95, z, .07, 1.6, WT + .12); };
const winZ = (x, z, w, side) => { const M = mats(); for (const s of side) put(M.win, gP, x + s * .17, 1.95, z, w, 1.5, 1, s > 0 ? PI / 2 : -PI / 2); B(M.frame, x, 1.2, z, WT + .12, .08, w + .2); B(M.frame, x, 2.72, z, WT + .12, .08, w + .2); for (let i = 0; i <= 3; i++) B(M.frame, x, 1.95, z - w / 2 + i * w / 3, WT + .12, 1.6, .07); };
function desk(x, z, M, stuff = true, red = false) {   // sıra + sandalye (öğrenci tahtaya, -z'ye bakar)
  B(M.desk, x, .74, z, .78, .05, .55); B(M.metal, x, .38, z - .22, .7, .7, .04); for (const s of [-1, 1]) B(M.metal, x + s * .36, .37, z, .04, .72, .5);
  B(red ? M.chairR : M.chair, x, .45, z + .5, .44, .05, .42); B(red ? M.chairR : M.chair, x, .72, z + .72, .44, .42, .05); for (const s of [-1, 1]) B(M.metal, x + s * .19, .22, z + .5, .03, .44, .38);
  if (stuff) { const r = Math.random(); B(pick([M.white, M.books[1], M.books[3]]), x - .12, .775, z + .02, .28, .02, .36, R(-.2, .2)); if (r < .75) B(pick(M.books), x + .22, .79, z - .14, .2, .05, .07, R(-.4, .4)); if (r < .6) put(pick([M.chair, M.chairR, M.books[2], M.books[5]]), gC, x + .3, .86, z + .14, .07, .2, .07); if (r < .5) put(M.yel, gC6, x + .05, .772, z - .05, .012, .17, .012, R(0, PI), 0, PI / 2);
    if (Math.random() < .55) B(pick(M.books), x + .33, .2, z + .62, .3, .38, .16, R(-.3, .3)); }
  obB(x, z, .8, .58, .78);
}
function locker(x, z, f, M, n) { for (let i = 0; i < n; i++) { const lx = x + i * .46; B(i % 2 ? M.locker : M.locker2, lx, 1.0, z, .44, 1.95, .48); for (let v = 0; v < 3; v++) B(M.dark, lx, 1.62 + v * .06, z + f * .245, .3, .02, .01); B(M.metal, lx + .13, 1.05, z + f * .25, .03, .14, .03); } }
function tree(par, x, z, s = 1) { const M = mats(); put(M.trunk, gC6, x, 1.2 * s, z, .35 * s, 2.4 * s, .35 * s); put(M.leaf, gS, x, 3.2 * s, z, 3 * s, 2.6 * s, 3 * s); put(M.leaf, gS, x + .6 * s, 2.7 * s, z + .4 * s, 2 * s, 1.8 * s, 2 * s); obC(x, z, .35 * s, 2.4 * s); }
function build() {
  if (OK.built) return; OK.built = true; const M = mats(), g = OK.g = new T.Group(); g.position.set(A.cx, 0, A.cz); G.scene.add(g); OK.ag = new T.Group(); G.scene.add(OK.ag);
  /* zemin: çim, yollar, otopark */
  put(M.grass, gP, 0, -.02, 0, 800, 800, 1, 0, -PI / 2); put(M.conc, gP, 0, .005, 31, 6, 42, 1, 0, -PI / 2); put(M.conc, gP, 0, .006, 12.5, 84, 5, 1, 0, -PI / 2); put(M.conc, gP, -41.5, .006, -10, 3, 45, 1, 0, -PI / 2); put(M.conc, gP, 41.5, .006, -10, 3, 45, 1, 0, -PI / 2);
  put(M.asph, gP, 40, .004, 37, 40, 26, 1, 0, -PI / 2); for (let i = 0; i < 9; i++) put(M.lineW, gP, 23 + i * 4, .008, 31, .12, 5, 1, 0, -PI / 2); put(M.asph, gP, 0, .003, 50, 140, 6, 1, 0, -PI / 2);
  /* bina: koridor + odalar (iç duvarlar), dış tuğla kabuk, pencereler */
  const BR = (o) => { const m = M.brick; m.o = o; return m; };
  wallX(-30, -40, 40, [], M.wall, BR(-.18)); wallX(10, -40, 40, [[0, 4], [30, 3]], M.wall, BR(.18)); wallZ(-40, -30, 10, [[-9, 3]], M.wall, BR(-.18)); wallZ(40, -30, 10, [[-9, 3]], M.wall, BR(.18));
  wallX(-12, -40, 40, Object.values(ROOMS).filter(r => !r.south).map(r => [r.dx, r.dw || 2.4]), M.wall2); wallX(-6, -40, 40, Object.values(ROOMS).filter(r => r.south).map(r => [r.dx, r.dw || 2.4]), M.wall2);
  for (const x of [-24, -8, 8, 24]) wallZ(x, -30, -12, [], M.wall); for (const x of [-26, -5, 5, 20]) wallZ(x, -6, 10, [], M.wall); wallZ(-14, -6, 10, [[3, 1.6]], M.wall);
  for (const k in ROOMS) { const r = ROOMS[k], cx = (r.r[0] + r.r[2]) / 2, s = r.south; if (k === 'lob' || k === 'spo') continue; for (const o of [-4.5, 4.5]) { if (s) winX(cx + o, 10, 3, [1, -1]); else winX(cx + o, -30, 3, [1, -1]); } }
  for (const x of [24, 30, 36]) { put(M.win, gP, x, 3.4, 10.18, 4, .8, 1, 0); put(M.win, gP, x, 3.4, 9.82, 4, .8, 1, PI); }
  winZ(-40, -20, 3, [1, -1]); winZ(40, -20, 3, [1, -1]); winZ(-40, 2, 3, [1, -1]);
  for (const k in ROOMS) { const r = ROOMS[k], w = r.r[2] - r.r[0], d = r.r[3] - r.r[1], cx = (r.r[0] + r.r[2]) / 2, cz = (r.r[1] + r.r[3]) / 2; put(k === 'kut' || k === 'mud' || k === 'ogr' ? M.carpet : k === 'spo' ? M.gym : M.tile, gP, cx, .01, cz, w, d, 1, 0, -PI / 2); put(M.ceilF, gP, cx, HH - .01, cz, w, d, 1, 0, PI / 2);
    for (let i = 0; i < Math.max(1, Math.round(w / 6)); i++) for (let j = 0; j < Math.max(1, Math.round(d / 6)); j++) B(M.lamp, r.r[0] + (i + .5) * w / Math.max(1, Math.round(w / 6)), HH - .05, r.r[1] + (j + .5) * d / Math.max(1, Math.round(d / 6)), 1.2, .04, .5);
    const sg = new T.Mesh(gP, sign(r.tab, 2.2, .32, k === 'mud' ? '#7a1f1f' : '#1f3b5c')); sg.scale.set(2.2, .32, 1); sg.position.set(r.dx, 2.75, r.south ? -6.17 : -11.83); sg.rotation.y = r.south ? PI : 0; g.add(sg); }
  put(M.tile, gP, 0, .01, -9, 80, 6, 1, 0, -PI / 2); put(M.ceilF, gP, 0, HH - .01, -9, 80, 6, 1, 0, PI / 2); for (let x = -36; x <= 36; x += 6) B(M.lamp, x, HH - .05, -9, 1.2, .04, .5);
  /* koridor: dolaplar, panolar, su sebili, saatler, ÇIKIŞ */
  const gapsN = Object.values(ROOMS).filter(r => !r.south).map(r => [r.dx, (r.dw || 2.4) + .6]), gapsS = Object.values(ROOMS).filter(r => r.south).map(r => [r.dx, (r.dw || 2.4) + .6]);
  const run = (gaps, z, f) => { let a = -39.5; for (const [c, w] of gaps.sort((p, q) => p[0] - q[0]).concat([[39.9, 0]])) { const e = c - w / 2; let x = a; while (x + .46 < e) { const n = Math.min(6, Math.floor((e - x) / .46)); if (n < 1) break; if (Math.random() < .2 && n >= 4) { B(M.cork, x + .9, 1.7, z, 1.8, 1.0, .05); for (let p = 0; p < 4; p++) B(pick([M.white, M.yel, M.books[0], M.books[1]]), x + .3 + p * .4, 1.75 + R(-.25, .25), z + f * .04, .28, .3, .01); x += 2.2; continue; } locker(x + .23, z + f * .24, f, M, n); x += n * .46 + .3; } a = c + w / 2; } };
  run(gapsN, -11.85, 1); run(gapsS.filter(gp => Math.abs(gp[0]) > 4.5), -6.15, -1);
  for (const x of [-38, 38]) { const ex = new T.Mesh(gP, sign('EXIT', .6, .22, '#0a0a0a', '#ff3030')); ex.scale.set(.6, .22, 1); ex.position.set(x, 3.0, -9); ex.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(ex); }
  B(M.steel, -3, .55, -11.7, .5, 1.1, .35); B(M.steel, 20, .55, -11.7, .5, 1.1, .35); const ban = new T.Mesh(gP, sign('GO SFT EAGLES! 🦅', 4, .5, '#0d3b66', '#ffd166')); ban.scale.set(4, .5, 1); ban.position.set(-20, 3.3, -11.82); g.add(ban);
  /* sınıflar */
  for (const k of ['mat', 'fen', 'res', 'tar']) classroom(k, g, M);
  cafeteria(g, M); library(g, M); gym(g, M); principal(g, M); office(g, M); lounge(g, M); lobby(g, M);
  /* çatı (içerideyken gizlenir) */
  const rf = OK.roof = new T.Group(); g.add(rf); const rm = new T.Mesh(gB, M.roof); rm.scale.set(81.2, .35, 41.2); rm.position.set(0, HH + .18, -10); rf.add(rm); for (const [x, z, w, d] of [[0, -30.6, 81.6, .5], [0, 10.6, 81.6, .5], [-40.6, -10, .5, 41.6], [40.6, -10, .5, 41.6]]) { const p = new T.Mesh(gB, M.trim); p.scale.set(w, .7, d); p.position.set(x, HH + .5, z); rf.add(p); }
  for (const [x, z] of [[-20, -20], [10, -18], [28, 0]]) { const u = new T.Mesh(gB, M.metal); u.scale.set(2.4, 1, 1.6); u.position.set(x, HH + .85, z); rf.add(u); }
  const ttl = new T.Mesh(gP, sign('SFT MIDDLE SCHOOL', 10, 1.1, '#0d3b66', '#ffffff')); ttl.scale.set(10, 1.1, 1); ttl.position.set(0, HH + .45, 10.9); rf.add(ttl);
  yard(g, M); flush(g); for (const o of OBS) G.obstacles.push(o); OK.obs = OBS.slice();
  g.traverse(o => { if (o.isMesh) o.userData.okul = 1; });
}
/* ---------- 🪑 odalar ---------- */
const SEATS = {};   // sınıf → [{x,z,face,who}]
function board(k) {   // tahta: derse göre yazı
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; OK.boards[k] = { c, t, txt: '' }; return t;
}
function boardWrite(k, lines, col = '#1a237e') { const b = OK.boards[k]; if (!b) return; const key = lines.join('|'); if (b.txt === key) return; b.txt = key; const x = b.c.getContext('2d'); x.fillStyle = '#fbfdff'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = '#cfd8dc'; x.lineWidth = 8; x.strokeRect(4, 4, 1016, 248);
  x.fillStyle = col; x.font = '700 40px "Comic Sans MS",system-ui'; lines.forEach((l, i) => x.fillText(l, 36, 66 + i * 58)); b.t.needsUpdate = true; }
function classroom(k, g, M) {
  const r = ROOMS[k], [x0, z0, x1] = r.r, cx = (x0 + x1) / 2;
  const bt = board(k); boardWrite(k, ['Welcome to ' + r.tab, 'SFT Middle School 🦅', 'Have a great day!']); plane(g, new T.MeshBasicMaterial({ map: bt, toneMapped: false }), cx, 1.75, z0 + .2, 6.4, 1.6); B(M.frame, cx, 1.75, z0 + .17, 6.6, 1.75, .04); B(M.metal, cx, .93, z0 + .3, 6.2, .05, .12);
  for (const s of [-1, 1]) { B(M.dark, cx + s * 1.2, .945, z0 + .3, .14, .04, .05); }
  B(M.woodD, cx - 4.6, .76, z0 + 3.0, 2.0, .08, .9); B(M.woodD, cx - 4.6, .38, z0 + 3.0, 1.9, .72, .8); B(M.chairR, cx - 4.6, .5, z0 + 2.2, .5, .08, .5); B(M.dark, cx - 4.95, .95, z0 + 2.85, .5, .32, .04); B(M.white, cx - 4.2, .82, z0 + 3.0, .3, .04, .22); put(M.redM, gS, cx - 4.0, .9, z0 + 3.2, .14, .16, .14); obB(cx - 4.6, z0 + 3, 2.1, 1, .8);
  const flag = new T.Mesh(gP, M.usa); flag.scale.set(.9, .5, 1); flag.position.set(x1 - .6, 2.4, z0 + .9); flag.rotation.y = -.6; g.add(flag); put(M.gold, gC6, x1 - .95, 1.6, z0 + .6, .04, 3.2, .04);
  put(M.white, gC, x0 + .2, 3.2, (z0 + r.r[3]) / 2 + 4, .5, .05, .5, 0, 0, PI / 2); B(M.dark, x0 + .22, 3.2, (z0 + r.r[3]) / 2 + 4, .02, .2, .02);
  const post = (x, z, ry, txt, bg) => { const p = new T.Mesh(gP, sign(txt, 1.2, .9, bg, '#fff', 54)); p.scale.set(1.2, .9, 1); p.position.set(x, 2.0, z); p.rotation.y = ry; g.add(p); };
  const PT = { mat: [['π = 3.14159', '#1565c0'], ['a² + b² = c²', '#6a1b9a']], fen: [['H₂O · CO₂ · NaCl', '#2e7d32'], ['⚛ ATOM', '#00838f']], res: [['🎨 ART!', '#ef6c00'], ['RENK ÇARKI', '#ad1457']], tar: [['🌍 1776', '#4e342e'], ['🎵 ♪ ♫', '#283593']] }[k] || [];
  post(x0 + .17, z0 + 7, PI / 2, PT[0][0], PT[0][1]); post(x1 - .17, z0 + 7, -PI / 2, PT[1][0], PT[1][1]); post(x0 + .17, z0 + 12, PI / 2, 'READ · THINK · SHARE', '#37474f');
  for (let i = 0; i < 4; i++) { B(M.woodD, x1 - 1.2, .3 + i * .45, r.r[3] - .5, 2.2, .04, .35); for (let b = 0; b < 9; b++) B(pick(M.books), x1 - 2.2 + b * .24, .44 + i * .45, r.r[3] - .5, .18, .24, .25); } B(M.woodD, x1 - 1.2, .95, r.r[3] - .33, 2.2, 1.9, .04); obB(x1 - 1.2, r.r[3] - .5, 2.3, .5, 1.9);
  put(M.dark, gC, x0 + .8, .3, r.r[3] - .7, .45, .6, .45); obC(x0 + .8, r.r[3] - .7, .3, .6);
  const S = SEATS[k] = [];
  if (k === 'fen') {   // laboratuvar tezgâhları + taburelер + deney masası
    for (let row = 0; row < 4; row++) { const z = z0 + 6 + row * 2.6; for (const xo of [-3.6, 3.6]) { B(M.blk, cx + xo, .9, z, 5.2, .07, .9); B(M.wall2, cx + xo, .45, z, 5.0, .85, .8); obB(cx + xo, z, 5.3, 1, .95);
      for (let i = 0; i < 3; i++) { const sx = cx + xo - 1.7 + i * 1.7; put(M.metal, gC, sx, .3, z + .85, .06, .6, .06); put(M.chair, gC, sx, .62, z + .85, .4, .06, .4); S.push({ x: sx, z: z + .85, face: PI }); if (Math.random() < .7) put(M.glass, gC, sx + .3, 1.02, z - .15, .12, .2, .12); }
      put(M.steel, gC, cx + xo + 2.2, 1.12, z - .3, .04, .4, .04); } }
    B(M.blk, cx, .95, z0 + 3.0, 3.2, .08, 1.0); B(M.wall2, cx, .47, z0 + 3.0, 3.0, .9, .9); obB(cx, z0 + 3, 3.3, 1.1, 1);
    const tb = new T.Mesh(gP, sign('PERIODIC TABLE', 2.4, 1.2, '#004d40', '#b2dfdb', 40)); tb.scale.set(2.4, 1.2, 1); tb.position.set(x0 + .17, 2.1, z0 + 10); tb.rotation.y = PI / 2; g.add(tb);
    B(M.glass, x1 - .8, 1.6, z0 + 3, 1.2, 1.4, 1.0); B(M.metal, x1 - .8, .5, z0 + 3, 1.3, 1.0, 1.1); obB(x1 - .8, z0 + 3, 1.4, 1.2, 2.3);
    OK.lab = { p: W(cx, z0 + 3.0, 1.05) };
  } else if (k === 'res') {   // resim: masalar + şövaleler
    for (let row = 0; row < 3; row++) for (const xo of [-4, 0, 4]) { const z = z0 + 6.5 + row * 3.2, x = cx + xo; B(M.desk, x, .74, z, 2.2, .06, 1.2); for (const s of [-1, 1]) B(M.metal, x + s * 1, .37, z, .05, .72, 1.1); obB(x, z, 2.3, 1.3, .78);
      for (const sx of [-.6, .6]) { put(M.chairR, gC, x + sx, .45, z + .95, .4, .06, .4); S.push({ x: x + sx, z: z + .95, face: PI }); B(pick([M.flower[0], M.flower[1], M.flower[2], M.books[1]]), x + sx, .78, z - .1, .3, .02, .4); } }
    for (let i = 0; i < 6; i++) { const x = x0 + 1.2 + i * 2.6, z = r.r[3] - 1.6; for (const s of [-1, 1]) B(M.woodD, x + s * .3, .9, z, .05, 1.8, .05, 0); B(M.woodD, x, .9, z + .3, .05, 1.8, .05); B(M.white, x, 1.3, z - .03, .8, .6, .03); B(pick(M.flower), x + R(-.2, .2), 1.3 + R(-.15, .15), z - .05, .25, .2, .01); }
    for (let i = 0; i < 8; i++) { const p = new T.Mesh(gP, sign(pick(['☀️', '🌈', '🐱', '🌻', '🚀', '🏠', '🐳', '🎈']), .7, .7, pick(['#fff3e0', '#e1f5fe', '#f3e5f5', '#e8f5e9']), '#333', 220)); p.scale.set(.7, .7, 1); p.position.set(x1 - .17, 2.6, z0 + 1.5 + i * 1.1); p.rotation.y = -PI / 2; g.add(p); }
    B(M.steel, x0 + 1, .9, z0 + 1, 1.4, .1, .7); B(M.white, x0 + 1, .45, z0 + 1, 1.3, .8, .6);
  } else {   // standart sıralar (Matematik / Tarih)
    for (let row = 0; row < 5; row++) for (let c = 0; c < 4; c++) { const x = cx - 4.8 + c * 3.2, z = z0 + 6 + row * 2.1; desk(x, z, M, true, (row + c) % 3 === 0); S.push({ x, z: z + .5, face: PI }); }
    if (k === 'tar') { const mp = new T.Mesh(gP, new T.MeshBasicMaterial({ map: texC(512, 256, (x, w, h) => { x.fillStyle = '#8ecae6'; x.fillRect(0, 0, w, h); x.fillStyle = '#90be6d'; for (const [a, b, c, d] of [[60, 50, 120, 90], [80, 140, 60, 80], [230, 40, 90, 70], [250, 110, 70, 110], [350, 50, 130, 80], [400, 170, 60, 40]]) { x.beginPath(); x.ellipse(a + c / 2, b + d / 2, c / 2, d / 2, .3, 0, TAU); x.fill(); } x.fillStyle = '#023047'; x.font = '700 26px system-ui'; x.fillText('WORLD MAP', 190, 240); }), toneMapped: false }));
      mp.scale.set(3, 1.5, 1); mp.position.set(x0 + .17, 2.0, z0 + 7); mp.rotation.y = PI / 2; g.add(mp); put(M.books[1], gS, cx - 3.8, 1.05, z0 + 3.0, .3, .3, .3); B(M.blk, x0 + 1.4, .6, z0 + 1.4, 1.6, 1.2, .7); B(M.white, x0 + 1.4, 1.22, z0 + 1.65, 1.4, .04, .25); obB(x0 + 1.4, z0 + 1.4, 1.7, .8, 1.25); }
  }
}
function cafeteria(g, M) {
  const [x0, z0, x1, z1] = ROOMS.kaf.r, cx = (x0 + x1) / 2; const S = SEATS.kaf = [];
  B(M.steel, cx, .95, z0 + 1.6, 12, .08, 1.2); B(M.wall2, cx, .47, z0 + 1.6, 12, .9, 1.1); B(M.glass, cx, 1.35, z0 + 2.1, 12, .6, .04); obB(cx, z0 + 1.6, 12.2, 1.3, 1.1);
  for (let i = 0; i < 8; i++) { B(M.metal, cx - 5.2 + i * 1.5, 1.0, z0 + 1.5, 1.2, .06, .7); put(pick([M.food, M.flower[0], M.leaf, M.yel]), gB, cx - 5.2 + i * 1.5, 1.05, z0 + 1.5, 1.0, .06, .5); }
  for (let i = 0; i < 6; i++) B(M.tray, cx + 5 - i * .05, 1.02 + i * .03, z0 + 2.6, .45, .02, .35);
  const mn = new T.Mesh(gP, sign("TODAY: PIZZA · TACOS · SALAD · 🥛", 6, .6, '#263238', '#ffeb3b', 44)); mn.scale.set(6, .6, 1); mn.position.set(cx, 2.8, z0 + .18); g.add(mn);
  for (let r2 = 0; r2 < 2; r2++) for (let c = 0; c < 2; c++) { const x = cx - 3.6 + c * 7.2, z = z0 + 6.5 + r2 * 5.5; B(M.white, x, .74, z, 5.2, .06, 1.1); B(M.metal, x, .37, z, .1, .72, .9); obB(x, z, 5.3, 1.2, .78);
    for (const s of [-1, 1]) { B(M.chair, x, .45, z + s * .95, 5.0, .06, .4); for (let i = 0; i < 4; i++) S.push({ x: x - 1.8 + i * 1.2, z: z + s * .95, face: s > 0 ? PI : 0, t: [x - 1.8 + i * 1.2, z + s * .35] }); } }
  for (const x of [x1 - .7, x1 - 1.8]) { B(x > x1 - 1 ? M.redM : M.books[1], x, 1.0, z1 - .6, 1.0, 2.0, .8); B(M.glass, x, 1.25, z1 - 1.01, .8, 1.2, .02); obB(x, z1 - .6, 1.1, .9, 2); }
  for (const [x, m] of [[x0 + .6, M.books[2]], [x0 + 1.3, M.books[1]]]) put(m, gC, x, .45, z1 - .6, .55, .9, .55);
}
function library(g, M) {
  const [x0, z0, x1, z1] = ROOMS.kut.r, cx = (x0 + x1) / 2; const S = SEATS.kut = [];
  for (const [x, z, w, ry] of [[x0 + .4, (z0 + z1) / 2 + 1, 12, PI / 2], [x1 - .4, (z0 + z1) / 2 + 1, 10, -PI / 2], [cx + 3, z1 - .4, 8, PI]]) { const along = ry === PI ? 'x' : 'z';
    for (let i = 0; i < 5; i++) { if (along === 'z') B(M.woodD, x, .25 + i * .45, z, .4, .04, w); else B(M.woodD, x, .25 + i * .45, z, w, .04, .4); for (let b = 0; b < w / .2; b++) { const p = -w / 2 + .1 + b * .2; if (Math.random() < .12) continue; const h = R(.24, .36); if (along === 'z') B(pick(M.books), x, .27 + i * .45 + h / 2, z + p, .3, h, .16); else B(pick(M.books), x + p, .27 + i * .45 + h / 2, z, .16, h, .3); } }
    if (along === 'z') { B(M.woodD, x - Math.sign(x - cx) * .2, 1.15, z, .04, 2.3, w); obB(x, z, .6, w, 2.3); } else { B(M.woodD, x, 1.15, z + .2, w, 2.3, .04); obB(x, z, w, .6, 2.3); } }
  for (const [x, z] of [[cx - 2, -1], [cx + 2.5, -1], [cx - 2, 4], [cx + 2.5, 4]]) { B(M.desk, x, .74, z, 2.4, .06, 1.2); put(M.metal, gC, x, .37, z, .12, .72, .12); obB(x, z, 2.5, 1.3, .78); for (const s of [-1, 1]) for (const o of [-.6, .6]) { put(M.chairR, gC, x + o, .45, z + s * .9, .4, .06, .4); S.push({ x: x + o, z: z + s * .9, face: s > 0 ? PI : 0 }); } B(pick(M.books), x + R(-.6, .6), .79, z, .3, .04, .22); }
  B(M.woodD, x0 + 2.4, .55, z0 + 1.2, 3, 1.1, .8); B(M.dark, x0 + 2.0, 1.3, z0 + 1.2, .6, .4, .05); obB(x0 + 2.4, z0 + 1.2, 3.1, .9, 1.1);
  for (let i = 0; i < 3; i++) { put(pick([M.redM, M.yel, M.books[1]]), gS, x1 - 1.5 - i * 1.3, .3, z0 + 1.2, 1.1, .6, 1.1); }
  const rd = new T.Mesh(gP, sign('📚 READ!', 2, .6, '#4a148c', '#fff')); rd.scale.set(2, .6, 1); rd.position.set(cx, 2.9, z0 + .18); g.add(rd);
}
function gym(g, M) {
  const [x0, z0, x1, z1] = ROOMS.spo.r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const [x, z, w, d] of [[cx, cz, 17, .08], [cx, cz - 7, 17, .08], [cx, cz + 7, 17, .08], [cx - 8.5, cz, .08, 14], [cx + 8.5, cz, .08, 14], [cx, cz, .08, 14]]) put(M.lineW, gP, x, .02, z, w, d, 1, 0, -PI / 2);
  put(M.lineW, gP, cx, .021, cz, 3, 3, 1, 0, -PI / 2); put(M.gym, gP, cx, .022, cz, 2.8, 2.8, 1, 0, -PI / 2);
  for (const s of [-1, 1]) { const x = cx + s * 8.6; B(M.white, x, 3.0, cz, .06, 1.0, 1.6); B(M.redM, x - s * .05, 2.95, cz, .02, .5, .6); put(M.redM, gC, x - s * .4, 2.75, cz, .46, .03, .46); B(M.metal, x + s * .3, 1.5, cz, .12, 3, .12); obB(x + s * .3, cz, .3, .3, 3); OK['hoop' + s] = W(x - s * .4, cz, 2.75); }
  for (let i = 0; i < 4; i++) { B(M.woodD, cx, .25 + i * .5, z0 + .5 + i * .7, 16, .5 + i * .5, .7); } obB(cx, z0 + 1.6, 16, 3, 1.8, { stand: false });
  const sb = new T.Mesh(gP, sign('HOME 24 · GUEST 18', 3.4, .9, '#111', '#ff5252', 70)); sb.scale.set(3.4, .9, 1); sb.position.set(cx, 3.3, z0 + .18); g.add(sb);
  for (let i = 0; i < 3; i++) B(M.books[1], x1 - 1.2, .06 + i * .1, z1 - 2 - i * .05, 2, .1, 1.2);
  OK.gymC = W(cx, cz);
}
function principal(g, M) {
  const [x0, z0, x1, z1] = ROOMS.mud.r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const dz = cz + 2.4;
  B(M.woodD, cx, .78, dz, 2.6, .08, 1.2); B(M.woodD, cx, .4, dz, 2.5, .74, 1.1); obB(cx, dz, 2.7, 1.3, .82);
  B(M.blk, cx, .5, dz + 1.1, .7, .1, .7); B(M.blk, cx, 1.0, dz + 1.4, .7, .9, .12); put(M.metal, gC, cx, .25, dz + 1.1, .08, .5, .08); OK.pSeat = W(cx, dz + 1.15);
  for (const s of [-1, 1]) { B(M.chair, cx + s * .8, .45, dz - 1.7, .5, .06, .5); B(M.chair, cx + s * .8, .72, dz - 1.95, .5, .5, .05); } OK.sSeat = W(cx - .8, dz - 1.7); OK.sSeat2 = W(cx + .8, dz - 1.7);
  B(M.dark, cx - .6, 1.06, dz + .3, .7, .45, .04); B(M.dark, cx - .6, .84, dz + .32, .08, .1, .08); B(M.blk, cx - .6, .83, dz - .05, .5, .02, .18);
  const np = new T.Mesh(gP, sign('PRINCIPAL', .6, .14, '#3e2723', '#ffd54f', 60)); np.scale.set(.6, .14, 1); np.position.set(cx + .5, .9, dz - .55); np.rotation.y = PI; g.add(np);
  for (let i = 0; i < 3; i++) { B(M.metal, x0 + .5, .7 + i * 0, z0 + 1.5 + i * .8, .7, 1.4, .7); } obB(x0 + .5, z0 + 2.3, .8, 2.5, 1.4);
  const fl = new T.Mesh(gP, M.usa); fl.scale.set(.9, .5, 1); fl.position.set(x1 - .6, 2.4, z1 - .9); fl.rotation.y = PI + .5; g.add(fl); put(M.gold, gC6, x1 - .9, 1.6, z1 - .6, .04, 3.2, .04);
  for (let i = 0; i < 3; i++) { const d = new T.Mesh(gP, sign(['DIPLOMA', 'AWARD 2025', 'BEST SCHOOL'][i], .7, .5, '#fffde7', '#5d4037', 50)); d.scale.set(.7, .5, 1); d.position.set(cx - 1 + i * 1, 2.4, z1 - .17); d.rotation.y = PI; g.add(d); }
  for (let i = 0; i < 3; i++) { B(M.woodD, x1 - .4, .5 + i * .5, cz - 2, .4, .04, 2); for (let b = 0; b < 8; b++) B(pick(M.books), x1 - .4, .64 + i * .5, cz - 2.8 + b * .22, .28, .26, .16); } obB(x1 - .4, cz - 2, .5, 2.1, 1.6);
  // devrilebilir eşyalar (ayrı parçalar)
  const IT = [['📄', 'Kâğıt yığını', () => { const o = new T.Group(); for (let i = 0; i < 6; i++) { const p = new T.Mesh(gB, M.paperC); p.scale.set(.3, .012, .4); p.position.y = i * .013; p.rotation.y = R(-.1, .1); o.add(p); } return o; }, cx + .3, .83, dz + .05],
    ['🖊️', 'Kalemlik', () => { const o = new T.Group(); const c = new T.Mesh(gC, M.books[1]); c.scale.set(.1, .14, .1); c.position.y = .07; o.add(c); for (let i = 0; i < 4; i++) { const p = new T.Mesh(gC6, pick([M.yel, M.redM, M.books[1]])); p.scale.set(.012, .2, .012); p.position.set(R(-.03, .03), .17, R(-.03, .03)); p.rotation.z = R(-.2, .2); o.add(p); } return o; }, cx + .95, .82, dz + .2],
    ['🌍', 'Küre', () => { const o = new T.Group(); const b = new T.Mesh(gC, M.woodD); b.scale.set(.14, .04, .14); o.add(b); const s = new T.Mesh(gS, M.books[1]); s.scale.setScalar(.3); s.position.y = .22; o.add(s); return o; }, cx - 1.05, .82, dz - .2],
    ['☕', 'Kahve kupası', () => { const o = new T.Group(); const c = new T.Mesh(gC, M.white); c.scale.set(.09, .11, .09); c.position.y = .055; o.add(c); return o; }, cx + .6, .82, dz - .35],
    ['🏆', 'Kupa', () => { const o = new T.Group(); const c = new T.Mesh(gCone, M.gold); c.scale.set(.18, .22, .18); c.position.y = .2; c.rotation.x = PI; o.add(c); const b = new T.Mesh(gB, M.woodD); b.scale.set(.14, .08, .14); b.position.y = .04; o.add(b); return o; }, x1 - .4, 2.05, cz - 2.4],
    ['🪴', 'Saksı', () => { const o = new T.Group(); const p = new T.Mesh(gC, M.pot); p.scale.set(.35, .35, .35); p.position.y = .17; o.add(p); const l = new T.Mesh(gS, M.plant); l.scale.set(.6, .7, .6); l.position.y = .6; o.add(l); return o; }, x0 + 1.2, 0, z1 - .8],
    ['📚', 'Kitap yığını', () => { const o = new T.Group(); for (let i = 0; i < 4; i++) { const b = new T.Mesh(gB, pick(M.books)); b.scale.set(.3, .06, .22); b.position.y = .03 + i * .06; b.rotation.y = R(-.2, .2); o.add(b); } return o; }, cx - .2, .82, dz + .35]];
  for (const [ic, ad, mk, x, y, z] of IT) { const o = mk(); o.position.set(x, y, z); g.add(o); OK.items.push({ ic, ad, o, x, y, z, down: false, t: 0, base: o.position.clone(), rz: 0 }); }
  OK.mudDoor = W(ROOMS.mud.dx, -4.6);
}
function office(g, M) {
  const [x0, z0, x1, z1] = ROOMS.ida.r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  B(M.woodD, cx, .55, z0 + 3.2, 8.2, 1.1, .6); B(M.white, cx, 1.12, z0 + 3.2, 8.4, .05, .75); obB(cx, z0 + 3.2, 8.6, .8, 1.15);
  B(M.desk, cx + 1, .74, cz + 3, 2, .06, 1); B(M.dark, cx + 1, 1.0, cz + 3.3, .6, .4, .04); obB(cx + 1, cz + 3, 2.1, 1.1, .78); OK.secSeat = W(cx + 1, cz + 4); B(M.metal, cx - 2.6, .5, cz + 4, .8, 1, .7); B(M.white, cx - 2.6, 1.05, cz + 4, .6, .1, .5);
  for (let i = 0; i < 3; i++) { B(M.chair, x0 + .6, .45, z0 + 5 + i * 1, .45, .06, .45); B(M.chair, x0 + .4, .72, z0 + 5 + i * 1, .05, .5, .45); }
  const at = new T.Mesh(gP, sign('ATTENDANCE ✓', 1.8, .5, '#1b5e20', '#fff')); at.scale.set(1.8, .5, 1); at.position.set(cx, 2.6, z1 - .17); at.rotation.y = PI; g.add(at);
}
function lounge(g, M) {
  const [x0, z0, x1, z1] = ROOMS.ogr.r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const S = SEATS.ogr = [];
  B(M.books[1], cx - 3, .4, z1 - 1, 3, .5, .9); B(M.books[1], cx - 3, .8, z1 - .55, 3, .7, .2); obB(cx - 3, z1 - 1, 3.1, 1, .8); for (let i = 0; i < 3; i++) S.push({ x: cx - 4 + i, z: z1 - 1.05, face: PI });
  B(M.woodD, cx - 3, .42, z1 - 2.6, 1.6, .06, .8);
  B(M.white, x1 - 1, .48, z0 + 1, 3.6, .96, .7); B(M.dark, x1 - 1, .97, z0 + 1, 3.6, .04, .72); obB(x1 - 1, z0 + 1, 3.7, .8, 1); B(M.blk, x1 - 2.2, 1.2, z0 + .85, .4, .45, .35); B(M.steel, x1 - .4, 1.0, z0 + .5, .8, 2, .7); obB(x1 - .4, z0 + .5, .9, .8, 2); B(M.dark, x1 - 1.2, 1.18, z0 + .85, .5, .3, .4);
  B(M.desk, cx + 1, .74, cz, 2.2, .06, 1.2); obB(cx + 1, cz, 2.3, 1.3, .78); for (const s of [-1, 1]) for (const o of [-.6, .6]) { put(M.chair, gC, cx + 1 + o, .45, cz + s * .95, .4, .06, .4); S.push({ x: cx + 1 + o, z: cz + s * .95, face: s > 0 ? PI : 0 }); }
  for (let i = 0; i < 12; i++) B(pick([M.woodD, M.desk]), x0 + .25, 1.3 + Math.floor(i / 4) * .32, z0 + 3 + (i % 4) * .34, .4, .28, .3);
}
function lobby(g, M) {
  const [x0, z0, x1, z1] = ROOMS.lob.r, cx = (x0 + x1) / 2;
  put(M.trim, gC, cx, .012, (z0 + z1) / 2 + 2, 4, .01, 4); const lg = new T.Mesh(gP, sign('🦅 SFT', 2.4, 2.4, '#0d3b66', '#ffd166', 200)); lg.scale.set(2.4, 2.4, 1); lg.rotation.x = -PI / 2; lg.position.set(cx, .02, (z0 + z1) / 2 + 2); g.add(lg);
  B(M.glass, x0 + .6, 1.2, z0 + 3, .7, 1.9, 2.8); B(M.woodD, x0 + .6, .15, z0 + 3, .75, .3, 2.9); for (let i = 0; i < 6; i++) { const t = new T.Mesh(gCone, M.gold); t.scale.set(.18, .28, .18); t.rotation.x = PI; t.position.set(x0 + .6, .5 + (i % 2) * .7, z0 + 2 + Math.floor(i / 2) * .8); g.add(t); } obB(x0 + .6, z0 + 3, .9, 3, 2);
  const wl = new T.Mesh(gP, sign('WELCOME TO SFT MIDDLE SCHOOL', 7, .7, '#0d3b66', '#fff', 44)); wl.scale.set(7, .7, 1); wl.position.set(cx, 3.4, z0 + .17); g.add(wl);
  for (const s of [-1, 1]) { B(M.glass, cx + s * 2.95, 1.25, z1, 1.6, 2.5, .05); B(M.frame, cx + s * 2.05, 1.25, z1, .1, 2.5, .34); put(M.pot, gC, cx + s * 3.8, .35, z1 - 1, .5, .7, .5); put(M.plant, gS, cx + s * 3.8, 1.0, z1 - 1, .9, 1, .9); obC(cx + s * 3.8, z1 - 1, .35, 1); }
}
function yard(g, M) {
  // bayrak direği + okul tabelası
  put(M.steel, gC6, -8, 6, 20, .12, 12, .12); obC(-8, 20, .2, 12); put(M.conc, gC, -8, .15, 20, 2.4, .3, 2.4); const fl = OK.flag = new T.Mesh(new T.PlaneGeometry(2.4, 1.3, 12, 4), M.usa); fl.position.set(-6.75, 11.2, 20); g.add(fl);
  B(M.brick, 0, .9, 42, 8, 1.8, .8); B(M.trim, 0, 1.9, 42, 8.4, .2, 1); obB(0, 42, 8.2, 1, 2); const ms = new T.Mesh(gP, sign('SFT MIDDLE SCHOOL · HOME OF THE EAGLES 🦅', 7.4, 1.2, '#0d3b66', '#fff', 46)); ms.scale.set(7.4, 1.2, 1); ms.position.set(0, 1.0, 42.42); g.add(ms); const ms2 = ms.clone(); ms2.position.z = 41.58; ms2.rotation.y = PI; g.add(ms2);
  // basketbol sahası
  put(M.court, gP, -44, .01, 26, 24, 15, 1, 0, -PI / 2); for (const [x, z, w, d] of [[-44, 26, .1, 15], [-44, 18.5, 24, .1], [-44, 33.5, 24, .1], [-56, 26, .1, 15], [-32, 26, .1, 15]]) put(M.lineW, gP, x, .02, z, w, d, 1, 0, -PI / 2);
  for (const s of [-1, 1]) { const x = -44 + s * 11.4; put(M.metal, gC6, x + s * .6, 1.6, 26, .14, 3.2, .14); B(M.white, x, 3.1, 26, .06, 1, 1.6); put(M.redM, gC, x - s * .4, 2.8, 26, .46, .03, .46); obC(x + s * .6, 26, .2, 3.2); OK['yhoop' + s] = W(x - s * .4, 26, 2.8); }
  // çiçek bahçesi + çitler + banklar + piknik masaları
  for (let i = 0; i < 4; i++) { const x = -22 + i * 4.2, z = 30; B(M.woodD, x, .2, z, 3.2, .4, 1.6); put(M.grass, gP, x, .41, z, 3, 1.4, 1, 0, -PI / 2); for (let f = 0; f < 14; f++) { const fx = x + R(-1.4, 1.4), fz = z + R(-.6, .6); put(M.leaf, gC6, fx, .55, fz, .03, .3, .03); put(pick(M.flower), gS, fx, .72, fz, .16, .12, .16); } obB(x, z, 3.3, 1.7, .4); OK['bed' + i] = W(x, z + 1.4); }
  for (let i = 0; i < 6; i++) put(M.leaf, gB, -22 + i * 3, .5, 36, 2.8, 1, .8); obB(-14.5, 36, 18, .9, 1);
  for (const [x, z, ry] of [[-14, 22, 0], [-26, 22, 0], [14, 20, PI / 2], [6, 30, 0]]) { B(M.woodD, x, .45, z, 1.8, .06, .5, ry); B(M.woodD, x - Math.sin(ry) * .22, .75, z - Math.cos(ry) * .22, 1.8, .5, .06, ry); B(M.metal, x, .22, z, 1.6, .44, .4, ry); obB(x, z, ry ? .6 : 1.9, ry ? 1.9 : .6, .5); }
  for (const [x, z] of [[10, 24], [10, 32]]) { B(M.woodD, x, .76, z, 2.2, .06, 1); for (const s of [-1, 1]) B(M.woodD, x, .45, z + s * .75, 2.2, .06, .35); obB(x, z, 2.3, 1.8, .78); }
  // okul servisleri + bisiklet parkı
  for (const [i, x] of [-30, -18].entries()) { const z = 48; B(M.yelBus, x, 1.65, z, 10, 2.5, 2.5); B(M.blk, x, 1.05, z, 10.05, .12, 2.55); B(M.blk, x, 1.55, z, 10.05, .08, 2.55); for (let w = 0; w < 6; w++) B(M.win, x - 3.6 + w * 1.4, 2.3, z - 1.26, 1.1, .7, .02); B(M.win, x + 5.01, 2.2, z, .02, .9, 2.0); for (const [wx, wz] of [[-3.2, -1.2], [-3.2, 1.2], [3.2, -1.2], [3.2, 1.2]]) put(M.blk, gC, x + wx, .55, z + wz, 1.1, .35, 1.1, 0, PI / 2); const bs = new T.Mesh(gP, sign('SCHOOL BUS', 3, .45, '#f7b500', '#111')); bs.scale.set(3, .45, 1); bs.position.set(x, 2.85, z - 1.27); bs.rotation.y = PI; g.add(bs); obB(x, z, 10.2, 2.7, 2.9); void i; }
  for (let i = 0; i < 6; i++) { put(M.metal, gC6, 16 + i * .7, .4, 15, .05, .8, .9, 0, PI / 2); } obB(17.8, 15, 4.4, .6, .8);
  // arka saha: koşu pisti + kale direkleri
  put(M.track, gP, 0, .008, -44, 70, 16, 1, 0, -PI / 2); put(M.grass, gP, 0, .012, -44, 62, 9, 1, 0, -PI / 2); for (const s of [-1, 1]) { B(M.white, s * 29, 1.2, -44, .12, 2.4, .12); B(M.white, s * 29, 2.4, -44, .12, .12, 6); for (const z of [-3, 3]) B(M.white, s * 29, 1.2, -44 + z, .12, 2.4, .12); }
  // ağaçlar + çit + uzaktaki evler
  for (const [x, z] of [[-60, 6], [-60, -20], [-52, 44], [56, 12], [58, -18], [24, 44], [-36, -40], [36, -40], [-62, 30], [62, 30], [-20, 16], [20, 18], [-48, -48], [48, -48]]) tree(g, x, z, R(.9, 1.3));
  for (const [x0, z0, x1, z1] of [[-66, -52, 66, -52], [-66, 52, -6, 52], [6, 52, 66, 52], [-66, -52, -66, 52], [66, -52, 66, 52]]) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 3), ry = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) put(M.metal, gC6, x0 + (x1 - x0) * i / n, .9, z0 + (z1 - z0) * i / n, .06, 1.8, .06); put(M.glass, gB, (x0 + x1) / 2, .95, (z0 + z1) / 2, .03, 1.6, L, ry); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = R(110, 150), x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.random() < .5) { tree(g, x, z, R(1.2, 2)); continue; } B(pick([M.wall, M.wall2, M.brick]), x, 2.5, z, 8, 5, 7, a); put(M.roof, gCone, x, 6.2, z, 11, 2.6, 10, a + PI / 4); }
}
/* ---------- 🧑‍🎓 çöp adam öğrenciler ve öğretmenler ---------- */
const NAMES_S = ['Ava', 'Liam', 'Mia', 'Noah', 'Emma', 'Ethan', 'Zoe', 'Mason', 'Lily', 'Lucas', 'Chloe', 'Jake', 'Ella', 'Ryan', 'Grace', 'Tyler', 'Ayşe', 'Can', 'Elif', 'Deniz', 'Kerem', 'Selin', 'Omar', 'Yuki', 'Sofia', 'Leo', 'Nora', 'Max', 'Ivy', 'Ben', 'Ruby', 'Sam', 'Aria', 'Kai', 'Luna', 'Eli', 'Maya', 'Finn', 'Isla', 'Theo'];
const SKIN = [0xffe0c2, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac, 0xf4f4f4];
const SHIRT = [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00, 0x00acc1, 0xd81b60, 0x6d4c41, 0x3949ab, 0x7cb342, 0xff7043];
const TEACH = [['mat', 'Bay Johnson', '📐', 0x37474f], ['fen', 'Dr. Patel', '🧪', 0xeceff1], ['res', 'Bayan Rivera', '🎨', 0xab47bc], ['tar', 'Bay Brooks', '🗺️', 0x5d4037], ['spo', 'Koç Miller', '🏀', 0xd32f2f], ['kut', 'Bayan Lee', '📚', 0x00897b], ['mud', 'Müdür Harris', '👔', 0x263238], ['ida', 'Sekreter Kim', '🗂️', 0x7e57c2], ['kaf', 'Aşçı Rosa', '🍕', 0xffffff]];
const GOSSIP = ['Duydun mu? Yarın matematikten sürpriz sınav varmış!', 'Jake, Ava\'dan hoşlanıyormuş 😳', 'Müdür Harris bugün çok sinirli…', 'Kafeteryada yine pizza var! 🍕', 'Koç Miller düdüğünü kaybetmiş 😂', 'Fen laboratuvarında bir şey patlamış!', 'Yeni gelen öğrenci çok havalıymış', 'Kütüphanede gizli bir kitap varmış…', 'Bayan Rivera resmimi duvara asacak!', 'Okul partisi ne zaman?', 'Dolabımın şifresini unuttum yine 🙄', 'Bay Brooks dünyanın tüm başkentlerini biliyormuş', 'Servis bugün geç kalmış', 'Basketbol maçını biz kazanacağız! 🏀'];
const CHAT = ['Pss… ödevi yaptın mı?', 'Teneffüste top oynayalım mı?', 'Bu çok sıkıcı 😴', 'Kalemini ödünç verir misin?', 'Haha, şuna bak 😂', 'Öğle yemeğinde ne var?', 'Bugün maç var!', 'Şşş, öğretmen bakıyor!'];
function mkActor(kind, col, head, s, name) {
  const r = G.createStickman(col, head), g = new T.Group(); g.add(r.stick); OK.ag.add(g); g.scale.setScalar(s); r.stick.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.okul = 1; } });
  const a = { kind, r, g, pos: g.position, h: 0, s, name, st: 'idle', path: [], spd: 0, want: 0, sit: false, arms: null, air: 0, vy: 0, t: R(0, 5), bub: null, bubT: 0, zone: 'yard', tgt: null, onArr: null, face: null, act: null, ph: R(0, 10) };
  if (kind === 'stu') { const bp = new T.Mesh(gB, new T.MeshStandardMaterial({ color: pick(SHIRT), roughness: .7 })); bp.scale.set(.32, .4, .16); bp.position.set(0, .05, -.17); (r.torso || r.stick).add(bp); a.bag = bp;
    if (Math.random() < .5) { const hr = new T.Mesh(gS, new T.MeshStandardMaterial({ color: pick([0x3e2723, 0x212121, 0xfdd835, 0x8d6e63, 0xe65100]), roughness: .8 })); hr.scale.set(.37, .2, .37); hr.position.set(0, .1, -.02); r.head.add(hr); } }
  else { if (Math.random() < .6) { const gl = new T.Mesh(gB, new T.MeshStandardMaterial({ color: 0x111111 })); gl.scale.set(.26, .05, .02); gl.position.set(0, .04, .16); r.head.add(gl); } const tie = new T.Mesh(gB, new T.MeshStandardMaterial({ color: pick([0xc62828, 0x1565c0, 0x2e7d32]) })); tie.scale.set(.06, .28, .02); tie.position.set(0, .05, .12); (r.torso || r.stick).add(tie); }
  OK.acts.push(a); return a;
}
function spawnPeople() {
  for (const a of OK.acts) OK.ag.remove(a.g); OK.acts = []; OK.stu = []; OK.tea = [];
  const cls = ['mat', 'fen', 'res', 'tar']; let ni = 0;
  for (let i = 0; i < SET.n; i++) { const a = mkActor('stu', pick(SHIRT), pick(SKIN), R(.82, .92), NAMES_S[ni++ % NAMES_S.length]); a.cls = cls[i % 4]; a.seatI = Math.floor(i / 4); a.locker = i; a.friend = null; placeAt(a, R(-30, 30), R(14, 34)); OK.stu.push(a); }
  for (let i = 0; i < OK.stu.length; i++) OK.stu[i].friend = OK.stu[(i + 1 + (i % 3)) % OK.stu.length];
  for (const [room, name, ic, col] of TEACH) { const a = mkActor('tea', col, pick(SKIN), room === 'mud' ? 1.04 : R(.98, 1.03), name); a.room = room; a.ic = ic; const r = ROOMS[room].r; placeAt(a, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2); OK.tea.push(a); if (room === 'mud') OK.prin = a; }
  try { if (M3.st === 'ready') for (const a of OK.acts) m3Attach(a); } catch (e) { console.warn('okul 3D', e); }
}
function placeAt(a, x, z) { W(x, z, 0, a.pos); a.zone = zoneAt(x, z); a.path = []; }
const loc = (a) => [a.pos.x - A.cx, a.pos.z - A.cz];
// 🧭 yol: oda kapısı → koridor ekseni (z=-9) → hedef odanın kapısı; bahçe: giriş holü → ön kapı
function route(a, x, z) {
  const [ax, az] = loc(a), from = zoneAt(ax, az), to = zoneAt(x, z), P = [];
  if (from !== to) {
    if (from === 'yard') { if (Math.abs(ax) > 41 || az < -30) P.push([Math.sign(ax || 1) * 44, Math.max(az, -9)], [Math.sign(ax || 1) * 44, -9], [Math.sign(ax || 1) * 38, -9]); else P.push([ax < 0 ? -2 : 2, 13], [0, 8], [0, 1], [0, -8.5]); }
    else if (from !== 'hall') { const d = doorPts(from); P.push(d.inn, d.out); }
    if (to === 'yard') { if ((Math.abs(x) > 41 && z < 10) || z < -30) P.push([Math.sign(x || 1) * 38, -9], [Math.sign(x || 1) * 44, -9], [Math.sign(x || 1) * 44, Math.max(z, -50)]); else P.push([0, -8.5], [0, 1], [0, 8], [x < 0 ? -2 : 2, 13]); }
    else if (to !== 'hall') { const d = doorPts(to); P.push([d.out[0], -9], d.out, d.inn); }
  } else if (from === 'yard' && ((az < -30 && z > -30) || (az > -30 && z < -30))) { const sx = Math.sign((ax + x) || 1) * 46; P.push([sx, az], [sx, z]); }
  P.push([x, z]); a.path = P.map(([px, pz]) => W(px, pz)); a.sit = false;
}
function goTo(a, x, z, run = false, onArr = null, face = null) { route(a, x, z); a.run = run; a.onArr = onArr; a.face = face; a.st = 'walk'; }
/* ---------- 🧍 3D insanlar (Quaternius "Ultimate Animated Character Pack", CC0) — çöp adamın yerine; yüklenemezse çöp adam kalır ---------- */
const M3 = OK.m3 = { st: 'none', lib: {}, clips: {}, n: 0 };
if (SET.m3 == null) SET.m3 = true;
const FEM_N = new Set(['Ava', 'Mia', 'Emma', 'Zoe', 'Lily', 'Chloe', 'Ella', 'Grace', 'Ayşe', 'Elif', 'Selin', 'Yuki', 'Sofia', 'Nora', 'Ivy', 'Ruby', 'Aria', 'Luna', 'Maya', 'Isla', 'Deniz']);
const STU_M = ['Casual_Male', 'Casual2_Male', 'Casual3_Male'], STU_F = ['Casual_Female', 'Casual2_Female'];
const TEA_M = { mat: 'Suit_Male', fen: 'Doctor_Male_Young', res: 'Casual2_Female', tar: 'OldClassy_Male', spo: 'Casual_Bald', kut: 'OldClassy_Female', mud: 'Suit_Male', ida: 'Suit_Female', kaf: 'Worker_Female' };
const P3 = { Shirt: [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00, 0x00acc1, 0xf06292, 0xffffff, 0x3949ab, 0x6d4c41, 0x212121, 0x7cb342, 0xff7043], Pants: [0x2c4a6e, 0x3f51b5, 0x212121, 0x5d4037, 0x9e9e9e, 0x1a237e, 0x795548, 0x37474f],
  Skin: [0xffd3b0, 0xf6c29a, 0xe0a477, 0xc68351, 0x9b6038, 0x6a3f24], Hair: [0x1b1410, 0x3b2617, 0x6b4426, 0xc9a26b, 0xe6c47a, 0x8c3b1f, 0x2b1d14] };
const b64buf = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
function m3Load() {
  if (M3.st !== 'none' || !SET.m3) return; M3.st = 'loading';
  const go = async () => { const S = window.SFT_OKUL3D; if (!S) { M3.st = 'fail'; return; }
    for (const k of Object.keys(S)) { try { const g = await new Promise((res, rej) => G.gltfLoader.parse(b64buf(S[k]), '', res, rej)); const root = g.scene; root.updateMatrixWorld(true);
        const box = new T.Box3().setFromObject(root); M3.lib[k] = { root, h: (box.max.y - box.min.y) || 1, minY: box.min.y }; for (const c of g.animations) M3.clips[c.name.split('|').pop()] = c; } catch (e) { console.warn('okul 3D', k, e); } }
    M3.st = Object.keys(M3.lib).length && M3.clips.Idle ? 'ready' : 'fail'; if (M3.st === 'ready') for (const a of OK.acts) m3Attach(a); else G.showMsg('⚠️ ' + adT('3D öğrenciler yüklenemedi — çöp adamlar kaldı'), 2); };
  if (window.SFT_OKUL3D) go(); else { const s = document.createElement('script'); s.src = 'okul3d.js'; s.onload = go; s.onerror = () => { M3.st = 'fail'; }; document.head.appendChild(s); }
}
const MC3 = {};
function m3Mat(m, hex) { const k = m.name + ':' + hex; if (!MC3[k]) { const c = m.clone(); c.color.setHex(hex); c.metalness = 0; c.roughness = Math.max(.6, c.roughness || 0); if (c.emissive) { c.emissive.setHex(hex); c.emissiveIntensity = m.name === 'Skin' ? .16 : .08; } MC3[k] = c; } return MC3[k]; }
function m3Attach(a) {
  if (a.m3 || M3.st !== 'ready' || !SET.m3) return; const stu = a.kind === 'stu', fem = stu ? FEM_N.has(a.name) : /Bayan|Sekreter|Aşçı|Rivera|Lee|Kim|Rosa/.test(a.name);
  const key = stu ? (fem ? STU_F : STU_M)[(a.name.length + (a.locker || 0)) % (fem ? STU_F : STU_M).length] : (TEA_M[a.room] || (fem ? 'Suit_Female' : 'Suit_Male')), L = M3.lib[key] || M3.lib.Casual_Male; if (!L) return;
  const inst = G.SkeletonUtils.clone(L.root), H = stu ? R(1.5, 1.66) : (a.room === 'mud' ? 1.86 : R(1.72, 1.84)), k = H / L.h / a.s; inst.scale.multiplyScalar(k); inst.position.y = -L.minY * k;
  const col = { Shirt: stu ? pick(P3.Shirt) : null, Pants: stu ? pick(P3.Pants) : null, Skin: pick(P3.Skin), Face: 0x231a14, Hair: pick(P3.Hair) };   // not: bu pakette 'Skin' = ten, 'Face' = gözler
  inst.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; o.userData.okul = 1; const ms = Array.isArray(o.material) ? o.material : [o.material];
    const nm = ms.map(m => m3Mat(m, col[m.name] != null ? col[m.name] : m.color.getHex())); o.material = Array.isArray(o.material) ? nm : nm[0]; });
  const bones = {}; inst.traverse(o => { if (o.isBone) bones[o.name.replace(/[._]/g, '')] = o; });
  const mx = new T.AnimationMixer(inst), act = {}; for (const n in M3.clips) { const c = mx.clipAction(M3.clips[n]); if (/SitDown|StandUp|PickUp|Jump|Defeat/.test(n)) { c.setLoop(T.LoopOnce, 1); c.clampWhenFinished = true; } act[n] = c; }
  act.Idle.play(); a.g.add(inst); a.m3 = { inst, mx, act, cur: 'Idle', bones, w: 0, k, armT: null, sitY: 0 }; a.r.stick.visible = false; M3.n++;
}
function m3Detach(a) { if (!a.m3) return; a.g.remove(a.m3.inst); a.m3.mx.stopAllAction(); a.m3 = null; a.r.stick.visible = true; }
function m3Set(on) { SET.m3 = on; save(); if (on) { if (M3.st === 'none') m3Load(); else for (const a of OK.acts) m3Attach(a); } else for (const a of OK.acts) m3Detach(a); }
/* kol / gövde ayarı: oynayan animasyonun üstüne (yön tabanlı, kemik eksenlerinden bağımsız) */
const V3a = new T.Vector3(), V3b = new T.Vector3(), V3c = new T.Vector3(), Q3a = new T.Quaternion(), Q3b = new T.Quaternion(), Q3c = new T.Quaternion(), YAX = new T.Vector3(0, 1, 0);
function armDir(p, h, side, out) { const [sx, sz] = p, y = -Math.cos(sz); out.set(Math.sin(sz), y * Math.cos(sx), y * Math.sin(sx)); return out.applyAxisAngle(YAX, h).normalize(); }
function aim(bone, child, dir, w) { if (!bone || !child || w <= 0) return; bone.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false); const p0 = bone.getWorldPosition(V3a), cur = child.getWorldPosition(V3b).sub(p0).normalize();
  Q3a.setFromUnitVectors(cur, dir); bone.getWorldQuaternion(Q3b); Q3a.multiply(Q3b); bone.parent.getWorldQuaternion(Q3c).invert(); Q3c.multiply(Q3a); bone.quaternion.slerp(Q3c, w); }
function lean(bone, ang, h, w) { if (!bone || !ang) return; bone.updateWorldMatrix(true, false); V3c.set(1, 0, 0).applyAxisAngle(YAX, h); Q3a.setFromAxisAngle(V3c, ang * w); bone.getWorldQuaternion(Q3b); Q3a.multiply(Q3b); bone.parent.getWorldQuaternion(Q3c).invert(); bone.quaternion.copy(Q3c.multiply(Q3a)); }
function anim3(a, dt, o) {
  const m = a.m3, B = m.bones; let want = o.sit ? 'SitDown' : o.airborne ? 'Jump' : o.speed > 2.6 ? 'Run' : o.speed > .12 ? 'Walk' : (a.pose3 || 'Idle');
  if (!m.act[want]) want = 'Idle';
  if (want !== m.cur) { const n = m.act[want], p = m.act[m.cur]; n.reset(); n.setEffectiveWeight(1); n.play(); if (p) n.crossFadeFrom(p, want === 'SitDown' || m.cur === 'SitDown' ? .35 : .22, false); m.cur = want; }
  if (want === 'Walk') m.act.Walk.timeScale = clamp(o.speed / 1.5, .7, 1.6); if (want === 'Run') m.act.Run.timeScale = clamp(o.speed / 4, .8, 1.4);
  m.mx.update(dt);
  const ar = a.pose3 === 'Victory' ? null : o.arms; m.w += ((ar ? 1 : 0) - m.w) * Math.min(1, dt * 8); if (m.w < .02) return; const A2 = ar || m.armT; if (ar) m.armT = ar; if (!A2) return; const h = a.h;
  if (A2.torso) lean(B.Torso || B.Abdomen, A2.torso * .6, h, m.w); if (A2.neck) lean(B.Neck, A2.neck * .7, h, m.w);
  for (const s of ['R', 'L']) { const p = A2[s]; if (!p) continue; const up = B['UpperArm' + s], lo = B['LowerArm' + s], fi = B['Fist' + s]; aim(up, lo, armDir(p, h, s, V3c.clone()), m.w); aim(lo, fi, armDir([p[0] + (p[2] || 0), p[1]], h, s, V3c.clone()), m.w); }
}
/* ---------- 🔔 ders programı + davranışlar ---------- */
const PER = () => [['ders', SET.ders], ['ten', SET.ten], ['ders', SET.ders], ['ogle', SET.ogle], ['ders', SET.ders], ['ten', SET.ten]];
const PNAME = { ders: '📚 Ders', ten: '🔔 Teneffüs', ogle: '🍕 Öğle arası', yangin: '🚒 Yangın tatbikatı', parti: '🎉 Okul partisi' };
const CLS = ['mat', 'fen', 'res', 'tar'];
function subjOf(room) { const i = CLS.indexOf(room); return i < 0 ? null : SET.subj[i] || 'mat'; }
function bell() { snd('ding', { gain: .9 }); later(() => snd('ding', { gain: .8 }), 260); later(() => snd('ding', { gain: .8 }), 520); }
function startPeriod(k, d) {
  OK.pk = k; OK.perT = d; OK.perD = d; OK.lesson = (OK.lesson || 0) + (k === 'ders' ? 1 : 0); bell(); OK.peCls = k === 'ders' ? CLS[OK.lesson % 4] : null;
  if (inS()) say((PNAME[k] || k) + (k === 'ders' ? ' · ' + adT('derse gir, sırana otur (V)') : k === 'ten' ? ' · ' + adT('bahçeye çık, dolabına uğra!') : k === 'ogle' ? ' · ' + adT('kafeteryaya!') : ''), 2.6);
  for (const a of OK.stu) { a.act = null; a.sit = false; a.arms = null; studentFor(a, k); }
  for (const a of OK.tea) { a.act = null; a.sit = false; a.arms = null; teacherFor(a, k); }
}
function seatOf(a) { const room = a.cls === OK.peCls ? null : a.cls, L = room && SEATS[room]; if (!L || !L.length) return null; return L[a.seatI % L.length]; }
function studentFor(a, k) {
  if (k === 'ders') { const s = seatOf(a); if (!s) { const c = OK.gymC; goTo(a, c.x - A.cx + R(-6, 6), c.z - A.cz + R(-4, 4), false, () => { a.act = 'pe'; }); return; }
    const r = ROOMS[a.cls].r; route(a, s.x + .9, r[3] - 1.6); a.path.push(W(s.x + .9, s.z), W(s.x, s.z)); a.st = 'walk'; a.run = false; a.onArr = () => { a.sit = true; a.h = s.face; a.act = 'cls'; }; return; }
  if (k === 'ogle') { const L = SEATS.kaf, s = L[(OK.stu.indexOf(a) * 3) % L.length]; goTo(a, s.x, s.z, false, () => { a.sit = true; a.h = s.face; a.act = 'eat'; }); return; }
  if (k === 'yangin') { const i = OK.stu.indexOf(a); goTo(a, -12 + (i % 8) * 3, 20 + Math.floor(i / 8) * 2.2, true, () => { a.h = PI; a.act = 'line'; }); return; }
  if (k === 'parti') { const c = OK.gymC; goTo(a, c.x - A.cx + R(-7, 7), c.z - A.cz + R(-5, 5), false, () => { a.act = 'dance'; }); return; }
  const r = Math.random(), i = OK.stu.indexOf(a);
  if (r < .28) { const h = OK['yhoop' + (i % 2 ? 1 : -1)]; goTo(a, -44 + R(-8, 8), 26 + R(-5, 5), Math.random() < .5, () => { a.act = 'ball'; }); }
  else if (r < .5) { const gx = [-14, 6, -30, 14][i % 4], gz = [22, 28, 40, 30][i % 4]; goTo(a, gx + R(-1.5, 1.5), gz + R(-1.5, 1.5), false, () => { a.act = 'chat'; a.grp = [gx, gz]; }); }
  else if (r < .68) { const x = (a.locker % 2 ? -1 : 1) * (6 + (a.locker * 2.3) % 30), z = a.locker % 3 ? -10.9 : -7.1; goTo(a, x, z, false, () => { a.h = z < -9 ? PI : 0; a.act = 'locker'; a.t = 0; }); }
  else if (r < .82) { goTo(a, R(-20, 20), R(16, 34), true, () => { a.act = 'jump'; }); }
  else { const b = R(0, 4) | 0; goTo(a, -22 + b * 4.2 + R(-1, 1), 31.6, false, () => { a.h = PI; a.act = 'garden'; }); }
}
function teacherFor(a, k) {
  const r = ROOMS[a.room].r, cx = (r[0] + r[2]) / 2;
  if (CLS.includes(a.room)) {
    if (k === 'ders' && a.room !== OK.peCls) { goTo(a, cx, r[1] + 1.9, false, () => { a.h = 0; a.act = 'teach'; a.t = 0; a.mode = 'anlat'; }); return; }
    if (k === 'ogle' || Math.random() < .5) { const L = SEATS.ogr, s = L[OK.tea.indexOf(a) % L.length]; goTo(a, s.x, s.z, false, () => { a.sit = true; a.h = s.face; a.act = 'rest'; }); return; }
    goTo(a, R(-30, 30), -9, false, () => { a.act = 'monitor'; }); return; }
  if (a.room === 'spo') { if (k === 'ders') { const c = OK.gymC; goTo(a, c.x - A.cx, c.z - A.cz + 4, false, () => { a.act = 'coach'; a.h = PI; }); } else goTo(a, -44, 19, false, () => { a.act = 'watch'; a.h = 0; }); return; }
  if (a.room === 'mud') { if (OK.det) return; const p = OK.pSeat; goTo(a, p.x - A.cx, p.z - A.cz, false, () => { a.sit = true; a.h = PI; a.act = 'office'; }); return; }
  if (a.room === 'ida') { const p = OK.secSeat; goTo(a, p.x - A.cx, p.z - A.cz, false, () => { a.sit = true; a.h = PI; a.act = 'office'; }); return; }
  if (a.room === 'kaf') { goTo(a, R(-4, 4), -27.2, false, () => { a.h = 0; a.act = 'cook'; }); return; }
  if (a.room === 'kut') { goTo(a, 7.4, -3.8, false, () => { a.h = PI; a.act = 'office'; }); return; }
}
/* 💬 konuşma balonları */
function bubble(a, txt, d = 3) { if (!a) return; if (!a.bub) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.renderOrder = 9; sp.position.y = 2.35; a.g.add(sp); a.bub = { sp, c, t }; }
  const { c, t, sp } = a.bub, x = c.getContext('2d'); x.clearRect(0, 0, 512, 96); x.font = '700 30px system-ui'; const w = Math.min(500, x.measureText(txt).width + 30); x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); if (x.roundRect) x.roundRect((512 - w) / 2, 6, w, 64, 18); else x.rect((512 - w) / 2, 6, w, 64); x.fill(); x.fillStyle = '#222'; x.textAlign = 'center'; x.fillText(txt.length > 32 ? txt.slice(0, 31) + '…' : txt, 256, 48); t.needsUpdate = true; sp.scale.set(2.6 / a.s, .49 / a.s, 1); sp.visible = true; a.bubT = d; }
const nearP = (a, r) => { const p = G.player.position; return Math.hypot(p.x - a.pos.x, p.z - a.pos.z) < r; };
function rumor(t) { OK.rum.unshift(t); OK.rum.length = Math.min(OK.rum.length, 8); hud(); }
/* 🚶 her kare */
function actTick(a, dt) {
  a.t += dt; a.ph += dt; if (a.bubT > 0) { a.bubT -= dt; if (a.bubT <= 0 && a.bub) a.bub.sp.visible = false; }
  let speed = 0; a.arms = null; let sit = a.sit, air = false;
  if (a.st === 'walk' && a.path.length) { const late = a.kind === 'stu' && (OK.pk === 'ders' || OK.pk === 'ogle') && (OK.perD - OK.perT) > 12; if (late) a.run = true; const p = a.path[0], dx = p.x - a.pos.x, dz = p.z - a.pos.z, d = Math.hypot(dx, dz), v = (a.run ? 4.2 : 2.1) * (OK.fire ? 1.4 : 1);
    if (d < .25) { a.path.shift(); if (!a.path.length) { a.st = 'idle'; if (a.onArr) { const f = a.onArr; a.onArr = null; f(); } } }
    else { const st = Math.min(d, v * dt); a.pos.x += dx / d * st; a.pos.z += dz / d * st; a.h += wrapA(Math.atan2(dx, dz) - a.h) * Math.min(1, dt * 8); speed = v; } }
  const near = nearP(a, 32);
  switch (a.act) {
    case 'cls': { if (Math.random() < dt * .03 && near) { const o = OK.stu.find(b => b !== a && b.cls === a.cls && b.act === 'cls' && Math.abs(b.pos.x - a.pos.x) < 3.5 && Math.abs(b.pos.z - a.pos.z) < 2.5); if (o) { bubble(a, pick(CHAT), 2.5); a.h += .6; later(() => { if (a.act === 'cls') a.h = PI; }, 1800); const te = OK.tea.find(t2 => t2.room === a.cls); if (te && Math.random() < .5) later(() => bubble(te, pick(['Sessiz olun lütfen! 🤫', a.name + ', dikkat!', 'Şşşt!']), 2.4), 1200); } }
      if (a.hand > 0) { a.hand -= dt; a.arms = { R: [-2.85, -.4, -.1], k: 10 }; } if (a.sleepy > 0) { a.sleepy -= dt; a.arms = { torso: .5, neck: .5, R: [-1.2, 0, -1.8], L: [-1.2, 0, -1.8] }; } else if (Math.random() < dt * .004) a.sleepy = 6;
      if (subjOf(a.cls) === 'resim' && a.t % 4 < 2.5) a.arms = { R: [-1.1 + Math.sin(a.t * 6) * .25, -.2, -.9], k: 14 }; break; }
    case 'teach': teachTick(a, dt, near); break;
    case 'eat': if (a.t % 3 < 1) a.arms = { R: [-1.6, 0, -2.2], k: 9 }; if (Math.random() < dt * .03 && near) bubble(a, pick(['Bu pizza harika! 🍕', 'Patatesimi ister misin?', pick(GOSSIP), ...OK.rum.slice(0, 2)]), 3); break;
    case 'chat': { const [gx, gz] = a.grp || [0, 0]; a.h = Math.atan2(A.cx + gx - a.pos.x, A.cz + gz - a.pos.z); if (Math.random() < dt * .08 && near) bubble(a, Math.random() < .6 ? pick(OK.rum.length && Math.random() < .5 ? OK.rum : GOSSIP) : pick(['Haha 😂', 'Cidden mi?!', 'Yok artık!', 'Aynen!', 'Bence de']), 3.2); if (a.t % 5 < .6) a.arms = { R: [-.8, -.4, -1.2], k: 8 }; break; }
    case 'ball': if (a.st === 'idle') { if (Math.random() < dt * .4) goTo(a, -44 + R(-9, 9), 26 + R(-5, 5), true, () => { a.act = 'ball'; }); if (Math.random() < dt * .25) { air = true; a.vy = 4.5; } } break;
    case 'jump': if (a.air <= 0 && Math.random() < dt * 1.5) a.vy = 4; a.arms = { R: [-.4, -.9, -.4], L: [-.4, .9, -.4], k: 10 }; if (Math.random() < dt * .02 && near) bubble(a, pick(['Yakala beni! 🏃', 'Ebe sensin!', 'Yaşasın teneffüs!']), 2); break;
    case 'locker': a.arms = { R: [-1.3 + Math.sin(a.t * 3) * .2, -.1, -.5], k: 8 }; if (a.t > 8) { a.act = null; studentFor(a, 'ten'); } else if (Math.random() < dt * .02 && near) bubble(a, pick(['Kitabım nerede…', 'Dolap yine sıkıştı!', 'Şifre neydi? 🙄']), 2.2); break;
    case 'garden': a.arms = { R: [-1.2, 0, -.2], L: [-1.2, 0, -.2], torso: .25 }; break;
    case 'pe': if (a.st === 'idle') { const c = OK.gymC, k = a.t * .4 + OK.stu.indexOf(a); goTo(a, c.x - A.cx + Math.sin(k) * 7, c.z - A.cz + Math.cos(k) * 4.5, true, () => { a.act = 'pe'; }); } break;
    case 'line': a.h = PI; break;
    case 'dance': a.arms = { R: [-2.6 + Math.sin(a.t * 5) * .4, -.4, -.3], L: [-2.6 + Math.cos(a.t * 5) * .4, .4, -.3], k: 12 }; a.h += dt * (Math.sin(a.ph) * 2); if (a.air <= 0 && Math.random() < dt * 2) a.vy = 3.5; break;
    case 'coach': if (Math.random() < dt * .05 && near) { bubble(a, pick(['Bir tur daha! 📣', 'Hadi hadi hadi!', '🎵 Fiiiit!', 'Harika gidiyorsun!']), 2); snd('ding', { gain: .3 }); } a.arms = a.t % 6 < 1 ? { R: [-1.5, 0, -2.4], k: 10 } : null; break;
    case 'monitor': if (a.st === 'idle' && Math.random() < dt * .2) goTo(a, R(-34, 34), R(-10.5, -7.5), false, () => { a.act = 'monitor'; }); break;
    case 'rest': if (a.t % 7 < 1.2) a.arms = { R: [-1.6, 0, -2.2], k: 8 }; if (Math.random() < dt * .02 && near) bubble(a, pick(['Bu kahve şart ☕', 'Sınav kâğıtları bitmiyor…', 'Bugün sınıf çok iyiydi', 'Müdür toplantı istiyor']), 2.6); break;
    case 'cook': a.arms = { R: [-1.3 + Math.sin(a.t * 4) * .3, -.2, -.8], k: 10 }; if (Math.random() < dt * .03 && near) bubble(a, pick(['Sıcak pizza! 🍕', 'Sırayla, çocuklar!', 'Tacolar hazır 🌮']), 2.2); break;
    case 'office': if (a.room === 'mud') principalTick(a, dt); else if (a.t % 4 < 2) a.arms = { R: [-1.2, -.1, -1.2], L: [-1.2, .1, -1.2], k: 14 }; break;
    case 'watch': a.h = 0; break;
  }
  if (a.vy || a.air > 0) { a.air = (a.air || 0) + a.vy * dt; a.vy -= 12 * dt; if (a.air <= 0) { a.air = 0; a.vy = 0; } air = a.air > .01; }
  a.pos.y = a.air || 0; a.g.rotation.y = a.h;
  a.pose3 = a.act === 'dance' ? 'Victory' : null;
  const cb = G.camera.position, cdx = a.pos.x - cb.x, cdz = a.pos.z - cb.z, behind = cdx * CAMF.x + cdz * CAMF.z < -3 && cdx * cdx + cdz * cdz > 36;   // 🎥 kameranın arkasındakiler canlandırılmaz
  if ((near || a.kind === 'tea') && !behind) { const d2 = dt + (a.dtAcc || 0); a.dtAcc = 0; try { if (a.m3) anim3(a, d2, { speed, airborne: air, sit, arms: a.arms }); else G.animateStick(a.r, d2, { speed, running: a.run && speed > 2, airborne: air, vy: a.vy, sit, arms: a.arms }); } catch (e) { console.warn('okul anim', e); } } else if (behind) a.dtAcc = Math.min(.3, (a.dtAcc || 0) + dt);
}
const wrapA = v => { while (v > PI) v -= TAU; while (v < -PI) v += TAU; return v; };
const LES = {
  mat: [['x + 5 = 12  →  x = 7', 'Alan = uzunluk × genişlik', '3² + 4² = 5²'], ['½ + ¼ = ¾', '25 × 4 = 100', 'Çevre = 2πr'], ['y = 2x + 1', 'Asal: 2, 3, 5, 7, 11', '12 ÷ 3 = 4']],
  fen: [['🧪 Deney: asit + baz', 'Su = H₂O', 'Fotosentez: ışık → enerji'], ['Atom: proton, nötron, elektron', 'Yerçekimi = 9,8 m/s²', 'Hücre zarı ve çekirdek'], ['Güneş sistemi: 8 gezegen', 'Maddenin 3 hâli', 'Elektrik devresi']],
  resim: [['🎨 Bugün: renk çarkı', 'Ana renkler: kırmızı, sarı, mavi', 'Perspektif çizimi'], ['Natürmort: elma + vazo', 'Sıcak ve soğuk renkler', 'Kendi portreni çiz!']],
  tarih: [['🗺️ 1776: Bağımsızlık Bildirgesi', 'Mısır piramitleri', 'Roma İmparatorluğu'], ['1492: Kolomb', 'Sanayi Devrimi', 'Ay\'a ilk adım: 1969']],
  muzik: [['🎵 Do Re Mi Fa Sol La Si', 'Ritim: 4/4', 'Nota: ♩ ♪ ♫'], ['Orkestra aileleri', 'Piyano: 88 tuş', 'Bugün: koro çalışması']],
  ing: [['📖 Present Simple', 'I am · You are · He is', 'Apple, Book, Chair'], ['Past tense: walked, played', 'How are you? — I\'m fine!', 'Vocabulary quiz']],
};
function teachTick(a, dt, near) {
  const room = a.room, sub = subjOf(room), r = ROOMS[room].r, cx = (r[0] + r[2]) / 2; a.mt = (a.mt || 0) - dt;
  if (a.mt <= 0) { a.mode = pick(sub === 'fen' ? ['deney', 'deney', 'anlat', 'gez'] : sub === 'resim' ? ['gez', 'gez', 'anlat'] : ['yaz', 'yaz', 'sor', 'gez', 'anlat', 'otur']); a.mt = R(7, 13); a.st = 'idle';
    const L = pick(LES[sub] || LES.mat); boardWrite(room, [(SUBJ[sub] || SUBJ.mat).join(' ') + ' · ' + new Date().toLocaleDateString('tr-TR'), ...L]);
    if (a.mode === 'gez') { const S = SEATS[room]; const s = pick(S); goTo(a, s.x + .9, s.z - .3, false, () => { a.h = -PI / 2; if (near) bubble(a, pick(['Güzel gidiyorsun 👍', 'Burada bir hata var', 'Çok güzel olmuş!', 'Ödevini getirdin mi?']), 2.4); later(() => goTo(a, cx, r[1] + 1.9, false, () => { a.h = 0; }), 2500); }); }
    else if (a.mode === 'otur') goTo(a, cx - 4.6, r[1] + 2.2, false, () => { a.h = 0; a.sit = true; });
    else goTo(a, a.mode === 'deney' ? cx : cx + R(-1.5, 1.5), r[1] + 1.9, false, () => { a.h = a.mode === 'yaz' ? PI : 0; }); a.sit = false;
    if (a.mode === 'sor' && near) { const st = OK.stu.filter(s => s.cls === room && s.act === 'cls'); if (st.length) { const s = pick(st); bubble(a, pick(['Kim cevaplayacak? 🙋', 'Bir soru: ' + pick(['7 × 8?', 'Su kaç derecede kaynar?', 'Başkent neresi?', 'En büyük gezegen?'])]), 3); later(() => { s.hand = 3; bubble(s, pick(['56!', '100 derece!', 'Washington D.C.!', 'Jüpiter!', 'Bilmiyorum 😅']), 3); }, 1800); later(() => bubble(a, pick(['Aferin! 👏', 'Doğru!', 'Neredeyse!']), 2), 4200); } if (OK.seat && OK.seat.room === room) later(() => quizAsk(a), 2200); }
    if (a.mode === 'anlat' && near) bubble(a, pick(['Bugün ' + (SUBJ[sub] || SUBJ.mat)[1] + ' konusuna devam ediyoruz', 'Lütfen not alın 📝', 'Sayfa 42\'yi açın', 'Bu sınavda çıkacak!']), 3);
    if (a.mode === 'deney' && OK.lab && room === 'fen') { OK.labT = 4; if (near) bubble(a, 'Dikkat, şimdi karıştırıyorum… 🧪', 2.6); } }
  if (a.st === 'idle') { if (a.mode === 'yaz') a.arms = { R: [-2.4 + Math.sin(a.t * 7) * .12, -.3, -.4], k: 12 }; else if (a.mode === 'anlat' || a.mode === 'sor') a.arms = { R: [-.9 + Math.sin(a.t * 2) * .3, -.5, -.9], L: [-.4, .3, -.5], k: 6 }; else if (a.mode === 'deney') a.arms = { R: [-1.3, -.2, -1.1], L: [-1.3, .2, -1.1], k: 10 }; }
}
/* ---------- 🙋 oyuncu: sıra, soru, uyarılar, müdür odası ---------- */
const QZ = [['7 × 8 = ?', ['54', '56', '64', '48'], 1], ['Suyun formülü?', ['CO₂', 'H₂O', 'O₂', 'NaCl'], 1], ['ABD\'nin başkenti?', ['New York', 'Los Angeles', 'Washington D.C.', 'Chicago'], 2], ['En büyük gezegen?', ['Mars', 'Jüpiter', 'Satürn', 'Dünya'], 1], ['Ana renklerden biri?', ['Yeşil', 'Mor', 'Mavi', 'Turuncu'], 2], ['"Apple" ne demek?', ['Armut', 'Elma', 'Muz', 'Kiraz'], 1], ['1969\'da ne oldu?', ['Ay\'a iniş', 'İnternet', 'Telefon', 'Uçak'], 0], ['12 ÷ 3 = ?', ['3', '4', '6', '9'], 1], ['Bitkiler ne ile besin yapar?', ['Fotosentez', 'Solunum', 'Erime', 'Donma'], 0], ['Bir üçgenin iç açıları toplamı?', ['90°', '180°', '270°', '360°'], 1]];
function quizAsk(te) { if (OK.quiz || !OK.seat) return; const q = pick(QZ); OK.quiz = { q, te }; bubble(te, (OK.myName || 'Sen') + ', soru sende! 🙋', 2.5); ui(); }
function quizAns(i) { const Q = OK.quiz; if (!Q) return; OK.quiz = null; const ok = i === Q.q[2]; OK.pts = (OK.pts || 0) + (ok ? 10 : 0); bubble(Q.te, ok ? pick(['Aferin! 👏 +10', 'Mükemmel!', 'Doğru cevap!']) : 'Doğrusu: ' + Q.q[1][Q.q[2]], 2.6); say(ok ? '✅ ' + adT('Doğru! ⭐ +10') : '❌ ' + adT('Yanlış — doğrusu: ') + Q.q[1][Q.q[2]], 2); snd(ok ? 'goal' : 'hit', { gain: .5 }); if (ok && Math.random() < .4) rumor((OK.myName || 'Yeni öğrenci') + ' derste her soruyu biliyor! 🤓'); ui(); }
function warn(why, k = 1) {
  if (!SET.ceza || OK.det) return; const now = G.elapsed; if (OK.wT && now - OK.wT < 4) return; OK.wT = now; OK.warn += k; snd('hit', { gain: .4 });
  say('⚠️ ' + adT(why) + ' · ' + adT('uyarı ') + OK.warn + '/3', 2.4); if (Math.random() < .6) rumor((OK.myName || 'Yeni öğrenci') + ' ' + pick(['yine uyarı aldı 😬', 'başını belaya soktu!', 'öğretmeni kızdırdı 😳']));
  if (OK.warn >= 3) later(() => toPrincipal(why), 900); ui();
}
function teacherSees(r = 14) { const p = G.player.position; for (const t of OK.tea) { const dx = p.x - t.pos.x, dz = p.z - t.pos.z, d = Math.hypot(dx, dz); if (d > r) continue; const fa = Math.atan2(dx, dz), df = Math.abs(wrapA(fa - t.h)); if (df < 1.3 || d < 3) return t; } return null; }
function sitAt(x, z, face, room) { const p = G.player.position; p.set(x, 0, z); try { G.sitting = { x, z, face }; G.facing = face; } catch (e) {} OK.seat = { x, z, room }; ui(); }
function stand() { try { G.sitting = null; } catch (e) {} OK.seat = null; OK.quiz = null; ui(); }
function action(k) {
  if (k === 'el') { if (!OK.seat) return; const te = OK.tea.find(t => t.room === OK.seat.room); if (te && OK.pk === 'ders') { bubble(te, 'Evet, ' + (OK.myName || 'sen') + '?', 2); later(() => quizAsk(te), 900); } else say(adT('✋ Şu an ders yok'), 1.4); return; }
  if (k === 'fis') { const n = OK.stu.find(s => s.act === 'cls' && nearP(s, 2.6)); if (n) bubble(n, pick(['Haha 😂', 'Sus, öğretmen bakıyor!', 'Teneffüste anlat!', 'Cidden mi?']), 2.4); const t = teacherSees(16); if (OK.pk === 'ders' && t && Math.random() < [.25, .5, .8][SET.sert]) { bubble(t, (OK.myName || 'Sen') + ', derste konuşma!', 2.6); warn('Derste konuştun'); } else say(adT('🤫 Fısıldadın… öğretmen duymadı'), 1.5); return; }
  if (k === 'top') { const n = pick(OK.stu.filter(s => nearP(s, 9))); if (n) { bubble(n, pick(['Hey! 😠', 'Kim attı bunu?!', 'Haha 😂']), 2.2); n.h += PI / 3; } paperBall(); const t = teacherSees(18); if (t && Math.random() < [.4, .7, .95][SET.sert]) { bubble(t, 'Kâğıt top mu?! Hemen buraya!', 2.6); warn('Kâğıt top attın', OK.pk === 'ders' ? 2 : 1); } else { say(adT('📄 Kâğıt topu attın — kimse görmedi 😏'), 1.6); rumor('Biri sınıfta kâğıt top atmış! 📄'); } return; }
  if (k === 'kalk') { stand(); return; }
}
function paperBall() { const p = G.player.position, b = new T.Mesh(gS, mats().paperC); b.scale.setScalar(.12); b.position.set(p.x, 1.2, p.z); OK.g.parent.add(b); const f = G.facing || 0, v = new T.Vector3(Math.sin(f) * 6 + R(-1, 1), 3, Math.cos(f) * 6 + R(-1, 1)); OK.balls = OK.balls || []; OK.balls.push({ b, v, t: 0 }); }
function toPrincipal(why) {
  if (OK.det) return; stand(); OK.det = { t: 0, left: 0, look: 0, lookT: R(4, 7), ph: 'talk', esc: false, why }; const P = OK.prin;
  try { document.getElementById('fade').style.opacity = 1; } catch (e) {} later(() => { try { document.getElementById('fade').style.opacity = 0; } catch (e) {} }, 700);
  const s = OK.sSeat; sitAt(s.x, s.z, 0, 'mud'); if (P) { placeAt(P, OK.pSeat.x - A.cx, OK.pSeat.z - A.cz); P.sit = true; P.h = PI; P.act = 'office'; P.st = 'idle'; P.path = []; bubble(P, 'Otur bakalım. Neden buradasın?', 3); }
  say('🏢 ' + adT('Müdür odasına gönderildin! (') + adT(why || '') + ')', 2.6); rumor((OK.myName || 'Yeni öğrenci') + ' müdür odasına gönderildi! 😱'); snd('door', { gain: .6 }); ui();
}
function detAns(k) { const D = OK.det; if (!D || D.ph !== 'talk') return; const P = OK.prin; D.ph = 'wait'; D.left = k === 0 ? 30 : k === 1 ? 60 : 45; bubble(P, k === 0 ? 'Özrün kabul. 30 saniye otur ve düşün.' : k === 1 ? 'Bir de itiraz mı? 60 saniye ceza!' : 'Sessizlik… 45 saniye burada bekle.', 3.4); say('⏳ ' + adT('Ceza: ') + D.left + adT(' sn · istersen gizlice kaçmayı dene (müdür bakmıyorken)'), 3); ui(); }
function principalTick(P, dt) {
  const D = OK.det; if (!D) { if (P.t % 5 < 2.5) P.arms = { R: [-1.2, -.1, -1.2], L: [-1.2, .1, -1.2], k: 14 }; return; }
  D.t += dt; D.lookT -= dt; if (D.look > 0) { D.look -= dt; const p = G.player.position; P.h = Math.atan2(p.x - P.pos.x, p.z - P.pos.z); } else { P.h = PI; P.arms = { R: [-1.2, -.1, -1.2], L: [-1.2, .1, -1.2], k: 14 }; }
  if (D.lookT <= 0) { D.look = R(1.6, 2.6); D.lookT = R(4, 8) / (1 + SET.sert * .3); if (nearP(P, 14)) bubble(P, pick(['👀 …', 'Hmm?', 'Orada mısın?']), 1.4); }
  if (D.ph !== 'wait') return; const z = zoneAt(...locP()), inSeat = OK.seat && OK.seat.room === 'mud';
  if (!inSeat && D.look > 0 && z === 'mud') { D.look = 0; bubble(P, 'Nereye gidiyorsun? Otur yerine!', 2.6); D.left += 15; const s = OK.sSeat; sitAt(s.x, s.z, 0, 'mud'); say('🙀 ' + adT('Yakalandın! +15 sn'), 2); snd('hit', { gain: .5 }); }
  if (z !== 'mud' && !D.esc) { D.esc = true; D.escT = 0; say('😈 ' + adT('Müdür odasından kaçtın!'), 2.2); rumor((OK.myName || 'Yeni öğrenci') + ' müdür odasından kaçtı! 🏃💨'); snd('jump', { gain: .4 }); }
  if (D.esc) { D.escT += dt; if (D.escT > [40, 26, 16][SET.sert] && Math.random() < dt * .5) { const t = OK.tea.find(q => q.room !== 'mud' && q.room !== 'kaf'); D.esc = false; D.left += 20; if (t) bubble(t, 'Seni buldum! Doğru müdür odasına!', 3); say('👮 ' + adT('Bir öğretmen seni yakaladı ve müdür odasına geri götürdü! +20 sn'), 2.8); const s = OK.sSeat; sitAt(s.x, s.z, 0, 'mud'); } }
  else if (inSeat || z === 'mud') { D.left -= dt; if (D.left <= 0) { OK.det = null; OK.warn = 0; bubble(P, 'Ceza bitti. Bir daha olmasın!', 3); say('✅ ' + adT('Cezan bitti — uyarılar sıfırlandı'), 2.2); for (const it of OK.items) { it.down = false; it.t = 0; } stand(); } }
  ui();
}
const locP = () => { const p = G.player.position; return [p.x - A.cx, p.z - A.cz]; };
function knock(it) { if (it.down) return; it.down = true; it.t = 0; it.dir = Math.random() < .5 ? -1 : 1; snd('hit', { gain: .45 }); const P = OK.prin, D = OK.det;
  if (P && P.act === 'office' && (D ? D.look > 0 : true) && nearP(P, 9)) { bubble(P, pick(['HEY! O benim ' + it.ad.toLowerCase() + '!', 'Düzelt onu hemen!', 'İnanamıyorum!']), 2.6); if (D) { D.left += 10; say('😡 ' + adT('Müdür gördü! +10 sn'), 1.8); } else warn('Müdürün eşyasını devirdin'); }
  else { say(it.ic + ' ' + adT(it.ad) + adT(' devrildi! Müdür görmedi 🤭'), 1.8); rumor('Müdürün ' + it.ad.toLowerCase() + ' devrilmiş! 🤭'); } }
/* ---------- 🧭 ışınlanma noktası (köy) + okuldan çıkış ---------- */
const PAD = { hub: null, out: null };
function padMk(label, col) { const g = new T.Group(), M2 = (c, o = {}) => new T.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));
  const base = new T.Mesh(new T.CylinderGeometry(1.7, 1.9, .28, 28), new T.MeshStandardMaterial({ color: 0x3d4a5a, metalness: .4, roughness: .5 })); base.position.y = .14; g.add(base); const top = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, .05, 28), M2(col)); top.position.y = .3; g.add(top);
  const r1 = new T.Mesh(new T.TorusGeometry(1.25, .06, 8, 40), M2(0xffd166)); r1.position.y = 1.4; g.add(r1); const bm = new T.Mesh(new T.CylinderGeometry(.9, .9, 14, 20, 1, true), M2(col, { transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); bm.position.y = 7; g.add(bm);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); x.font = 'bold 54px system-ui'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(label, 256, 82); x.fillStyle = '#fff3c4'; x.fillText(label, 256, 82);
  const lb = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false })); lb.scale.set(4.4, 1.1, 1); lb.position.y = 3.6; g.add(lb); g.userData.r1 = r1; G.scene.add(g); return g; }
function padTick(dt) {
  if (G.curKey === 'hub' && !PAD.hub) { PAD.hub = padMk('🏫 OKUL', 0x6ad1ff); const y = (() => { try { return G.groundAt(7.5, 12.5, -1e9); } catch (e) { return 0; } })(); PAD.hub.position.set(7.5, isFinite(y) ? y : 0, 12.5); }
  if (PAD.hub) { PAD.hub.visible = G.curKey === 'hub'; PAD.hub.userData.r1.rotation.x = PI / 2 + Math.sin(G.elapsed) * .2; PAD.hub.userData.r1.rotation.z += dt * 1.4; }
  if (OK.built && !PAD.out) { PAD.out = padMk('🏡 KÖYE DÖN', 0x9cff8a); PAD.out.position.copy(W(6, 46)); }
  if (PAD.out) { PAD.out.visible = inS(); PAD.out.userData.r1.rotation.z += dt * 1.4; }
}
const nearPad = p => p && p.visible && Math.hypot(G.player.position.x - p.position.x, G.player.position.z - p.position.z) < 3.2;
function enter() {
  build(); m3Load(); if (!OK.acts.length) spawnPeople(); if (!OK.pk) { OK.pi = 0; const [k, d] = PER()[0]; startPeriod(k, d); }
  try { if (G.giant) G.giant = false; } catch (e) {} OK.back = { k: G.curKey, x: G.player.position.x, z: G.player.position.z };
  G.teleportTo('school', A.cx + 2, A.cz + 44, PI, '🏫 ' + adT('SFT Middle School — hoş geldin! Zil çalınca derse gir (V: sırana otur) · ⚙️ okul ayarları sol üstte'));
}
function leave() { stand(); OK.det = null; const b = OK.back; if (b && b.k && b.k !== 'school' && G.AREAS[b.k]) G.teleportTo(b.k, b.x, b.z, 0, '🏡 ' + adT('Okuldan çıktın')); else G.teleportTo('hub', 0, 7.5, 0, '🏡 ' + adT('Köye döndün')); }
/* ---------- V istemi ---------- */
function prompt() {
  if (G.curKey === 'hub' && nearPad(PAD.hub)) return [adT('V — 🏫 Okula ışınlan (SFT Middle School)'), enter];
  if (!inS() || !OK.built) return null; if (nearPad(PAD.out)) return [adT('V — 🏡 Köye dön'), leave];
  const [px, pz] = locP(), z = zoneAt(px, pz), D = OK.det;
  if (OK.seat) return [OK.seat.room === 'mud' && D ? (D.ph === 'talk' ? adT('Müdüre cevap ver (üstteki düğmeler)') : '⏳ ' + Math.ceil(D.left) + adT(' sn · V — kalk (dikkat: müdür bakıyor mu?)')) : adT('V — 🧍 Kalk · ✋ 💬 📄 düğmeleri: parmak kaldır, fısılda, kâğıt top'), stand];
  if (z === 'mud') { let bi = null, bd = 1.6; for (const it of OK.items) { const d = Math.hypot(px - it.x, pz - it.z); if (d < bd && !it.down) { bd = d; bi = it; } } if (bi) return ['V — 👋 ' + bi.ic + ' ' + adT(bi.ad) + adT(' devir'), () => knock(bi)]; if (D && D.ph === 'wait') { const s = OK.sSeat; if (Math.hypot(px - (s.x - A.cx), pz - (s.z - A.cz)) < 1.6) return [adT('V — 🪑 Ceza sandalyesine otur'), () => sitAt(s.x, s.z, 0, 'mud')]; } }
  const S = SEATS[z]; if (S && (CLS.includes(z) || z === 'kaf' || z === 'kut')) { let bs = null, bd = 1.1; for (const s of S) { const d = Math.hypot(px - s.x, pz - s.z); if (d < bd && !OK.stu.some(a => a.sit && Math.hypot(a.pos.x - A.cx - s.x, a.pos.z - A.cz - s.z) < .3)) { bd = d; bs = s; } }
    if (bs) return [z === 'kaf' ? adT('V — 🍽️ Otur ve ye') : z === 'kut' ? adT('V — 📖 Otur ve kitap oku') : adT('V — 📚 Sırana otur'), () => { sitAt(A.cx + bs.x, A.cz + bs.z, bs.face, z); if (z === 'kaf') say(OK.food ? adT('🍕 Afiyet olsun!') : adT('🍽️ Önce tezgâhtan yemek al'), 1.6); if (z === 'kut') say('📖 ' + pick(['"Harry ve Gizemli Dolap"', '"Uzayda Bir Gün"', '"Kayıp Kalemlik"', '"Eagles Takımı"', '"Dinozorlar Ansiklopedisi"']) + adT(' okuyorsun…'), 2.4); }]; }
  if (z === 'kaf' && pz < -26 && Math.abs(px) < 6) return [adT('V — 🍕 Tezgâhtan yemek al'), () => { OK.food = pick(['🍕 Pizza + 🥛 süt', '🌮 Taco + 🧃 meyve suyu', '🥗 Salata + 🍎 elma', '🍔 Burger + 🍪 kurabiye']); say(OK.food + adT(' aldın! Bir masaya otur'), 2); const c = OK.tea.find(t => t.room === 'kaf'); if (c) bubble(c, 'Afiyet olsun tatlım! 🍽️', 2); }];
  if (z === 'hall') { if (Math.hypot(px + 3, pz + 11.4) < 1.4 || Math.hypot(px - 20, pz + 11.4) < 1.4) return [adT('V — 💧 Su iç'), () => { say(adT('💧 Buz gibi su! Ferahladın'), 1.5); snd('pop', { gain: .4 }); }];
    const lx = -36 + OK.myLocker * .46; if (Math.hypot(px - lx, pz + 10.9) < 1.3) return [adT('V — 🔐 Dolabını aç (#') + (100 + OK.myLocker) + ')', () => { say('🔐 ' + adT('Dolabında: ') + pick(['📕 matematik kitabı, 👟 spor ayakkabı, 🍫 gizli çikolata', '🎒 yedek defter, 🧥 ceket, 📸 arkadaş fotoğrafları', '🏀 basketbol formaları, 📝 eski sınav kâğıdı']), 3); snd('door', { gain: .3 }); }]; }
  if (z === 'spo' || (z === 'yard' && Math.hypot(px + 44, pz - 26) < 12)) return [adT('V — 🏀 Şut at'), () => shoot(z === 'spo')];
  if (z === 'yard') { for (let i = 0; i < 4; i++) { const b = OK['bed' + i]; if (b && Math.hypot(G.player.position.x - b.x, G.player.position.z - b.z) < 1.8) return [adT('V — 🌻 Çiçekleri sula'), () => { say(adT('🌻 Çiçekleri suladın — bahçe kulübü teşekkür ediyor!'), 2); OK.pts = (OK.pts || 0) + 2; ui(); }]; } }
  for (const a of OK.acts) { if (!nearP(a, 1.8)) continue; if (a.kind === 'stu') return ['V — 💬 ' + a.name + adT(' ile konuş'), () => { a.h = Math.atan2(G.player.position.x - a.pos.x, G.player.position.z - a.pos.z); bubble(a, pick(['Selam! Yeni misin? 👋', 'Bugün maç var, gelsene!', pick(GOSSIP), ...(OK.rum.length ? [pick(OK.rum)] : []), 'Ödev zor muydu sence?', 'Öğle arasında birlikte oturalım mı?']), 3.4); }];
    return ['V — 💬 ' + a.name + adT(' ile konuş'), () => { a.h = Math.atan2(G.player.position.x - a.pos.x, G.player.position.z - a.pos.z); bubble(a, a.room === 'mud' ? 'Koridorda koşmak yok, anlaşıldı mı? 👔' : pick(['Merhaba! Derse geç kalma 😉', 'Ödevini unutma!', 'Bugün güzel bir gün', a.ic + ' Dersimde görüşürüz!']), 3); }]; }
  if (z === 'ogr') return [adT('Burası öğretmenler odası 🙈'), () => {}];
  return null;
}
function shoot(gym) { const h = gym ? (G.player.position.x > OK.gymC.x ? OK.hoop1 : OK['hoop-1']) : (G.player.position.x > A.cx - 44 ? OK.yhoop1 : OK['yhoop-1']); if (!h) return; const p = G.player.position, b = new T.Mesh(gS, new T.MeshStandardMaterial({ color: 0xe86a1f })); b.scale.setScalar(.25); b.position.set(p.x, 1.6, p.z); OK.g.parent.add(b); const ok = Math.random() < .45; OK.shots = OK.shots || []; OK.shots.push({ b, a: b.position.clone(), h: h.clone().add(new T.Vector3(ok ? 0 : R(-.6, .6), 0, ok ? 0 : R(-.6, .6))), t: 0, ok }); snd('jump', { gain: .3 }); }
/* ---------- 🖥️ arayüz ---------- */
let UI = null;
function ui() {
  if (!UI) { UI = document.createElement('div'); UI.id = 'okulUI'; const st = document.createElement('style'); st.textContent = '#okulUI{position:fixed;left:8px;top:58px;z-index:6;display:none;font:700 12px system-ui;color:#fff;max-width:min(330px,62vw)}#okulUI.on{display:block}#okulUI .hd{background:rgba(13,59,102,.86);border:1px solid #ffd166;border-radius:10px;padding:6px 9px;line-height:1.45}#okulUI .rw{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}#okulUI button{font:700 12px system-ui;border:0;border-radius:9px;padding:6px 9px;background:#ffd166;color:#0d3b66;cursor:pointer}#okulUI .rm{background:rgba(255,255,255,.92);color:#333;border-radius:9px;padding:4px 8px;margin-top:5px;font-weight:600}#okulUI .q{background:#fff;color:#0d3b66;border-radius:10px;padding:8px;margin-top:5px}#okulSet{position:fixed;inset:auto 8px 8px 8px;max-height:62vh;overflow:auto;z-index:30;background:rgba(10,24,44,.96);border:1px solid #ffd166;border-radius:14px;padding:10px;color:#fff;font:600 13px system-ui;display:none}#okulSet.on{display:block}#okulSet h4{margin:8px 0 4px;color:#ffd166}#okulSet button{font:700 12px system-ui;margin:3px;border:0;border-radius:9px;padding:7px 10px;background:#24486e;color:#fff;cursor:pointer}#okulSet button.on{background:#ffd166;color:#0d3b66}';
    document.head.appendChild(st); document.body.appendChild(UI); UI.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); const d = b.dataset; if (d.a) action(d.a); if (d.q != null) quizAns(+d.q); if (d.d != null) detAns(+d.d); if (d.s) setOpen(); }); UI.addEventListener('pointerdown', e => e.stopPropagation()); }
  const on = inS() && OK.built; UI.classList.toggle('on', on); if (!on) return;
  const k = OK.pk, sub = OK.seat && subjOf(OK.seat.room), m = Math.floor(Math.max(0, OK.perT) / 60), s = Math.floor(Math.max(0, OK.perT) % 60), D = OK.det;
  let h = `<div class="hd">🏫 SFT Middle School · ${PNAME[k] || ''} ${m}:${String(s).padStart(2, '0')}<br>⚠️ ${adT('Uyarı')} ${OK.warn}/3 · ⭐ ${OK.pts || 0}${D ? ' · 🏢 ' + adT('Ceza') + ' ' + (D.ph === 'talk' ? '…' : Math.ceil(D.left) + ' sn') : ''}${OK.food ? ' · ' + OK.food.split(' ')[0] : ''}</div><div class="rw"><button data-s="1">⚙️ ${adT('Okul ayarları')}</button>${OK.seat && OK.seat.room !== 'mud' ? `<button data-a="el">✋ ${adT('Parmak')}</button><button data-a="fis">💬 ${adT('Fısılda')}</button><button data-a="top">📄 ${adT('Kâğıt top')}</button><button data-a="kalk">🧍 ${adT('Kalk')}</button>` : `<button data-a="top">📄 ${adT('Kâğıt top')}</button>`}</div>`;
  if (D && D.ph === 'talk') h += `<div class="q">👔 ${adT('Müdür: "Neden buradasın?"')}<div class="rw"><button data-d="0">😔 ${adT('Özür dilerim')}</button><button data-d="1">😤 ${adT('Ben bir şey yapmadım!')}</button><button data-d="2">🤐 ${adT('Sessiz kal')}</button></div></div>`;
  if (OK.quiz) h += `<div class="q">🙋 ${OK.quiz.q[0]}<div class="rw">${OK.quiz.q[1].map((o, i) => `<button data-q="${i}">${o}</button>`).join('')}</div></div>`;
  if (OK.rum.length) h += `<div class="rm">💬 ${adT('Dedikodu')}: ${OK.rum[0]}</div>`;
  if (UI.innerHTML !== h) UI.innerHTML = h;
}
const hud = () => ui();
function setOpen(force) { let P = $('okulSet'); if (!P) { P = document.createElement('div'); P.id = 'okulSet'; document.body.appendChild(P); P.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); setCmd(b.dataset); }); P.addEventListener('pointerdown', e => e.stopPropagation()); }
  const on = force != null ? force : !P.classList.contains('on'); P.classList.toggle('on', on); if (on) setRender(); }
function setRender() { const P = $('okulSet'); if (!P) return; const bt = (k, v, t, on) => `<button data-k="${k}" data-v="${v}" class="${on ? 'on' : ''}">${t}</button>`;
  let h = `<b>⚙️ ${adT('Okul ayarları (sandbox)')}</b> <button data-k="close">✖</button><h4>🔔 ${adT('Zaman')}</h4>${bt('next', 1, '⏭️ ' + adT('Sonraki zil'))}${bt('pause', 1, OK.frz ? '▶️ ' + adT('Devam') : '⏸️ ' + adT('Zamanı durdur'), OK.frz)}${[60, 150, 300].map(v => bt('ders', v, adT('Ders ') + v + ' sn', SET.ders === v)).join('')}${[30, 60, 120].map(v => bt('ten', v, adT('Teneffüs ') + v + ' sn', SET.ten === v)).join('')}`;
  h += `<h4>👥 ${adT('Öğrenci sayısı')}</h4>${[12, 24, 36].map(v => bt('n', v, v + ' ' + adT('öğrenci'), SET.n === v)).join('')}`;
  h += `<h4>📚 ${adT('Dersler')}</h4>${CLS.map((c, i) => `<div>${adT(ROOMS[c].ad)}: ${Object.keys(SUBJ).map(s => bt('sub', i + ':' + s, SUBJ[s].join(' '), SET.subj[i] === s)).join('')}</div>`).join('')}`;
  h += `<h4>🧍 ${adT('Karakterler')}</h4>${bt('m3', 1, '🧑 ' + adT('3D insanlar') + (M3.st === 'loading' ? ' ⏳' : M3.st === 'fail' ? ' ⚠️' : ''), SET.m3)}${bt('m3', 0, '✏️ ' + adT('Çöp adamlar'), !SET.m3)}`;
  h += `<h4>👩‍🏫 ${adT('Öğretmenler')}</h4>${['😊 ' + adT('Yumuşak'), '🙂 ' + adT('Normal'), '😠 ' + adT('Sert')].map((t, i) => bt('sert', i, t, SET.sert === i)).join('')}${bt('ceza', 1, SET.ceza ? '⚠️ ' + adT('Cezalar açık') : '😇 ' + adT('Cezalar kapalı'), SET.ceza)}`;
  h += `<h4>🎬 ${adT('Etkinlik')}</h4>${bt('fire', 1, '🚒 ' + adT('Yangın tatbikatı'))}${bt('party', 1, '🎉 ' + adT('Okul partisi'))}${bt('quiz', 1, '📝 ' + adT('Sürpriz sınav'))}${bt('mud', 1, '🏢 ' + adT('Müdür odasına git'))}${bt('reset', 1, '🔄 ' + adT('Uyarıları sıfırla'))}`;
  h += `<h4>📍 ${adT('Hızlı git')}</h4>${Object.keys(ROOMS).map(k => bt('go', k, adT(ROOMS[k].ad))).join('')}${bt('go', 'hall', adT('Koridor'))}${bt('go', 'yard', adT('Bahçe'))}${bt('go', 'court', adT('Basketbol sahası'))}`;
  P.innerHTML = h; }
function setCmd(d) {
  const k = d.k, v = d.v; if (k === 'close') { setOpen(false); return; }
  if (k === 'next') OK.perT = 0; else if (k === 'pause') OK.frz = !OK.frz; else if (k === 'ders' || k === 'ten') { SET[k] = +v; save(); } else if (k === 'n') { SET.n = +v; save(); spawnPeople(); startPeriod(OK.pk || 'ten', OK.perT || 30); }
  else if (k === 'm3') m3Set(v === '1' || v === 1);
  else if (k === 'sub') { const [i, s] = v.split(':'); SET.subj[+i] = s; save(); } else if (k === 'sert') { SET.sert = +v; save(); } else if (k === 'ceza') { SET.ceza = !SET.ceza; save(); }
  else if (k === 'fire') { OK.fire = 40; snd('horn', { gain: .6 }); say('🚒 ' + adT('YANGIN TATBİKATI! Herkes sakince bahçeye, sıraya!'), 3); for (const a of OK.stu) studentFor(a, 'yangin'); for (const a of OK.tea) goTo(a, R(-14, 14), 17.5, true, () => { a.h = 0; a.act = 'watch'; }); }
  else if (k === 'party') { OK.party = 45; say('🎉 ' + adT('OKUL PARTİSİ spor salonunda! 🪩'), 3); for (const a of OK.acts) { if (a.room === 'mud' && OK.det) continue; studentFor(a, 'parti'); } }
  else if (k === 'quiz') { for (const t of OK.tea) if (t.act === 'teach') bubble(t, '📝 Sürpriz sınav! Kitaplar kapalı!', 3); if (OK.seat) { const t = OK.tea.find(q => q.room === OK.seat.room); if (t) quizAsk(t); } rumor('Sürpriz sınav yapıldı! 😱'); }
  else if (k === 'mud') toPrincipal('Ayarlardan gönderildin'); else if (k === 'reset') { OK.warn = 0; OK.det = null; stand(); }
  else if (k === 'go') { stand(); const p = G.player.position; let x, z; if (v === 'hall') [x, z] = [0, -9]; else if (v === 'yard') [x, z] = [0, 18]; else if (v === 'court') [x, z] = [-44, 20]; else { const r = ROOMS[v].r; [x, z] = [ROOMS[v].dx, r[1] < -11 ? -13.6 : -4.4]; } p.set(A.cx + x, 0, A.cz + z); }
  setRender(); ui();
}
/* ---------- 🎥 kamera duvar içinde ---------- */
const inBld = (x, z) => x > -40 && x < 40 && z > -30 && z < 10;
function cam(tgt, c) {
  if (!inS() || !OK.built) return; const tx = tgt.x - A.cx, tz = tgt.z - A.cz; if (!inBld(tx, tz)) return; const z = zoneAt(tx, tz), r = z === 'hall' ? HALL : ROOMS[z] && ROOMS[z].r; if (!r) return;
  const m = .35; let cx = c.x - A.cx, cz = c.z - A.cz; if (z === 'lob' && cz < -6) { cx = clamp(cx, -40 + m, 40 - m); cz = clamp(cz, -12 + m, 10 - m); } else { cx = clamp(cx, r[0] + m, r[2] - m); cz = clamp(cz, r[1] + m, r[3] - m); } c.x = A.cx + cx; c.z = A.cz + cz; c.y = clamp(c.y, .4, HH - .25);
}
/* ---------- ⏱️ her kare ---------- */
const OKV = new T.Vector3(), ALLOW = new Set(['fist', 'skate', 'umbrella']);
function tick(dt) {
  try { padTick(dt); } catch (e) {} if (!OK.built) return; const on = inS(); OK.g.visible = on; OK.ag.visible = on; if (!on) { ui(); if (UI_SET_OPEN()) setOpen(false); return; } if (!dt) return;
  if (!OK.frz && !OK.fire && !OK.party) { OK.perT -= dt; if (OK.perT <= 0) { OK.pi = ((OK.pi || 0) + 1) % PER().length; const [k, d] = PER()[OK.pi]; startPeriod(k, d); } }
  try { netTick(dt); } catch (e) {}   // 👥 çok oyunculu: zil, tatbikat ve parti herkes için aynı
  { G.camera.getWorldDirection(CAMF); CAMF.y = 0; const l = Math.hypot(CAMF.x, CAMF.z) || 1; CAMF.x /= l; CAMF.z /= l; }
  if (OK.fire > 0) { OK.fire -= dt; if (OK.fire <= 0) { OK.fire = 0; say('✅ ' + adT('Tatbikat bitti — herkes yerine'), 2); startPeriod(OK.pk, Math.max(20, OK.perT)); } }
  if (OK.party > 0) { OK.party -= dt; MAT.lamp.emissive.setHSL((G.elapsed * .4) % 1, 1, .5); if (OK.party <= 0) { OK.party = 0; MAT.lamp.emissive.setHex(0xfff6e0); startPeriod(OK.pk, Math.max(20, OK.perT)); } }
  for (let i = LATER.length - 1; i >= 0; i--) if (LATER[i][0] <= G.elapsed) { const f = LATER[i][1]; LATER.splice(i, 1); try { f(); } catch (e) { console.warn('okul', e); } }
  for (const a of OK.acts) actTick(a, dt);
  // oyuncu: konum, hız, koridor / ders kuralları
  const p = G.player.position, [px, pz] = locP(), z = zoneAt(px, pz); OK.spd = p.distanceTo(OK.lastP) / dt; OK.lastP.copy(p);
  try { if (G.giant) { G.giant = false; say('🏫 ' + adT('Okulda dev olamazsın'), 1.6); } if (G.INV && G.INV.eq && !ALLOW.has(G.INV.eq)) { G.equip('fist'); say('🏫 ' + adT('Okulda silah ve güç eşyası yok — yumruk moduna geçtin'), 2); } } catch (e) {}
  if (OK.roof) OK.roof.visible = !inBld(px, pz);
  if (!OK.det && SET.ceza) {
    if (z === 'hall' && OK.spd > 6.5 && teacherSees(12)) { const t = teacherSees(12); bubble(t, 'Koridorda koşmak yasak!', 2.4); warn('Koridorda koştun'); }
    if (z === 'ogr' && !OK.ogrW) { OK.ogrW = true; const t = teacherSees(14); if (t) bubble(t, 'Burası öğretmenler odası! Dışarı!', 2.6); warn('Öğretmenler odasına girdin'); } if (z !== 'ogr') OK.ogrW = false;
    if (OK.pk === 'ders' && !OK.fire && !OK.party) { const inCls = OK.seat && (CLS.includes(OK.seat.room) || OK.seat.room === 'mud'); OK.outT = inCls ? 0 : (OK.outT || 0) + dt; if (OK.outT > [60, 40, 25][SET.sert]) { OK.outT = 0; const t = OK.tea.find(q => q.act === 'monitor') || OK.tea.find(q => q.room === 'ida'); if (t) bubble(t, 'Neden derste değilsin?', 2.6); warn('Dersi kırdın'); } } else OK.outT = 0;
  }
  // efektler: bayrak, deney, devrilen eşyalar, kâğıt toplar, basketbol
  if (OK.flag) { const pa = OK.flag.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + 1.2; pa.setZ(i, Math.sin(x * 2.2 - G.elapsed * 4) * .12 * x); } pa.needsUpdate = true; }
  if (OK.labT > 0 && OK.lab) { OK.labT -= dt; if (Math.random() < dt * 14) spark(OK.lab.p, pick([0x7dff6a, 0xff6ad5, 0x6ad1ff, 0xffd166])); }
  for (const it of OK.items) { if (it.down) { it.t = Math.min(1, it.t + dt * 3); it.o.rotation.z = it.dir * it.t * 1.5; it.o.position.y = it.y - it.t * (it.y > .5 ? it.y - .02 : 0) * (it.t > .5 ? 1 : 0); it.o.position.x = it.x + it.dir * it.t * .3; } else if (it.t > 0) { it.t = 0; it.o.rotation.z = 0; it.o.position.set(it.x, it.y, it.z); } }
  if (OK.balls) for (let i = OK.balls.length - 1; i >= 0; i--) { const b = OK.balls[i]; b.t += dt; b.v.y -= 9.8 * dt; b.b.position.addScaledVector(b.v, dt); if (b.b.position.y < .1) { b.b.position.y = .1; b.v.set(0, 0, 0); } if (b.t > 6) { b.b.parent && b.b.parent.remove(b.b); OK.balls.splice(i, 1); } }
  if (OK.shots) for (let i = OK.shots.length - 1; i >= 0; i--) { const s = OK.shots[i]; s.t += dt / 1.1; const u = Math.min(1, s.t); s.b.position.lerpVectors(s.a, s.h, u); s.b.position.y += Math.sin(u * PI) * 3; if (u >= 1) { if (!s.done) { s.done = true; s.t = 1; say(s.ok ? '🏀 ' + adT('Basket! +2') : '🏀 ' + adT('Iska!'), 1.2); if (s.ok) { OK.pts = (OK.pts || 0) + 2; snd('goal', { gain: .4 }); } } s.b.position.y = Math.max(.25, s.h.y - (s.t - 1) * 6); s.t += dt; if (s.t > 2) { s.b.parent && s.b.parent.remove(s.b); OK.shots.splice(i, 1); } } }
  OK.uiT = (OK.uiT || 0) - dt; if (OK.uiT <= 0) { OK.uiT = .5; ui(); }
}
const UI_SET_OPEN = () => { const P = $('okulSet'); return P && P.classList.contains('on'); };
const SPK = [];
function spark(p, col) { let s = SPK.find(q => !q.sp.visible); if (!s) { if (SPK.length > 40) return; s = { sp: new T.Sprite(new T.SpriteMaterial({ color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending })), t: 0, v: new T.Vector3() }; OK.g.parent.add(s.sp); SPK.push(s); }
  s.sp.material.color.setHex(col); s.sp.visible = true; s.sp.position.copy(p).add(new T.Vector3(R(-.2, .2), .2, R(-.2, .2))); s.v.set(R(-.3, .3), R(1, 2), R(-.3, .3)); s.t = 0; s.sp.scale.setScalar(.18); }
function sparkTick(dt) { for (const s of SPK) { if (!s.sp.visible) continue; s.t += dt; s.sp.position.addScaledVector(s.v, dt); s.sp.material.opacity = 1 - s.t / 1.4; s.sp.scale.setScalar(.18 + s.t * .3); if (s.t > 1.4) s.sp.visible = false; } }

/* 👥 çok oyunculu okul: okuldaki en küçük sıralı oyuncu zili belirler; diğerleri ona uyar (ders / teneffüs / öğle, tatbikat, parti) */
const NET = { t: 0 }, CAMF = new T.Vector3(0, 0, 1);
function netTick(dt) {
  const MP = G.MP; if (!MP || !MP.on || !G.mpSend) return; NET.t -= dt; if (NET.t > 0) return; NET.t = 2.5;
  G.mpSend({ t: 'okul', pi: OK.pi || 0, pt: Math.round(OK.perT * 10) / 10, ls: OK.lesson || 0, fi: Math.round(OK.fire || 0), pa: Math.round(OK.party || 0), sl: MP.me.slot || 0 });
}
function net(m) {
  const MP = G.MP; if (!OK.built || !inS() || !MP || (m.sl | 0) >= (MP.me.slot | 0)) return;   // yalnız benden önce gelen oyuncuya uyarım
  const L = PER(); if (!L.length) return; const pi = (m.pi | 0) % L.length;
  if (pi !== (OK.pi || 0)) { OK.pi = pi; OK.lesson = Math.max(0, (m.ls | 0) - (L[pi][0] === 'ders' ? 1 : 0)); startPeriod(L[pi][0], L[pi][1]); OK.perT = m.pt; }
  else if (Math.abs(OK.perT - m.pt) > 2) OK.perT = m.pt;
  if (m.fi > 0 && !OK.fire) setCmd({ k: 'fire' }); if (m.pa > 0 && !OK.party) setCmd({ k: 'party' });
}
window.__okul = { net, m3Set, M3, m3Attach, anim3, tick: dt => { tick(dt); sparkTick(dt || 0); }, prompt, cam, P: null, OK, SET, ROOMS, enter, leave, toPrincipal, action, quizAns, detAns, knock, setOpen, setCmd, zoneAt, build, spawnPeople, startPeriod, sitAt, stand, warn };
})(window.__sftG);

/* 🤖 MEKALAR — Meta Meka + dev savaş robotları
   Admin'in en başında. Gökten iner (ara sahne), avucunu yere koyar, elinden koluna, kolundan kafasına yürüyüp kokpite girersin.
   Güçler: parmak lazeri, yıkım koşusu, tepinme, yumruk, ayak + el roketiyle uçuş, havalı iniş, al-fırlat, süper (kollar şişer, boks duruşu).
   Kural: insanlar ve evcil hayvanlar asla hedef değil — adımdan / patlamadan önce kaçarlar; lazer insanlara değmez. */
(() => {
const G = window.__sftG; if (!G || window.__meka) return;
const T = G.THREE, V3 = T.Vector3, TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const wrap = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
const ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);
const adT = s => { try { return G.adT(s); } catch (e) { return s; } };
const $ = id => document.getElementById(id);
const UP = new V3(0, 1, 0), TV = Array.from({ length: 10 }, () => new V3()), TQ = new T.Quaternion(), TQ2 = new T.Quaternion();
const gnd = (x, z) => { try { const g = G.groundAt(x, z, -1e4); return isFinite(g) ? g : 0; } catch (e) { return 0; } };
const solid = (x, z) => { try { const g = G.groundAt(x, z, 1e3); return isFinite(g) ? g : 0; } catch (e) { return 0; } };
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built;
const say = (m, s = 1.8) => { try { G.showMsg(m, s); } catch (e) {} };
const snd = (k, o) => { try { G.play(k, o || {}); } catch (e) {} };
const shake = v => { try { G.shake = Math.max(G.shake, v); } catch (e) {} };
const dust = (x, y, z, sp, up, vx, vz, c) => { try { G.spawnDust(x, y, z, sp, up, vx || 0, vz || 0, c); } catch (e) {} };

/* ---------- tipler (hepsi özgün tasarım) ---------- */
const TYPES = {
  meta:   { tr: 'Meta Meka', en: 'Meta Mecha', ic: '💠', H: 44, fem: true, ti: 0xd4dae2, dark: 0x1b2130, neon: 0x00e5ff, neon2: 0xff3fd8, eye: 0xff3fd8, spd: 1.1, hp: 1600, desc: 'Titanyum + neon, kablo saçlı, topuklu iticiler' },
  mia:    { tr: 'Mia', en: 'Mia', ic: '🌸', H: 40, vrm: 'girlA', fem: true, ti: 0xe9eef5, dark: 0x1b2130, neon: 0xffb27a, neon2: 0xff8fb8, eye: 0xffb27a, spd: 1.15, hp: 1600, desc: 'Karakterimiz Mia — aynı model, dev boy, Meta güçleri' },
  cop:    { tr: 'Men', en: 'Men', ic: '🕴️', H: 40, vrm: 'stick', stick: true, ti: 0x222222, dark: 0x111111, neon: 0x7cf7ff, neon2: 0xffffff, eye: 0x7cf7ff, spd: 1.15, hp: 1600, desc: 'Karakterimiz Men — dev boy, Meta güçleri' },
  sigma:  { tr: 'Faruk', en: 'Faruk', ic: '🗿', H: 42, vrm: 'stick', stick: true, sigma: true, ti: 0x3a3f47, dark: 0x111111, neon: 0xffc400, neon2: 0xff6d00, eye: 0xffc400, spd: 1.1, hp: 2000, desc: 'Faruk: kaslı Men — dev boy, Meta güçleri' },
  anime:  { tr: 'Anime Kız', en: 'Anime Girl', ic: '🎀', H: 40, vrm: 'girl', fem: true, ti: 0xf3e5f5, dark: 0x1b2130, neon: 0xff6ec7, neon2: 0x9ad0ff, eye: 0xff6ec7, spd: 1.15, hp: 1600, desc: 'Anime kız karakteri — aynı model, dev boy, Meta güçleri' },
  luna:   { tr: 'Luna', en: 'Luna', ic: '🌙', H: 40, vrm: 'girlB', fem: true, ti: 0xe8eaf6, dark: 0x1a1d3a, neon: 0x9fa8ff, neon2: 0xd1c4ff, eye: 0x9fa8ff, spd: 1.15, hp: 1600, desc: 'Karakterimiz Luna — aynı model, dev boy, Meta güçleri' },
  mita:   { tr: 'Mita', en: 'Mita', ic: '🖤', H: 40, vrm: 'girlC', fem: true, ti: 0xede7f6, dark: 0x150f1f, neon: 0xd04dff, neon2: 0xff4d8d, eye: 0xd04dff, spd: 1.15, hp: 1600, desc: 'Karakterimiz Mita — aynı model, dev boy, Meta güçleri' },
  boy:    { tr: 'Anime Erkek', en: 'Anime Boy', ic: '🧢', H: 42, vrm: 'boy', ti: 0xe3f2fd, dark: 0x102030, neon: 0x4cc9ff, neon2: 0xffd54f, eye: 0x4cc9ff, spd: 1.15, hp: 1700, desc: 'Anime erkek karakteri — aynı model, dev boy, Meta güçleri' },
  custom: { tr: 'Kendi modelim', en: 'My own model', ic: '🧩', H: 40, vrm: 'custom', ti: 0xeceff1, dark: 0x1b2130, neon: 0x69f0ae, neon2: 0xffffff, eye: 0x69f0ae, spd: 1.15, hp: 1600, desc: 'Yüklediğin model — dev boy, Meta güçleri' },
  kale:   { tr: 'Demir Kale', en: 'Iron Bastion', ic: '🛡️', H: 36, bulk: 1.38, ti: 0x8d939b, dark: 0x262626, neon: 0xff8a00, neon2: 0xffd000, eye: 0xffb000, spd: .8, hp: 2400, desc: 'Ağır zırh, yavaş ama çok sağlam' },
  simsek: { tr: 'Şimşek', en: 'Bolt', ic: '⚡', H: 32, bulk: .86, ti: 0xeef3f9, dark: 0x16345e, neon: 0x4cc9ff, neon2: 0xffffff, eye: 0x9ff3ff, spd: 1.45, hp: 1100, desc: 'İnce ve çok hızlı' },
  kurt:   { tr: 'Kızıl Kurt', en: 'Red Wolf', ic: '🐺', H: 38, bulk: 1.06, ti: 0xa3262a, dark: 0x181818, neon: 0xff2a2a, neon2: 0xffb000, eye: 0xffe600, spd: 1.15, hp: 1700, desc: 'Saldırgan, güçlü yumruklar' },
  dusman: { tr: 'Gölge (düşman)', en: 'Shade (enemy)', ic: '👾', H: 40, bulk: 1.14, ti: 0x3b4048, dark: 0x0b0b0e, neon: 0x9d00ff, neon2: 0xff0044, eye: 0xff0044, spd: 1, hp: 1800, enemy: true, desc: 'Düşman bot: senin mekalarınla dövüşür' },
};
/* 🚐 dönüşgen minibüsün robot hâli (robot.js): Meta'nın bütün güçleri, sarı, orta boy, kokpitsiz · listelerde görünmez */
Object.defineProperty(TYPES, 'sari', { value: { tr: 'Dönüşgen robot', en: 'Shifter robot', ic: '🤖', H: 15, bulk: 1.2, sari: true, ti: 0xffc400, dark: 0x22252b, neon: 0x9fefff, neon2: 0xffffff, eye: 0x58d8ff, spd: 1.7, hp: 1600, desc: '' } });
const rob = M => M && M.t.sari && window.__rob || null;
const tn = t => (G.LANG === 'en' || (window.LANG === 'en') ? t.en : t.tr);

/* ---------- ortam yansıması (titanyum parlasın diye küçük bir gökyüzü küpü) ---------- */
let ENV = null;
function envMap() {
  if (ENV !== null) return ENV || null;
  try {
    const sz = 64, mk = (st) => { const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, sz); st.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, sz, sz); return c; };
    const side = mk([[0, '#9cc8ff'], [.46, '#f6f9ff'], [.54, '#8d8a83'], [1, '#3a3936']]);
    const cube = new T.CubeTexture([side, side, mk([[0, '#ffffff'], [1, '#dfefff']]), mk([[0, '#2f2e2b'], [1, '#2f2e2b']]), side, side]); cube.needsUpdate = true; cube.colorSpace = T.SRGBColorSpace;
    const pm = new T.PMREMGenerator(G.renderer); ENV = pm.fromCubemap(cube).texture; pm.dispose();
  } catch (e) { ENV = false; }
  return ENV || null;
}
function mkMats(t) {
  const env = envMap(), std = (c, me, r, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: me, roughness: r, envMap: env, envMapIntensity: 1.15 }, o));
  const neon = c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.4, roughness: .35, metalness: .1 });
  const add = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
  if (t.sari) { const D2 = c => std(c, .55, .42); return { ti: std(t.ti, .38, .3), ti2: D2(0x343840), mus: D2(0x1d2026), dk: std(t.dark, .6, .48), jt: std(0x14171d, .6, .55), ne: neon(t.neon), ne2: neon(t.neon2), eye: neon(t.eye), low: D2(0x343840), boot: std(t.ti, .38, .3), glass: std(0x04070d, .95, .06, { emissive: t.neon, emissiveIntensity: .06 }), fl: add(0xfff4e0, .95), fl2: add(t.neon, .6), beam: add(t.neon, .55), beamC: add(0xffffff, .95), ring: add(t.neon, .8) }; }
  return { ti: std(new T.Color(t.ti).multiplyScalar(.95), env ? .82 : .5, .22), ti2: std(new T.Color(t.ti).multiplyScalar(.62), env ? .8 : .45, .3), mus: std(new T.Color(t.ti).multiplyScalar(.3).lerp(new T.Color(t.dark), .35), env ? .7 : .4, .42), dk: std(t.dark, env ? .7 : .4, .48), jt: std(0x14171d, .6, .55),
    ne: neon(t.neon), ne2: neon(t.neon2), eye: neon(t.eye), low: std(t.lower || new T.Color(t.ti).multiplyScalar(.62), env ? .75 : .4, .34), boot: std(t.boot || t.ti, env ? .8 : .45, .25), glass: std(0x04070d, .95, .06, { emissive: t.neon, emissiveIntensity: .06 }),
    fl: add(0xfff4e0, .95), fl2: add(t.neon, .6), beam: add(t.neon, .55), beamC: add(0xffffff, .95), ring: add(t.neon, .8) };
}

/* ---------- geometri (önbellekli) ---------- */
const GEO = {}, geo = (k, f) => GEO[k] || (GEO[k] = f());
const gBox = () => geo('b', () => new T.BoxGeometry(1, 1, 1)), gSph = () => geo('s', () => new T.SphereGeometry(.5, 20, 14));
const cyl = (rt, rb, h = 1, n = 14) => geo(`c${rt}_${rb}_${h}_${n}`, () => new T.CylinderGeometry(rt, rb, h, n));
const cap = (r, l) => geo(`p${r}_${l}`, () => new T.CapsuleGeometry(r, Math.max(.01, l - 2 * r), 6, 14));
const tor = (R, r) => geo(`t${R}_${r}`, () => new T.TorusGeometry(R, r, 8, 28));
const gCone = () => geo('cone', () => new T.ConeGeometry(.5, 1, 14, 1, true));
function mesh(g, m, par, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, sh = false) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); if (sh) o.castShadow = true; par.add(o); return o; }
const joint = (par, x = 0, y = 0, z = 0) => { const o = new T.Object3D(); o.position.set(x, y, z); par.add(o); return o; };

/* ---------- 🦾 gövde (model boyu ≈ 10 birim; sahnede H/10 ile büyütülür) ---------- */
function lathe(key, pts, seg = 32, ps = 0, pl = TAU) {   // kas hattı profili (yarıçap, y) → pürüzsüz dönel gövde
  return geo('L' + key + '_' + seg + '_' + ps.toFixed(2) + '_' + pl.toFixed(2), () => {
    const c = new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r, y))), P = c.getPoints(Math.max(16, pts.length * 5)).map(v => new T.Vector2(Math.max(.002, v.x), v.y));
    const g = new T.LatheGeometry(P, seg, ps, pl); g.computeVertexNormals(); return g; });
}
const PROF = {   // y artan sırada (alttan üste); eklem y=0'da, uzuv aşağı uzanır
  ua: [[.002, -1.9], [.15, -1.8], [.17, -1.6], [.215, -1.3], [.265, -.85], [.262, -.5], [.235, -.2], [.21, .02], [.12, .14], [.002, .2]],
  fa: [[.002, -1.64], [.11, -1.56], [.12, -1.4], [.145, -1.1], [.19, -.7], [.225, -.36], [.21, -.1], [.17, .03], [.002, .12]],
  th: [[.002, -2.6], [.2, -2.5], [.225, -2.3], [.29, -1.9], [.36, -1.3], [.4, -.7], [.395, -.3], [.35, .02], [.22, .15], [.002, .22]],
  sh: [[.002, -2.5], [.11, -2.4], [.12, -2.15], [.15, -1.8], [.22, -1.2], [.27, -.66], [.255, -.32], [.215, -.05], [.002, .12]],
  pel: [[.002, -.56], [.2, -.53], [.38, -.43], [.47, -.25], [.5, -.06], [.47, .12], [.41, .26], [.39, .34]],
  wa: [[.43, -.04], [.39, .2], [.355, .45], [.36, .7], [.405, .9], [.43, 1.04]],
  ch: [[.43, -.02], [.47, .3], [.52, .7], [.555, 1.05], [.545, 1.3], [.47, 1.5], [.3, 1.66], [.13, 1.74], [.002, 1.76]],
  nk: [[.002, -.08], [.2, -.02], [.17, .18], [.165, .32], [.19, .44], [.002, .5]],
};
const sc = (pts, k) => pts.map(([r, y]) => [r * k, y]);
const slice = (pts, y0, y1, k = 1.035) => { const o = pts.filter(([, y]) => y >= y0 && y <= y1).map(([r, y]) => [r * k, y]); if (o.length < 2) { o.unshift([rAt(pts, y0) * k, y0]); o.push([rAt(pts, y1) * k, y1]); } return o; };
const rAt = (pts, y) => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) { const [r0, y0] = pts[i - 1], [r1, y1] = pts[i]; return r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1); } return pts[pts.length - 1][0]; };
const dome = () => geo('dome', () => new T.SphereGeometry(.5, 22, 10, 0, TAU, 0, 1.25));
const hex = () => geo('hex', () => new T.CylinderGeometry(.5, .5, 1, 6));
const gSphH = () => geo('sH', () => new T.SphereGeometry(.5, 30, 22));
function mus(par, mt, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, sh = false) { const o = mesh(gSphH(), mt, par, x, y, z, sx, sy, sz, sh); o.rotation.set(rx, ry, rz); return o; }
function band(par, mt, y, rad, th, sx = 1, sz = 1, x = 0, z = 0) { const q = Math.max(.01, Math.round(th / (2 * rad) * 1000) / 1000), o = mesh(tor(.5, q), mt, par, x, y, z, 2 * rad * sx, 2 * rad * sz, 2 * rad); o.rotation.x = PI / 2; return o; }
function plate(par, mt, prof, k, y0, y1, ph0, phL, sx, sz, grow = 1.07, sh = true, trim = null) { const o = mesh(lathe(`pl${prof.length}_${k.toFixed(3)}_${y0}_${y1}_${grow}`, slice(sc(prof, k), y0, y1, grow), 24, ph0, phL), mt, par, 0, 0, 0, sx, 1, sz, sh);
  if (trim && phL < 6) for (const ph of [ph0 + .025, ph0 + phL - .025]) mesh(lathe(`tr${prof.length}_${k.toFixed(3)}_${y0}_${y1}_${grow}`, slice(sc(prof, k), y0 + .04, y1 - .04, grow + .025), 2, ph - .022, .044), trim, par, 0, 0, 0, sx, 1, sz);
  return o; }
function nline(par, mt, prof, k, y0, y1, ph, sx, sz, grow = 1.11, w = .075) { return mesh(lathe(`nl${prof.length}_${k.toFixed(3)}_${y0}_${y1}_${grow}`, slice(sc(prof, k), y0, y1, grow), 5, ph - w / 2, w), mt, par, 0, 0, 0, sx, 1, sz); }

/* ---------- 🔩 ayrıntı katmanı (Meta): birleştirilmiş küçük parçalar + hareketli hidrolik pistonlar ---------- */
const TEX = {};
function texOf(k, f) { if (TEX[k]) return TEX[k]; const c = document.createElement('canvas'); f(c); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return TEX[k] = t; }
const hazardTex = () => texOf('hz', c => { c.width = 128; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#ffc400'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#111'; for (let x = -32; x < 160; x += 24) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 12, 32); g.lineTo(x + 44, 0); g.lineTo(x + 32, 0); g.fill(); } });
const decalTex = (txt, col) => texOf('dc' + txt + col, c => { c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#20252e'; g.fillRect(0, 0, 256, 128); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116); g.fillStyle = col; g.font = '900 54px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(txt, 128, 70); g.fillStyle = '#cfd8dc'; for (let i = 0; i < 26; i++) g.fillRect(24 + i * 8, 88, i % 3 ? 3 : 5, 22); });
const screenTex = col => { const t = texOf('scr' + col, c => { c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#02060c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 256; x += 4) g.lineTo(x, 64 + Math.sin(x / 13) * 22 + Math.sin(x / 5) * 6); g.stroke(); g.fillStyle = col; for (let i = 0; i < 10; i++) g.fillRect(8 + i * 25, 112 - (i * 37 % 40), 14, (i * 37 % 40) + 8); g.globalAlpha = .25; for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 256, 1); }); t.wrapS = T.RepeatWrapping; return t; };
const panelTex = () => texOf('panel2', c => {   // düzgün panel dikişleri: eşit ızgara, ince çift çizgi, köşe perçinleri (rastgele parça yok)
  c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512); const n = 4, w = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * w, y = j * w; g.strokeStyle = 'rgba(52,58,70,.8)'; g.lineWidth = 2.5; g.strokeRect(x + 1.25, y + 1.25, w - 2.5, w - 2.5); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.strokeRect(x + 4.5, y + 4.5, w - 9, w - 9);
    g.fillStyle = 'rgba(70,76,88,.85)'; for (const [px, py] of [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + w - 11], [x + w - 11, y + w - 11]]) { g.beginPath(); g.arc(px, py, 2.4, 0, 6.3); g.fill(); } }
});
const weaveTex = () => texOf('weave2', c => { c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#a9aeb6'; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 8) { const o = ((x + y) / 8) % 2, gr = g.createLinearGradient(x, y, o ? x + 8 : x, o ? y : y + 8); gr.addColorStop(0, '#8d929b'); gr.addColorStop(.5, '#c9cdd3'); gr.addColorStop(1, '#8d929b'); g.fillStyle = gr; g.fillRect(x + .5, y + .5, 7, 7); } });   // ince, düzenli karbon örgü
function detBag() {
  const map = new Map(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new V3(), S3 = new V3();
  const put = (par, mt, g, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { E.set(rx, ry, rz); Q.setFromEuler(E); M4.compose(P3.set(x, y, z), Q, S3.set(sx, sy, sz));
    const gg = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(gg.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') gg.deleteAttribute(k); gg.applyMatrix4(M4);
    const key = par.uuid + '|' + mt.uuid; let e = map.get(key); if (!e) map.set(key, e = { par, mt, L: [] }); e.L.push(gg); };
  const done = () => { const out = []; for (const e of map.values()) { let g = null; try { g = G.mergeGeometries(e.L, false); } catch (er) {} if (!g) continue; const o = new T.Mesh(g, e.mt); o.castShadow = true; o.userData.own = true; e.par.add(o); out.push(o); for (const x of e.L) x.dispose(); } map.clear(); return out; };
  return { put, done };
}
const gSlv = () => geo('slv', () => new T.CylinderGeometry(1, 1, 1, 12).translate(0, .5, 0));
function piston(root, mS, mR, aPar, a, bPar, b, r) {   // a: gövde tarafı (kovan), b: uzuv tarafı (mil) — her karede iki uç arasına uzanır
  const A = joint(aPar, a[0], a[1], a[2]), B = joint(bPar, b[0], b[1], b[2]);
  const sl = mesh(gSlv(), mS, root, 0, 0, 0, r, 1, r, true), rd = mesh(gSlv(), mR, root, 0, 0, 0, r * .55, 1, r * .55, true), cA = mesh(gSph(), mR, root, 0, 0, 0, r * 2.2, r * 2.2, r * 2.2), cB = mesh(gSph(), mR, root, 0, 0, 0, r * 2, r * 2, r * 2);
  return { A, B, sl, rd, cA, cB, r, root };
}
const PV = [new V3(), new V3(), new V3()];
function pistTick(M) {
  const B = M.B; if (!B || !B.pist) return; const R0 = M.J.root;
  for (const p of B.pist) { const a = R0.worldToLocal(p.A.getWorldPosition(PV[0])), b = R0.worldToLocal(p.B.getWorldPosition(PV[1])), d = PV[2].subVectors(b, a), L = d.length(); if (L < 1e-4) continue; d.divideScalar(L);
    p.sl.position.copy(a); p.sl.quaternion.setFromUnitVectors(UP, d); p.sl.scale.y = L * .62; p.rd.position.copy(b); p.rd.quaternion.setFromUnitVectors(UP, d.negate()); p.rd.scale.y = L * .62; p.cA.position.copy(a); p.cB.position.copy(b); }
  const t = G.elapsed; for (const x of B.anim || []) { if (x.k === 'spin') x.o.rotation[x.ax || 'z'] = t * x.sp; else if (x.k === 'pulse') x.o.material.emissiveIntensity = x.b + Math.sin(t * x.sp) * x.a; else if (x.k === 'scroll') x.o.material.map.offset.x = (t * x.sp) % 1; else if (x.k === 'glow') x.o.material.opacity = x.b + Math.sin(t * x.sp) * x.a; else if (x.k === 'scan') x.o.position.x = Math.sin(t * x.sp) * x.a; }
}
function build(type) {
  const t = TYPES[type], fem = !!t.fem, b = t.bulk || 1, m = mkMats(t), sb = Math.sqrt(b);
  const HIP = fem ? 5.58 : 5.38, root = new T.Group(), tilt = joint(root, 0, HIP, 0), hips = joint(tilt);
  const J = { root, tilt, hips, arm: [], leg: [], HIP }, SW = [], VIS = {}, mu = m.mus, A = m.ti, A2 = m.ti2, N = m.ne, N2 = m.ne2, LA = t.mia ? m.low : A, LA2 = t.mia ? m.low : A2, BT = t.boot ? m.boot : A;
  /* ---- kalça ---- */
  const pw = fem ? 1.6 : 1.48 * b, pz = pw * .62;
  mesh(lathe('pel', PROF.pel), mu, hips, 0, 0, 0, pw, 1, pz, true);
  for (const s of [-1, 1]) { plate(hips, LA, PROF.pel, 1, -.3, .3, s > 0 ? .55 : -1.65, 1.1, pw, pz, 1.06); const ts = mesh(dome(), LA2, hips, s * pw * .45, -.32, .02, .5, .55, .7); ts.rotation.set(PI, 0, s * -.35); }   // yan plakalar + kalça zırhı (tasset)
  plate(hips, LA, PROF.pel, 1, -.12, .3, -.4, .8, pw, pz, 1.07);   // ön kemer
  plate(hips, LA2, PROF.pel, 1, -.25, .28, PI - .9, 1.8, pw, pz, 1.06);
  nline(hips, N, PROF.pel, 1, .12, .3, 0, pw, pz, 1.1); for (const s of [-1, 1]) nline(hips, N2, PROF.pel, 1, -.2, .28, s * 1.15, pw, pz, 1.09);
  band(hips, N, .24, .41, .02, pw, pz * 1.02);
  for (const s of [-1, 1]) mus(hips, mu, s * pw * .2, -.18, -pz * .38, pw * .32, .55, pz * .55);   // kalça kası
  /* ---- bel: karın kası plakaları, yan kaslar ---- */
  const waist = joint(hips, 0, .3, 0); J.waist = waist;
  const ww = fem ? 1.22 : 1.42 * b, wz = ww * .74;
  mesh(lathe('wa', PROF.wa), mu, waist, 0, 0, 0, ww, 1, wz);
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { const y = .2 + r * .27, zf = rAt(PROF.wa, y) * wz; const ab = mesh(gBox(), A, waist, s * ww * .085, y, zf - .02, ww * .14, .22, .12, true); ab.rotation.y = s * -.12; }   // karın plakaları (3 sıra)
  nline(waist, N, PROF.wa, 1, .05, .95, 0, ww, wz, 1.13, .05);
  for (const s of [-1, 1]) { mus(waist, mu, s * ww * .33, .5, .02, ww * .26, .85, wz * .55, 0, 0, s * .12); const ob = plate(waist, A2, PROF.wa, 1, .15, .85, s > 0 ? .95 : -1.75, .8, ww, wz, 1.08); void ob; nline(waist, N2, PROF.wa, 1, .15, .85, s * 1.35, ww, wz, 1.12, .05); }   // yan karın kasları + plakası
  /* ---- göğüs kafesi + zırh ---- */
  const chest = joint(waist, 0, 1.0, 0); J.chest = chest;
  const cw = fem ? 1.74 : 2.24 * b, cd = fem ? 1.0 : 1.18 * b, csx = cw / 1.11, csz = cd / 1.11, zF = y => rAt(PROF.ch, y) * csz;
  const chm = mesh(lathe('ch', PROF.ch), mu, chest, 0, 0, 0, csx, 1, csz, true); SW.push([chm, .07]);
  if (fem) { for (const s of [-1, 1]) { const p = mesh(gSph(), A, chest, s * cw * .2, 1.15, zF(1.15) - .1, cw * .3, .5, .22, true); p.rotation.set(-.15, s * .3, s * -.1); SW.push([p, .05]); } }   // düz, atletik üst göğüs plakaları
  else { for (const s of [-1, 1]) { const p = mesh(gSph(), A, chest, s * cw * .22, 1.1, zF(1.1) - .12, cw * .36, .62, .3, true); p.rotation.set(-.12, s * .28, s * -.08); SW.push([p, .07]); } }   // göğüs kası zırhı
  const st = mesh(gBox(), A2, chest, 0, .95, zF(.95) - .02, .3, .75, .14, true); st.rotation.x = -.08;   // göğüs ortası plakası
  const core = mesh(hex(), N, chest, 0, 1.05, zF(1.05) + .07, .26, .05, .26); core.rotation.x = PI / 2; VIS.core = core;   // altıgen neon amblem
  const coreR = mesh(geo('hexR', () => new T.TorusGeometry(.5, .07, 6, 6)), A2, chest, 0, 1.05, zF(1.05) + .06, .36, .36, .36); coreR.rotation.z = PI / 6;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const sr = mesh(gBox(), A2, chest, s * cw * .43, .45 + i * .2, zF(.5) * .35, .12, .14, .32); sr.rotation.set(0, s * .9, s * -.35); }   // yan kaburga kasları (serratus) plakaları
    mus(chest, mu, s * cw * .32, .85, -cd * .34, cw * .3, 1.15, .32, 0, 0, s * .22);   // sırt (lat) kası
    const tr = mus(chest, mu, s * .32, 1.52, -.12, .58, .3, .5, 0, 0, s * -.4); void tr;   // trapez
    const sp = mesh(gSph(), A, chest, s * cw * .2, 1.12, -zF(1.12) + .1, cw * .3, .62, .16, true); sp.rotation.set(.15, s * -.3, 0);   // kürek kemiği zırhı
    const nl = mesh(gBox(), N, chest, s * cw * .22, .82, zF(.82) + .04, .025, .6, .02); nl.rotation.set(-.1, s * .3, s * .55);   // göğüste V neon hattı
  }
  for (let i = 0; i < 4; i++) mesh(gBox(), A2, chest, 0, .3 + i * .28, -zF(.3 + i * .28) + .02, .2, .2, .1);   // omurga plakaları
  nline(chest, N, PROF.ch, 1, .2, 1.45, PI, csx, csz, 1.09, .05);
  plate(chest, A2, PROF.ch, 1, 1.38, 1.72, -1.6, 3.2, csx, csz, 1.05, false);   // köprücük yakası
  band(chest, N, 1.4, .49, .02, csx * 1.05, csz * 1.05);
  const vents = []; for (const s of [-1, 1]) { const v = joint(chest, s * cw * .17, 1.0, -zF(1.0) - .05); const vb = mesh(cap(.14, .7), A2, v, 0, 0, 0); vb.rotation.x = .2; const vn = mesh(cyl(.5, .5, 1, 12), N2, v, 0, -.38, 0, .19, .04, .19); vents.push({ v, s, vn }); }
  J.vents = vents;
  /* ---- boyun + kafa ---- */
  const neck = joint(chest, 0, 1.68, 0); J.neck = neck;
  mesh(lathe('nk', PROF.nk), mu, neck, 0, 0, 0, 1.05, 1, 1);
  for (let i = 0; i < 3; i++) band(neck, i === 1 ? N : A2, .06 + i * .12, .19 - i * .005, i === 1 ? .018 : .035);
  for (const s of [-1, 1]) { const sm = mesh(cap(.05, .5), A2, neck, s * .09, .18, .07); sm.rotation.z = s * .35; sm.rotation.x = -.25; }
  const head = joint(neck, 0, .34, 0); J.head = head; const hg = joint(head); J.headG = hg;
  if (fem) {
    mesh(gSph(), A, hg, 0, .46, -.04, .72, .9, .84, true);
    mesh(dome(), A2, hg, 0, .52, -.06, .76, .62, .86);
    mesh(gBox(), N, hg, 0, .92, -.08, .035, .05, .58).rotation.x = -.12;
    for (const s of [-1, 1]) { const e = mesh(cyl(.5, .5, 1, 16), A2, hg, s * .35, .44, -.04, .2, .08, .2); e.rotation.z = PI / 2; mesh(tor(.5, .05), N2, hg, s * .39, .44, -.04, .2, .2, .2).rotation.y = PI / 2; mesh(gSph(), A, hg, s * .25, .3, .2, .2, .26, .2); }
    mesh(gBox(), A2, hg, 0, .58, -.4, .3, .28, .12);
    const cl = mesh(tor(.5, .1), A, hg, 0, .6, -.45, .22, .22, .22); cl.rotation.x = .5;
  } else {
    mesh(gSph(), A, hg, 0, .44, -.03, .76 * Math.min(1.15, b), .84, .86, true);
    mesh(dome(), A2, hg, 0, .5, -.05, .8 * Math.min(1.15, b), .6, .9);
    if (type === 'simsek') { const f = mesh(gBox(), N, hg, 0, .95, -.12, .04, .26, .5); f.rotation.x = -.3; }
    if (type === 'kurt') for (const s of [-1, 1]) { const e = mesh(cyl(0, .5, 1, 4), A, hg, s * .25, .95, -.05, .16, .4, .16); e.rotation.z = s * -.25; }
    if (type === 'kale') { mesh(gBox(), A2, hg, 0, .2, .3, .74, .24, .22); }
    if (type === 'dusman') for (const s of [-1, 1]) { const e = mesh(cyl(0, .5, 1, 6), N2, hg, s * .3, .9, -.1, .08, .5, .08); e.rotation.z = s * -.6; }
    for (const s of [-1, 1]) mesh(cyl(.5, .5, 1, 14), N, hg, s * .4, .44, 0, .15, .06, .15).rotation.z = PI / 2;
  }
  const vis = joint(hg, 0, .82, .24); J.visor = vis;
  mesh(gSph(), A, vis, 0, -.4, .08, fem ? .54 : .62, fem ? .64 : .6, .44);
  if (t.mia) {   // 🌸 Mia: saç kapağı (kahve), iki ayrı kehribar göz, kaş çizgisi
    const hm = new T.MeshStandardMaterial({ color: t.hair[0], roughness: .55, metalness: .15, envMap: envMap(), envMapIntensity: .5 }); m.hairCap = hm;
    mesh(dome(), hm, hg, 0, .5, -.07, .8, .74, .92, true); const bk = mesh(gSph(), hm, hg, 0, .44, -.16, .76, .86, .78); bk.scale.set(.77, .9, .8);
    for (const s of [-1, 1]) { mesh(gSph(), m.glass, vis, s * .11, -.31, .27, .13, .09, .07); VIS.eyes = mesh(gSph(), m.eye, vis, s * .11, -.31, .3, .085, .07, .03); mesh(gSph(), m.jt, vis, s * .11, -.31, .315, .035, .045, .01); const br = mesh(gBox(), m.ne2, vis, s * .12, -.23, .3, .12, .014, .01); br.rotation.z = s * -.12; }
  } else {
    mesh(gSph(), m.glass, vis, 0, -.3, .2, fem ? .5 : .58, .17, .26);
    VIS.eyes = mesh(gBox(), m.eye, vis, 0, -.3, .33, fem ? .38 : .48, .035, .02);
  }
  mesh(gSph(), A2, vis, 0, -.66, .14, fem ? .26 : .34, .2, .26);
  for (const s of [-1, 1]) mesh(gBox(), N, vis, s * .2, -.5, .26, .02, .14, .01).rotation.z = s * .4;   // yanak neonu
  const cock = joint(hg, 0, .42, .05); mesh(gSph(), m.dk, cock, 0, 0, 0, .5, .5, .5); mesh(gBox(), N, cock, 0, -.12, .12, .3, .02, .1); J.cockpit = cock;
  J.eye = joint(hg, 0, .48, .2);
  J.hairBase = joint(hg, 0, .62, -.44);
  /* ---- kollar: omuz (3 başlı), pazı, arka kol, ön kol kasları, eldiven zırhı, bilek manşeti ---- */
  const sw = fem ? .95 : 1.2 * b, ak = fem ? .9 : 1.06 * sb;
  for (const s of [0, 1]) {
    const sg = s ? -1 : 1, tS = s ? -1 : 1, out = sg > 0 ? PI / 2 : -PI / 2;
    const sh = joint(chest, sg * sw, 1.42, 0), add = (o, k) => SW.push([o, k]);
    add(mus(sh, mu, sg * .02, -.02, .15 * ak, .38 * ak, .55 * ak, .3 * ak, -.2), .34); add(mus(sh, mu, sg * .14 * ak, 0, 0, .32 * ak, .58 * ak, .44 * ak), .34); add(mus(sh, mu, sg * .02, -.02, -.15 * ak, .38 * ak, .55 * ak, .3 * ak, .2), .34);   // ön / yan / arka omuz
    const p1 = mesh(dome(), A, sh, sg * .08 * ak, .12, 0, .66 * ak, .5 * ak, .7 * ak, true); p1.rotation.z = sg * -.35; add(p1, .34);   // omuzluk 1
    const p2 = mesh(dome(), A2, sh, sg * .2 * ak, -.12, 0, .58 * ak, .38 * ak, .64 * ak, true); p2.rotation.z = sg * -.85; add(p2, .34);   // omuzluk 2
    const p3 = mesh(dome(), A, sh, sg * .27 * ak, -.32, 0, .5 * ak, .3 * ak, .56 * ak); p3.rotation.z = sg * -1.15; add(p3, .34);
    const rr = mesh(tor(.5, .03), N, sh, sg * .08 * ak, .0, 0, .66 * ak, .7 * ak, .66 * ak); rr.rotation.set(PI / 2, 0, sg * -.35); add(rr, .34);
    add(mesh(lathe('ua' + ak, sc(PROF.ua, ak * .82)), mu, sh, 0, 0, 0, 1, 1, 1.04), .5);
    add(mus(sh, mu, 0, -.9, .09 * ak, .34 * ak, .95, .3 * ak, -.05), .6);   // pazı
    add(mus(sh, mu, sg * -.03, -.72, -.1 * ak, .33 * ak, 1.1, .3 * ak, .05), .55);   // arka kol uzun başı
    add(mus(sh, mu, sg * .11 * ak, -.55, -.06 * ak, .22 * ak, .72, .25 * ak), .55);   // arka kol yan başı
    add(mus(sh, mu, sg * .13 * ak, -1.25, .02, .2 * ak, .6, .22 * ak), .5);   // brakiyalis
    add(plate(sh, A, PROF.ua, ak * .82, -1.42, -.42, -.75, 1.5, 1, 1.04, 1.3, true, N), .6);   // pazı zırhı
    add(plate(sh, A2, PROF.ua, ak * .82, -1.3, -.3, sg > 0 ? 1.0 : -2.6, 1.6, 1, 1.04, 1.3), .55);   // dış / arka kol plakası
    add(nline(sh, N, PROF.ua, ak * .82, -1.5, -.25, out, 1, 1.04, 1.37), .58); add(band(sh, N, -1.45, rAt(PROF.ua, -1.45) * ak * 1.07, .025), .55);
    const el = joint(sh, 0, -1.75, 0);
    mesh(gSph(), m.jt, el, 0, 0, 0, .3 * ak, .3 * ak, .3 * ak);
    const ec = mesh(dome(), A, el, 0, .02, -.08 * ak, .34 * ak, .3 * ak, .3 * ak); ec.rotation.x = -PI / 2; add(ec, .4);   // dirsek kapağı
    for (const z of [-1, 1]) { const d = mesh(cyl(.5, .5, 1, 14), N2, el, z * .2 * ak, 0, 0, .12, .03, .12); d.rotation.z = PI / 2; }   // dirsek menteşe neonu
    add(mesh(lathe('fa' + ak, sc(PROF.fa, ak * .82)), mu, el, 0, 0, 0, 1.06, 1, .92), .45);
    add(mus(el, mu, sg * .09 * ak, -.32, .06 * ak, .27 * ak, .72, .26 * ak, 0, 0, sg * .1), .5);   // brakioradyalis
    add(mus(el, mu, sg * -.07 * ak, -.4, 0, .26 * ak, .78, .28 * ak), .5);   // fleksörler
    add(mus(el, mu, sg * .05 * ak, -.48, -.07 * ak, .24 * ak, .76, .24 * ak), .5);   // ekstansörler
    add(plate(el, A, PROF.fa, ak * .82, -1.38, -.5, -2.6, 5.2, 1.06, .92, 1.3, true, N), .5);   // eldiven (ön kol zırhı)
    add(nline(el, N, PROF.fa, ak * .82, -1.32, -.55, 0, 1.06, .92, 1.37), .5); add(nline(el, N2, PROF.fa, ak * .82, -1.32, -.55, out, 1.06, .92, 1.37), .5);
    add(band(el, N, -.55, rAt(PROF.fa, -.55) * ak * 1.07, .025, 1.06, .92), .5);
    // bilek manşeti
    add(band(el, A, -1.43, .155 * ak, .055, 1.06, .95), .4); add(band(el, N, -1.5, .15 * ak, .025, 1.06, .95), .4); add(band(el, A2, -1.36, .16 * ak, .03, 1.06, .95), .4);
    const wr = joint(el, 0, -1.56, 0), hb = joint(wr); hb.rotation.y = s ? PI / 2 : -PI / 2;
    mesh(gSph(), m.jt, wr, 0, 0, 0, .2 * ak, .2 * ak, .2 * ak); band(wr, N2, 0, .1 * ak, .02);
    const palm = mesh(gBox(), A2, hb, 0, -.25, 0, .4, .44, .14, true); add(palm, .22);
    mesh(gBox(), A, hb, 0, -.23, -.085, .38, .34, .05, true);   // el sırtı plakası
    for (let f = 0; f < 4; f++) mesh(gBox(), A, hb, tS * (.15 - f * .1), -.45, -.07, .09, .07, .06);   // boğum plakaları
    mesh(gSph(), A2, hb, tS * .13, -.2, .05, .18, .3, .14);
    mesh(gBox(), N, hb, 0, -.3, -.112, .26, .025, .01); mesh(gBox(), N, hb, 0, -.12, -.112, .02, .2, .01);
    const noz = mesh(cyl(.5, .5, 1, 16), N2, hb, 0, -.27, .074, .15, .02, .15); noz.rotation.x = PI / 2;
    const F = [], lens = [.4, .44, .41, .33];
    let tip = null;
    for (let f = 0; f < 4; f++) {
      const x = tS * (.15 - f * .1), L = lens[f], R = [.42, .33, .25];
      const segs = [joint(hb, x, -.47, 0)];
      for (let k = 0; k < 3; k++) {
        const l = L * R[k], r = .046 - k * .005; mesh(cap(r, l + r), A2, segs[k], 0, -l / 2, 0); mesh(gBox(), A, segs[k], 0, -l / 2, -.025, r * 1.9, l * .8, .03);
        if (k === 0) mesh(gSph(), m.jt, segs[k], 0, 0, 0, .1, .1, .1); if (k === 2) mesh(gSph(), N, segs[k], 0, -l, -.01, .045, .045, .045);
        if (k < 2) segs.push(joint(segs[k], 0, -l, 0)); else if (f === 0) tip = joint(segs[k], 0, -l, 0);
      }
      F.push(segs);
    }
    const th = [joint(hb, tS * .21, -.12, .05)]; [.17, .14, .11].forEach((l, k) => { mesh(cap(.05, l + .05), A2, th[k], 0, -l / 2, 0); mesh(gBox(), A, th[k], 0, -l / 2, -.028, .09, l * .8, .03); if (k < 2) th.push(joint(th[k], 0, -l, 0)); });
    const flame = mesh(gCone(), m.fl2, hb, 0, -.27, .55, .16, .9, .16); flame.rotation.x = PI / 2; flame.visible = false;
    const flc = mesh(gCone(), m.fl, hb, 0, -.27, .4, .08, .55, .08); flc.rotation.x = PI / 2; flc.visible = false;
    J.arm[s] = { sh, el, wr, hb, f: F, th, tip, palm: joint(hb, 0, -.25, .14), fist: joint(hb, 0, -.42, 0), flame, flc };
  }
  /* ---- bacaklar: dört başlı kas, arka uyluk, iç uyluk, diz kapağı, baldır (iki başlı), kaval zırhı, bilek halkası ---- */
  const hw = fem ? .44 : .48 * b, lk = fem ? .93 : 1.05 * sb;
  for (const s of [0, 1]) {
    const sg = s ? -1 : 1, out = sg > 0 ? PI / 2 : -PI / 2, hip = joint(hips, sg * hw, -.22, 0);
    mesh(gSph(), m.jt, hip, 0, 0, 0, .5 * lk, .5 * lk, .5 * lk);
    mesh(lathe('th' + lk, sc(PROF.th, lk * .82)), mu, hip, 0, 0, 0, .96, 1, 1.08, true);
    mus(hip, mu, 0, -1.05, .17 * lk, .34 * lk, 1.6, .3 * lk);   // düz uyluk kası
    mus(hip, mu, sg * .2 * lk, -1.1, .04, .32 * lk, 1.7, .42 * lk, 0, 0, sg * .04);   // dış geniş kas
    mus(hip, mu, sg * -.16 * lk, -1.85, .11 * lk, .3 * lk, .7, .32 * lk);   // iç geniş kas (diz üstü damla)
    mus(hip, mu, sg * -.2 * lk, -.6, 0, .3 * lk, 1.05, .4 * lk);   // iç uyluk
    mus(hip, mu, 0, -1.1, -.17 * lk, .4 * lk, 1.6, .32 * lk);   // arka uyluk
    plate(hip, LA, PROF.th, lk * .82, -2.05, -.45, -.95, 1.9, .96, 1.08, 1.3, true, N);   // ön uyluk zırhı
    plate(hip, LA2, PROF.th, lk * .82, -1.9, -.3, sg > 0 ? 1.05 : -2.45, 1.4, .96, 1.08, 1.3);   // dış uyluk plakası
    nline(hip, N, PROF.th, lk * .82, -2.15, -.2, out, .96, 1.08, 1.37); nline(hip, N2, PROF.th, lk * .82, -2.0, -.5, -sg * .55, .96, 1.08, 1.37, .05);
    band(hip, N, -.32, rAt(PROF.th, -.32) * lk * 1.07, .025, .96, 1.08);
    const kn = joint(hip, 0, -2.45, 0);
    const kc = mesh(dome(), A, kn, 0, .03, .16 * lk, .36 * lk, .42, .3 * lk, true); kc.rotation.x = PI / 2;   // diz kapağı
    mesh(gSph(), m.jt, kn, 0, 0, 0, .34 * lk, .34 * lk, .34 * lk);
    for (const z of [-1, 1]) { const d = mesh(cyl(.5, .5, 1, 16), N, kn, z * .25 * lk, 0, 0, .16, .03, .16); d.rotation.z = PI / 2; }   // diz menteşe neonu
    mesh(lathe('sh' + lk, sc(PROF.sh, lk * .82)), mu, kn, 0, 0, 0, 1, 1, 1.05);
    mus(kn, mu, sg * -.08 * lk, -.66, -.12 * lk, .3 * lk, .95, .34 * lk);   // baldır iç başı
    mus(kn, mu, sg * .08 * lk, -.56, -.1 * lk, .26 * lk, .8, .3 * lk);   // baldır dış başı
    mus(kn, mu, 0, -1.25, -.08 * lk, .32 * lk, .9, .26 * lk);   // soleus
    mus(kn, mu, sg * .06 * lk, -.85, .1 * lk, .2 * lk, 1.2, .2 * lk);   // ön kaval kası
    plate(kn, t.boot ? BT : A, PROF.sh, lk * .82, t.boot ? -2.25 : -2.1, t.boot ? -1.0 : -.18, -.85, 1.7, 1, 1.05, 1.3, true, N); if (t.boot) plate(kn, A, PROF.sh, lk * .82, -.95, -.18, -.85, 1.7, 1, 1.05, 1.3, true, N);   // kaval zırhı
    plate(kn, A2, PROF.sh, lk * .82, -1.05, -.3, PI - .75, 1.5, 1, 1.05, 1.3);   // baldır plakası
    nline(kn, N, PROF.sh, lk * .82, -2.0, -.25, 0, 1, 1.05, 1.37, .05); nline(kn, N2, PROF.sh, lk * .82, -1.9, -.3, out, 1, 1.05, 1.37);
    band(kn, N, -2.2, rAt(PROF.sh, -2.2) * lk * 1.07, .025);
    if (fem) { mesh(cyl(.5, .5, 1, 10), N2, kn, 0, -1.05, -.24 * lk, .1, .04, .1); }
    const an = joint(kn, 0, -2.38, 0); let sole;
    mesh(gSph(), A2, an, 0, 0, 0, .26 * lk, .24, .3 * lk); band(an, N, .02, .14 * lk, .02);
    if (fem) {
      const fb = joint(an); fb.rotation.x = .42;
      mesh(gSph(), BT, fb, 0, -.19, .28, .3, .17, .74, true); mesh(gBox(), N, fb, 0, -.1, .3, .04, .02, .5);
      mesh(gSph(), t.boot ? BT : A2, fb, 0, -.2, .6, .26, .14, .22);
      mesh(cyl(.05, .03, .34, 8), t.boot ? BT : A2, an, 0, -.36, -.12); mesh(cyl(.5, .5, 1, 8), N2, an, 0, -.2, -.12, .1, .04, .1);
      sole = joint(an, 0, -.52, .12);
    } else {
      mesh(gSph(), A, an, 0, -.18, .16, .44 * b, .32, .95 * sb, true); mesh(gSph(), A2, an, 0, -.15, .52, .36 * b, .22, .34);
      mesh(gBox(), N, an, 0, -.04, .3, .26 * b, .02, .05);
      sole = joint(an, 0, -.33, .1);
    }
    const flame = mesh(gCone(), m.fl2, sole, 0, -.55, 0, .3, 1.1, .3); flame.rotation.x = PI; flame.visible = false;
    const flc = mesh(gCone(), m.fl, sole, 0, -.35, 0, .15, .7, .15); flc.rotation.x = PI; flc.visible = false;
    J.leg[s] = { hip, kn, an, sole, flame, flc };
  }

  /* ---- 🔩 META AYRINTI KATMANI: hidrolik pistonlar, perçinler, panel çizgileri, havalandırma ızgaraları, kablolar, LED'ler, ekran,
     reaktör çekirdeği, sırt itici paketi, anten, eklem dişlileri, parmak eklem halkaları ---- */
  let DP = null, DA = null, KT = null;
  if (type === 'meta' || t.sari) { const res = (() => {
    const D = detBag(), env = envMap(), dk = m.jt, sil = new T.MeshStandardMaterial({ color: 0xb8c4cf, metalness: .92, roughness: .22, envMap: env, envMapIntensity: 1.3 }), blk = new T.MeshStandardMaterial({ color: 0x0c0f14, metalness: .5, roughness: .6 });
    const hz = new T.MeshStandardMaterial({ map: hazardTex(), metalness: .3, roughness: .5 }), dec = new T.MeshStandardMaterial({ map: decalTex(t.sari ? 'SFT' : 'META', '#' + new T.Color(t.neon).getHexString()), metalness: .4, roughness: .4 });
    const scr = new T.MeshBasicMaterial({ map: screenTex('#' + new T.Color(t.neon).getHexString()), toneMapped: false }), led = new T.MeshStandardMaterial({ color: t.neon, emissive: t.neon, emissiveIntensity: 2.6 }), led2 = new T.MeshStandardMaterial({ color: t.neon2, emissive: t.neon2, emissiveIntensity: 2.4 });
    const glw = new T.MeshBasicMaterial({ color: t.neon, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false });
    const P = [], AN = [{ k: 'pulse', o: { material: led }, b: 2.4, a: .9, sp: 3.1 }, { k: 'pulse', o: { material: led2 }, b: 2.2, a: .8, sp: 2.3 }];
    const B1 = gBox(), S1 = gSph(), C1 = cyl(.5, .5, 1, 12), T1 = tor(.5, .09), hx = hex();
    const ring = (par, mt, y, rad, th = .03) => D.put(par, mt, tor(.5, Math.max(.01, Math.round(th / (2 * rad) * 1000) / 1000)), 0, y, 0, 2 * rad, 2 * rad, 2 * rad, PI / 2);
    const grille = (par, x, y, z, n, w, h, d, ry = 0, rz = 0, gap = .085) => { D.put(par, led2, B1, x, y, z - Math.sign(z || 1) * .005, w * .9, n * gap, d * .25, 0, ry, rz); for (let i = 0; i < n; i++) D.put(par, blk, B1, x, y - (n - 1) * gap / 2 + i * gap, z, w, h, d, 0, ry, rz); };
    const bolts = (par, pts, r = .028) => { for (const p of pts) D.put(par, sil, S1, p[0], p[1], p[2], r * 2, r * 2, r * 1.2); };
    /* — KOLLAR — */
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], sh = Ar.sh, el = Ar.el, hb = Ar.hb, rU = y => rAt(PROF.ua, y) * ak * .82, rF = y => rAt(PROF.fa, y) * ak * .82;
      // omuz: üst yüzgeç, perçin yayı, yan ızgara, omuz feneri, tehlike şeridi
      D.put(sh, A2, B1, sg * .1 * ak, .4, -.04, .035, .32, .5, 0, 0, sg * -.38); D.put(sh, N, B1, sg * .155 * ak, .52, -.04, .012, .1, .46, 0, 0, sg * -.38);
      bolts(sh, Array.from({ length: 9 }, (_, i) => { const a = -1.15 + i * .29; return [sg * (.1 + Math.cos(a) * .2) * ak, .2 + Math.cos(a) * .04, Math.sin(a) * .3 * ak]; }));
      grille(sh, sg * .44 * ak, -.18, 0, 5, .03, .035, .26, 0, sg * -.25);
      D.put(sh, led, S1, sg * .34 * ak, .02, .27 * ak, .07, .07, .05); D.put(sh, sil, T1, sg * .34 * ak, .02, .265 * ak, .1, .1, .1);
      D.put(sh, hz, B1, sg * .2 * ak, -.06, .31 * ak, .2, .07, .012, 0, sg * .45, 0);
      // pazı: seri numarası levhası, panel çizgileri, sırt kablosu
      D.put(sh, dec, B1, sg * (rU(-.8) + .012), -.8, 0, .012, .26, .16); bolts(sh, [[sg * (rU(-.65) + .01), -.65, .07], [sg * (rU(-.65) + .01), -.65, -.07], [sg * (rU(-.95) + .01), -.95, .07], [sg * (rU(-.95) + .01), -.95, -.07]], .018);
      for (const y of [-.45, -1.15]) ring(sh, dk, y, rU(y) * 1.12, .018);
      for (const [dx, mt] of [[-.045, blk], [0, led], [.045, blk]]) D.put(sh, mt, C1, dx, -.9, -rU(-.9) * 1.05 - .02, mt === led ? .022 : .035, 1.2, mt === led ? .022 : .035);
      // eklem dişlisi (dirseğin iki yanında)
      for (const z of [-1, 1]) { D.put(el, sil, C1, z * .27 * ak, 0, 0, .34 * ak, .05, .34 * ak, 0, 0, PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; D.put(el, dk, B1, z * .27 * ak, Math.cos(a) * .19 * ak, Math.sin(a) * .19 * ak, .05, .05, .045, a, 0, 0); } D.put(el, led2, C1, z * .3 * ak, 0, 0, .1, .02, .1, 0, 0, PI / 2); }
      // ön kol: havalandırma ızgarası, LED dizisi, bilgi ekranı, kanat, bilek döner halkası cıvataları
      grille(el, sg * (rF(-.8) + .01), -.8, 0, 6, .02, .03, .2, 0, 0, .075);
      for (let i = 0; i < 7; i++) { const y = -.5 - i * .12; D.put(el, led, S1, 0, y, rF(y) * .95 + .015, .045, .045, .03); }
      const scrM = mesh(B1, scr, el, sg * -.06 * ak, -1.02, rF(-1.02) * .95 + .02, .15, .26, .01); scrM.rotation.y = sg * -.12; AN.push({ k: 'scroll', o: scrM, sp: .35 });
      D.put(el, A2, B1, sg * (rF(-.85) * .7), -.85, -rF(-.85) * .9, .04, .72, .13, 0, 0, sg * .08); D.put(el, N, B1, sg * (rF(-.85) * .7 + .03), -.85, -rF(-.85) * .9 - .06, .012, .66, .02, 0, 0, sg * .08);
      bolts(el, Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return [Math.cos(a) * .165 * ak, -1.43, Math.sin(a) * .155 * ak]; }), .016);
      // el: altıgen amblem, avuç yayıcı halkası, parmak eklem halkaları, boğum cıvataları, başparmak koruması
      D.put(hb, led, hx, 0, -.25, -.118, .14, .02, .14, PI / 2); D.put(hb, led2, T1, 0, -.27, .085, .26, .26, .26);
      for (const segs of Ar.f) segs.forEach((j, k) => { D.put(j, k ? dk : sil, tor(.5, .12), 0, 0, 0, .12 - k * .012, .12 - k * .012, .12 - k * .012, PI / 2); });
      for (let f = 0; f < 4; f++) D.put(hb, sil, S1, (s ? -1 : 1) * (.15 - f * .1), -.45, -.105, .035, .035, .02);
      D.put(Ar.th[0], A, B1, 0, -.06, -.05, .11, .16, .04);
      // hidrolik pistonlar: ön (pazı) ve arka (arka kol), kovan omuzda, mil ön kolda
      P.push(piston(root, A2, sil, sh, [sg * .03, -.42, rU(-.42) * 1.08], el, [sg * .03, -.42, rF(-.42) * 1.02], .042));
      P.push(piston(root, A2, sil, sh, [sg * .06, -.55, -rU(-.55) * 1.05], el, [sg * .04, -.2, -rF(-.2) * 1.05], .036));
    }
    /* — GÖVDE — */
    const rc = mesh(geo('rcr', () => new T.TorusGeometry(.5, .06, 6, 24)), led2, chest, 0, 1.05, zF(1.05) + .1, .48, .48, .48); AN.push({ k: 'spin', o: rc, sp: 1.6 });   // dönen reaktör halkası
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; D.put(chest, A2, B1, Math.cos(a) * .3, 1.05 + Math.sin(a) * .3, zF(1.05) + .06, .09, .03, .04, 0, 0, a); }
    for (const sgn of [-1, 1]) { grille(chest, sgn * cw * .34, 1.22, zF(1.22) - .02, 5, .14, .025, .05, sgn * .55, 0, .06); D.put(chest, hz, B1, sgn * cw * .23, .62, zF(.62) + .01, .18, .05, .012, -.1, sgn * .32, 0); }
    bolts(chest, Array.from({ length: 12 }, (_, i) => { const a = -1.4 + i * (2.8 / 11); return [Math.sin(a) * cw * .42, 1.42, Math.cos(a) * cd * .5]; }), .025);
    for (const y of [.55, .85]) D.put(chest, dk, B1, 0, y, zF(y) + .005, .5, .012, .01);
    // sırt itici paketi + nozullar + anten + omurga kabloları
    const bz = -zF(.95) - .14, bzz = () => bz; D.put(chest, A2, B1, 0, .95, bz, cw * .42, .78, .3); D.put(chest, A, B1, 0, 1.28, bz - .02, cw * .44, .14, .34); grille(chest, 0, .95, bz - .155, 6, cw * .3, .03, .02, 0, 0, .08);
    for (const sgn of [-1, 1]) { D.put(chest, dk, cyl(.5, .38, 1, 14), sgn * .2, .5, bz - .05, .2, .3, .2); const gl = mesh(geo('ndisc', () => new T.CircleGeometry(.5, 18)), glw, chest, sgn * .2, .345, bz - .05, .16, .16, .16); gl.rotation.x = PI / 2; AN.push({ k: 'glow', o: gl, b: .55, a: .3, sp: 7 + sgn });
      D.put(chest, sil, cyl(.5, .5, 1, 6), sgn * .26, 1.62, bz - .02, .025, .5, .025, -.25, 0, sgn * .18); D.put(chest, led2, S1, sgn * .3, 1.86, bz - .08, .06, .06, .06);
      for (let k = 0; k < 2; k++) D.put(chest, k ? led : blk, C1, sgn * (.06 + k * .05), .3, -zF(.3) - .04, .035, .7, .035); }
    // bel: yan pistonlar (kalçadan göğse), kemer çantaları
    for (const sgn of [-1, 1]) { P.push(piston(root, A2, sil, hips, [sgn * pw * .4, .12, -.12], chest, [sgn * cw * .36, .4, -.08], .045));
      for (const z of [.38, -.3]) { D.put(hips, A2, B1, sgn * pw * .36, .02, z, .2, .16, .1, 0, sgn * (z > 0 ? -.45 : .45), 0); D.put(hips, sil, S1, sgn * pw * .36, .06, z + Math.sign(z) * .055, .035, .035, .02); } }
    /* — BACAKLAR — */
    for (const s of [0, 1]) { const sg = s ? -1 : 1, L = J.leg[s], rT = y => rAt(PROF.th, y) * lk * .82, rS = y => rAt(PROF.sh, y) * lk * .82;
      D.put(L.hip, hz, B1, sg * (rT(-1.0) * .96 + .015), -1.0, 0, .012, .1, .3); D.put(L.hip, dec, B1, sg * (rT(-1.5) * .96 + .015), -1.5, 0, .012, .2, .14);
      for (const y of [-.75, -1.75]) ring(L.hip, dk, y, rT(y) * 1.12, .02);
      bolts(L.hip, [-.9, -1.25, -1.6].flatMap(y => [[sg * rT(y) * .97, y, .1], [sg * rT(y) * .97, y, -.1]]), .02);
      for (const z of [-1, 1]) { D.put(L.kn, sil, C1, z * .27 * lk, 0, 0, .3 * lk, .05, .3 * lk, 0, 0, PI / 2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; D.put(L.kn, dk, B1, z * .27 * lk, Math.cos(a) * .17 * lk, Math.sin(a) * .17 * lk, .05, .045, .04, a, 0, 0); } }
      for (let i = 0; i < 3; i++) D.put(L.kn, A2, B1, 0, -.55 - i * .32, rS(-.55 - i * .32) * 1.08 + .02, .17 - i * .02, .22, .05, -.08);
      grille(L.kn, sg * (rS(-1.2) * 1.02), -1.2, 0, 5, .02, .03, .16, 0, 0, .07);
      for (let i = 0; i < 5; i++) D.put(L.kn, led, S1, sg * rS(-.5 - i * .25) * .7, -.5 - i * .25, -rS(-.5 - i * .25) * .75, .04, .04, .03);
      P.push(piston(root, A2, sil, L.hip, [sg * .05, -1.75, rT(-1.75) * 1.05], L.kn, [sg * .05, -.5, rS(-.5) * 1.12], .05));
      P.push(piston(root, A2, sil, L.kn, [sg * -.04, -1.5, -rS(-1.5) * 1.1], L.an, [0, .08, -.24], .035));
      D.put(L.an, dk, cyl(0, .5, 1, 8), 0, -.25, -.32, .1, .22, .1, -2.3); D.put(L.an, sil, B1, 0, -.12, .45, .2, .04, .3, -.35);
    }

    // 🧩 yüzey ayrıntısı: zırhta panel dikişleri + perçinler (map + kabartma), kaslarda karbon örgü
    try { const pt = panelTex().clone(); pt.needsUpdate = true; pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set(4, 2); for (const mt of [A, A2]) { mt.map = pt; mt.bumpMap = pt; mt.bumpScale = .8; mt.needsUpdate = true; }
      const wv = weaveTex().clone(); wv.needsUpdate = true; wv.wrapS = wv.wrapT = T.RepeatWrapping; wv.repeat.set(24, 16); mu.map = wv; mu.bumpMap = wv; mu.bumpScale = .5; mu.needsUpdate = true; } catch (e) {}
    /* — ek ayrıntılar (2. kat) — */
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], sh = Ar.sh, el = Ar.el, hb = Ar.hb, rF = y => rAt(PROF.fa, y) * ak * .82;
      P.push(piston(root, A2, sil, chest, [sg * cw * .3, 1.0, -.16], sh, [sg * .02, -.55, -.12 * ak], .04));   // koltuk altı: göğüsten pazıya omuz pistonu
      D.put(el, dk, cyl(.5, .38, 1, 12), sg * (rF(-1.25) * .9), -1.25, -.05, .12, .14, .12, 0, 0, sg * -1.35); const wg = mesh(geo('ndisc', () => new T.CircleGeometry(.5, 18)), glw, el, sg * (rF(-1.25) * .9 + .075), -1.25, -.05, .08, .08, .08); wg.rotation.y = sg * PI / 2; AN.push({ k: 'glow', o: wg, b: .5, a: .35, sp: 9 });   // bilek iticisi
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; D.put(el, sil, hx, Math.cos(a) * .14 * ak, -.52, Math.sin(a) * .13 * ak, .045, .02, .045); }   // dirsek altı altıgen cıvatalar
      D.put(hb, blk, B1, 0, -.25, .078, .3, .3, .02); for (let f = 0; f < 4; f++) D.put(hb, led, S1, (s ? -1 : 1) * (.15 - f * .1), -.42, -.1, .025, .025, .015);   // avuç tutma pedi + boğum LED'leri
      for (const segs of Ar.f) D.put(segs[2], A, B1, 0, -.06, .03, .06, .07, .02);   // parmak ucu pedleri
    }
    for (const sgn of [-1, 1]) { for (let i = 0; i < 7; i++) D.put(chest, A2, B1, sgn * cw * .45, .5 + i * .1, -.05, .1, .018, .34, 0, sgn * .25, sgn * -.3);   // yan soğutma kanatçıkları
      D.put(neck, sil, cyl(.5, .5, 1, 8), sgn * .14, .2, -.06, .035, .32, .035, .2, 0, sgn * .3);   // boyun hidrolikleri
      for (const L of [J.leg[sgn > 0 ? 0 : 1]]) { D.put(L.kn, dk, cyl(.5, .38, 1, 12), sgn * .04, -1.15, -rAt(PROF.sh, -1.15) * lk * .82 - .05, .16, .16, .16, PI / 2 + .3); const cg = mesh(geo('ndisc', () => new T.CircleGeometry(.5, 18)), glw, L.kn, sgn * .04, -1.2, -rAt(PROF.sh, -1.15) * lk * .82 - .14, .12, .12, .12); cg.rotation.x = -PI / 2 + .3; AN.push({ k: 'glow', o: cg, b: .45, a: .3, sp: 6 + sgn });   // baldır iticisi
        D.put(L.an, led2, tor(.5, .1), 0, -.33, -.12, .2, .2, .2, PI / 2); }   // topuk itici halkası
      D.put(hips, A2, B1, sgn * .22, -.05, -pz * .62, .16, .2, .06, .2); grille(hips, sgn * .22, -.05, -pz * .66, 4, .12, .02, .02, 0, 0, .05); }   // kalça arka iticileri
    D.put(chest, dec, B1, 0, 1.12, bzz() - .17, .34, .17, .012);   // sırt paketinde "META" yazısı
    const scan = mesh(B1, led, vis, 0, -.3, .335, .05, .03, .012); AN.push({ k: 'scan', o: scan, a: .2, sp: 1.6 });   // vizörde gezen tarama ışığı
    /* — KAFA — */
    for (const sgn of [-1, 1]) { D.put(hg, sil, cyl(.5, .3, 1, 8), sgn * .36, .82, -.2, .035, .62, .035, -.55, 0, sgn * .32); D.put(hg, led2, S1, sgn * .47, 1.06, -.38, .07, .07, .07);
      D.put(hg, A2, cyl(.5, .5, 1, 18), sgn * .4, .44, -.04, .26, .05, .26, 0, 0, PI / 2); for (let i = 0; i < 3; i++) D.put(hg, blk, B1, sgn * .43, .38 + i * .06, -.04, .02, .025, .16); }
    D.put(hg, A2, B1, 0, .98, -.2, .03, .1, .5, -.35); D.put(hg, N, B1, 0, 1.03, -.2, .012, .03, .46, -.35); D.put(vis, A2, B1, 0, -.78, .2, .2, .06, .1, .3);
    /* — 3. kat (örnek görseller): ışıklı omuz diskleri, yüksek yaka, kulak kanatları, kalça podları, uyluk yazıları + III izleri,
       diz koruması, şevronlu kaval, topuk mahmuzu, dirsek halkaları, hortumlar, turuncu vurgular, belde kınlı katana — */
    const org = new T.MeshStandardMaterial({ color: t.sari ? t.neon : 0xff7a2a, emissive: t.sari ? 0x3fb8ff : 0xff5a10, emissiveIntensity: 2.3, roughness: .4 }), orgP = new T.MeshStandardMaterial({ color: t.sari ? t.dark : 0xe0642c, metalness: .35, roughness: .42, envMap: env, envMapIntensity: .8 });
    const wht = new T.MeshStandardMaterial({ color: 0xe9eef4, emissive: 0x9aa6b4, emissiveIntensity: .35, roughness: .5 });
    const txt = (s, col) => new T.MeshStandardMaterial({ map: texOf('tx' + s + col, c => { c.width = 512; c.height = 96; const g = c.getContext('2d'); g.fillStyle = col; g.font = '900 66px system-ui,sans-serif'; g.textBaseline = 'middle'; g.fillText(s, 8, 50); }), transparent: true, alphaTest: .3, depthWrite: false, roughness: .5, metalness: .2, side: T.DoubleSide });
    const tx1 = txt(t.sari ? 'SFT-10' : 'META-01', t.sari ? '#22252b' : '#d9e2ec'), tx2 = txt('SFT ◆ MK', '#' + new T.Color(t.neon).getHexString()), PL = geo('pl1', () => new T.PlaneGeometry(1, 1));
    AN.push({ k: 'pulse', o: { material: org }, b: 2.1, a: .7, sp: 1.7 });
    const EU = new T.Euler(), QU = new T.Quaternion(), AXv = new V3(), Y0 = new V3(0, 1, 0), Z0 = new V3(0, 0, 1);
    const RO = (x, y, z, ord) => { EU.set(x, y, z, ord); QU.setFromEuler(EU); EU.setFromQuaternion(QU, 'XYZ'); return [EU.x, EU.y, EU.z]; };   // istenen sırada döndür → XYZ
    const toAx = (from, ax) => { QU.setFromUnitVectors(from, ax); EU.setFromQuaternion(QU, 'XYZ'); return [EU.x, EU.y, EU.z]; };
    // ışıklı yuvarlak pod: dış kasnak, siyah yuva, (turuncu) ışık, ince gümüş halka — eksen yönünde dışa bakar
    const pod = (par, x, y, z, ax, ay, az, r, lm = org) => { AXv.set(ax, ay, az).normalize(); const a = AXv.clone(), [rx, ry, rz] = toAx(Y0, a), [tx, ty, tz] = toAx(Z0, a), at = d => [x + a.x * d, y + a.y * d, z + a.z * d];
      D.put(par, A2, C1, ...at(0), r * 2, r * .55, r * 2, rx, ry, rz); D.put(par, blk, C1, ...at(r * .26), r * 1.55, r * .1, r * 1.55, rx, ry, rz);
      D.put(par, lm, C1, ...at(r * .3), r * .95, r * .1, r * .95, rx, ry, rz); D.put(par, sil, T1, ...at(r * .28), r * 1.75, r * 1.75, r * 1.75, tx, ty, tz); };
    const tube = (par, mt, pts, r, n = 20) => D.put(par, mt, geo('tb' + pts.flat().map(v => v.toFixed(2)).join(',') + r, () => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new V3(...p))), n, r, 6)), 0, 0, 0);
    const finG = geo('finB', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.17, .03); s.lineTo(.1, .5); s.lineTo(-.04, 1); s.lineTo(-.05, .45); s.lineTo(0, 0);
      const g = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelThickness: .01, bevelSize: .012, bevelSegments: 1 }); g.translate(0, 0, -.0175); return g; });
    /* omuzlar + kollar */
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], sh = Ar.sh, el = Ar.el, rU = y => rAt(PROF.ua, y) * ak * .82, rF = y => rAt(PROF.fa, y) * ak * .82;
      pod(sh, sg * .44 * ak, -.08, .02, sg, .42, .05, .17);   // omuzluk yan ışık diski (turuncu)
      D.put(sh, sil, tor(.5, .06), sg * .12 * ak, .08, 0, .74 * ak, .58 * ak, .8 * ak, PI / 2 - .12, 0, sg * -.35);   // omuzluk kenar halkası (katman)
      D.put(sh, A, dome(), sg * .1 * ak, .26, -.02, .42 * ak, .24 * ak, .5 * ak, 0, 0, sg * -.3);   // üst kat kabuk
      for (let i = 0; i < 4; i++) D.put(sh, blk, B1, sg * (.36 + i * .035) * ak, .28 - i * .1, .26 * ak, .02, .05, .1, 0, sg * .5, sg * -.9);   // omuz yarıkları
      D.put(sh, orgP, B1, sg * .2 * ak, .3, .22 * ak, .2, .035, .012, -.5, sg * .3, sg * -.35); D.put(sh, orgP, B1, sg * .2 * ak, .25, .25 * ak, .2, .02, .012, -.5, sg * .3, sg * -.35);   // turuncu şerit
      D.put(sh, N, tor(.5, .1), 0, -1.68, 0, rU(-1.6) * 2.3, rU(-1.6) * 2.3, rU(-1.6) * 2.3, PI / 2);   // dirsek üstü camgöbeği eklem halkası
      D.put(el, N, tor(.5, .1), 0, .1, 0, .34 * ak, .34 * ak, .34 * ak, PI / 2);   // açık dirsek eklemi halkası
      for (const z of [-1, 1]) D.put(el, blk, C1, z * .2 * ak, 0, 0, .1, .42 * ak, .1, 0, 0, PI / 2);   // dirsek mili
      // eldiven dış zırhı: kalkık blok + turuncu ışık + şevron
      const gx = sg * (rF(-.9) * 1.3 * 1.06 + .05); D.put(el, A, B1, gx, -.9, -.02, .1, .62, .26, 0, 0, sg * .06); D.put(el, A2, B1, gx + sg * .05, -.9, -.02, .03, .5, .18, 0, 0, sg * .06);
      pod(el, gx + sg * .065, -.68, -.02, sg, 0, 0, .055);
      for (let i = 0; i < 3; i++) for (const k of [-1, 1]) D.put(el, wht, B1, gx + sg * .069, -.95 - i * .07, -.02 + k * .03, .006, .018, .065, k * .55 * sg, 0, 0);
      tube(el, blk, [[sg * .04, -.12, -rF(-.12) * 1.3], [sg * .1, -.6, -rF(-.6) * 1.4], [sg * .06, -1.1, -rF(-1.1) * 1.45], [0, -1.36, -.15]], .026);   // ön kol hortumu
    }
    /* yüksek yaka + boğaz ışık çizgileri + göğüs katmanları */
    for (let i = 0; i < 10; i++) { const a = .55 + i / 9 * (TAU - 1.1), r = .33, [rx, ry, rz] = RO(-.32, a, 0, 'YXZ');
      D.put(chest, i % 2 ? A2 : A, B1, Math.sin(a) * r, 1.78, Math.cos(a) * r * .95, .2, .34, .045, rx, ry, rz);
      if (i % 3 === 1) { const [qx, qy, qz] = RO(-.32, a, 0, 'YXZ'); D.put(chest, N, B1, Math.sin(a) * (r + .03), 1.8, Math.cos(a) * (r + .03) * .95, .02, .26, .01, qx, qy, qz); } }
    for (const sgn of [-1, 1]) { const [rx, ry, rz] = RO(-.4, sgn * .75, sgn * -.25, 'YXZ'); D.put(chest, A, B1, sgn * .23, 1.72, .27, .1, .24, .04, rx, ry, rz); D.put(chest, N, B1, sgn * .245, 1.73, .29, .012, .2, .012, rx, ry, rz); }   // ön yaka kanatları (V açıklık)
    for (const x of [-.035, .035]) D.put(neck, N, B1, x, .2, .165, .012, .2, .01, -.12);   // boğazda ışık çizgileri
    D.put(neck, blk, B1, 0, .08, .17, .1, .06, .02);
    for (const sgn of [-1, 1]) {
      pod(chest, sgn * cw * .3, 1.27, zF(1.27) + .01, sgn * .35, .3, 1, .1);   // köprücük ışık podları
      for (let i = 0; i < 3; i++) D.put(chest, orgP, B1, sgn * (cw * .17 + i * .055), 1.5, zF(1.5) + .015, .03, .1, .012, -.45, sgn * .25, sgn * .55);   // turuncu /// izleri
      const [rx, ry, rz] = RO(-.18, sgn * .32, sgn * .1, 'YXZ'); D.put(chest, A2, B1, sgn * cw * .16, 1.2, zF(1.2) + .02, .34, .24, .05, rx, ry, rz);   // üst göğüs kat plakası
      D.put(chest, N, B1, sgn * cw * .16, 1.07, zF(1.07) + .05, .3, .012, .012, rx, ry, rz);
      tube(chest, blk, [[sgn * cw * .27, 1.56, -zF(1.56) * .7], [sgn * cw * .33, 1.35, bz + .02], [sgn * cw * .25, 1.0, bz - .18], [sgn * cw * .17, .62, bz - .14]], .032);   // sırt hortumları
      tube(chest, dk, [[sgn * cw * .22, 1.6, -zF(1.6) * .6], [sgn * cw * .28, 1.38, bz - .02], [sgn * cw * .2, 1.05, bz - .2], [sgn * cw * .12, .6, bz - .15]], .02);
    }
    for (const sgn of [-1, 1]) { plate(chest, A, PROF.ch, 1, .74, 1.34, sgn > 0 ? .34 : -1.3, .96, csx, csz, 1.06, true, N);   // katmanlı göğüs zırhı (ortası açık: çekirdek görünür)
      plate(chest, A2, PROF.ch, 1, .5, .76, sgn > 0 ? .4 : -1.2, .8, csx, csz, 1.045); }   // alt kaburga plakası
    D.put(waist, A2, B1, 0, .62, zF(.1) * .92, .1, .5, .05);   // karın orta sırtı
    pod(waist, 0, .3, rAt(PROF.wa, .3) * wz + .04, 0, 0, 1, .07);
    /* kafa: kulak kanatları + turuncu uç ışıkları, şakak plakası */
    for (const sgn of [-1, 1]) { const [rx, ry, rz] = RO(-.5, sgn * (PI / 2 - .18), sgn * -.18, 'YXZ'); D.put(hg, A2, finG, sgn * .4, .5, -.08, 1, .62, 1, rx, ry, rz);
      D.put(hg, N, finG, sgn * .415, .5, -.08, .5, .5, .4, rx, ry, rz); D.put(hg, org, S1, sgn * .42, .78, -.3, .045, .045, .045);
      D.put(hg, A2, B1, sgn * .33, .62, .12, .05, .16, .22, -.2, sgn * .2, 0); D.put(hg, N, B1, sgn * .36, .62, .12, .01, .12, .18, -.2, sgn * .2, 0); }
    /* kalça podları + kınlı katana (sol bel) */
    for (const sgn of [-1, 1]) { pod(hips, sgn * pw * .5, -.1, .06, sgn, -.1, .2, .19); D.put(hips, A2, B1, sgn * pw * .46, -.1, -.1, .08, .42, .3, 0, 0, sgn * -.12); }
    /* bacaklar */
    for (const s of [0, 1]) { const sg = s ? -1 : 1, L = J.leg[s], rA = y => rAt(PROF.th, y) * lk * .82 * 1.3, rS = y => rAt(PROF.sh, y) * lk * .82 * 1.3;
      const onT = (ph, y, o = .015) => [Math.sin(ph) * (rA(y) * .96 + o), y, Math.cos(ph) * (rA(y) * 1.08 + o)];
      // uyluk: dikey "META-01" yazısı, III izleri, dış uzun plaka, küçük etiket
      { const ph = sg * .55, p = onT(ph, -1.35, .02), [rx, ry, rz] = RO(-.1, ph, PI / 2, 'YXZ'); D.put(L.hip, tx1, PL, ...p, .95, .15, 1, rx, ry, rz); }
      for (let i = 0; i < 3; i++) { const ph = sg * (.05 + i * .085), p = onT(ph, -.62, .02); D.put(L.hip, wht, B1, ...p, .035, .14, .012, -.12, ph, 0); }
      { const ph = sg * 1.45, p = onT(ph, -1.1, .04); D.put(L.hip, A, B1, ...p, .06, 1.15, .34, 0, ph, 0); const q = onT(ph, -1.1, .08); D.put(L.hip, orgP, B1, ...q, .015, .7, .03, 0, ph, 0);
        bolts(L.hip, [-.6, -1.6].map(y => onT(ph, y, .08)), .022); }
      { const ph = sg * .95, p = onT(ph, -.5, .03), [rx, ry, rz] = RO(-.15, ph, sg * -.35, 'YXZ'); D.put(L.hip, tx2, PL, ...p, .4, .075, 1, rx, ry, rz); }
      tube(L.hip, blk, [[sg * .18, -.3, -rA(-.3) * 1.02], [sg * .28, -1.0, -rA(-1.0) * 1.05], [sg * .2, -1.8, -rA(-1.8) * 1.08], [sg * .06, -2.25, -.2]], .03);   // uyluk arka hortumu
      // diz: koruma plakası, turuncu kapak ışıkları, açık siyah eklem milleri
      { const [rx, ry, rz] = RO(-.25, 0, 0, 'YXZ'); D.put(L.kn, A2, B1, 0, .22, .27 * lk + .05, .34, .3, .09, rx, ry, rz); D.put(L.kn, A, B1, 0, .25, .27 * lk + .1, .24, .2, .05, rx, ry, rz); D.put(L.kn, org, B1, 0, .12, .27 * lk + .11, .14, .02, .02, rx, ry, rz); }
      for (const z of [-1, 1]) { D.put(L.kn, org, C1, z * (.27 * lk + .035), 0, 0, .1, .02, .1, 0, 0, PI / 2); D.put(L.kn, blk, C1, z * .16, -.3, -.15, .06, .55, .06, .15); }
      // kaval: bölüm yarıkları + şevronlar
      for (const y of [-1.35, -1.62, -1.9]) D.put(L.kn, blk, B1, 0, y, rS(y) * 1.05 + .005, .2, .018, .02);
      for (let i = 0; i < 3; i++) { const y = -1.47 - i * .085; for (const k of [-1, 1]) D.put(L.kn, wht, B1, k * .035, y, rS(y) * 1.05 + .015, .085, .018, .012, 0, 0, k * .6); }
      pod(L.kn, sg * rS(-1.0) * .95, -1.0, -.02, sg, 0, -.15, .06);
      // çizme: bilek manşeti, yan turuncu halka, topuk mahmuzu, burun plakası
      ring(L.an, A2, .14, .19, .05); ring(L.an, N, .2, .17, .015);
      pod(L.an, sg * .16, -.02, 0, sg, 0, 0, .08);
      D.put(L.an, sil, cyl(0, .5, 1, 4), 0, -.5, -.3, .07, .34, .05, -2.35); D.put(L.an, org, S1, 0, -.36, -.16, .04, .04, .04);
      { const c = Math.cos(.42), s2 = Math.sin(.42), rot = (y, z) => [0, y * c - z * s2, y * s2 + z * c]; D.put(L.an, A, S1, ...rot(-.14, .7), .22, .1, .2, .42); D.put(L.an, N, B1, ...rot(-.08, .5), .015, .015, .3, .42); }
    }
    /* ⚔️ katana: kını sol belde; "Katana" gücüyle sağ ele geçer (yalnız mekalara / binalara keser) */
    const KD = detBag(), kat = new T.Group(), KL = 2.95, cv = y => -.07 * (y / KL) ** 2;
    const bladeG = geo('katBl', () => { const s = new T.Shape(), N2p = 14; for (let i = 0; i <= N2p; i++) { const y = i / N2p * (KL - .3); s[i ? 'lineTo' : 'moveTo'](.06 - y * .004 + cv(y), y); }
      s.lineTo(.035 + cv(KL - .12), KL - .12); s.lineTo(-.045 + cv(KL), KL); for (let i = N2p; i >= 0; i--) { const y = i / N2p * (KL - .22); s.lineTo(-.06 + cv(y), y); }
      const g = new T.ExtrudeGeometry(s, { depth: .018, bevelEnabled: true, bevelThickness: .008, bevelSize: .012, bevelSegments: 1 }); g.translate(0, .06, -.009); return g; });
    KD.put(kat, sil, bladeG, 0, 0, 0);
    KD.put(kat, N, geo('katHm', () => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 8 }, (_, i) => { const y = .12 + i / 7 * (KL - .45); return new V3(.045 - y * .004 + cv(y), y + .06, 0); })), 24, .009, 5)), 0, 0, 0);   // parlayan ağız çizgisi
    KD.put(kat, sil, B1, 0, .05, 0, .15, .1, .055); KD.put(kat, dk, C1, 0, 0, 0, .36, .045, .3); KD.put(kat, org, tor(.5, .06), 0, 0, 0, .33, .33, .28, PI / 2);   // habaki + tsuba
    KD.put(kat, blk, C1, 0, -.5, 0, .11, .92, .09);   // sap
    for (let i = 0; i < 9; i++) for (const z of [-1, 1]) KD.put(kat, i % 2 ? org : wht, B1, 0, -.1 - i * .1, z * .046, .045, .045, .012, 0, 0, PI / 4);   // sap sargısı (elmas)
    KD.put(kat, sil, C1, 0, -.98, 0, .13, .07, .11); KD.put(kat, org, S1, 0, -1.02, 0, .05, .03, .05);   // kashira
    KD.done();
    const saya = joint(hips, pw * .52, -.04, .38), sdir = new V3(.3, -.5, -.81).normalize(); saya.quaternion.setFromUnitVectors(Y0, sdir); saya.add(kat);
    D.put(saya, A2, geo('katSy', () => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 8 }, (_, i) => { const y = .02 + i / 7 * (KL + .08); return new V3(cv(y), y, 0); })), 28, .1, 10, false); g.scale(1, 1, .5); return g; }), 0, 0, 0);
    for (const y of [.05, .9, 1.9]) D.put(saya, y < .1 ? sil : dk, tor(.5, .1), cv(y), y, 0, .24, .24, .13, PI / 2);
    D.put(saya, org, S1, cv(KL + .1), KL + .1, 0, .2, .14, .1); D.put(saya, N, B1, .02, 1.5, .05, .012, 2.2, .01);
    D.put(hips, dk, B1, pw * .47, -.02, .2, .1, .16, .34, 0, -.25, 0);   // kın askısı
    const katH = joint(J.arm[1].hb, .02, -.43, .1); katH.rotation.z = PI / 2;
    KT = { kat, saya, hand: katH, on: false };
    D.done(); return { P, AN, KT }; })(); DP = res.P; DA = res.AN; KT = res.KT; }
  root.traverse(o => { if (o.isMesh) o.userData.mk = 1; });
  return { J, m, pist: DP, anim: DA, kat: KT, SW: SW.filter(e => e[0] && e[0].scale).map(([o, k]) => ({ o, k, sx: o.scale.x, sz: o.scale.z, sy: o.scale.y })), VIS, cw, cd, fem };
}

/* ---------- 🌸 MİA: oyundaki karakterimizin aynı modeli, dev boyda, Meta'nın tüm güçleriyle ----------
   Görünmez çöp adam iskeleti Meta'nın pozlarını alır; Mia modeli bu iskeleti birebir izler (parmaklar dahil).
   Biniş: avucuna yürü → avucu kalkar → kolundan omzuna çıkarsın, omzunda durup onu yönetirsin. */
const VRM_K = 1 / 5.58;   // Meta model birimi → çöp adam birimi
function buildVrm(type) {
  const t = TYPES[type], m = mkMats(t), root = new T.Group(), tilt = joint(root, 0, 1, 0), body = joint(tilt, 0, -1, 0);
  let bc = t.ti, hc = 0xf4f4f4; if (type === 'cop') try { bc = G.playerRig.bodyMat.color.getHex(); hc = G.playerRig.headMat.color.getHex(); } catch (e) {}
  const rig = t.stick ? G.createStickman(bc, hc) : G.createStickman(0xffffff); rig.stick.visible = !!t.stick; body.add(rig.stick);
  if (t.stick) { rig.stick.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    if (t.sigma) { const thick = (p, k, kz) => { for (const c of p.children) if (c.isMesh && c.geometry.type === 'CapsuleGeometry') c.scale.set(k, 1, kz || k); }; thick(rig.torso, 2.6, 1.8); for (const L of [rig.armL, rig.armR]) { thick(L.sh, 2.2); thick(L.el, 1.8); } for (const L of [rig.legL, rig.legR]) { thick(L.hip, 1.9); thick(L.kn, 1.6); } thick(rig.look, 2.2); rig.headMat.color.setHex(0x9e9e9e); } }
  const mk = () => { const o = new T.Object3D(); G.scene.add(o); return o; }, dummy = () => new T.Object3D();
  const J = { root, tilt, body, rig, hips: rig.hips, waist: rig.torso, chest: rig.torso, neck: rig.neck, head: rig.look, headG: dummy(), visor: dummy(), vents: [], hairBase: dummy(), camT: rig.neck,
    eye: mk(), cockpit: mk(), ride: mk(), arm: [], leg: [], marks: [], HIP: 5.58 };
  J.marks.push(J.eye, J.cockpit, J.ride);
  for (const s of [0, 1]) { const ra = s ? rig.armR : rig.armL, palm = mk(), fist = mk(), tip = mk(), wr = mk(), hb = mk();
    const flame = mesh(gCone(), m.fl2, root, 0, 0, 0, .05, .2, .05), flc = mesh(gCone(), m.fl, root, 0, 0, 0, .025, .12, .025); flame.visible = flc.visible = false;
    J.arm[s] = { sh: ra.sh, el: ra.el, wr, hb, palm, fist, tip, f: [], th: [], flame, flc, pn: new V3(0, -1, 0) }; J.marks.push(palm, fist, tip, wr, hb); }
  for (const s of [0, 1]) { const rl = s ? rig.legR : rig.legL, sole = mk(), an = mk();
    const flame = mesh(gCone(), m.fl2, root, 0, 0, 0, .07, .25, .07), flc = mesh(gCone(), m.fl, root, 0, 0, 0, .035, .15, .035); flame.visible = flc.visible = false;
    J.leg[s] = { hip: rl.hip, kn: rl.kn, an, sole, flame, flc }; J.marks.push(sole, an); }
  return { J, m, SW: [], VIS: {}, cw: .9, cd: .5, fem: !!t.fem, vrm: t.vrm, stick: !!t.stick };
}
function vrmAttach(M) {   // model hazırsa kopyasını tak (yüklenene kadar bekler)
  if (M.av) return true;
  if (M.B.stick) { M.av = { stick: true }; return true; }   // 🕴️ çöp adam meka: iskeletin kendisi görünür
  const r = G.vrmAvatarMake(M.B.vrm, M.J.rig); if (r === 'wait') return false;
  if (!r) { say(M.t.ic + ' ' + tn(M.t) + adT(' modeli yüklenemedi (3D modeller kapalı ya da model yüklenmemiş olabilir)'), 2.4); removeMech(M); return false; }
  M.J.body.add(r.o); M.av = r.av; M.vfing = r.fingers; M.vb = r.av.vb; return true;
}
const VW = [new V3(), new V3(), new V3(), new V3()];
function applyVrm(M) {
  const P = M.P, J = M.J, r = J.rig, k = VRM_K;
  J.tilt.rotation.set(P.tx, 0, P.tz);
  r.hips.position.set(P.hx * k, 1 + P.hy * k, P.hz * k); r.hips.rotation.set(P.hrx, P.hry, P.hrz);
  r.torso.rotation.set(P.sx + P.cx, P.sy + P.cy, P.sz + P.cz); r.neck.rotation.set(P.nx, P.ny, 0); r.look.rotation.set(P.ex, P.ey, P.ez);
  for (const s of [0, 1]) { const p = s ? 'r' : 'l', m = s ? -1 : 1, A = s ? r.armR : r.armL, L = s ? r.legR : r.legL;
    A.sh.rotation.set(-P[p + 'sf'], m * P[p + 'st'], m * P[p + 'sa']); A.el.rotation.x = -P[p + 'e'];
    L.hip.rotation.set(-P[p + 'lf'], m * P[p + 'lt'], m * P[p + 'la']); L.kn.rotation.x = P[p + 'lk']; }
  if (!M.av) return;
  if (M.av.stick) { stickMarks(M); return; }
  // parmaklar: Meta'nın parmak bükümleri Mia'nın parmaklarına
  const F = M.vfing, fg = M.av.fg; for (let i = 0; i < F.length; i++) { const f = F[i], left = /^left/.test(f.b.userData.vk), p = left ? 'l' : 'r', c = P[p + 'c' + (f.fi === 0 ? 4 : f.fi - 1)]; fg[i] = c * (f.fi === 0 ? .75 : 1.35); }
  J.root.updateMatrixWorld(true);
  try { G.vrmAvatarPose(M.av); } catch (e) {}
  J.root.updateMatrixWorld(true);
  // işaret noktaları (avuç, yumruk, parmak ucu, taban, göz, omuz koltuğu)
  const B = M.vb, wp = (b, o) => b ? b.getWorldPosition(o) : o.copy(M.pos), vs = M.vs;
  for (const s of [0, 1]) { const S = s ? 'right' : 'left', A = J.arm[s], h = wp(B[S + 'Hand'], VW[0]), mp = wp(B[S + 'MiddleProximal'] || B[S + 'Hand'], VW[1]), ip = wp(B[S + 'IndexDistal'] || B[S + 'Hand'], VW[2]);
    A.wr.position.copy(h); A.palm.position.lerpVectors(h, mp, .7); A.fist.position.lerpVectors(h, mp, 1.1); A.tip.position.copy(ip).addScaledVector(VW[3].subVectors(ip, h).normalize(), vs * .02);
    if (B[S + 'Hand']) { B[S + 'Hand'].updateWorldMatrix(true, false); A.hb.matrixWorld.copy(B[S + 'Hand'].matrixWorld); A.hb.matrixWorld.decompose(A.hb.position, A.hb.quaternion, VW[3]); A.hb.matrixAutoUpdate = false; }
    const L = J.leg[s], f = wp(B[S + 'Foot'], VW[0]), te = wp(B[S + 'Toes'] || B[S + 'Foot'], VW[1]); L.an.position.copy(f); L.sole.position.lerpVectors(f, te, .5); L.sole.position.y -= vs * .03;
    const fl = P.ff > .05, fh = P.fh > .05; L.flame.visible = L.flc.visible = fl; A.flame.visible = A.flc.visible = fh;
    if (fl) { const lp = J.root.worldToLocal(VW[2].copy(L.sole.position)), kk = P.ff * rnd(.8, 1.15); L.flame.position.copy(lp).y -= .13 * kk; L.flame.rotation.set(PI, 0, 0); L.flame.scale.set(.07, .25 * kk, .07); L.flc.position.copy(lp).y -= .08 * kk; L.flc.rotation.set(PI, 0, 0); L.flc.scale.set(.035, .15 * kk, .035); }
    if (fh) { const lp = J.root.worldToLocal(VW[2].copy(A.palm.position)), kk = P.fh * rnd(.8, 1.15); A.flame.position.copy(lp).y -= .1 * kk; A.flame.rotation.set(PI, 0, 0); A.flame.scale.set(.05, .2 * kk, .05); A.flc.position.copy(lp).y -= .06 * kk; A.flc.rotation.set(PI, 0, 0); A.flc.scale.set(.025, .12 * kk, .025); }
  }
  const hd = wp(B.head, VW[0]), fwd = VW[1].set(Math.sin(M.h), 0, Math.cos(M.h));
  if (B.head) { B.head.updateWorldMatrix(true, false); VW[2].set(0, 0, 1).transformDirection(B.head.matrixWorld); }
  J.eye.position.copy(hd).addScaledVector(UP, vs * .07).addScaledVector(B.head ? VW[2] : fwd, vs * .13);
  const us = wp(B.rightUpperArm || B.rightShoulder, VW[3]); J.ride.position.copy(us).addScaledVector(UP, vs * .075); J.ride.position.lerp(VW[0].copy(hd).setY(J.ride.position.y), .25);
  J.cockpit.position.copy(J.ride.position);
}

function stickMarks(M) {   // 🕴️ çöp adam meka: avuç, yumruk, parmak ucu, taban, göz ve omuz koltuğu iskeletten
  const J = M.J, r = J.rig, P = M.P, vs = M.vs; J.root.updateMatrixWorld(true);
  const lp = (o, y, v) => o.localToWorld(v.set(0, y, 0));
  for (const s of [0, 1]) { const A = J.arm[s], ra = s ? r.armR : r.armL, h = lp(ra.el, -.32, VW[0]); A.wr.position.copy(h); A.palm.position.copy(h); lp(ra.el, -.37, A.fist.position); lp(ra.el, -.42, A.tip.position);
    ra.el.updateWorldMatrix(true, false); ra.el.matrixWorld.decompose(VW[1], A.hb.quaternion, VW[2]); A.hb.position.copy(h); A.hb.matrixWorld.compose(A.hb.position, A.hb.quaternion, VW[2]); A.hb.matrixAutoUpdate = false;
    const rl = s ? r.legR : r.legL, L = J.leg[s]; lp(rl.kn, -.47, L.an.position); L.sole.position.copy(L.an.position); L.sole.position.y -= vs * .03;
    const fl = P.ff > .05, fh = P.fh > .05; L.flame.visible = L.flc.visible = fl; A.flame.visible = A.flc.visible = fh;
    if (fl) { const q = J.root.worldToLocal(VW[2].copy(L.sole.position)), kk = P.ff * rnd(.8, 1.15); L.flame.position.copy(q).y -= .13 * kk; L.flame.rotation.set(PI, 0, 0); L.flame.scale.set(.07, .25 * kk, .07); L.flc.position.copy(q).y -= .08 * kk; L.flc.rotation.set(PI, 0, 0); L.flc.scale.set(.035, .15 * kk, .035); }
    if (fh) { const q = J.root.worldToLocal(VW[2].copy(A.palm.position)), kk = P.fh * rnd(.8, 1.15); A.flame.position.copy(q).y -= .1 * kk; A.flame.rotation.set(PI, 0, 0); A.flame.scale.set(.05, .2 * kk, .05); A.flc.position.copy(q).y -= .06 * kk; A.flc.rotation.set(PI, 0, 0); A.flc.scale.set(.025, .12 * kk, .025); }
  }
  const hd = r.head.getWorldPosition(VW[0]); r.look.updateWorldMatrix(true, false); VW[2].set(0, 0, 1).transformDirection(r.look.matrixWorld);
  J.eye.position.copy(hd).addScaledVector(UP, vs * .03).addScaledVector(VW[2], vs * .13);
  const us = r.armR.sh.getWorldPosition(VW[3]); J.ride.position.copy(us).addScaledVector(UP, vs * .075); J.ride.position.lerp(VW[0].copy(hd).setY(J.ride.position.y), .25); J.cockpit.position.copy(J.ride.position);
}

/* ---------- poz anahtarları ---------- */
const PK = ['hy', 'hx', 'hz', 'hrx', 'hry', 'hrz', 'tx', 'tz', 'sx', 'sy', 'sz', 'cx', 'cy', 'cz', 'nx', 'ny', 'ex', 'ey', 'ez',
  'lsf', 'lsa', 'lst', 'le', 'lwf', 'lwa', 'lwt', 'lc0', 'lc1', 'lc2', 'lc3', 'lc4', 'rsf', 'rsa', 'rst', 're', 'rwf', 'rwa', 'rwt', 'rc0', 'rc1', 'rc2', 'rc3', 'rc4',
  'llf', 'lla', 'llt', 'llk', 'lln', 'rlf', 'rla', 'rlt', 'rlk', 'rln', 'sw', 'vent', 'visor', 'ff', 'fh'];
const REST = {}; for (const k of PK) REST[k] = 0;
Object.assign(REST, { lsa: .13, rsa: .13, le: .22, re: .22, lc0: .28, lc1: .32, lc2: .36, lc3: .4, lc4: .2, rc0: .28, rc1: .32, rc2: .36, rc3: .4, rc4: .2, llk: .06, rlk: .06, lla: .02, rla: .02, lwf: .05, rwf: .05 });
const FAST = new Set(['lsf', 'lsa', 'le', 'rsf', 'rsa', 're', 'cy', 'sy', 'llf', 'rlf', 'llk', 'rlk', 'hy']);

/* ---------- durum ---------- */
const MK = { debris: [], shots: [], tw1: 0, tw2: 1.5, tw3: -1.25, tw4: 0, list: [], pilot: null, cine: null, fp: false, camK: 1, vk: {}, bot: true, prevDist: null, look: new V3(), zoom: 1, beamHeld: false, proj: [], fx: [], prompt: '', pickType: 'meta', pickH: 44, ui: false, aim: null, aimT: 0, lastKey: '' };

function camFwd(out) { const y = G.yaw; return out.set(-Math.sin(y), 0, -Math.cos(y)); }
function spawn(type, H, opt = {}) {
  const t = TYPES[type]; if (!t) return null;
  if (!opt.remote && MK.list.filter(m => !m.remote).length >= 6) { const old = MK.list.find(M => M !== MK.pilot && M !== ROOM.M && !M.ghost && !M.remote && !M.t.sari); if (old) removeMech(old); }
  if (opt.offer && !opt.enemy && !opt.remote) for (const o of MK.list.slice()) leaveMech(o);   // 📣 çağırınca sadece o gelir: diğer mekaların uçup gider
  const B = t.kind ? vbuild(type) : t.vrm ? buildVrm(type) : build(type);
  const M = { vrm: !!t.vrm, vs: H / 1.88, kind: t.kind || 'hum', tp: new V3(), cd: {}, id: Math.random().toString(36).slice(2, 7), type, t, H, S: H / 10, B, J: B.J, m: B.m, P: Object.assign({}, REST), tg: Object.assign({}, REST), pos: new V3(), vel: new V3(), vy: 0, h: 0, sp: 0, ph: 0, phPrev: 0,
    st: 'arrive', stT: 0, hp: t.hp, hpMax: t.hp, enemy: !!t.enemy, fly: false, act: null, beam: false, beamT: 0, beamTick: 0, sup: 0, supCh: 60, supCd: 0, hold: null, aiT: 0, tgt: null, callT: 0, downT: 0, hitT: 0,
    look: { y: 0, p: 0, sy: 0, sp: 0, sT: 0 }, punchSide: 0, combo: 0, fleeT: 0, sayT: 4, idleT: 0, bot: !t.enemy, runK: 0, flyK: 0, land: new V3(), from: new V3(), dmgT: 0, offer: !!opt.offer && !t.kind };
  if (opt.enemy) { M.enemy = true; M.bot = false; M.offer = false; M.m.eye.color.setHex(0xff0033); M.m.eye.emissive.setHex(0xff0033); }
  if (B.J.legG) G.scene.add(B.J.legG);
  B.J.root.scale.setScalar(M.vrm ? M.vs : M.S); G.scene.add(B.J.root); if (M.vrm) { vrmAttach(M); if (!M.av) say(t.ic + ' ' + tn(t) + adT(' yükleniyor…'), 2); }
  const P = G.player.position, f = camFwd(TV[0]);
  const dd = M.enemy ? H * 2.6 : H * 1.0;
  M.land.set(P.x + f.x * dd, 0, P.z + f.z * dd); clampArea(M.land); M.land.y = gnd(M.land.x, M.land.z);
  M.h = Math.atan2(P.x - M.land.x, P.z - M.land.z);
  M.from.set(M.land.x - Math.sin(M.h) * H * 2.2 + rnd(-H, H), M.land.y + H * 7.5, M.land.z - Math.cos(M.h) * H * 2.2);
  M.pos.copy(M.from);
  beamBuild(M); if (M.kind === 'hum' && !M.vrm) hairInit(M);
  MK.list.push(M);
  if (opt.remote) { M.remote = opt.remote; M.st = 'ghost'; if (opt.at) M.pos.set(...opt.at); }
  else { if (!opt.noCine && !MK.cine && !MK.pilot) cineStart(M); else M.fast = true; snd('jet', { gain: .8 }); }
  if (MK.game && !opt.remote && !opt.enemy) { M.team = MK.game.team; teamTint(M); }
  try { if (!opt.remote) decoBuild(M); } catch (e) { console.warn('meka süs', e); }   // 🛠️ atölye tasarımı
  hudSync();
  return M;
}
function removeMech(M) {
  if (!M.remote) try { if (mpOn()) G.mpSend({ t: 'mcx', id: M.id }); } catch (e) {}
  if (MK.pilot === M) forceOut(M);
  if (M.hold) dropHold(M, false);
  try { if (M.B && M.B.kat && M.B.kat.tm) G.scene.remove(M.B.kat.tm); } catch (e) {}
  G.scene.remove(M.J.root); if (M.J.marks) for (const o of M.J.marks) G.scene.remove(o); if (M.plat) platOff(M); if (M.J.legG) G.scene.remove(M.J.legG); if (M.hairM) G.scene.remove(M.hairM); if (M.beamG) G.scene.remove(M.beamG); if (M.beamHit) G.scene.remove(M.beamHit);
  M.J.root.traverse(o => { if (o.isMesh && o.material && o.material.dispose && !o.userData.shared) { /* malzemeler mekaya özel */ } });
  for (const k in M.m) try { M.m[k].dispose(); } catch (e) {}
  MK.list.splice(MK.list.indexOf(M), 1); if (MK.cine && MK.cine.M === M) cineEnd(); hudSync();
}
function clampArea(p) {
  try { const A = G.AREAS && G.AREAS[G.curKey]; if (A && A.r && A.r < 5000) { const dx = p.x - A.cx, dz = p.z - A.cz, d = Math.hypot(dx, dz), R = A.r - 12; if (d > R) { p.x = A.cx + dx / d * R; p.z = A.cz + dz / d * R; } } } catch (e) {}
  return p;
}

/* ---------- 🧍 insan güvenliği: adımdan / patlamadan önce herkes kenara kaçar ---------- */
function eachPerson(cb) {
  const seen = new Set();
  try { for (const n of G.npcs || []) { if (!n || !n.holder || n.dead || n.state === 'held' || !n.holder.visible || n.mekRide) continue; seen.add(n); cb(n.holder.position, n, null); } } catch (e) {}
  try { if (G.CITY && G.CITY.peds) for (const n of G.CITY.peds) { if (seen.has(n) || n.dead || !n.holder || !n.holder.visible || n.state === 'held' || n.mekRide) continue; cb(n.holder.position, n, null); } } catch (e) {}
  try { if (G.curKey === 'yasam' && window.__yk) for (const n of __yk.YK.peds) if (n.h && n.h.visible) cb(n.h.position, null, n.h); } catch (e) {}
  try { if (window.__kent && __kent.K && __kent.K.npcs) for (const n of __kent.K.npcs) if (n.h && n.h.visible && n.h.parent) cb(null, null, n.h); } catch (e) {}
}
const WP = new V3(), WP2 = new V3();
function clearPeople(x, z, R) {
  eachPerson((q, n, h) => {
    let p = q; if (!p) { h.getWorldPosition(WP); p = WP; }
    const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= R) return;
    const ux = d > .01 ? dx / d : Math.random() - .5, uz = d > .01 ? dz / d : Math.random() - .5, l = Math.hypot(ux, uz) || 1, nx = x + ux / l * (R + .8), nz = z + uz / l * (R + .8);
    if (q) { q.x = nx; q.z = nz; } else if (h.parent) { WP2.set(nx, p.y, nz); h.parent.worldToLocal(WP2); h.position.x = WP2.x; h.position.z = WP2.z; }
    if (n) runAway(n, x, z, R * 2 + 20);
  });
}
function runAway(n, x, z, D) {
  try { const q = n.holder.position, dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz) || 1;
    if (n.stuck) n.stuck = false; if (n.state === 'down' || n.state === 'thrown' || n.state === 'held') return;
    if (!n.target || !n.target.set) n.target = new V3(); n.target.set(q.x + dx / d * D, q.y, q.z + dz / d * D);
    n.state = 'walk'; n.run = true; n.timer = 7; n.stuckT = 0; if (n.last && n.last.copy) n.last.copy(q); } catch (e) {}
}
function scareAround(M, R) {   // yaklaşan dev robottan önceden kaçış
  const x = M.pos.x, z = M.pos.z; let said = 0;
  eachPerson((q, n) => { if (!q || !n) return; const d = Math.hypot(q.x - x, q.z - z); if (d > R) return;
    if (n.state !== 'walk' || !n.run || d < R * .5) runAway(n, x, z, R + 30);
    if (!said && M.sayT <= 0 && n.city && !n.silent && !(n.rig && n.rig.noTalk) && Math.random() < .3) { said = 1; M.sayT = 5 + Math.random() * 4; try { G.cySay(n, adT(['Dev robot!! Kaçın!', 'O ne öyle?!', 'Robot geliyor!', 'Vay be, kocaman!', 'Yol verin, yol verin!'][Math.floor(Math.random() * 5)]), 2); } catch (e) {} } });
  try { if (G.curKey === 'yasam' && window.__yk && Math.hypot(G.player.position.x - x, G.player.position.z - z) < R) __yk.panic(Math.min(85, R), 3); } catch (e) {}
  try { if (window.__kent && __kent.panic && Math.hypot(G.player.position.x - x, G.player.position.z - z) < R) __kent.panic(Math.min(80, R), 3); } catch (e) {}
}

/* ---------- 💥 yıkım (binalar, arabalar, süsler, canavarlar, düşman mekalar — insanlar değil) ---------- */
function carEject(c) {
  try { const q = c.g.position; const n = (c.occ || 0) + (c.driver && c.driver.visible ? 0 : 0); for (let k = 0; k < Math.max(c.occ || 0, c.driver && c.driver.visible ? 1 : 0); k++) { const a = Math.random() * TAU, p = G.cyPedAt(q.x + Math.cos(a) * 6, 0, q.z + Math.sin(a) * 6); if (p) runAway(p, q.x, q.z, 60); } c.occ = 0; if (c.driver) c.driver.visible = false; void n; } catch (e) {}
}
function carsNear(x, z, R, cb) { if (!inCity()) return; for (const c of G.CITY.cars) { if (!c.g.visible || c.g.userData.flying) continue; const q = c.g.position, d = Math.hypot(q.x - x, q.z - z); if (d < R) cb(c, d); } }
function bldHit(k, dmg, at) {
  try { const C = G.CITY, b = C.bld[k]; if (!b || b.dead || b[5] || b.falling) return; if (b.hp == null) { b.hp = b[4] * 12; b.h0 = b[4]; }
    if (b.hp - dmg <= 0) { const A = G.AREAS.city; clearPeople(A.cx + b[0], A.cz + b[1], Math.hypot(b[2], b[3]) / 2 + 5); clearPeople(at.x, at.z, Math.hypot(b[2], b[3]) / 2 + 5); }
    G.cyBldDamage(k, dmg, at); } catch (e) {}
}
function targets(src) {
  const L = [];
  try { for (const t of G.cosTargets()) if (!t.hum) L.push(t); } catch (e) {}
  for (const M of MK.list) if (M !== src && M.st !== 'dead' && M.st !== 'arrive' && foe(src, M)) { const h = M.H * (M.t.hgt || .9); M.tp.copy(M.pos); if (M.kind === 'gunship') M.tp.y -= h * .5; L.push({ mech: M, p: M.tp, h, r: M.H * (M.t.rad || .16), hit: (d, dir) => netHit(M, d, dir, src) }); }
  return L;
}
function blast(p, r, dmg, src, o = {}) {
  clearPeople(p.x, p.z, r + 3);
  const S = src ? src.S : 4;
  if (inCity()) {
    try { for (const k of G.cyBldAt(p.x, p.z, r * .8)) { const b = G.CITY.bld[k]; if (p.y > b[4] + r) continue; bldHit(k, o.bld != null ? o.bld : dmg * 1.3, new V3(p.x, Math.min(p.y, b[4] - 1), p.z)); } } catch (e) {}
    try { G.cyCrushProps(p.x, p.z, Math.min(r * .75, 22), Math.max(9, p.y + r)); } catch (e) {}
    try { G.fzKnock(p.x, p.z, r * .4, r * 1.5, 1.2); } catch (e) {}
    try { G.cyGreenCrush(p.x, p.z, r * .8); } catch (e) {}
    carsNear(p.x, p.z, r + 2, (c, d) => { if (!c.wreck) { carEject(c); c.wreck = true; c.wreckT = 0; } const q = c.g.position; try { G.fzCarKnock(c, (q.x - p.x) / (d || 1), (q.z - p.z) / (d || 1), 1.4); } catch (e) { c.g.rotation.z = PI; } if (d < r * .5 && p.y < 6) c.g.scale.y = Math.max(.25, c.g.scale.y * .4); });
  }
  try { if (window.__kent && __kent.brkAt) __kent.brkAt(p, r, Math.max(1, dmg / 80)); } catch (e) {}
  try { if (G.curKey === 'yasam' && window.__yk && __yk.brkAt) __yk.brkAt(p, r * .6); } catch (e) {}
  for (const t of targets(src)) { const c = TV[8].copy(t.p); c.y += t.h * .5; const d = c.distanceTo(p) - t.r - (t.mech ? t.h * .3 : 0); if (d < r) { const dir = TV[9].subVectors(c, p).setY(0); if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1); dir.normalize(); try { t.hit(dmg * (1 - Math.max(0, d) / r * .6), dir, 8); } catch (e) {} } }
  // görüntü
  const n = Math.min(40, 10 + r * .6);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(.3, 1); dust(p.x + Math.cos(a) * r * .3, Math.max(gnd(p.x, p.z), p.y) + .5, p.z + Math.sin(a) * r * .3, r * .15, 2 + r * .05, Math.cos(a) * s * r * .5, Math.sin(a) * s * r * .5, i % 3 ? 0x9a8f80 : 0x6e665c); }
  const cd = G.camera.position.distanceTo(p); shake(clamp(r / 30 - cd / (S * 60), .05, 1.1));
  if (!o.quiet) snd(r > 18 ? 'boom' : 'hit', { at: p, gain: clamp(r / 20, .4, 1) });
}
function mechHurt(M, d, dir, src) {
  if (M.ghost) return;   // 🌗 gölge hologram hasar almaz
  if (M.fuseOn) d *= .25;   // ✨ Süper Meta 4 kat dayanıklı
  if (M.st === 'dead' || M.st === 'arrive') return;
  if (M.sup > 0) d *= .6;
  if (src && src.enemy && !M.enemy) d *= .62; else if (src && !src.enemy && M.enemy) d *= 1.4;   // senin mekan biraz daha güçlü
  M.hp -= d; M.hitT = .25; M.dmgT = 3;
  if (dir) { M.vel.addScaledVector(dir, clamp(d * .04, 0, M.H * .3)); }
  if (d > 40) { M.act = M.act && (M.act.k === 'land' || M.act.k === 'grab') ? M.act : { k: 'hurt', t: 0, d: .45 }; snd('robohit', { at: M.pos, gain: .9 }); }
  if (M.hp <= 0) { M.hp = 0; if (MK.game && !M.remote && M.team != null && M.st !== 'dead') { if (MK.pilot === M) { const p = M.pos.clone(); forceOut(M); G.player.position.set(p.x + 6, gnd(p.x + 6, p.z) + .5, p.z); } gameKilled(M); explode(M); return; } if (M.enemy) explode(M); else if (M.downT <= 0) { M.downT = 8; if (M.hold) dropHold(M, false); M.beam = false; if (MK.pilot === M) say(adT('⚠️ Meka hasarlı! Onarılıyor… (8 sn)'), 2.4); } }
}
function explode(M) {
  M.st = 'dead'; M.deadT = 0; M.beam = false; if (M.hold) dropHold(M, false); try { if (window.__rp) __rp.big('kill'); } catch (e) {}
  const c = M.pos.clone(); c.y += M.H * .5; if (!M.remote) blast(c, M.H * .5, 160, M, { bld: 400 });
  snd('boom', { gain: 1 }); snd('thunder', { gain: .7 }); shake(1);
  // parçalar savrulur
  const parts = []; M.J.root.updateMatrixWorld(true);
  M.J.root.traverse(o => { if (o.isMesh && o.castShadow && Math.random() < .85) parts.push(o); }); if (M.J.legG) M.J.legG.children.slice().forEach(o => { if (o.isMesh && Math.random() < .7) parts.push(o); });
  for (const o of parts) { const wp = o.getWorldPosition(new V3()), wq = o.getWorldQuaternion(new T.Quaternion()), ws = o.getWorldScale(new V3()); G.scene.add(o); o.position.copy(wp); o.quaternion.copy(wq); o.scale.copy(ws);
    const v = new V3().subVectors(wp, c).normalize().multiplyScalar(rnd(.4, 1.1) * M.H * .7); v.y += rnd(.3, .9) * M.H * .6; MK.fx.push({ k: 'part', o, v, w: new V3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)), t: 0, g: M.H * .9 }); }
  if (!M.remote) for (let i = 0; i < 4; i++) setTimeout(() => { const p = new V3(c.x + rnd(-1, 1) * M.H * .3, c.y + rnd(-.3, .3) * M.H, c.z + rnd(-1, 1) * M.H * .3); blast(p, M.H * .15, 40, M, { quiet: i % 2 }); }, 200 + i * 260);
  say('💥 ' + tn(M.t) + ' ' + adT('parçalandı!'), 2);
}

/* ---------- 🕸️ saç (neon kablolar, yaylı fizik) ---------- */
function hairInit(M) {
  if (!M.B.fem || M.t.sari) return;
  const st = hairStrands(M);
  hairMesh(M, st);
}
function hairStrands(M) {
  const st = [];
  const add = (ax, ay, az, len, n, th, dx, dy, dz) => st.push({ a: new V3(ax, ay, az), len, n, th, rd: new V3(dx, dy, dz).normalize(), p: [], q: [] });
  if (M.t.mia) {   // 🌸 Mia: bele kadar düz uzun saç, yanlar, kâkül
    for (let i = 0; i < 22; i++) { const u = i / 21 - .5, a = u * 3.0; add(Math.sin(a) * .38, .12 - Math.abs(u) * .2, Math.cos(a) * -.04 + Math.abs(u) * .2, 4.4 - Math.abs(u) * .9, 8, .09, Math.sin(a) * .25, -1, -.2); }
    for (let i = 0; i < 6; i++) { const u = i / 5 - .5, a = u * 2.2; add(Math.sin(a) * .2, .16, -.04 + Math.abs(u) * .1, 4.0, 8, .085, Math.sin(a) * .25, -1, -.5); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(s * (.33 + i * .01), .1 - i * .06, .3 + i * .08, 3.0 + i * .2, 7, .08, s * .15, -1, .1);
    for (let i = 0; i < 9; i++) { const x = (i / 8 - .5) * .52; add(x, .24, .66 - Math.abs(x) * .3, .3 + Math.abs(x) * .2, 3, .075, x * .5, -1, .5); }   // kâkül (gözlerin hemen üstünde biter)
    return st;
  }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = .07; add(Math.cos(a) * r, .02 + Math.sin(a) * r, -.04, 4.3 - (i % 3) * .25, 8, .095 - (i % 2) * .015, Math.cos(a) * .15, -1, -.25); }   // at kuyruğu demeti
  for (let i = 0; i < 16; i++) { const u = i / 15 - .5, a = u * 2.7; add(Math.sin(a) * .36, -.06 - Math.abs(u) * .12, Math.cos(a) * -.06 - .02 + Math.abs(u) * .18, 2.5 + (i % 3) * .35, 6, .085, Math.sin(a) * .35, -1, -.2); }   // ense katmanı
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(s * (.28 + i * .025), .06 - i * .05, .2 + i * .06 - (i > 1 ? .12 : 0), 1.55 + i * .3, 5, .07, s * .3, -1, .15 - i * .1);   // yan perçemler
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(s * (.12 + i * .08), .2 - i * .03, .32 - i * .06, .75 + i * .15, 4, .06, s * .5, -.6, .7);   // alın kenarı perçemleri
  for (let i = 0; i < 6; i++) { const a = (i / 5 - .5) * 1.8; add(Math.sin(a) * .22, .2, -.14 + Math.abs(Math.sin(a)) * .05, 3.4, 7, .08, Math.sin(a) * .3, -1, -.5); }   // tepe katmanı
  return st;
}
function hairMesh(M, st) {
  let cnt = 0; for (const s of st) cnt += s.n;
  const mat = M.t.hair ? new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: .15, envMap: envMap(), envMapIntensity: .6 }) : new T.MeshBasicMaterial({ color: 0xffffff });
  const im = new T.InstancedMesh(geo('hairc', () => new T.CylinderGeometry(.5, .5, 1, 7)), mat, cnt);
  im.frustumCulled = false; const c0 = new T.Color(M.t.hair ? M.t.hair[0] : M.t.neon), c1 = new T.Color(M.t.hair ? M.t.hair[1] : M.t.neon2), cc = new T.Color(); let k = 0;
  const cs = new T.Color(M.t.ti); for (const s of st) { s.i0 = k; const v = Math.random() * .25; for (let i = 0; i < s.n; i++) { const u = i / (s.n - 1); if (M.t.hair) cc.copy(c0).lerp(c1, u * .7 + v * .6); else cc.copy(c0).lerp(cs, .35 + v).lerp(c1, Math.max(0, u - .55) * 1.6); im.setColorAt(k++, cc); } }
  G.scene.add(im); M.hairM = im; M.hair = st; M.hairReset = true;
}
const HM4 = new T.Matrix4(), HS = new V3(), HQ = new T.Quaternion();
function hairTick(M, dt) {
  if (!M.hair) return; const S = M.S, base = M.J.hairBase; base.updateWorldMatrix(true, false);
  const hc = M.J.headG.getWorldPosition(TV[2]); hc.y += .44 * S;
  const cc = M.J.chest.localToWorld(TV[3].set(0, 1.0, -.26));
  const g = 9.8 * 2.6 * dt * dt, damp = Math.pow(.06, dt), steps = 2, gy = (M.gy != null ? M.gy : M.pos.y) + .3;
  for (const s of M.hair) {
    const L = s.len / s.n * S, a = TV[4].copy(s.a).applyMatrix4(base.matrixWorld), rd = TV[5].copy(s.rd).transformDirection(base.matrixWorld);
    if (M.hairReset || !s.p.length) { s.p = []; s.q = []; for (let i = 0; i <= s.n; i++) { const p = a.clone().addScaledVector(rd, L * i); s.p.push(p); s.q.push(p.clone()); } }
    s.p[0].copy(a); s.q[0].copy(a);
    for (let i = 1; i <= s.n; i++) { const p = s.p[i], q = s.q[i], vx = (p.x - q.x) * damp, vy = (p.y - q.y) * damp, vz = (p.z - q.z) * damp; q.copy(p); p.x += vx; p.y += vy - g; p.z += vz;
      const want = TV[6].copy(a).addScaledVector(rd, L * i); if (i === 1) p.lerp(want, clamp(.8 * dt, 0, .06)); }   // biraz şekil hafızası
    for (let it = 0; it < steps; it++) for (let i = 1; i <= s.n; i++) {
      const p0 = s.p[i - 1], p = s.p[i], d = TV[7].subVectors(p, p0), l = d.length() || 1e-4; p.copy(p0).addScaledVector(d, L / l);
      for (const [c, r] of [[hc, .43 * S], [cc, M.B.cw * .27 * S + .5 * S * (M.B.cd > 1 ? 1.1 : 1)]]) { const e = TV[8].subVectors(p, c), el = e.length(); if (el < r) p.copy(c).addScaledVector(e, r / (el || 1)); }
      if (p.y < gy) p.y = gy;
    }
    for (let i = 0; i < s.n; i++) { const p0 = s.p[i], p1 = s.p[i + 1], d = TV[7].subVectors(p1, p0), l = d.length() || 1e-4; HQ.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); const th = s.th * S * 1.9 * (1 - i / s.n * .5); HS.set(th, l * 1.12, th); HM4.compose(TV[9].addVectors(p0, p1).multiplyScalar(.5), HQ, HS); M.hairM.setMatrixAt(s.i0 + i, HM4); }
  }
  M.hairReset = false; M.hairM.instanceMatrix.needsUpdate = true;
}

/* ---------- 🔦 parmak lazeri ---------- */
function beamBuild(M) {
  const g = new T.Group(); g.visible = false; G.scene.add(g);
  const cg = geo('beamc', () => { const c = new T.CylinderGeometry(.5, .5, 1, 12, 1, true); c.translate(0, .5, 0); return c; });
  g.add(M.beamO = new T.Mesh(cg, M.m.beam)); g.add(M.beamI = new T.Mesh(cg, M.m.beamC));
  M.beamHit = new T.Mesh(gSph(), M.m.beam); G.scene.add(M.beamHit); M.beamHit.visible = false;
  M.beamO.frustumCulled = M.beamI.frustumCulled = false; M.beamG = g;
}
function rayHit(o, d, max, src, from = 2) {
  const L = targets(src); let t = from;
  while (t < max) {
    const st = Math.max(2.2, t * .022), x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    for (const tg of L) { const c = tg.p, dy = y - c.y; if (dy < -tg.r * .5 || dy > tg.h + tg.r * .5) continue; if (Math.hypot(x - c.x, z - c.z) < tg.r + (tg.mech ? 0 : .6)) return { p: new V3(x, y, z), tg, t }; }
    if (y <= solid(x, z)) { let a = t - st, b = t; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (o.y + d.y * m <= solid(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } return { p: new V3(o.x + d.x * b, o.y + d.y * b, o.z + d.z * b), t: b, ground: true }; }
    t += st;
  }
  return { p: new V3(o.x + d.x * max, o.y + d.y * max, o.z + d.z * max), t: max, air: true };
}
function beamTick(M, dt, aimP) {
  const on = M.beam && M.downT <= 0 && aimP;
  M.beamG.visible = M.beamHit.visible = !!on; if (!on) return;
  const tip = (M.beamFrom || M.J.arm[1].tip).getWorldPosition(TV[0]);
  const dir = TV[1].subVectors(aimP, tip); const max = Math.min(dir.length() + 4, 1600); dir.normalize();
  M.bfr = (M.bfr || 0) + 1; if (!M.bhit || M.bfr % 3 === 0) M.bhit = rayHit(tip, dir, max, M, M.S * .3); const hit = M.bhit; hit.t = tip.distanceTo(hit.p);
  const len = hit.t, w = M.S * (.11 + Math.sin(G.elapsed * 60) * .015) * dz(M, 'beam') * (M.fuseOn ? 2.4 : 1);
  M.beamG.position.copy(tip); M.beamG.quaternion.setFromUnitVectors(UP, dir);
  M.beamO.scale.set(w * 2.2, len, w * 2.2); M.beamI.scale.set(w * .8, len, w * .8);
  M.beamHit.position.copy(hit.p); M.beamHit.scale.setScalar(M.S * rnd(.9, 1.4));
  M.beamTick -= dt; if (M.beamTick <= 0) { M.beamTick = .08;
    if (!M.remote) blast(hit.p, M.S * 1.1 + 2, 24 * (M.sup > 0 ? 1.6 : 1), M, { bld: 140, quiet: true });
    if (Math.random() < .5) snd('laser', { at: hit.p, gain: .55 });
    for (let i = 0; i < 4; i++) dust(hit.p.x, hit.p.y + .3, hit.p.z, M.S * .3, 3, rnd(-6, 6), rnd(-6, 6), i % 2 ? M.t.neon : 0xffd27a);
  }
  shake(.06);
}

/* ---------- 🤲 tutma / fırlatma: elin altındaki HER ŞEYİ avuçlar (arabalar, ağaçlar, eşyalar, enkaz, bina parçası, kaya) — insanlar hariç, onlar kaçar ---------- */
function grabCands(M, at, R) {
  const L = [];
  try { for (const o of G.handObjsIn(at.x, at.z, R)) { if (!o.parent || o.userData.flying) continue; let car = null; if (inCity()) car = G.CITY.cars.find(c => c.g === o) || null; L.push({ o, car }); } } catch (e) {}
  for (const P of MK.debris) if (P.o.parent && Math.hypot(P.o.position.x - at.x, P.o.position.z - at.z) < R) L.push({ o: P.o, deb: P });
  return L.slice(0, 12);
}
function startGrab(M) {
  if (M.act || M.fly || M.downT > 0) return;
  if (M.hold) { startThrow(M); return; }
  const f = TV[0].set(Math.sin(M.h), 0, Math.cos(M.h)), at = TV[1].copy(M.pos).addScaledVector(f, M.H * .34); at.y = gnd(at.x, at.z);
  M.act = { k: 'grab', t: 0, d: 1.45, at: at.clone(), took: false };
  snd('roboarm', { at: M.pos, gain: .7 });
}
const CHUNK_TEX = { t: null };
function chunkMesh(w, h, d, col) {
  if (!CHUNK_TEX.t) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#b9b2a6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#3d5a7a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(6 + i * 32, 8 + j * 32, 20, 18); CHUNK_TEX.t = new T.CanvasTexture(c); CHUNK_TEX.t.colorSpace = T.SRGBColorSpace; CHUNK_TEX.t.wrapS = CHUNK_TEX.t.wrapT = T.RepeatWrapping; }
  const m = new T.Mesh(gBox(), new T.MeshStandardMaterial({ map: col ? null : CHUNK_TEX.t, color: col || 0xffffff, roughness: .9 })); m.scale.set(w, h, d); m.castShadow = true; G.scene.add(m); return m;
}
function takeNow(M, A) {
  const at = A.at, R = M.H * .3, items = [];
  clearPeople(at.x, at.z, R + 3);
  for (const c of grabCands(M, at, R)) {
    const o = c.o; let kind = c.deb ? 'deb' : c.car ? 'car' : 'obj';
    if (c.car) { carEject(c.car); c.car.wreck = true; c.car.wreckT = 0; }
    if (c.deb) { MK.debris.splice(MK.debris.indexOf(c.deb), 1); }
    else try { G.handTakeObj(o); } catch (e) { o.userData.flying = true; }
    const bb = new T.Box3().setFromObject(o), s = bb.getSize(TV[5]); items.push({ o, kind, car: c.car || null, sz: Math.max(s.x, s.y, s.z, 1) });
  }
  // bina parçası: elin altında bina varsa bir kat koparır
  try { if (inCity()) for (const k of G.cyBldAt(at.x, at.z, M.H * .12).slice(0, 2)) { const b = G.CITY.bld[k]; if (!b || b.dead || b[5]) continue; const w = Math.min(b[2], M.H * .16), d = Math.min(b[3], M.H * .16), h = Math.min(b[4] * .4, M.H * .12); bldHit(k, h * 14, new V3(at.x, b[4], at.z)); const m = chunkMesh(w, h, d); m.position.set(at.x, b[4] * .7, at.z); items.push({ o: m, kind: 'chunk', sz: Math.max(w, h, d) }); } } catch (e) {}
  try { if (G.curKey === 'yasam' && window.__yk && __yk.brkAt(at, M.H * .08)) { const s = M.H * .07; const m = chunkMesh(s, s * .7, s, 0xd7ccc8); m.position.copy(at); items.push({ o: m, kind: 'chunk', sz: s }); } } catch (e) {}
  try { if (window.__kent && __kent.brkAt) __kent.brkAt(TV[6].copy(at).setY(at.y + 2), M.H * .08, 3); } catch (e) {}
  for (const t of targets(M)) { if (t.mech || items.length >= 14 || !t.id || !t.id.holder || t.boss) continue; if (Math.hypot(t.p.x - at.x, t.p.z - at.z) < R) { const m = t.id; try { m.state = 'hurt'; m.t = -999; } catch (e) {} items.push({ o: m.holder, kind: 'mon', mon: m, hit: t.hit, sz: 2.5 }); } }   // canavarlar da avuçlanır
  if (!items.length || Math.random() < .35) {   // zemin: kaya / asfalt parçası söker
    const o = new T.Mesh(geo('rock', () => new T.IcosahedronGeometry(1, 1)), new T.MeshStandardMaterial({ color: inCity() ? 0x5b5d62 : 0x7c7268, roughness: .95, flatShading: true }));
    const sz = M.H * (items.length ? .05 : .09); o.scale.set(sz, sz * .8, sz * .9); o.castShadow = true; G.scene.add(o); o.position.copy(at); items.push({ o, kind: 'rock', sz });
    crater(at, sz * 1.4); snd('uproot', { at }); shake(.25);
  }
  for (let i = 0; i < 24; i++) dust(at.x, at.y + .5, at.z, R * .5, 3, rnd(-5, 5), rnd(-5, 5), 0x7a6a55);
  items.forEach((it, i) => { const a = i * 2.4, r = i ? Math.min(.16, .05 + i * .012) : 0; it.off = new V3(Math.cos(a) * r, -.03 + (i % 3) * .02, Math.sin(a) * r); it.spin = rnd(-1, 1); });
  M.hold = { items }; A.took = true; snd('squash', { gain: .6 });
  if (MK.pilot === M) say('✋ ' + items.length + adT(' şey avuçlandı · E / sol tık: fırlat'), 1.4);
}
function holdTick(M) {
  const H = M.hold; if (!H) return; for (const it of H.items) if (it.mon) { it.mon.state = 'hurt'; it.mon.t = -999; } const A = M.J.arm[1];
  const p = A.palm.getWorldPosition(TV[0]), n = A.pn ? TV[1].set(0, 1, 0) : TV[1].set(0, 0, 1).transformDirection(A.hb.matrixWorld), q = A.pn ? TQ.setFromAxisAngle(UP, M.h) : A.hb.getWorldQuaternion(TQ);
  for (const it of H.items) { const off = TV[2].copy(it.off).multiplyScalar(M.H).applyQuaternion(q); it.o.position.copy(p).add(off).addScaledVector(n, it.sz * .4); if (it.kind === 'car' || it.kind === 'obj') it.o.quaternion.copy(q); else it.o.rotation.y += .01 * it.spin; }
}
function startThrow(M) { if (!M.hold || (M.act && M.act.k !== 'hurt')) return; M.act = { k: 'throw', t: 0, d: .8, rel: false }; snd('swing', { at: M.pos, gain: .9 }); }
function releaseThrow(M) {
  const H = M.hold; if (!H) return; M.hold = null;
  const from = M.J.arm[1].palm.getWorldPosition(new V3()), aim = M.aimP ? M.aimP.clone() : from.clone().add(TV[0].set(Math.sin(M.h), .1, Math.cos(M.h)).multiplyScalar(M.H * 3));
  H.items.forEach((it, i) => { const d = aim.clone().sub(from), dist = d.length(), sp = 45 + M.H * 1.1; d.normalize(); const v = d.multiplyScalar(sp * rnd(.9, 1.08)); v.x += rnd(-4, 4) * (i ? 1 : 0); v.z += rnd(-4, 4) * (i ? 1 : 0); v.y += Math.min(60, dist / sp * 22 * .5) + rnd(-2, 3) * (i ? 1 : 0);
    MK.proj.push(Object.assign({ v, w: new V3(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)), t: 0, src: M }, it)); });
  snd('throw', { gain: 1 });
}
function dropHold(M, crush) { const H = M.hold; if (!H) return; M.hold = null; for (const it of H.items) MK.proj.push(Object.assign({ v: new V3(rnd(-2, 2), -5, rnd(-2, 2)), w: new V3(), t: 0, src: M, soft: !crush }, it)); }
function projTick(dt) {
  for (let i = MK.proj.length - 1; i >= 0; i--) {
    const P = MK.proj[i], o = P.o; P.t += dt; P.v.y -= 22 * dt; o.position.addScaledVector(P.v, dt);
    o.rotation.x += P.w.x * dt; o.rotation.z += P.w.z * dt;
    if (P.t > .1 && Math.random() < .4) dust(o.position.x, o.position.y, o.position.z, P.sz * .2, 0, 0, 0, 0x8a8a8a);
    let hit = o.position.y <= solid(o.position.x, o.position.z) + P.sz * .3 || P.t > 12;
    if (!hit) for (const tg of targets(P.src)) { if (P.mon && tg.id === P.mon) continue; const c = tg.p; if (o.position.y > c.y - 1 && o.position.y < c.y + tg.h && Math.hypot(o.position.x - c.x, o.position.z - c.z) < tg.r + P.sz * .5) { hit = true; break; } }
    if (!hit) continue;
    MK.proj.splice(i, 1); const p = o.position.clone();
    if (!P.soft) blast(p, P.sz * 1.4 + (P.src ? P.src.S * 1.2 : 4), P.kind === 'rock' || P.kind === 'chunk' ? 260 : 200, P.src, { bld: 700, quiet: i % 2 === 1 });
    if (P.kind === 'mon') { o.position.y = gnd(p.x, p.z); try { P.mon.t = 0; P.hit(400, TV[3].set(P.v.x, 0, P.v.z).normalize(), 4); } catch (e) {} }
    else if (P.kind === 'rock' || P.kind === 'chunk' || P.kind === 'deb') { o.position.y = gnd(p.x, p.z) + P.sz * .3; o.rotation.set(rnd(-.3, .3), o.rotation.y, rnd(-.3, .3)); const D = { o, sz: P.sz, t: 0 }; MK.debris.push(D); if (MK.debris.length > 30) { const x = MK.debris.shift(); MK.fx.push({ k: 'sink', o: x.o, t: 0, d: 0 }); } }
    else { try { G.handCrushObj(o); } catch (e) { o.userData.flying = false; o.position.y = gnd(p.x, p.z); } if (P.car && !P.soft) { o.scale.y = Math.max(.3, o.scale.y * .5); o.rotation.z = PI * (Math.random() < .5 ? .5 : 1); } }
  }
}
function crater(p, r) {
  const m = new T.Mesh(geo('crat', () => new T.CircleGeometry(1, 24)), new T.MeshBasicMaterial({ color: 0x1d1a16, transparent: true, opacity: .55, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set(p.x, gnd(p.x, p.z) + .06, p.z); m.scale.setScalar(r); G.scene.add(m); MK.fx.push({ k: 'decal', o: m, t: 0, d: 25 });
}
function ring(p, r0, r1, col, d = .7) {
  const m = new T.Mesh(geo('ringg', () => new T.RingGeometry(.86, 1, 48)), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -PI / 2; m.position.set(p.x, gnd(p.x, p.z) + .4, p.z); G.scene.add(m); MK.fx.push({ k: 'ring', o: m, t: 0, d, r0, r1 });
}
function fxTick(dt) {
  for (let i = MK.fx.length - 1; i >= 0; i--) { const F = MK.fx[i]; F.t += dt;
    if (F.k === 'ring') { const u = F.t / F.d; F.o.scale.setScalar(lerp(F.r0, F.r1, 1 - (1 - u) ** 3)); F.o.material.opacity = .9 * (1 - u); if (u >= 1) { G.scene.remove(F.o); F.o.material.dispose(); MK.fx.splice(i, 1); } }
    else if (F.k === 'decal') { if (F.t > F.d) { F.o.material.opacity -= dt * .2; if (F.o.material.opacity <= 0) { G.scene.remove(F.o); F.o.material.dispose(); MK.fx.splice(i, 1); } } }
    else if (F.k === 'sink') { if (F.t > F.d) { F.o.position.y -= dt * F.o.scale.y * .3; if (F.t > F.d + 6) { G.scene.remove(F.o); MK.fx.splice(i, 1); } } }
    else if (F.k === 'part') { F.v.y -= F.g * dt; F.o.position.addScaledVector(F.v, dt); F.o.rotation.x += F.w.x * dt; F.o.rotation.y += F.w.y * dt; const gy = gnd(F.o.position.x, F.o.position.z); if (F.o.position.y < gy) { F.o.position.y = gy; F.v.multiplyScalar(.35); F.v.y = Math.abs(F.v.y) * .3; F.w.multiplyScalar(.5); }
      if (F.t > 9) { F.o.scale.multiplyScalar(1 - dt * 1.5); if (F.t > 11) { G.scene.remove(F.o); MK.fx.splice(i, 1); } } }
  }
}

/* ---------- 🎬 hareketler ---------- */
function startPunch(M) {
  if (M.barms && M.barms.on && armsStrike(M)) { if (M.act) return; }
  if (M.downT > 0 || M.hold) { if (M.hold) startThrow(M); return; }
  if (M.B && M.B.kat && M.B.kat.on) return startSlash(M);   // 🗡️ kılıç elde: yumruk yerine kesik
  if (M.act && M.act.k !== 'punch') return;
  if (M.act && M.act.t < M.act.d * .55) { M.queue = true; return; }
  const sup = M.sup > 0; M.combo = (M.combo + 1) % 4;
  const kind = sup ? ['jab', 'cross', 'hook', 'upper'][M.combo] : (M.punchSide ^= 1) ? 'cross' : 'jab';
  M.act = { k: 'punch', t: 0, d: sup ? .34 : .58, kind, side: kind === 'jab' || kind === 'hook' ? 0 : 1, hit: false };
  snd('swing', { at: M.pos, gain: .8 });
}
function startStomp(M) { if (M.act || M.fly || M.downT > 0) return; M.act = { k: 'stomp', t: 0, d: 1.15, hit: false }; snd('roboarm', { at: M.pos, gain: .6 }); }
function startSuper(M) {
  if (M.fuseOn) { novaStart(M); return; }   // 🌟 süper biçimde: Nova
  if (M.downT > 0) return;
  if (M.sup > 0) { M.sup = 0; return; }
  if (M.supCd > 0) return;
  M.sup = 16; M.act = { k: 'superOn', t: 0, d: 1.1 }; snd('grow', { up: true, gain: 1 }); snd('magic', { gain: .8 }); shake(.4);
  if (MK.pilot === M) say(adT('💥 SÜPER MOD: kollar şişti · boks duruşu · 3× hasar'), 2.2);
}
function startLaunch(M) { if (M.fly || M.act || M.downT > 0) return; M.act = { k: 'launch', t: 0, d: .45 }; snd('jet', { gain: 1 }); }
function startHeroLand(M) {
  if (M.downT > 0 || (M.act && M.act.k === 'land')) return;
  if (!M.fly) { M.fly = true; M.vy = M.H * 1.1; M.vel.multiplyScalar(.3); }
  M.dive = true; snd('zoom', { gain: .9 });
}
function heroImpact(M) {
  M.fly = false; M.dive = false; M.vy = 0; M.pos.y = gnd(M.pos.x, M.pos.z); M.vel.multiplyScalar(.1);
  M.act = { k: 'land', t: 0, d: 2.1 }; try { if (window.__rp && MK.pilot === M) __rp.big('land'); } catch (e) {}
  const p = M.pos.clone(); blast(p, M.H * .42, 260, M, { bld: 600 }); ring(p, M.H * .1, M.H * 1.3, M.t.neon, .9); ring(p, M.H * .05, M.H * .8, 0xffffff, .6); crater(p, M.H * .28);
  snd('boom', { gain: 1 }); snd('land', { k: 1, gain: 1 }); snd('thunder', { gain: .5 }); shake(1.1);
  for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, s = rnd(.5, 1); dust(p.x + Math.cos(a) * M.H * .1, p.y + .5, p.z + Math.sin(a) * M.H * .1, M.H * .05, 2, Math.cos(a) * M.H * s, Math.sin(a) * M.H * s, 0x9a8f80); }
}


/* ---------- 🦖 DEV GÜÇLERİ (insansı mekalar: Meta, Mia, çöp adam, anime karakterler…) ----------
   Dev menüsündeki güçlerin meka hali: kükre, dev alkış, ateş nefesi, deprem, süper zıplama, otur, dans, poz, kahkaha, şehre seslen, yemek, büyü / küçül.
   İnsanlarla ilgili olanlar (avuca alma vb.) yok: insanlar ve hayvanlar her zaman önceden kaçar, hiçbiri hedef değildir. */
const fame = (k, v, l) => { try { if (window.__fameAdd) window.__fameAdd(k, v, l); } catch (e) {} };
const news = t => { try { G.cyNews(t); } catch (e) {} };
const powOK = M => M && M.kind === 'hum' && M.downT <= 0 && M.st !== 'dead';
function powRoar(M) { if (!powOK(M) || M.act) return; M.act = { k: 'roar', t: 0, d: 1.7 }; M.sit = false; snd('monster', { gain: 1 }); snd('thunder', { gain: .5 }); shake(.9); scareAround(M, M.H * 4); carsNear(M.pos.x, M.pos.z, M.H * 3, c => { c.stopT = 4; }); ring(M.pos, M.S, M.H * 2.2, M.t.neon, .8); news(adT('🦁 Dev bir meka şehirde kükredi!')); fame('mk_roar', 400, adT('🦁 Meka kükremesi')); }
function powClap(M) { if (!powOK(M) || M.act) return; M.act = { k: 'clap', t: 0, d: .95 }; M.sit = false; }
function powFire(M) { if (!powOK(M) || M.act) return; M.act = { k: 'fire', t: 0, d: 2.8, nx: 0 }; M.sit = false; snd('torch', { on: true, gain: .8 }); fame('mk_fire', 300, adT('🔥 Ateş püskürten meka')); }
function powQuake(M) { if (!powOK(M) || M.act || M.fly) return; M.act = { k: 'quake', t: 0, d: 1.7 }; M.sit = false; snd('roboarm', { gain: .7 }); }
function powJump(M) { if (!powOK(M) || M.act || M.fly) return; M.sit = false; M.bigJump = 0.001; M.act = { k: 'launch', t: 0, d: .45 }; snd('jet', { gain: 1 }); fame('mk_jump', 250, adT('🚀 Gökdelen boyu zıplama')); }
function powSit(M) { if (!powOK(M) || M.fly) return; M.sit = !M.sit; M.dance = false; snd('roboarm', { gain: .5 }); }
function powDance(M) { if (!powOK(M) || M.fly) return; M.dance = !M.dance; M.sit = false; if (M.dance) { snd('guitar', { gain: .8 }); fame('mk_dance', 350, adT('🕺 Dans eden dev')); news(adT('🕺 Şehrin ortasında dev bir dans şovu!')); } }
function powFlex(M) { if (!powOK(M) || M.act) return; M.act = { k: 'flex', t: 0, d: 2.2 }; M.sit = false; snd('crowd', { gain: .6 }); ring(M.pos, M.S, M.H * 1.2, M.t.neon2, .6); fame('mk_flex', 150, adT('💪 Meka pozu')); }
function powLaugh(M) { if (!powOK(M) || M.act) return; M.act = { k: 'laugh', t: 0, d: 2.1 }; snd('laugh', { gain: 1 }); say('😂 ' + adT('HAHAHA!'), 1.4); }
const SHOUTS = ['📢 Merhaba şehir! Ben geldim!', '📢 Herkes sakin olsun, sadece geziyorum!', '📢 Bugün hava çok güzel, değil mi?', '📢 Dans partisi meydanda, herkes davetli!', '📢 Yol verin, dev geliyor!'];
function powShout(M) { if (!powOK(M) || M.act) return; M.act = { k: 'shout', t: 0, d: 1.9 }; const t = adT(SHOUTS[(Math.random() * SHOUTS.length) | 0]); say(t, 2.6); news(t); snd('horn', { gain: .7 }); scareAround(M, M.H * 1.5); fame('mk_shout', 120, adT('📢 Dev anonsu')); }
function foodMesh(kind, sz) {
  const g = new T.Group(), M2 = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7 }, o || {}));
  if (kind === 'burger') { const bun = M2(0xd9984a); mesh(gSph(), bun, g, 0, .55, 0, 1, .55, 1); mesh(cyl(.5, .5, 1, 18), M2(0x6d3b1f), g, 0, .3, 0, 1.05, .16, 1.05); mesh(cyl(.5, .5, 1, 4), M2(0xffc107), g, 0, .4, 0, 1.15, .04, 1.15); mesh(cyl(.5, .5, 1, 18), M2(0x7cb342), g, 0, .45, 0, 1.12, .05, 1.12); mesh(cyl(.5, .5, 1, 18), bun, g, 0, .12, 0, 1, .22, 1); }
  else if (kind === 'pizza') { const w = new T.Mesh(new T.CylinderGeometry(1, 1, .12, 3, 1, false, 0, .9), M2(0xffca28)); w.rotation.y = -.45; g.add(w); for (let i = 0; i < 4; i++) mesh(cyl(.5, .5, 1, 10), M2(0xc62828), g, .3 + i * .14, .08, (i % 2 - .5) * .2, .14, .03, .14); }
  else { mesh(gCone(), M2(0xc58b47), g, 0, -.3, 0, .55, 1.1, .55).rotation.x = PI; mesh(gSph(), M2(0xffc1e3), g, 0, .35, 0, .62, .62, .62); mesh(gSph(), M2(0xfff3c4), g, 0, .7, 0, .5, .5, .5); }
  g.scale.setScalar(sz); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function powEat(M, kind) { if (!powOK(M) || M.act) return; const o = foodMesh(kind, M.vs * .075); G.scene.add(o); M.act = { k: 'eat', t: 0, d: 2.6, food: o, kind }; M.sit = false; snd('pop', { gain: .6 }); }
function powSize(M, f) { if (!powOK(M)) return; const H = clamp(M.H * f, 14, 880); if (H === M.H) return; M.H = H; M.S = H / 10; M.vs = H / 1.88; M.J.root.scale.setScalar(M.vrm ? M.vs : M.S); M.hairReset = true; snd('grow', { up: f > 1, gain: .8 }); shake(.3); say((f > 1 ? '➕ ' : '➖ ') + Math.round(H) + ' m', 1.2); if (f > 1 && H > 120) fame('mk_huge', 300, adT('🏔️ Dağ gibi meka')); }
function fireTick(M, A, dt) {   // 🔥 ağızdan ileri: alev hüzmesi + vurduğu yerde yangın (insanlar önceden kaçar)
  const u = A.t / A.d, on = u > .15 && u < .9;
  if (!M.fireM) { const m = new T.Mesh(gCone(), new T.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })), c = new T.Mesh(gCone(), new T.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); m.add(c); c.scale.set(.45, 1, .45); G.scene.add(m); M.fireM = m; }
  const F = M.fireM; F.visible = on; if (!on) return;
  const o = TV[4].copy(M.J.eye.position).addScaledVector(UP, -M.vs * .05), d = TV[5];
  if (MK.pilot === M) { G.camera.getWorldDirection(d); d.y = Math.min(d.y, -.15); d.normalize(); } else d.set(Math.sin(M.h), -.35, Math.cos(M.h)).normalize();
  const L = M.H * 1.6, hit = (A.nx -= dt) <= 0 ? rayHit(o, d, L, M, M.S) : null;
  F.position.copy(o).addScaledVector(d, L * .5); F.quaternion.setFromUnitVectors(TV[6].set(0, -1, 0), d); const fl = rnd(.85, 1.15); F.scale.set(M.H * .09 * fl, L, M.H * .09 * fl);
  for (let i = 0; i < 3; i++) { const k = Math.random(), p = TV[7].copy(o).addScaledVector(d, L * k); dust(p.x, p.y, p.z, M.S * (.2 + k), 1.5, d.x * M.H * .2, d.z * M.H * .2, Math.random() < .5 ? 0xff8a1a : 0xffd54f); }
  if (hit) { A.nx = .22; blast(hit.p, M.H * .13, 60, M, { bld: 200, quiet: true }); for (let i = 0; i < 6; i++) dust(hit.p.x, hit.p.y + 1, hit.p.z, M.S * .8, 3, 0, 0, Math.random() < .5 ? 0x333333 : 0xff6f00); if (Math.random() < .3) snd('boom', { at: hit.p, gain: .3 }); }
}
function eatTick(M, A) {
  const u = A.t / A.d, o = A.food; if (!o) return; o.position.copy(M.J.arm[1].palm.position).addScaledVector(UP, M.vs * .03); o.rotation.y = M.h;
  if (u > .55 && !A.bit) { A.bit = 1; snd('eat', { gain: 1 }); for (let i = 0; i < 14; i++) dust(o.position.x, o.position.y, o.position.z, M.S * .3, 1, 0, 0, 0xd9984a); o.scale.multiplyScalar(.55); }
  if (u > .78 && A.bit === 1) { A.bit = 2; snd('eat', { gain: .8 }); o.scale.multiplyScalar(.35); }
}

/* ---------- 👣 ayak basınca ---------- */
function footDown(M, s) {
  if (M.fly) return; if (M.crawlK > .5) { const fp2 = M.J.leg[s].sole.getWorldPosition(new V3()); clearPeople(fp2.x, fp2.z, M.H * .12); snd('robostep', { at: fp2, gain: .25 }); return; }   // 🐊 sürünürken sessiz
  const L = M.J.leg[s], fp = L.sole.getWorldPosition(new V3()); fp.y = gnd(fp.x, fp.z);
  const R = M.H * .085, run = M.runK > .5;
  clearPeople(fp.x, fp.z, R + 3);
  const cd = G.camera.position.distanceTo(fp); shake(clamp(M.S * .05 + (run ? .2 : 0) - cd / (M.H * 9), .02, .55));
  snd('robostep', { at: fp, gain: clamp(.4 + M.S * .05, .4, 1), range: 60 + M.H * 3 }); if (M.S > 3) snd('stomp', { at: fp, gain: .5 });
  for (let i = 0; i < 10 + M.S * 2; i++) { const a = Math.random() * TAU; dust(fp.x + Math.cos(a) * R, fp.y + .2, fp.z + Math.sin(a) * R, R * .4, 1.2, Math.cos(a) * R * 1.4, Math.sin(a) * R * 1.4, 0xa89c88); }
  if (inCity()) {
    try { G.cyCrushProps(fp.x, fp.z, R * 1.2, 9); } catch (e) {}
    carsNear(fp.x, fp.z, R + 2, c => { if (!c.wreck) { carEject(c); c.wreck = true; c.wreckT = 0; } c.g.scale.y = Math.max(.22, c.g.scale.y * .35); c.g.position.y = 0; snd('squash', { at: fp, gain: .7 }); });
    try { for (const k of G.cyBldAt(fp.x, fp.z, R * .4)) { const b = G.CITY.bld[k]; bldHit(k, b[4] < M.H * .4 ? 9999 : 70 + M.S * 6, new V3(fp.x, 2, fp.z)); } } catch (e) {}
    try { G.fzKnock(fp.x, fp.z, R, R * 2.6, .9); G.cyGreenCrush(fp.x, fp.z, R * 1.3); } catch (e) {}
  }
  try { if (window.__kent && __kent.brkAt) __kent.brkAt(TV[1].copy(fp).setY(fp.y + 1), R, 1.4); } catch (e) {}
  try { if (G.curKey === 'yasam' && window.__yk) __yk.brkAt(fp, R * .6); } catch (e) {}
  for (const t of targets(M)) { if (t.mech) continue; if (Math.hypot(t.p.x - fp.x, t.p.z - fp.z) < R + t.r && t.p.y < fp.y + 4) try { t.hit(140, TV[2].set(t.p.x - fp.x, 0, t.p.z - fp.z).normalize(), 6); } catch (e) {} }
  if (run) { blast(TV[3].copy(fp).setY(fp.y + M.H * .1), M.H * .16, 60, M, { bld: 250, quiet: true }); }
}

/* ---------- 🧠 her kare: girdi → hareket → poz ---------- */
function pilotInput(M) {
  const k = G.keys, vk = MK.vk, I = { mv: new V3(), run: false, up: false, down: false, face: null };
  let ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), iz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
  const j = G.joy; if (j && j.id !== null && Math.hypot(j.x, j.y) > .15) { ix += j.x; iz -= j.y; }
  const y = G.yaw, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
  I.mv.set(fx * iz + rx * ix, 0, fz * iz + rz * ix); if (I.mv.lengthSq() > 1) I.mv.normalize();
  I.run = !!(k.ShiftLeft || k.ShiftRight || vk.run); I.up = !!(k.Space || vk.up); I.down = !!(k.KeyC || k.ControlLeft || vk.down);
  if (M.fly) { const p = G.pitch; if (iz) I.mv.y = -Math.sin(p) * iz * .9; }
  const camH = Math.atan2(fx, fz);
  if (MK.fp || M.beam || M.sup > 0 || (M.act && (M.act.k === 'punch' || M.act.k === 'throw' || M.act.k === 'slash'))) I.face = camH;
  M.beam = !!(MK.beamHeld || vk.beam) && !M.hold;
  if (M.beam || M.hold || (M.act && M.act.k === 'throw')) { MK.aimT -= 1; if (MK.aimT <= 0 || !M.aimP) { MK.aimT = 4; const c = G.camera, d = c.getWorldDirection(TV[5]); M.aimP = rayHit(c.position, d, 1600, M, MK.fp ? M.S : M.H * 1.2 * MK.camK * .8).p; } }
  return I;
}
function pickTarget(M) {
  let best = null, bd = 1e9; const P = G.player.position;
  for (const t of targets(M)) { if (t.mech && (t.mech.downT > 0 || t.mech.st === 'arrive' || t.mech.st === 'dead')) continue; const dm = Math.hypot(t.p.x - M.pos.x, t.p.z - M.pos.z), dp = Math.hypot(t.p.x - P.x, t.p.z - P.z);
    const lim = t.mech ? M.H * 9 : M.H * 4.5; if (dm > lim && dp > lim) continue; const sc = dm * (t.mech ? .6 : 1); if (sc < bd) { bd = sc; best = t; } }
  return best;
}
function botInput(M, dt) {
  const I = { mv: new V3(), run: false, up: false, down: false, face: null }, P = G.player.position;
  M.aiT -= dt; if (M.aiT <= 0) { M.aiT = .45 + Math.random() * .2; M.tgt = (M.enemy || MK.bot) ? pickTarget(M) : null; }
  M.beam = false; M.aimP = null;
  const dP = Math.hypot(P.x - M.pos.x, P.z - M.pos.z);
  if (M.callT > 0 && !M.enemy) { M.callT -= dt; const want = M.H * .75;
    if (dP > M.H * 6 && !M.fly) startLaunch(M);
    if (dP > want) { I.mv.set(P.x - M.pos.x, 0, P.z - M.pos.z).normalize(); I.run = dP > M.H * 1.6; if (M.fly) { I.mv.y = clamp((gnd(M.pos.x, M.pos.z) + M.H * .6 - M.pos.y) / M.H, -1, 1); if (dP < M.H * 1.5) I.down = true; } }
    else { if (M.fly) { I.down = true; } else { M.callT = 0; M.st = 'offer'; M.stT = 0; say(adT('🤖 Meka geldi: avucuna yürü (ya da E)'), 2); } }
    return I;
  }
  const T0 = M.tgt;
  if (T0 && (M.enemy || MK.bot)) {
    const tp = T0.p, d = Math.hypot(tp.x - M.pos.x, tp.z - M.pos.z), small = !T0.mech && T0.h < M.H * .3;
    I.face = Math.atan2(tp.x - M.pos.x, tp.z - M.pos.z);
    if (M.fly && !M.dive) I.down = true;
    const reach = T0.mech ? M.H * .42 + T0.r : M.H * .28;
    if (d > reach) { I.mv.set(tp.x - M.pos.x, 0, tp.z - M.pos.z).normalize(); I.run = d > M.H * 1.4; }
    if (d < M.H * 4 && d > M.H * .7 && M.beamCd <= 0 && !M.act) { M.beamT = 1.3 + Math.random(); M.beamCd = 4 + Math.random() * 3; }
    if (M.beamT > 0) { M.beamT -= dt; M.beam = true; M.aimP = TV[6].copy(tp).setY(tp.y + T0.h * .5).clone(); I.mv.set(0, 0, 0); }
    else if (d <= reach * 1.15) { if (small) startStomp(M); else { if (!M.supCd && T0.mech && !M.sup) startSuper(M); startPunch(M); } }
    M.beamCd -= dt;
    return I;
  }
  if (M.enemy) {   // düşman: oyuncunun yakınında dolaşır, binalara saldırır (insanlara asla)
    M.wT = (M.wT || 0) - dt; if (M.wT <= 0 || !M.wp) { M.wT = 4 + Math.random() * 4; const a = Math.random() * TAU, r = M.H * rnd(1.8, 3.5); M.wp = new V3(P.x + Math.cos(a) * r, 0, P.z + Math.sin(a) * r); clampArea(M.wp); }
    const d = Math.hypot(M.wp.x - M.pos.x, M.wp.z - M.pos.z); if (d > M.H * .3) I.mv.set(M.wp.x - M.pos.x, 0, M.wp.z - M.pos.z).normalize();
    if (Math.random() < dt * .25 && !M.act) startPunch(M);
    return I;
  }
  if (!M.fly && dP < M.H * 7) return roamInput(M, dt, I);   // 🚶 serbest gezinti
  M.rm = null;
  // takip: uzaktan arkandan gelir
  const want = M.H * 1.35;
  if (dP > M.H * 10 && !M.fly) startLaunch(M);
  if (M.fly) { I.mv.set(P.x - M.pos.x, 0, P.z - M.pos.z); const l = I.mv.length(); if (l > M.H * 1.5) I.mv.multiplyScalar(1 / l); else { I.mv.set(0, 0, 0); I.down = true; } I.mv.y = clamp((gnd(M.pos.x, M.pos.z) + M.H * .7 - M.pos.y) / M.H, -1, 1) * (l > M.H * 1.5 ? 1 : 0); }
  else if (dP > want * 1.25) { I.mv.set(P.x - M.pos.x, 0, P.z - M.pos.z).normalize(); I.run = dP > M.H * 3; }
  return I;
}
function locomote(M, I, dt) {
  const H = M.H, k = 1 - Math.exp(-3.2 * dt), spd = M.t.spd || 1;
  if (M.downT > 0) { I.mv.set(0, 0, 0); I.run = false; I.face = null; }
  if (M.sit || M.dance) { if (I.mv.lengthSq() > .04 || I.up) { M.sit = false; M.dance = false; } else I.mv.set(0, 0, 0); }
  const busy = M.act && (M.act.k === 'land' || M.act.k === 'grab' || M.act.k === 'stomp' || M.act.k === 'superOn' || M.act.k === 'launch' || M.act.k === 'quake' || M.act.k === 'eat' || M.act.k === 'clap');
  if (busy) I.mv.multiplyScalar(0);
  if (M.fly) {
    const fsp = H * 1.15 * spd * (I.run ? 2.2 : 1) * (M.fuseOn ? 1.8 : 1), want = TV[0].copy(I.mv).multiplyScalar(fsp);
    if (I.up) want.y += H * .7; if (I.down) want.y -= H * .9;
    if (M.dive) { want.set(M.vel.x * .3, -H * 3.2, M.vel.z * .3); }
    M.vel.x = lerp(M.vel.x, want.x, k); M.vel.z = lerp(M.vel.z, want.z, k); M.vy = lerp(M.vy, want.y, M.dive ? 1 - Math.exp(-6 * dt) : k);
    M.pos.addScaledVector(M.vel, dt); M.pos.y += M.vy * dt;
    const g = gnd(M.pos.x, M.pos.z); M.gy = g; M.flyK = Math.min(1, M.flyK + dt * 2);
    if (M.pos.y <= g + .5) { M.pos.y = g; if (M.dive || M.vy < -H * .9) heroImpact(M); else { M.fly = false; M.vy = 0; snd('land', { k: .6 }); shake(.3); } }
    if (M.pos.y > g + H * 25) M.pos.y = g + H * 25;
    const hs = Math.hypot(M.vel.x, M.vel.z), wantH = I.face != null ? I.face : hs > 2 ? Math.atan2(M.vel.x, M.vel.z) : M.h;
    const dh = wrap(wantH - M.h); M.h += clamp(dh, -2.2 * dt, 2.2 * dt); M.bank = lerp(M.bank || 0, clamp(-dh * 1.2, -.6, .6), k); M.fwdK = clamp(hs / (H * 1.15 * spd), 0, 2.2);
    M.sp = hs;
  } else {
    M.flyK = Math.max(0, M.flyK - dt * 3);
    if (M.crawl) { I.run = false; I.up = false; }
    const base = H * .3 * spd * (M.sup > 0 ? 1.25 : 1) * (M.crawl ? .3 : 1), mvl = Math.min(1, I.mv.length());
    M.runK = lerp(M.runK, I.run && mvl > .2 ? 1 : 0, 1 - Math.exp(-4 * dt));
    let tsp = mvl * base * (1 + 1.7 * M.runK);
    let wantH = M.h; if (I.face != null) wantH = I.face; else if (mvl > .05) wantH = Math.atan2(I.mv.x, I.mv.z);
    const dh = wrap(wantH - M.h), turn = (M.runK > .5 ? 1.4 : 2.3) * (M.sup > 0 ? 1.4 : 1); M.h += clamp(dh, -turn * dt, turn * dt); M.turn = clamp(dh, -turn, turn);
    let dir; if (I.face != null && mvl > .05) dir = TV[1].copy(I.mv).setY(0).normalize(); else { dir = TV[1].set(Math.sin(M.h), 0, Math.cos(M.h)); tsp *= Math.max(0, Math.cos(dh)); }
    M.vel.x = lerp(M.vel.x, dir.x * tsp, k); M.vel.z = lerp(M.vel.z, dir.z * tsp, k);
    M.pos.x += M.vel.x * dt; M.pos.z += M.vel.z * dt;
    const g = gnd(M.pos.x, M.pos.z); M.gy = g;
    if (M.pos.y > g + .3) { M.vy -= 9.8 * 2.4 * dt; M.pos.y += M.vy * dt; if (M.pos.y <= g) { M.pos.y = g; if (M.vy < -H * .6) heroImpact(M); else { snd('land', { k: .5 }); shake(.25); } M.vy = 0; } }
    else { M.pos.y = g; M.vy = 0; }
    M.sp = Math.hypot(M.vel.x, M.vel.z);
    // yıkım koşusu: önündeki her şey yıkılır
    if (M.runK > .6 && M.sp > base * 1.5) { M.runT = (M.runT || 0) - dt; if (M.runT <= 0) { M.runT = .12; const f = TV[2].set(Math.sin(M.h), 0, Math.cos(M.h)), p = TV[3].copy(M.pos).addScaledVector(f, H * .22); p.y += H * .35;
      clearPeople(p.x, p.z, H * .35); if (inCity()) { try { for (const k2 of G.cyBldAt(p.x, p.z, H * .16)) bldHit(k2, 9999, p.clone()); } catch (e) {} carsNear(p.x, p.z, H * .3, (c, d) => { if (!c.wreck) { carEject(c); c.wreck = true; c.wreckT = 0; } const q = c.g.position; try { G.fzCarKnock(c, (q.x - M.pos.x) / (d || 1), (q.z - M.pos.z) / (d || 1), 2); } catch (e) {} }); try { G.fzKnock(p.x, p.z, H * .1, H * .4, 1.6); G.cyCrushProps(p.x, p.z, H * .2, 40); } catch (e) {} }
      try { if (window.__kent && __kent.brkAt) __kent.brkAt(p, H * .2, 3); if (G.curKey === 'yasam' && window.__yk) __yk.brkAt(p, H * .18); } catch (e) {}
      for (const t of targets(M)) if (Math.hypot(t.p.x - p.x, t.p.z - p.z) < H * .25 + t.r) try { t.hit(120, f, 14); } catch (e) {}
      const s = Math.random() < .5 ? 0 : 1, b = M.J.leg[s].sole.getWorldPosition(TV[4]); dust(b.x, b.y + 1, b.z, H * .05, 2, -f.x * 10, -f.z * 10, 0x9a8f80); } }
  }
  clampArea(M.pos);
  // mekalar birbirinin içinden geçmez
  for (const O of MK.list) { if (O === M || O.st === 'dead') continue; const dx = M.pos.x - O.pos.x, dz = M.pos.z - O.pos.z, d = Math.hypot(dx, dz), r = (M.H + O.H) * .14; if (d < r && d > .01) { const pu = (r - d) * .5; M.pos.x += dx / d * pu; M.pos.z += dz / d * pu; } }
  // adım evresi
  M.phPrev = M.ph;
  const stepL = H * (M.crawl ? .22 : .42 + .2 * M.runK);
  if (M.crawl && M.sp > 1) { M.crT = (M.crT || 0) - dt; if (M.crT <= 0) { M.crT = .35; const f2 = TV[2].set(Math.sin(M.h), 0, Math.cos(M.h)); clearPeople(M.pos.x + f2.x * H * .3, M.pos.z + f2.z * H * .3, H * .42); } }
  M.ph += (M.fly ? 0 : (M.sp / stepL) * PI + Math.abs(M.turn || 0) * (M.sp < 1 ? 1.4 : 0)) * dt;
  const a = M.phPrev % TAU, b = M.ph % TAU;
  if (!M.fly && (M.sp > 1 || Math.abs(M.turn || 0) > .3)) { if (a < PI / 2 && b >= PI / 2 || (a > b && b >= PI / 2)) footDown(M, 0); if (a < 3 * PI / 2 && b >= 3 * PI / 2 || (a > b && b >= 3 * PI / 2 && a < 3 * PI / 2)) footDown(M, 1); }
}

/* ---------- 🕺 poz üretimi ---------- */
function armAim(M, s, target, out) {   // omzu hedef noktaya çevir (dirsek düz)
  const A = M.J.arm[s]; const sp = A.sh.getWorldPosition(TV[0]); const d = TV[1].subVectors(target, sp).normalize();
  M.J.chest.getWorldQuaternion(TQ); d.applyQuaternion(TQ.invert());
  const dx = s ? -d.x : d.x; out.sa = Math.asin(clamp(dx, -1, 1)); out.sf = -Math.atan2(-d.z, -d.y); return out;
}
const AO = { sa: 0, sf: 0 };
function headLook(M, P, yawW, pitch) {   // dünya yönünde bak (boyun + kafa paylaşır)
  const rel = clamp(wrap(yawW - M.h - P.hry - P.sy - P.cy), -1.25, 1.25), pr = clamp(pitch, -.6, .75);
  M.look.sT -= .016; if (M.look.sT <= 0) { M.look.sT = 1 + Math.random() * 2.5; M.look.sy = rnd(-.06, .06); M.look.sp = rnd(-.04, .04); }
  P.ny += rel * .38; P.ey += rel * .62 + M.look.sy; P.nx += pr * .3; P.ex += pr * .7 + M.look.sp;
}
function kneel(M, P, kk) {   // sol ayak önde yerde, sağ diz yerde (ayaklar zemine oturur)
  const fem = M.B.fem; P.hy += (fem ? -2.66 : -2.47) * kk;
  P.llf += 1.35 * kk; P.llk += (fem ? .56 : .63) * kk; P.lln += (fem ? .55 : .72) * kk; P.lla += .06 * kk;
  P.rlf += .04 * kk; P.rlk += 1.52 * kk; P.rln -= .95 * kk; P.rla += .05 * kk;
}
function pose(M, dt) {
  const P = M.tg; for (const k of PK) P[k] = REST[k];
  const t = G.elapsed, fem = M.B.fem, ph = M.ph, run = M.runK, sp = M.sp, H = M.H;
  const mvK = clamp(sp / (H * .3), 0, 1.6);
  M.rate = 8;
  // nefes / bekleme
  P.cx += Math.sin(t * 1.3) * .015; P.lsa += Math.sin(t * 1.3) * .01; P.rsa += Math.sin(t * 1.3) * .01;
  for (let f = 0; f < 4; f++) { P['lc' + f] += Math.sin(t * 1.7 + f) * .04; P['rc' + f] += Math.sin(t * 1.9 + f * 1.3) * .04; }
  if (!M.fly && sp < 1) { const w = Math.sin(t * .45); P.hx += w * .06; P.hrz += w * .03; P.llk += Math.max(0, -w) * .08; P.rlk += Math.max(0, w) * .08; if (fem) { P.hrz += w * .02; P.rla += .03; P.lla += .03; } }
  // yürüme / koşu
  if (!M.fly && (sp > .5 || Math.abs(M.turn || 0) > .3)) {
    const A = lerp(.42, .82, run) * Math.min(1, mvK + .25), Bk = lerp(.85, 1.55, run), s1 = Math.sin(ph), c1 = Math.cos(ph);
    P.llf += A * s1; P.rlf -= A * s1;
    P.llk += .08 + Bk * Math.max(0, c1) * Math.min(1, mvK + .3); P.rlk += .08 + Bk * Math.max(0, -c1) * Math.min(1, mvK + .3);
    P.lln += -A * s1 * .25 + Math.max(0, c1) * .2; P.rln += A * s1 * .25 + Math.max(0, -c1) * .2;
    P.hy += (-.06 - .07 * Math.cos(2 * (ph - PI / 2))) * (1 + run);
    P.hry += .1 * s1 * (fem ? 1.4 : 1); P.cy -= .13 * s1 * (fem ? 1.1 : 1) + run * .08 * s1; if (fem) P.hrz += .055 * s1;
    P.lsf += -lerp(.4, 1.0, run) * A * 1.4 * s1; P.rsf += lerp(.4, 1.0, run) * A * 1.4 * s1;
    P.le += lerp(.15, 1.3, run) + Math.max(0, -s1) * .2; P.re += lerp(.15, 1.3, run) + Math.max(0, s1) * .2;
    P.sx += run * .22; P.cx += run * .08; P.ex -= run * .2;
    if (run > .5) { for (let f = 0; f < 5; f++) { P['lc' + f] = .9; P['rc' + f] = .9; } }
  }
  // uçuş
  if (M.fly || M.flyK > 0) {
    const fk = M.fly ? 1 : M.flyK, fw = clamp(M.fwdK || 0, 0, 1.6);
    P.tx += fk * (fw * .75); P.tz += fk * (M.bank || 0);
    P.llf += fk * (.05 - fw * .1); P.rlf += fk * (.12 - fw * .1); P.llk += fk * (.25 - fw * .12); P.rlk += fk * (.4 - fw * .2); P.lln -= fk * .35; P.rln -= fk * .35; P.lla -= .03 * fk; P.rla -= .03 * fk;
    if (fw > .9) { P.rsf += fk * 2.9; P.re -= .2; P.rsa -= .05; for (let f = 0; f < 5; f++) P['rc' + f] = 1; P.lsf -= fk * .5; P.lsa += fk * .2; P.ex -= fk * .55; P.lwt += PI / 2 * fk; }
    else { P.lsa += fk * .55; P.rsa += fk * .55; P.lsf += fk * .25; P.rsf += fk * .25; P.le += .3 * fk; P.re += .3 * fk; P.lwf -= .6 * fk; P.rwf -= .6 * fk; P.lwt += PI / 2 * fk; P.rwt += PI / 2 * fk; for (let f = 0; f < 4; f++) { P['lc' + f] = .12; P['rc' + f] = .12; } }
    P.ff = fk; P.fh = fk * (fw > .9 ? .6 : 1);
    if (M.dive) { P.tx = .2; P.llk += .5; P.rlk += .5; P.lsa += .4; P.rsa += .4; }
  }
  // süper mod: boks duruşu, kollar şişkin
  if (M.sup > 0 && !M.fly) {
    P.sw = 1; P.vent = 1; const bob = Math.sin(t * 7.5);
    P.hy += -.32 + bob * .06; P.llf += .25; P.rlf -= .15; P.llk += .45; P.rlk += .5; P.lln += .1; P.hry -= .25; P.cy += .12; P.sx += .12;
    P.lsf += 1.05; P.lsa += .18; P.le += 2.15; P.lwf -= .3; P.rsf += .95; P.rsa += .22; P.re += 2.25; P.rwf -= .3; P.ex += .15;
    for (let f = 0; f < 5; f++) { P['lc' + f] = 1; P['rc' + f] = 1; }
    P.lwt += .3; P.rwt += .3; M.rate = 12;
  } else P.vent = M.downT > 0 ? .6 : 0;
  // 🪑 oturma / 🕺 dans (güç menüsü)
  M.sitK = lerp(M.sitK || 0, M.sit && !M.fly ? 1 : 0, 1 - Math.exp(-3 * dt));
  if (M.sitK > .01) { const k2 = M.sitK; P.hy -= 4.0 * k2; P.llf += 1.45 * k2; P.rlf += 1.45 * k2; P.llk += .3 * k2; P.rlk += .3 * k2; P.lla += .12 * k2; P.rla += .12 * k2; P.lsf -= .5 * k2; P.rsf -= .5 * k2; P.lsa += .3 * k2; P.rsa += .3 * k2; P.le += .15 * k2; P.re += .15 * k2; P.sx -= .2 * k2; M.rate = Math.min(M.rate, 6); }
  if (M.dance && !M.fly) { const b = Math.sin(t * 6.2), c2 = Math.cos(t * 3.1); P.hx += b * .5; P.hrz += b * .07; P.hry += c2 * .2; P.hy -= .35 + Math.abs(b) * .25; P.llk += .3 + Math.max(0, b) * .4; P.rlk += .3 + Math.max(0, -b) * .4;
    P.lsf += 1.3 + b * 1.1; P.rsf += 1.3 - b * 1.1; P.lsa += .5; P.rsa += .5; P.le += .9; P.re += .9; P.cy += c2 * .25; P.ez = b * .15; M.rate = 12; if (((t * 2) | 0) !== M.danceN) { M.danceN = (t * 2) | 0; if (M.danceN % 4 === 0) snd('guitar', { gain: .5, at: M.pos }); } }
  if (VR.m && M === MK.pilot) vrPose(M, P);   // 🎮 VR: eller / ayaklar hedefe
  if (CAR.M === M) carryPose(M, P); twinPose(M, P); if (M.atk) atkPose(M, P); if (M.st === 'board') shoulderPose(M, P); if (M.pin) pinchPose(M, P); else if (M.rm && M.st === 'bot' && !M.cmd) roamPose(M, P);
  if (M.fuseK || (M.act && M.act.k === 'nova')) fusePose(M, P);   // ✨ birleşme · 🌟 nova
  if (M.B && M.B.kat) katPose(M, P);   // 🗡️ katana tutuş / çekiş / kesik  ·  🤲 taşıma · ⚡ çift lazer
  // eylemler
  const A = M.act;
  if (A) {
    const u = A.t / A.d;
    if (A.k === 'punch') { M.rate = 26; const s = A.side, p = s ? 'r' : 'l', o = s ? 'l' : 'r', sg = s ? 1 : -1;
      const wind = u < .28 ? ss(u / .28) : 0, str = u < .28 ? 0 : u < .55 ? ss((u - .28) / .27) : 1 - ss((u - .55) / .45);
      if (A.kind === 'hook') { P[p + 'sf'] += .9 + str * .5; P[p + 'sa'] += .5 + str * .9; P[p + 'e'] = 1.7; P.cy += sg * (wind * .4 - str * .8); }
      else if (A.kind === 'upper') { P[p + 'sf'] += -.3 * wind + str * 2.2; P[p + 'e'] = 1.9 - str * .6; P.hy -= wind * .5 - str * .3; P.cy += sg * (-str * .35); P.tx -= str * .1; }
      else { P[p + 'sf'] += -.2 * wind + str * 1.55; P[p + 'sa'] += .08; P[p + 'e'] = lerp(2.2, .08, str) * (1 - wind * .1) + wind * .3; P[p + 'wf'] = 0; P.cy += sg * (wind * .35 - str * .55); P.sy += sg * (-str * .2); P.hry += sg * -str * .15; }
      for (let f = 0; f < 5; f++) P[p + 'c' + f] = 1;
      if (M.sup <= 0) { P[o + 'sf'] += .8; P[o + 'e'] = 2.0; for (let f = 0; f < 5; f++) P[o + 'c' + f] = 1; }
      P.llf += .15; P.rlf -= .1; P.llk += .15; P.rlk += .2; P.sx += str * .08;
    } else if (A.k === 'stomp') { M.rate = 18;
      const up = u < .42 ? ss(u / .42) : 0, sl = u >= .42 ? (u < .55 ? 1 - ss((u - .42) / .13) * .9 : .1 * (1 - (u - .55) / .45)) : 0, k2 = up || sl;
      P.rlf += 1.45 * k2; P.rlk += 1.6 * k2; P.rln += .4 * k2; P.llk += .25 + (u > .45 ? .3 * (1 - u) : 0); P.hy -= u > .45 ? .5 * (1 - u) : 0;
      P.lsa += .7; P.rsa += .7; P.lsf += .3; P.rsf += .3; P.le += .5; P.re += .5; P.sx -= .08 * up; P.ex += .3;
      for (let f = 0; f < 5; f++) { P['lc' + f] = .95; P['rc' + f] = .95; }
    } else if (A.k === 'land') { M.rate = u < .1 ? 30 : 7;
      const up = u > .7 ? ss((u - .7) / .3) : 0, kk = 1 - up;
      kneel(M, P, kk); P.sx += .62 * kk; P.cx += .3 * kk; P.ex += .5 * kk - (u > .5 && u < .7 ? .95 * ss((u - .5) / .2) : u >= .7 ? .45 * kk : 0);   // diz çöker, yere bakar, sonra başını kaldırır
      { const f = TV[6].set(Math.sin(M.h), 0, Math.cos(M.h)), r = TV[7].set(-Math.cos(M.h), 0, Math.sin(M.h)), tp = TV[5].copy(M.pos).addScaledVector(f, M.H * .2).addScaledVector(r, M.H * .09); tp.y = M.pos.y - M.H * .05; armAim(M, 1, tp, AO);
        P.rsf = lerp(P.rsf, AO.sf, kk); P.rsa = lerp(P.rsa, AO.sa, kk); P.re = lerp(P.re, .1, kk); P.rwf += .3 * kk; for (let f2 = 0; f2 < 5; f2++) P['rc' + f2] = lerp(P['rc' + f2], 1, kk); }   // sağ yumruk yerde
      P.lsf -= .65 * kk; P.lsa += .55 * kk; P.le += .35 * kk; for (let f = 0; f < 4; f++) P['lc' + f] = lerp(P['lc' + f], .15, kk);   // sol kol geride, açık
      P.ff = u < .12 ? 1 - u / .12 : 0;
    } else if (A.k === 'grab') { M.rate = 9;
      const r = u < .45 ? ss(u / .45) : u < .62 ? 1 : 1 - ss((u - .62) / .38), cl = A.took ? .85 : 0;
      P.hy -= 2.0 * r; P.sx += .7 * r; P.cx += .25 * r; P.llf += 1.0 * r; P.llk += 1.6 * r; P.rlf += 1.0 * r; P.rlk += 1.6 * r; P.lln += .5 * r; P.rln += .5 * r; P.lla += .2 * r; P.rla += .2 * r;
      if (A.at) { armAim(M, 1, A.at, AO); P.rsf = lerp(P.rsf, AO.sf, r); P.rsa = lerp(P.rsa, AO.sa, r); P.re = lerp(P.re, .05, r); }
      P.rwt += -PI / 2 * r * 0; for (let f = 0; f < 5; f++) P['rc' + f] = lerp(.05, cl || .05, Math.min(1, r * 1.2)) + (A.took ? .8 : 0) * (1 - r) * 0;
      if (A.took) for (let f = 0; f < 5; f++) P['rc' + f] = .82;
      P.lsf += .3 * r; P.le += .5; P.ex += .45 * r;
    } else if (A.k === 'throw') { M.rate = 20; const w = u < .38 ? ss(u / .38) : 0, f2 = u >= .38 ? (u < .6 ? ss((u - .38) / .22) : 1 - ss((u - .6) / .4)) : 0;
      P.rsf += -1.2 * w + 2.1 * f2; P.rsa += .35 * w; P.re += 1.4 * w + .1; P.cy += .55 * w - .7 * f2; P.sy += .15 * w - .25 * f2; P.llf += .4 * f2; P.rlf -= .3 * f2; P.tx += .12 * f2;
      for (let f = 0; f < 5; f++) P['rc' + f] = f2 > .3 ? .1 : .85; P.lsf += .5 * w; P.lsa += .4;
    } else if (A.k === 'superOn') { M.rate = 10; const k2 = Math.sin(Math.min(1, u) * PI);
      P.lsa += .9 * k2; P.rsa += .9 * k2; P.le += 1.9 * k2; P.re += 1.9 * k2; P.lsf += .3 * k2; P.rsf += .3 * k2; for (let f = 0; f < 5; f++) { P['lc' + f] = 1; P['rc' + f] = 1; } P.ex -= .45 * k2; P.cx -= .12 * k2; P.hy -= .4 * k2; P.llk += .5 * k2; P.rlk += .5 * k2; P.lla += .15; P.rla += .15;
    } else if (A.k === 'launch') { M.rate = 20; const c = u < .6 ? ss(u / .6) : 1 - ss((u - .6) / .4); P.hy -= 1.05 * c; P.llk += 1.2 * c; P.rlk += 1.2 * c; P.llf += .6 * c; P.rlf += .6 * c; P.lln += .6 * c; P.rln += .6 * c; P.sx += .25 * c; P.lsf -= .6 * c; P.rsf -= .6 * c; P.ff = u > .5 ? 1 : 0; }
    else if (A.k === 'hurt') { M.rate = 22; const k2 = Math.sin(u * PI); P.sx -= .25 * k2; P.ex -= .4 * k2; P.lsa += .5 * k2; P.rsa += .5 * k2; P.hy -= .3 * k2; }
    else if (A.k === 'roar') { M.rate = 14; const k2 = Math.sin(Math.min(1, u * 1.15) * PI); P.ex -= .5 * k2; P.cx -= .18 * k2; P.sx -= .12 * k2; P.lsa += .95 * k2; P.rsa += .95 * k2; P.lsf += .35 * k2; P.rsf += .35 * k2; P.le += 1.25 * k2; P.re += 1.25 * k2; for (let f = 0; f < 5; f++) { P['lc' + f] = 1; P['rc' + f] = 1; } P.hy -= .35 * k2; P.llk += .25 * k2; P.rlk += .25 * k2; P.lla += .1 * k2; P.rla += .1 * k2; }
    else if (A.k === 'clap') { M.rate = 20; const open = u < .45 ? 1 - ss(u / .45) : ss((u - .45) / .55) * .6, k2 = Math.sin(Math.min(1, u * 1.1) * PI * .5 + .3); P.lsf += 1.45 * k2; P.rsf += 1.45 * k2; P.lsa += -.15 + 1.1 * open; P.rsa += -.15 + 1.1 * open; P.le += .25; P.re += .25; P.cx += .1; P.lwt += PI / 2; P.rwt += PI / 2; for (let f = 0; f < 5; f++) { P['lc' + f] = .05; P['rc' + f] = .05; } }
    else if (A.k === 'fire') { M.rate = 12; const k2 = u < .15 ? ss(u / .15) : u > .9 ? 1 - ss((u - .9) / .1) : 1; P.cx += .18 * k2; P.ex += .05 * k2; P.lsf -= .5 * k2; P.rsf -= .5 * k2; P.lsa += .35 * k2; P.rsa += .35 * k2; P.le += .4 * k2; P.re += .4 * k2; P.hy -= .35 * k2; P.llf += .35 * k2; P.rlf -= .2 * k2; P.llk += .35 * k2; P.rlk += .2 * k2; }
    else if (A.k === 'quake') { M.rate = u > .5 && u < .62 ? 30 : 12; const cr = u < .3 ? ss(u / .3) : 0, up = u >= .3 && u < .5 ? ss((u - .3) / .2) : u >= .5 && u < .6 ? 1 - ss((u - .5) / .1) : 0, sl = u >= .58 ? 1 - ss((u - .58) / .42) : 0;
      P.hy += -1.6 * cr + 2.6 * up - 1.4 * sl; P.llk += 1.3 * cr + .9 * sl; P.rlk += 1.3 * cr + .9 * sl; P.llf += .7 * cr + .5 * sl; P.rlf += .7 * cr + .5 * sl; P.lsf += 2.6 * up + .4 * sl; P.rsf += 2.6 * up + .4 * sl; P.le += .3; P.re += .3; P.sx += .35 * cr + .4 * sl; for (let f = 0; f < 5; f++) { P['lc' + f] = 1; P['rc' + f] = 1; } }
    else if (A.k === 'eat') { M.rate = 10; const k2 = u < .2 ? ss(u / .2) : u > .85 ? 1 - ss((u - .85) / .15) : 1, mp = TV[5].copy(M.J.eye.position).addScaledVector(UP, -M.vs * .07).addScaledVector(TV[6].set(Math.sin(M.h), 0, Math.cos(M.h)), M.vs * .1); armAim(M, 1, mp, AO);
      P.rsf = lerp(P.rsf, AO.sf, k2); P.rsa = lerp(P.rsa, AO.sa, k2); P.re = lerp(P.re, 1.9, k2); for (let f = 0; f < 5; f++) P['rc' + f] = lerp(P['rc' + f], .75, k2); P.lsa += .3; P.le += .9; P.ex += .1 * k2; }
    else if (A.k === 'laugh') { M.rate = 16; const k2 = Math.sin(Math.min(1, u * 1.05) * PI), b = Math.sin(t * 17); P.lsf += .55 * k2; P.rsf += .55 * k2; P.le += 1.6 * k2; P.re += 1.6 * k2; P.lsa += .2 * k2; P.rsa += .2 * k2; P.ex -= (.4 + b * .07) * k2; P.cx -= (.12 + b * .05) * k2; P.cy += Math.sin(t * 8) * .1 * k2; P.hy += Math.abs(b) * .12 * k2; }
    else if (A.k === 'shout') { M.rate = 14; const k2 = Math.sin(Math.min(1, u * 1.05) * PI); P.lsf += 2.0 * k2; P.rsf += 2.0 * k2; P.le += 2.15 * k2; P.re += 2.15 * k2; P.lsa -= .05 * k2; P.rsa -= .05 * k2; P.ex -= .2 * k2; P.cx -= .08 * k2; for (let f = 0; f < 5; f++) { P['lc' + f] = .4; P['rc' + f] = .4; } }
    else if (A.k === 'flex') { M.rate = 12; const k2 = Math.sin(Math.min(1, u * 1.05) * PI); P.lsa += 1.45 * k2; P.rsa += 1.45 * k2; P.lsf += .25 * k2; P.rsf += .25 * k2; P.le += 2.1 * k2; P.re += 2.1 * k2; for (let f = 0; f < 5; f++) { P['lc' + f] = 1; P['rc' + f] = 1; } P.hy -= .35 * k2; P.lla += .14 * k2; P.rla += .14 * k2; P.llk += .2 * k2; P.rlk += .2 * k2; P.cx -= .1 * k2; P.sw = Math.max(P.sw, .6 * k2); }
  }
  // lazer: sağ işaret parmağı hedefe
  if (M.beam && M.aimP && M.downT <= 0) { armAim(M, 1, M.aimP, AO); P.rsf = AO.sf; P.rsa = AO.sa; P.re = .02; P.rwf = 0; P.rwt = 0; P.rc0 = 0; P.rc1 = P.rc2 = P.rc3 = 1; P.rc4 = .9; P.cy -= .15; P.lsf += .5; P.le += 1.2; for (let f = 0; f < 5; f++) P['lc' + f] = 1; M.rate = Math.max(M.rate, 16); }
  // biniş / avuç
  const st = M.st;
  if (st === 'offer' || (st === 'board' && M.bd && M.bd.ph === 0) || st === 'exit') {
    const kk = st === 'board' ? 1 - ss(M.bd.t / 1.3) : st === 'exit' ? M.exK || 0 : Math.min(1, M.stT / 1.2);
    kneel(M, P, kk); P.sx += .7 * kk; P.cx += .38 * kk;
    { const f = TV[6].set(Math.sin(M.h), 0, Math.cos(M.h)), r = TV[7].set(-Math.cos(M.h), 0, Math.sin(M.h)), tp = TV[5].copy(M.pos).addScaledVector(f, M.H * .3).addScaledVector(r, M.H * .12); tp.y = M.pos.y - M.H * .06; armAim(M, 1, tp, AO);
      P.rsf = lerp(P.rsf, AO.sf, kk); P.rsa = lerp(P.rsa, AO.sa, kk); P.re = lerp(P.re, .06, kk); P.rst += MK.tw1 * kk; P.rwt += MK.tw2 * kk; P.rwa += MK.tw3 * kk; P.rwf += MK.tw4 * kk; for (let f2 = 0; f2 < 5; f2++) P['rc' + f2] = lerp(P['rc' + f2], .04, kk); }
    P.lsf += .35 * kk; P.le += .6 * kk; P.ex += .35 * kk; M.rate = 6;
  }
  if (st === 'board' && M.bd && M.bd.ph >= 1 || (st === 'board' && M.bd && M.bd.ph === 0)) {
    const kk = M.bd.ph === 0 ? ss(M.bd.t / 1.3) : 1;
    P.rsa = lerp(P.rsa, PI / 2 - .05, kk); P.rsf = lerp(P.rsf, .12, kk); P.re = lerp(P.re, .04, kk); P.rwt = lerp(P.rwt, PI, kk); P.rwf = lerp(P.rwf, .1, kk); for (let f = 0; f < 5; f++) P['rc' + f] = lerp(P['rc' + f], .08, kk);
    P.visor = M.bd.ph >= 2 ? 1 : 0;
  }
  if (st === 'exit') P.visor = 1;
  // hasarlı: diz çöker
  if (M.downT > 0) { kneel(M, P, 1); P.sx += .6; P.cx += .2; P.ex += .6; P.lsa += .3; P.rsa += .3; P.lsf += .5; P.rsf += .5; P.le += .4; P.re += .4; M.rate = 5; }
  // kafa: bakış
  let ly = M.h, lp = 0;
  if (M.crawl || M.crawlK > 0) crawlPose(M, P, dt);   // 🐊 sürünme
  if (MK.pilot === M && st === 'pilot') { ly = G.yaw + PI; lp = G.pitch * .9; if (MK.fp) lp = G.pitch; }
  else if (M.beam && M.aimP) { ly = Math.atan2(M.aimP.x - M.pos.x, M.aimP.z - M.pos.z); lp = .25; }
  else if (M.tgt && (M.enemy || MK.bot)) { const tp = M.tgt.p; ly = Math.atan2(tp.x - M.pos.x, tp.z - M.pos.z); const hd = (M.pos.y + M.H * .92) - (tp.y + M.tgt.h * .7), dd = Math.hypot(tp.x - M.pos.x, tp.z - M.pos.z) || 1; lp = Math.atan2(hd, dd); }
  else if (M.pin) { const p = G.player.position; ly = Math.atan2(p.x - M.pos.x, p.z - M.pos.z); lp = Math.atan2(M.pos.y + M.H * .92 - p.y, Math.hypot(p.x - M.pos.x, p.z - M.pos.z) || 1); }
  else if (M.rm && M.rm.look && st === 'bot' && !M.cmd) { const q = M.rm.look; ly = Math.atan2(q.x - M.pos.x, q.z - M.pos.z); lp = Math.atan2(M.pos.y + M.H * .92 - q.y, Math.hypot(q.x - M.pos.x, q.z - M.pos.z) || 1); }
  else if (st === 'board' && M.bd) { const p = G.player.position; ly = Math.atan2(p.x - M.pos.x, p.z - M.pos.z); const hd = (M.pos.y + M.H * .92) - p.y; lp = Math.atan2(hd, Math.hypot(p.x - M.pos.x, p.z - M.pos.z) || 1); }
  else { const p = G.player.position, dd = Math.hypot(p.x - M.pos.x, p.z - M.pos.z); if (dd < M.H * 5) { ly = Math.atan2(p.x - M.pos.x, p.z - M.pos.z); lp = Math.atan2(M.pos.y + M.H * .9 - p.y, dd || 1); } else ly = M.h + Math.sin(t * .3 + M.H) * .5; }
  if (!(A && A.k === 'land' && A.t / A.d < .5) && !(M.downT > 0)) headLook(M, P, ly, lp);
}
function smooth(M, dt) {
  const P = M.P, tg = M.tg, a = 1 - Math.exp(-M.rate * dt), af = 1 - Math.exp(-Math.max(M.rate, 14) * 1.4 * dt);
  for (const k of PK) P[k] += (tg[k] - P[k]) * (FAST.has(k) || k[1] === 'c' ? af : a);
}
function apply(M) {
  const P = M.P, J = M.J, B = M.B;
  J.tilt.rotation.set(P.tx, 0, P.tz); J.hips.position.set(P.hx, P.hy, P.hz); J.hips.rotation.set(P.hrx, P.hry, P.hrz);
  J.waist.rotation.set(P.sx, P.sy, P.sz); J.chest.rotation.set(P.cx, P.cy, P.cz); J.neck.rotation.set(P.nx, P.ny, 0); J.head.rotation.set(P.ex, P.ey, P.ez);
  for (const s of [0, 1]) {
    const A = J.arm[s], p = s ? 'r' : 'l', m = s ? -1 : 1;
    A.sh.rotation.set(-P[p + 'sf'], m * P[p + 'st'], m * P[p + 'sa']); A.el.rotation.x = -P[p + 'e']; A.wr.rotation.set(-P[p + 'wf'], m * P[p + 'wt'], m * P[p + 'wa']);
    for (let f = 0; f < 4; f++) { const c = P[p + 'c' + f], F = A.f[f]; F[0].rotation.x = -c * 1.3; F[1].rotation.x = -c * 1.6; F[2].rotation.x = -c * 1.2; F[0].rotation.z = (f - 1.5) * .04 * (1 - c) * m; }
    const c4 = P[p + 'c4'], Th = A.th; Th[0].rotation.set(-.25 - c4 * .7, 0, m * (.6 - c4 * .5)); Th[1].rotation.x = -c4 * .8; Th[2].rotation.x = -c4 * .7;
    const L = J.leg[s]; L.hip.rotation.set(-P[p + 'lf'], m * P[p + 'lt'], m * P[p + 'la']); L.kn.rotation.x = P[p + 'lk']; L.an.rotation.x = -P[p + 'ln'];
    const fl = P.ff > .05, fh = P.fh > .05; L.flame.visible = L.flc.visible = fl; A.flame.visible = A.flc.visible = fh;
    if (fl) { const k = P.ff * rnd(.8, 1.15); L.flame.scale.set(.3, 1.1 * k, .3); L.flame.position.y = -.55 * k; L.flc.scale.set(.15, .7 * k, .15); L.flc.position.y = -.35 * k; }
    if (fh) { const k = P.fh * rnd(.8, 1.15); A.flame.scale.set(.16, .9 * k, .16); A.flame.position.z = .1 + .45 * k; A.flc.scale.set(.08, .55 * k, .08); A.flc.position.z = .1 + .28 * k; }
  }
  const sw = P.sw; for (const e of B.SW) { const k = 1 + sw * e.k; e.o.scale.set(e.sx * k, e.sy * (1 + sw * e.k * .25), e.sz * k); }
  for (const v of J.vents) { v.v.position.y = 1.05 + P.vent * .25; v.v.rotation.x = -P.vent * .6; v.vn.material.emissiveIntensity = 2.4 + P.vent * 3; }
  J.visor.rotation.x = -P.visor * 1.25;
  const pulse = 2.2 + Math.sin(G.elapsed * 3) * .4 + sw * 2.5 + (M.hitT > 0 ? 3 : 0); M.m.ne.emissiveIntensity = pulse; M.m.ne2.emissiveIntensity = pulse * .95;
  M.m.eye.emissiveIntensity = M.downT > 0 ? (Math.random() < .3 ? .2 : 1.5) : 3 + Math.sin(G.elapsed * 9) * .3;
}

/* ---------- 🚶 biniş / iniş ---------- */
function boardStart(M) {
  if (MK.pilot || MK.boarding || M.enemy || M.downT > 0 || M.st === 'arrive' || M.st === 'landing') return;
  try { if (G.RIDE && G.RIDE.on && G.rideExit) G.rideExit(); } catch (e) {}
  if (G.giant) { say(adT('🦖 Önce dev modunu kapat (B), sonra bin'), 2); return; }
  M.st = 'board'; M.stT = 0; M.bd = { ph: M.kind === 'hum' ? 0 : 'v', t: 0, s: 0, from: G.player.position.clone() }; G.RACE_LOCK = true; MK.boarding = M;
  if (M.kind !== 'hum') { snd('door', { gain: .8 }); return; }
  if (M.vrm) platOn(M);
  say(adT('🤖 Avucuna çıktın — kolundan kafasına yürüyorsun…'), 2.2); snd('roboarm', { open: true, gain: .8 });
}
function platOn(M) { if (M.plat) return; M.plat = { x: 0, z: 0, r: 1.3, h: 0, top: 0, stand: true, y0: 0, tb: 0, pass: false, mkPlat: true }; try { G.obstacles.push(M.plat); } catch (e) {} platUpd(M); }
function platOff(M) { if (!M.plat) return; try { const i = G.obstacles.indexOf(M.plat); if (i >= 0) G.obstacles.splice(i, 1); } catch (e) {} M.plat = null; }
function platUpd(M) { const P = G.player.position, o = M.plat; o.x = P.x; o.z = P.z; o.h = o.top = P.y; }
const PATH = [];
function boardPath(M) {   // avuç → bilek → dirsek → omuz → boyun → kafa (kokpit)
  const A = M.J.arm[1], S = M.S, up = TV[0].set(0, 1, 0); PATH.length = 0;
  const pp = A.palm.getWorldPosition(new V3()); pp.y += S * .05; PATH.push(pp);
  PATH.push(A.wr.getWorldPosition(new V3()).addScaledVector(up, S * .24));
  PATH.push(A.el.getWorldPosition(new V3()).addScaledVector(up, S * .27));
  if (M.vrm) { PATH.push(M.J.ride.position.clone()); return PATH; }
  PATH.push(A.sh.getWorldPosition(new V3()).addScaledVector(up, S * .62));
  PATH.push(M.J.neck.getWorldPosition(new V3()).addScaledVector(up, S * .2));
  PATH.push(M.J.cockpit.getWorldPosition(new V3()).addScaledVector(up, -S * .25));
  return PATH;
}
function boardTick(M, dt) {
  const b = M.bd; b.t += dt; const pl = G.player;
  if (b.ph === 'v') { const e = M.J.eye.getWorldPosition(TV[0]), u = Math.min(1, b.t / .9); pl.position.lerpVectors(b.from, e, u); pl.position.y += Math.sin(u * PI) * M.H * .3; G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; if (u >= 1) { G.charHolder.visible = false; enterPilot(M); } return; }
  if (b.ph === 0) { const pp = M.J.arm[1].palm.getWorldPosition(TV[0]); pl.position.set(pp.x, pp.y + M.S * .05, pp.z); G.vel.set(0, 0, 0); if (b.t > 1.35) { b.ph = 1; b.t = 0; b.s = 0; } }
  else if (b.ph === 1 || b.ph === 2) {
    const L = boardPath(M); let tot = 0; const seg = []; for (let i = 1; i < L.length; i++) { const l = L[i].distanceTo(L[i - 1]); seg.push(l); tot += l; }
    const v = 4.5 + M.H * .08; b.s = Math.min(tot, b.s + v * dt);
    let s = b.s, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; } const u = clamp(s / (seg[i] || 1), 0, 1);
    const p = TV[1].lerpVectors(L[i], L[i + 1], u); const dx = L[i + 1].x - L[i].x, dz = L[i + 1].z - L[i].z, dl = Math.hypot(dx, dz) || 1;
    pl.position.copy(p); G.vel.set(dx / dl * v * .9, 0, dz / dl * v * .9); try { G.facing = Math.atan2(dx, dz); } catch (e) {}
    if (i >= 3 && b.ph === 1) { b.ph = 2; snd('door', { gain: .8 }); }
    if (b.s >= tot - .05) { b.ph = 3; b.t = 0; G.vel.set(0, 0, 0); if (!M.vrm) G.charHolder.visible = false; snd('roboarm', { gain: .7 }); }
  } else if (b.ph === 3) { if (M.vrm) pl.position.copy(M.J.ride.position); if (b.t > .7) enterPilot(M); }
  G.vy = 0; G.onGround = true;
}
function enterPilot(M) {
  M.st = 'pilot'; M.bd = null; MK.pilot = M; MK.boarding = null; G.RACE_LOCK = true; G.charHolder.visible = !!(M.vrm || M.shoulder); document.body.classList.remove('mechCine'); if (M.vrm) platOn(M);
  MK.prevDist = G.dist; G.dist = 6; G.yaw = M.h + PI; G.pitch = .22; MK.beamHeld = false;
  snd('magic', { gain: .8 }); snd('robostep', { gain: .6 });
  if (roomCan(M) && !M.shoulder) { roomEnter(M); MK.cmode = 1; MK.fp = false; }   // 🛋️ gerçek kokpit odası: koltukta otur, ön camdan sür
  if (M.t.sari && G.touchMode) say(adT('🤖 Robot oldun! 🦖 Güçler: bütün hareketler'), 2.6); else say(keysText(M), 6);
  hudSync();
}
const KEYS = {
  hum: 'WASD yürü · Shift yıkım koşusu · Sol tık / F yumruk · Sağ tık parmak lazeri · Q tepin · E altındaki her şeyi al / fırlat · Space uç (C alçal) · G havalı iniş · R süper · U 🦖 dev güçleri (T kükre, J alkış, B ateş, K deprem, N süper zıplama, L otur, V dans, P poz, Y kahkaha, O seslen, 1-3 ye, +/− boy) · 5 ⚔️ saldır (küçük düşmanı ayağıyla ezer) · I 🚀 füze · Z 🦾 8 sırt kolu · 4 ⚡ çift lazer · M 🎮 VR el → 🧍 VR 2 → 🥽 VR 3 · ` / F4 1. şahıs · X koltuktan kalk (kokpit odasında gez, meka otomatikte) · 🚪 İn: mekadan in · 6 🗡️ katana · 7 🐊 sürün · 8 🎥 kamera türü · 9 🚪 içeri / omza · 0 👥 dostlar omza',
  sari: '0 🚐 sürüş modu · 9 🛞 biçim al · X ✈️ uçur · WASD yürü · Shift yıkım koşusu · Sol tık / F yumruk · Sağ tık lazer · Q tepin · E al / fırlat · Space uç (C alçal) · G havalı iniş · R süper · U 🦖 bütün güçler · 5 ⚔️ saldır · I 🚀 füze · Z 🦾 sırt kolları · 4 ⚡ çift lazer · 6 🗡️ katana · 7 🐊 sürün · 8 🎥 kamera · M 🎮 VR',
  spider: 'WASD yürü · Shift hızlı · Sol tık (basılı) plazma topu · Sağ tık lazer · Q hedefe sıçra-ez · Space zıpla · 5 ⚔️ saldır · ` / F4 kokpit · X in',
  walker: 'WASD yürü · Shift hızlı · Sol tık güdümlü füze yağmuru · Sağ tık (basılı) seri plazma · Q şok dalgası · Space jet zıplama · 5 ⚔️ saldır · ` / F4 kokpit · X in',
  tank: 'WASD sür · Shift hızlı · Sol tık dev top mermisi · Sağ tık (basılı) plazma püskürtme · Q ezerek hücum · 5 ⚔️ saldır · ` / F4 kokpit · X in',
  gunship: 'WASD uç · Space yüksel · C alçal · Shift hızlı · Sol tık roket · Sağ tık karın lazeri · Q bomba halısı · 5 ⚔️ saldır · ` / F4 kokpit · X in',
};
const keysOf = M => adT(M.t.sari ? KEYS.sari : KEYS[M.kind] || KEYS.hum), keysText = M => '🤖 ' + tn(M.t) + ': ' + keysOf(M);
function exitMech(M) {
  if (M.kind !== 'hum' && M.st === 'pilot') { const a = M.h + PI / 2, r = M.H * (M.t.rad || .3) + 4, x = M.pos.x + Math.sin(a) * r, z = M.pos.z + Math.cos(a) * r; forceOut(M); G.player.position.set(x, gnd(x, z) + .5, z); M.st = 'bot'; MK.beamHeld = MK.lmb = false; M.beam = false; say(adT('🤖 İndin · meka seni takip ediyor'), 1.6); return; }
  if (M.st !== 'pilot' || M.fly) { if (M.fly) say(adT('🛬 Önce yere in (C ya da G)'), 1.4); return; }
  M.st = 'exit'; M.stT = 0; M.exK = 0; MK.beamHeld = false; M.beam = false; if (M.sup > 0) M.sup = 0; snd('door', { gain: .8 });
}
function exitTick(M, dt) {
  M.stT += dt; M.exK = Math.min(1, M.stT / 1.1);
  if (M.stT > 1.25 && !M.exOut) { M.exOut = true; const pp = M.J.arm[1].palm.getWorldPosition(TV[0]); G.player.position.set(pp.x, pp.y + M.S * .05, pp.z); G.charHolder.visible = true; snd('jump', { gain: .6 }); }
  if (M.exOut) { const pp = M.J.arm[1].palm.getWorldPosition(TV[0]); const f = TV[1].set(Math.sin(M.h), 0, Math.cos(M.h)); const u = clamp((M.stT - 1.25) / .7, 0, 1);
    const tx = pp.x + f.x * M.S * .9, tz = pp.z + f.z * M.S * .9; G.player.position.set(lerp(pp.x, tx, u), lerp(pp.y, gnd(tx, tz), u) + Math.sin(u * PI) * 1.2, lerp(pp.z, tz, u)); G.vel.set(0, 0, 0); G.vy = 0; }
  if (M.stT > 2.1) { if (ROOM.M === M) roomClear(); forceOut(M); M.st = 'bot'; M.exK = 0; M.exOut = false; M.shoulder = false; M.atk = null; say(adT('🤖 Meka seni uzaktan takip ediyor · 🤖 panelinden çağırabilirsin'), 2.6); }
}
function forceOut(M) {
  platOff(M);
  if (MK.pilot === M) MK.pilot = null; G.RACE_LOCK = !!(MK.cine || MK.boarding);
  G.charHolder.visible = true; if (MK.prevDist != null) { G.dist = MK.prevDist; MK.prevDist = null; } MK.fp = false; MK.zoom = 1; hudSync();
}

/* ---------- 🎬 gökten iniş ara sahnesi ---------- */
function cineStart(M) { MK.cine = { M, t: 0, skip: false, pp: G.player.position.clone() }; G.RACE_LOCK = true; document.body.classList.add('mechCine'); }
function cineEnd() { const C = MK.cine; MK.cine = null; document.body.classList.remove('mechCine'); G.RACE_LOCK = !!(MK.pilot || MK.boarding); if (C && C.M && !C.M.enemy && C.M.st !== 'dead') say(adT('🤖 ' + tn(C.M.t) + (C.M.kind === 'hum' ? ': seni omzuna alacak' : ': E → kokpite gir')), 2.4); }
function arriveTick(M, dt) {
  M.stT += dt; const T1 = M.fast ? 1.4 : 3.2, u = Math.min(1, M.stT / T1), e = (1 - u) * (1 - u);
  M.pos.set(lerp(M.land.x, M.from.x, e), M.land.y + (M.from.y - M.land.y) * e * e * (1 + (1 - u) * .2), lerp(M.land.z, M.from.z, e));
  M.fly = true; M.flyK = 1; M.fwdK = u < .55 ? 1.3 : .2; M.bank = 0; M.vel.set(0, 0, 0);
  if (u > .55) M.P.ff = M.tg.ff = 1;
  if (Math.random() < dt * 30) { const a = M.kind === 'hum' ? M.J.leg[0].sole.getWorldPosition(TV[0]) : TV[0].copy(M.pos); dust(a.x, a.y, a.z, M.S, -2, 0, 0, u > .55 ? M.t.neon : 0xffa040); }
  if (u >= 1) { M.st = 'landing'; M.fly = false; heroImpact(M); M.act.d = M.fast ? 1.6 : 2.6; }
}

/* ---------- 🛠️ İNSANSI OLMAYAN SAVAŞ MEKALARI (özgün tasarımlar) ----------
   🕷️ Örümcek Tank: 6 bacak, plazma topu, lazer, sıçrayıp ezme · 🦿 Topçu Yürüteç: ters dizli 2 bacak, güdümlü füze yağmuru, seri plazma, jet zıplama
   🛡️ Paletli Kolos: tırtıl + taret, dev mermi, plazma püskürtme, ezerek hücum · 🦅 Kartal Savaş Gemisi: uçar, roket, karın lazeri, bomba halısı */
const VT = {
  orumcek: { tr: 'Örümcek Tank', en: 'Spider Tank', ic: '🕷️', H: 26, kind: 'spider', ti: 0x6f7782, dark: 0x16181c, neon: 0x39ff88, neon2: 0xd6ff3a, eye: 0xff2a2a, spd: 1.5, hp: 1500, hgt: .62, rad: .42, camY: .55, desc: '6 bacak · plazma topu · lazer · sıçra-ez' },
  topcu:   { tr: 'Topçu Yürüteç', en: 'Artillery Walker', ic: '🦿', H: 30, kind: 'walker', ti: 0xb08a4a, dark: 0x2a2620, neon: 0xffa31a, neon2: 0xff4d1a, eye: 0xffe14d, spd: 1.0, hp: 1800, hgt: .95, rad: .26, camY: .8, desc: 'Ters dizli · güdümlü füze yağmuru · seri plazma · jet zıplama' },
  kolos:   { tr: 'Paletli Kolos', en: 'Tracked Colossus', ic: '🛡️', H: 24, kind: 'tank', ti: 0x55624a, dark: 0x1b1f17, neon: 0x7dff4d, neon2: 0xfff04d, eye: 0x7dff4d, spd: .85, hp: 2600, hgt: .55, rad: .45, camY: .5, desc: 'Tırtıl · dev top mermisi · plazma püskürtme · ezerek hücum' },
  kartal:  { tr: 'Kartal Savaş Gemisi', en: 'Eagle Gunship', ic: '🦅', H: 22, kind: 'gunship', ti: 0x9aa7b8, dark: 0x1a2230, neon: 0x3ad7ff, neon2: 0xff3a6e, eye: 0x3ad7ff, spd: 1.7, hp: 1300, hgt: .3, rad: .5, camY: .2, desc: 'Uçar · roket · karın lazeri · bomba halısı' },
};
Object.assign(TYPES, VT);
const vseg = () => geo('vseg', () => new T.CylinderGeometry(.5, .42, 1, 14));
function segAt(o, a, b, r) { const d = TV[7].subVectors(b, a), l = d.length() || 1e-4; o.position.addVectors(a, b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); o.scale.set(r * 2, l, r * 2); }
function ik2(Hp, Fp, a, b, bend, out) {   // iki kemikli bacak: diz noktası
  const d = TV[8].subVectors(Fp, Hp), L = clamp(d.length(), .01, a + b - .01); d.normalize();
  const ca = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const n = TV[9].copy(bend).addScaledVector(d, -bend.dot(d)).normalize();
  return out.copy(Hp).addScaledVector(d, a * ca).addScaledVector(n, a * sa);
}
function vbuild(type) {
  const t = TYPES[type], m = mkMats(t), root = new T.Group(), J = { root, legs: [], muz: [], spin: [] }, A = m.ti, A2 = m.ti2, mu = m.mus, N = m.ne, N2 = m.ne2;
  const legG = new T.Group(); J.legG = legG;
  const legMesh = (r1, r2) => { const f = mesh(vseg(), A, legG), s2 = mesh(vseg(), A2, legG), k = mesh(gSph(), m.jt, legG), ft = mesh(gSph(), mu, legG), fr = mesh(tor(.5, .08), N, legG), kn = mesh(tor(.5, .1), N2, legG); f.castShadow = s2.castShadow = true; return { f, s2, k, ft, fr, kn, r1, r2 }; };
  if (t.kind === 'spider') {
    const body = joint(root, 0, 4.4, 0); J.body = body;
    mesh(gSph(), mu, body, 0, 0, -1.8, 4.0, 2.5, 4.8, true); mesh(dome(), A, body, 0, .15, -1.8, 4.3, 2.6, 5.0, true);
    for (let i = 0; i < 3; i++) band(body, N, -.1, .5, .05, 4.1 - i * .9, 4.9 - i * 1.0, 0, -1.8 - i * .2).rotation.x = PI / 2 + .25;
    mesh(gSph(), mu, body, 0, .1, 1.9, 3.4, 2.1, 3.0, true); mesh(dome(), A2, body, 0, .3, 1.9, 3.6, 2.1, 3.2, true);
    for (let i = 0; i < 6; i++) { const a = (i % 3 - 1) * .35, r = i < 3 ? 0 : .35; mesh(gSph(), m.eye, body, Math.sin(a) * 1.2, .2 + r, 3.3 + Math.cos(a) * .05 - r * .3, .32, .32, .32); }
    const tur = joint(body, 0, 1.3, 1.4); J.tur = tur; mesh(cyl(.5, .6, 1, 18), A2, tur, 0, 0, 0, 2.2, .8, 2.2, true); band(tur, N, .3, 1.05, .05);
    const gun = joint(tur, 0, .45, .3); J.gun = gun; mesh(gBox(), A, gun, 0, 0, 0, 2.0, .9, 1.6, true);
    for (const s of [-1, 1]) { const b = mesh(cyl(.5, .5, 1, 14), A2, gun, s * .55, 0, 1.9, .4, 3.2, .4); b.rotation.x = PI / 2; mesh(cyl(.5, .5, 1, 14), N, gun, s * .55, 0, 3.5, .5, .2, .5).rotation.x = PI / 2; J.muz.push(joint(gun, s * .55, 0, 3.6)); }
    J.eye = joint(body, 0, 1.2, 3.2);
    for (let i = 0; i < 6; i++) { const sd = i < 3 ? 1 : -1, zk = [2.1, .2, -1.8][i % 3]; J.legs.push(Object.assign(legMesh(.32, .24), { hip: new V3(sd * 2.0, 4.3, zk), rest: new V3(sd * 6.4, 0, zk * 1.55), a: 3.9, b: 5.0, grp: i < 3 ? i % 2 : (i - 2) % 2, sd, foot: null, lift: 0, from: new V3(), to: new V3() })); }
  } else if (t.kind === 'walker') {
    const body = joint(root, 0, 7.2, 0); J.body = body;
    mesh(gBox(), A, body, 0, 0, 0, 4.2, 2.6, 5.0, true); const nose = mesh(gBox(), A2, body, 0, -.3, 2.8, 3.2, 1.8, 1.6, true); nose.rotation.x = .35;
    mesh(gSph(), m.glass, body, 0, .7, 2.0, 2.4, 1.1, 1.8); mesh(gBox(), N, body, 0, 1.32, .2, .08, .04, 4.6);
    for (const s of [-1, 1]) { const pod = joint(body, s * 2.9, .4, .2); mesh(gBox(), A2, pod, 0, 0, 0, 1.6, 1.7, 2.8, true); for (let i = 0; i < 6; i++) { mesh(cyl(.5, .5, 1, 10), N2, pod, (i % 3 - 1) * .45, (i < 3 ? .35 : -.35), 1.42, .3, .05, .3).rotation.x = PI / 2; J.muz.push(joint(pod, (i % 3 - 1) * .45, (i < 3 ? .35 : -.35), 1.5)); } band(pod, N, -.9, .6, .04, 1.4, 2.4); }
    const gun = joint(body, 0, -1.55, 2.4); J.gun = gun; mesh(gSph(), A2, gun, 0, 0, 0, .9, .9, .9, true); for (const s of [-1, 1]) { const b = mesh(cyl(.5, .5, 1, 10), A, gun, s * .25, 0, 1.0, .22, 1.8, .22); b.rotation.x = PI / 2; } J.gmuz = joint(gun, 0, 0, 2.0);
    mesh(gBox(), mu, body, 0, -1.55, -.2, 3.0, .8, 2.6);   // kalça bloğu
    J.eye = joint(body, 0, .8, 2.2);
    for (const sd of [1, -1]) { const L = legMesh(.45, .34); L.toe = [mesh(gBox(), A2, legG), mesh(gBox(), A2, legG), mesh(gBox(), A2, legG)]; J.legs.push(Object.assign(L, { hip: new V3(sd * 1.8, 6.0, -.2), rest: new V3(sd * 2.0, 0, .2), a: 3.6, b: 3.9, grp: sd > 0 ? 0 : 1, sd, rev: true, foot: null, lift: 0, from: new V3(), to: new V3() })); }
  } else if (t.kind === 'tank') {
    const body = joint(root, 0, 0, 0); J.body = body;
    mesh(gBox(), A, body, 0, 2.2, 0, 6.0, 1.7, 8.6, true); const fr = mesh(gBox(), A2, body, 0, 2.3, 4.5, 5.6, 1.4, 1.4, true); fr.rotation.x = .55;
    J.tracks = [];
    for (const s of [-1, 1]) { mesh(gBox(), mu, body, s * 3.5, 1.3, 0, 1.6, 2.4, 9.4, true); mesh(gBox(), A2, body, s * 3.5, 2.6, 0, 1.9, .3, 9.0); band(body, N, 2.45, .5, .03, 1.8, 9.6, s * 3.5, 0);
      for (let i = 0; i < 6; i++) { const w = mesh(cyl(.5, .5, 1, 16), m.jt, body, s * 3.5, .95, -3.7 + i * 1.48, 1.3, 1.75, 1.3); w.rotation.z = PI / 2; J.spin.push(w); }
      const links = []; for (let i = 0; i < 22; i++) links.push(mesh(gBox(), m.jt, body, s * 3.5, 0, 0, 1.75, .18, .5)); J.tracks.push({ s, links }); }
    const tur = joint(body, 0, 3.4, -.6); J.tur = tur; mesh(gSph(), A, tur, 0, .3, 0, 4.2, 1.9, 4.8, true); band(tur, N, .2, 2.1, .06, 1, 1.15); mesh(gBox(), N2, tur, 0, 1.2, -1.0, .1, .05, 1.8);
    const gun = joint(tur, 0, .4, 1.8); J.gun = gun; const bar = mesh(cyl(.5, .42, 1, 16), A2, gun, 0, 0, 3.6, .75, 7.2, .75, true); bar.rotation.x = PI / 2;
    mesh(cyl(.5, .5, 1, 12), A, gun, 0, 0, 7.3, 1.05, .9, 1.05).rotation.x = PI / 2; band(gun, N, 0, .45, .05, 1, 1, 0, 6.8).rotation.x = 0; J.muz.push(joint(gun, 0, 0, 7.9));
    for (const s of [-1, 1]) { mesh(gBox(), A2, tur, s * 2.2, .6, .4, .9, .9, 2.0, true); J.muz.push(joint(tur, s * 2.2, .6, 1.5)); }
    J.eye = joint(tur, 0, 1.5, 1.2);
  } else {   // gunship
    const body = joint(root, 0, 0, 0); J.body = body;
    const fus = mesh(cap(1.25, 9.4), A, body, 0, 0, 0, 1, 1, 1, true); fus.rotation.x = PI / 2; mesh(gSph(), m.glass, body, 0, .7, 3.4, 1.7, 1.2, 2.4);
    mesh(gBox(), A2, body, 0, .2, -.3, 12.5, .3, 2.6, true); mesh(gBox(), N, body, 0, .38, -.3, 12.2, .03, .1);
    const tail = mesh(gBox(), A2, body, 0, 1.4, -4.3, .3, 2.4, 1.8, true); tail.rotation.x = -.3; for (const s of [-1, 1]) { const st = mesh(gBox(), A2, body, s * 1.6, .4, -4.4, 2.6, .2, 1.2); st.rotation.z = s * .25; }
    J.nac = [];
    for (const [x, z] of [[5.8, -.3], [-5.8, -.3], [2.8, 2.2], [-2.8, 2.2]]) { const n = joint(body, x, .3, z); mesh(tor(.5, .1), A, n, 0, 0, 0, 3.0, 3.0, 3.0).rotation.x = PI / 2; band(n, N, 0, 1.45, .06); mesh(cyl(.5, .5, 1, 10), m.jt, n, 0, 0, 0, .6, .9, .6); const rot = joint(n, 0, .1, 0); for (let i = 0; i < 3; i++) { const bl = mesh(gBox(), A2, rot, 0, 0, 0, .3, .06, 2.7); bl.rotation.y = i * TAU / 3; } J.nac.push({ n, rot }); }
    for (const s of [-1, 1]) { mesh(cyl(.5, .5, 1, 10), A2, body, s * 3.9, -.5, .6, .7, 2.2, .7).rotation.x = PI / 2; J.muz.push(joint(body, s * 3.9, -.5, 1.8)); }
    const gun = joint(body, 0, -1.25, 2.6); J.gun = gun; mesh(gSph(), A2, gun, 0, 0, 0, 1.1, .9, 1.1, true); mesh(cyl(.5, .5, 1, 10), A, gun, 0, 0, .9, .3, 1.6, .3).rotation.x = PI / 2; J.gmuz = joint(gun, 0, 0, 1.8);
    mesh(gBox(), m.eye, body, 0, -.2, 4.6, 1.2, .1, .1);
    J.eye = joint(body, 0, .9, 3.6);
  }
  return { J, m, SW: [], VIS: {}, cw: 2, cd: 1, fem: false };
}
function vlegs(M, dt) {
  const J = M.J, S = M.S, R = J.root; if (!J.legs.length) return; R.updateMatrixWorld(true);
  const moving = M.sp > .5 || Math.abs(M.turn || 0) > .2, stepL = M.H * (J.legs[0].rev ? .3 : .22), up = TV[3].set(0, 1, 0);
  const anyLift = g => J.legs.some(L => L.grp === g && L.lift > 0);
  for (const L of J.legs) {
    const hip = R.localToWorld(TV[0].copy(L.hip)), rest = R.localToWorld(TV[1].copy(L.rest)); rest.addScaledVector(M.vel, .18); rest.y = gnd(rest.x, rest.z);
    if (!L.foot) { L.foot = rest.clone(); }
    if (M.fly || M.vy > 2) { L.lift = 0; L.foot.lerp(TV[2].copy(rest).setY(hip.y - (L.a + L.b) * S * .75), 1 - Math.exp(-6 * dt)); }
    else if (L.lift > 0) { L.lift += dt / .26; const u = Math.min(1, L.lift); L.foot.lerpVectors(L.from, L.to, u); L.foot.y = lerp(L.from.y, L.to.y, u) + Math.sin(u * PI) * M.H * .08; if (u >= 1) { L.lift = 0; L.foot.copy(L.to); if (!M.remote) stepAt(M, L.foot, M.H * (J.legs[0].rev ? .07 : .05)); } }
    else if (L.foot.distanceTo(rest) > stepL && !anyLift(1 - L.grp) && (moving || L.foot.distanceTo(rest) > stepL * 1.5)) { L.lift = .001; L.from.copy(L.foot); L.to.copy(rest); }
    else L.foot.y = Math.max(L.foot.y, gnd(L.foot.x, L.foot.z));
    vlegPlace(M, L, hip);
  }
}
function vlegPlace(M, L, hipW) {
  const J = M.J, S = M.S, up = TV[3].set(0, 1, 0), hip = hipW || J.root.localToWorld(TV[0].copy(L.hip));
  const bend = L.rev ? TV[4].set(Math.sin(M.h), 0, Math.cos(M.h)).negate().addScaledVector(up, .2) : TV[4].set(Math.cos(M.h) * -L.sd, 0, Math.sin(M.h) * L.sd).multiplyScalar(-1).addScaledVector(up, 1.6);
  if (!L.rev) { const o = TV[5].subVectors(L.foot, hip).setY(0).normalize(); bend.copy(o).multiplyScalar(.6).addScaledVector(up, 1.4); }
  const knee = ik2(hip, L.foot, L.a * S, L.b * S, bend, TV[6]);
  segAt(L.f, hip, knee, L.r1 * S); segAt(L.s2, knee, L.foot, L.r2 * S);
  L.k.position.copy(knee); L.k.scale.setScalar(L.r1 * S * 2.3); L.kn.position.copy(knee); L.kn.scale.setScalar(L.r1 * S * 2.6); L.kn.quaternion.copy(L.f.quaternion);
  L.ft.position.copy(L.foot); L.ft.scale.set(L.r2 * S * 3, L.r2 * S * 1.4, L.r2 * S * 3); L.fr.position.copy(L.foot); L.fr.position.y += L.r2 * S * .5; L.fr.rotation.x = PI / 2; L.fr.scale.setScalar(L.r2 * S * 3.2);
  if (L.toe) L.toe.forEach((tb, i) => { const a = M.h + (i - 1) * .55, tl = M.H * .08; tb.position.set(L.foot.x + Math.sin(a) * tl * .5, L.foot.y + .2, L.foot.z + Math.cos(a) * tl * .5); tb.rotation.set(0, a, 0); tb.scale.set(L.r2 * S * .8, L.r2 * S * .6, tl); });
}
function stepAt(M, fp, R) {   // ayak / palet ezişi (insanlar önceden kenara)
  fp.y = gnd(fp.x, fp.z); clearPeople(fp.x, fp.z, R + 3);
  const cd = G.camera.position.distanceTo(fp); shake(clamp(M.S * .05 - cd / (M.H * 9), .02, .4));
  snd('robostep', { at: fp, gain: clamp(.35 + M.S * .05, .35, .9), range: 60 + M.H * 3 });
  for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; dust(fp.x + Math.cos(a) * R, fp.y + .2, fp.z + Math.sin(a) * R, R * .4, 1, Math.cos(a) * R, Math.sin(a) * R, 0xa89c88); }
  if (inCity()) { try { G.cyCrushProps(fp.x, fp.z, R * 1.2, 9); } catch (e) {}
    carsNear(fp.x, fp.z, R + 2, c => { if (!c.wreck) { carEject(c); c.wreck = true; c.wreckT = 0; } c.g.scale.y = Math.max(.22, c.g.scale.y * .35); c.g.position.y = 0; });
    try { for (const k of G.cyBldAt(fp.x, fp.z, R * .4)) { const b = G.CITY.bld[k]; bldHit(k, b[4] < M.H * .5 ? 9999 : 80, new V3(fp.x, 2, fp.z)); } } catch (e) {} }
  try { if (window.__kent && __kent.brkAt) __kent.brkAt(TV[2].copy(fp).setY(fp.y + 1), R, 1.4); } catch (e) {}
  try { if (G.curKey === 'yasam' && window.__yk) __yk.brkAt(fp, R * .6); } catch (e) {}
  for (const t of targets(M)) { if (t.mech) continue; if (Math.hypot(t.p.x - fp.x, t.p.z - fp.z) < R + t.r && t.p.y < fp.y + 4) try { t.hit(140, TV[2].set(t.p.x - fp.x, 0, t.p.z - fp.z).normalize(), 6); } catch (e) {} }
}
/* mermiler */
const SHOT = {
  plasma: { sp: M => 90 + M.H * 2, g: 0, r: M => M.S * 1.6 + 3, dmg: 70, bld: 300, life: 4, sz: .35 },
  missile: { sp: M => 55 + M.H, g: 0, r: M => M.S * 2.2 + 4, dmg: 90, bld: 500, life: 7, sz: .45, home: 2.4 },
  shell: { sp: M => 140 + M.H * 2, g: 9, r: M => M.S * 3.5 + 6, dmg: 220, bld: 1400, life: 5, sz: .55 },
  rocket: { sp: M => 100 + M.H * 2, g: 0, r: M => M.S * 1.8 + 4, dmg: 80, bld: 450, life: 5, sz: .35 },
  bomb: { sp: () => 8, g: 22, r: M => M.S * 3 + 6, dmg: 160, bld: 900, life: 9, sz: .6 },
  spray: { sp: M => 45 + M.H, g: 14, r: M => M.S * .9 + 2, dmg: 18, bld: 90, life: 1.4, sz: .3, quiet: true },
};
function shoot(M, from, dir, k, tgt) {
  const C = SHOT[k], S = M.S; if (MK.shots.length > 140) return;
  const mat = k === 'plasma' || k === 'spray' ? M.m.fl2 : k === 'bomb' || k === 'shell' ? M.m.jt : M.m.ti2;
  const o = new T.Mesh(k === 'plasma' || k === 'bomb' || k === 'spray' ? gSph() : cap(.5, 2.4), mat); o.scale.setScalar(C.sz * S); o.position.copy(from); G.scene.add(o);
  let gl = null; if (k !== 'bomb') { gl = new T.Mesh(gSph(), M.m.fl); gl.scale.setScalar(C.sz * S * (k === 'plasma' ? .7 : .55)); o.add(gl); gl.scale.setScalar(k === 'plasma' ? .7 : .5); }
  MK.shots.push({ o, p: from.clone(), v: dir.clone().normalize().multiplyScalar(C.sp(M)).add(TV[0].copy(M.vel).multiplyScalar(.5)), k, C, src: M, t: 0, tgt: tgt ? tgt.clone() : null });
  if (mpOn() && !M.remote && (k !== 'spray' || Math.random() < .3)) try { G.mpSend({ t: 'mcf', id: M.id, k, p: [r2(from.x), r2(from.y), r2(from.z)], d: [r2(dir.x), r2(dir.y), r2(dir.z)], g: tgt ? [r2(tgt.x), r2(tgt.y), r2(tgt.z)] : null }); } catch (e) {}
}
function shotsTick(dt) {
  for (let i = MK.shots.length - 1; i >= 0; i--) {
    const s = MK.shots[i], C = s.C; s.t += dt;
    if (C.home && s.tgt && s.t > .35) { const want = TV[0].subVectors(s.tgt, s.p).normalize().multiplyScalar(s.v.length()); s.v.lerp(want, clamp(C.home * dt, 0, 1)); }
    s.v.y -= C.g * dt; s.p.addScaledVector(s.v, dt); s.o.position.copy(s.p); s.o.quaternion.setFromUnitVectors(UP, TV[1].copy(s.v).normalize());
    if (s.k !== 'spray' && Math.random() < .6) dust(s.p.x, s.p.y, s.p.z, .3, 0, 0, 0, s.k === 'missile' || s.k === 'rocket' ? 0xbbbbbb : s.src.t.neon);
    let hit = s.t > C.life || s.p.y <= solid(s.p.x, s.p.z);
    if (!hit) for (const tg of targets(s.src)) { const c = tg.p; if (s.p.y > c.y - 1 && s.p.y < c.y + tg.h + 1 && Math.hypot(s.p.x - c.x, s.p.z - c.z) < tg.r + 1) { hit = true; break; } }
    if (!hit) continue;
    MK.shots.splice(i, 1); G.scene.remove(s.o);
    if (s.vis) { for (let q = 0; q < 10; q++) dust(s.p.x, s.p.y, s.p.z, C.r(s.src) * .4, 2, 0, 0, 0x9a8f80); } else blast(s.p.clone(), C.r(s.src), C.dmg, s.src, { bld: C.bld, quiet: C.quiet || Math.random() < .4 });
    if (!C.quiet) { ring(s.p, s.src.S * .5, C.r(s.src) * 1.3, s.src.t.neon, .45); }
  }
}
/* hedef noktası: pilot → kamera ışını, bot → hedef */
function aimPoint(M) {
  if (MK.pilot === M && M.st === 'pilot') { if (M.atkP && G.elapsed < (M.atkUntil || 0)) return M.atkP; MK.aimT -= 1; if (MK.aimT <= 0 || !M.aimP) { MK.aimT = 4; const c = G.camera, d = c.getWorldDirection(TV[5]); M.aimP = rayHit(c.position, d, 1600, M, MK.fp ? M.S : M.H * 1.3 * MK.camK).p; } return M.aimP; }
  if (M.tgt) return (M.aimP = TV[6].copy(M.tgt.p).setY(M.tgt.p.y + M.tgt.h * .5).clone());
  return (M.aimP = M.pos.clone().add(TV[6].set(Math.sin(M.h), 0, Math.cos(M.h)).multiplyScalar(M.H * 3)));
}
function vfire(M, which) {
  if (M.downT > 0 || M.st === 'arrive') return; const k = M.t.kind, aim = aimPoint(M); M.cd = M.cd || {};
  const cd = (n, v) => { if ((M.cd[n] || 0) > 0) return false; M.cd[n] = v; return true; };
  const from = (j) => j.getWorldPosition(new V3()), dirTo = (p) => new V3().subVectors(aim, p).normalize();
  if (which === 'pri') {
    if (k === 'spider' && cd('p', .22)) { const j = M.J.muz[(M.alt = (M.alt + 1 || 0) % 2)], p = from(j); shoot(M, p, dirTo(p), 'plasma'); snd('zap', { at: p, gain: .8 }); M.recoil = 1; }
    if (k === 'walker' && cd('p', 2.2)) { for (let i = 0; i < 12; i++) setTimeout(() => { if (!MK.list.includes(M)) return; const j = M.J.muz[i % M.J.muz.length], p = from(j), d = new V3(rnd(-.3, .3), .9, 0).add(TV[0].set(Math.sin(M.h), 0, Math.cos(M.h))).normalize(); shoot(M, p, d, 'missile', aim.clone().add(new V3(rnd(-1, 1), 0, rnd(-1, 1)).multiplyScalar(M.H * .12))); snd('fwlaunch', { at: p, gain: .6 }); }, i * 70); }
    if (k === 'tank' && cd('p', 1.3)) { const p = from(M.J.muz[0]); shoot(M, p, dirTo(p), 'shell'); snd('boom', { at: p, gain: .9 }); shake(.35); M.recoil = 1; for (let i = 0; i < 14; i++) dust(p.x, p.y, p.z, M.S, 1, 0, 0, 0x777777); }
    if (k === 'gunship' && cd('p', .3)) { const j = M.J.muz[(M.alt = (M.alt + 1 || 0) % 2)], p = from(j); shoot(M, p, dirTo(p), 'rocket'); snd('fwlaunch', { at: p, gain: .7 }); }
  } else if (which === 'sec') {   // basılı: lazer / seri ateş / püskürtme
    if (k === 'walker' && cd('s', .09)) { const p = from(M.J.gmuz); shoot(M, p, dirTo(p).add(new V3(rnd(-.02, .02), rnd(-.02, .02), rnd(-.02, .02))), 'plasma'); if (Math.random() < .4) snd('zap', { at: p, gain: .5 }); }
    if (k === 'tank' && cd('s', .07)) { const p = from(M.J.muz[1 + ((M.alt2 = (M.alt2 + 1 || 0) % 2))]); shoot(M, p, dirTo(p).add(new V3(rnd(-.06, .06), rnd(-.02, .06), rnd(-.06, .06))), 'spray'); if (Math.random() < .2) snd('sizzle', { at: p, gain: .6 }); }
  } else if (which === 'spc') {
    if (k === 'spider' && !M.fly && cd('q', 3)) { const d = TV[0].subVectors(aim, M.pos).setY(0); const L = Math.min(d.length(), M.H * 3); d.normalize(); M.vel.copy(d).multiplyScalar(L * 1.1); M.vy = M.H * 1.6; M.pos.y += 1; M.leap = true; snd('jump', { gain: 1 }); snd('jet', { gain: .6 }); }
    if (k === 'walker' && cd('q', 1.6)) { const p = M.pos.clone(); blast(p, M.H * .6, 200, M, { bld: 700 }); ring(p, M.S, M.H * 1.2, M.t.neon, .7); crater(p, M.H * .15); snd('stomp', { gain: 1 }); shake(.8); }
    if (k === 'tank' && cd('q', 4)) { M.ram = 2.2; snd('boost', { gain: 1 }); snd('horn', { gain: .6 }); }
    if (k === 'gunship' && cd('q', 3)) { for (let i = 0; i < 12; i++) setTimeout(() => { if (!MK.list.includes(M)) return; const p = M.J.body.localToWorld(new V3(rnd(-3, 3), -1.5, rnd(-1, 1))); shoot(M, p, new V3(0, -1, 0), 'bomb'); }, i * 110); snd('ui', { gain: .6 }); }
  }
}
function vInput(M, dt) {
  const k = G.keys, vk = MK.vk, I = pilotInput(M); if (MK.lmb || vk.fire) vfire(M, 'pri');
  if (M.t.kind === 'spider' || M.t.kind === 'gunship') M.beam = !!(MK.beamHeld || vk.beam) && M.downT <= 0;
  else { M.beam = false; if (MK.beamHeld || vk.beam) vfire(M, 'sec'); }
  if (M.beam) aimPoint(M);
  I.face = null; if (MK.fp || M.t.kind === 'gunship') I.face = G.yaw + PI;
  return I;
}
function vBot(M, dt) {
  const I = { mv: new V3(), run: false, up: false, down: false, face: null }, P = G.player.position;
  M.aiT -= dt; if (M.aiT <= 0) { M.aiT = .5; M.tgt = (M.enemy || MK.bot || M.cmd) ? pickTarget(M) : null; }
  M.beam = false; const dP = Math.hypot(P.x - M.pos.x, P.z - M.pos.z);
  if (M.callT > 0 && !M.enemy) { M.callT -= dt; if (dP > M.H * .9) { I.mv.set(P.x - M.pos.x, 0, P.z - M.pos.z).normalize(); I.run = dP > M.H * 2; } else M.callT = 0; return I; }
  const T0 = M.tgt;
  if (T0) { const tp = T0.p, d = Math.hypot(tp.x - M.pos.x, tp.z - M.pos.z), want = M.H * (M.t.kind === 'tank' ? 2.2 : 1.6);
    if (d > want * 1.4) I.mv.set(tp.x - M.pos.x, 0, tp.z - M.pos.z).normalize(); else if (d < want * .6) I.mv.set(M.pos.x - tp.x, 0, M.pos.z - tp.z).normalize();
    if (d < M.H * 6) { vfire(M, 'pri'); if (M.t.kind === 'walker' || M.t.kind === 'tank') { if (d < M.H * 2.5) vfire(M, 'sec'); } else if (Math.random() < dt * .6) { M.beamT = 1.2; } }
    if (M.beamT > 0) { M.beamT -= dt; M.beam = true; aimPoint(M); }
    if (d < M.H * .9 && Math.random() < dt * .5) vfire(M, 'spc');
    if (M.t.kind === 'gunship') I.mv.y = clamp((gnd(M.pos.x, M.pos.z) + M.H * 2.2 - M.pos.y) / M.H, -1, 1);
    return I; }
  if (M.enemy) { M.wT = (M.wT || 0) - dt; if (M.wT <= 0 || !M.wp) { M.wT = 4 + Math.random() * 4; const a = Math.random() * TAU, r = M.H * rnd(2, 4); M.wp = new V3(P.x + Math.cos(a) * r, 0, P.z + Math.sin(a) * r); clampArea(M.wp); } const d = Math.hypot(M.wp.x - M.pos.x, M.wp.z - M.pos.z); if (d > M.H * .4) I.mv.set(M.wp.x - M.pos.x, 0, M.wp.z - M.pos.z).normalize(); return I; }
  const want = M.H * 1.8; if (dP > want * 1.3) { I.mv.set(P.x - M.pos.x, 0, P.z - M.pos.z).normalize(); I.run = dP > M.H * 4; }
  if (M.t.kind === 'gunship') I.mv.y = clamp((gnd(M.pos.x, M.pos.z) + M.H * 1.6 - M.pos.y) / M.H, -1, 1);
  return I;
}
function vMove(M, I, dt) {
  const H = M.H, k = 1 - Math.exp(-2.6 * dt), kind = M.t.kind, spd = M.t.spd;
  if (M.downT > 0) { I.mv.set(0, 0, 0); I.face = null; }
  M.runK = lerp(M.runK, I.run ? 1 : 0, 1 - Math.exp(-4 * dt));
  if (kind === 'gunship') {
    M.fly = true; const fsp = H * spd * (1 + 1.3 * M.runK), want = TV[0].copy(I.mv).setY(0).multiplyScalar(fsp); let vy = (I.mv.y || 0) * H * .8; if (I.up) vy += H * .9; if (I.down) vy -= H * .9;
    M.vel.x = lerp(M.vel.x, want.x, k); M.vel.z = lerp(M.vel.z, want.z, k); M.vy = lerp(M.vy, vy, k);
    M.pos.addScaledVector(M.vel, dt); M.pos.y += M.vy * dt; const g = gnd(M.pos.x, M.pos.z); M.gy = g; if (M.pos.y < g + H * .35) { M.pos.y = g + H * .35; M.vy = Math.max(0, M.vy); } if (M.pos.y > g + H * 30) M.pos.y = g + H * 30;
    const hs = Math.hypot(M.vel.x, M.vel.z), wantH = I.face != null ? I.face : hs > 2 ? Math.atan2(M.vel.x, M.vel.z) : M.h, dh = wrap(wantH - M.h); M.h += clamp(dh, -1.8 * dt, 1.8 * dt); M.turn = dh; M.sp = hs;
  } else {
    const base = H * .35 * spd * (M.ram > 0 ? 2.4 : 1), mvl = Math.min(1, I.mv.length()); let tsp = mvl * base * (1 + 1.2 * M.runK);
    let wantH = M.h; if (I.face != null) wantH = I.face; else if (mvl > .05) wantH = Math.atan2(I.mv.x, I.mv.z);
    if (M.ram > 0) { tsp = base; wantH = I.face != null ? I.face : mvl > .05 ? Math.atan2(I.mv.x, I.mv.z) : M.h; }
    const dh = wrap(wantH - M.h), turn = kind === 'tank' ? 1.1 : kind === 'spider' ? 2.6 : 1.7; M.h += clamp(dh, -turn * dt, turn * dt); M.turn = clamp(dh, -turn, turn);
    let dir; if (I.face != null && mvl > .05) dir = TV[1].copy(I.mv).setY(0).normalize(); else { dir = TV[1].set(Math.sin(M.h), 0, Math.cos(M.h)); if (M.ram <= 0) tsp *= Math.max(0, Math.cos(dh)); }
    if (!M.leap) { M.vel.x = lerp(M.vel.x, dir.x * tsp, k); M.vel.z = lerp(M.vel.z, dir.z * tsp, k); }
    M.pos.x += M.vel.x * dt; M.pos.z += M.vel.z * dt;
    const g = gnd(M.pos.x, M.pos.z); M.gy = g;
    if (M.pos.y > g + .3 || M.vy > 0) { M.vy -= 9.8 * 2.6 * dt; M.pos.y += M.vy * dt; M.fly = true; if (M.jet > 0) { M.vy = Math.max(M.vy, H * .15); } if (M.pos.y <= g) { M.pos.y = g; M.fly = false; const hard = M.vy < -H * .5 || M.leap; M.vy = 0; if (hard) { const p = M.pos.clone(); blast(p, H * (M.leap ? .7 : .4), M.leap ? 320 : 150, M, { bld: 900 }); ring(p, M.S, H * 1.3, M.t.neon, .7); crater(p, H * .2); snd('boom', { gain: .9 }); shake(.8); } M.leap = false; M.vel.multiplyScalar(.3); } }
    else { M.pos.y = g; M.vy = 0; M.fly = false; }
    M.sp = Math.hypot(M.vel.x, M.vel.z);
    if (kind === 'tank' && M.sp > 2) { M.crT = (M.crT || 0) - dt; if (M.crT <= 0) { M.crT = .14; const f = TV[2].set(Math.sin(M.h), 0, Math.cos(M.h)); for (const s of [-1, 1]) { const p = TV[3].copy(M.pos).addScaledVector(f, H * .4).add(TV[4].set(Math.cos(M.h) * s * H * .35, 0, -Math.sin(M.h) * s * H * .35)); stepAt(M, p.clone(), H * .14); }
      if (M.ram > 0) { const p = M.pos.clone().addScaledVector(f, H * .5); p.y += H * .2; blast(p, H * .35, 160, M, { bld: 3000, quiet: true }); } } }
    if (M.ram > 0) M.ram -= dt;
  }
  clampArea(M.pos);
  for (const O of MK.list) { if (O === M || O.st === 'dead') continue; const dx = M.pos.x - O.pos.x, dz = M.pos.z - O.pos.z, d = Math.hypot(dx, dz), r = (M.t.rad || .16) * M.H * .7 + (O.t.rad || .16) * O.H * .7; if (d < r && d > .01) { const pu = (r - d) * .5; M.pos.x += dx / d * pu; M.pos.z += dz / d * pu; } }
}
function vAnim(M, dt) {
  const J = M.J, R = J.root, kind = M.t.kind, t = G.elapsed;
  R.position.copy(M.pos); R.rotation.set(0, M.h, 0);
  const aimY = M.aimP ? Math.atan2(M.aimP.x - M.pos.x, M.aimP.z - M.pos.z) : (MK.pilot === M ? G.yaw + PI : M.h);
  if (J.tur) { const rel = wrap(aimY - M.h); J.tur.rotation.y += clamp(wrap(rel - J.tur.rotation.y), -2.5 * dt, 2.5 * dt); }
  if (J.gun && M.aimP) { J.gun.updateWorldMatrix(true, false); const gp = J.gun.getWorldPosition(TV[0]), dd = Math.hypot(M.aimP.x - gp.x, M.aimP.z - gp.z) || 1, pit = clamp(Math.atan2(M.aimP.y - gp.y, dd), -.5, .7); J.gun.rotation.x += (-pit - J.gun.rotation.x) * Math.min(1, 6 * dt); if (!J.tur) J.gun.rotation.y = clamp(wrap(aimY - M.h), -1.2, 1.2); }
  M.recoil = Math.max(0, (M.recoil || 0) - dt * 5);
  if (kind === 'spider') { J.body.position.y = 4.4 + Math.sin(t * 9) * .06 * Math.min(1, M.sp / 4) - (M.recoil || 0) * .15; J.body.rotation.x = clamp(M.sp / (M.H * .6), 0, 1) * .08; }
  if (kind === 'walker') { J.body.position.y = 7.2 - .25 * Math.abs(Math.sin(t * 5)) * Math.min(1, M.sp / 4); J.body.rotation.z = Math.sin(t * 2.5) * .03 * Math.min(1, M.sp / 4); }
  if (kind === 'tank') { M.trk = (M.trk || 0) + (M.sp * Math.sign(Math.cos(wrap(Math.atan2(M.vel.x, M.vel.z) - M.h))) + (M.turn || 0) * 3) * dt / M.S; for (const w of J.spin) w.rotation.x = M.trk * 1.4;
    for (const T2 of J.tracks) T2.links.forEach((l, i) => { let u = ((i / T2.links.length + M.trk * .05 * T2.s) % 1 + 1) % 1, z, y; const per = 9.4 * 2 + 2.4 * 2, s = u * per; if (s < 9.4) { z = -4.7 + s; y = 2.5; } else if (s < 9.4 + 2.4) { z = 4.7; y = 2.5 - (s - 9.4); } else if (s < 18.8 + 2.4) { z = 4.7 - (s - 11.8); y = .1; } else { z = -4.7; y = .1 + (s - 21.2); } l.position.set(T2.s * 3.5, y, z); });
    if (J.gun) J.gun.position.z = 1.8 - (M.recoil || 0) * .6; }
  if (kind === 'gunship') { const fw = clamp(Math.hypot(M.vel.x, M.vel.z) / (M.H * M.t.spd), 0, 2); J.body.rotation.x = fw * .22 + Math.sin(t * 1.3) * .02; J.body.rotation.z = clamp(-(M.turn || 0) * .5, -.4, .4); J.body.position.y = Math.sin(t * 1.7) * .15;
    for (const n of J.nac) { n.rot.rotation.y += dt * 40; n.n.rotation.x = -fw * .35; } if (Math.random() < dt * 20) { const p = J.nac[Math.floor(Math.random() * 4)].n.getWorldPosition(TV[0]); dust(p.x, p.y - M.S, p.z, M.S * .3, -3, 0, 0, 0xcfe8ff); }
    if (M.pos.y - M.gy < M.H * 2 && Math.random() < dt * 30) dust(M.pos.x + rnd(-1, 1) * M.H * .3, M.gy + .3, M.pos.z + rnd(-1, 1) * M.H * .3, M.S, 1, rnd(-8, 8), rnd(-8, 8), 0xb9ad96); }
  R.updateMatrixWorld(true);
  const pulse = 2.2 + Math.sin(t * 3) * .4 + (M.hitT > 0 ? 3 : 0) + (M.ram > 0 ? 2 : 0); M.m.ne.emissiveIntensity = pulse; M.m.ne2.emissiveIntensity = pulse; M.m.eye.emissiveIntensity = M.downT > 0 ? (Math.random() < .3 ? .2 : 1.5) : 3;
  vlegs(M, dt);
}
function vTick(M, dt) {
  let I = null;
  for (const n in (M.cd || {})) M.cd[n] -= dt;
  if (M.st === 'arrive') { arriveTick(M, dt); vAnim(M, dt); }
  else if (M.st === 'leave') { if (leaveTick(M, dt)) return; vAnim(M, dt); }
  else {
    if (M.st === 'landing' && !M.act) { M.st = 'bot'; M.stT = 0; }
    if (M.st === 'board') boardTick(M, dt);
    if (M.st === 'pilot') { I = vInput(M, dt); M.jet = (G.keys.Space || MK.vk.up) && M.t.kind === 'walker' ? 1 : 0; if (M.jet && !M.fly && !M.jetT) { M.vy = M.H * .9; M.jetT = 1; snd('jet', { gain: .8 }); } if (!M.jet) M.jetT = 0; if (M.t.kind === 'spider' && (G.keys.Space || MK.vk.up) && !M.fly) { M.vy = M.H * .9; } }
    else if (M.st === 'bot') I = vBot(M, dt);
    if (!I) I = { mv: new V3(), run: false, up: false, down: false, face: null };
    if (M.st === 'pilot' && M.t.kind === 'gunship') { I.up = !!(G.keys.Space || MK.vk.up); I.down = !!(G.keys.KeyC || G.keys.ControlLeft || MK.vk.down); }
    vMove(M, I, dt); vAnim(M, dt);
    if (M.st === 'bot' || M.st === 'pilot') { M.fleeT -= dt; if (M.fleeT <= 0) { M.fleeT = .3; scareAround(M, M.H * 1.6); } }
  }
  if (M.act) { M.act.t += dt; if (M.act.t >= M.act.d) M.act = null; }
  if (M.J.muz.length) { const j = M.t.kind === 'gunship' ? M.J.gmuz : M.J.muz[0]; M.beamFrom = j; }
  beamTick(M, dt, M.aimP);
}

/* ---------- 🎬 tekrar izleme kancaları (replay.js) ---------- */
const BEAMN = 18;
function beamRead(M, a, o) { const g = M.beamG, h = M.beamHit; a[o++] = g && g.visible ? 1 : 0; if (!g) return o + BEAMN - 1;
  a[o++] = g.position.x; a[o++] = g.position.y; a[o++] = g.position.z; a[o++] = g.quaternion.x; a[o++] = g.quaternion.y; a[o++] = g.quaternion.z; a[o++] = g.quaternion.w;
  a[o++] = M.beamO.scale.x; a[o++] = M.beamO.scale.y; a[o++] = M.beamI.scale.x; a[o++] = h.position.x; a[o++] = h.position.y; a[o++] = h.position.z; a[o++] = h.scale.x; a[o++] = 0; a[o++] = 0; a[o++] = 0; return o; }
function beamWrite(M, a, o) { const g = M.beamG, h = M.beamHit; if (!g) return o + BEAMN; const v = a[o++] > .5; g.visible = h.visible = v;
  g.position.set(a[o++], a[o++], a[o++]); g.quaternion.set(a[o++], a[o++], a[o++], a[o++]); const w = a[o++], l = a[o++], wi = a[o++]; M.beamO.scale.set(w, l, w); M.beamI.scale.set(wi, l, wi);
  h.position.set(a[o++], a[o++], a[o++]); h.scale.setScalar(a[o++]); return o + 3; }
function rpCap(M) {
  if (!M.J || !M.J.root) return null;
  if (M.kind === 'hum') { const a = new Float32Array(6 + BEAMN + PK.length); a[0] = M.pos.x; a[1] = M.pos.y; a[2] = M.pos.z; a[3] = M.h; a[4] = M.J.root.visible && M.J.root.parent ? 1 : 0; a[5] = M.sup; let o = beamRead(M, a, 6); for (const k of PK) a[o++] = M.P[k]; return a; }
  const J = M.J, nl = J.legs.length, a = new Float32Array(12 + BEAMN + nl * 3);
  a[0] = M.pos.x; a[1] = M.pos.y; a[2] = M.pos.z; a[3] = M.h; a[4] = J.root.visible && J.root.parent ? 1 : 0; a[5] = J.tur ? J.tur.rotation.y : 0; a[6] = J.gun ? J.gun.rotation.x : 0; a[7] = J.gun ? J.gun.rotation.y : 0; a[8] = J.body.position.y; a[9] = J.body.rotation.x; a[10] = J.body.rotation.z; a[11] = M.trk || 0;
  let o = beamRead(M, a, 12); for (const L of J.legs) { const f = L.foot || M.pos; a[o++] = f.x; a[o++] = f.y; a[o++] = f.z; } return a;
}
function rpHide(M) { M.J.root.visible = false; if (M.J.legG) M.J.legG.visible = false; if (M.hairM) M.hairM.visible = false; if (M.beamG) M.beamG.visible = M.beamHit.visible = false; }
function rpSet(M, a, b, u, dt) {
  const R = M.J.root, l = (i) => lerp(a[i], b[i], u);
  const vis = (u < .5 ? a[4] : b[4]) > .5; if (!R.parent) G.scene.add(R); R.visible = vis; if (M.J.legG) { if (!M.J.legG.parent) G.scene.add(M.J.legG); M.J.legG.visible = vis; } if (M.hairM) { if (!M.hairM.parent) G.scene.add(M.hairM); M.hairM.visible = vis; }
  M.pos.set(l(0), l(1), l(2)); M.h = a[3] + wrap(b[3] - a[3]) * u; R.position.copy(M.pos); R.rotation.set(0, M.h, 0);
  if (M.kind === 'hum') {
    let o = 6 + BEAMN; for (const k of PK) { M.P[k] = lerp(a[o], b[o], u); o++; }
    if (M.vrm) { if (M.av) applyVrm(M); } else apply(M);
    R.updateMatrixWorld(true); beamWrite(M, u < .5 ? a : b, 6); if (M.beamG && !M.beamG.parent) { G.scene.add(M.beamG); G.scene.add(M.beamHit); }
    if (dt > 0) hairTick(M, dt); else if (M.hair) M.hairReset = false;
    return;
  }
  const J = M.J; if (J.tur) J.tur.rotation.y = a[5] + wrap(b[5] - a[5]) * u; if (J.gun) { J.gun.rotation.x = l(6); J.gun.rotation.y = l(7); } J.body.position.y = l(8); J.body.rotation.x = l(9); J.body.rotation.z = l(10);
  if (J.nac) for (const n of J.nac) n.rot.rotation.y += dt * 40;
  if (J.tracks) { M.trk = l(11); for (const w of J.spin) w.rotation.x = M.trk * 1.4; }
  R.updateMatrixWorld(true); beamWrite(M, u < .5 ? a : b, 12);
  let o = 12 + BEAMN; for (const L of J.legs) { if (!L.foot) L.foot = new V3(); L.foot.set(lerp(a[o], b[o], u), lerp(a[o + 1], b[o + 1], u), lerp(a[o + 2], b[o + 2], u)); o += 3; vlegPlace(M, L); }
}
function rpObjs() {
  const L = [];
  for (const P of MK.proj) L.push(P.o);
  for (const s of MK.shots) L.push(s.o);
  for (const F of MK.fx) L.push(F.o);
  for (const D of MK.debris) L.push(D.o);
  for (const M of MK.list) if (M.hold) for (const it of M.hold.items) L.push(it.o);
  return L;
}

/* ---------- 👥 ÇOK OYUNCULU MEKA SAVAŞI ----------
   Odadaki herkes kendi mekasını sürer; mekalar herkeste görünür (10 Hz eşitleme). Vuruşu yapan hesaplar, hasar mekanın sahibine gider.
   Takım maçı: 👥 menüsü → 🎉 Eğlence → 🤖 Meka savaşı (ya da admin). 🔴 Kırmızı – 🔵 Mavi, 4 dk, parçalanan 5 sn sonra yeniden iner. */
const TEAMC = [0xff3b3b, 0x3bb2ff], TEAMN = ['🔴 Kırmızı', '🔵 Mavi'];
MK.ghosts = {}; MK.netT = 0; MK.game = null;
const mpOn = () => { try { return !!(G.MP && G.MP.on); } catch (e) { return false; } };
const meId = () => { try { return G.MP.me.id; } catch (e) { return 'me'; } };
function foe(a, b) {
  if (!a) return true;
  if (a.team != null && b.team != null && MK.game) return a.team !== b.team;
  if (a.remote || b.remote) return false;   // maç dışında arkadaşların mekaları dost
  return a.enemy !== b.enemy;
}
const r2 = v => Math.round(v * 100) / 100;
function netState(M) {
  const base = [M.id, M.type, r2(M.H), r2(M.pos.x), r2(M.pos.y), r2(M.pos.z), r2(M.h), M.st === 'dead' ? 'dead' : M.st, Math.round(M.hp), M.hpMax, M.team == null ? -1 : M.team, MK.pilot === M ? 1 : 0, M.beam ? 1 : 0];
  const ap = M.aimP || M.pos; base.push(r2(ap.x), r2(ap.y), r2(ap.z));
  if (M.kind === 'hum') base.push(PK.map(k => r2(M.P[k])));
  else base.push([r2(M.J.tur ? M.J.tur.rotation.y : 0), r2(M.J.gun ? M.J.gun.rotation.x : 0), r2(M.J.gun ? M.J.gun.rotation.y : 0), r2(M.J.body.position.y), r2(M.J.body.rotation.x), r2(M.J.body.rotation.z), r2(M.trk || 0)]);
  if (M.t.sari) base.push(M.col);
  return base;
}
function netTick(dt) {
  if (!mpOn()) { if (Object.keys(MK.ghosts).length) for (const k in MK.ghosts) { removeMech(MK.ghosts[k]); delete MK.ghosts[k]; } return; }
  MK.netT -= dt; if (MK.netT > 0) return; MK.netT = .1;
  const L = MK.list.filter(M => !M.remote && M.st !== 'arrive' && M.st !== 'arac').map(netState);
  if (L.length || MK.netWas) { try { G.mpSend({ t: 'mcs', L, a: G.curKey }); } catch (e) {} }
  MK.netWas = L.length > 0;
  for (const k in MK.ghosts) { const M = MK.ghosts[k]; if (G.elapsed - M.netT > 3) { removeMech(M); delete MK.ghosts[k]; } }
}
function ghostUpd(f, e, area) {
  const [id, type, H, x, y, z, h, st, hp, hpMax, team, pil, beam, ax, ay, az, P, col] = e, key = f + ':' + id;
  let M = MK.ghosts[key];
  if (area !== G.curKey || st === 'dead') { if (M) { if (st === 'dead' && M.st !== 'dead') explode(M); else if (area !== G.curKey) { removeMech(M); delete MK.ghosts[key]; } } return; }
  if (!M) { if (!TYPES[type]) return; M = spawn(type, H, { noCine: true, remote: f, at: [x, y, z] }); if (!M) return; M.remote = f; M.rid = id; M.st = 'ghost'; M.pos.set(x, y, z); M.h = h; MK.ghosts[key] = M; M.fresh = true; if (rob(M)) rob(M).ghost(M, f, col); }
  if (M.st === 'dead') return;
  M.netT = G.elapsed; M.np = (M.np || new V3()).set(x, y, z); M.nh = h; M.hp = hp; M.hpMax = hpMax; M.beamNet = !!beam; M.aimP = (M.aimP || new V3()).set(ax, ay, az); M.pil = !!pil;
  if (team !== M.team) { M.team = team < 0 ? null : team; teamTint(M); }
  if (M.kind === 'hum') { M.nP = P; if (M.fresh) { PK.forEach((k, i) => M.P[k] = P[i]); M.fresh = false; } } else M.nV = P;
}
function ghostTick(M, dt) {
  const k = 1 - Math.exp(-10 * dt);
  if (M.np) { const ox = M.pos.x, oz = M.pos.z; M.pos.lerp(M.np, k); M.h += wrap(M.nh - M.h) * k; M.vel.set((M.pos.x - ox) / Math.max(dt, 1e-3), 0, (M.pos.z - oz) / Math.max(dt, 1e-3)); M.sp = Math.hypot(M.vel.x, M.vel.z); }
  M.beam = M.beamNet; M.hitT -= dt;
  const R = M.J.root; R.position.copy(M.pos); R.rotation.set(0, M.h, 0);
  if (M.kind === 'hum') {
    if (M.nP) PK.forEach((key, i) => { M.P[key] += (M.nP[i] - M.P[key]) * k; });
    if (M.vrm) { if (!M.av) { R.visible = false; if (!vrmAttach(M)) return; R.visible = true; } applyVrm(M); } else apply(M);
    R.updateMatrixWorld(true); if (M.tr && rob(M)) rob(M).trTick(M, dt); beamTick(M, dt, M.aimP); hairTick(M, dt);
  } else {
    const V = M.nV, J = M.J; if (V) { if (J.tur) J.tur.rotation.y += wrap(V[0] - J.tur.rotation.y) * k; if (J.gun) { J.gun.rotation.x += (V[1] - J.gun.rotation.x) * k; J.gun.rotation.y += (V[2] - J.gun.rotation.y) * k; } J.body.position.y = V[3]; J.body.rotation.x = V[4]; J.body.rotation.z = V[5]; M.trk = V[6]; if (J.spin) for (const w of J.spin) w.rotation.x = M.trk * 1.4; }
    if (J.nac) for (const n of J.nac) n.rot.rotation.y += dt * 40;
    R.updateMatrixWorld(true); vlegs(M, dt); if (M.J.muz.length) M.beamFrom = M.t.kind === 'gunship' ? M.J.gmuz : M.J.muz[0]; beamTick(M, dt, M.aimP);
  }
}
function teamTint(M) {
  if (M.team == null) return; const c = TEAMC[M.team];
  for (const k of ['ne', 'eye']) if (M.m[k]) { M.m[k].color.setHex(c); M.m[k].emissive.setHex(c); }
}
function netHit(M, d, dir, src) {   // hayalet mekaya vuruş → sahibine gönder
  if (!M.remote) return mechHurt(M, d, dir, src);
  M.hitT = .2; try { G.mpSend({ t: 'mch', to: M.remote, id: M.rid, d: Math.round(d), dir: dir ? [r2(dir.x), r2(dir.z)] : null, by: meId() }); } catch (e) {}
}
function net(m) {
  const f = m.f;
  if (m.t === 'mcs') { for (const e of m.L || []) ghostUpd(f, e, m.a); return; }
  if (m.t === 'mch') { const M = MK.list.find(x => !x.remote && x.id === m.id); if (!M || M.st === 'dead') return; M.lastBy = m.by; const dir = m.dir ? new V3(m.dir[0], 0, m.dir[1]) : null; mechHurt(M, m.d, dir, { enemy: !M.enemy, team: M.team == null ? null : 1 - M.team, remote: f, S: 4 }); return; }
  if (m.t === 'mcf') { const M = MK.ghosts[f + ':' + m.id]; if (!M) return; const s = shootVis(M, new V3(...m.p), new V3(...m.d), m.k, m.g ? new V3(...m.g) : null); void s; return; }
  if (m.t === 'mcx') { const key = f + ':' + m.id, M = MK.ghosts[key]; if (M) { removeMech(M); delete MK.ghosts[key]; } return; }
  if (m.t === 'mcg') gameMsg(m);
}
function shootVis(M, p, d, k, tgt) { const n0 = MK.shots.length; shoot(M, p, d, k, tgt); const s = MK.shots[MK.shots.length - 1]; if (MK.shots.length > n0 && s) s.vis = true; return s; }
/* --- takım maçı --- */
function mpStart() {
  if (!mpOn()) { say(adT('👥 Önce çok oyunculu bir odaya gir (👥 menüsü)'), 2.4); return adT('👥 Çok oyunculu oda gerekli'); }
  if (MK.game) { say(adT('🤖 Meka savaşı zaten sürüyor'), 1.4); return ''; }
  try { G.mpSend({ t: 'mcg', op: 'req' }); if (G.MP.host) gameMsg({ t: 'mcg', op: 'req', f: meId() }); } catch (e) {}
  return adT('🤖 Meka savaşı başlıyor…');
}
function gameMsg(m) {
  const MP = G.MP;
  if (m.op === 'req') { if (!MP.host || MK.game) return; const ids = [MP.me.id, ...Object.keys(MP.players).filter(i => i !== MP.me.id)].sort(); const teams = {}; ids.forEach((id, i) => teams[id] = i % 2);
    const g = { t: 'mcg', op: 'start', teams, dur: 240 }; G.mpSend(g); gameMsg(Object.assign({ f: MP.me.id }, g)); return; }
  if (m.op === 'start') {
    if (MK.game) return; const team = m.teams[meId()] ?? 0;
    MK.game = { teams: m.teams, team, end: G.elapsed + m.dur, score: [0, 0], resp: 0 }; MK.bot = true;
    for (const M of MK.list) if (!M.remote) { M.team = team; teamTint(M); }
    for (const k in MK.ghosts) { const M = MK.ghosts[k]; M.team = m.teams[M.remote] ?? M.team; teamTint(M); }
    say('🤖 ' + adT('MEKA SAVAŞI! Takımın: ') + adT(TEAMN[team]) + ' · ' + adT('4 dakika'), 3.2); snd('epic', { gain: .8 });
    gameSpawn(); gameHud(); return;
  }
  if (m.op === 'kill' && MK.game) { const t = m.team; if (t === 0 || t === 1) MK.game.score[t]++; say('💥 ' + (m.vn || '?') + adT(' parçalandı') + (m.bn ? ' · ' + m.bn : ''), 2); gameHud(); return; }
  if (m.op === 'end' && MK.game) gameEnd();
}
function gameSpawn() {   // kendi mekam: seçili tip, hemen iner ve kokpite geçersin
  if (!MK.game) return; const mine = MK.list.find(M => !M.remote && !M.enemy && M.st !== 'dead'); if (mine) { if (MK.pilot !== mine) { forceOut(mine); mine.st = 'bot'; boardNow(mine); } return; }
  const type = MK.gameType || 'meta', M = spawn(type, TYPES[type].H, { noCine: true }); if (!M) return; M.team = MK.game.team; teamTint(M); M.autoBoard = true;
}
function boardNow(M) { if (MK.pilot) return; try { if (G.RIDE && G.RIDE.on && G.rideExit) G.rideExit(); } catch (e) {} if (M.vrm) { G.player.position.copy(M.J.ride.position); platOn(M); } enterPilot(M); }
function gameTick(dt) {
  const g = MK.game; if (!g) return;
  for (const M of MK.list) if (M.autoBoard && !M.remote && (M.st === 'bot' || M.st === 'offer') && !MK.pilot) { M.autoBoard = false; M.st = 'bot'; boardNow(M); }
  const mine = MK.list.find(M => !M.remote && M.team === g.team && !M.enemy);
  if ((!mine || mine.st === 'dead') && !g.resp) g.resp = 5;
  if (g.resp > 0) { g.resp -= dt; if (g.resp <= 0) { g.resp = 0; for (const M of MK.list.slice()) if (!M.remote && M.st === 'dead') removeMech(M); gameSpawn(); } }
  if ((g.hudT = (g.hudT || 0) - dt) <= 0) { g.hudT = .5; gameHud(); }
  if (G.elapsed > g.end) { try { if (G.MP.host) G.mpSend({ t: 'mcg', op: 'end' }); } catch (e) {} gameEnd(); }
}
function gameKilled(M) {   // benim mekam parçalandı → herkese
  const g = MK.game; if (!g || M.remote) return; const byTeam = M.team == null ? 1 : 1 - M.team;
  const msg = { t: 'mcg', op: 'kill', team: byTeam, vn: (G.MP.me.name || '?'), bn: M.lastBy ? (G.MP.players[M.lastBy] && G.MP.players[M.lastBy].name) || '' : '' };
  try { G.mpSend(msg); } catch (e) {} gameMsg(msg);
}
function gameEnd() {
  const g = MK.game; if (!g) return; MK.game = null; const [a, b] = g.score;
  const w = a === b ? adT('🤝 Berabere!') : '🏆 ' + adT(TEAMN[a > b ? 0 : 1]) + adT(' takım kazandı!');
  say(w + `  (${a} – ${b})`, 5); snd('clap', { gain: 1 }); gameHud();
}
function gameHud() {
  let el = $('mechScore'); const g = MK.game;
  if (!el) { el = document.createElement('div'); el.id = 'mechScore'; el.style.cssText = 'position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9;padding:6px 14px;border-radius:12px;background:rgba(8,10,18,.8);color:#fff;font:800 16px system-ui;letter-spacing:1px;pointer-events:none;display:none;border:1px solid rgba(255,255,255,.2)'; document.body.appendChild(el); }
  if (!g) { el.style.display = 'none'; return; }
  const left = Math.max(0, g.end - G.elapsed), mm = Math.floor(left / 60), ss = Math.floor(left % 60).toString().padStart(2, '0');
  el.style.display = 'block'; el.innerHTML = `<span style="color:#ff6b6b">🔴 ${g.score[0]}</span> – <span style="color:#6bc6ff">${g.score[1]} 🔵</span> · ⏱️ ${mm}:${ss}` + (g.resp > 0 ? ` · ${adT('yeniden iniş')} ${Math.ceil(g.resp)}` : '') + ` · ${adT('sen')}: ${g.team ? '🔵' : '🔴'}`;
}

/* ---------- ⏱️ ana döngü ---------- */
function mechTick(M, dt) {
  if (M.st === 'arac') return;   // 🚐 aracın üstünde / tekerlek ya da uçak biçiminde: robot.js oynatır
  if (M.remote) { if (M.st === 'dead') { M.deadT += dt; if (M.deadT > .1 && M.J.root.parent) { G.scene.remove(M.J.root); if (M.J.legG) G.scene.remove(M.J.legG); if (M.hairM) G.scene.remove(M.hairM); if (M.beamG) M.beamG.visible = M.beamHit.visible = false; } return; } ghostTick(M, dt); return; }
  M.stT += 0; M.hitT -= dt; M.sayT -= dt; M.dmgT -= dt;
  if (M.st === 'dead') { M.deadT += dt; if (M.deadT > .1 && M.J.root.parent) { G.scene.remove(M.J.root); if (M.J.legG) G.scene.remove(M.J.legG); if (M.hairM) G.scene.remove(M.hairM); M.beamG.visible = M.beamHit.visible = false; } if (M.deadT > 12) removeMech(M); return; }
  if (M.downT > 0) { M.downT -= dt; if (Math.random() < dt * 12) { const c = (M.J.chest || M.J.body).getWorldPosition(TV[0]); dust(c.x + rnd(-1, 1) * M.S, c.y, c.z + rnd(-1, 1) * M.S, M.S * .4, 3, 0, 0, Math.random() < .4 ? 0xffd27a : 0x333333); } if (M.downT <= 0) { M.hp = Math.round(M.hpMax * .5); if (MK.pilot === M) say(adT('🔧 Meka onarıldı (%50)'), 1.6); } }
  else if (M.dmgT < 0 && M.hp < M.hpMax) M.hp = Math.min(M.hpMax, M.hp + M.hpMax * .01 * dt);
  if (M.sup > 0) { M.sup -= dt; if (M.sup <= 0) { M.sup = 0; M.supCd = 3; snd('grow', { gain: .6 }); } } else M.supCd = Math.max(0, (M.supCd || 0) - dt);
  if (M.kind !== 'hum') { vTick(M, dt); return; }
  if (M.vrm && !M.av) { M.J.root.visible = false; if (!vrmAttach(M)) return; M.J.root.visible = true; }
  let I = null;
  if (M.st === 'arrive') arriveTick(M, dt);
  else if (M.st === 'leave') { if (leaveTick(M, dt)) return; }
  else {
    if (M.st === 'landing') { if (!M.act) { M.st = M.enemy ? 'bot' : M.offer ? 'offer' : 'bot'; M.stT = 0; } }
    if (M.st === 'offer') { M.stT += dt; if (M.stT > .5 && !M.enemy && !M.remote && !MK.cine && !MK.pilot && !MK.boarding && !CAR.on && !G.giant) shoulderStart(M); else offerTick(M); }   // 🫴 çağırınca kendiliğinden omzuna alır
    if (M.st === 'board') { if (isSh(M.bd)) { if (M.bd.ph === 'S0') I = shoulderInput(M); shoulderTick(M, dt); } else boardTick(M, dt); }
    if (M.st === 'exit') exitTick(M, dt);
    if (M.st === 'pilot') { I = M.tr || M.uc ? rob(M) && rob(M).inp(M, dt) : pilotInput(M); if (M.atk) { if (I.mv.lengthSq() > .04 && (M.atk.ph === 'go' || M.atk.ph === 'near')) M.atk = null; else I = atkInput(M, dt); } } else if (M.st === 'bot') I = M.pin ? pinchInput(M, dt) : M.cmd ? cmdInput(M, dt) : botInput(M, dt); else if (M.st === 'carry' && CAR.M === M) I = carryInput(M, dt);
    if (!I) I = { mv: new V3(), run: false, up: false, down: false, face: null };
    if (ED.on && ED.M === M) { I.mv.set(0, 0, 0); I.run = I.up = false; I.face = null; }   // 🛠️ atölyede durur
    if (MK.fuse && (M === MK.fuse.R || M === MK.fuse.Gm)) { I.mv.set(0, 0, 0); I.run = I.up = I.down = false; I.face = null; }   // ✨ birleşme sahnesi
    locomote(M, I, dt);
    if (M.st === 'bot' || M.st === 'pilot') { M.fleeT -= dt; if (M.fleeT <= 0) { M.fleeT = .3; scareAround(M, M.H * (1.2 + M.runK * .8)); } }
  }
  // eylem zamanlayıcısı
  const A = M.act;
  if (A) { A.t += dt;
    if (A.k === 'punch' && !A.hit && A.t > A.d * .45) { A.hit = true; const f = M.J.arm[A.side].fist.getWorldPosition(new V3()), fw = TV[1].set(Math.sin(M.h), 0, Math.cos(M.h)); f.addScaledVector(fw, M.S * .4); const sup = M.sup > 0;
      blast(f, M.H * (sup ? .16 : .12), sup ? 260 : 90, M, { bld: sup ? 1200 : 420, quiet: true }); snd('punch', { at: f, gain: 1 }); snd(sup ? 'boom' : 'hit', { at: f, gain: sup ? .8 : .6 }); if (sup) ring(f, M.S * .5, M.H * .35, M.t.neon2, .35); shake(sup ? .35 : .15); }
    if (A.k === 'stomp' && !A.hit && A.t > A.d * .5) { A.hit = true; const fp = M.J.leg[1].sole.getWorldPosition(new V3()); fp.y = gnd(fp.x, fp.z); const sup = M.sup > 0;
      blast(fp, M.H * (sup ? .85 : .62), sup ? 420 : 260, M, { bld: sup ? 1500 : 700 }); ring(fp, M.S, M.H * 1.4, M.t.neon, .8); ring(fp, M.S * .5, M.H * .9, 0xffffff, .5); crater(fp, M.H * .18); snd('stomp', { gain: 1 }); snd('thunder', { gain: .6 }); shake(.9); }
    if (A.k === 'grab' && !A.took && A.t > A.d * .5) takeNow(M, A);
    if (A.k === 'throw' && !A.rel && A.t > A.d * .45) { A.rel = true; releaseThrow(M); }
    if (A.k === 'clap' && !A.hit && A.t > A.d * .45) { A.hit = true; const p = TV[1].set(Math.sin(M.h), 0, Math.cos(M.h)).multiplyScalar(M.H * .28).add(M.pos); p.y += M.H * .55; blast(p, M.H * .32, 130, M, { bld: 520 }); ring(p, M.S, M.H * 1.1, 0xffffff, .5); snd('slam', { gain: 1 }); shake(.7); fame('mk_clap', 150, adT('👏 Dev alkış')); }
    if (A.k === 'quake' && !A.hit && A.t > A.d * .58) { A.hit = true; const p = M.pos.clone(); scareAround(M, M.H * 5); for (const [r1, c, d] of [[M.H * 3, M.t.neon, 1], [M.H * 2, 0xffffff, .8], [M.H * 4, M.t.neon2, 1.3]]) ring(p, M.S, r1, c, d); crater(p, M.H * .3); blast(p, M.H * .9, 160, M, { bld: 520 }); carsNear(p.x, p.z, M.H * 2.6, (c, d2) => { try { G.fzCarKnock(c, (c.g.position.x - p.x) / (d2 || 1), (c.g.position.z - p.z) / (d2 || 1), .8); } catch (e) {} }); snd('boom', { gain: 1 }); snd('thunder', { gain: .9 }); shake(1.3); news(adT('🌋 Şehirde dev bir sarsıntı!')); fame('mk_quake', 450, adT('🌋 Meka depremi')); }
    if (A.k === 'fire') fireTick(M, A, dt);
    if (A.k === 'eat') eatTick(M, A);
    if (A.k === 'launch' && A.t > A.d * .7 && !M.fly) { M.fly = true; M.vy = M.H * (M.bigJump ? 3.4 : 1.4); M.pos.y += 1; dust(M.pos.x, M.pos.y, M.pos.z, M.S * 2, 2, 0, 0, 0x9a8f80); ring(M.pos, M.S, M.H * .8, M.t.neon, .5); shake(.4); }
    if (A.t >= A.d) { M.act = null; if (A.k === 'punch' && M.queue) { M.queue = false; startPunch(M); } if (A.k === 'slash' && M.queue) { M.queue = false; startSlash(M); } if (A.k === 'fire' && M.fireM) M.fireM.visible = false; if (A.k === 'eat' && A.food) { G.scene.remove(A.food); say('😋 ' + adT('Mmm, nefis!'), 1.4); fame('mk_eat', 200, adT('🍔 Dev yemek molası')); } }
  }
  if (M.bigJump) { if (M.fly) { M.bigJump += dt; if (M.bigJump > 1.25) { M.dive = true; M.bigJump = 0; } } else if (!M.act) M.bigJump = 0; }
  pose(M, dt); smooth(M, dt); if (M.vrm) { const R0 = M.J.root; R0.position.copy(M.pos); R0.rotation.y = M.h; applyVrm(M); } else apply(M);
  const R = M.J.root; R.position.copy(M.pos); if (M.t.sari) R.rotation.set(0, M.h, 0); else R.rotation.y = M.h; R.visible = !(MK.fp && MK.pilot === M && false); R.updateMatrixWorld(true); if (rob(M)) rob(M).post(M, dt); if (M.B && M.B.pist) try { pistTick(M); } catch (e) {} if (M.pin) pinchPlayer(M);
  if (!M.vrm) M.J.headG.visible = !(MK.fp && MK.pilot === M);
  beamTick(M, dt, M.aimP); holdTick(M); hairTick(M, dt); try { barmsTick(M, dt); twinTick(M, dt); } catch (e) { console.warn('meka güç', e); }
  if (M.plat) platUpd(M);
}
function offerTick(M) {   // avuç yerde: üstüne yürüyünce ya da E ile binilir
  if (MK.pilot || MK.boarding) return;
  const pp = M.J.arm[1].palm.getWorldPosition(TV[0]), P = G.player.position, d = Math.hypot(pp.x - P.x, pp.z - P.z);
  MK.prompt = d < M.S * 3 ? M : MK.prompt === M ? null : MK.prompt;
  if (M.stT > 1.2 && d < Math.max(1.6, M.S * .55) && Math.abs(P.y - pp.y) < M.S * .6 + 2) boardStart(M);
  if (M.stT > 40 && d > M.H * 3) { M.st = 'bot'; M.stT = 0; }
}
function tick(dt) {
  if (!dt) return;
  try { if (MK.lastKey && MK.lastKey !== G.curKey) areaChanged(); MK.lastKey = G.curKey; } catch (e) {}
  if (!MK.list.length && !MK.proj.length && !MK.fx.length && !MK.shots.length && !MK.game && !MIS.length) { if (CAR.on) carryEnd(); try { netTick(dt); } catch (e) {} hudTick(); return; }
  const rdt = dt; try { fusePre(dt); } catch (e) { console.warn('meka birleşme', e); fuseAbort(); }
  if (MK.slowT > 0) { MK.slowT -= dt; dt *= .3; }   // 🎬 sinematik ezmede ağır çekim
  for (const M of MK.list.slice()) { try { mechTick(M, dt); } catch (e) { console.warn('meka', e); } }
  try { insideTick(dt); cockTick(); paxTick(dt); roomTick(dt); golgeTick(dt); fuseTick(rdt); } catch (e) { console.warn('meka iç/yolcu', e); }
  for (const M of MK.list) { try { decoTick(M); katTick(M, dt); armTick(M, dt); } catch (e) { console.warn('meka katana', e); } } try { cmdWatch(); edTick(); } catch (e) { console.warn('meka atölye', e); }
  projTick(dt); fxTick(dt); shotsTick(dt); try { misTick(dt); carryTick(dt); } catch (e) { console.warn('meka füze/taşı', e); } try { netTick(dt); gameTick(dt); } catch (e) { console.warn('meka net', e); }
  const M = MK.pilot;
  try { vrTick(M, dt); } catch (e) { console.warn('meka vr', e); }
  if (M && M.st === 'pilot') { const p = G.player.position; const shd = M.shoulder && M.kind === 'hum' && !M.vrm; if (M.vrm) { p.copy(M.J.ride.position); try { G.facing = M.h; } catch (e) {} if (M.plat) platUpd(M); } else if (shd) { shoulderSeat(M, p); try { G.facing = M.h; } catch (e) {} } else p.set(M.pos.x, gnd(M.pos.x, M.pos.z), M.pos.z); G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; G.charHolder.visible = !!(M.vrm || shd); G.RACE_LOCK = true; }
  if (MK.cine) { MK.cine.t += dt; const C = MK.cine; if (C.skip && C.M.st === 'arrive') { C.M.stT = 99; } if (C.skip && C.t < 99) { C.t = 99; } if ((C.M.st !== 'arrive' && C.M.st !== 'landing') || C.t > 99.5 || C.M.st === 'dead') cineEnd(); else if (C.M.st === 'landing' && C.M.act && C.M.act.t > (C.skip ? .2 : 2.2)) cineEnd(); }
  if (MK.boarding && MK.boarding.st !== 'board') MK.boarding = null;
  hudTick();
}
function areaChanged() {
  for (const p of PAX.L.splice(0)) paxRelease(p, true);   // 👥 bölge değişince dostlar yere iner
  if (MK.fuse) fuseAbort();
  if (ROOM.on && !MK.pilot) { const wasIn = roomIn(); roomClear(); if (wasIn) { const p = G.player.position; p.y = gnd(p.x, p.z) + .3; } } else if (ROOM.on) roomClear();
  for (const M of MK.list.slice()) { if (M.st === 'arac') continue; if (M.remote) { removeMech(M); for (const k in MK.ghosts) if (MK.ghosts[k] === M) delete MK.ghosts[k]; continue; } if (M.enemy) { removeMech(M); continue; } if (MK.pilot === M) continue;
    const P = G.player.position; M.from.set(P.x + rnd(-1, 1) * M.H, gnd(P.x, P.z) + M.H * 6, P.z + rnd(-1, 1) * M.H); M.land.set(P.x + rnd(-1, 1) * M.H * 1.2, 0, P.z + rnd(-1, 1) * M.H * 1.2); clampArea(M.land); M.land.y = gnd(M.land.x, M.land.z);
    M.pos.copy(M.from); M.st = 'arrive'; M.stT = 0; M.fast = true; M.act = null; M.hairReset = true; }
}

/* ---------- 🎥 kamera ---------- */
function cam(camera, dt) {
  { let need = 0; const cp = camera.position; for (const M of MK.list) if (M.H > 60 && M.st !== 'dead') need = Math.max(need, Math.hypot(M.pos.x - cp.x, M.pos.z - cp.z) + M.H * 2.2); need = Math.min(need, 9000);   // 🗼 dev mekalar kesilmesin
    if (need > camera.far) { camera.far = need; camera.updateProjectionMatrix(); const f = G.scene.fog; if (f && f.far < need * .8) { f.far = need * .8; f.near = Math.max(f.near, need * .2); } } }
  if (ED.on && edCam(camera)) return true;
  if (PIN.M && pinchCam(camera)) return true;
  if (MK.fuse && fuseCam(camera)) return true;   // ✨ birleşme sahnesi
  if (insideCam(camera)) return true; if (crushCam(camera, dt || .016)) return true; if (ROOM.on && !MK.pilot && !MK.boarding && roomIn()) return roomCam(camera);   // 🛋️ kokpit odası   // 🚪 içeri giriş · 🎬 sinematik ezme
  if (CAR.on && !MK.cine && carryCam(camera)) return true;
  if (!MK.cine && MK.boarding && isSh(MK.boarding.bd) && !MK.boarding.bd.thr && shoulderCam(camera)) return true;
  const C = MK.cine;
  if (C) { const M = C.M, t = C.t, pp = C.pp, h = M.h, H = M.H;
    if (M.st === 'arrive' && M.stT < (M.fast ? 1.4 : 3.2) * .62) { camera.position.set(pp.x - Math.sin(h) * 7, pp.y + 2.4, pp.z - Math.cos(h) * 7); MK.look.copy(M.pos).y += H * .5; }
    else if (M.st === 'arrive') { camera.position.set(M.land.x + Math.cos(h) * H * 1.5 + Math.sin(h) * H * .6, M.land.y + H * .35, M.land.z - Math.sin(h) * H * 1.5 + Math.cos(h) * H * .6); MK.look.copy(M.pos).y += H * .45; }
    else { const a = M.act ? M.act.t : 3, o = h + .55 + a * .06; camera.position.set(M.pos.x + Math.sin(o) * H * .95, M.pos.y + H * (.16 + a * .05), M.pos.z + Math.cos(o) * H * .95); MK.look.copy(M.pos).y += H * (.3 + Math.min(a, 2) * .1); }
    const g = gnd(camera.position.x, camera.position.z) + 1; if (camera.position.y < g) camera.position.y = g; return true; }
  const B = MK.boarding;
  if (B && B.bd) { const p = G.player.position, H = B.H, a = B.h + PI * .5 + (B.bd.ph === 0 ? 0 : B.bd.s * .02);
    camera.position.set(p.x + Math.sin(a) * H * .42, p.y + H * .14, p.z + Math.cos(a) * H * .42); MK.look.set(p.x, p.y + 1, p.z); return true; }
  const M = MK.pilot;
  if (M && (M.st === 'pilot' || M.st === 'exit')) {
    if (M.st === 'exit') { const a = M.h + .9; camera.position.set(M.pos.x + Math.sin(a) * M.H * .9, M.pos.y + M.H * .35, M.pos.z + Math.cos(a) * M.H * .9); MK.look.copy(M.pos).y += M.H * .25; return true; }
    if (!VR.m && !MK.fp && M.st === 'pilot' && CMODES[MK.cmode][0] === 'koltuk' && roomCan(M) && !M.shoulder) return seatCam(camera, M);   // 🪑 koltuktan ön cama
    if (!VR.m && !MK.fp && camMode(M, camera, dt || .016)) return true;   // 🎥 kuş bakışı / 360° / ayak / alttan
    if (MK.fp || VR.m) { const e = M.J.eye.getWorldPosition(TV[0]); camera.position.copy(e); const y = G.yaw, p = G.pitch; MK.look.set(e.x - Math.sin(y) * Math.cos(p) * 10, e.y - Math.sin(p) * 10, e.z - Math.cos(y) * Math.cos(p) * 10); return true; }
    const tgt = M.kind === 'hum' ? (M.J.camT || M.J.chest).getWorldPosition(TV[1]) : TV[1].copy(M.pos).setY(M.pos.y + M.H * M.t.camY); if (M.kind === 'hum') tgt.y += M.S * 1.2;
    const shd = M.shoulder && M.kind === 'hum' && !M.vrm; if (shd) tgt.lerp(shoulderSeat(M, TV[2]), .6);   // 🫴 omuzdayken kamera oyuncuyu ortalar
    const y = G.yaw, p = G.pitch, d = M.H * (M.kind === 'hum' ? (shd ? .8 : 1.15) : M.kind === 'tank' ? 1.9 : 1.6) * MK.camK * (1 + M.runK * .15 + (M.fly ? .25 : 0)), side = (M.beam || M.hold) && M.kind === 'hum' ? M.S * 2.2 : shd ? M.S * 1.6 : 0;
    camera.position.set(tgt.x + Math.sin(y) * Math.cos(p) * d + Math.cos(y) * side, tgt.y + Math.sin(p) * d, tgt.z + Math.cos(y) * Math.cos(p) * d - Math.sin(y) * side);
    const g = gnd(camera.position.x, camera.position.z) + 1.5; if (camera.position.y < g) camera.position.y = g;
    MK.look.set(tgt.x + Math.cos(y) * side, tgt.y, tgt.z - Math.sin(y) * side); return true;
  }
  return false;
}
function fovK(f) {
  const M = MK.pilot;
  { const nm = CMODES[MK.cmode] && CMODES[MK.cmode][0]; if (M && M.st === 'pilot' && !MK.fp) { if (nm === 'ayak' || nm === 'alt') return 80; if (nm === 'kus') return 52; if (nm === 'koltuk' && roomCan(M) && !M.shoulder) return 68; } }
  if (M && M.st === 'pilot') return (MK.fp ? 78 : 60 + M.runK * 8 + (M.fly ? Math.min(14, (M.fwdK || 0) * 8) : 0)) / (MK.fp ? MK.zoom : 1);
  if (MK.cine || MK.boarding || (CAR.on && CAR.ph !== 'wait')) return 55;
  return f;
}
function fpToggle() {
  const M = MK.pilot; if (!M || M.st !== 'pilot') return false;
  MK.fp = !MK.fp; MK.cmode = MK.fp ? CMODES.findIndex(c => c[0] === 'kokpit') : 0; MK.zoom = 1; say(MK.fp ? M.t.sari ? adT('👁️ Robotun gözünden') : adT('👁️ Kokpit görünümü · tekerlek: yakınlaş') : adT('🎥 Dış kamera'), 1.4); hudSync(); return true;
}
function wheel(dy) {
  const M = MK.pilot; if (!M || M.st !== 'pilot') return false;
  if (VR.m) { VR.reach = clamp(VR.reach * Math.exp(-dy * .0012), .6, 1.6); vrUI(); return true; }
  if (MK.fp) MK.zoom = clamp(MK.zoom * Math.exp(-dy * .0018), 1, 8); else MK.camK = clamp(MK.camK * Math.exp(dy * .0012), .45, 3);
  return true;
}
function pinch(dd) { const M = MK.pilot; if (!M || M.st !== 'pilot') return false; if (MK.fp) MK.zoom = clamp(MK.zoom * Math.exp(dd * .006), 1, 8); else MK.camK = clamp(MK.camK * Math.exp(-dd * .004), .45, 3); return true; }


/* =========================================================================================
   🎮 VR MODLARI (devdeki gibi, her insansı mekada): M tuşu ya da 🦖 Güçler → 🎮 / 🧍 / 🥽
   🎮 VR el: kokpitten bakarsın; baktığın / dokunduğun yere el uzanır: arabayı, kayayı, enkazı tutar, tutarken başka yere dokununca oraya bırakır,
      ✊ yumrukla binaya vurur, boş zemine dokununca asfalttan kaya söker, binaya dokununca kat parçası koparır. 1/2/3: sol / sağ / iki el,
      Z: yumruk / açık el, Q ya da sağ tık: fırlat, F: bırak, tekerlek: uzanma mesafesi. Uzaksa meka oraya yürür.
   🧍 VR 2 (tüm vücut): ayrıca 4 / 5 ile sol / sağ ayağı seç, dokunduğun yere basar (yakınsa tepiniş, uzaksa adım atar); 7 / 8 eğil, 9 / 0 gövdeyi döndür.
   🥽 VR 3 (360°): telefonu çevirerek bakarsın (jiroskop; bilgisayarda fare), dokunduğun nesne küçülür (insanlara işlemez), eller yine çalışır.
   İnsanlara asla uzanmaz, insanları tutmaz: yakındaki insanlar önce kaçar. */
const VR = { m: 0, side: 1, reach: 1, fist: false, tgt: null, tgtK: 0, hold: [null, null], foot: -1, step: null, pend: null, lean: 0, turn: 0, gy: { on: false, has: false, a: 0, b: 0, g: 0, off: 0, ref: null }, shr: [], tap: null };
const VR_N = ['', '🎮 VR el', '🧍 VR 2 · tüm vücut', '🥽 VR 3 · 360°'];
function vrSet(m) {
  const M = MK.pilot; if (m && (!M || M.st !== 'pilot' || M.kind !== 'hum')) { say(adT('🎮 VR için insansı bir mekaya bin'), 1.6); return; }
  if (!m) { for (const s of [0, 1]) vrDrop(s, true); VR.tgt = null; VR.pend = null; VR.step = null; VR.foot = -1; VR.lean = VR.turn = 0; }
  VR.m = m; if (m) { MK.fp = true; MK.zoom = 1; }
  if (m === 3) vrGyro(true); else vrGyro(false);
  document.body.classList.toggle('mechVR', !!m); vrUI(); hudSync();
  say(m ? VR_N[m] + ' · ' + (G.touchMode ? adT('ekrana dokun: uzan / tut / bırak') : adT('sol tık: uzan / tut / bırak · Q: fırlat · F: bırak · M: mod')) : adT('🎮 VR kapalı'), 2.2);
}
function vrGyro(on) {
  const g = VR.gy; if (on === g.on) return; g.on = on; g.has = false; g.ref = null;
  if (on) { const add = () => addEventListener('deviceorientation', vrDev); try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') add(); }).catch(() => {}); else add(); } catch (e) {} }
  else removeEventListener('deviceorientation', vrDev);
}
function vrDev(e) { if (e.alpha == null && e.beta == null) return; const g = VR.gy; g.a = e.alpha || 0; g.b = e.beta || 0; g.g = e.gamma || 0; g.has = true; }
const VQ = new T.Quaternion(), VQ1 = new T.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5)), VE = new T.Euler(), VZ = new V3(0, 0, 1);
function vrGyroLook() {   // telefonun duruşu → bakış yönü (yaw / pitch)
  const g = VR.gy; if (!g.has) return; const D = Math.PI / 180, orient = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * D;
  VE.set(g.b * D, g.a * D, -g.g * D, 'YXZ'); VQ.setFromEuler(VE); VQ.multiply(VQ1); VQ.multiply(TQ.setFromAxisAngle(VZ, -orient));
  const f = TV[7].set(0, 0, -1).applyQuaternion(VQ), yaw = Math.atan2(-f.x, -f.z), pitch = -Math.asin(clamp(f.y, -1, 1));
  if (g.ref == null) g.off = wrap(G.yaw - yaw), g.ref = 1;
  G.yaw = wrap(yaw + g.off); G.pitch = clamp(pitch, -1.3, 1.3);
}
function vrRecenter() { VR.gy.ref = null; say(adT('🎯 Ortalandı'), .8); }
function vrRay(nx, ny) {   // ekrandaki noktadan dünyaya ışın: zemin / bina / nesne
  const cam = G.camera; if (!cam) return null; const o = cam.position.clone(), d = TV[6].set(nx, ny, .5).unproject(cam).sub(o).normalize().clone();
  const L = inCity() ? G.CITY.obs : []; let s = .5; const p = new V3();
  for (let i = 0; i < 520 && s < 1400; i++) { s += Math.max(.35, s * .025); p.copy(o).addScaledVector(d, s); const g = gnd(p.x, p.z);
    if (p.y <= g) { p.y = g; return { p, k: 'ground' }; }
    for (const ob of L) { if (!ob.box || ob.pass || ob.jail) continue; if (Math.abs(p.x - ob.x) < ob.hx && Math.abs(p.z - ob.z) < ob.hz && p.y < (ob.top ?? 0) && p.y > (ob.y0 || 0) - .5 && (ob.top ?? 0) > 3) return { p, k: 'bld' }; } }
  return { p: o.addScaledVector(d, 60), k: 'air' };
}
function vrAction(nx, ny, why) {
  const M = MK.pilot; if (!VR.m || !M || M.st !== 'pilot') return; const h = vrRay(nx, ny); if (!h || h.k === 'air') { say(adT('🎮 Oraya uzanılamıyor'), .9); return; }
  VR.tgt = h.p.clone(); VR.tgtK = 1.2; vrMark(h.p);
  if (VR.m >= 2 && VR.foot >= 0 && h.k === 'ground') { VR.pend = { k: 'foot', p: h.p.clone(), s: VR.foot }; VR.foot = -1; vrUI(); return; }
  VR.pend = { k: why || 'hand', p: h.p.clone(), hit: h.k };
}
function vrSides() { return VR.side === 2 ? [0, 1] : [VR.side]; }
function vrReachR(M) { return M.H * .62 * VR.reach; }
function vrDo(M, pd) {   // hedef yakınsa eli / ayağı çalıştır
  const p = pd.p, H = M.H;
  if (pd.k === 'foot') { VR.step = { s: pd.s, p, t: 0, d: .7, hit: false }; return; }
  const sides = vrSides(), held = sides.filter(s => VR.hold[s]);
  if (pd.k === 'throw') { for (const s of held) vrThrow(M, s, p); return; }
  if (held.length) { for (const s of held) vrPlace(M, s, p); return; }
  if (VR.m === 3 && !VR.fist) { const C = grabCands(M, p, H * .14); if (C.length) { for (const c of C.slice(0, 3)) VR.shr.push({ o: c.o, t: 0, s0: c.o.scale.clone() }); snd('magic', { at: p, gain: .8 }); say(adT('🥽 Küçüldü!'), .8); return; } }
  clearPeople(p.x, p.z, H * .2);
  if (VR.fist && pd.hit === 'bld') { try { for (const k of G.cyBldAt(p.x, p.z, H * .08).slice(0, 1)) bldHit(k, 900, p.clone()); } catch (e) {} blast(p, H * .07, 160, M, { bld: 500 }); shake(.3); snd('hit', { at: p, gain: 1 }); for (let i = 0; i < 14; i++) dust(p.x, p.y, p.z, H * .05, 4, rnd(-6, 6), rnd(-6, 6), 0x9e9e9e); return; }
  if (VR.fist) { blast(p, H * .08, 140, M, { bld: 300 }); crater(p, H * .06); shake(.25); snd('hit', { at: p }); return; }
  for (const s of sides) { if (VR.hold[s]) continue; const C = grabCands(M, p, H * .12); let it = null;
    if (C.length) { const c = C[0], o = c.o; if (c.car) { carEject(c.car); c.car.wreck = true; c.car.wreckT = 0; } if (c.deb) MK.debris.splice(MK.debris.indexOf(c.deb), 1); else try { G.handTakeObj(o); } catch (e) { o.userData.flying = true; } const bb = new T.Box3().setFromObject(o), sz = bb.getSize(TV[5]); it = { o, kind: c.deb ? 'deb' : c.car ? 'car' : 'obj', car: c.car || null, sz: Math.max(sz.x, sz.y, sz.z, 1) }; }
    else if (pd.hit === 'bld') { try { for (const k of G.cyBldAt(p.x, p.z, H * .1).slice(0, 1)) bldHit(k, 700, p.clone()); } catch (e) {} const sz = H * .07, m = chunkMesh(sz, sz * .7, sz); m.position.copy(p); it = { o: m, kind: 'chunk', sz }; snd('crunch', { at: p }); }
    else { const o = new T.Mesh(geo('rock', () => new T.IcosahedronGeometry(1, 1)), new T.MeshStandardMaterial({ color: inCity() ? 0x5b5d62 : 0x7c7268, roughness: .95, flatShading: true })), sz = H * .055; o.scale.set(sz, sz * .8, sz * .9); o.castShadow = true; o.position.copy(p); G.scene.add(o); it = { o, kind: 'rock', sz }; crater(p, sz * 1.3); snd('uproot', { at: p }); }
    VR.hold[s] = it; for (let i = 0; i < 10; i++) dust(p.x, p.y + .4, p.z, H * .04, 3, rnd(-4, 4), rnd(-4, 4), 0x7a6a55); }
  snd('squash', { gain: .6 }); vrUI();
}
function vrHoldTick(M) { for (const s of [0, 1]) { const it = VR.hold[s]; if (!it) continue; const A = M.J.arm[s], p = A.palm.getWorldPosition(TV[0]); it.o.position.copy(p).y -= it.sz * .25; if (it.kind === 'car' || it.kind === 'obj') it.o.rotation.y = M.h; } }
function vrThrow(M, s, aim) { const it = VR.hold[s]; if (!it) return; VR.hold[s] = null; const from = M.J.arm[s].palm.getWorldPosition(new V3()), d = aim.clone().sub(from), dist = d.length(), sp = 45 + M.H * 1.1; d.normalize(); const v = d.multiplyScalar(sp); v.y += Math.min(60, dist / sp * 11);
  MK.proj.push(Object.assign({ v, w: new V3(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)), t: 0, src: M }, it)); snd('throw', { gain: 1 }); vrUI(); }
function vrPlace(M, s, p) { const it = VR.hold[s]; if (!it) return; VR.hold[s] = null; const from = M.J.arm[s].palm.getWorldPosition(new V3()), t = .55, v = p.clone().sub(from).divideScalar(t); v.y += 11 * t;   // hedefe yumuşakça bırak
  MK.proj.push(Object.assign({ v, w: new V3(), t: 0, src: M, soft: true }, it)); snd('swing', { gain: .5 }); vrUI(); }
function vrDrop(s, soft) { const it = VR.hold[s]; if (!it) return; VR.hold[s] = null; MK.proj.push(Object.assign({ v: new V3(rnd(-2, 2), -4, rnd(-2, 2)), w: new V3(), t: 0, src: MK.pilot, soft: !!soft }, it)); }
let vrMk = null;
function vrMark(p) { if (!vrMk) { vrMk = new T.Mesh(new T.RingGeometry(.8, 1, 32), new T.MeshBasicMaterial({ color: 0x69f0ae, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); vrMk.rotation.x = -PI / 2; G.scene.add(vrMk); } const M = MK.pilot; vrMk.scale.setScalar(M ? M.H * .05 : 2); vrMk.position.set(p.x, p.y + .3, p.z); vrMk.visible = true; vrMk.material.opacity = .9; }
function vrTick(M, dt) {
  if (!VR.m) return; if (!M || M.st !== 'pilot' || M.kind !== 'hum') { vrSet(0); return; }
  MK.fp = true; if (VR.m === 3 && VR.gy.has) vrGyroLook();
  vrHoldTick(M); if (vrMk && vrMk.visible) { vrMk.material.opacity -= dt * .6; if (vrMk.material.opacity <= 0) vrMk.visible = false; }
  VR.tgtK -= dt; if (VR.tgtK <= 0 && !VR.pend && !VR.step) VR.tgt = null;
  for (let i = VR.shr.length - 1; i >= 0; i--) { const S2 = VR.shr[i]; S2.t += dt; const k = Math.max(.35, 1 - S2.t * 1.3); S2.o.scale.copy(S2.s0).multiplyScalar(k); if (S2.t > .5) VR.shr.splice(i, 1); }
  const pd = VR.pend; if (pd) { const sp = M.J.arm[vrSides()[0]].sh.getWorldPosition(TV[0]), dH = Math.hypot(pd.p.x - M.pos.x, pd.p.z - M.pos.z), need = pd.k === 'foot' ? M.H * .5 : vrReachR(M);
    if (pd.k === 'throw' || sp.distanceTo(pd.p) < need * 1.15 || dH < M.H * .25) { VR.pend = null; vrDo(M, pd); }
    else { const a = Math.atan2(pd.p.x - M.pos.x, pd.p.z - M.pos.z); M.h = M.h + wrap(a - M.h) * Math.min(1, dt * 4); const v = M.H * .55 * dt; M.pos.x += Math.sin(a) * v; M.pos.z += Math.cos(a) * v; M.sp = M.H * .4; M.ph += dt * 4; clearPeople(M.pos.x, M.pos.z, M.H * .45); if ((pd.wt = (pd.wt || 0) + dt) > 8) VR.pend = null; } }
  const st = VR.step; if (st) { st.t += dt; if (!st.hit && st.t > st.d * .62) { st.hit = true; const p = st.p, H = M.H; clearPeople(p.x, p.z, H * .25); crater(p, H * .09); ring(p, 1, H * .3, 0xffffff, .6); blast(p, H * .12, 200, M, { bld: 400 }); shake(.45); snd('stomp', { at: p, gain: 1 }); for (let i = 0; i < 20; i++) dust(p.x, p.y + .5, p.z, H * .06, 4, rnd(-7, 7), rnd(-7, 7), 0x7a6a55); try { G.fzCarKnock && G.fzCarKnock(p, H * .25); } catch (e) {} }
    if (st.t > st.d) VR.step = null; }
}
function vrPose(M, P) {   // eller hedefe uzanır, ayak hedefe basar, gövde eğilir / döner
  if (VR.m >= 2) { P.sx += VR.lean; P.hy -= Math.max(0, VR.lean) * .6; P.cy += VR.turn; }
  const tg = VR.tgt || (VR.pend && VR.pend.p);
  for (const s of [0, 1]) { const p = s ? 'r' : 'l', held = VR.hold[s], act = (VR.side === 2 || VR.side === s) && tg && !(VR.pend && VR.pend.k === 'foot');
    if (act) { armAim(M, s, tg, AO); const sp = M.J.arm[s].sh.getWorldPosition(TV[2]), L = vrReachR(M), d = sp.distanceTo(tg), ext = clamp(d / L, .25, 1); P[p + 'sf'] = clamp(AO.sf, -.6, 3.05); P[p + 'sa'] = clamp(AO.sa, -.5, 1.5); P[p + 'e'] = (1 - ext) * 2.1; P[p + 'wf'] = .1; }
    else if (held) { P[p + 'sf'] = 1.25; P[p + 'sa'] = .25; P[p + 'e'] = 1.0; P[p + 'wf'] = -.3; }
    const cl = held ? .85 : VR.fist ? 1 : act ? .1 : null; if (cl != null) for (let f = 0; f < 5; f++) P[p + 'c' + f] = cl; }
  const st = VR.step; if (st) { const u = st.t / st.d, l = st.s ? 'r' : 'l', lift = u < .62 ? Math.sin(u / .62 * PI / 2) : 1 - (u - .62) / .38; P[l + 'lf'] += lift * 1.1; P[l + 'lk'] += lift * 1.3; P.hy -= lift * .3; P.sx += lift * .12; }
  else if (VR.pend && VR.pend.k === 'foot') { const l = VR.pend.s ? 'r' : 'l'; P[l + 'lf'] += .35; P[l + 'lk'] += .4; }
}
function vrKey(code) {   // VR açıkken öncelikli tuşlar
  if (!VR.m) return false; const M = MK.pilot;
  switch (code) {
    case 'Digit1': VR.side = 0; break; case 'Digit2': VR.side = 1; break; case 'Digit3': VR.side = 2; break;
    case 'Digit4': if (VR.m >= 2) VR.foot = 0; else return false; break; case 'Digit5': if (VR.m >= 2) VR.foot = 1; else return false; break;
    case 'Digit7': if (VR.m >= 2) VR.lean = clamp(VR.lean + .15, -.6, .9); else return false; break; case 'Digit8': if (VR.m >= 2) VR.lean = clamp(VR.lean - .15, -.6, .9); else return false; break;
    case 'Digit9': if (VR.m >= 2) VR.turn = clamp(VR.turn + .2, -1.2, 1.2); else return false; break; case 'Digit0': if (VR.m >= 2) VR.turn = clamp(VR.turn - .2, -1.2, 1.2); else return false; break;
    case 'KeyZ': VR.fist = !VR.fist; say(VR.fist ? adT('✊ Yumruk') : adT('🖐️ Açık el'), .8); break;
    case 'KeyQ': VR.pend = { k: 'throw', p: (VR.tgt || vrRay(0, 0) && vrRay(0, 0).p || M.pos).clone() }; break;
    case 'KeyF': for (const s of [0, 1]) vrDrop(s, true); VR.tgt = null; VR.lean = VR.turn = 0; break;
    case 'KeyG': vrAction(0, 0); break;
    case 'KeyC': if (VR.m === 3) vrRecenter(); else return false; break;
    default: return false;
  }
  vrUI(); return true;
}
function vrUI() {
  let el = $('mechVR'); if (!el) return; const on = !!VR.m && MK.pilot && MK.pilot.st === 'pilot'; el.classList.toggle('on', !!on); $('mechVRx').classList.toggle('on', !!on && !G.touchMode); if (!on) return;
  const b = (v, l, cur) => `<button data-vr="${v}" class="${cur ? 'on' : ''}">${l}</button>`;
  el.innerHTML = `<div class="vrh">${VR_N[VR.m]}</div><div class="vrr">${b('m1', '🎮', VR.m === 1)}${b('m2', '🧍', VR.m === 2)}${b('m3', '🥽', VR.m === 3)}${b('off', '✖', false)}</div>
    <div class="vrr">${b('s0', '✋<small>1 sol</small>', VR.side === 0)}${b('s1', '✋<small>2 sağ</small>', VR.side === 1)}${b('s2', '🙌<small>3 iki</small>', VR.side === 2)}${b('fist', (VR.fist ? '✊' : '🖐️') + '<small>Z</small>', VR.fist)}</div>
    <div class="vrr">${b('throw', '🎯<small>Q fırlat</small>', false)}${b('drop', '🫳<small>F bırak</small>', false)}${VR.m >= 2 ? b('f0', '🦶<small>4 sol</small>', VR.foot === 0) + b('f1', '🦶<small>5 sağ</small>', VR.foot === 1) : ''}</div>
    ${VR.m >= 2 ? `<div class="vrr">${b('l+', '⤵<small>7 eğil</small>', false)}${b('l-', '⤴<small>8 doğrul</small>', false)}${b('t+', '↺<small>9</small>', false)}${b('t-', '↻<small>0</small>', false)}</div>` : ''}
    ${VR.m === 3 ? `<div class="vrr">${b('rc', '🎯<small>C ortala</small>', false)}<span style="font-size:11px;opacity:.8;align-self:center">${VR.gy.has ? '📱 ' + adT('jiroskop açık') : adT('fareyle bak')}</span></div>` : ''}
    <label class="vrr" style="font-size:11px">📏 ${adT('uzanma')}<input type="range" min="60" max="160" value="${Math.round(VR.reach * 100)}" data-vr="reach"></label>`;
}


/* =========================================================================================
   🚀 FÜZE YAĞMURU (I) · 🦾 8 SIRT KOLU (Z) · ⚡ ÇİFT GÜÇ LAZERİ (4) · 🤲 MEKA SENİ TAŞISIN
   🚀 Nişanladığın yer kırmızıyla işaretlenir, oradaki herkes kaçar, sonra gökten 8 füze düşer.
   🦾 Sırtından 8 uzun robot kolu çıkar: F / sol tık ile kollar uzayıp nişanladığın yere vurur, sağ tık (lazer) ile 8 kolun ucundan lazer.
   ⚡ İki avucunu öne açar, şarj eder ve iki avucundan iki çok güçlü lazer atar (kamerayla süpürebilirsin).
   🤲 Taşıma (admin / telefon): mekayı ve gideceğin yeri seç → ara sahne: meka diz çöküp avucunu yan tutar, sen avucuna girersin, avucunu yumruk
      şeklinde kapatır, diğer elinin parmaklarıyla üstüne kubbe yapar; sonra seni uçarak istediğin yere götürür. Yolda düşman (düşman meka,
      uzaylı, canavar) görürse diğer elinin içinden güçlü lazerle vurur. Esc: hemen in. Füze ve lazerler insanlara asla isabet etmez: önce herkes kaçar.
   ========================================================================================= */
const V9 = () => new V3(), XA = new V3(), XB = new V3(), XC = new V3(), UPY = new V3(0, 1, 0);
function camAim(M) { if (M.atkP && G.elapsed < (M.atkUntil || 0)) return M.atkP.clone(); try { const c = G.camera, d = c.getWorldDirection(new V3()); const h = rayHit(c.position, d, 1600, M, MK.fp || VR.m ? M.S : M.H * 1.2 * MK.camK * .8); if (h && h.p) return h.p.clone(); } catch (e) {} return M.pos.clone().add(new V3(Math.sin(M.h) * M.H * 3, 0, Math.cos(M.h) * M.H * 3)); }
function beamMesh(col) { const g = new T.Group(), A = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide };
  const core = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10, 1, true), new T.MeshBasicMaterial(Object.assign({ color: 0xffffff, opacity: .95 }, A))), glow = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 16, 1, true), new T.MeshBasicMaterial(Object.assign({ color: col, opacity: .5 }, A)));
  core.scale.set(.42, 1, .42); g.add(core, glow); g.visible = false; G.scene.add(g); return g; }
function beamSet(b, a, c, r) { XC.subVectors(c, a); const L = XC.length(); if (L < .01) { b.visible = false; return; } b.position.copy(a).addScaledVector(XC, .5); b.quaternion.setFromUnitVectors(UPY, XC.normalize()); b.scale.set(r * rnd(.85, 1.1), L, r * rnd(.85, 1.1)); b.visible = true; }
function glowBall(col) { const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })); m.visible = false; G.scene.add(m); return m; }

/* ---------- 🚀 füze yağmuru ---------- */
const MIS = [];
function misMesh(H, k) { const s = clamp(H * .1, 2.5, 9) * (k || 1), g = new T.Group(), W = new T.MeshStandardMaterial({ color: 0xeceff1, metalness: .5, roughness: .35 }), Rm = new T.MeshStandardMaterial({ color: 0xd50000, roughness: .4 });
  const b = new T.Mesh(new T.CylinderGeometry(s * .12, s * .12, s, 12), W); g.add(b); const n = new T.Mesh(new T.ConeGeometry(s * .12, s * .35, 12), Rm); n.position.y = s * .67; g.add(n);
  for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.BoxGeometry(s * .02, s * .28, s * .22), Rm); f.position.set(Math.cos(i * PI / 2) * s * .14, -s * .38, Math.sin(i * PI / 2) * s * .14); f.rotation.y = -i * PI / 2; g.add(f); }
  const fl = new T.Mesh(new T.ConeGeometry(s * .11, s * .7, 10), new T.MeshBasicMaterial({ color: 0xffa000, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); fl.position.y = -s * .85; fl.rotation.x = PI; g.add(fl);
  g.userData.s = s; g.visible = false; G.scene.add(g); return g; }
function powMissile(M) {
  if (!M || M.st !== 'pilot') return; if ((M.misCd || 0) > G.elapsed) { say(adT('🚀 Füzeler yeniden doluyor…'), 1); return; }
  M.misCd = G.elapsed + 7; const p = camAim(M); p.y = gnd(p.x, p.z); const R0 = M.H * .5;
  clearPeople(p.x, p.z, R0 + 25);   // önce herkes kaçar
  const mk = new T.Mesh(geo('ringg', () => new T.RingGeometry(.86, 1, 48)), new T.MeshBasicMaterial({ color: 0xff1744, transparent: true, opacity: .95, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
  mk.rotation.x = -PI / 2; mk.position.set(p.x, p.y + .5, p.z); mk.scale.setScalar(R0); G.scene.add(mk);
  const mk2 = dz(M, 'mis'), Dn = DESN[M.type], n = Dn && Dn.o && Dn.o.misN ? Math.round(Dn.o.misN) : 8; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * R0 * .85, tp = new V3(p.x + Math.cos(a) * r, 0, p.z + Math.sin(a) * r); tp.y = gnd(tp.x, tp.z);
    MIS.push({ k: mk2, o: misMesh(M.H, mk2), from: tp.clone().add(new V3(rnd(-70, 70), 330 + rnd(0, 90), rnd(-70, 70))), to: tp, t: -1.3 - i * .24, d: 1.15, src: M, mk, last: i === n - 1, c: p, R0 }); }
  say('🚀 ' + adT('Füzeler yolda! İşaretli yerden herkes uzaklaşıyor'), 1.8); snd('whistle', { gain: .9 }); snd('roboarm', { open: true, gain: .5 });
}
function misTick(dt) {
  for (let i = MIS.length - 1; i >= 0; i--) { const F = MIS[i]; F.t += dt;
    if (F.mk && F.mk.parent) { const k = .7 + .3 * Math.sin(G.elapsed * 12); F.mk.material.opacity = k; F.mk.scale.setScalar(F.R0 * (1 + .06 * Math.sin(G.elapsed * 6))); if (F.t < 0 && Math.random() < dt * 3) clearPeople(F.c.x, F.c.z, F.R0 + 25); }
    if (F.t < 0) continue; const u = Math.min(1, F.t / F.d); F.o.visible = true;
    F.o.position.lerpVectors(F.from, F.to, u); XA.subVectors(F.to, F.from).normalize(); F.o.quaternion.setFromUnitVectors(UPY, XA);
    if (Math.random() < .7) dust(F.o.position.x, F.o.position.y, F.o.position.z, F.o.userData.s * .25, 0, 0, 0, 0xbdbdbd);
    if (u >= 1) { const p = F.to, H = F.src ? F.src.H : 40; G.scene.remove(F.o); MIS.splice(i, 1);
      const fk = F.k || 1; blast(p, H * .2 * Math.sqrt(fk), 320 * fk, F.src, { bld: 1700 * fk }); ring(p, 1, H * .55 * Math.sqrt(fk), 0xff6d00, .7); ring(p, 1, H * .35 * Math.sqrt(fk), 0xffffff, .45); crater(p, H * .12 * Math.sqrt(fk)); shake(.6); snd('boom', { at: p, gain: 1 });
      for (let k = 0; k < 18; k++) dust(p.x, p.y + 1, p.z, H * .06, 6, rnd(-9, 9), rnd(-9, 9), Math.random() < .5 ? 0xff9100 : 0x424242);
      if (F.last && F.mk.parent) { G.scene.remove(F.mk); F.mk.material.dispose(); } }
  }
}

/* ---------- 🦾 8 sırt kolu ---------- */
function powArms(M) { if (!M) return; const B = M.barms || (M.barms = barmsBuild(M)); B.on = !B.on; say(B.on ? adT('🦾 8 sırt kolu açıldı · F / sol tık: kollar uzanıp vurur · sağ tık: kol lazerleri · Z: kapat') : adT('🦾 Sırt kolları kapandı'), 2.4); snd('roboarm', { open: B.on, gain: 1 }); }
function barmsBuild(M) {
  const g = new T.Group(), arms = [], S0 = M.H / 10, neon = M.t.neon || 0x00e5ff;
  const mat = new T.MeshStandardMaterial({ color: 0x263238, metalness: .85, roughness: .3 }), jm = new T.MeshStandardMaterial({ color: neon, emissive: neon, emissiveIntensity: 1.6 }), tipM = new T.MeshStandardMaterial({ color: 0xff1744, emissive: 0xff1744, emissiveIntensity: 2.6 });
  const am = new T.MeshStandardMaterial({ color: 0x90a4ae, metalness: .8, roughness: .28, envMap: envMap(), envMapIntensity: 1.1 }), sv = new T.MeshStandardMaterial({ color: 0xcfd8dc, metalness: .92, roughness: .2, envMap: envMap() }), S1b = gSph(), gCl = () => geo('claw', () => new T.ConeGeometry(1, 1, 8).translate(0, .5, 0));
  for (let i = 0; i < 8; i++) { const side = i % 2 ? -1 : 1, row = i >> 1, root = new T.Group(); root.position.set(side * S0 * .32, S0 * (.35 - row * .14), -S0 * .3);
    const segs = []; let par = root; const L = S0 * 2.3;
    const D = detBag();
    for (let k = 0; k < 3; k++) { const sg = new T.Group(); if (k) sg.position.y = L; par.add(sg); segs.push(sg); par = sg; const r0 = S0 * (.085 - k * .016), r1 = S0 * (.1 - k * .016);
      D.put(sg, mat, cyl(.5, .5, 1, 10), 0, L / 2, 0, r0 * 2, L, r0 * 2);   // iç gövde
      D.put(sg, am, cyl(.5, .45, 1, 10), 0, L * .38, 0, r1 * 2.5, L * .5, r1 * 2.5); D.put(sg, am, cyl(.45, .5, 1, 10), 0, L * .8, 0, r1 * 2.2, L * .22, r1 * 2.2);   // zırh kovanları
      for (const q of [-1, 1]) D.put(sg, sv, cyl(.5, .5, 1, 6), q * r1 * 1.45, L * .55, 0, r0 * .5, L * .78, r0 * .5);   // yan hidrolik miller
      D.put(sg, jm, tor(.5, .08), 0, L * .64, 0, r1 * 2.7, r1 * 2.7, r1 * 2.7, PI / 2); D.put(sg, jm, S1b, 0, 0, 0, r1 * 2, r1 * 2, r1 * 2);   // neon halka + eklem
      D.put(sg, sv, cyl(.5, .5, 1, 14), 0, 0, 0, r1 * 2.6, r1 * .7, r1 * 2.6, 0, 0, PI / 2);   // eklem diski
      for (let i = 0; i < 4; i++) D.put(sg, jm, S1b, Math.cos(i * PI / 2) * r1 * 1.25, L * .2 + i * L * .12, Math.sin(i * PI / 2) * r1 * 1.25, r0 * .35, r0 * .35, r0 * .35);   // LED noktaları
      D.done(); }
    const tip = new T.Group(); tip.position.y = L; par.add(tip);
    for (let q = 0; q < 3; q++) { const a = q / 3 * TAU, pr = new T.Mesh(gCl(), tipM); pr.position.set(Math.cos(a) * S0 * .07, S0 * .1, Math.sin(a) * S0 * .07); pr.scale.set(S0 * .05, S0 * .3, S0 * .05); pr.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); tip.add(pr); }   // üç çatallı pençe
    const lens = new T.Mesh(S1b, new T.MeshBasicMaterial({ color: 0xff5252 })); lens.scale.setScalar(S0 * .07); lens.position.y = S0 * .04; tip.add(lens); const tr = new T.Mesh(tor(.5, .1), sv); tr.scale.setScalar(S0 * .2); tr.rotation.x = PI / 2; tip.add(tr);   // lazer merceği
    const dir = new V3(side * (.95 + row * .15), .9 - row * .45, -.6).normalize(); root.quaternion.setFromUnitVectors(UPY, dir);
    root.scale.setScalar(.001); g.add(root); arms.push({ root, segs, tip, side, row, ph: Math.random() * TAU, q0: root.quaternion.clone(), st: -1, stP: null, hit: false, L: L * 3 }); }
  G.scene.add(g); return { g, arms, on: false, k: 0, beams: [], bT: 0, S0 };
}
function armsStrike(M) { const B = M.barms; if (!B || !B.on || B.k < .8) return false; const p = camAim(M); B.arms.forEach((a, i) => { a.st = -i * .07; a.hit = false; a.stP = p.clone().add(new V3(rnd(-1, 1) * M.H * .08, rnd(0, 1) * M.H * .05, rnd(-1, 1) * M.H * .08)); }); snd('roboarm', { open: true, gain: .8 }); return true; }
function barmsTick(M, dt) {
  const B = M.barms; if (!B) return; if (M.st === 'dead' || !MK.list.includes(M)) { G.scene.remove(B.g); for (const b of B.beams) G.scene.remove(b); M.barms = null; return; }
  B.k = clamp(B.k + (B.on ? dt * 1.6 : -dt * 2.2), 0, 1); B.g.visible = B.k > .01; if (!B.g.visible) { for (const b of B.beams) b.visible = false; return; }
  const ch = M.J.chest || M.J.root; ch.getWorldPosition(B.g.position); B.g.quaternion.setFromAxisAngle(UPY, M.h); B.g.updateMatrixWorld(true);
  const t = G.elapsed, las = M.beam && M.aimP && B.k > .9, gq = TQ2.copy(B.g.quaternion).invert();
  B.arms.forEach((a, i) => { const ks = ss(clamp(B.k * 1.3 - i * .04, 0, 1)); let stretch = 1, aim = null;
    if (a.st > -9 && a.stP) { a.st += dt; if (a.st > 0) { const u = a.st / .5; aim = a.stP; if (!a.hit && u > .45) { a.hit = true; blast(a.stP, M.H * .06, 140, M, { bld: 500, quiet: i % 2 === 1 }); if (i % 3 === 0) snd('hit', { at: a.stP, gain: .7 }); for (let k = 0; k < 6; k++) dust(a.stP.x, a.stP.y + .5, a.stP.z, M.H * .03, 4, rnd(-5, 5), rnd(-5, 5), 0x9e9e9e); } if (u >= 1) { a.st = -10; a.stP = null; } } }
    else if (las) aim = M.aimP;
    if (aim) { a.root.getWorldPosition(XA); XB.subVectors(aim, XA); const D = XB.length(); XB.normalize().applyQuaternion(gq); TQ.setFromUnitVectors(UPY, XB); a.root.quaternion.slerp(TQ, 1 - Math.exp(-14 * dt)); for (const sg of a.segs) sg.rotation.set(0, 0, 0); stretch = a.st > 0 ? clamp(D / a.L, 1, 4) * Math.sin(Math.min(1, a.st / .5) * PI) + 1 * (1 - Math.sin(Math.min(1, a.st / .5) * PI)) : 1; }
    else { a.root.quaternion.slerp(a.q0, 1 - Math.exp(-5 * dt)); const w = Math.sin(t * 1.6 + a.ph); a.segs[1].rotation.set(.35 + w * .18, 0, a.side * .25); a.segs[2].rotation.set(.45 - w * .22, 0, -a.side * .2); }
    a.root.scale.set(ks, ks * Math.max(1, stretch), ks); });
  // 🔴 kol lazerleri (insanlara isabet etmez: hedeften önce herkes kaçar)
  while (B.beams.length < 8) B.beams.push(beamMesh(0xff1744));
  B.beams.forEach((b, i) => { if (!las) { b.visible = false; return; } B.arms[i].tip.getWorldPosition(XA); beamSet(b, XA, XB.copy(M.aimP).add(XC.set(Math.sin(i * 1.7) * M.S * .4, 0, Math.cos(i * 1.7) * M.S * .4)), M.S * .07); });
  if (las) { B.bT -= dt; if (B.bT <= 0) { B.bT = .25; blast(M.aimP, M.H * .08, 70, M, { bld: 260, quiet: true }); } }
}

/* ---------- ⚡ çift güç lazeri (iki avuç) ---------- */
function powTwin(M) { if (!M || (M.act && M.act.k !== 'hurt')) return; M.act = { k: 'twin', t: 0, d: 4.4, hT: 0 }; M.twinAim = camAim(M); snd('grow', { gain: .9 }); snd('magic', { at: M.pos, gain: .6 }); say('⚡ ' + adT('Çift güç lazeri: şarj ediliyor…'), 1.3); }
function twinFx(M) { return M.twin || (M.twin = { b: [beamMesh(0x40c4ff), beamMesh(0x40c4ff)], g: [glowBall(0x80d8ff), glowBall(0x80d8ff)], hit: glowBall(0xffffff) }); }
function twinPose(M, P) { const A = M.act; if (!A || A.k !== 'twin' || !M.twinAim) return; const u = A.t;
  for (const s of [0, 1]) { const p = s ? 'r' : 'l'; armAim(M, s, M.twinAim, AO); P[p + 'sf'] = AO.sf; P[p + 'sa'] = AO.sa + (s ? .05 : .05); P[p + 'e'] = u < 1 ? .35 : .04; P[p + 'wf'] = -1.25; P[p + 'wt'] = 0; for (let f = 0; f < 5; f++) P[p + 'c' + f] = 0; }
  P.sx -= .08; P.hy -= .25; P.llf += .2; P.rlf -= .15; P.llk += .25; P.rlk += .3; M.rate = 14; }
function twinTick(M, dt) {
  const A = M.act, F = M.twin; if (!A || A.k !== 'twin') { if (F) { for (const b of F.b) b.visible = false; for (const g of F.g) g.visible = false; F.hit.visible = false; } return; }
  const fx = twinFx(M); if (MK.pilot === M) M.twinAim = camAim(M); const aim = M.twinAim, t = A.t, fire = t > 1 && t < A.d - .25;
  for (const s of [0, 1]) { const pp = M.J.arm[s].palm.getWorldPosition(XA), g = fx.g[s]; g.visible = true; g.position.copy(pp); g.scale.setScalar(M.S * (t < 1 ? .15 + t * .35 : .5 + Math.sin(t * 40) * .06)); if (fire) beamSet(fx.b[s], pp, aim, M.S * .3 * dz(M, 'beam')); else fx.b[s].visible = false; }
  fx.hit.visible = fire; if (fire) { fx.hit.position.copy(aim); fx.hit.scale.setScalar(M.S * (1.2 + Math.random() * .5)); A.hT -= dt; if (A.hT <= 0) { A.hT = .12; blast(aim, M.H * .16, 260, M, { bld: 1500, quiet: Math.random() < .6 }); if (Math.random() < .35) crater(aim, M.H * .08); shake(.35); } if (Math.random() < dt * 6) snd('thunder', { at: aim, gain: .5 }); }
  if (t > 1 && !A.f0) { A.f0 = true; snd('boom', { gain: .9 }); say('⚡⚡ ' + adT('ÇİFT GÜÇ LAZERİ!'), 1.2); }
}

/* ---------- 🤲 meka seni taşısın ---------- */
const CAR = { on: false, M: null, ph: '', t: 0, dest: null, name: '', en: null, fT: 0, hT: 0, lt: null };
const LOT_N = { police: '👮 Polis Merkezi', hospital: '🏥 Hastane', bank: '🏦 Banka', home: '🏠 Dairem', jobs: '💼 İş Merkezi', gym: '🏋️ Spor Salonu', club: '💃 Dans Kulübü', art: '🎨 Resim Atölyesi', garage: '🚕 Garaj', pond: '🎣 Balık Gölü', stage: '🎸 Sokak Sahnesi', court: '🏀 Basket Sahası', plaza: '⛲ Şehir Meydanı', rest1: '🍔 Lezzet Durağı', rest2: '🍕 Pizza Sokak', build: '🏗️ İnşaat' };
function carryDests() {
  const L = [], P = G.player.position; try { const h = vrRayFrom(); if (h) L.push(['📍 ' + adT('Baktığım yer'), h]); } catch (e) {}
  if (inCity()) { const A = G.AREAS.city; for (const l of Object.values(G.CITY.lots || {})) { if (!LOT_N[l.t]) continue; const sp = l.spot || l; L.push([adT(LOT_N[l.t]), new V3(A.cx + sp.x, 0, A.cz + sp.z)]); } }
  const A = G.AREAS && G.AREAS[G.curKey]; if (A) { L.push(['🏁 ' + adT('Bölgenin ortası'), new V3(A.cx, 0, A.cz)]); const r = Math.min(A.r || 300, 1500) * .6, a = Math.random() * TAU; L.push(['🎲 ' + adT('Uzak rastgele bir yer'), new V3(A.cx + Math.cos(a) * r, 0, A.cz + Math.sin(a) * r)]); }
  for (const d of L) d[1].y = gnd(d[1].x, d[1].z); return L.filter(d => Math.hypot(d[1].x - P.x, d[1].z - P.z) > 25);
}
function vrRayFrom() { const c = G.camera; if (!c) return null; const d = c.getWorldDirection(new V3()), o = c.position.clone(); for (let s = 3; s < 1500; s *= 1.04) { const p = o.clone().addScaledVector(d, s); if (p.y <= gnd(p.x, p.z)) { p.y = gnd(p.x, p.z); return p; } } return null; }
function carryUI(open = true) {
  let el = $('mechCarry'); if (!el) { document.body.insertAdjacentHTML('beforeend', '<div id="mechCarry"></div>'); el = $('mechCarry'); for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'click', 'wheel']) el.addEventListener(ev, e => e.stopPropagation(), { passive: ev !== 'click' }); el.addEventListener('click', carryClick); }
  if (!open) { el.classList.remove('on'); MK.ui = false; try { if (!G.touchMode && !G.lockFailed && G.started) G.tryLock(); } catch (e) {} return ''; }
  if (MK.pilot) { say(adT('🤲 Önce mekadan in (X)'), 1.6); return ''; } if (G.giant) { say(adT('🤲 Önce normal boyuta dön'), 1.6); return ''; } if (CAR.on) { say(adT('🤲 Zaten taşınıyorsun'), 1.2); return ''; }
  MK.ui = true; try { if (document.pointerLockElement) document.exitPointerLock(); if (G.ADM && G.ADM.open && G.admToggle) G.admToggle(false); } catch (e) {}
  const own = MK.list.filter(m => !m.enemy && !m.remote && m.kind === 'hum' && m.st !== 'dead'), P = G.player.position;
  const types = Object.entries(TYPES).filter(([k, t]) => t && t.tr && !t.kind && !t.enemy && t.H);
  CAR.ui = CAR.ui || { m: own.length ? 'o0' : 't:meta', d: 0 }; if (CAR.ui.m.startsWith('o') && !own[+CAR.ui.m.slice(1)]) CAR.ui.m = 't:meta'; CAR.dl = carryDests(); if (CAR.ui.d >= CAR.dl.length) CAR.ui.d = 0;
  const b = (k, v, l, cur) => `<button type="button" data-${k}="${v}" class="${cur ? 'on' : ''}">${l}</button>`;
  el.innerHTML = `<h4>🤲 ${adT('Meka seni taşısın')}<button type="button" data-x="1">✕</button></h4><div class="ct">1 · ${adT('Meka seç')}</div><div class="cg">${own.map((m, i) => b('m', 'o' + i, `${m.t.ic} ${tn(m.t)}<small>${Math.round(Math.hypot(m.pos.x - P.x, m.pos.z - P.z))} m · ${Math.round(m.H)} m boy</small>`, CAR.ui.m === 'o' + i)).join('')}${types.map(([k, t]) => b('m', 't:' + k, `${t.ic} ${tn(t)}<small>${adT('yeni çağır')}</small>`, CAR.ui.m === 't:' + k)).join('')}</div>
    <div class="ct">2 · ${adT('Nereye?')}</div><div class="cg">${CAR.dl.map((d, i) => b('d', i, `${d[0]}<small>${Math.round(Math.hypot(d[1].x - P.x, d[1].z - P.z))} m</small>`, CAR.ui.d === i)).join('') || '<i>' + adT('Bu bölgede uzak yer yok') + '</i>'}</div>
    <button type="button" class="cgo" data-go="1">🤲 ${adT('Başla: avucuna al ve götür')}</button><div class="ch">${adT('Ara sahnede Space: geç · yolda X: hemen in')}</div>`;
  el.classList.add('on'); return '🤲';
}
function carryClick(e) { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { carryUI(false); return; } if (b.dataset.m) { CAR.ui.m = b.dataset.m; carryUI(); return; } if (b.dataset.d) { CAR.ui.d = +b.dataset.d; carryUI(); return; }
  if (b.dataset.go) { const D = CAR.dl[CAR.ui.d]; if (!D) return; carryUI(false); let M = null; const own = MK.list.filter(m => !m.enemy && !m.remote && m.kind === 'hum' && m.st !== 'dead');
    if (CAR.ui.m.startsWith('o')) M = own[+CAR.ui.m.slice(1)]; else { const k = CAR.ui.m.slice(2); M = spawn(k, TYPES[k].H || 40, {}); }
    if (M) carryStart(M, D[1].clone(), D[0]); } }
function carryStart(M, dest, name) {
  try { if (G.RIDE && G.RIDE.on && G.rideExit) G.rideExit(); } catch (e) {}
  Object.assign(CAR, { on: true, M, ph: 'wait', t: 0, dest, name, en: null, fT: 0, hT: 0, lt: null }); G.RACE_LOCK = true; M.sit = M.dance = false; M.act = null; if (M.hold) dropHold(M);
  say('📣 ' + tn(M.t) + adT(' geliyor: seni avucuna alacak'), 2);
}
function carryEnd(msg) { const M = CAR.M; CAR.on = false; CAR.M = null; CAR.ph = ''; document.body.classList.remove('mechCine'); if (CAR.lb) CAR.lb.visible = false; for (const g of CAR.gl || []) g.visible = false;
  if (M && M.st === 'carry') { M.st = 'bot'; M.stT = 0; M.callT = 0; M.fly = false; } G.RACE_LOCK = !!(MK.cine || MK.boarding || MK.pilot); try { G.charHolder.visible = true; } catch (e) {} if (msg) say(msg, 2); }
function carryInput(M, dt) {
  const I = { mv: new V3(), run: false, up: false, down: false, face: null }, P = G.player.position, ph = CAR.ph, H = M.H;
  if (ph === 'come') { const dx = P.x - M.pos.x, dz = P.z - M.pos.z, d = Math.hypot(dx, dz); I.face = Math.atan2(dx, dz); if ((CAR.sc = (CAR.sc || 0) - dt) <= 0) { CAR.sc = .3; scareAround(M, H * 1.3); }
    if (d > H * 4 && !M.fly) { M.fly = true; M.vy = H * .5; M.pos.y += 1; } if (M.fly) { I.mv.set(dx / d, 0, dz / d); I.run = d > H * 3; const g = gnd(M.pos.x, M.pos.z); I.up = M.pos.y < g + H * .6; if (d < H * 1.1) { I.mv.set(0, 0, 0); I.down = true; } }
    else if (d > H * .3) { I.mv.set(dx / d, 0, dz / d); I.run = d > H * 1.4; } else { CAR.ph = 'offer'; CAR.t = 0; M.vel.set(0, 0, 0); document.body.classList.add('mechCine'); say('🤲 ' + tn(M.t) + adT(' diz çöküp avucunu yan tuttu'), 1.8); snd('roboarm', { open: true }); } }
  else if (ph === 'travel') { const D = CAR.dest, dx = D.x - M.pos.x, dz = D.z - M.pos.z, d = Math.hypot(dx, dz), g = gnd(M.pos.x, M.pos.z);
    if (!M.fly) { M.fly = true; M.vy = H * .9; M.pos.y += 1; } if (d > H * .2) { I.mv.set(dx / d, 0, dz / d); I.run = d > H * 2.5; I.face = Math.atan2(dx, dz); } I.up = M.pos.y < g + H * .9; I.down = M.pos.y > g + H * 1.6;
    if (d < H * .3 || (CAR.t > 2 && d < H * .5 && Math.hypot(M.vel.x, M.vel.z) < H * .2)) { CAR.ph = 'land'; CAR.t = 0; } }
  else if (ph === 'land') { I.down = true; if (!M.fly) { CAR.ph = 'lower'; CAR.t = 0; document.body.classList.add('mechCine'); say('📍 ' + adT('Geldik: ') + CAR.name, 1.8); } }
  return I;
}
function carryPose(M, P) {
  const ph = CAR.ph, t = CAR.t; if (!ph || ph === 'wait' || ph === 'come') return;
  const R1 = (sf, sa, e, wt, c) => { P.rsf = sf; P.rsa = sa; P.re = e; P.rwt = wt; P.rwf = -.15; for (let f = 0; f < 4; f++) P['rc' + f] = c; P.rc4 = Math.min(.8, c + .1); };
  const L1 = (sf, sa, e, wt, c) => { P.lsf = sf; P.lsa = sa; P.le = e; P.lwt = wt; P.lwf = .1; for (let f = 0; f < 4; f++) P['lc' + f] = c; P.lc4 = c * .7; };
  if (ph === 'offer') { const kk = ss(Math.min(1, t / 1.1)); kneel(M, P, kk); R1(lerp(REST.rsf, .62, kk), .22, lerp(REST.re, .12, kk), 1.45 * kk, .04); P.sx += .3 * kk; return; }
  if (ph === 'close') { const u = ss(Math.min(1, t / 1.4)); kneel(M, P, 1 - u); P.sx += .3 * (1 - u); R1(lerp(.62, 1.05, u), lerp(.22, .05, u), lerp(.12, 1.55, u), 1.45, lerp(.04, .78, ss(Math.min(1, t / .9)))); return; }
  const cupK = ph === 'cup' ? ss(Math.min(1, t / 1.2)) : ph === 'lower' ? 1 - ss(Math.min(1, t / .6)) : 1;
  if (ph === 'lower') { const kk = ss(Math.min(1, t / 1.1)); kneel(M, P, kk); P.sx += .3 * kk; R1(lerp(1.05, .62, kk), .22, lerp(1.55, .12, kk), 1.45, lerp(.78, .04, ss((t - .9) / .6))); }
  else R1(1.05, .05, 1.55, 1.45, .78);
  if (CAR.en && (ph === 'travel' || ph === 'land')) { armAim(M, 0, CAR.en.p, AO); P.lsf = AO.sf; P.lsa = AO.sa; P.le = .05; P.lwf = -1.3; P.lwt = 0; for (let f = 0; f < 5; f++) P['lc' + f] = 0; }   // diğer elin avucundan lazer
  else L1(lerp(REST.lsf, 1.2, cupK), lerp(REST.lsa, -.18, cupK), lerp(REST.le, 1.6, cupK), lerp(0, -1.45, cupK), lerp(.2, .5, cupK));
  if (ph === 'travel' && M.fly) { P.rsf = 1.05; P.lsf = CAR.en ? P.lsf : 1.2; }
}
function carryTick(dt) {
  if (!CAR.on) return; const M = CAR.M; if (!M || M.st === 'dead' || !MK.list.includes(M)) { carryEnd(adT('🤲 Taşıma bitti')); return; } CAR.t += dt; const Pp = G.player.position, H = M.H;
  if (CAR.ph === 'wait') { if (M.st !== 'arrive' && M.st !== 'landing' && !MK.cine) { M.st = 'carry'; CAR.ph = 'come'; CAR.t = 0; } return; }
  if (M.st !== 'carry') M.st = 'carry';
  const A1 = M.J.arm[1], palm = A1.palm.getWorldPosition(XA), seat = XB.copy(palm); if (A1.pn) seat.y += H * .012; else { const n = XC.set(0, 0, 1).transformDirection(A1.hb.matrixWorld); seat.addScaledVector(n, H * .012); seat.y -= H * .01; }   // avucun içine (parmakların kıvrımına) otur
  if (CAR.ph === 'offer') { if (CAR.t > 1.1) { CAR.lt = CAR.lt || Pp.clone(); const u = ss(Math.min(1, (CAR.t - 1.1) / .9)); Pp.lerpVectors(CAR.lt, seat, u); } if (CAR.t > 2.1) { CAR.ph = 'close'; CAR.t = 0; snd('roboarm', { open: false }); say('✊ ' + adT('Avucunu yumruk gibi kapattı — içi güvenli'), 1.6); } }
  else if (CAR.ph === 'close') { Pp.copy(seat); if (CAR.t > 1.5) { CAR.ph = 'cup'; CAR.t = 0; say('🤲 ' + adT('Diğer elinin parmaklarıyla üstünü kubbe yaptı'), 1.6); } }
  else if (CAR.ph === 'cup') { Pp.copy(seat); if (CAR.t > 1.3) { CAR.ph = 'travel'; CAR.t = 0; document.body.classList.remove('mechCine'); say('✈️ ' + CAR.name + adT(' yolundayız · X: burada in'), 2.2); } }
  else if (CAR.ph === 'travel' || CAR.ph === 'land') { Pp.copy(seat); carryFight(M, dt); }
  else if (CAR.ph === 'lower') { if (CAR.t < 1.6) Pp.copy(seat); else { CAR.lt2 = CAR.lt2 || seat.clone(); const out = CAR.lt2.clone().add(XC.set(Math.sin(M.h + PI / 2) * H * .12, 0, Math.cos(M.h + PI / 2) * H * .12)); out.y = gnd(out.x, out.z); Pp.lerp(out, Math.min(1, dt * 4)); } if (CAR.t > 2.4) { CAR.lt2 = null; carryEnd('📍 ' + CAR.name + ' · ' + adT('indin! 🤲')); return; } }
  try { G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; G.facing = M.h; G.charHolder.visible = true; } catch (e) {}
}
function carryFight(M, dt) {   // yolda düşman: diğer elin avucundan güçlü lazer (insanlar hedef değildir)
  CAR.fT -= dt; if (CAR.fT <= 0) { CAR.fT = .5; let best = null, bd = M.H * 9; for (const t of targets(M)) { if (t.mech && !t.mech.enemy && !foe(M, t.mech)) continue; const d = t.p.distanceTo(M.pos); if (d < bd) { bd = d; best = t; } } if (best && !CAR.en) say('⚡ ' + adT('Düşman! Avucun içinden lazer!'), 1.2); CAR.en = best; }
  const lb = CAR.lb || (CAR.lb = beamMesh(0xff4081)); CAR.gl = CAR.gl || [glowBall(0xff80ab)];
  if (!CAR.en) { lb.visible = false; CAR.gl[0].visible = false; return; }
  const pp = M.J.arm[0].palm.getWorldPosition(new V3()), tp = CAR.en.p.clone(); tp.y += (CAR.en.h || 2) * .5; beamSet(lb, pp, tp, M.S * .22); CAR.gl[0].visible = true; CAR.gl[0].position.copy(pp); CAR.gl[0].scale.setScalar(M.S * .35);
  CAR.hT -= dt; if (CAR.hT <= 0) { CAR.hT = .15; blast(tp, M.H * .1, 240, M, { bld: 400, quiet: true }); if (Math.random() < .3) snd('thunder', { at: tp, gain: .4 }); }
}
function carryCam(camera) {
  const M = CAR.M; if (!M || CAR.ph === 'wait') return false; const H = M.H, P = G.player.position, palm = M.J.arm[1].palm.getWorldPosition(new V3());
  if (CAR.ph === 'come') { const dx = P.x - M.pos.x, dz = P.z - M.pos.z, d = Math.hypot(dx, dz) || 1; camera.position.set(P.x + dx / d * 7 + dz / d * 3, P.y + 2.6, P.z + dz / d * 7 - dx / d * 3); MK.look.copy(M.pos).y += H * .45; }
  else if (CAR.ph === 'travel' || CAR.ph === 'land') { const f = XA.set(Math.sin(M.h), 0, Math.cos(M.h)), r = XB.set(Math.cos(M.h), 0, -Math.sin(M.h)); camera.position.copy(M.pos).addScaledVector(f, -H * 1.25).addScaledVector(r, H * .55); camera.position.y += H * .95; MK.look.copy(palm); }
  else { const a = M.h + PI / 2 + CAR.t * .22 * (CAR.ph === 'cup' ? -1 : 1), up = CAR.ph === 'cup' ? .55 : .3, d = H * (CAR.ph === 'offer' ? .34 : .26); camera.position.set(palm.x + Math.sin(a) * d, palm.y + H * up * .5, palm.z + Math.cos(a) * d); MK.look.copy(palm); }
  const g = gnd(camera.position.x, camera.position.z) + 1.2; if (camera.position.y < g) camera.position.y = g; return true;
}
function carryKey(code) {
  if (code === 'Space' && ['offer', 'close', 'cup'].includes(CAR.ph)) { CAR.ph = 'travel'; CAR.t = 0; document.body.classList.remove('mechCine'); say('✈️ ' + CAR.name + adT(' yolundayız · X: burada in'), 2); }
  else if (code === 'Space' && CAR.ph === 'lower') CAR.t = Math.max(CAR.t, 2.3);
  else if ((code === 'Escape' || code === 'KeyX') && CAR.ph === 'travel') { CAR.dest = CAR.M.pos.clone(); CAR.name = adT('Burası'); }
  else if (code === 'Escape' && (CAR.ph === 'come' || CAR.ph === 'wait')) carryEnd(adT('🤲 Vazgeçtin'));
}

/* =========================================================================================
   📣 ÇAĞIRINCA SADECE O GELİR · 🫴 OMZUNA ALMA ARA SAHNESİ · ⚔️ SALDIR (tüm mekalar: küçük düşmanı ayağıyla ezer)
   (sadece düşman meka / uzaylı / canavar hedeflenir — insanlar asla)
   ========================================================================================= */
function leaveMech(M) { if (!M || M.t.sari || M === MK.pilot || M === MK.boarding || M.remote || M.enemy || M.st === 'dead' || M.st === 'leave') return; if (CAR.M === M) carryEnd(); if (M.hold) dropHold(M, false); M.st = 'leave'; M.stT = 0; M.act = null; M.atk = null; snd('jet', { at: M.pos, gain: .6 }); }
function leaveTick(M, dt) { M.stT += dt; M.fly = true; M.flyK = 1; M.fwdK = 1.3; M.bank = 0; M.vel.set(0, 0, 0); M.pos.y += (M.H * .3 + M.stT * M.H * 1.4) * dt;
  if (Math.random() < dt * 25) { const a = M.kind === 'hum' ? M.J.leg[0].sole.getWorldPosition(TV[0]) : TV[0].copy(M.pos); dust(a.x, a.y, a.z, M.S, -2, 0, 0, 0xffa040); }
  if (M.stT > 2.4) { removeMech(M); return true; } return false; }
function shoulderStart(M) {
  if (MK.pilot || MK.boarding || M.enemy || M.kind !== 'hum' || M.remote || M.st === 'dead') return;
  try { if (G.RIDE && G.RIDE.on && G.rideExit) G.rideExit(); } catch (e) {}
  M.st = 'board'; M.stT = 0; M.act = null; M.bd = { ph: 'S0', t: 0, from: G.player.position.clone() }; G.RACE_LOCK = true; MK.boarding = M; document.body.classList.add('mechCine'); MK.prompt = null;
  try { G.clearInputs && G.clearInputs(); } catch (e) {}
  say('🫴 ' + tn(M.t) + adT(' seni omzuna alıyor… (Space: geç)'), 2.2);
}
function shoulderSeat(M, out) { if (M.vrm) return out.copy(M.J.ride.position); M.J.arm[1].sh.getWorldPosition(out); out.y += M.S * .42; return out; }
function palmSeat(M, out) { M.J.arm[1].palm.getWorldPosition(out); out.y += M.S * .05; return out; }
function shoulderInput(M) {   // S0: oyuncunun önüne yürü (sağ eli oyuncuya gelecek şekilde)
  const I = { mv: new V3(), run: false, up: false, down: false, face: null }, P = G.player.position, b = M.bd;
  const f = TV[7].set(P.x - M.pos.x, 0, P.z - M.pos.z), d = f.length() || 1; I.face = Math.atan2(f.x, f.z);
  if (!b.tg) { const k = Math.min(d, M.H * .3) / d; b.tg = { x: P.x - f.x * k, z: P.z - f.z * k }; }   // sabit hedef: oyuncunun önünde, avucunu uzatabileceği mesafe
  const gx = b.tg.x - M.pos.x, gz = b.tg.z - M.pos.z, gd = Math.hypot(gx, gz);
  if (gd > M.H * .06 && b.t < 7) { I.mv.set(gx / gd, 0, gz / gd).multiplyScalar(Math.min(1, gd / (M.H * .3) + .3)); I.run = gd > M.H * 1.4; }
  else if (Math.hypot(M.vel.x, M.vel.z) < M.H * .25 || b.t > 7) { b.ph = 'S1'; b.t = 0; snd('roboarm', { open: true, gain: .9 }); }
  return I;
}
function shoulderTick(M, dt) {
  const b = M.bd; b.t += dt; const pl = G.player.position;
  if (b.ph === 'S0') b.from.copy(pl);
  else if (b.ph === 'S1') { if (b.t > 1.05) { const u = ss(Math.min(1, (b.t - 1.05) / .7)); pl.lerpVectors(b.from, palmSeat(M, TV[1]), u); pl.y += Math.sin(u * PI) * Math.min(3, M.S * .25); }
    if (b.t > 2) { b.ph = 'S2'; b.t = 0; say('🫴 ' + adT('Avucunda yukarı kalkıyorsun…'), 1.4); snd('roboarm', { gain: .7 }); } }
  else if (b.ph === 'S2') { pl.copy(palmSeat(M, TV[1])); if (b.t > 2) { if (b.thr) { b.ph = 'T'; b.t = 0; snd('roboarm', { gain: .9 }); } else { b.ph = 'S3'; b.t = 0; b.from2 = pl.clone(); } } }
  else if (b.ph === 'T') { const r = b.thr; if (!r.rel) { pl.copy(palmSeat(M, TV[1])); if (b.t > .86) { r.rel = true; r.t = 0; r.a = pl.clone(); r.dur = clamp(r.a.distanceTo(r.p) / 130, 1.1, 3.2); snd('jet', { gain: 1 }); snd('throw', { gain: 1 }); } }
    else { r.t += dt; const u = Math.min(1, r.t / r.dur); pl.lerpVectors(r.a, r.p, ss(u)); pl.y += Math.sin(u * PI) * r.a.distanceTo(r.p) * .12; try { G.facing = Math.atan2(r.p.x - r.a.x, r.p.z - r.a.z); } catch (e) {}
      if (u >= 1) { M.st = 'bot'; M.bd = null; MK.boarding = null; G.RACE_LOCK = !!(MK.pilot || MK.cine); try { r.done && r.done(); } catch (e) { console.warn(e); } return; } } }
  else if (b.ph === 'S3') { const u = ss(Math.min(1, b.t / .7)); pl.lerpVectors(b.from2, shoulderSeat(M, TV[1]), u); pl.y += Math.sin(u * PI) * Math.min(3, M.S * .2); if (b.t > 1.2) { shoulderSeat(M, pl); shoulderDone(M); return; } }
  try { G.facing = b.ph === 'S3' ? M.h : M.h + PI; } catch (e) {}
  G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; G.charHolder.visible = true;
}
const isSh = b => !!b && (String(b.ph)[0] === 'S' || b.ph === 'T');
function grabThrow(M, target, done) {   // 🌟 Süper Macera: meka oyuncuyu avucuna alır, kaldırır ve hedefe fırlatır
  if (!M || M.kind !== 'hum' || M.st === 'dead' || MK.boarding) return false; if (MK.pilot) try { forceOut(MK.pilot); MK.pilot.st = 'bot'; MK.pilot = null; } catch (e) {}
  M.st = 'board'; M.stT = 0; M.act = null; M.atk = null; M.bd = { ph: 'S1', t: 0, from: G.player.position.clone(), thr: { p: target.clone(), done } }; MK.boarding = M; G.RACE_LOCK = true; snd('roboarm', { open: true, gain: .9 }); return true;
}
function shoulderDone(M) { M.shoulder = true; M.offer = false; document.body.classList.remove('mechCine'); enterPilot(M); say('🫴 ' + tn(M.t) + adT(' omzundasın · ⚔️ 5 / Saldır: yakındaki düşmana saldır · X: in'), 3); }
function shoulderPose(M, P) {
  const b = M.bd; if (!isSh(b) || b.ph === 'S0') return; const t = b.t, F = v => { for (let f = 0; f < 5; f++) P['rc' + f] = v; };
  if (b.ph === 'T') { const w = ss(Math.min(1, t / .7)), q = ss(clamp((t - .7) / .25, 0, 1)); P.rsf = lerp(lerp(SHP.sf, 2.7, w), .85, q); P.rsa = lerp(SHP.sa, .1, w); P.re = lerp(lerp(SHP.e, .9, w), .08, q); P.rwf = lerp(SHP.wf, -.4, q); P.sx += -.12 * w + .38 * q; P.hy -= .1 * q; F(lerp(.25, .05, q)); return; }   // 🚀 fırlatma
  if (b.ph === 'S1') { const kk = ss(Math.min(1, t / 1.0)); kneel(M, P, kk); P.sx += .32 * kk; P.rsf = .62 * kk; P.rsa = .2 * kk; P.re = .12 * kk; P.rwf = 1.45 * kk; F(.04); P.nx += .25 * kk; return; }
  if (b.ph === 'S2') { const u = ss(Math.min(1, t / 1.7)); kneel(M, P, 1 - u); P.sx += .32 * (1 - u); P.rsf = lerp(.62, SHP.sf, u); P.rsa = lerp(.2, SHP.sa, u); P.re = lerp(.12, SHP.e, u); P.rwf = lerp(1.45, SHP.wf, u); F(lerp(.04, .25, u)); P.ny -= .35 * u; P.nx += .25 * (1 - u); return; }
  const u = ss(clamp((t - .6) / .6, 0, 1)); P.rsf = lerp(SHP.sf, 0, u); P.rsa = lerp(SHP.sa, 0, u); P.re = lerp(SHP.e, 0, u); P.rwf = lerp(SHP.wf, 0, u); F(.25 * (1 - u)); P.ny -= .45 * (1 - u * .5);
}
const SHP = { sf: .75, sa: .25, e: 2.1, wf: .5 };   // eli omuz hizasına getiren poz
function shoulderCam(camera) {
  const M = MK.boarding, b = M && M.bd; if (!b || String(b.ph)[0] !== 'S') return false; const H = M.H, P = G.player.position, f = TV[5].set(Math.sin(M.h), 0, Math.cos(M.h)), r = TV[6].set(Math.cos(M.h), 0, -Math.sin(M.h));
  if (b.ph === 'S0') { const dx = P.x - M.pos.x, dz = P.z - M.pos.z, d = Math.hypot(dx, dz) || 1; camera.position.set(P.x + dx / d * 7 + dz / d * 4, P.y + 2.6, P.z + dz / d * 7 - dx / d * 4); MK.look.copy(M.pos); MK.look.y += H * .5; }
  else if (b.ph === 'S1') { const pp = palmSeat(M, TV[4]); camera.position.copy(pp).addScaledVector(r, -H * .3).addScaledVector(f, H * .28); camera.position.y += H * .08; MK.look.copy(pp); }
  else if (b.ph === 'S2') { const pp = palmSeat(M, TV[4]); camera.position.copy(pp).addScaledVector(r, -H * .34).addScaledVector(f, H * .3); camera.position.y += H * .02 + b.t * H * .02; MK.look.copy(pp); }
  else { const sp = shoulderSeat(M, TV[4]); camera.position.copy(sp).addScaledVector(f, H * .32).addScaledVector(r, -H * .24); camera.position.y += H * .07; MK.look.copy(sp); }
  const g = gnd(camera.position.x, camera.position.z) + 1.2; if (camera.position.y < g) camera.position.y = g; camera.lookAt(MK.look); return true;
}
/* ---------- ⚔️ saldır ---------- */
function atkFind(M) { let best = null, bd = M.H * 7; for (const t of targets(M)) { const d = Math.hypot(t.p.x - M.pos.x, t.p.z - M.pos.z); if (d < bd) { bd = d; best = t; } } return best; }
function atkAlive(a) { if (a.t.mech) return a.t.mech.st !== 'dead' && MK.list.includes(a.t.mech); a.chk = (a.chk || 0) - 1; if (a.chk <= 0) { a.chk = 15; a.ok = targets(a.M).some(x => x.id === a.t.id || x.p === a.t.p); } return a.ok !== false; }
function atkStart(M) {
  if (!M || M.st !== 'pilot') return; const t = atkFind(M); if (!t) { say(adT('⚔️ Yakında düşman yok'), 1.2); snd('click', { gain: .4 }); return; }
  if (M.kind !== 'hum') { const sz = t.mech ? t.mech.H * (t.mech.t.hgt || 1) : Math.max(1.5, t.h || 2); M.atkP = t.p.clone(); M.atkP.y += (t.h || 2) * .5; M.atkUntil = G.elapsed + 1.6; vfire(M, 'pri'); if (sz <= M.H * .5 && Math.hypot(t.p.x - M.pos.x, t.p.z - M.pos.z) < M.H * 3) setTimeout(() => { try { if (MK.pilot === M) vfire(M, 'spc'); } catch (e) {} }, 350); say('⚔️ ' + adT('Saldırı!'), .8); return; }
  const crush = atkBegin(M, t); say(crush ? '🦶 ' + adT('Ayağıyla ezmeye gidiyor!') : '⚔️ ' + adT('Saldırı! (düşman büyük: yumruk + çift lazer)'), 1.2); snd('roboarm', { gain: .5 });
}
function atkInput(M, dt) {
  const a = M.atk, I = { mv: new V3(), run: false, up: false, down: false, face: null }; a.T += dt;
  if (a.ph !== 'slam' && a.ph !== 'rec' && !atkAlive(a)) { M.atk = null; return I; }
  const ep = a.t.mech ? a.t.mech.pos : a.t.p, dx = ep.x - M.pos.x, dz = ep.z - M.pos.z, d = Math.hypot(dx, dz) || 1;
  (M.atkP || (M.atkP = new V3())).set(ep.x, ep.y + Math.min(a.t.h || 3, M.H) * .5, ep.z); M.atkUntil = G.elapsed + .5;
  if (a.ph === 'go') {   // ezme: sağ ayak düşmanın tam üstüne gelecek şekilde yaklaş
    const h0 = a.h0, c = Math.cos(h0), sn = Math.sin(h0), wx = a.lo.x * c + a.lo.z * sn, wz = -a.lo.x * sn + a.lo.z * c, tx = ep.x - wx, tz = ep.z - wz, gx = tx - M.pos.x, gz = tz - M.pos.z, gd = Math.hypot(gx, gz);
    I.face = h0; if (gd > M.H * .05) { I.mv.set(gx / gd, 0, gz / gd).multiplyScalar(Math.min(1, gd / (M.H * .25) + .2)); I.run = gd > M.H * 1.2; }
    if (a.t.mech && gd < M.H * .8) a.t.mech.downT = Math.max(a.t.mech.downT || 0, .9);   // dev ayağın gölgesinde sersemler, kaçamaz
    if (gd < M.H * .1 || a.T > 7) { a.ph = 'lift'; a.T = 0; snd('roboarm', { gain: .6 }); }
  } else if (a.ph === 'lift') { if (a.t.mech) a.t.mech.downT = Math.max(a.t.mech.downT || 0, .6); if (a.T > (a.cine ? 1.0 : .55)) { a.ph = 'slam'; a.T = 0; } }
  else if (a.ph === 'slam') { if (a.T > .18 && !a.hit) { a.hit = true; const p = M.J.leg[a.s].sole.getWorldPosition(new V3()); p.y = gnd(p.x, p.z); const dir = TV[1].set(dx / d, 0, dz / d);
      const close = Math.hypot(ep.x - p.x, ep.z - p.z) < Math.max(a.sz * .9, M.H * .16); if (close) try { a.t.hit(a.t.mech ? 99999 : 9999, dir, 0); } catch (e) {}
      blast(p, Math.max(a.sz * .9, M.H * .1), 400, M, { bld: 600, quiet: true }); crater(p, M.H * .09); ring(p, 1, M.H * .4, 0xffffff, .6); shake(.8); snd('stomp', { at: p, gain: 1 }); snd('boom', { at: p, gain: .7 });
      for (let i = 0; i < 24; i++) dust(p.x, p.y + .5, p.z, M.H * .06, 5, rnd(-8, 8), rnd(-8, 8), 0x7a6a55);
      if (close) { say('💥 ' + adT('EZİLDİ!'), 1.2); fame('mk_crush', 200, adT('🦶 Düşmanı ayağıyla ezdi')); } }
    if (a.T > .45) { a.ph = 'rec'; a.T = 0; } }
  else if (a.ph === 'rec') { if (a.T > .45) M.atk = null; }
  else if (a.ph === 'near') { I.face = Math.atan2(dx, dz); const want = M.H * .42 + (a.t.r || a.sz * .2); if (d > want && a.T < 7) { I.mv.set(dx / d, 0, dz / d); I.run = d > M.H * 1.5; } else { a.ph = 'hit'; a.T = 0; } }
  else if (a.ph === 'hit') { I.face = Math.atan2(dx, dz); if (!M.act) { if (a.n < 3) { startPunch(M); a.n++; } else { powTwin(M); a.ph = 'twin'; a.T = 0; } } }
  else if (a.ph === 'twin') { I.face = Math.atan2(dx, dz); if (!M.act || M.act.k !== 'twin') M.atk = null; }
  return I;
}
function atkPose(M, P) { const a = M.atk; if (!a) return; const l = a.s ? 'r' : 'l';
  if (a.ph === 'lift') { const u = ss(Math.min(1, a.T / .5)); P[l + 'lf'] += 1.3 * u; P[l + 'lk'] += 1.45 * u; P[l + 'ln'] -= .3 * u; P.sx -= .14 * u; P.lsa += .35 * u; P.rsa += .35 * u; P.nx += .3 * u; }
  else if (a.ph === 'slam') { const k = 1 - Math.min(1, a.T / .18); P[l + 'lf'] += 1.3 * k; P[l + 'lk'] += 1.45 * k; P.sx += .18 * (1 - k); P.hy -= .3 * (1 - k); P.nx += .3; }
  else if (a.ph === 'rec') { const k = Math.max(0, 1 - a.T / .45); P.hy -= .3 * k; P.sx += .18 * k; } }


/* =========================================================================================
   🦶 DÜŞMANLARI EZ komutu → düşmanlar bitince iki parmakla (çimdik) tutup en güvenli yüksek yere taşır (tüm insansı mekalar)
   🚶 serbest gezinti: indikten sonra insan gibi dolaşır, bir şeylere bakar, eğilir, kendince yıkar (insanlara asla)
   🛠️ MEKA ATÖLYESİ: mekanın seçilen noktasına temel şekiller, renk / malzeme / animasyon, füze ve lazer ayarları
   ========================================================================================= */
const QV = Array.from({ length: 8 }, () => new V3()), pk = a => a[Math.floor(Math.random() * a.length)];
MK.wreck = true;
function cmdList() { return MK.list.filter(m => !m.enemy && !m.remote && m.st === 'bot' && m !== MK.pilot); }
function crushCmd() {
  if (PIN.M) return; const L = cmdList(); if (!L.length) { say(adT('🤖 Komut verecek meka yok — önce meka çağır, sonra in'), 2.2); return; }
  for (const M of L) { M.cmd = { k: 'crush', t: 0, scan: 0 }; M.atk = null; M.rm = null; M.sit = M.dance = false; } MK.cmdOn = true;
  say('🦶 ' + adT('Düşmanları ez! Bitince seni güvenli, yüksek bir yere taşıyacak'), 2.6); snd('roboarm', { gain: .7 });
}
function cmdEnemies(R, M) { const P = G.player.position; return targets(M || cmdList()[0] || null).filter(t => (t.mech ? t.mech.enemy : true) && Math.hypot(t.p.x - P.x, t.p.z - P.z) < R); }
function atkBegin(M, t) {
  const sz = t.mech ? t.mech.H * (t.mech.t.hgt || 1) : Math.max(1.5, t.h || 2); M.atkP = t.p.clone(); M.atkP.y += (t.h || 2) * .5; M.atkUntil = G.elapsed + 1.6; if (M.act && M.act.k !== 'hurt') M.act = null;
  const crush = sz <= M.H * .42, Pp = G.player.position; M.atk = { t, M, sz, ph: crush ? 'go' : 'near', T: 0, s: 1, n: 0, crush, ok: true, h0: Math.atan2(t.p.x - M.pos.x, t.p.z - M.pos.z), cine: crush && MK.cineCrush && (M === MK.pilot || Math.hypot(Pp.x - M.pos.x, Pp.z - M.pos.z) < M.H * 8) };
  const so = M.J.leg[1].sole.getWorldPosition(QV[0]), ox = so.x - M.pos.x, oz = so.z - M.pos.z, c = Math.cos(-M.h), sn = Math.sin(-M.h); M.atk.lo = { x: ox * c + oz * sn, z: -ox * sn + oz * c }; return crush;
}
function cmdInput(M, dt) {
  const C = M.cmd, I = { mv: new V3(), run: false, up: false, down: false, face: null }; C.t += dt;
  if (M.atk) return atkInput(M, dt);
  C.scan -= dt; if (C.scan > 0) return I; C.scan = .35;
  const L = cmdEnemies(Math.max(M.H * 12, 320), M); if (!L.length) { M.cmd = null; return I; }
  let b = null, bd = 1e9; for (const t of L) { const d = Math.hypot(t.p.x - M.pos.x, t.p.z - M.pos.z); if (d < bd) { bd = d; b = t; } }
  if (M.fly) { I.down = true; return I; } atkBegin(M, b); return atkInput(M, dt);
}
function cmdWatch() {   // herkes bitirince en yakın insansı meka bizi taşır
  if (!MK.cmdOn) return; for (const m of MK.list) if (m.cmd && m.kind !== 'hum' && !cmdEnemies(Math.max(m.H * 12, 320), m).length) m.cmd = null;
  if (MK.list.some(m => m.cmd && m.st !== 'dead')) return; MK.cmdOn = false;
  const P = G.player.position, H = MK.list.filter(m => !m.enemy && !m.remote && m.kind === 'hum' && m.st === 'bot' && m.downT <= 0);
  if (!H.length) { say(adT('✅ Düşmanlar bitti (seni taşıyacak insansı meka yok)'), 2); return; }
  H.sort((a, b) => Math.hypot(a.pos.x - P.x, a.pos.z - P.z) - Math.hypot(b.pos.x - P.x, b.pos.z - P.z)); say('✅ ' + adT('Düşmanlar bitti!'), 1.4); pinchStart(H[0]);
}

/* ---------- 🤏 iki parmakla tutup güvenli yüksek yere taşıma ---------- */
const PIN = { M: null };
function safeHigh(M) {   // ulaşabileceği en yüksek, düz ve düşmansız yer (şehirde çatılar, başka yerde tepe / ev / kaya)
  const P = G.player.position, base = gnd(P.x, P.z), reach = M.H * 1.02, R = clamp(M.H * 5, 70, 260), en = targets(M).filter(t => t.mech ? t.mech.enemy : true);
  const safe = (x, z) => { for (const t of en) if (Math.hypot(t.p.x - x, t.p.z - z) < Math.max(45, (t.h || 2) * 2)) return false; return true; };
  const top = (x, z) => { let g = 0; try { g = G.groundAt(x, z, 1e4); } catch (e) {} return isFinite(g) ? g : 0; };
  let best = null, bs = -1e9; const tryP = (x, z, bonus) => { const y = top(x, z); if (y - base > reach || y < base + 1.5) return; const e = .7; if (Math.abs(top(x + 1.3, z) - y) > e || Math.abs(top(x - 1.3, z) - y) > e || Math.abs(top(x, z + 1.3) - y) > e || Math.abs(top(x, z - 1.3) - y) > e) return; if (!safe(x, z)) return; const s = y - Math.hypot(x - P.x, z - P.z) * .03 + (bonus || 0); if (s > bs) { bs = s; best = new V3(x, y, z); } };
  if (inCity()) { try { const A = G.AREAS.city; G.CITY.bld.forEach(b => { if (!b || b.dead || b[5] || b.falling) return; const x = A.cx + b[0], z = A.cz + b[1]; if (Math.hypot(x - P.x, z - P.z) < R * 1.4) tryP(x, z, 2); }); } catch (e) {} }
  const st = R / 15; for (let i = -15; i <= 15; i++) for (let j = -15; j <= 15; j++) { const x = P.x + i * st, z = P.z + j * st; if (i * i + j * j > 225) continue; tryP(x, z, 0); }
  return best;
}
function pinchStart(M) {
  if (!M || M.kind !== 'hum' || PIN.M || MK.pilot || MK.boarding || CAR.on) return false; const dest = safeHigh(M);
  if (!dest) { say(adT('🏔️ Yakında güvenli yüksek bir yer bulunamadı'), 2); return false; }
  try { if (G.RIDE && G.RIDE.on && G.rideExit) G.rideExit(); } catch (e) {}
  const P = G.player.position, d = QV[0].set(P.x - M.pos.x, 0, P.z - M.pos.z), l = d.length() || 1, k = Math.min(l, M.H * .34) / l;
  PIN.M = M; MK.pinch = M; M.cmd = null; M.atk = null; M.rm = null; M.act = null; M.sit = M.dance = false;
  M.pin = { ph: 'go', t: 0, dest, stand: new V3(P.x - d.x * k, 0, P.z - d.z * k), from: P.clone() }; G.RACE_LOCK = true;
  say('🤏 ' + tn(M.t) + adT(' seni iki parmağıyla tutup güvenli, yüksek bir yere götürüyor… (Space: geç)'), 2.8); return true;
}
function pinchPt(M, out) { const A = M.J.arm[1]; if (!M.vrm && A.tip && A.th && A.th[2]) { A.tip.getWorldPosition(QV[6]); A.th[2].localToWorld(QV[7].set(0, -.11, 0)); return out.lerpVectors(QV[6], QV[7], .5); } return A.tip.getWorldPosition(out); }
function pinchInput(M, dt) {
  const B = M.pin, I = { mv: new V3(), run: false, up: false, down: false, face: null }, P = G.player.position; B.t += dt;
  if (M.fly) { I.down = true; return I; }
  if (B.ph === 'go') { const gx = B.stand.x - M.pos.x, gz = B.stand.z - M.pos.z, gd = Math.hypot(gx, gz); I.face = Math.atan2(P.x - M.pos.x, P.z - M.pos.z);
    if (gd > M.H * .05 && B.t < 9) { I.mv.set(gx / gd, 0, gz / gd).multiplyScalar(Math.min(1, gd / (M.H * .3) + .3)); I.run = gd > M.H * 1.4; } else if (Math.hypot(M.vel.x, M.vel.z) < M.H * .3 || B.t > 9) { B.ph = 'reach'; B.t = 0; snd('roboarm', { open: true, gain: .8 }); } }
  else if (B.ph === 'reach') { I.face = Math.atan2(P.x - M.pos.x, P.z - M.pos.z); if (B.t > 1.35) { B.ph = 'grab'; B.t = 0; B.from.copy(P); } }
  else if (B.ph === 'grab') { if (B.t > .6) { B.ph = 'lift'; B.t = 0; snd('roboarm', { gain: .6 }); } }
  else if (B.ph === 'lift') { if (B.t > 1.3) { B.ph = 'carry'; B.t = 0; } }
  else if (B.ph === 'carry') { const dx = B.dest.x - M.pos.x, dz = B.dest.z - M.pos.z, d = Math.hypot(dx, dz), want = M.H * .36;
    if (d > want && B.t < 40) { I.mv.set(dx / d, 0, dz / d).multiplyScalar(Math.min(1, (d - want) / (M.H * .4) + .35)); I.run = d > M.H * 2.5; I.face = Math.atan2(dx, dz); } else if (Math.hypot(M.vel.x, M.vel.z) < M.H * .25 || B.t >= 40) { B.ph = 'place'; B.t = 0; } }
  else if (B.ph === 'place') { I.face = Math.atan2(B.dest.x - M.pos.x, B.dest.z - M.pos.z); if (B.t > 1.5) { B.ph = 'rel'; B.t = 0; B.rf = P.clone(); snd('roboarm', { open: true, gain: .6 }); } }
  else if (B.ph === 'rel') { if (B.t > .75) pinchEnd(M, true); }
  return I;
}
const PCARRY = { sf: 1.15, sa: .12, e: 1.05, wf: -1.4, wt: -1.57, ci: .9, ct: .6 };   // el yan döner, parmak uçları aşağı: başparmak + işaret parmağı arasında tutar
function pinchPose(M, P) {
  const B = M.pin; if (!B) return; const t = B.t, F = (o, i, th) => { P.rc0 = i; P.rc4 = th; P.rc1 = P.rc2 = P.rc3 = o; };
  const aim = (tp) => { armAim(M, 1, tp, AO); return AO; };
  if (B.ph === 'reach' || B.ph === 'grab') { const kk = B.ph === 'reach' ? ss(Math.min(1, t / 1)) : 1; kneel(M, P, kk); P.sx += .3 * kk; const a = aim(QV[1].copy(B.ph === 'grab' ? B.from : G.player.position).setY((B.ph === 'grab' ? B.from.y : G.player.position.y) + 1.1));
    P.rsf = lerp(P.rsf, a.sf, kk); P.rsa = lerp(P.rsa, a.sa, kk); P.re = .12 * kk; P.rwf = PCARRY.wf * .6 * kk; P.rwt = PCARRY.wt * kk; const g = B.ph === 'grab' ? ss(t / .5) : 0; F(lerp(.15, 1, g), lerp(.05, PCARRY.ci, g), lerp(.05, PCARRY.ct, g)); P.nx += .3 * kk; return; }
  if (B.ph === 'lift') { const u = ss(t / 1.2); kneel(M, P, 1 - u); P.sx += .3 * (1 - u); const a = aim(QV[1].copy(B.from).setY(B.from.y + 1.1)); P.rsf = lerp(a.sf, PCARRY.sf, u); P.rsa = lerp(a.sa, PCARRY.sa, u); P.re = lerp(.12, PCARRY.e, u); P.rwf = lerp(PCARRY.wf * .6, PCARRY.wf, u); P.rwt = PCARRY.wt; F(1, PCARRY.ci, PCARRY.ct); P.nx += .2; return; }
  if (B.ph === 'carry') { P.rsf = PCARRY.sf; P.rsa = PCARRY.sa; P.re = PCARRY.e; P.rwf = PCARRY.wf; P.rwt = PCARRY.wt || 0; F(1, PCARRY.ci, PCARRY.ct); P.nx += .15; return; }
  if (B.ph === 'place' || B.ph === 'rel') { const u = B.ph === 'place' ? ss(t / 1.3) : 1, a = aim(QV[1].copy(B.dest).setY(B.dest.y + 1.15)); const low = B.dest.y < M.pos.y + M.H * .32; if (low) { kneel(M, P, u * .8); P.sx += .25 * u; }
    P.rsf = lerp(PCARRY.sf, a.sf, u); P.rsa = lerp(PCARRY.sa, a.sa, u); P.re = lerp(PCARRY.e, .1, u); P.rwf = lerp(PCARRY.wf, PCARRY.wf * .6, u); P.rwt = PCARRY.wt; const o = B.ph === 'rel' ? ss(t / .4) : 0; F(lerp(1, .2, o), lerp(PCARRY.ci, .05, o), lerp(PCARRY.ct, .05, o)); }
}
function pinchPlayer(M) {   // mekanın pozundan sonra: oyuncu iki parmağın arasında
  const B = M.pin; if (!B) return; const P = G.player.position, pp = pinchPt(M, QV[2]);
  if (B.ph === 'grab') { const u = ss(B.t / .5); P.lerpVectors(B.from, QV[3].copy(pp).setY(pp.y - 1.05), u); }
  else if (B.ph === 'lift' || B.ph === 'carry' || B.ph === 'place') P.copy(pp).setY(pp.y - 1.05);
  else if (B.ph === 'rel') { const u = ss(B.t / .7); P.lerpVectors(QV[3].copy(pp).setY(pp.y - 1.05), B.dest, u); P.y += Math.sin(u * PI) * .6; }
  else return;
  try { G.facing = M.h + PI; G.vel.set(0, 0, 0); G.vy = 0; G.onGround = B.ph === 'rel' && B.t > .6; } catch (e) {}
}
function pinchEnd(M, ok) {
  const B = M.pin; if (!B) return; M.pin = null; PIN.M = null; MK.pinch = null; G.RACE_LOCK = !!(MK.pilot || MK.cine || MK.boarding || ED.on);
  if (ok) { const P = G.player.position; P.copy(B.dest); P.y += .05; try { G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; } catch (e) {} say('🏔️ ' + adT('Güvenli, yüksek bir yere bırakıldın'), 2.2); snd('land', { gain: .6 }); }
  M.rm = { ph: 'wait', t: 0 };
}
function pinchSkip() { const M = PIN.M; if (!M) return; pinchEnd(M, true); }
function pinchCam(camera) {
  const M = PIN.M, B = M && M.pin; if (!B) return false; const P = G.player.position, d = clamp(M.H * .5, 8, 140);
  if (B.ph === 'go') { const dx = M.pos.x - P.x, dz = M.pos.z - P.z, l = Math.hypot(dx, dz) || 1; camera.position.set(P.x - dx / l * 8 + dz / l * 4, P.y + 3, P.z - dz / l * 8 - dx / l * 4); MK.look.copy(M.pos).setY(M.pos.y + M.H * .5); }
  else { const s = QV[4].set(Math.cos(M.h), 0, -Math.sin(M.h)), f = QV[5].set(Math.sin(M.h), 0, Math.cos(M.h)); camera.position.copy(P).addScaledVector(s, -d * .8).addScaledVector(f, d * .55); camera.position.y += d * .18; MK.look.copy(P).setY(P.y + 1); }
  const g = gnd(camera.position.x, camera.position.z) + 1.2; if (camera.position.y < g) camera.position.y = g; return true;
}

/* ---------- 🚶 serbest gezinti: bakar, eğilir, kendince yıkar ---------- */
function roamPick(M) {
  const P = G.player.position, R = M.H * 4.5;
  if (inCity() && Math.random() < .7) { try { const A = G.AREAS.city, cand = []; G.CITY.bld.forEach((b, k) => { if (!b || b.dead || b[5] || b.falling) return; const x = A.cx + b[0], z = A.cz + b[1]; const pr = Math.max(b[2], b[3]) * .5, dp = Math.hypot(x - P.x, z - P.z); if (dp < R && dp > pr + 8 && Math.hypot(x - M.pos.x, z - M.pos.z) > M.H * .5) cand.push({ x, z, h: b[4], r: pr }); });   // oyuncunun durduğu bina asla
      if (cand.length) { const c = pk(cand); return { p: new V3(c.x, gnd(c.x, c.z), c.z), kind: 'bld', r: c.r, h: c.h }; } } catch (e) {} }
  if (Math.random() < .55) { const L = []; try { for (const o of G.obstacles) { if (o.pass || o.x == null || o.cg) continue; const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < R && d > (o.r || Math.max(o.hx || 1, o.hz || 1)) + 6) { L.push(o); if (L.length > 80) break; } } } catch (e) {}
    if (L.length) { const o = pk(L); const h = o.stand ? o.h : (o.top || o.h || 3); return { p: new V3(o.x, gnd(o.x, o.z), o.z), kind: 'obj', r: o.box ? Math.max(o.hx || 1, o.hz || 1) : (o.r || 1.5), h: isFinite(h) ? h : 3 }; } }
  const a = Math.random() * TAU, r = rnd(M.H * 1.2, R), p = new V3(P.x + Math.cos(a) * r, 0, P.z + Math.sin(a) * r); clampArea(p); p.y = gnd(p.x, p.z); return { p, kind: 'spot', r: 0, h: 0 };
}
function roamInput(M, dt, I) {
  const R = M.rm || (M.rm = { ph: 'pick', t: 0 }); R.t += dt;
  if (R.ph === 'wait') { if (R.t > 2.5) { R.ph = 'pick'; R.t = 0; } return I; }
  if (R.ph === 'pick') { Object.assign(R, roamPick(M), { ph: 'walk', t: 0, look: null, crouch: false, n: 0 }); }
  if (R.ph === 'walk') { const dx = R.p.x - M.pos.x, dz = R.p.z - M.pos.z, d = Math.hypot(dx, dz), stop = R.r + M.H * (R.kind === 'spot' ? .1 : .42);
    if (d > stop && R.t < 22) { I.mv.set(dx / d, 0, dz / d).multiplyScalar(R.t < 1 ? .5 : .75); I.face = Math.atan2(dx, dz); } else { R.ph = 'look'; R.t = 0; R.dur = rnd(2.5, 5); R.look = R.p.clone().setY(R.p.y + Math.min(R.h || 1, M.H) * .6); R.crouch = R.kind !== 'bld' && R.h < M.H * .3 && Math.random() < .6; } }
  else if (R.ph === 'look') { I.face = Math.atan2(R.p.x - M.pos.x, R.p.z - M.pos.z); if (R.kind === 'spot') R.look = QV[0].set(M.pos.x + Math.sin(M.h + Math.sin(R.t * .9) * 1.2) * M.H, M.pos.y + M.H * (.5 + Math.sin(R.t * .6) * .3), M.pos.z + Math.cos(M.h + Math.sin(R.t * .9) * 1.2) * M.H).clone();
    if (R.t > R.dur) { if (MK.wreck && R.kind !== 'spot' && Math.random() < .5) { R.ph = 'smash'; R.t = 0; R.n = 1 + Math.floor(Math.random() * 3); R.crouch = false; } else if (Math.random() < .3) { R.ph = 'idle'; R.t = 0; const r = Math.random(); if (r < .3) powSit(M); else if (r < .5) powDance(M); else if (r < .75) powFlex(M); else powLaugh(M); } else { R.ph = 'pick'; R.t = 0; } } }
  else if (R.ph === 'smash') { const dx = R.p.x - M.pos.x, dz = R.p.z - M.pos.z, d = Math.hypot(dx, dz), small = (R.h || 0) < M.H * .4; I.face = Math.atan2(dx, dz);
    const want = R.r + M.H * (small ? .18 : .34); if (d > want && R.t < 8) { I.mv.set(dx / d, 0, dz / d).multiplyScalar(.5); }
    else if (!M.act) { const Pp = G.player.position; if (Math.hypot(Pp.x - R.p.x, Pp.z - R.p.z) < R.r + 6) R.n = 0; if (R.n-- > 0) { clearPeople(R.p.x, R.p.z, R.r + M.H * .6); M.aimP = R.p.clone().setY(R.p.y + Math.min(R.h || 2, M.H * .55)); if (small) startStomp(M); else startPunch(M); } else { R.ph = 'pick'; R.t = 0; } }
    if (R.t > 14) { R.ph = 'pick'; R.t = 0; } }
  else if (R.ph === 'idle') { if (R.t > 6) { M.sit = false; M.dance = false; R.ph = 'pick'; R.t = 0; } }
  return I;
}
function roamPose(M, P) { const R = M.rm; if (!R) return; if (R.ph === 'look' && R.crouch) { const k = ss(Math.min(1, R.t / .8)) * (R.t > R.dur - .6 ? ss((R.dur - R.t) / .6) : 1); kneel(M, P, k * .85); P.sx += .45 * k; P.cx += .15 * k; P.rsf += .5 * k; P.re += .6 * k; } }

/* ---------- 🛠️ MEKA ATÖLYESİ ---------- */
const ED = { on: false, M: null, sel: -1, pt: 'head', yaw: .6, pitch: .25, dist: 1.4, focus: true, drag: null, mk: null, box: null };
let DESN = {}; try { DESN = JSON.parse(localStorage.getItem('sftMekaTasarim') || '{}') || {}; } catch (e) { DESN = {}; }
function desSave() { try { localStorage.setItem('sftMekaTasarim', JSON.stringify(DESN)); } catch (e) { say(adT('⚠️ Tasarım kaydedilemedi'), 1.5); } }
function desOf(type) { const d = DESN[type] || (DESN[type] = { parts: [], o: {} }); d.o = Object.assign({ mis: 1, misN: 8, beam: 1, ti: null, ne: null, eye: null }, d.o || {}); return d; }
const dz = (M, k) => { const d = DESN[M.type]; return d && d.o && d.o[k] != null ? d.o[k] : 1; };
const SHP2 = [['kure', '⚪', 'Küre'], ['kup', '🟦', 'Küp'], ['sil', '🛢️', 'Silindir'], ['koni', '🔺', 'Koni (üçgen)'], ['pir', '🔻', 'Piramit'], ['halka', '⭕', 'Halka'], ['kaps', '💊', 'Kapsül'], ['elmas', '💎', 'Elmas'], ['yildiz', '⭐', 'Yıldız'], ['disk', '🥏', 'Disk'], ['kanat', '🪽', 'Kanat'], ['boynuz', '🦄', 'Boynuz'], ['kemer', '🌈', 'Kemer'], ['isik', '💡', 'Işık topu'], ['diken', '📍', 'Diken'], ['kalp', '❤️', 'Kalp']];
const EGEO = {};
function egeo(k) {
  if (EGEO[k]) return EGEO[k]; let g;
  const star = (n, r1, r2) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + PI / 2, r = i % 2 ? r2 : r1; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
  switch (k) {
    case 'kure': g = new T.SphereGeometry(.5, 24, 16); break; case 'kup': g = new T.BoxGeometry(1, 1, 1); break; case 'sil': g = new T.CylinderGeometry(.5, .5, 1, 24); break;
    case 'koni': g = new T.ConeGeometry(.5, 1, 24); break; case 'pir': g = new T.ConeGeometry(.62, 1, 4); break; case 'halka': g = new T.TorusGeometry(.5, .13, 12, 36); break;
    case 'kaps': g = new T.CapsuleGeometry(.3, .6, 6, 14); break; case 'elmas': g = new T.OctahedronGeometry(.55); break; case 'disk': g = new T.CylinderGeometry(.6, .6, .1, 32); break;
    case 'yildiz': g = new T.ExtrudeGeometry(star(5, .55, .24), { depth: .16, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); g.center(); break;
    case 'kalp': { const s = new T.Shape(); s.moveTo(0, -.45); s.bezierCurveTo(-.55, -.05, -.6, .4, -.25, .42); s.bezierCurveTo(-.05, .44, 0, .25, 0, .18); s.bezierCurveTo(0, .25, .05, .44, .25, .42); s.bezierCurveTo(.6, .4, .55, -.05, 0, -.45); g = new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3 }); g.center(); break; }
    case 'kanat': { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.3, .5, .9, .8, 1.5, .9); s.lineTo(1.3, .55); s.lineTo(1.45, .35); s.lineTo(1.15, .1); s.lineTo(1.25, -.15); s.bezierCurveTo(.8, -.05, .4, -.2, 0, -.15); s.closePath(); g = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }); g.translate(0, 0, -.025); break; }
    case 'boynuz': { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new V3(Math.sin(u * 1.4) * .45, u * .9, 0)); } const path = new T.CatmullRomCurve3(pts); g = new T.TubeGeometry(path, 24, .1, 10, false); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k2 = 1 - y / 1.05 * .92; const c = path.getPoint(clamp(y / .9, 0, 1)); p.setX(i, c.x + (p.getX(i) - c.x) * k2); p.setZ(i, p.getZ(i) * k2); } g.computeVertexNormals(); break; }
    case 'kemer': g = new T.TorusGeometry(.5, .09, 10, 30, PI); break; case 'isik': g = new T.SphereGeometry(.3, 16, 12); break; case 'diken': g = new T.ConeGeometry(.16, 1, 8); g.translate(0, .5, 0); break;
    default: g = new T.BoxGeometry(1, 1, 1);
  }
  return (EGEO[k] = g);
}
function emat(d) {
  const c = new T.Color(d.c || '#00e5ff'), m = d.mat || 'metal';
  if (m === 'tel') return new T.MeshBasicMaterial({ color: c, wireframe: true });
  if (m === 'neon') return new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2, roughness: .35, metalness: .1 });
  if (m === 'cam') return new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .42, roughness: .05, metalness: .3, emissive: c, emissiveIntensity: .15, depthWrite: false });
  if (m === 'krom') return new T.MeshStandardMaterial({ color: c, metalness: 1, roughness: .06, envMap: envMap(), envMapIntensity: 1.6 });
  if (m === 'mat') return new T.MeshStandardMaterial({ color: c, roughness: .85, metalness: .05 });
  return new T.MeshStandardMaterial({ color: c, metalness: .85, roughness: .28, envMap: envMap(), envMapIntensity: 1.1 });
}
function ptsOf(M) {
  const J = M.J, L = [];
  if (M.kind === 'hum') { const a = J.arm, l = J.leg; L.push(['head', 'Kafa', J.head], ['chest', 'Göğüs', J.chest], ['back', 'Sırt', J.chest], ['waist', 'Bel', J.waist], ['hips', 'Kalça', J.hips], ['lsh', 'Sol omuz', a[0].sh], ['rsh', 'Sağ omuz', a[1].sh], ['lel', 'Sol dirsek', a[0].el], ['rel', 'Sağ dirsek', a[1].el], ['lhand', 'Sol el', a[0].wr], ['rhand', 'Sağ el', a[1].wr], ['lhip', 'Sol bacak', l[0].hip], ['rhip', 'Sağ bacak', l[1].hip], ['lkn', 'Sol diz', l[0].kn], ['rkn', 'Sağ diz', l[1].kn], ['lft', 'Sol ayak', l[0].an], ['rft', 'Sağ ayak', l[1].an]); }
  else { L.push(['root', 'Gövde', J.root]); if (J.body) L.push(['body', 'Üst gövde', J.body]); if (J.turret) L.push(['turret', 'Taret', J.turret]); if (J.head) L.push(['head', 'Kafa', J.head]); }
  return L.filter(x => x[2]).map(([id, n, o]) => ({ id, n, o }));
}
const MIR = { lsh: 'rsh', rsh: 'lsh', lel: 'rel', rel: 'lel', lhand: 'rhand', rhand: 'lhand', lhip: 'rhip', rhip: 'lhip', lkn: 'rkn', rkn: 'lkn', lft: 'rft', rft: 'lft' };
function decoBuild(M) { decoBuild0(M); try { armorApply(M); } catch (e) { console.warn('meka zırh', e); } }
function decoBuild0(M) {
  if (M.deco) { for (const p of M.deco.list) { G.scene.remove(p.m); if (p.m.material) p.m.material.dispose(); } } M.deco = { list: [] };
  const D = DESN[M.type]; if (!D) return; const pts = ptsOf(M);
  D.parts.forEach((d, i) => { const pt = pts.find(q => q.id === d.pt) || pts[0]; if (!pt) return; const m = new T.Mesh(egeo(d.sh), emat(d)); m.matrixAutoUpdate = false; m.castShadow = d.mat !== 'cam' && d.mat !== 'tel'; m.frustumCulled = false; m.userData.i = i;
    if (d.sh === 'isik') { const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTexM(), color: new T.Color(d.c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 })); gl.scale.setScalar(2.2); m.add(gl); }
    G.scene.add(m); M.deco.list.push({ d, m, j: pt.o, ph: i * 1.3 }); });
  if (D.o) { const tint = (mt, hx, k) => { if (!mt || hx == null) return; mt.color.set(hx).multiplyScalar(k || 1); if (mt.emissive && mt.emissiveIntensity > 1) mt.emissive.set(hx); };
    if (!M.baseCol) M.baseCol = { ti: M.m.ti && M.m.ti.color.getHex(), ti2: M.m.ti2 && M.m.ti2.color.getHex(), ne: M.m.ne && M.m.ne.color.getHex(), ne2: M.m.ne2 && M.m.ne2.color.getHex(), eye: M.m.eye && M.m.eye.color.getHex() };
    const bc = M.baseCol; if (D.o.ti) { tint(M.m.ti, D.o.ti, .95); tint(M.m.ti2, D.o.ti, .62); } else { if (M.m.ti && bc.ti != null) M.m.ti.color.setHex(bc.ti); if (M.m.ti2 && bc.ti2 != null) M.m.ti2.color.setHex(bc.ti2); }
    if (D.o.ne) { tint(M.m.ne, D.o.ne); tint(M.m.ne2, D.o.ne); } else { for (const k of ['ne', 'ne2']) if (M.m[k] && bc[k] != null) { M.m[k].color.setHex(bc[k]); M.m[k].emissive.setHex(bc[k]); } }
    if (D.o.eye) tint(M.m.eye, D.o.eye); else if (M.m.eye && bc.eye != null) { M.m.eye.color.setHex(bc.eye); M.m.eye.emissive.setHex(bc.eye); } }
}
let _gtx = null; function glowTexM() { if (_gtx) return _gtx; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (_gtx = new T.CanvasTexture(c)); }
const DM4 = new T.Matrix4(), DM5 = new T.Matrix4(), DQ = new T.Quaternion(), DEu = new T.Euler(), DV3 = new V3(), DS3 = new V3(), D2R = PI / 180;
function decoTick(M) {
  const D = M.deco; if (!D || !D.list.length) return; const t = G.elapsed, vis = M.J.root.visible && M.st !== 'dead';
  for (const p of D.list) { const d = p.d, j = p.j; p.m.visible = vis; if (!vis || !j) continue; if (!j.parent || j.parent === G.scene) j.updateMatrixWorld();
    let px = d.p[0], py = d.p[1], pz = d.p[2], rx = d.r[0] * D2R, ry = d.r[1] * D2R, rz = d.r[2] * D2R, k = d.u; const a = d.am, w = t * d.sp * 2.2 + p.ph;
    switch (d.an) { case 'sway': rz += Math.sin(w) * a * .7; break; case 'spin': ry += t * d.sp * 2.5; break; case 'pulse': k *= 1 + Math.sin(w * 1.5) * a * .35; break; case 'bob': py += Math.sin(w) * a; break;
      case 'swing': rx += Math.sin(w) * a * .9; break; case 'orbit': px += Math.cos(w) * a; pz += Math.sin(w) * a; break; case 'wobble': rx += Math.sin(w * 1.3) * a * .35; rz += Math.cos(w) * a * .35; k *= 1 + Math.sin(w * 2.1) * a * .08; break;
      case 'blink': if (p.m.material.emissiveIntensity != null) p.m.material.emissiveIntensity = (Math.sin(w * 2) > 0 ? 2.6 : .1); else p.m.visible = Math.sin(w * 2) > -.3; break; case 'flap': rz += (Math.sin(w * 1.6) * .5 + .5) * a * 1.1; break; }
    if (d.pt === 'back' && !d.bk) { d.bk = 1; }
    DEu.set(rx, ry, rz); DQ.setFromEuler(DEu); DM4.compose(DV3.set(px, py, pz), DQ, DS3.set(d.s[0] * k, d.s[1] * k, d.s[2] * k));
    const sc = j.matrixWorld.getMaxScaleOnAxis() || 1, f = M.S / sc; DM5.makeScale(f, f, f); p.m.matrix.multiplyMatrices(j.matrixWorld, DM5).multiply(DM4); p.m.matrixWorldNeedsUpdate = true; }
}
function decoAll(type) { for (const M of MK.list) if (M.type === type && !M.remote) decoBuild(M); }
function edMech() { if (MK.pilot) return MK.pilot; const P = G.player.position; let b = null, bd = 1e9; for (const M of MK.list) { if (M.enemy || M.remote || M.st === 'dead' || M.st === 'leave') continue; const d = Math.hypot(M.pos.x - P.x, M.pos.z - P.z); if (d < bd) { bd = d; b = M; } } return b; }
function edOpen(M) {
  M = M || edMech(); if (!M) { say(adT('🛠️ Atölye için önce bir meka çağır'), 2); return; } if (PIN.M) return; edUI(); ED.on = true; ED.M = M; ED.sel = -1; MK.ui = true; G.RACE_LOCK = true; powMenu(false);
  ED.yaw = M.h + .5; ED.pitch = .22; ED.dist = 1.5; ED.pt = ptsOf(M)[0].id; try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  if (!ED.mk) { ED.mk = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: .85, depthTest: false })); ED.mk.renderOrder = 999; ED.box = new T.BoxHelper(undefined, 0xffe14a); ED.box.material.depthTest = false; ED.box.renderOrder = 999; }
  G.scene.add(ED.mk); G.scene.add(ED.box); $('mechEd').classList.add('on'); document.body.classList.add('mechEdit'); edRender(); say('🛠️ ' + adT('Meka atölyesi: sürükle → döndür · tekerlek / iki parmak → yakınlaş'), 2.6);
}
function edClose() { if (!ED.on) return; ED.on = false; ED.M = null; MK.ui = false; G.RACE_LOCK = !!(MK.pilot || MK.cine || MK.boarding || PIN.M); $('mechEd').classList.remove('on'); document.body.classList.remove('mechEdit'); if (ED.mk) G.scene.remove(ED.mk); if (ED.box) G.scene.remove(ED.box); desSave(); try { if (!G.touchMode && !G.lockFailed) G.tryLock(); } catch (e) {} }
function edPtObj() { const M = ED.M; const p = ptsOf(M).find(q => q.id === (ED.sel >= 0 ? desOf(M.type).parts[ED.sel].pt : ED.pt)); return p ? p.o : M.J.root; }
function edCam(camera) {
  const M = ED.M; if (!M || M.st === 'dead' || !MK.list.includes(M)) { edClose(); return false; } const o = edPtObj(); o.updateWorldMatrix(true, false); const c = ED.focus ? o.getWorldPosition(QV[0]) : QV[0].copy(M.pos).setY(M.pos.y + M.H * .5);
  const d = M.H * ED.dist * (ED.focus ? .45 : 1), cp = Math.cos(ED.pitch); camera.position.set(c.x + Math.sin(ED.yaw) * cp * d, c.y + Math.sin(ED.pitch) * d, c.z + Math.cos(ED.yaw) * cp * d);
  const g = gnd(camera.position.x, camera.position.z) + .8; if (camera.position.y < g) camera.position.y = g; MK.look.copy(c); return true;
}
function edTick() {
  if (!ED.on || !ED.M) return; const M = ED.M, o = edPtObj(); o.updateWorldMatrix(true, false); o.getWorldPosition(ED.mk.position); ED.mk.scale.setScalar(M.S * .12 * (1 + Math.sin(G.elapsed * 6) * .15)); ED.mk.visible = ED.sel < 0 || true;
  const p = ED.sel >= 0 && M.deco && M.deco.list.find(q => q.m.userData.i === ED.sel); if (p) { p.m.updateMatrixWorld(true); ED.box.setFromObject(p.m); ED.box.visible = true; } else ED.box.visible = false;
}
function edAdd(sh, pt, o) {
  const M = ED.M, D = desOf(M.type), back = pt === 'back', big = sh === 'kanat' || sh === 'halka' || sh === 'kemer';
  const d = Object.assign({ sh, pt, p: [0, back ? .2 : pt === 'head' ? .9 : 0, back ? -1.3 : 0], r: [0, 0, 0], s: [1, 1, 1], u: big ? 1.6 : .8, c: pk(['#00e5ff', '#ff3fd8', '#ffd54f', '#69f0ae', '#ffffff', '#ff5252']), mat: 'metal', an: 'none', sp: 1, am: .3 }, o || {});
  D.parts.push(d); ED.sel = D.parts.length - 1; decoAll(M.type); desSave(); edRender(); snd('pop', { gain: .5 });
}
function edMirror(i) { const M = ED.M, D = desOf(M.type), d = D.parts[i]; if (!d) return; const n = JSON.parse(JSON.stringify(d)); n.pt = MIR[d.pt] || d.pt; n.p[0] = -n.p[0]; n.r[1] = -n.r[1]; n.r[2] = -n.r[2]; D.parts.push(n); ED.sel = D.parts.length - 1; decoAll(M.type); desSave(); edRender(); }
const PRESETS = [
  ['Boynuzlar', () => { edAdd('boynuz', 'head', { p: [.35, .7, 0], r: [0, 0, -20], u: 1.4, c: '#f2e6cf', mat: 'mat' }); edMirror(ED.sel); }],
  ['Kanatlar', () => { edAdd('kanat', 'back', { p: [.4, .6, -1.1], r: [0, -15, 10], u: 3.2, c: '#00e5ff', mat: 'neon', an: 'flap', sp: .8, am: .35 }); edMirror(ED.sel); }],
  ['Taç', () => { edAdd('halka', 'head', { p: [0, 1.05, 0], r: [90, 0, 0], u: .9, c: '#ffd54f', mat: 'krom' }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; edAdd('koni', 'head', { p: [Math.cos(a) * .45, 1.3, Math.sin(a) * .45], u: .35, c: '#ffd54f', mat: 'krom' }); } }],
  ['Hale', () => edAdd('halka', 'head', { p: [0, 1.6, 0], r: [90, 0, 0], u: 1.1, c: '#fff59d', mat: 'neon', an: 'spin', sp: .6 })],
  ['Kuyruk', () => edAdd('kaps', 'hips', { p: [0, -.2, -1.2], r: [60, 0, 0], s: [1, 2.4, 1], u: .9, c: '#ff3fd8', mat: 'metal', an: 'swing', sp: 1, am: .5 })],
  ['Omuz topları', () => { edAdd('kure', 'lsh', { p: [0, .2, 0], u: 1.1, c: '#ff5252', mat: 'neon', an: 'pulse', sp: 1.4, am: .5 }); edMirror(ED.sel); }],
  ['Sırt dikenleri', () => { for (let i = 0; i < 5; i++) edAdd('diken', 'back', { p: [0, 1 - i * .45, -.9], r: [-60, 0, 0], u: .9 - i * .1, c: '#b2ff59', mat: 'neon' }); }],
  ['Göğüs çekirdeği', () => edAdd('isik', 'chest', { p: [0, .9, .95], u: 1.3, c: '#40c4ff', mat: 'neon', an: 'pulse', sp: 2, am: .6 })],
  ['Kalkan', () => edAdd('disk', 'lel', { p: [-.4, -1, 0], r: [0, 0, 90], u: 2.2, c: '#90a4ae', mat: 'krom' })],
  ['Yıldız yörüngesi', () => { for (let i = 0; i < 3; i++) edAdd('yildiz', 'head', { p: [0, .7, 0], u: .5, c: '#ffd54f', mat: 'neon', an: 'orbit', sp: .8 + i * .2, am: 1.6 }); }],
];
const PAL = ['#ffffff', '#cfd8dc', '#37474f', '#111111', '#ff5252', '#ff9100', '#ffd54f', '#69f0ae', '#00e5ff', '#448aff', '#b388ff', '#ff3fd8'];
const ANIMS = [['none', 'Yok'], ['sway', 'Sallanma'], ['spin', 'Dönme'], ['pulse', 'Nabız'], ['bob', 'Zıplama'], ['swing', 'Sarkaç'], ['flap', 'Kanat çırpma'], ['orbit', 'Yörünge'], ['wobble', 'Jöle'], ['blink', 'Yanıp sönme']];
const MATS = [['metal', '🔩 Metal'], ['krom', '🪞 Krom'], ['mat', '🧱 Mat'], ['neon', '✨ Neon'], ['cam', '🫧 Cam'], ['tel', '🕸️ Tel kafes']];
function edUI() {
  if ($('mechEd')) return;
  const st = document.createElement('style'); st.textContent = `#mechEd{position:fixed;right:10px;top:10px;bottom:10px;width:min(360px,94vw);z-index:60;display:none;flex-direction:column;background:linear-gradient(180deg,rgba(8,14,28,.95),rgba(4,8,16,.95));border:1px solid rgba(0,229,255,.45);border-radius:16px;color:#e8fbff;font:13px system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#mechEd.on{display:flex}#mechEd .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.1)}#mechEd .hd b{font-size:15px;color:#7df9ff}#mechEd .hd span{flex:1;opacity:.8;font-size:12px}
#mechEd .sc{overflow:auto;padding:8px 12px 12px;flex:1}#mechEd h5{margin:10px 0 6px;font-size:12px;letter-spacing:.06em;color:#ffd98a;text-transform:uppercase}
#mechEd button{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:9px;padding:5px 7px;cursor:pointer;font:600 12px system-ui}
#mechEd button.on{background:rgba(0,229,255,.28);border-color:#7df9ff}#mechEd .g{display:flex;flex-wrap:wrap;gap:5px}#mechEd .shp button{width:calc(25% - 4px);padding:6px 2px;font-size:11px}#mechEd .shp button i{display:block;font-style:normal;font-size:18px}
#mechEd label{display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px}#mechEd label span{width:74px;opacity:.85}#mechEd label input[type=range]{flex:1}#mechEd label b{width:40px;text-align:right;font-weight:600;color:#7df9ff}
#mechEd .sw{width:22px;height:22px;border-radius:6px;padding:0;border:2px solid rgba(255,255,255,.25)}#mechEd .sw.on{border-color:#fff}#mechEd input[type=color]{width:34px;height:24px;border:0;background:none;padding:0}
#mechEd select{background:#0b1626;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:4px}#mechEd .ft{display:flex;gap:6px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.1)}#mechEd .ft button{flex:1}
#mechEd .hint{opacity:.7;font-size:11px;margin:4px 0}body.mechEdit #mechSide,body.mechEdit #mechPad,body.mechEdit #mechHud{display:none!important}
@media (max-width:700px){#mechEd{left:6px;right:6px;top:auto;bottom:6px;height:52vh;width:auto}}`;
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'mechEd'; d.innerHTML = `<div class="hd"><b>🛠️ ${adT('Meka Atölyesi')}</b><span id="edMN"></span><button data-e="x">✕</button></div><div class="sc" id="edSc"></div><div class="ft"><button data-e="rand">🎲 ${adT('Rastgele')}</button><button data-e="reset">↺ ${adT('Sıfırla')}</button><button data-e="x">✅ ${adT('Bitti')}</button></div>`;
  document.body.appendChild(d);
  for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'wheel', 'keydown']) d.addEventListener(ev, e => e.stopPropagation());
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); edCmd(b.dataset); });
  d.addEventListener('input', e => edInput(e.target)); d.addEventListener('change', e => edInput(e.target, true));
  const cv = G.renderer && G.renderer.domElement, ptrs = new Map();
  addEventListener('pointerdown', e => { if (!ED.on || e.target !== cv) return; e.stopPropagation(); e.preventDefault(); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); ED.pd = ptrs.size === 2 ? pdist(ptrs) : 0; }, true);
  addEventListener('pointermove', e => { if (!ED.on || !ptrs.has(e.pointerId)) return; const q = ptrs.get(e.pointerId); if (ptrs.size === 1) { ED.yaw -= (e.clientX - q.x) * .008; ED.pitch = clamp(ED.pitch + (e.clientY - q.y) * .006, -.5, 1.4); } q.x = e.clientX; q.y = e.clientY; if (ptrs.size === 2) { const nd = pdist(ptrs); if (ED.pd) ED.dist = clamp(ED.dist * ED.pd / nd, .25, 4); ED.pd = nd; } }, true);
  const upP = e => { ptrs.delete(e.pointerId); ED.pd = 0; }; addEventListener('pointerup', upP, true); addEventListener('pointercancel', upP, true);
  addEventListener('wheel', e => { if (!ED.on || e.target !== cv) return; ED.dist = clamp(ED.dist * (e.deltaY > 0 ? 1.12 : .89), .25, 4); e.preventDefault(); e.stopPropagation(); }, { capture: true, passive: false });
}
const pdist = m => { const a = [...m.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1; };
function sl(lb, k, i, mn, mx, st, v) { return `<label><span>${adT(lb)}</span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${v}" data-k="${k}" data-i="${i}"><b>${(+v).toFixed(st < 1 ? 2 : 0)}</b></label>`; }
function edRender() {
  if (!ED.on) return; const M = ED.M, D = desOf(M.type), pts = ptsOf(M), d = D.parts[ED.sel];
  $('edMN').textContent = M.t.ic + ' ' + tn(M.t) + ' · ' + Math.round(M.H) + ' m';
  let h = `<div class="hint">${adT('Bu tasarım bu meka türünün hepsine uygulanır ve kaydedilir. Sürükle: döndür · tekerlek / iki parmak: yakınlaş')}</div>`;
  h += `<div class="g" style="margin:4px 0"><button data-e="focus" class="${ED.focus ? 'on' : ''}">🎯 ${adT('Noktaya odak')}</button><button data-e="zin">🔍＋</button><button data-e="zout">🔍－</button></div>`;
  if (M.kind === 'hum' && !M.vrm) { const cur = armSet(M); h += `<h5>🛡️ ${adT('Zırh seti')}</h5><div class="g">${ARMS.map(a => `<button data-arm="${a[0]}" class="${cur === a[0] ? 'on' : ''}">${a[1]} ${adT(a[2])}</button>`).join('')}</div>`; }
  h += `<h5>📍 ${adT('Takılacak nokta')}</h5><div class="g">${pts.map(p => `<button data-pt="${p.id}" class="${(d ? d.pt : ED.pt) === p.id ? 'on' : ''}">${adT(p.n)}</button>`).join('')}</div>`;
  h += `<h5>➕ ${adT('Şekil ekle')}</h5><div class="g shp">${SHP2.map(s => `<button data-sh="${s[0]}"><i>${s[1]}</i>${adT(s[2])}</button>`).join('')}</div>`;
  h += `<h5>✨ ${adT('Hazır parçalar')}</h5><div class="g">${PRESETS.map((p, i) => `<button data-pre="${i}">${adT(p[0])}</button>`).join('')}</div>`;
  h += `<h5>🧩 ${adT('Parçalar')} (${D.parts.length})</h5><div class="g">${D.parts.length ? D.parts.map((p, i) => `<button data-sel="${i}" class="${i === ED.sel ? 'on' : ''}">${i + 1}·${(SHP2.find(s => s[0] === p.sh) || ['', '❔'])[1]} ${adT((pts.find(q => q.id === p.pt) || { n: p.pt }).n)}</button>`).join('') : `<span class="hint">${adT('Henüz parça yok — yukarıdan bir şekil ekle')}</span>`}</div>`;
  if (d) {
    h += `<h5>✏️ ${adT('Seçili parça')} #${ED.sel + 1}</h5>`;
    h += sl('Konum X', 'p', 0, -5, 5, .01, d.p[0]) + sl('Konum Y', 'p', 1, -5, 5, .01, d.p[1]) + sl('Konum Z', 'p', 2, -5, 5, .01, d.p[2]);
    h += sl('Dönüş X', 'r', 0, -180, 180, 1, d.r[0]) + sl('Dönüş Y', 'r', 1, -180, 180, 1, d.r[1]) + sl('Dönüş Z', 'r', 2, -180, 180, 1, d.r[2]);
    h += sl('Boyut', 'u', 0, .05, 8, .01, d.u) + sl('En', 's', 0, .1, 5, .01, d.s[0]) + sl('Boy', 's', 1, .1, 5, .01, d.s[1]) + sl('Derinlik', 's', 2, .1, 5, .01, d.s[2]);
    h += `<label><span>${adT('Renk')}</span><span class="g" style="width:auto;flex:1">${PAL.map(c => `<button class="sw ${d.c === c ? 'on' : ''}" data-col="${c}" style="background:${c}"></button>`).join('')}<input type="color" data-k="c" value="${d.c}"></span></label>`;
    h += `<label><span>${adT('Malzeme')}</span><span class="g" style="width:auto;flex:1">${MATS.map(m => `<button data-mat="${m[0]}" class="${d.mat === m[0] ? 'on' : ''}">${adT(m[1])}</button>`).join('')}</span></label>`;
    h += `<label><span>${adT('Şekil')}</span><select data-k="sh">${SHP2.map(s => `<option value="${s[0]}" ${s[0] === d.sh ? 'selected' : ''}>${s[1]} ${adT(s[2])}</option>`).join('')}</select></label>`;
    h += `<label><span>${adT('Animasyon')}</span><select data-k="an">${ANIMS.map(a => `<option value="${a[0]}" ${a[0] === d.an ? 'selected' : ''}>${adT(a[1])}</option>`).join('')}</select></label>`;
    h += sl('Hız', 'sp', 0, 0, 5, .05, d.sp) + sl('Genlik', 'am', 0, 0, 3, .01, d.am);
    h += `<div class="g" style="margin-top:6px"><button data-e="dup">📋 ${adT('Kopyala')}</button><button data-e="mir">🪞 ${adT('Ayna (sağ/sol)')}</button><button data-e="move">📍 ${adT('Seçili noktaya taşı')}</button><button data-e="del">🗑️ ${adT('Sil')}</button><button data-e="desel">↩️ ${adT('Seçimi bırak')}</button></div>`;
  }
  const o = D.o;
  h += `<h5>⚙️ ${adT('Meka ayarları')}</h5>` + sl('Füze boyu', 'o.mis', 0, .2, 5, .05, o.mis) + sl('Füze sayısı', 'o.misN', 0, 1, 30, 1, o.misN) + sl('Lazer kalınlığı', 'o.beam', 0, .2, 5, .05, o.beam);
  h += `<label><span>${adT('Gövde rengi')}</span><input type="color" data-k="o.ti" value="${o.ti || '#d4dae2'}"><button data-e="noti">${adT('Orijinal')}</button></label>`;
  h += `<label><span>${adT('Neon rengi')}</span><input type="color" data-k="o.ne" value="${o.ne || '#00e5ff'}"><button data-e="none">${adT('Orijinal')}</button></label>`;
  h += `<label><span>${adT('Göz rengi')}</span><input type="color" data-k="o.eye" value="${o.eye || '#ff3fd8'}"><button data-e="noeye">${adT('Orijinal')}</button></label>`;
  const sc = $('edSc'), y = sc.scrollTop; sc.innerHTML = h; sc.scrollTop = y;
}
function edCmd(ds) {
  const M = ED.M; if (!M) return; const D = desOf(M.type), d = D.parts[ED.sel];
  if (ds.arm) { armPick(M, ds.arm); return; }
  if (ds.pt) { if (d) { ED.pt = ds.pt; } else ED.pt = ds.pt; edRender(); return; }
  if (ds.sh) { edAdd(ds.sh, ED.pt); return; } if (ds.pre != null) { PRESETS[+ds.pre][1](); return; } if (ds.sel != null) { ED.sel = +ds.sel; ED.pt = D.parts[ED.sel].pt; edRender(); return; }
  if (ds.col && d) { d.c = ds.col; decoAll(M.type); desSave(); edRender(); return; } if (ds.mat && d) { d.mat = ds.mat; decoAll(M.type); desSave(); edRender(); return; }
  const e = ds.e;
  if (e === 'x') edClose(); else if (e === 'focus') { ED.focus = !ED.focus; edRender(); } else if (e === 'zin') ED.dist = clamp(ED.dist * .8, .25, 4); else if (e === 'zout') ED.dist = clamp(ED.dist * 1.25, .25, 4);
  else if (e === 'dup' && d) { D.parts.push(JSON.parse(JSON.stringify(d))); D.parts[D.parts.length - 1].p[1] += .3; ED.sel = D.parts.length - 1; decoAll(M.type); desSave(); edRender(); }
  else if (e === 'mir' && d) edMirror(ED.sel); else if (e === 'move' && d) { d.pt = ED.pt; decoAll(M.type); desSave(); edRender(); }
  else if (e === 'del' && d) { D.parts.splice(ED.sel, 1); ED.sel = -1; decoAll(M.type); desSave(); edRender(); } else if (e === 'desel') { ED.sel = -1; edRender(); }
  else if (e === 'reset') { DESN[M.type] = { parts: [], o: {} }; ED.sel = -1; decoAll(M.type); desSave(); edRender(); say(adT('↺ Tasarım sıfırlandı'), 1.2); }
  else if (e === 'rand') { const pts = ptsOf(M); for (let i = 0; i < 4; i++) { const pt = pk(pts).id, an = pk(ANIMS)[0]; edAdd(pk(SHP2)[0], pt, { u: rnd(.4, 1.6), mat: pk(MATS)[0], an, sp: rnd(.4, 2), am: rnd(.1, .7), r: [rnd(-60, 60), rnd(-60, 60), rnd(-60, 60)].map(Math.round) }); } }
  else if (e === 'noti') { D.o.ti = null; decoAll(M.type); desSave(); edRender(); } else if (e === 'none') { D.o.ne = null; decoAll(M.type); desSave(); edRender(); } else if (e === 'noeye') { D.o.eye = null; decoAll(M.type); desSave(); edRender(); }
}
function edInput(el, commit) {
  const M = ED.M; if (!M || !el.dataset || !el.dataset.k) return; const D = desOf(M.type), d = D.parts[ED.sel], k = el.dataset.k, i = +el.dataset.i || 0;
  if (k.startsWith('o.')) { const kk = k.slice(2); D.o[kk] = el.type === 'color' ? el.value : +el.value; if (el.type === 'color') decoAll(M.type); if (el.nextElementSibling && el.nextElementSibling.tagName === 'B') el.nextElementSibling.textContent = (+el.value).toFixed(el.step < 1 ? 2 : 0); desSave(); return; }
  if (!d) return;
  if (k === 'p' || k === 'r' || k === 's') d[k][i] = +el.value; else if (k === 'u' || k === 'sp' || k === 'am') d[k] = +el.value; else if (k === 'c') { d.c = el.value; decoAll(M.type); } else if (k === 'sh') { d.sh = el.value; decoAll(M.type); } else if (k === 'an') d.an = el.value;
  if (el.nextElementSibling && el.nextElementSibling.tagName === 'B') el.nextElementSibling.textContent = (+el.value).toFixed(el.step < 1 ? 2 : 0);
  if (commit) desSave();
}
function edKey(code) { if (code === 'Escape' || code === 'KeyM') { edClose(); return true; } if ((code === 'Delete' || code === 'Backspace') && ED.sel >= 0) { edCmd({ e: 'del' }); return true; } return true; }

/* ---------- 🛡️ ZIRH SETLERİ: her insansı mekaya giydirilen kendine özgü zırhlar (🛠️ Atölye → 🛡️ Zırh · 🦖 Güçler → 🛡️) ---------- */
const ARMS = [['yok', '⬜', 'Sade (ek zırh yok)'], ['std', '💠', 'Kendi zırhı'], ['samuray', '🏯', 'Samuray'], ['sovalye', '🛡️', 'Şövalye'], ['agir', '🪖', 'Ağır muhafız'], ['melek', '👼', 'Melek'], ['golge', '🥷', 'Gölge ninja'], ['ejder', '🐉', 'Ejderha']];
const ARMC = {
  samuray: { a: 0x9b1b1b, a2: 0x1a1a1e, tr: 0xd4a537, gl: 0xff5a2a, cl: 0xe9e1c9, eye: 0xff4a1a },
  sovalye: { a: 0xc9d1db, a2: 0x2f4f86, tr: 0xe0b84a, gl: 0x7fe9ff, cl: 0xb3262e, eye: 0x7fe9ff },
  agir: { a: 0x5d6b3e, a2: 0xb9a77a, tr: 0x30343a, gl: 0xffb000, cl: 0x2a2a2a, eye: 0xffb000 },
  melek: { a: 0xf4f2ec, a2: 0xd8b25a, tr: 0xe9c873, gl: 0x9ff3ff, cl: 0xffffff, eye: 0x9ff3ff },
  golge: { a: 0x1b1d23, a2: 0x3a2a55, tr: 0x5a6072, gl: 0xb04bff, cl: 0xd0202a, eye: 0xb04bff },
  ejder: { a: 0x1f7a4a, a2: 0x0f3a25, tr: 0xc9a227, gl: 0xff7a1a, cl: 0x7a1010, eye: 0xffa020 },
};
const AQ = new T.Quaternion(), AE = new T.Euler(), AY = new V3(0, 1, 0), AZ = new V3(0, 0, 1), AV = new V3();
const eu = (x, y, z, o = 'YXZ') => { AE.set(x, y, z, o); AQ.setFromEuler(AE); AE.setFromQuaternion(AQ, 'XYZ'); return [AE.x, AE.y, AE.z]; };
const euTo = (from, x, y, z) => { AV.set(x, y, z).normalize(); AQ.setFromUnitVectors(from, AV); AE.setFromQuaternion(AQ, 'XYZ'); return [AE.x, AE.y, AE.z]; };
// kalın kavisli plaka (yay kesiti, kapalı + pahlı): eksen y, ortası +z
const gArc = (r, th, h, ang, seg = 10, bv = .012) => geo(`arc${r}_${th}_${h}_${ang}_${seg}_${bv}`, () => { const s = new T.Shape(), Q = (f, R) => [Math.sin(f) * R, -Math.cos(f) * R];
  for (let i = 0; i <= seg; i++) { const f = -ang / 2 + ang * i / seg; s[i ? 'lineTo' : 'moveTo'](...Q(f, r + th)); } for (let i = seg; i >= 0; i--) s.lineTo(...Q(-ang / 2 + ang * i / seg, r));
  const d = Math.max(.002, h - 2 * bv), g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: Math.min(bv, th * .4), bevelSegments: 1, curveSegments: 4 }); g.rotateX(-PI / 2); g.translate(0, -d / 2, 0); return g; });
// pahlı yamuk plaka: en x, boy y, kalınlık z (tp: üst kenar oranı)
const gXp = (w, h, d, tp = 1, bv = .015) => geo(`xp${w}_${h}_${d}_${tp}_${bv}`, () => { const s = new T.Shape(), a = w / 2, b2 = w * tp / 2, c = h / 2; s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(b2, c); s.lineTo(-b2, c); s.lineTo(-a, -c);
  const dd = Math.max(.002, d - 2 * bv), g = new T.ExtrudeGeometry(s, { depth: dd, bevelEnabled: true, bevelThickness: bv, bevelSize: Math.min(bv, w * .2), bevelSegments: 2 }); g.translate(0, 0, -dd / 2); return g; });
// yaprak / tüy / bıçak: taban 0'da, uç +y'de
const gBl = (L, w, d = .025) => geo(`bl${L}_${w}_${d}`, () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w * .6, L * .25, w * .32, L * .78); s.lineTo(0, L); s.lineTo(-w * .32, L * .78); s.quadraticCurveTo(-w * .6, L * .25, 0, 0);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * .3, bevelSize: Math.min(.01, w * .1), bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -d / 2); return g; });
const gHalf = (R, r) => geo(`hf${R}_${r}`, () => new T.TorusGeometry(R, r, 8, 20, PI));
function rod(D, par, mt, a, b, r0, r1 = r0, n = 8) { AV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = AV.length() || 1e-3; AV.divideScalar(L); AQ.setFromUnitVectors(AY, AV); AE.setFromQuaternion(AQ, 'XYZ');
  D.put(par, mt, cyl(Math.round(Math.max(0, r1 / r0) * 20) / 20, 1, 1, n), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r0, L, r0, AE.x, AE.y, AE.z); }
function armDims(M) { const t = M.t, fem = !!t.fem, b = t.bulk || 1, sb = Math.sqrt(b), cw = fem ? 1.74 : 2.24 * b, cd = fem ? 1.0 : 1.18 * b, pw = fem ? 1.6 : 1.48 * b;
  return { fem, b, cw, cd, csx: cw / 1.11, csz: cd / 1.11, zF: y => rAt(PROF.ch, y) * cd / 1.11, sw: fem ? .95 : 1.2 * b, ak: fem ? .9 : 1.06 * sb, lk: fem ? .93 : 1.05 * sb, pw, pz: pw * .62, ww: fem ? 1.22 : 1.42 * b }; }
function armSet(M) { const D = DESN[M.type], v = D && D.o && D.o.arm; return v || (M.type === 'meta' || M.t.sari ? 'std' : 'yok'); }
function armorClear(M) { const A = M.armo; if (!A) return; for (const o of A.objs) { if (o.parent) o.parent.remove(o); if (o.geometry && o.userData.own) o.geometry.dispose(); } for (const m of A.mats) m.dispose(); M.armo = null; }
function armorApply(M, force) {
  if (M.kind !== 'hum' || M.vrm || !M.J || !M.J.arm || !M.J.arm[0] || !M.J.arm[0].f || !M.J.headG) return;
  const set = armSet(M); if (!force && M.armo && M.armo.set === set) return; armorClear(M);
  const A = M.armo = { set, objs: [], mats: [], an: [] }; if (set === 'yok' || !ARMB[set]) { armEye(M, null); return; }
  const C = ARMC[set], env = envMap(), mk = (c, me, r, o = {}) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, metalness: env ? me : me * .5, roughness: r, envMap: env, envMapIntensity: 1.1 }, o)); A.mats.push(m); return m; };
  let ms; if (set === 'std') ms = { a: M.m.ti, a2: M.m.ti2, tr: mk(0xb8c4cf, .92, .22), gl: M.m.ne, gl2: M.m.ne2, dk: M.m.dk, cl: M.m.ti2 };
  else ms = { a: mk(C.a, .55, .3), a2: mk(C.a2, .5, .4), tr: mk(C.tr, .88, .24), gl: mk(C.gl, .1, .35, { emissive: C.gl, emissiveIntensity: 2.4 }), dk: mk(0x0d0f13, .6, .5), cl: mk(C.cl, .02, .85, { side: T.DoubleSide }) }; if (!ms.gl2) ms.gl2 = ms.gl;
  const D = detBag(), J = M.J, d = armDims(M), x = { D, J, d, m: ms, M, A, put: D.put, rod: (...a) => rod(D, ...a), own: (o) => { A.objs.push(o); return o; } };
  ARMB[set](x); for (const o of D.done()) A.objs.push(o); A.objs.forEach(o => o.traverse && o.traverse(q => { if (q.isMesh) q.userData.mk = 1; }));
  armEye(M, set === 'std' ? null : C.eye); if (M.ghost) ghostify(M);
}
function armEye(M, hx) { if (M.enemy || !M.m.eye) return; const D = DESN[M.type]; if (D && D.o && D.o.eye) return; const bc = M.baseCol; const c = hx != null ? hx : (bc && bc.eye != null ? bc.eye : M.t.eye); M.m.eye.color.setHex(c); M.m.eye.emissive.setHex(c); }
function armTick(M, dt) { const A = M.armo; if (!A || !A.an.length) return; const t = G.elapsed; for (const f of A.an) f(t, dt); }
// bir eklemin altına hareketli zincir (atkı, kuyruk, sancak…): her halka bir sonrakinin ebeveyni
function chain(x, par, n, pos, step, mk) { const L = []; let p = par; for (let i = 0; i < n; i++) { const j = new T.Object3D(); if (i === 0) j.position.set(...pos); else j.position.set(...step); p.add(j); if (i === 0) x.own(j); mk(j, i); L.push(j); p = j; } return L; }
const ARMB = {
  /* 💠 kendi zırhı: Meta'nın şekilli plakaları — kask sırtı, yanak/kaş koruması, omuz lamları, uyluk etekleri, kol bıçakları, baldır kabuğu, sırt kanatçıkları */
  std(x) { const { put, J, d, m } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, N = m.gl, N2 = m.gl2;
    put(hg, A2, gXp(.62, .16, .05, .45), 0, .97, -.1, 1, 1, 1, ...eu(-.12, PI / 2, 0)); put(hg, N, gXp(.5, .03, .06, .6), 0, 1.04, -.08, 1, 1, 1, ...eu(-.12, PI / 2, 0));   // kask sırtı
    put(hg, A, gArc(.4, .045, .08, 2.3), 0, .64, -.04, 1, 1, 1.08);   // kaş siperi
    for (const s of [-1, 1]) { put(hg, A2, gArc(.39, .04, .24, .9), 0, .34, -.05, 1, 1, 1.05, 0, s * 1.15, 0); put(hg, N2, gArc(.43, .01, .02, .8), 0, .25, -.05, 1, 1, 1.05, 0, s * 1.15, 0);   // yanak koruması
      put(hg, TR, gXp(.08, .34, .03, .3), s * .37, .68, -.28, 1, 1, 1, ...eu(-.6, s * PI / 2, 0)); }
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      for (let i = 0; i < 3; i++) { put(Ar.sh, i % 2 ? A2 : A, gArc(.26 + i * .012, .045, .15, 2.5), 0, -.42 - i * .13, 0, 1, 1, 1.02, 0, sg * PI / 2, sg * -.08); put(Ar.sh, N, gArc(.307 + i * .012, .008, .018, 2.2), 0, -.49 - i * .13, 0, 1, 1, 1.02, 0, sg * PI / 2, sg * -.08); }
      put(Ar.el, A2, gXp(.15, .62, .035, .4), sg * .2, -.78, -.03, 1, 1, 1, ...eu(0, sg * PI / 2, sg * .08)); put(Ar.el, N, gXp(.04, .48, .04, .4), sg * .22, -.78, -.03, 1, 1, 1, ...eu(0, sg * PI / 2, sg * .08));   // kol bıçağı
      for (let i = 0; i < 2; i++) { put(L.hip, i ? A2 : A, gArc(.42 + i * .02, .05, .3, 1.5), 0, -.02 - i * .24, 0, 1, 1, 1.06, 0, sg * .55, 0); put(L.hip, N2, gArc(.475 + i * .02, .01, .02, 1.3), 0, -.16 - i * .24, 0, 1, 1, 1.06, 0, sg * .55, 0); }   // uyluk etekleri
      put(L.kn, A2, gArc(.21, .04, .75, 1.8), 0, -.85, -.02, 1, 1, 1, 0, PI, 0); put(L.kn, N, gArc(.252, .008, .6, .12), 0, -.85, -.02, 1, 1, 1, 0, PI, 0);   // baldır kabuğu
    }
    const bz = -d.zF(1.15) - .3; for (const s of [-1, 1]) { put(J.chest, A2, gXp(.16, .9, .04, .3), s * .42, 1.3, bz, 1, 1, 1, ...eu(-.5, s * .35, s * -.5)); put(J.chest, N, gXp(.04, .7, .05, .3), s * .43, 1.3, bz - .02, 1, 1, 1, ...eu(-.5, s * .35, s * -.5)); }   // sırt kanatçıkları
  },
  /* 🏯 samuray: kabuto + hilal tuğ, şikoro, büyük sode omuzluklar, dō göğüs, kusazuri etekler, kote, suneate, sırtta sancak */
  samuray(x) { const { put, rod, J, d, m, A: AA } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, GL = m.gl, CL = m.cl;
    put(hg, A2, dome(), 0, .66, -.05, .92, .62, 1.0); put(hg, TR, tor(.5, .06), 0, .76, -.05, .86, .86, .94, PI / 2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rod(hg, TR, [Math.sin(a) * .1, .97, -.05 + Math.cos(a) * .1], [Math.sin(a) * .41, .78, -.05 + Math.cos(a) * .45], .012); }
    for (let i = 0; i < 3; i++) put(hg, i % 2 ? A2 : A, gArc(.45 + i * .06, .035, .13, 3.8), 0, .7 - i * .12, -.05, 1, 1, 1.05, 0, PI, 0);   // şikoro
    for (const s of [-1, 1]) put(hg, A, gXp(.2, .17, .035, .8), s * .44, .73, .16, 1, 1, 1, ...eu(0, s * 1.25, 0));   // fukigaeshi
    put(hg, TR, gHalf(.3, .028), 0, 1.1, .42, 1, 1.25, 1, 0, 0, PI); put(hg, TR, cyl(.5, .5, 1, 18), 0, .82, .37, .13, .03, .13, PI / 2); put(hg, GL, cyl(.5, .5, 1, 14), 0, .82, .39, .06, .03, .06, PI / 2);   // hilal tuğ + armacık
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      for (let i = 0; i < 5; i++) { put(Ar.sh, i % 2 ? A2 : A, gArc(.42 + i * .018, .035, .17, 1.5), 0, .05 - i * .15, 0, 1, 1, 1, 0, sg * PI / 2, sg * -.12); put(Ar.sh, TR, gArc(.455 + i * .018, .008, .02, 1.4), 0, -.03 - i * .15, 0, 1, 1, 1, 0, sg * PI / 2, sg * -.12); }   // sode
      put(Ar.sh, TR, gArc(.43, .05, .06, 1.6), 0, .16, 0, 1, 1, 1, 0, sg * PI / 2, sg * -.12);
      put(Ar.el, A2, gXp(.2, .72, .035, .7), sg * .19, -.8, -.02, 1, 1, 1, ...eu(0, sg * PI / 2, 0)); put(Ar.el, TR, gXp(.06, .6, .04, .7), sg * .205, -.8, -.02, 1, 1, 1, ...eu(0, sg * PI / 2, 0));   // kote
      put(Ar.hb, A, gXp(.34, .26, .03, .8), 0, -.22, -.13, 1, 1, 1); put(Ar.hb, TR, cyl(.5, .5, 1, 12), 0, -.22, -.15, .08, .02, .08, PI / 2);   // tekko
      for (let i = 0; i < 4; i++) { put(L.hip, i % 2 ? A2 : A, gArc(.46 + i * .02, .035, .2, 1.45), 0, .18 - i * .17, 0, 1, 1, 1.08, 0, sg * .45, 0); put(L.hip, TR, gArc(.495 + i * .02, .008, .02, 1.35), 0, .09 - i * .17, 0, 1, 1, 1.08, 0, sg * .45, 0);   // kusazuri
        put(L.hip, i % 2 ? A : A2, gArc(.44 + i * .02, .035, .2, .9), 0, .18 - i * .17, 0, 1, 1, 1.08, 0, sg * 1.55, 0); }
      for (const a of [-.45, 0, .45]) put(L.kn, A2, gXp(.1, .95, .03, .8), Math.sin(a) * .25, -1.3, Math.cos(a) * .25 + .03, 1, 1, 1, 0, a, 0);   // suneate
      for (const y of [-.88, -1.72]) put(L.kn, TR, gArc(.25, .01, .03, 1.6), 0, y, .02);
      put(L.kn, A, gArc(.26, .04, .32, 1.7), 0, -.02, 0); put(L.kn, GL, cyl(.5, .5, 1, 10), 0, -.02, .31, .08, .02, .08, PI / 2);   // diz kapağı
    }
    // dō (göğüs) + yatay bantlar + arma
    put(J.chest, A, lathe(`dō${d.cw}`, slice(PROF.ch, .3, 1.36, 1.1), 24, -1.35, 2.7), 0, 0, 0, d.csx, 1, d.csz);
    for (const y of [.62, .84, 1.06]) put(J.chest, TR, lathe(`dōb${y}${d.cw}`, slice(PROF.ch, y - .012, y + .012, 1.125), 24, -1.3, 2.6), 0, 0, 0, d.csx, 1, d.csz);
    put(J.chest, TR, cyl(.5, .5, 1, 24), 0, 1.18, d.zF(1.18) * 1.12 + .04, .34, .04, .34, PI / 2); put(J.chest, A2, cyl(.5, .5, 1, 24), 0, 1.18, d.zF(1.18) * 1.12 + .065, .26, .03, .26, PI / 2);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; put(J.chest, GL, cyl(.5, .5, 1, 10), Math.sin(a) * .06, 1.18 + Math.cos(a) * .06, d.zF(1.18) * 1.12 + .085, .07, .02, .07, PI / 2); }   // üçlü tomoe armasına benzer arma
    for (let i = 0; i < 3; i++) put(J.hips, i % 2 ? A2 : A, gArc(.5, .03, .2, 1.5), 0, -.15 - i * .17, 0, d.pw * 1.12, 1, d.pz * 1.18, 0, PI, 0);   // arka kusazuri
    // sırtta sancak (sallanır)
    const bz = -d.zF(1.2) - .42; rod(J.chest, TR, [0, .7, bz], [0, 3.1, bz - .06], .028); put(J.chest, TR, cyl(0, .5, 1, 8), 0, 3.18, bz - .06, .07, .16, .07);
    const ban = new T.MeshStandardMaterial({ map: texOf('banSam', c => { c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e9e1c9'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#b31b1b'; g.beginPath(); g.arc(64, 96, 38, 0, TAU); g.fill(); g.fillStyle = '#1a1a1e'; g.fillRect(0, 230, 128, 26); }), side: T.DoubleSide, roughness: .8 }); AA.mats.push(ban);
    const bj = x.own(new T.Object3D()); bj.position.set(0, 2.95, bz - .06); J.chest.add(bj); const bm = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), ban); bm.scale.set(.75, 1.5, 1); bm.position.set(.4, -.75, 0); bj.add(bm); bj.rotation.y = PI / 2;
    AA.an.push((t) => { bj.rotation.y = PI / 2 + Math.sin(t * 1.7) * .25 + Math.sin(t * 3.1) * .08; bm.rotation.y = Math.sin(t * 2.3 + 1) * .12; });
  },
  /* 🛡️ şövalye: miğfer + tüy, yuvarlak omuzluk + lamlar, göğüs zırhı sırtı, faulds, arma örtüsü (bacakla sallanır), dirseklik, eldiven yakası, dizlik, baldır zırhı */
  sovalye(x) { const { put, rod, J, d, m, A: AA, M } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, GL = m.gl, CL = m.cl, DK = m.dk;
    put(hg, A, lathe('helmS', [[.002, -.02], [.36, .0], [.43, .2], [.45, .5], [.42, .76], [.3, .92], [.12, 1.0], [.002, 1.02]], 24), 0, 0, -.04, 1, 1, 1.08);
    put(hg, DK, gBox(), 0, .52, .45, .56, .055, .08); put(hg, GL, gBox(), 0, .52, .44, .5, .02, .06); rod(hg, TR, [0, .1, .47], [0, .98, .34], .022);   // göz yarığı + burun sırtı
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) put(hg, DK, gBox(), s * (.1 + (i % 3) * .07), .26 + Math.floor(i / 3) * .07, .44, .03, .03, .04);
    for (let i = 0; i < 7; i++) put(hg, CL, gBl(.9 - Math.abs(i - 3) * .08, .16, .02), 0, .98, -.05 - i * .03, 1, 1, 1, ...eu(-.25 - i * .28, PI / 2, 0));   // tüy
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      put(Ar.sh, A, dome(), sg * .12, .16, 0, .86, .56, .9, 0, 0, sg * -.42); put(Ar.sh, TR, tor(.5, .05), sg * .12, .16, 0, .82, .86, .86, PI / 2, 0, sg * -.42);
      for (let i = 0; i < 3; i++) { put(Ar.sh, A, gArc(.3 + i * .015, .04, .15, 2.6), 0, -.14 - i * .13, 0, 1, 1, 1, 0, sg * PI / 2, sg * -.1); put(Ar.sh, TR, gArc(.343 + i * .015, .008, .02, 2.5), 0, -.21 - i * .13, 0, 1, 1, 1, 0, sg * PI / 2, sg * -.1); }
      put(Ar.el, TR, cyl(.5, .5, 1, 18), sg * .2, 0, 0, .34, .05, .34, 0, 0, PI / 2); rod(Ar.el, A, [sg * .22, 0, 0], [sg * .42, 0, -.08], .07, 0);   // dirseklik
      put(Ar.el, A, gArc(.17, .035, .7, 5.2), 0, -.85, 0, 1, 1, .92); rod(Ar.el, A, [0, -1.22, 0], [0, -1.5, 0], .19, .25, 14); put(Ar.el, TR, tor(.5, .1), 0, -1.5, 0, .5, .5, .5, PI / 2);   // kolluk + eldiven yakası
      put(L.kn, A, dome(), 0, .02, .17, .5, .5, .42, PI / 2); put(L.kn, TR, gXp(.36, .22, .025, .5), 0, .02, .32, 1, 1, 1); for (const z of [-1, 1]) put(L.kn, A, gXp(.24, .3, .02, .6), z * .26, .0, .05, 1, 1, 1, 0, z * PI / 2, 0);   // dizlik
      put(L.kn, A, gArc(.22, .035, 1.55, 4.6), 0, -1.18, 0); put(L.kn, TR, gArc(.257, .008, .03, 4.4), 0, -.43, 0); put(L.kn, TR, gArc(.257, .008, .03, 4.4), 0, -1.93, 0);   // baldır zırhı
      for (let i = 0; i < 2; i++) put(L.hip, A, gArc(.43 + i * .02, .04, .26, 1.6), 0, -.25 - i * .22, 0, 1, 1, 1.06, 0, sg * .5, 0);   // uyluk lamları
    }
    put(J.chest, A, lathe(`brS${d.cw}`, slice(PROF.ch, .3, 1.4, 1.1), 24, -1.4, 2.8), 0, 0, 0, d.csx, 1, d.csz); rod(J.chest, TR, [0, .62, d.zF(.62) * 1.12], [0, 1.36, d.zF(1.36) * 1.12], .03);
    put(J.chest, TR, lathe(`brT${d.cw}`, slice(PROF.ch, 1.37, 1.41, 1.12), 24, -1.4, 2.8), 0, 0, 0, d.csx, 1, d.csz);
    for (const y of [.8, 1.1]) for (const s of [-1, 1]) rod(J.chest, TR, [0, y + .12, d.zF(y) * 1.12], [s * d.cw * .3, y - .05, d.zF(y) * .98], .018);
    for (let i = 0; i < 3; i++) put(J.hips, A, gArc(.5, .035, .16, 2.4), 0, .12 - i * .14, 0, d.pw * 1.1, 1, d.pz * 1.16);   // faulds
    // arma örtüsü (önde + arkada): bacaklar öne çıkınca açılır
    for (const z of [1, -1]) { const tj = x.own(new T.Object3D()); tj.position.set(0, -.12, z * d.pz * .6); J.hips.add(tj);
      const tm = new T.Mesh(gXp(.62, 1.6, .03, 1.15), A2); tm.position.set(0, -.8, 0); tj.add(tm); const cr = new T.Mesh(gBox(), TR); cr.scale.set(.06, .5, .02); cr.position.set(0, -.7, z * .02); tj.add(cr); const cr2 = cr.clone(); cr2.scale.set(.32, .06, .02); cr2.position.y = -.6; tj.add(cr2);
      AA.an.push(() => { const P = M.P, f = Math.max(P.llf, P.rlf, 0), b = Math.min(P.llf, P.rlf, 0); tj.rotation.x = z > 0 ? -f * .85 : -b * .85; }); }
  },
  /* 🪖 ağır muhafız: kutu miğfer, dev omuz kalkanları, göğüs siperi, sırt füze bölmesi, kalça levhaları, dizlik, sol kol kalkanı */
  agir(x) { const { put, rod, J, d, m } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, GL = m.gl, DK = m.dk;
    const hz = new T.MeshStandardMaterial({ map: hazardTex(), metalness: .3, roughness: .5 }); x.A.mats.push(hz);
    put(hg, A, gXp(.84, .42, .96, .85, .04), 0, .74, -.06, 1, 1, 1); put(hg, DK, gXp(.72, .1, .08), 0, .5, .44, 1, 1, 1); put(hg, GL, gBox(), 0, .5, .48, .6, .03, .02);
    for (const s of [-1, 1]) { rod(hg, TR, [s * .4, .8, -.3], [s * .48, 1.35, -.42], .02); put(hg, GL, gSph(), s * .48, 1.36, -.42, .05, .05, .05); put(hg, A2, gXp(.22, .3, .06), s * .45, .55, -.05, 1, 1, 1, 0, s * PI / 2, 0); }
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      put(Ar.sh, A, gXp(.9, .8, .14, .85, .03), sg * .46, -.12, 0, 1, 1, 1, ...eu(0, sg * PI / 2, sg * -.12)); put(Ar.sh, A2, gXp(.8, .14, .8, 1, .03), sg * .2, .3, 0, 1, 1, 1, 0, 0, sg * -.25);
      put(Ar.sh, hz, gBox(), sg * .54, -.38, 0, .01, .12, .6, 0, 0, sg * -.12); for (const z of [-.3, .3]) for (const y of [.1, -.3]) put(Ar.sh, TR, gSph(), sg * .54, y, z, .05, .05, .05);
      put(Ar.el, A2, gXp(.26, .8, .08, .8), sg * .2, -.78, 0, 1, 1, 1, 0, sg * PI / 2, 0);
      if (s === 0) { put(Ar.el, A, gXp(.7, 1.3, .1, .75, .03), sg * .3, -.8, 0, 1, 1, 1, 0, sg * PI / 2, 0); put(Ar.el, hz, gBox(), sg * .36, -1.3, 0, .01, .1, .5); put(Ar.el, GL, gBox(), sg * .36, -.55, 0, .01, .04, .4); }   // sol kol kalkanı
      put(L.hip, A, gXp(.5, .6, .1, .9), Math.sin(sg * .45) * .47, -.15, Math.cos(sg * .45) * .47, 1, 1, 1, 0, sg * .45, 0); put(L.hip, A2, gXp(.4, .7, .08, .9), sg * .44, -.25, 0, 1, 1, 1, 0, sg * PI / 2, 0);
      put(L.kn, A, gXp(.42, .5, .16, .8), 0, .05, .3, 1, 1, 1, ...eu(-.15, 0, 0)); put(L.kn, A2, gXp(.34, 1.25, .1, .7), 0, -1.15, .26, 1, 1, 1, ...eu(.08, 0, 0)); put(L.kn, GL, gBox(), 0, .05, .39, .22, .03, .02);
      rod(L.an, A, [0, .25, 0], [0, -.15, 0], .26, .3, 12);   // bot konçu
    }
    put(J.chest, A, gXp(1.35, .82, .2, .8, .04), 0, 1.0, d.zF(1.0) + .1, 1, 1, 1, ...eu(-.05, 0, 0)); put(J.chest, hz, gBox(), 0, .62, d.zF(.62) + .16, .9, .08, .01);
    for (const s of [-1, 1]) put(J.chest, A2, gXp(.4, .8, .7, .9, .03), s * d.cw * .47, .95, -.02, 1, 1, 1);
    const bz = -d.zF(1.15) - .55; put(J.chest, A2, gXp(1.1, .85, .55, .9, .03), 0, 1.2, bz, 1, 1, 1); for (let i = 0; i < 9; i++) put(J.chest, DK, cyl(.5, .5, 1, 10), -.3 + (i % 3) * .3, 1.42 - Math.floor(i / 3) * .23, bz - .26, .14, .08, .14, PI / 2);
    for (let i = 0; i < 3; i++) put(J.chest, GL, gBox(), .4, 1.42 - i * .23, bz - .28, .05, .05, .02);
    for (let i = 0; i < 3; i++) put(J.waist, A, gXp(.62, .2, .1, .9), 0, .25 + i * .24, rAt(PROF.wa, .25 + i * .24) * d.ww * .74 + .05, 1, 1, 1);
  },
  /* 👼 melek: dönen hale, tüylü kanatlar (çırpar), yaprak omuzluk, altın işlemeli göğüs, uzun yaprak etekler, bilek kanatçıkları */
  melek(x) { const { put, rod, J, d, m, A: AA } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, GL = m.gl;
    const hj = x.own(new T.Object3D()); hj.position.set(0, 1.18, -.12); hj.rotation.x = -.25; hg.add(hj); const hm = new T.Mesh(tor(.5, .06), GL); hm.scale.setScalar(.95); hm.rotation.x = PI / 2; hj.add(hm); const hm2 = new T.Mesh(tor(.5, .025), TR); hm2.scale.setScalar(1.08); hm2.rotation.x = PI / 2; hj.add(hm2);
    AA.an.push(t => { hj.rotation.y = t * .6; hj.position.y = 1.18 + Math.sin(t * 1.6) * .03; });
    put(hg, A, gArc(.42, .035, .09, 2.6), 0, .66, -.04, 1, 1, 1.06); put(hg, TR, gBl(.42, .14, .02), 0, .7, .38, 1, 1, 1, -.2, 0, 0);
    for (const s of [-1, 1]) put(hg, A, gBl(.45, .14, .02), s * .38, .6, -.1, 1, 1, 1, ...eu(-.9, s * PI / 2, 0));
    for (const s of [-1, 1]) { const wj = x.own(new T.Object3D()); wj.position.set(s * .28, 1.32, -d.zF(1.3) - .28); J.chest.add(wj); const F = [];
      for (let i = 0; i < 7; i++) { const L = 1.3 + i * .32 - (i > 4 ? (i - 4) * .3 : 0), f = new T.Mesh(gBl(L, .34 - i * .015, .03), i % 2 ? A : A); f.rotation.set(-.35 - i * .03, 0, -s * (.25 + i * .2)); f.position.set(s * i * .05, -i * .06, -i * .02); wj.add(f);
        const tp = new T.Mesh(gBl(.3, .14, .035), TR); tp.position.y = L * .78; f.add(tp); F.push(f); }
      AA.an.push((t) => { const fl = Math.sin(t * 1.4) * .14; wj.rotation.set(-.1 + fl * .3, s * (.35 + fl), s * fl * .4); }); }
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      for (let i = 0; i < 3; i++) put(Ar.sh, i === 1 ? TR : A, gBl(.62 - i * .08, .36, .03), sg * (.18 + i * .06), .25 - i * .1, 0, 1, 1, 1, ...eu(0, sg * PI / 2, sg * -(2.0 + i * .3)));
      put(Ar.el, A, gArc(.17, .03, .7, 3.2), 0, -.85, 0, 1, 1, .92, 0, sg * PI / 2, 0); put(Ar.el, TR, gBl(.5, .12, .02), sg * .19, -.62, 0, 1, 1, 1, ...eu(0, sg * PI / 2, PI));
      for (let i = 0; i < 2; i++) put(L.hip, i ? TR : A, gBl(1.5 - i * .3, .44 - i * .1, .03), Math.sin(sg * (.5 + i * .5)) * .44, .05, Math.cos(sg * (.5 + i * .5)) * .44, 1, 1, 1, ...eu(PI - .12, sg * (.5 + i * .5), 0));
      put(L.kn, A, gArc(.21, .03, 1.4, 2.2), 0, -1.15, .01); put(L.kn, TR, gArc(.243, .008, 1.2, .1), 0, -1.15, .01);
      put(L.an, TR, gBl(.45, .16, .02), sg * .17, 0, -.05, 1, 1, 1, ...eu(-.9, sg * PI / 2, 0));
    }
    put(J.chest, A, lathe(`brM${d.cw}`, slice(PROF.ch, .3, 1.38, 1.09), 24, -1.2, 2.4), 0, 0, 0, d.csx, 1, d.csz);
    for (const s of [-1, 1]) { rod(J.chest, TR, [0, .7, d.zF(.7) * 1.11], [s * d.cw * .28, 1.3, d.zF(1.3) * 1.05], .02); rod(J.chest, TR, [s * d.cw * .28, 1.3, d.zF(1.3) * 1.05], [s * d.cw * .4, 1.0, d.zF(1.0) * .9], .02); }
    put(J.chest, GL, gSph(), 0, 1.05, d.zF(1.05) * 1.1 + .1, .22, .22, .12);
  },
  /* 🥷 gölge ninja: başlık + yüz maskesi, rüzgârda uçuşan atkı, ince omuzluk + bıçaklar, kol bıçakları, çapraz kayış, kemer kesesi, sırtta yıldız */
  golge(x) { const { put, rod, J, d, m, A: AA, M } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, GL = m.gl, CL = m.cl, DK = m.dk;
    put(hg, A2, dome(), 0, .5, -.12, .84, .76, .9); put(hg, A, gArc(.42, .035, .24, 2.3), 0, .28, -.04, 1, 1, 1.05); put(hg, GL, gArc(.458, .008, .015, 2.1), 0, .4, -.04, 1, 1, 1.05);
    for (const s of [-1, 1]) put(hg, TR, gBl(.4, .1, .02), s * .3, .78, -.32, 1, 1, 1, ...eu(-1.2, s * .6, 0));
    put(J.chest, CL, tor(.5, .16), 0, 1.66, -.03, .62, .62, .56, PI / 2);
    const sc = chain(x, J.chest, 8, [0, 1.6, -.32], [0, -.42, -.05], (j, i) => { const mm = new T.Mesh(gXp(.34 - i * .015, .45, .025, .96), CL); mm.position.y = -.22; j.add(mm); });
    AA.an.push((t) => { const sp = Math.min(1, (M.sp || 0) / (M.H * .3)), fl = M.fly ? 1 : 0; sc.forEach((j, i) => { j.rotation.x = (i ? .1 : .55) + (sp * .5 + fl * .9) * (i ? .12 : 0.5) + Math.sin(t * (2.2 + sp * 4) - i * .7) * (.08 + sp * .1); j.rotation.z = Math.sin(t * 1.3 - i * .5) * .1; }); });
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      put(Ar.sh, A, gArc(.3, .04, .32, 2.2), 0, -.2, 0, 1, 1, 1, 0, sg * PI / 2, sg * -.15); put(Ar.sh, TR, gBl(.5, .12, .02), sg * .3, .12, 0, 1, 1, 1, ...eu(0, sg * PI / 2, sg * -.6));
      put(Ar.el, A, gArc(.165, .03, .75, 3.6), 0, -.85, 0, 1, 1, .92); put(Ar.el, TR, gBl(1.25, .16, .02), sg * .2, -1.35, -.02, 1, 1, 1, ...eu(0, sg * PI / 2, 0)); put(Ar.el, GL, gBox(), sg * .205, -.8, -.02, .012, .6, .03);
      for (const y of [-.3, -.6, -.9, -1.2]) put(L.kn, DK, gArc(.2, .015, .05, 5.5), 0, y - .4, 0);
      put(L.kn, A, gArc(.215, .03, 1.1, 1.8), 0, -1.2, .01); put(L.hip, A, gArc(.43, .035, .5, 1.3), 0, -.6, 0, 1, 1, 1.06, 0, sg * .3, 0);
    }
    put(J.chest, A, lathe(`brG${d.cw}`, slice(PROF.ch, .3, 1.3, 1.08), 24, -1.1, 2.2), 0, 0, 0, d.csx, 1, d.csz);
    rod(J.chest, DK, [d.cw * .38, 1.42, d.zF(1.42) * 1.06], [-d.cw * .34, .35, d.zF(.35) * 1.1], .07); rod(J.chest, DK, [d.cw * .38, 1.42, -d.zF(1.42) * 1.06], [-d.cw * .34, .35, -d.zF(.35) * 1.1], .07);
    const bz = -d.zF(1.15) - .3; for (let i = 0; i < 4; i++) put(J.chest, TR, gBl(.42, .2, .03), 0, 1.15, bz - .05, 1, 1, 1, 0, 0, i * PI / 2 + .3); put(J.chest, GL, cyl(.5, .5, 1, 12), 0, 1.15, bz - .07, .1, .05, .1, PI / 2);
    for (let i = 0; i < 4; i++) { const a = -1.2 + i * .8; put(J.waist, A2, gXp(.18, .2, .12), Math.sin(a) * d.ww * .42, .1, Math.cos(a) * d.ww * .33, 1, 1, 1, 0, a, 0); }
    put(J.waist, DK, gArc(.5, .03, .1, 6.2), 0, .08, 0, d.ww * .86, 1, d.ww * .66);
  },
  /* 🐉 ejderha: kıvrık boynuzlar, tepe dikenleri, pul kaplı omuz / göğüs / uyluk, sırt dikenleri, pençeler, sallanan kuyruk */
  ejder(x) { const { put, rod, J, d, m, A: AA, M } = x, hg = J.headG, A = m.a, A2 = m.a2, TR = m.tr, GL = m.gl;
    for (const s of [-1, 1]) { const P = [[s * .22, .78, -.12], [s * .32, .96, -.3], [s * .38, 1.08, -.55], [s * .38, 1.14, -.85], [s * .32, 1.12, -1.12]]; for (let i = 0; i < 4; i++) rod(hg, TR, P[i], P[i + 1], .11 - i * .025, .11 - (i + 1) * .025 + .005); }
    for (let i = 0; i < 4; i++) rod(hg, A2, [0, .93 - i * .04, .2 - i * .2], [0, 1.12 - i * .04, .1 - i * .22], .06, 0);
    const tile = (par, mt, c, r, nx, ny, x0, x1, y0, y1, sx = 1, sz = 1, sz2 = .15) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = x0 + (x1 - x0) * (i + (j % 2) * .5) / nx, el = y0 + (y1 - y0) * j / Math.max(1, ny - 1);
      const n = [Math.cos(el) * Math.sin(a) * sx, Math.sin(el), Math.cos(el) * Math.cos(a) * sz], p = [c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r], [rx, ry, rz] = euTo(AZ, n[0], n[1], n[2]); put(par, mt, gXp(.15, .17, .03, .55), ...p, 1, 1, 1, rx - .25, ry, rz); } };
    for (const s of [0, 1]) { const sg = s ? -1 : 1, Ar = J.arm[s], L = J.leg[s];
      tile(Ar.sh, A, [sg * .1, .05, 0], .36, 6, 4, sg * .4, sg * 2.8, 1.0, -.2);
      for (const [a, b] of [[[sg * .3, .3, -.05], [sg * .55, .75, -.12]], [[sg * .4, .1, .12], [sg * .7, .45, .1]]]) rod(Ar.sh, TR, a, b, .07, 0);
      for (const F of Ar.f) rod(F[2], TR, [0, -.06, .01], [0, -.2, .06], .032, 0); rod(Ar.th[2], TR, [0, -.05, .01], [0, -.17, .05], .03, 0);   // pençeler
      put(Ar.el, A, gArc(.17, .03, .75, 3), 0, -.85, 0, 1, 1, .92); for (let i = 0; i < 3; i++) rod(Ar.el, A2, [sg * .17, -.5 - i * .3, -.05], [sg * .34, -.38 - i * .3, -.12], .05, 0);
      tile(L.hip, A, [0, -.9, 0], .44, 4, 5, sg * -.2, sg * 1.3, .6, -.6, 1, 1.05);
      put(L.kn, A2, gArc(.21, .035, 1.5, 2.2), 0, -1.15, .01); for (let i = 0; i < 3; i++) rod(L.kn, TR, [0, -.6 - i * .45, .26], [0, -.5 - i * .45, .42], .05, 0);
    }
    tile(J.chest, A, [0, .95, 0], .62, 7, 5, -1.1, 1.1, .7, -.3, d.csx * .9, d.csz * 1.1); put(J.chest, GL, gSph(), 0, 1.05, d.zF(1.05) * 1.12 + .1, .2, .24, .12); put(J.chest, TR, tor(.5, .1), 0, 1.05, d.zF(1.05) * 1.12 + .08, .3, .34, .3);
    const bz = -d.zF(1.2) - .45; for (let i = 0; i < 5; i++) rod(J.chest, A2, [0, 1.55 - i * .25, bz + .1], [0, 1.6 - i * .25, bz - .32 + i * .03], .09, 0);
    for (let i = 0; i < 3; i++) rod(J.waist, A2, [0, .9 - i * .3, -.4], [0, .95 - i * .3, -.7], .07, 0);
    const tl = chain(x, J.hips, 9, [0, -.2, -d.pz * .52], [0, 0, -.62], (j, i) => { const r = .3 - i * .028, mm = new T.Mesh(cyl(.82, 1, 1, 10), i % 2 ? A2 : A); mm.scale.set(r, .7, r); mm.rotation.x = PI / 2; mm.position.z = -.31; j.add(mm);
      const sp = new T.Mesh(cyl(0, 1, 1, 6), TR); sp.scale.set(.05, .22, .07); sp.position.set(0, r + .06, -.3); j.add(sp); if (i === 8) { const tp = new T.Mesh(gXp(.5, .6, .05, .05), TR); tp.rotation.x = -PI / 2; tp.position.z = -.85; j.add(tp); } });
    AA.an.push((t) => { const sp = Math.min(1, (M.sp || 0) / (M.H * .3)); tl.forEach((j, i) => { j.rotation.x = (i ? -.07 : -.42) + sp * .03; j.rotation.y = Math.sin(t * (1.3 + sp * 2) - i * .55) * (.1 + sp * .06); }); });
  },
};
function armorAll(type) { for (const M of MK.list) if (M.type === type && !M.remote) armorApply(M, true); }
function armPick(M, id) { if (!M) return; if (M.kind !== 'hum' || M.vrm) { say(adT('🛡️ Zırh setleri insansı mekalar için (Meta, Şimşek, Kurt, Kale…)'), 2.2); return; } const set = id || ARMS[(ARMS.findIndex(a => a[0] === armSet(M)) + 1) % ARMS.length][0];
  desOf(M.type).o.arm = set; desSave(); armorAll(M.type); const a = ARMS.find(q => q[0] === set); say(a[1] + ' ' + adT('Zırh') + ': ' + adT(a[2]), 1.8); snd('roboarm', { at: M.pos, gain: .7 }); if (ED.on) edRender(); }
/* ---------- 🎥 KAMERA TÜRLERİ (8 / 🎥): normal · kuş bakışı · 360° · ayak · alttan · kokpit ---------- */
const CMODES = [['normal', '🎥', 'Normal kamera'], ['koltuk', '🪑', 'Koltuk (kokpit odasından ön cam)'], ['kus', '🦅', 'Kuş bakışı'], ['360', '🔄', '360° dönen kamera'], ['ayak', '🦶', 'Ayak kamerası'], ['alt', '⬆️', 'Alttan kamera'], ['kokpit', '👁️', 'Kokpit (içeriden)']];
Object.assign(MK, { cmode: 0, orb: 0, cineCrush: true, slowT: 0, ccOut: null, cpos: new V3(), cposOk: false });
const CV = [new V3(), new V3(), new V3(), new V3(), new V3()];
function camCycle(i) { const M = MK.pilot; if (!M || M.st !== 'pilot') return; MK.cmode = i != null ? i : (MK.cmode + 1) % CMODES.length; { const nm = CMODES[MK.cmode][0]; if (((M.kind !== 'hum' || M.t.sari) && (nm === 'kokpit' || nm === 'koltuk')) || (nm === 'koltuk' && (!roomCan(M) || M.shoulder))) MK.cmode = (MK.cmode + 1) % CMODES.length; } if (M.t.sari && /kokpit|koltuk/.test(CMODES[MK.cmode][0])) MK.cmode = 0;
  MK.fp = CMODES[MK.cmode][0] === 'kokpit'; MK.zoom = 1; MK.cposOk = false; const c = CMODES[MK.cmode]; say(c[1] + ' ' + adT(c[2]) + ' · 8 / 🎥: ' + adT('sonraki'), 1.8); hudSync(); }
function camMode(M, camera, dt) {
  const k = CMODES[MK.cmode][0]; if (k === 'normal' || k === 'kokpit' || k === 'koltuk') return false;
  const H = M.H, S = M.S, f = CV[0].set(Math.sin(M.h), 0, Math.cos(M.h)), r = CV[1].set(-Math.cos(M.h), 0, Math.sin(M.h)), W = CV[3], L = MK.look;
  const tg = M.kind === 'hum' ? (M.J.chest || M.J.root).getWorldPosition(CV[2]) : CV[2].copy(M.pos).setY(M.pos.y + H * .4);
  if (k === 'kus') { const y = G.yaw; W.set(M.pos.x + Math.sin(y) * H * .28, M.pos.y + H * (M.crawl ? 1.9 : 2.6), M.pos.z + Math.cos(y) * H * .28); L.copy(M.pos); }
  else if (k === '360') { MK.orb += dt * .32; W.set(tg.x + Math.sin(MK.orb) * H * 1.25, M.pos.y + H * .5, tg.z + Math.cos(MK.orb) * H * 1.25); L.copy(tg); }
  else if (k === 'ayak') { const so = M.kind === 'hum' && M.J.leg[1] ? M.J.leg[1].sole.getWorldPosition(CV[4]) : CV[4].copy(M.pos).addScaledVector(r, H * .2); W.copy(so).addScaledVector(r, S * 1.4).addScaledVector(f, -S * .9); W.y = Math.max(so.y, gnd(W.x, W.z)) + S * .45; L.copy(tg).addScaledVector(f, H * .25); }
  else if (k === 'alt') { W.copy(M.pos).addScaledVector(f, H * (M.crawl ? .02 : .06)); W.y = gnd(W.x, W.z) + Math.max(1.2, S * .35); L.copy(tg).addScaledVector(f, H * .18); }
  const c = camera.position; if (!MK.cposOk) { c.copy(W); MK.cposOk = true; } else c.lerp(W, 1 - Math.exp(-(k === '360' ? 20 : 9) * dt));
  const g = gnd(c.x, c.z) + .8; if (c.y < g) c.y = g; return true;
}
/* ---------- 🎬 SİNEMATİK EZME: kalkan ayak alttan, iniş kuş bakışı (ağır çekim), sonra 360° dönüş ---------- */
function crushCam(camera, dt) {
  let M = null; for (const m of MK.list) if (m.atk && m.atk.cine && (m.atk.ph === 'lift' || m.atk.ph === 'slam' || m.atk.ph === 'rec')) { M = m; break; }
  const O = MK.ccOut; if (!M && !(O && O.t > 0)) return false;
  const c = camera.position, L = MK.look;
  if (!M) { O.t -= dt; const H = O.H, a = O.a0 + (1.6 - O.t) * .9; c.set(O.p.x + Math.sin(a) * H * .9, O.p.y + H * .45, O.p.z + Math.cos(a) * H * .9); L.copy(O.p).y += H * .22; if (O.t <= 0) MK.ccOut = null; return true; }
  const a = M.atk, H = M.H, S = M.S, ep = a.t.mech ? a.t.mech.pos : a.t.p, gy = gnd(ep.x, ep.z), dx = ep.x - M.pos.x, dz = ep.z - M.pos.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  if (a.ph === 'lift') { c.set(ep.x + ux * H * .32 - uz * H * .16, gy + Math.max(1.5, S * .7), ep.z + uz * H * .32 + ux * H * .16); M.J.leg[a.s].sole.getWorldPosition(L); a.cam = 1; }   // 🦶 ayağın altından yukarı
  else if (a.ph === 'slam') { if (a.cam !== 2) { a.cam = 2; MK.slowT = .9; } c.set(ep.x + Math.sin(M.h) * H * .22 + .01, gy + H * 1.45, ep.z + Math.cos(M.h) * H * .22); L.set(ep.x, gy, ep.z); }   // 🦅 kuş bakışı + ağır çekim
  else { if (!MK.ccOut || MK.ccOut.M !== M) MK.ccOut = { M, t: 1.6, H, p: new V3(ep.x, gy, ep.z), a0: M.h + 1.2 }; const O2 = MK.ccOut, aa = O2.a0 + (1.6 - O2.t) * .9; O2.t -= dt * .3;   // 🔄 360° dönüş
    c.set(ep.x + Math.sin(aa) * H * .9, gy + H * .45, ep.z + Math.cos(aa) * H * .9); L.set(ep.x, gy + H * .22, ep.z); }
  return true;
}

/* ---------- 🐊 SÜRÜNME MODU (7 / 🐊): dirsekler üstünde alçakta, yavaş ve sessiz ilerler ---------- */
function powCrawl(M) { M = M || MK.pilot; if (!M) return; if (M.kind !== 'hum' || M.vrm) { say(adT('🐊 Sürünme insansı mekalar için'), 2); return; } if (M.fly) { say(adT('🐊 Önce yere in'), 1.5); return; }
  M.crawl = !M.crawl; if (M.crawl) { M.sit = M.dance = false; } say(M.crawl ? '🐊 ' + adT('Sürünme modu · WASD: sürün · 7 / 🐊: ayağa kalk') : '🧍 ' + adT('Ayağa kalktı'), 2.2); snd('robostep', { at: M.pos, gain: .7 }); shake(.15); hudSync(); }
function crawlPose(M, P, dt) {
  const k = M.crawlK = clamp((M.crawlK || 0) + (M.crawl ? dt * .8 : -dt * .9), 0, 1); if (k <= 0) return; const K = ss(k), mv = clamp(M.sp / (M.H * .06), 0, 1), ph = M.ph, s1 = Math.sin(ph), c1 = Math.cos(ph), HIP = M.J.HIP || 5.5, TX = 1.25;
  const Q = { tx: TX, hz: (HIP - .82) / Math.sin(TX), hy: -.15, hrx: 0, hry: .06 * s1 * mv, hrz: 0, sx: -.08, cx: -.12, cy: -.12 * s1 * mv, nx: -.75, ex: -.35,
    lsf: TX + .45 * s1 * mv, le: 1.55 - .6 * s1 * mv, lsa: .28, lst: 0, lwf: -.35, rsf: TX - .45 * s1 * mv, re: 1.55 + .6 * s1 * mv, rsa: .28, rst: 0, rwf: -.35,
    llf: .1 + Math.max(0, -s1) * .55 * mv, lla: .12 + Math.max(0, -s1) * .45 * mv, llk: .5 + Math.max(0, -s1) * .9 * mv, lln: -.4, rlf: .1 + Math.max(0, s1) * .55 * mv, rla: .12 + Math.max(0, s1) * .45 * mv, rlk: .5 + Math.max(0, s1) * .9 * mv, rln: -.4 };
  for (const q in Q) P[q] = lerp(P[q], Q[q], K); for (let f = 0; f < 5; f++) { P['lc' + f] = lerp(P['lc' + f], .35, K); P['rc' + f] = lerp(P['rc' + f], .35, K); }
  if (k > .3) M.rate = 7;
}

/* ---------- 🚪 İÇERİ GİR / OMZA ÇIK (9 / 🚪): göğüs kapağından kokpite, kokpitten omza ---------- */
function insideToggle(M) { M = M || MK.pilot; if (!M || M.t.sari || M.st !== 'pilot' || M.kind !== 'hum' || M.vrm || MK.inT) return; const toIn = !!M.shoulder;
  MK.inT = { M, t: 0, toIn, a: new V3(), b: new V3() }; snd('door', { gain: .8 }); snd('magic', { gain: .5 }); say(toIn ? '🚪 ' + adT('Göğüs kapağı açılıyor — kokpite giriyorsun…') : '🫴 ' + adT('Kokpitten çıkıp omzuna tırmanıyorsun…'), 2); }
function hatchPt(M, out) { const ch = M.J.chest; out.set(0, 1.05, .75); return ch.localToWorld(out); }
function insideTick(dt) {
  const I = MK.inT; if (!I) return; const M = I.M; if (M.st !== 'pilot' || MK.pilot !== M) { MK.inT = null; return; } I.t += dt; const D = 1.7, u = clamp(I.t / D, 0, 1), e = u * u * (3 - 2 * u), p = G.player.position;
  hatchPt(M, I.a); shoulderSeat(M, I.b); const A = I.toIn ? I.b : I.a, B = I.toIn ? I.a : I.b; p.lerpVectors(A, B, e); p.y += Math.sin(e * PI) * M.S * .35;
  G.charHolder.visible = I.toIn ? u < .92 : u > .08; try { G.facing = Math.atan2(B.x - A.x, B.z - A.z); } catch (er) {}
  if (!I.fx && u > .45) { I.fx = true; ring(I.a, M.S * .2, M.S * 1.2, M.t.neon, .5); snd('door', { gain: .6 }); }
  if (u >= 1) { MK.inT = null; M.shoulder = !I.toIn; if (I.toIn) { roomEnter(M); MK.cmode = 1; MK.fp = false; say('🪑 ' + adT('Kokpit koltuğundasın · X: koltuktan kalk (meka otomatiğe geçer) · 8 / 🎥: kamera · 9 / 🫴: omza çık'), 3); } else { MK.cmode = 0; MK.fp = false; say('🫴 ' + adT('Omzundasın · 9 / 🚪: içeri gir'), 2.2); } hudSync(); }
}
function insideCam(camera) { const I = MK.inT; if (!I) return false; const M = I.M, H = M.H, f = CV[0].set(Math.sin(M.h), 0, Math.cos(M.h)), r = CV[1].set(-Math.cos(M.h), 0, Math.sin(M.h)), p = G.player.position;
  camera.position.copy(I.a).addScaledVector(f, H * .32).addScaledVector(r, H * .2); camera.position.y += H * .06; MK.look.copy(p); MK.look.y += 1; return true; }
// 🛋️ kokpit içi: pano, ekranlar, kollar, çerçeve, hologram nişangâh (yalnız içeriden bakınca görünür)
function cockBuild(M) {
  if (M.cockG || M.kind !== 'hum' || M.vrm || !M.J.headG) return M.cockG; const g = new T.Group(), hg = M.J.headG, D = detBag(), N = M.m.ne, N2 = M.m.ne2, dk = M.m.jt || M.m.dk, A2 = M.m.ti2;
  const scr = new T.MeshBasicMaterial({ map: screenTex('#' + new T.Color(M.t.neon).getHexString()), toneMapped: false }), holo = new T.MeshBasicMaterial({ map: texOf('holoX', c => { c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = 'rgba(0,229,255,.9)'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 46, 0, TAU); x.moveTo(128, 50); x.lineTo(128, 100); x.moveTo(128, 156); x.lineTo(128, 206); x.moveTo(50, 128); x.lineTo(100, 128); x.moveTo(156, 128); x.lineTo(206, 128); x.stroke(); x.strokeRect(14, 14, 228, 228); x.fillStyle = 'rgba(0,229,255,.9)'; x.font = 'bold 18px system-ui'; x.fillText('SFT · ' + (M.t.tr || 'META').toUpperCase(), 22, 40); x.fillText('HP ▮▮▮▮▮▮▮▯', 22, 236); }), transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const ey = 0, ez = 0;
  D.put(g, A2, gArc(.17, .03, .05, 2.6), 0, ey - .12, ez - .02, 1, 1, 1, ...eu(-.35, 0, 0)); D.put(g, dk, gArc(.15, .02, .08, 2.4), 0, ey - .14, ez - .02, 1, 1, 1);
  for (const s of [-1, 1]) { D.put(g, A2, gXp(.07, .09, .01), s * .1, ey - .07, ez + .12, 1, 1, 1, ...eu(-.6, -s * .55, 0)); rod(D, g, dk, [s * .07, ey - .15, ez + .06], [s * .075, ey - .09, ez + .08], .008); D.put(g, N2, gSph(), s * .075, ey - .088, ez + .081, .016, .016, .016);
    rod(D, g, A2, [s * .2, ey - .1, ez + .22], [s * .15, ey + .16, ez + .26], .0035); }
  rod(D, g, A2, [-.15, ey + .16, ez + .26], [.15, ey + .16, ez + .26], .0035); D.put(g, N, gArc(.16, .004, .006, 2.4), 0, ey - .095, ez - .02, 1, 1, 1);
  for (let i = 0; i < 6; i++) D.put(g, i % 2 ? N : N2, gBox(), -.05 + i * .02, ey - .105, ez + .1, .008, .004, .008);
  D.done();
  for (const s of [-1, 0, 1]) { const m = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), scr); m.scale.set(.075, .045, 1); m.position.set(s * .1, ey - .075 + (s ? 0 : -.01), ez + .125); m.rotation.set(-.6, -s * .55, 0); g.add(m); }
  const h = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), holo); h.scale.set(.09, .09, 1); h.position.set(0, ey, ez + .2); g.add(h);
  g.traverse(o => { if (o.isMesh) { o.userData.mk = 1; o.castShadow = false; o.frustumCulled = false; } }); (M.J.head || hg).add(g); g.position.set(0, .48, .2); g.visible = false; M.cockG = g; return g;
}
function cockTick() { for (const M of MK.list) { const on = MK.fp && MK.pilot === M && M.st === 'pilot' && !M.shoulder && !VR.m && !M.t.sari; if (on && !M.cockG) cockBuild(M); if (M.cockG) { M.cockG.visible = on; if (on) M.cockG.scale.setScalar(8 / Math.max(.5, M.S)); } } }

/* ---------- 👥 DOSTLAR OMZA (0 / 👥): yakındaki arkadaşların ve kankan ışık asansörüyle omuz koltuklarına çıkar ---------- */
const PAX = { L: [] };
const PXV = [new V3(), new V3(), new V3(), new V3(), new V3()], SEATS = [[0, .18], [1, -.42], [0, -.24], [1, .42]];
function seatPos(M, i, out) { const S = M.S, q = SEATS[i % 4], sh = M.J.arm[q[0]].sh, f = PXV[0]; sh.getWorldPosition(out); out.y += S * .42; f.set(Math.sin(M.h), 0, Math.cos(M.h)); return out.addScaledVector(f, S * q[1]); }
function paxSeatMesh() { const g = new T.Group(), m1 = new T.MeshStandardMaterial({ color: 0x20262f, metalness: .6, roughness: .4 }), m2 = new T.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 2 }), sh = new T.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: .12, depthWrite: false, side: T.DoubleSide });
  const a = new T.Mesh(gBox(), m1); a.scale.set(.7, .12, .6); a.position.y = .55; g.add(a); const a2 = new T.Mesh(cyl(.5, .5, 1, 10), m1); a2.scale.set(.25, .5, .25); a2.position.y = .25; g.add(a2); const b = new T.Mesh(gBox(), m1); b.scale.set(.7, .7, .1); b.position.set(0, .95, -.3); g.add(b); const c = new T.Mesh(tor(.5, .04), m2); c.scale.set(.75, .5, .5); c.position.set(0, 1.0, .3); g.add(c);
  const d = new T.Mesh(gSph(), sh); d.scale.set(2.2, 2.6, 2.2); d.position.y = 1.0; d.visible = false; g.add(d); g.userData.bub = d; g.userData.mats = [m1, m2, sh]; return g; }
function paxToggle(M) { if (M && M.ghost) return; M = M || MK.pilot || MK.list.find(m => !m.enemy && !m.remote && m.kind === 'hum' && m.st !== 'dead'); if (!M) { say(adT('👥 Önce bir meka çağır'), 1.8); return; } if (M.kind !== 'hum' || M.vrm) { say(adT('👥 Omuz koltukları insansı mekalarda (Meta, Şimşek, Kurt…)'), 2.2); return; }
  const mine = PAX.L.filter(p => p.M === M); if (mine.length) { for (const p of mine) if (p.ph !== 'down') { p.ph = 'down'; p.t = 0; } say('👥 ' + adT('Dostların ışık asansörüyle yere iniyor'), 2); return; }
  const P = G.player.position, cand = []; try { for (const n of G.npcs || []) { if (!n || !n.holder || !n.holder.visible || n.dead || n.isKid || n.bossProxy || n.possessed || n.mekRide || n.state === 'held' || n.state === 'thrown' || n.state === 'down') continue; const q = n.holder.position, d = Math.hypot(q.x - P.x, q.z - P.z); if (d < 90) cand.push([(n.grp ? 0 : 1000) + d, n]); } } catch (e) {}
  cand.sort((a, b) => a[0] - b[0]); const used = new Set(PAX.L.map(p => p.M === M && p.i)); let i = 0; const take = [];
  try { if (G.BUDDY && G.BUDDY.on && G.BUDDY.root && !G.BUDDY.mekRide) take.push({ bud: G.BUDDY }); } catch (e) {}
  for (const [, n] of cand) { if (take.length >= 4) break; take.push({ n }); }
  if (!take.length) { say(adT('👥 Yakında dost yok — kankanı çağır ya da insanların yanına git'), 2.4); return; }
  for (const t of take) { while (used.has(i)) i++; const seat = paxSeatMesh(); G.scene.add(seat); const p = Object.assign(t, { M, i: i++, ph: 'walk', t: 0, seat, a: new V3(), b: new V3(), pos: new V3() }); if (p.n) { p.n.mekRide = p; p.pos.copy(p.n.holder.position); } else { p.bud.mekRide = p; p.pos.copy(p.bud.pos); } PAX.L.push(p); }
  say('👥 ' + take.length + adT(' dost geliyor — ışık asansörüyle omuz koltuklarına çıkacaklar (güvenlik barı + kalkan)'), 2.6); snd('whistle', { gain: .5 });
}
function paxTick(dt) {
  for (let k = PAX.L.length - 1; k >= 0; k--) { const p = PAX.L[k], M = p.M; p.t += dt;
    const gone = !MK.list.includes(M) || M.st === 'dead' || M.st === 'leave' || (p.n && (p.n.dead || !p.n.holder)) || (p.bud && !p.bud.on);
    if (gone) { paxRelease(p, true); PAX.L.splice(k, 1); continue; }
    const seat = seatPos(M, p.i, p.b), foot = p.a.copy(M.pos).addScaledVector(PXV[1].set(-Math.cos(M.h), 0, Math.sin(M.h)), M.H * (p.i % 2 ? .14 : -.14)).addScaledVector(PXV[2].set(Math.sin(M.h), 0, Math.cos(M.h)), M.H * .12); foot.y = gnd(foot.x, foot.z);
    p.seat.position.copy(seat); p.seat.position.y -= .1; p.seat.rotation.y = M.h; p.seat.visible = p.ph === 'seat' || p.ph === 'lift' || p.ph === 'down'; p.seat.userData.bub.visible = p.ph === 'seat' && (M.fly || !!M.atk || M.crawlK > .2 || M.runK > .5);
    if (p.ph === 'walk') { const dx = foot.x - p.pos.x, dz = foot.z - p.pos.z, d = Math.hypot(dx, dz); p.face = Math.atan2(dx, dz); if (d > 1) { const v = Math.min(d, (d > 30 ? 9 : 4.5) * dt); p.pos.x += dx / d * v; p.pos.z += dz / d * v; } p.pos.y = gnd(p.pos.x, p.pos.z); p.walk = d > 1; if (d < 1.5 || p.t > 25) { p.ph = 'lift'; p.t = 0; p.from = p.pos.clone(); snd('magic', { gain: .4 }); } }
    else if (p.ph === 'lift') { const u = ss(clamp(p.t / 2.4, 0, 1)); p.pos.lerpVectors(p.from, seat, u); p.pos.y += Math.sin(u * PI) * M.S * .3; p.face = M.h; p.walk = false; if (!p.beam) { p.beam = asansorMesh(); G.scene.add(p.beam); } p.beam.position.set(p.pos.x, (p.pos.y + p.from.y) / 2, p.pos.z); p.beam.scale.set(1.2, Math.max(1, p.pos.y - p.from.y + 2), 1.2); if (u >= 1) { p.ph = 'seat'; p.t = 0; G.scene.remove(p.beam); p.beam = null; } }
    else if (p.ph === 'seat') { p.pos.copy(seat); p.face = M.h; }
    else if (p.ph === 'down') { if (!p.from2) { p.from2 = p.pos.clone(); p.t = 0; } const u = ss(clamp(p.t / 2.2, 0, 1)), to = PXV[3]; to.copy(foot); p.pos.lerpVectors(p.from2, to, u); if (!p.beam) { p.beam = asansorMesh(); G.scene.add(p.beam); } p.beam.position.set(p.pos.x, (p.pos.y + to.y) / 2, p.pos.z); p.beam.scale.set(1.2, Math.max(1, p.pos.y - to.y + 2), 1.2);
      if (u >= 1) { paxRelease(p, false); PAX.L.splice(k, 1); continue; } }
  }
}
function asansorMesh() { const m = new T.Mesh(cyl(.5, .5, 1, 16), new T.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; return m; }
function paxRelease(p, snap) { if (p.beam) { G.scene.remove(p.beam); p.beam = null; } if (p.seat) { G.scene.remove(p.seat); for (const m of p.seat.userData.mats) m.dispose(); }
  const q = snap ? p.a : p.pos; if (p.n) { p.n.mekRide = null; try { p.n.holder.position.set(q.x, gnd(q.x, q.z), q.z); p.n.holder.rotation.y = p.face || 0; } catch (e) {} } if (p.bud) { p.bud.mekRide = null; try { p.bud.pos.set(q.x, gnd(q.x, q.z), q.z); p.bud.vy = 0; } catch (e) {} } }
// index.html çağırır: yolcu NPC'yi koltukta / yürürken / asansörde tutar
function rideNpc(n, dt) { const p = n.mekRide; if (!p || !PAX.L.includes(p)) return false; const h = n.holder; h.position.copy(p.pos); if (p.ph === 'seat') h.position.y -= .07; h.rotation.y = p.face || 0;
  try { if (n.anim) { n.anim.mixer.update(dt); G.playAnim && G.playAnim(n.anim, p.ph === 'seat' ? 'sit' : p.walk ? 'walk' : 'idle'); } else G.animateStick(n.rig, dt, { speed: p.walk ? 4 : 0, sit: p.ph === 'seat' }); } catch (e) {} return true; }
function rideBuddy(B, dt) { const p = B.mekRide; if (!p || !PAX.L.includes(p)) { B.mekRide = null; return false; } B.pos.copy(p.pos); if (p.ph === 'seat') B.pos.y -= .07; B.vy = 0; B.air = false; B.face = p.face || 0; B.vel && B.vel.set(0, 0, 0); return true; }

/* ---------- 🛋️ GERÇEK KOKPİT ODASI: gezilebilir iç mekân — pilot koltuğu (otur = sür, kalk = meka otomatiğe geçer), ek koltuklar, televizyon,
   sunucu bilgisayarları, içecek makinesi, kapı; Meta'da ek kontrol yeri: 🌗 mavi-pembe Gölge Meta'yı yönetirsin ---------- */
const ROOM = { on: false, M: null, g: null, o: new V3(), boxes: [], items: [], mats: [], rt: null, rtTv: null, tvCh: 0, ghost: null, near: null, led: [], t: 0, drink: 0, can: null, holo: null, frame: 0 };
const RW = 7, RD = 6, RH = 4.6, RY = 1400;
const RV = [new V3(), new V3(), new V3(), new V3()], RQ = new T.Quaternion(), RQ2 = new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), PI);
let rCamE = null, rCamT = null;
function roomCan(M) { return M && !M.t.sari && M.kind === 'hum' && !M.vrm && !M.ghost && M.J && M.J.headG; }
function roomIn() { if (!ROOM.on) return false; const p = G.player.position, o = ROOM.o; return Math.abs(p.y - o.y) < 40 && Math.abs(p.x - o.x) < RW + 3 && Math.abs(p.z - o.z) < RD + 3; }
function roomW(x, y, z, out = RV[0]) { return out.set(ROOM.o.x + x, ROOM.o.y + y, ROOM.o.z + z); }
function roomClear() {
  if (ROOM.g) { G.scene.remove(ROOM.g); ROOM.g.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); }); } for (const m of ROOM.mats) m.dispose(); ROOM.mats = []; for (const r of [...(ROOM.rts || []), ...(ROOM.rtTvs || [])]) r.dispose(); ROOM.rts = ROOM.rtTvs = null;
  if (ROOM.ghost) ghostEnd(true); ROOM.on = false; ROOM.M = null; ROOM.g = null; ROOM.boxes = []; ROOM.items = []; ROOM.led = []; ROOM.near = null; ROOM.can = null; ROOM.holo = null; roomUI(false);
  try { if (G.sitting && G.sitting.mekRoom) G.sitting = null; } catch (e) {}
}
function roomBuild(M) {
  roomClear(); const g = new T.Group(), o = ROOM.o.set(Math.round(M.pos.x), RY, Math.round(M.pos.z)); g.position.copy(o); G.scene.add(g); Object.assign(ROOM, { g, M, on: true, tvCh: 0 });
  const mk = (c, x = {}) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, metalness: .45, roughness: .55 }, x)); ROOM.mats.push(m); return m; }, nc = M.t.neon, nc2 = M.t.neon2;
  const wall = mk(0x46546a, { emissive: 0x16202e, emissiveIntensity: 1 }), pan = mk(0x5a6a84, { emissive: 0x141c28, emissiveIntensity: 1 }), dark = mk(0x1a212d, { roughness: .8, emissive: 0x080c12, emissiveIntensity: 1 }), met = mk(0x9aa6b6, { metalness: .85, roughness: .28 }), N = mk(nc, { emissive: nc, emissiveIntensity: 2.2 }), N2 = mk(nc2, { emissive: nc2, emissiveIntensity: 2.2 });
  const lamp = mk(0xffffff, { emissive: 0xe8f6ff, emissiveIntensity: 1.5 }), seatM = mk(0x4a5262, { roughness: .85, metalness: .05, emissive: 0x10141c, emissiveIntensity: 1 }), seatA = mk(nc2, { roughness: .7, metalness: .1 }), org = mk(0xff7a2a, { emissive: 0xff5a10, emissiveIntensity: 2 });
  const tex = (k, w, h, f) => { const t2 = texOf(k, c => { c.width = w; c.height = h; f(c.getContext('2d'), w, h); }); return t2; };
  const floorT = tex('rmFloor', 256, 256, (x, w) => { x.fillStyle = '#2a3446'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(0,229,255,.5)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, w); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } x.fillStyle = 'rgba(255,63,216,.25)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 64 + 30, j * 64 + 30, 4, 4); });
  const fl = floorT.clone(); fl.needsUpdate = true; fl.wrapS = fl.wrapT = T.RepeatWrapping; fl.repeat.set(7, 6); const floorM = mk(0xffffff, { map: fl, roughness: .7, metalness: .2, emissive: 0xffffff, emissiveMap: fl, emissiveIntensity: .35 });
  const D = detBag(), P = (mt, gg, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => D.put(g, mt, gg, x, y, z, sx, sy, sz, rx, ry, rz), Bx = (mt, x, y, z, w, h, d, ry = 0) => P(mt, gBox(), x, y, z, w, h, d, 0, ry, 0);
  const col = (x, z, hx, hz) => ROOM.boxes.push([x, z, hx + .35, hz + .35]), item = (k, x, z, r, label, extra = {}) => ROOM.items.push(Object.assign({ k, x, z, r, label }, extra));
  // kabuk: zemin, tavan, duvarlar, panel kaburgaları, neon şeritler, tavan lambaları
  const fm = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), floorM); fm.rotation.x = -PI / 2; fm.scale.set(RW * 2, RD * 2, 1); g.add(fm);
  Bx(wall, 0, RH + .1, 0, RW * 2 + .4, .2, RD * 2 + .4); Bx(wall, -RW - .1, RH / 2, 0, .2, RH, RD * 2 + .4); Bx(wall, RW + .1, RH / 2, 0, .2, RH, RD * 2 + .4); Bx(wall, 0, RH / 2, -RD - .1, RW * 2 + .4, RH, .2);
  Bx(wall, 0, .5, RD + .1, RW * 2 + .4, 1.0, .2); Bx(wall, 0, RH - .25, RD + .1, RW * 2 + .4, .5, .2); Bx(wall, -RW + .25, RH / 2, RD + .1, .5, RH, .2); Bx(wall, RW - .25, RH / 2, RD + .1, .5, RH, .2);
  for (let i = -3; i <= 3; i++) { Bx(pan, i * 2, RH / 2, -RD + .05, .25, RH, .1); for (const s of [-1, 1]) Bx(pan, s * (RW - .05), RH / 2, i * 1.7, .1, RH, .25); }
  for (const y of [1.05, 3.7]) { const m2 = y < 2 ? N : N2; Bx(m2, 0, y, -RD + .02, RW * 2 - .2, .04, .04); for (const s of [-1, 1]) Bx(m2, s * (RW - .02), y, 0, .04, .04, RD * 2 - .2); }
  for (let i = -1; i <= 1; i++) for (const z of [-3, 1]) { Bx(lamp, i * 4, RH - .02, z, 2.2, .04, .9); Bx(met, i * 4, RH - .04, z, 2.4, .04, 1.1); }
  // ön cam: meka gözünden canlı görüntü
  ROOM.rts = [new T.WebGLRenderTarget(832, 256), new T.WebGLRenderTarget(832, 256)]; ROOM.rt = ROOM.rts[0]; const win = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: ROOM.rts[1].texture, toneMapped: false })); ROOM.mats.push(win.material);   // ön cam: iki hedef sırayla (çizilen doku hiç aynı anda bağlı kalmaz)
  win.scale.set(RW * 2 - 1, 3.1, 1); win.position.set(0, 2.55, RD - .02); win.rotation.y = PI; g.add(win); ROOM.win = win;
  Bx(N, 0, 1.0, RD - .05, RW * 2 - 1, .05, .06); Bx(N, 0, 4.1, RD - .05, RW * 2 - 1, .05, .06); for (const s of [-1, 1]) Bx(N2, s * (RW - .5), 2.55, RD - .05, .05, 3.1, .06); for (let i = -2; i <= 2; i++) if (i) Bx(met, i * 2.6, 2.55, RD - .08, .08, 3.1, .08);
  const sign = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: tex('rmSign' + (M.t.tr || ''), 512, 64, (x, w, h) => { x.fillStyle = '#05080e'; x.fillRect(0, 0, w, h); x.fillStyle = '#' + new T.Color(nc).getHexString(); x.font = '900 40px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText((M.t.ic || '') + ' ' + (M.t.tr || 'META').toUpperCase() + ' · KOKPİT', w / 2, 46); }), toneMapped: false })); ROOM.mats.push(sign.material); sign.scale.set(4.4, .55, 1); sign.position.set(0, 4.36, RD - .1); sign.rotation.y = PI; g.add(sign);
  // pilot koltuğu + kumanda masası + kollar + ekranlar
  const sz = 2.3; P(met, cyl(.5, .5, 1, 18), 0, .06, sz, 2.6, .12, 2.6); P(N, tor(.5, .02), 0, .13, sz, 2.6, 2.6, 2.6, PI / 2);
  P(seatM, cyl(.5, .5, 1, 14), 0, .25, sz, .5, .5, .5); Bx(seatM, 0, .55, sz, .8, .18, .75); Bx(seatM, 0, 1.15, sz - .38, .8, 1.1, .16); Bx(seatA, 0, 1.15, sz - .3, .5, .9, .04); Bx(seatM, 0, 1.85, sz - .38, .45, .3, .18);
  for (const s of [-1, 1]) { Bx(seatM, s * .48, .78, sz + .05, .14, .1, .7); rod(D, g, met, [s * .48, .82, sz + .3], [s * .48, 1.05, sz + .34], .03); P(N2, gSph(), s * .48, 1.08, sz + .35, .08, .08, .08); }
  P(pan, gArc(1.05, .45, .1, 1.9, 16), 0, .95, sz, 1, 1, 1); P(dark, gArc(1.0, .5, .7, 1.7, 14), 0, .55, sz, 1, 1, 1); P(N, gArc(1.51, .02, .03, 1.85, 16), 0, 1.0, sz, 1, 1, 1);
  const scrM = new T.MeshBasicMaterial({ map: screenTex('#' + new T.Color(nc).getHexString()), toneMapped: false }), scrM2 = new T.MeshBasicMaterial({ map: screenTex('#' + new T.Color(nc2).getHexString()), toneMapped: false }); ROOM.mats.push(scrM, scrM2);
  for (const a of [-.55, 0, .55]) { const sc = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), a ? scrM2 : scrM); sc.scale.set(.55, .32, 1); sc.position.set(Math.sin(a) * 1.25, 1.22, sz + Math.cos(a) * 1.25); sc.rotation.set(-.45, a + PI, 0, 'YXZ'); sc.rotation.y = a + PI; g.add(sc); }
  col(0, sz + .2, 1.45, 1.1); item('pilot', 0, sz - .6, 2.1, '🪑 ' + adT('Pilot koltuğu — otur ve sür'));
  // ek koltuklar + televizyon (sol)
  for (const z of [-2.6, -1.3, 0]) { const x = -3.9; Bx(seatM, x, .25, z, .7, .5, .7); Bx(seatA, x, .55, z, .7, .14, .7); Bx(seatM, x + .3, 1.0, z, .14, .9, .7); P(N2, gBox(), x - .36, .4, z, .02, .1, .5); col(x, z, .4, .4); item('seat', x - .05, z, 1.0, '🛋️ ' + adT('Koltuğa otur / kalk'), { sx: x, sz2: z, face: -PI / 2 }); }
  ROOM.rtTvs = [new T.WebGLRenderTarget(384, 216), new T.WebGLRenderTarget(384, 216)]; ROOM.rtTv = ROOM.rtTvs[0]; ROOM.tvMat = new T.MeshBasicMaterial({ map: ROOM.rtTvs[1].texture, toneMapped: false }); ROOM.mats.push(ROOM.tvMat);
  Bx(dark, -RW + .12, 2.3, -1.3, .12, 2.0, 3.5); const tv = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), ROOM.tvMat); tv.scale.set(3.3, 1.85, 1); tv.position.set(-RW + .2, 2.3, -1.3); tv.rotation.y = PI / 2; g.add(tv); ROOM.tv = tv; Bx(N, -RW + .19, 1.27, -1.3, .02, .04, 3.3);
  Bx(pan, -RW + .5, .35, -1.3, .8, .7, 2.6); item('tv', -5.6, -1.3, 1.6, '📺 ' + adT('Televizyon — kanal değiştir')); col(-RW + .5, -1.3, .4, 1.3);
  // sunucu bilgisayarları (sağ)
  const ledM = [0, 1, 2].map(i => mk([nc, nc2, 0x7dff6a][i], { emissive: [nc, nc2, 0x7dff6a][i], emissiveIntensity: 2 })); ROOM.led = ledM;
  for (let r = 0; r < 4; r++) { const z = -4.3 + r * 1.3; Bx(dark, RW - .65, 1.25, z, 1.0, 2.5, 1.15); Bx(met, RW - 1.16, 1.25, z, .03, 2.45, 1.1); for (let i = 0; i < 9; i++) { Bx(pan, RW - 1.18, .35 + i * .25, z, .02, .16, .95); for (let j = 0; j < 5; j++) Bx(ledM[(i * 5 + j + r) % 3], RW - 1.2, .35 + i * .25, z - .38 + j * .1, .02, .035, .035); } P(N, gBox(), RW - 1.19, 2.42, z, .02, .03, 1.0); }
  col(RW - .65, -2.35, .5, 2.65); item('srv', RW - 1.8, -2.35, 1.8, '🖥️ ' + adT('Sunucu bilgisayarları — incele'));
  // içecek makinesi (sağ ön)
  const dz = 2.6, vend = new T.MeshBasicMaterial({ map: tex('rmVend', 256, 512, (x, w, h) => { x.fillStyle = '#0a1220'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff3fd8'; x.font = '900 30px system-ui'; x.textAlign = 'center'; x.fillText('SFT İÇECEK', w / 2, 40); const cs = ['#e53935', '#43a047', '#fdd835', '#00e5ff', '#ff7a2a', '#ab47bc']; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { x.fillStyle = cs[(i * 3 + j) % 6]; x.fillRect(30 + j * 70, 70 + i * 95, 46, 70); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(34 + j * 70, 74 + i * 95, 8, 62); } x.fillStyle = '#00e5ff'; x.fillRect(20, 470, w - 40, 6); }), toneMapped: false }); ROOM.mats.push(vend);
  Bx(wall, RW - .7, 1.15, dz, 1.1, 2.3, 1.3); const vf = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), vend); vf.scale.set(1.0, 2.0, 1); vf.position.set(RW - 1.26, 1.25, dz); vf.rotation.y = -PI / 2; g.add(vf); Bx(dark, RW - 1.27, .3, dz, .04, .3, .6); Bx(org, RW - 1.27, 1.4, dz + .55, .03, .2, .06);
  col(RW - .7, dz, .55, .65); item('drink', RW - 1.9, dz, 1.6, '🥤 ' + adT('İçecek makinesi — içecek al'));
  const can = new T.Mesh(cyl(.5, .5, 1, 14), mk(0xe53935, { metalness: .7, roughness: .3 })); can.scale.set(.12, .22, .12); can.visible = false; g.add(can); ROOM.can = can;
  // kapı (arka sol)
  Bx(met, -4.6, 1.3, -RD + .06, 1.7, 2.6, .06); Bx(dark, -4.6, 1.25, -RD + .1, 1.4, 2.4, .05); for (const s of [-1, 1]) Bx(N, -4.6 + s * .72, 1.25, -RD + .12, .04, 2.4, .04); Bx(N, -4.6, 2.46, -RD + .12, 1.48, .04, .04);
  const ex = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: tex('rmExit', 256, 64, (x, w, h) => { x.fillStyle = '#062010'; x.fillRect(0, 0, w, h); x.fillStyle = '#4dff88'; x.font = '900 36px system-ui'; x.textAlign = 'center'; x.fillText('🚪 ÇIKIŞ', w / 2, 46); }), toneMapped: false })); ROOM.mats.push(ex.material); ex.scale.set(1.1, .28, 1); ex.position.set(-4.6, 2.85, -RD + .12); g.add(ex);
  item('door', -4.6, -RD + 1.0, 1.4, '🚪 ' + adT('Mekadan in'));
  // 🌗 Gölge Meta kontrol yeri (yalnız Meta)
  if (M.type === 'meta') { const hz = -3.4; P(met, cyl(.5, .6, 1, 20), 0, .45, hz, 1.0, .9, 1.0); P(pan, cyl(.5, .5, 1, 28), 0, .94, hz, 2.3, .08, 2.3); P(N, tor(.5, .03), 0, .99, hz, 2.3, 2.3, 2.3, PI / 2); P(N2, tor(.5, .03), 0, .99, hz, 1.6, 1.6, 1.6, PI / 2);
    const gm = ghostMat(); const hg2 = new T.Group(); hg2.position.set(0, 1.0, hz); g.add(hg2); ROOM.holo = hg2; const hm = (gg, x, y, z, sx, sy, sz) => { const m = new T.Mesh(gg, gm); m.position.set(x, y, z); m.scale.set(sx, sy, sz); hg2.add(m); return m; };
    hm(cap(.5, 2), 0, .9, 0, .22, .3, .16); hm(gSph(), 0, 1.5, 0, .22, .26, .22); for (const s of [-1, 1]) { hm(cap(.5, 2), s * .2, .85, 0, .08, .3, .08).rotation.z = s * .2; hm(cap(.5, 2), s * .09, .3, 0, .09, .32, .09); hm(dome(), s * .17, 1.18, 0, .16, .12, .16); } hm(tor(.5, .02), 0, .02, 0, 1.6, 1.6, 1.6).rotation.x = PI / 2;
    const cz = -1.9; Bx(seatM, 0, .3, cz, .75, .6, .75); Bx(seatA, 0, .65, cz, .75, .14, .75); Bx(seatM, 0, 1.15, cz + .36, .75, 1.0, .14); Bx(N2, 0, 1.15, cz + .44, .5, .8, .02); col(0, hz, 1.15, 1.15); col(0, cz, .4, .4);
    item('shadow', 0, cz + .9, 1.6, '🌗 ' + adT('Gölge Meta kontrolü — otur ve mavi-pembe gölgeyi yönet'));
    const gs = new T.Mesh(geo('pl1', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: tex('rmShd', 512, 64, (x, w, h) => { x.fillStyle = '#0a0612'; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#00e5ff'); gr.addColorStop(1, '#ff3fd8'); x.fillStyle = gr; x.font = '900 36px system-ui'; x.textAlign = 'center'; x.fillText('🌗 GÖLGE META KONTROLÜ', w / 2, 46); }), toneMapped: false })); ROOM.mats.push(gs.material); gs.scale.set(3.4, .42, 1); gs.position.set(0, 3.1, -RD + .12); g.add(gs); }
  D.done(); g.traverse(q => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; q.userData.mk = 1; } });
  roomUI(true); return g;
}
// 🧭 oda içi çarpışma: duvarlar + eşyalar (oturan oyuncu itilmez)
function roomCollide() {
  const p = G.player.position, o = ROOM.o; let x = p.x - o.x, z = p.z - o.z; const sit = G.sitting && G.sitting.mekRoom;
  x = clamp(x, -RW + .45, RW - .45); z = clamp(z, -RD + .45, RD - .5);
  if (!sit) for (const [bx, bz, hx, hz] of ROOM.boxes) { const dx = x - bx, dz = z - bz; if (Math.abs(dx) < hx && Math.abs(dz) < hz) { const px = hx - Math.abs(dx), pz = hz - Math.abs(dz); if (px < pz) x = bx + Math.sign(dx || 1) * hx; else z = bz + Math.sign(dz || 1) * hz; } }
  p.x = o.x + x; p.z = o.z + z; if (p.y < o.y - 2) { p.y = o.y + .1; try { G.vy = 0; } catch (e) {} }
}
function roomNear() { const p = G.player.position, o = ROOM.o; let best = null, bd = 1e9; for (const it of ROOM.items) { const d = Math.hypot(p.x - o.x - it.x, p.z - o.z - it.z); if (d < it.r && d < bd) { bd = d; best = it; } } return best; }
function roomUse(it) {
  it = it || ROOM.near; if (!it || !ROOM.on) return false; const M = ROOM.M, sit = G.sitting && G.sitting.mekRoom;
  if (sit && it.k !== 'seat') { G.sitting = null; }
  if (it.k === 'pilot') { if (!M || M.st === 'dead') return true; G.sitting = null; M.act = null; M.atk = null; M.cmd = null; enterPilot(M); say('🪑 ' + adT('Pilot koltuğundasın — sür! · X: koltuktan kalk (meka otomatiğe geçer) · 8: kamera'), 3); return true; }
  if (it.k === 'shadow') { G.sitting = null; ghostStart(); return true; }
  if (it.k === 'seat') { if (sit) { G.sitting = null; say(adT('🧍 Kalktın'), 1); } else { const o = ROOM.o; try { G.sitting = { x: o.x + it.sx, z: o.z + it.sz2, face: it.face, mekRoom: true }; G.player.position.set(o.x + it.sx, o.y, o.z + it.sz2); } catch (e) {} say('🛋️ ' + adT('Oturdun · E: kalk · meka otomatikte'), 1.8); } return true; }
  if (it.k === 'tv') { ROOM.tvCh = (ROOM.tvCh + 1) % TVCH.length; say('📺 ' + adT(TVCH[ROOM.tvCh]), 1.6); snd('roboarm', { gain: .25 }); return true; }
  if (it.k === 'srv') { const L = ['🖥️ Meta çekirdek sıcaklığı %41 · fanlar normal', '🖥️ Sinir ağı çevrimiçi · 8.192 çekirdek · gecikme 2 ms', '🖥️ Zırh telemetrisi: tüm plakalar sağlam', '🖥️ Yedekleme tamam · SFT bulutuna yüklendi', '🖥️ Hedef tanıma: insanlar korumalı · yalnız düşman mekalar']; say(adT(pk(L)), 2.4); snd('roboarm', { gain: .3 }); for (const m of ROOM.led) m.emissiveIntensity = 4; return true; }
  if (it.k === 'drink') { const Dk = [['🥤', 'Kola', 0xe53935], ['🧃', 'Meyve suyu', 0x43a047], ['🍋', 'Limonata', 0xfdd835], ['🧊', 'Buzlu çay', 0xff7a2a], ['⚡', 'Enerji içeceği', 0x00e5ff], ['🫧', 'Maden suyu', 0xab47bc]], d = Dk[ROOM.drink++ % Dk.length];
    if (ROOM.can) { ROOM.can.material.color.setHex(d[2]); ROOM.can.visible = true; ROOM.canT = 0; } say(d[0] + ' ' + adT(d[1]) + adT(' aldın — buz gibi! ⚡ enerjin tazelendi'), 2); snd('magic', { gain: .35 }); try { if (G.hp != null && G.hp < 100) G.hp = Math.min(100, G.hp + 15); } catch (e) {} return true; }
  if (it.k === 'door') { roomExit(); return true; }
  return false;
}
const TVCH = ['Canlı: mekan dışarıdan (360°)', 'Canlı: kuş bakışı', 'SFT Haber', 'Gölge Meta kamerası'];
// koltuktan kalk: meka otomatiğe (bot) geçer, sen odada gezersin
function roomStand(M) {
  if (M && M.ghost) { ghostEnd(false); return; }
  if (!roomCan(M)) { exitMech(M); return; } if (!ROOM.on || ROOM.M !== M) roomBuild(M);
  forceOut(M); M.st = 'bot'; M.bot = true; M.callT = 0; MK.beamHeld = MK.lmb = false; M.beam = false; M.shoulder = false; MK.cmode = 0; MK.fp = false; MK.inT = null;
  const p = G.player.position; p.set(ROOM.o.x + 1.4, ROOM.o.y + .05, ROOM.o.z + 1.2); try { G.vel.set(0, 0, 0); G.vy = 0; G.onGround = true; G.facing = PI; G.yaw = 0; G.pitch = .15; } catch (e) {} G.charHolder.visible = true;
  say('🧍 ' + adT('Koltuktan kalktın — meka otomatikte · E: eşyalar · koltuğa otur: tekrar sür · X ya da 🚪: mekadan in'), 3.2); snd('robostep', { gain: .4 }); hudSync();
}
function roomEnter(M) { if (!roomCan(M)) return; if (!ROOM.on || ROOM.M !== M) roomBuild(M); }
function roomExit() {
  const M = ROOM.M; let x = 0, z = 0; if (M) { const a = M.h + PI / 2, r = M.H * .35 + 4; x = M.pos.x + Math.sin(a) * r; z = M.pos.z + Math.cos(a) * r; } else { x = ROOM.o.x; z = ROOM.o.z; }
  roomClear(); const p = G.player.position; p.set(x, gnd(x, z) + .3, z); try { G.vel.set(0, 0, 0); G.vy = 0; G.sitting = null; } catch (e) {} G.RACE_LOCK = !!(MK.cine || MK.boarding); say('🚪 ' + adT('Mekadan indin · meka seni takip ediyor'), 1.8); snd('door', { gain: .7 });
}
// 🎥 kamera: odada üçüncü şahıs (duvar içinde kalır) · koltukta ön cama bakan iç görünüm
function roomCam(camera) {
  const p = G.player.position, o = ROOM.o, y = G.yaw, pt = clamp(G.pitch, -.6, 1.1), d = Math.min(G.dist || 4.5, 4.2), tg = RV[1].set(p.x, p.y + 1.45, p.z);
  const c = camera.position.set(tg.x + Math.sin(y) * Math.cos(pt) * d, tg.y + Math.sin(pt) * d, tg.z + Math.cos(y) * Math.cos(pt) * d);
  c.x = clamp(c.x, o.x - RW + .3, o.x + RW - .3); c.z = clamp(c.z, o.z - RD + .3, o.z + RD - .3); c.y = clamp(c.y, o.y + .4, o.y + RH - .3); MK.look.copy(tg); return true;
}
function seatCam(camera, M) { if (!ROOM.on || ROOM.M !== M) roomBuild(M); const t = G.elapsed; ROOM.seatT = t; roomW(Math.sin(t * .7) * .03, 1.58 + Math.sin(t * 1.3) * .01, 2.2, camera.position); roomW(0, 2.4 - G.pitch * .4, RD, MK.look); return true; }
// 📡 canlı görüntüler: ön cam = meka gözü, TV = kanal
function roomRender() {
  if (!ROOM.on || !ROOM.M) return; const M = ROOM.M, piloting = MK.pilot === M && M.st === 'pilot', seatView = piloting && CMODES[MK.cmode][0] === 'koltuk' && !MK.fuse && G.elapsed - (ROOM.seatT || -9) < .25;
  const show = seatView || roomIn(); if (ROOM.g) ROOM.g.visible = show; if (!show) return; const R = G.renderer; ROOM.frame++;
  if (!rCamE) { rCamE = new T.PerspectiveCamera(52, 832 / 256, .5, 1200); rCamT = new T.PerspectiveCamera(50, 384 / 216, .5, 1800); }
  const hg = M.J.headG, vis = hg.visible, cv = G.charHolder.visible; const prev = R.getRenderTarget();
  try {
    M.J.eye.getWorldPosition(rCamE.position); const fr = Math.max(150, Math.min(1500, ROOM.o.y - rCamE.position.y - 80)); if (Math.abs(rCamE.far - fr) > 20) { rCamE.far = fr; rCamE.updateProjectionMatrix(); } hg.getWorldQuaternion(RQ); rCamE.quaternion.copy(RQ).multiply(RQ2); if (piloting) { rCamE.rotation.set(-G.pitch * .9, G.yaw, 0, 'YXZ'); }
    hg.visible = false; if (ROOM.frame % 2 === 0) { ROOM.wi = (ROOM.wi || 0) ^ 1; ROOM.rt = ROOM.rts[ROOM.wi]; R.setRenderTarget(ROOM.rt); R.render(G.scene, rCamE); if (ROOM.win) ROOM.win.material.map = ROOM.rt.texture; }   // ön cam her 2 karede bir (telefon dostu)
    if (roomIn() && ROOM.frame % 3 === 0) { const ch = ROOM.tvCh, gh = ROOM.ghost;
      if (ch === 2) { if (ROOM.tvMat.map !== newsTex()) { ROOM.tvMat.map = newsTex(); ROOM.tvMat.needsUpdate = true; } }
      else { ROOM.tvI = (ROOM.tvI || 0) ^ 1; const pv = ROOM.rtTvs[ROOM.tvI ^ 1]; ROOM.rtTv = ROOM.rtTvs[ROOM.tvI]; if (ROOM.tvMat.map !== pv.texture && ROOM.tvMat.map !== ROOM.rtTv.texture) ROOM.tvMat.needsUpdate = true; const F = ch === 3 && gh ? gh : M, ft = F.J.chest.getWorldPosition(RV[3]), a = G.elapsed * .3;
        if (ch === 1) { rCamT.position.set(F.pos.x + .1, F.pos.y + F.H * 2.2, F.pos.z + F.H * .3); } else rCamT.position.set(ft.x + Math.sin(a) * F.H * 1.3, F.pos.y + F.H * .55, ft.z + Math.cos(a) * F.H * 1.3); rCamT.lookAt(ft); hg.visible = vis; R.setRenderTarget(ROOM.rtTv); R.render(G.scene, rCamT); ROOM.tvMat.map = ROOM.rtTv.texture; } }
  } catch (e) { console.warn('kokpit görüntü', e); }
  R.setRenderTarget(prev); hg.visible = vis; G.charHolder.visible = cv;
}
function newsTex() { const tx = texOf('rmNews', c => { c.width = 384; c.height = 216; }), c = tx.image, x = c.getContext('2d'), t = G.elapsed; if (tx.userData.t && t - tx.userData.t < .25) return tx; tx.userData.t = t;
  x.fillStyle = '#0b1a3a'; x.fillRect(0, 0, 384, 216); x.fillStyle = '#e53935'; x.fillRect(0, 0, 384, 40); x.fillStyle = '#fff'; x.font = '900 26px system-ui'; x.fillText('SFT HABER · CANLI', 14, 29);
  x.font = '700 20px system-ui'; x.fillStyle = '#cfe8ff'; const L = ['Dev Meta şehirde görüldü!', 'Gölge Meta: mavi-pembe hologram', 'Kokpitte içecek makinesi kuruldu', 'Düşman mekalar geri çekiliyor', 'Hava: güneşli, mekalı']; L.forEach((s, i) => x.fillText('• ' + s, 16, 72 + i * 28));
  x.fillStyle = '#ffd54f'; x.fillRect(0, 190, 384, 26); x.fillStyle = '#111'; x.font = '700 16px system-ui'; const tk = 'SON DAKİKA: Meta mekanın kokpitinde gezilebiliyor · insanlar güvende · ', w = x.measureText(tk).width; const off = (t * 60) % w; x.fillText(tk + tk, -off, 208); tx.needsUpdate = true; return tx; }
// 🖱️ arayüz: etkileşim düğmesi (dokununca çalışır)
function roomUI(on) { let el = $('roomUI'); if (!el) { el = document.createElement('div'); el.id = 'roomUI'; el.innerHTML = '<div id="roomHd">🛋️ KOKPİT · ' + adT('E: etkileşim · X: mekadan in') + '</div><button id="roomBtn"></button><button id="roomOut">🚪 ' + adT('İn') + '</button>';
    const st = document.createElement('style'); st.textContent = '#roomUI{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:6;display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:none}#roomUI.on{display:flex}#roomHd{font:700 12px system-ui;color:#bff6ff;background:rgba(6,12,24,.7);padding:4px 10px;border-radius:9px;border:1px solid rgba(0,229,255,.35)}#roomUI button{pointer-events:auto;font:700 14px system-ui;color:#fff;background:linear-gradient(90deg,rgba(0,170,210,.85),rgba(210,40,170,.85));border:0;border-radius:12px;padding:9px 16px;box-shadow:0 2px 12px rgba(0,0,0,.4);cursor:pointer}#roomBtn:empty{display:none}#roomOut{position:fixed;right:12px;bottom:200px;padding:7px 12px!important;font-size:12px!important}';
    document.head.appendChild(st); document.body.appendChild(el); $('roomBtn').addEventListener('click', e => { e.stopPropagation(); roomUse(); }); $('roomOut').addEventListener('click', e => { e.stopPropagation(); roomExit(); });
    for (const b of el.querySelectorAll('button')) b.addEventListener('pointerdown', e => e.stopPropagation()); }
  el.classList.toggle('on', !!on); }
function roomTick(dt) {
  if (!ROOM.on) return; const M = ROOM.M;
  if (!M || !MK.list.includes(M) || M.st === 'dead') { const wasIn = roomIn() && !MK.pilot; roomClear(); if (wasIn) { const p = G.player.position, x = M ? M.pos.x : p.x, z = M ? M.pos.z : p.z; p.set(x + 6, gnd(x + 6, z) + .3, z); G.RACE_LOCK = !!(MK.cine || MK.boarding); say(adT('⚠️ Meka devre dışı — dışarı çıkarıldın'), 2); } return; }
  ROOM.t += dt; const inside = roomIn() && !MK.pilot;
  for (let i = 0; i < ROOM.led.length; i++) { const m = ROOM.led[i]; m.emissiveIntensity = Math.max(.4, (m.emissiveIntensity > 2.6 ? m.emissiveIntensity - dt * 3 : 0) + 1.2 + Math.sin(ROOM.t * (4 + i * 3.3) + i) * 1.1); }
  if (ROOM.holo) { ROOM.holo.rotation.y += dt * .8; ROOM.holo.position.y = 1.0 + Math.sin(ROOM.t * 1.6) * .05; }
  if (ROOM.can && ROOM.can.visible) { ROOM.canT += dt; ROOM.can.position.set(RW - 1.28, Math.max(.22, 1.6 - ROOM.canT * 3), 2.6); if (ROOM.canT > 3) ROOM.can.visible = false; }
  if (MK.ghostMat) MK.ghostMat.uniforms.t.value = G.elapsed;
  if (inside) { G.RACE_LOCK = false; G.charHolder.visible = true; roomCollide(); const n = roomNear(); ROOM.near = n; const b = $('roomBtn'); if (b) { const s = n ? (G.touchMode ? '' : 'E · ') + n.label : ''; if (b.textContent !== s) b.textContent = s; } roomUI(true); }
  else roomUI(false);
  roomRender();
}
// 🌗 GÖLGE META: mavi-pembe hologram kopya — kontrol yerinden yönetilir, hasar almaz, kalkınca söner
function ghostMat(y0 = 0, h = 40) { if (!MK.ghostMat) MK.ghostMat = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, a: { value: 1 }, y0: { value: y0 }, h: { value: h }, c1: { value: new T.Color(0x00e5ff) }, c2: { value: new T.Color(0xff3fd8) } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vY = wp.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }',
  fragmentShader: 'uniform float t; uniform float a; uniform float y0; uniform float h; uniform vec3 c1; uniform vec3 c2; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); float g = clamp((vY - y0) / max(h, 1.0), 0.0, 1.0); float w = 0.5 + 0.5 * sin(vY * 0.35 - t * 2.5); vec3 col = mix(c1, c2, smoothstep(0.15, 0.85, g * 0.75 + w * 0.4)); float sc = 0.82 + 0.18 * sin(vY * 6.0 + t * 9.0); gl_FragColor = vec4(col * (0.07 + f * 0.85) * sc * a, 1.0); }',
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }); return MK.ghostMat; }
function ghostify(M) { const gm = M.gMat || (M.gMat = ghostMat().clone()); gm.uniforms.y0.value = M.pos.y; gm.uniforms.h.value = M.H;
  M.J.root.traverse(o => { if (o.isMesh) { o.material = gm; o.castShadow = false; o.receiveShadow = false; } });
  if (M.hairM) M.hairM.material = M.gHair || (M.gHair = new T.MeshBasicMaterial({ color: 0xc070ff, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false }));
  if (M.deco) for (const p of M.deco.list) p.m.material = gm; }
function ghostStart() {
  const R = ROOM.M; if (!R || R.type !== 'meta' || ROOM.ghost) return; const f = new V3(Math.sin(R.h), 0, Math.cos(R.h)), r = new V3(-Math.cos(R.h), 0, Math.sin(R.h));
  const Gm = spawn('meta', R.H, { noCine: true }); if (!Gm) return; Gm.ghost = true; Gm.bot = false; Gm.offer = false; Gm.pos.copy(R.pos).addScaledVector(r, R.H * .55).addScaledVector(f, R.H * .1); Gm.pos.y = gnd(Gm.pos.x, Gm.pos.z); Gm.h = R.h; Gm.st = 'idle'; Gm.stT = 0; Gm.hp = Gm.hpMax = 99999;
  ghostify(Gm); ROOM.ghost = Gm; Gm.gFade = 0; enterPilot(Gm); MK.cmode = 0; MK.fp = false; ring(Gm.pos, Gm.S, Gm.H * .5, 0xff3fd8, .8); snd('magic', { gain: .9 });
  say('🌗 ' + adT('Gölge Meta seninle! Mavi-pembe hologramı sen yönetiyorsun · gerçek Meta otomatikte · X: kontrol yerinden kalk'), 3.4);
}
function ghostEnd(instant) { const Gm = ROOM.ghost; if (!Gm) return; ROOM.ghost = null; if (MK.pilot === Gm) forceOut(Gm); Gm.st = 'bot'; Gm.bot = false; Gm.gOut = instant ? 0 : 1;
  if (instant) removeMech(Gm); else { MK.ghostsOut = MK.ghostsOut || []; MK.ghostsOut.push(Gm); }
  if (!instant && ROOM.on) { const p = G.player.position; p.set(ROOM.o.x + 1.2, ROOM.o.y + .05, ROOM.o.z - 1.6); try { G.vel.set(0, 0, 0); G.vy = 0; G.yaw = PI; G.pitch = .15; } catch (e) {} G.charHolder.visible = true; say('🌗 ' + adT('Gölge Meta söndü · kokpitte gezebilirsin'), 1.8); hudSync(); } }
function golgeTick(dt) { const L = MK.ghostsOut; if (L) for (let i = L.length - 1; i >= 0; i--) { const Gm = L[i]; Gm.gOut -= dt * .8; if (Gm.gMat) Gm.gMat.uniforms.a.value = Math.max(0, Gm.gOut); if (Gm.gOut <= 0) { L.splice(i, 1); removeMech(Gm); } }
  const Gm = ROOM.ghost; if (Gm && Gm.gMat) { Gm.gMat.uniforms.t.value = G.elapsed; Gm.gMat.uniforms.y0.value = Gm.pos.y; Gm.gFade = Math.min(1, (Gm.gFade || 0) + dt * 1.5); Gm.gMat.uniforms.a.value = Gm.gFade; } }
function roomGround(x, z, y, g) { if (!ROOM.on || !(y > ROOM.o.y - 60)) return g; const o = ROOM.o; return Math.abs(x - o.x) < RW + .6 && Math.abs(z - o.z) < RD + .6 ? o.y : g; }

/* ---------- ✨ SÜPER META BİRLEŞMESİ: Meta + mavi-pembe Gölge Meta → kanatlı, ışıklı Süper Meta (45 sn) · 🌟 R: Süper Nova ---------- */
const FUSE_T = 45, FUSE_CD = 60, FV = [new V3(), new V3(), new V3(), new V3()];
const FSP = { L: [], i: 0 };   // ✨ ışık parçacıkları
function fspark(p, col, s, life = .8, v = null) { if (!FSP.L.length) for (let i = 0; i < 90; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexM(), color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.visible = false; sp.frustumCulled = false; G.scene.add(sp); FSP.L.push({ sp, t: 0, life: 1, v: new V3(), s: 1 }); }
  const q = FSP.L[FSP.i++ % FSP.L.length]; q.sp.position.copy(p); q.sp.material.color.setHex(col); q.sp.visible = true; q.t = 0; q.life = life; q.s = s; if (v) q.v.copy(v); else q.v.set(0, 0, 0); }
function fsparkTick(dt) { for (const q of FSP.L) { if (!q.sp.visible) continue; q.t += dt; const u = q.t / q.life; if (u >= 1) { q.sp.visible = false; continue; } q.sp.position.addScaledVector(q.v, dt); q.sp.scale.setScalar(q.s * (1 - u * .7)); q.sp.material.opacity = 1 - u; } }
function fuseUI() { let el = $('fuseFx'); if (el) return el; el = document.createElement('div'); el.id = 'fuseFx'; el.innerHTML = '<div id="fuseFl"></div><div id="fuseTi"></div><div id="fuseHud"><b>✨ SÜPER META</b><i><s id="fuseBar"></s></i><span id="fuseTx"></span></div>';
  const st = document.createElement('style'); st.textContent = '#fuseFl{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40;transition:opacity .5s}#fuseTi{position:fixed;left:0;right:0;top:38%;text-align:center;font:900 clamp(30px,8vw,72px) system-ui;letter-spacing:.06em;background:linear-gradient(90deg,#00e5ff,#fff,#ff3fd8);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(255,63,216,.7));opacity:0;transform:scale(.8);transition:opacity .5s,transform .8s;pointer-events:none;z-index:41}#fuseTi.on{opacity:1;transform:scale(1)}#fuseHud{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:7;display:none;align-items:center;gap:8px;font:800 13px system-ui;color:#fff;background:rgba(10,8,24,.72);border:1px solid rgba(255,63,216,.6);border-radius:12px;padding:5px 12px;box-shadow:0 0 18px rgba(0,229,255,.35)}#fuseHud.on{display:flex}#fuseHud b{background:linear-gradient(90deg,#00e5ff,#ff3fd8);-webkit-background-clip:text;background-clip:text;color:transparent}#fuseHud i{display:block;width:110px;height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden}#fuseBar{display:block;height:100%;background:linear-gradient(90deg,#00e5ff,#ff3fd8);text-decoration:none}';
  document.head.appendChild(st); document.body.appendChild(el); return el; }
function fuseFlash(k = 1) { const f = $('fuseFl'); if (!f) return; f.style.transition = 'none'; f.style.opacity = String(k); requestAnimationFrame(() => { f.style.transition = 'opacity .9s'; f.style.opacity = '0'; }); }
function fuseTitle(txt) { const t = $('fuseTi'); if (!t) return; t.textContent = txt || ''; t.classList.toggle('on', !!txt); }
function fuseGhostNear(R) { const r = FV[0].set(-Math.cos(R.h), 0, Math.sin(R.h)), Gm = spawn(R.type, R.H, { noCine: true }); if (!Gm) return null; Gm.ghost = true; Gm.bot = false; Gm.offer = false; Gm.pos.copy(R.pos).addScaledVector(r, R.H * .6); Gm.pos.y = gnd(Gm.pos.x, Gm.pos.z); Gm.h = R.h; Gm.st = 'idle'; Gm.hp = Gm.hpMax = 99999; ghostify(Gm); Gm.gFade = 0; return Gm; }
function fuseStart(M0) {
  M0 = M0 || MK.pilot; if (!M0 || MK.fuse) return; const R = M0.ghost ? ROOM.M : M0;
  if (!R || (R.type !== 'meta' && !R.t.sari) || R.ghost || R.kind !== 'hum') { say('✨ ' + adT('Süper Meta birleşmesi yalnız Meta mekayla yapılır'), 2); return; }
  if (R.fuseOn) { fuseEnd(R); return; } if ((R.fuseCd || 0) > 0) { say('✨ ' + adT('Birleşme enerjisi doluyor: ') + Math.ceil(R.fuseCd) + adT(' sn'), 1.8); return; }
  if (R.st === 'dead' || R.downT > 0 || R.st === 'board') return;
  let Gm = ROOM.ghost && ROOM.M === R ? ROOM.ghost : null; if (Gm) ROOM.ghost = null; else { Gm = fuseGhostNear(R); if (!Gm) return; ring(Gm.pos, Gm.S, Gm.H * .45, 0xff3fd8, .8); }
  if (MK.pilot !== R) { if (MK.pilot) MK.pilot.st = 'idle'; MK.pilot = R; R.st = 'pilot'; G.RACE_LOCK = true; G.charHolder.visible = !!R.shoulder; }
  Gm.st = 'idle'; Gm.bot = false; R.act = null; R.atk = null; R.beam = false; Gm.act = null;
  const c = new V3().addVectors(R.pos, Gm.pos).multiplyScalar(.5); c.y = gnd(c.x, c.z);
  MK.fuse = { R, Gm, t: 0, lock: true, c, a0: Math.atan2(R.pos.x - c.x, R.pos.z - c.z), r0: Math.max(R.H * .3, Math.hypot(R.pos.x - c.x, R.pos.z - c.z)), merged: false, skip: false, ph: 'face' };
  fuseUI(); document.body.classList.add('mechCine'); fuseTitle('✨ ' + adT('BİRLEŞME')); snd('magic', { gain: 1 }); snd('grow', { up: true, gain: .8 }); say(adT('✨ Meta ve Gölge Meta birleşiyor… (Space / dokun: geç)'), 2.4);
}
function fusePre(dt) {
  const F = MK.fuse; if (!F) return; const R = F.R, Gm = F.Gm, H = R.H; if (!MK.list.includes(R) || R.st === 'dead') { fuseAbort(); return; }
  F.t += dt; if (F.skip && F.t < 5.6) { if (!F.merged) F.t = 3.4; else F.t = 5.6; F.skip = false; }
  const t = F.t, c = F.c, up = c.y;
  if (t < 1.0) { F.ph = 'face'; for (const [A, B] of [[R, Gm], [Gm, R]]) { A.h += wrap(Math.atan2(B.pos.x - A.pos.x, B.pos.z - A.pos.z) - A.h) * Math.min(1, dt * 5); A.vel.set(0, 0, 0); } }
  else if (t < 3.4) { F.ph = 'rise'; const u = (t - 1) / 2.4, e = u * u * (3 - 2 * u), ang = F.a0 + e * e * TAU * 2.2, rad = F.r0 * (1 - e * .92), hy = up + H * .55 * Math.min(1, e * 1.6);
    for (const [A, k] of [[R, 0], [Gm, PI]]) { if (!A || !MK.list.includes(A)) continue; A.fly = true; A.vy = 0; A.vel.set(0, 0, 0); A.pos.set(c.x + Math.sin(ang + k) * rad, hy + Math.sin(t * 3 + k) * H * .02, c.z + Math.cos(ang + k) * rad); A.h = ang + k + PI / 2; A.fuseK = Math.min(1, u * 2);
      A.J.chest.getWorldPosition(FV[1]); if (Math.random() < .85) fspark(FV[1], k ? 0xff3fd8 : 0x00e5ff, A.S * 2.4, 1.1); }
    if (Math.random() < dt * 3) snd('magic', { gain: .3 }); }
  else if (t < 3.6) { F.ph = 'merge'; const hy = up + H * .55; for (const A of [R, Gm]) { if (!A || !MK.list.includes(A)) continue; A.fly = true; A.vy = 0; A.vel.set(0, 0, 0); A.pos.lerp(FV[2].set(c.x, hy, c.z), Math.min(1, dt * 12)); } }
  if (t >= 3.4 && !F.merged) { F.merged = true; const p = FV[3].set(c.x, up + H * .55, c.z); R.pos.copy(p); fuseFlash(1); shake(1); snd('boom', { gain: 1 }); snd('magic', { gain: 1 }); ring(R.pos, R.S, H * 1.6, 0x00e5ff, 1.1); ring(R.pos, R.S, H * 1.2, 0xff3fd8, .9);
    for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, el = rnd(-.6, .9); fspark(p.clone().add(FV[1].set(0, H * .3, 0)), i % 2 ? 0x00e5ff : 0xff3fd8, R.S * 3, 1.4, new V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(H * rnd(.4, 1.2))); }
    if (Gm && MK.list.includes(Gm)) removeMech(Gm); F.Gm = null; fuseApply(R, true); fuseTitle(''); }
  if (t >= 3.6 && t < 6) { F.ph = 'reveal'; R.fly = true; R.vy = 0; R.vel.set(0, 0, 0); R.pos.y = up + H * (.55 - Math.min(1, (t - 3.6) / 2.4) * .25); R.fuseK = 1 - Math.min(1, (t - 3.6) / 2.4) * .3; if (t > 4.2 && !F.ti) { F.ti = true; fuseTitle('SÜPER META'); snd('grow', { up: true, gain: 1 }); } }
  if (t >= 6) { MK.fuse = null; fuseTitle(''); document.body.classList.remove('mechCine'); R.fuseK = 0; if (MK.pilot === R && (MK.fp || CMODES[MK.cmode][0] === 'koltuk')) { MK.cmode = 0; MK.fp = false; } R.fly = true; G.RACE_LOCK = true; say('✨ ' + adT('SÜPER META! 45 sn · ışık kanatlarıyla hızlı uçuş · 4 kat dayanıklı · kalın mavi-pembe lazer · ışık kılıcı · 🌟 R / 💥: Süper Nova · ✨: ayrıl'), 4); hudSync(); }
}
function fuseAbort() { const F = MK.fuse; if (!F) return; if (F.Gm && MK.list.includes(F.Gm)) removeMech(F.Gm); MK.fuse = null; fuseTitle(''); document.body.classList.remove('mechCine'); if (F.R) F.R.fuseK = 0; }
function fuseCam(camera) {
  const F = MK.fuse; if (!F) return false; const R = F.R, H = R.H, c = F.c, t = F.t, cp = camera.position, L = MK.look;
  if (F.ph === 'face') { const a = F.a0 + PI / 2; cp.set(c.x + Math.sin(a) * H * 1.6, c.y + H * .45, c.z + Math.cos(a) * H * 1.6); L.set(c.x, c.y + H * .45, c.z); }
  else if (F.ph === 'rise' || F.ph === 'merge') { const a = F.a0 + PI / 2 + (t - 1) * .5, d = H * (1.7 - (t - 1) * .2); cp.set(c.x + Math.sin(a) * d, c.y + H * (.35 + (t - 1) * .12), c.z + Math.cos(a) * d); L.set(c.x, c.y + H * .7, c.z); }
  else { const u = Math.min(1, (t - 3.6) / 2.4), f = FV[0].set(Math.sin(R.h), 0, Math.cos(R.h)), d = H * (1.5 - u * .55); cp.set(R.pos.x + f.x * d + Math.cos(R.h) * H * .25, R.pos.y + H * (.12 + u * .1), R.pos.z + f.z * d - Math.sin(R.h) * H * .25); R.J.chest.getWorldPosition(L); }
  const g = gnd(cp.x, cp.z) + 1; if (cp.y < g) cp.y = g; return true;
}
// 🪽 süper biçim: ışık kanatları, aura kabuğu, dönen halkalar, taç; büyür; kılıç ışık kılıcı olur
function fuseApply(R, on) {
  if (on) { R.fuseOn = true; R.fuseT = FUSE_T; R.fuseH0 = R.H; const H = clamp(R.H * 1.3, 14, 880); R.H = H; R.S = H / 10; R.J.root.scale.setScalar(R.S); R.hairReset = true; R.sup = FUSE_T + 2; R.hp = R.hpMax;
    R.fuseC = { eye: R.m.eye.color.getHex() }; R.m.eye.color.setHex(0xffffff); R.m.eye.emissive.setHex(0xffffff);
    const g = new T.Group(), mats = [], d = armDims(R), cols = []; for (let i = 0; i < 11; i++) { const c2 = new T.Color(0x00e5ff).lerp(new T.Color(0xff3fd8), i / 10); const m = new T.MeshBasicMaterial({ color: c2, transparent: true, opacity: .42, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }); mats.push(m); cols.push(m); }
    const wm = new T.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }); mats.push(wm);
    const W = []; for (const s of [-1, 1]) { const wj = new T.Object3D(); wj.position.set(s * .32, 1.38, -d.zF(1.3) - .35); R.J.chest.add(wj); g.userData.wj = g.userData.wj || []; g.userData.wj.push(wj);
      for (let i = 0; i < 11; i++) { const L = 2.0 + Math.sin(i / 10 * PI) * 2.6 + (i < 4 ? i * .25 : 0), f = new T.Mesh(gBl(L, .42, .02), cols[i]); f.rotation.set(-.3, 0, -s * (.15 + i * .2)); f.position.set(s * i * .03, -i * .05, -i * .015); wj.add(f); const core = new T.Mesh(gBl(L * .8, .1, .025), wm); f.add(core); }
      for (let i = 0; i < 6; i++) { const f = new T.Mesh(gBl(1.1 + i * .15, .3, .02), cols[10 - i]); f.rotation.set(-.2, 0, -s * (.3 + i * .32)); f.position.set(s * .05, -.1, .05); wj.add(f); }
      wj.scale.setScalar(.01); W.push(wj); }
    const fm = R.fuseMat = ghostMat().clone(); fm.uniforms.h.value = R.H; mats.push(fm);
    const aura = new T.Mesh(gSph(), fm); aura.scale.set(3.2, 11.5, 2.6); aura.position.y = 5.2; R.J.root.add(aura);
    const rings = []; for (let i = 0; i < 3; i++) { const rm = new T.MeshBasicMaterial({ color: i % 2 ? 0xff3fd8 : 0x00e5ff, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false }); mats.push(rm); const r2 = new T.Mesh(tor(.5, .012), rm); r2.scale.setScalar(3.6 + i * .5); r2.position.y = 4.5 + i * 1.4; R.J.root.add(r2); rings.push(r2); }
    const crown = new T.Mesh(tor(.5, .05), mats[5]); crown.scale.setScalar(.9); crown.position.set(0, 1.25, -.05); crown.rotation.x = PI / 2 - .2; R.J.headG.add(crown);
    R.fuseG = { g, W, aura, rings, crown, mats, t: 0 };
    const K = R.B && R.B.kat; if (K) { R.fuseKat = { s: K.kat.scale.x, m: [] }; K.kat.traverse(o => { if (o.isMesh) { R.fuseKat.m.push([o, o.material]); o.material = fm; } }); K.kat.scale.setScalar(1.6); }
    hudSync(); return; }
  // ayrılış
  R.fuseOn = false; R.fuseCd = FUSE_CD; R.sup = 0; R.supCd = 3; const H0 = R.fuseH0 || R.H / 1.3; R.H = H0; R.S = H0 / 10; R.J.root.scale.setScalar(R.S); R.hairReset = true;
  if (R.fuseC) { R.m.eye.color.setHex(R.fuseC.eye); R.m.eye.emissive.setHex(R.fuseC.eye); }
  const Fg = R.fuseG; if (Fg) { for (const w of Fg.W) w.parent && w.parent.remove(w); R.J.root.remove(Fg.aura); for (const r2 of Fg.rings) R.J.root.remove(r2); R.J.headG.remove(Fg.crown); for (const m of Fg.mats) m.dispose(); R.fuseG = null; }
  if (R.m.beam) R.m.beam.color.set(R.t.neon);
  const K = R.B && R.B.kat; if (K && R.fuseKat) { for (const [o, m] of R.fuseKat.m) o.material = m; K.kat.scale.setScalar(R.fuseKat.s); R.fuseKat = null; } R.fuseMat = null; hudSync();
}
function fuseEnd(R) { if (!R || !R.fuseOn) return; const Gm = fuseGhostNear(R); fuseApply(R, false); fuseFlash(.55); ring(R.pos, R.S, R.H * .9, 0xff3fd8, .7); snd('grow', { gain: .8 }); if (Gm) { Gm.gOut = 1.2; MK.ghostsOut = MK.ghostsOut || []; MK.ghostsOut.push(Gm); Gm.pos.y = R.pos.y; Gm.fly = R.fly; }
  say('🌗 ' + adT('Birleşme bitti — Gölge Meta ayrılıp söndü · ✨ birleşme 60 sn sonra yeniden hazır'), 2.6); }
function fuseTick(dt) {
  fsparkTick(dt); const el = $('fuseHud');
  for (const R of MK.list) { if (R.fuseCd > 0) R.fuseCd -= dt; if (!R.fuseOn) continue; const Fg = R.fuseG; if (!MK.fuse) R.fuseT -= dt; if (R.fuseT <= 0) { fuseEnd(R); continue; }
    if (Fg) { Fg.t += dt; const k = Math.min(1, Fg.t / 1.6), e = 1 - (1 - k) ** 3, mv = Math.min(1, (R.sp || 0) / (R.H * .5)), fl = R.fly ? 1 : .35;
      for (const [i, w] of Fg.W.entries()) { const s = i ? -1 : 1, fa = Math.sin(Fg.t * (2.2 + mv * 3)) * (.12 + mv * .18) * fl; w.scale.setScalar(.01 + e * (R.fly ? 1 : .8)); w.rotation.set(-.15 + fa * .4, s * (.45 + fa), s * fa * .5); }
      Fg.rings.forEach((r2, i) => { r2.rotation.set(PI / 2 + Math.sin(Fg.t * .8 + i) * .5, Fg.t * (1 + i * .4) * (i % 2 ? -1 : 1), Math.cos(Fg.t * .6 + i) * .4); r2.scale.setScalar((3.6 + i * .5) * e); });
      Fg.crown.rotation.z = Fg.t * 1.5; if (R.fuseMat) { R.fuseMat.uniforms.t.value = G.elapsed; R.fuseMat.uniforms.y0.value = R.pos.y; R.fuseMat.uniforms.a.value = .55 * e; }
      if (R.m.beam) R.m.beam.color.set(Math.sin(G.elapsed * 6) > 0 ? 0x00e5ff : 0xff3fd8);
      if (R.fly && mv > .2 && Math.random() < dt * 30) { R.J.chest.getWorldPosition(FV[1]); fspark(FV[1].addScaledVector(FV[2].set(Math.sin(R.h), 0, Math.cos(R.h)), -R.H * .15), Math.random() < .5 ? 0x00e5ff : 0xff3fd8, R.S * 2, .9); }
      R.sup = Math.max(R.sup, 1); }
  }
  const P = MK.pilot; if (el) { const on = !!(P && P.fuseOn && !MK.fuse); el.classList.toggle('on', on); if (on) { $('fuseBar').style.width = (P.fuseT / FUSE_T * 100).toFixed(1) + '%'; const tx = Math.ceil(P.fuseT) + adT(' sn') + ((P.novaCd || 0) > 0 ? ' · 🌟 ' + Math.ceil(P.novaCd) : adT(' · 🌟 R: Nova')); if ($('fuseTx').textContent !== tx) $('fuseTx').textContent = tx; } }
  for (const M of MK.list) if ((M.novaCd || 0) > 0) M.novaCd -= dt;
  novaFxTick(dt);
}
// 🌟 SÜPER NOVA: güç toplar, mavi-pembe dev şok küresi (insanlar önce kaçar; yalnız düşmanlara işler)
function novaStart(M) { if ((M.novaCd || 0) > 0) { say('🌟 ' + adT('Nova dolumda: ') + Math.ceil(M.novaCd) + adT(' sn'), 1.4); return; } if (M.act && M.act.k === 'nova') return;
  M.act = { k: 'nova', t: 0, d: 2.1, hit: false }; M.novaCd = 8; clearPeople(M.pos.x, M.pos.z, M.H * 3.4); snd('grow', { up: true, gain: 1 }); say('🌟 ' + adT('SÜPER NOVA!'), 1.4); }
const NOVA = [];
function novaHit(M) { const H = M.H, c = M.J.chest.getWorldPosition(new V3()), R0 = H * 3; clearPeople(M.pos.x, M.pos.z, R0 + 6);
  for (const t of targets(M)) { const q = FV[1].copy(t.p), d = Math.hypot(q.x - c.x, q.z - c.z); if (d < R0 + t.r) { const dir = FV[2].set(q.x - c.x, 0, q.z - c.z).normalize(); try { t.hit(260 + 900 * (1 - d / (R0 + t.r)), dir, 30); } catch (e) {} } }
  const gp = M.pos.clone(); gp.y = gnd(gp.x, gp.z); blast(gp, H * .7, 400, M, { bld: 1800, quiet: true });
  for (const [col, r, dd] of [[0x00e5ff, R0, 1.1], [0xff3fd8, R0 * .8, .9], [0xffffff, R0 * .5, .6]]) ring(gp, M.S, r, col, dd);
  const fm = ghostMat().clone(); fm.uniforms.h.value = H * 2; fm.uniforms.y0.value = gp.y; const sh = new T.Mesh(gSph(), fm); sh.position.copy(c); sh.scale.setScalar(.1); sh.frustumCulled = false; G.scene.add(sh); NOVA.push({ m: sh, t: 0, R0 });
  fuseFlash(.8); shake(1.2); snd('boom', { gain: 1 }); snd('boom', { at: c, gain: .8 }); for (let i = 0; i < 40; i++) { const a = Math.random() * TAU; fspark(c, i % 2 ? 0x00e5ff : 0xff3fd8, M.S * 3, 1.2, new V3(Math.cos(a), rnd(-.2, .6), Math.sin(a)).multiplyScalar(H * rnd(1, 2.4))); } }
function novaFxTick(dt) { for (let i = NOVA.length - 1; i >= 0; i--) { const n = NOVA[i]; n.t += dt; const u = n.t / 1.1; n.m.scale.setScalar(n.R0 * 2 * (1 - (1 - Math.min(1, u)) ** 3)); n.m.material.uniforms.t.value = G.elapsed; n.m.material.uniforms.a.value = Math.max(0, 1 - u) * 1.4; if (u >= 1) { G.scene.remove(n.m); n.m.material.dispose(); NOVA.splice(i, 1); } } }
function fusePose(M, P) {
  const k = M.fuseK || 0; if (k > 0) { P.lsa += 1.25 * k; P.rsa += 1.25 * k; P.lsf += .25 * k; P.rsf += .25 * k; P.le = lerp(P.le, .15, k); P.re = lerp(P.re, .15, k); P.cx -= .18 * k; P.ex -= .3 * k; P.llf += .05 * k; P.rlf += .05 * k; P.llk += .25 * k; P.rlk += .1 * k; for (let f = 0; f < 5; f++) { P['lc' + f] = lerp(P['lc' + f], .1, k); P['rc' + f] = lerp(P['rc' + f], .1, k); } }
  const A = M.act; if (A && A.k === 'nova') { const u = A.t / A.d, ch = u < .55 ? ss(u / .55) : 0, rl = u >= .55 ? 1 - ss((u - .55) / .45) * .6 : 0; M.rate = 20;
    if (ch > 0) { P.lsf += .9 * ch; P.rsf += .9 * ch; P.le += 1.9 * ch; P.re += 1.9 * ch; P.lsa -= .1 * ch; P.rsa -= .1 * ch; P.sx += .25 * ch; P.cx += .15 * ch; P.llk += .5 * ch; P.rlk += .5 * ch; P.hy -= .35 * ch; for (let f = 0; f < 5; f++) { P['lc' + f] = 1; P['rc' + f] = 1; } }
    if (rl > 0) { P.lsa += 1.6 * rl; P.rsa += 1.6 * rl; P.lsf += .35 * rl; P.rsf += .35 * rl; P.le = .05; P.re = .05; P.cx -= .35 * rl; P.ex -= .45 * rl; for (let f = 0; f < 5; f++) { P['lc' + f] = 0; P['rc' + f] = 0; } }
    if (!A.hit && u > .55) { A.hit = true; novaHit(M); }
    if (u < .55 && Math.random() < .5) { const c = M.J.chest.getWorldPosition(FV[3]); const a = Math.random() * TAU; fspark(c.clone().add(FV[2].set(Math.cos(a) * M.H * .5, rnd(-.2, .4) * M.H, Math.sin(a) * M.H * .5)), Math.random() < .5 ? 0x00e5ff : 0xff3fd8, M.S * 1.8, .5, FV[1].set(-Math.cos(a) * M.H, 0, -Math.sin(a) * M.H)); } }
}

/* ---------- 🗡️ Meta katanası: çek / kına koy, kesik (yalnız düşman mekalar, canavarlar, binalar — insanlar önce kaçar) ---------- */
function katSet(M, on) { const K = M.B && M.B.kat; if (!K) return; K.on = on; (on ? K.hand : K.saya).add(K.kat); K.kat.position.set(0, 0, 0); K.kat.quaternion.identity(); }
function powKatana(M) {
  const K = M.B && M.B.kat; if (!K) { say('🗡️ ' + adT('Katana yalnız Meta mekada var'), 2); return; }
  if (M.act || M.hold || M.downT > 0) return; M.act = { k: 'katana', t: 0, d: 1.0, on: !K.on, sw: false }; snd('roboarm', { at: M.pos, gain: .5 });
}
function startSlash(M) {
  if (M.act && M.act.k !== 'slash') return; if (M.act) { if (M.act.t > M.act.d * .5) M.queue = true; return; }
  M.combo = (M.combo + 1) % 3; M.act = { k: 'slash', t: 0, d: M.sup > 0 ? .48 : .62, n: M.combo, hit: false }; snd('swing', { at: M.pos, gain: .9 });
}
const KSW = [   // kesik türleri: [kalkış (sf, sa, cy), vuruş sonu (sf, sa, cy)]
  { a: [2.6, .45, .4], b: [.25, -.55, -.5] },    // yukarıdan çapraz iniş
  { a: [1.25, 1.0, .55], b: [1.15, -.7, -.6] },  // yatay süpürme
  { a: [.1, .6, .3], b: [2.3, -.35, -.35] },     // aşağıdan yükselen
];
function katPose(M, P) {
  const K = M.B.kat, A = M.act; if (!K) return;
  const hold = k => { for (let f = 0; f < 5; f++) P['rc' + f] = lerp(P['rc' + f], 1, k); };
  if (A && A.k === 'katana') { const u = A.t / A.d, r1 = ss(Math.min(1, u / .42)), r2 = u < .42 ? 0 : ss((u - .42) / .58), reach = A.on ? r1 * (1 - r2) : r1 * (1 - r2);
    // sağ el sol beldeki sapa uzanır → çeker (ya da kına sokar)
    P.rsf += .55 * reach; P.rsa -= .75 * reach; P.re += 1.25 * reach; P.rwf += .3 * reach; P.cy -= .3 * reach; P.sx += .06 * reach; P.lsa += .2 * reach;
    const pose = A.on ? r2 : 1 - r1; P.rsf += .45 * pose; P.re += .35 * pose; P.rsa += .1 * pose;
    hold(u > .36 && (A.on || u < .5) ? 1 : (A.on ? .3 : 1) * (u < .36 ? 1 : 0)); return; }
  if (!K.on) return;
  if (A && A.k === 'slash') { M.rate = 30; const S = KSW[A.n % 3], u = A.t / A.d, w = u < .3 ? ss(u / .3) : 0, st = u < .3 ? 0 : u < .55 ? ss((u - .3) / .25) : 1, rc = u > .55 ? ss((u - .55) / .45) : 0;
    const k = u < .3 ? w : 1 - rc, sf = lerp(S.a[0], S.b[0], st), sa = lerp(S.a[1], S.b[1], st), cy = lerp(S.a[2], S.b[2], st);
    P.rsf += sf * k + .45 * (1 - k); P.rsa += sa * k; P.cy += cy * k; P.re = lerp(P.re + .35, lerp(.9, .15, st), k); P.rwf += lerp(.4, -.2, st) * k;
    P.sx += .12 * st * k; P.lsa += .35 * k; P.lsf += .3 * k; P.le += .5 * k; P.llf += .2 * k; P.rlk += .2 * k; hold(1); return; }
  // tutuş: bilek hafif yukarı, kılıç öne-aşağı
  P.rsf += .45; P.re += .35; P.rwf -= .15; hold(1);
}
function katHit(M) {
  const K = M.B.kat, sup = M.sup > 0, V = new V3(); K.kat.updateWorldMatrix(true, false);
  for (const y of [.9, 1.8, 2.7]) { V.set(0, y, 0); K.kat.localToWorld(V); blast(V.clone(), M.H * (sup ? .1 : .075), sup ? 300 : 150, M, { bld: sup ? 1100 : 520, quiet: true }); }
  snd('hit', { at: M.pos, gain: .7 }); shake(sup ? .3 : .14);
}
const KTR = { n: 18 };
function katTrail(M) {
  const K = M.B.kat; if (K.tm) return K.tm; const n = KTR.n, g = new T.BufferGeometry(), pos = new Float32Array(n * 2 * 3), col = new Float32Array(n * 2 * 3), idx = [];
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx); g.setDrawRange(0, 0);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.frustumCulled = false; G.scene.add(m); K.tm = m; K.tr = []; return m;
}
function katTick(M, dt) {
  const K = M.B && M.B.kat; if (!K) return; const A = M.act;
  if (A && A.k === 'katana' && !A.sw && A.t > A.d * .42) { A.sw = true; katSet(M, A.on); snd(A.on ? 'swing' : 'roboarm', { at: M.pos, gain: .7 }); }
  if (K.on && !A && M.st !== 'pilot') katSet(M, false);   // pilot inince kılıç kına girer
  if (A && A.k === 'slash' && !A.hit && A.t > A.d * .42) { A.hit = true; katHit(M); }
  const live = A && A.k === 'slash' && A.t > A.d * .22 && A.t < A.d * .7;
  if (!live && !(K.tr && K.tr.length)) return;
  const m = katTrail(M), tr = K.tr;
  if (live) { K.kat.updateWorldMatrix(true, false); tr.push([K.kat.localToWorld(new V3(0, .2, 0)), K.kat.localToWorld(new V3(0, 3.0, 0))]); if (tr.length > KTR.n) tr.shift(); }
  else tr.shift();
  const pa = m.geometry.attributes.position, ca = m.geometry.attributes.color, c = new T.Color(M.t.neon), c2 = new T.Color(0xffffff), L = tr.length;
  for (let i = 0; i < L; i++) { const [b, t2] = tr[i], k = (i + 1) / L; pa.setXYZ(i * 2, b.x, b.y, b.z); pa.setXYZ(i * 2 + 1, t2.x, t2.y, t2.z); ca.setXYZ(i * 2, c.r * k * .5, c.g * k * .5, c.b * k * .5); const cc = c.clone().lerp(c2, k * .5); ca.setXYZ(i * 2 + 1, cc.r * k, cc.g * k, cc.b * k); }
  pa.needsUpdate = ca.needsUpdate = true; m.geometry.setDrawRange(0, Math.max(0, (L - 1) * 6)); m.visible = L > 1;
}

/* ---------- ⌨️ girdi ---------- */
function key(code) {
  if (ED.on) return edKey(code);
  if (PIN.M) { if (code === 'Space' || code === 'Enter' || code === 'KeyE') pinchSkip(); return true; }
  if (CAR.on && !MK.cine) { carryKey(code); return true; }
  if (MK.fuse) { if (code === 'Space' || code === 'KeyE' || code === 'Enter' || code === 'Escape') MK.fuse.skip = true; return true; }
  if (MK.cine) { if (code === 'Space' || code === 'KeyE' || code === 'Enter' || code === 'Escape') MK.cine.skip = true; return true; }
  if (MK.boarding) { const B = MK.boarding; if (isSh(B.bd) && !B.bd.thr && (code === 'Space' || code === 'KeyE' || code === 'Enter')) { shoulderSeat(B, G.player.position); shoulderDone(B); } return true; }
  const M = MK.pilot; if (!M || M.st !== 'pilot') return !!M; if (rob(M) && rob(M).key(code)) return true;
  if (code === 'Digit5' && !(M.kind === 'hum' && VR.m >= 2)) { atkStart(M); return true; }   // ⚔️ saldır
  if (!(M.kind === 'hum' && VR.m >= 2)) { if (code === 'Digit8') { camCycle(); return true; } if (M.kind === 'hum') { if (code === 'Digit7') { powCrawl(M); return true; } if (code === 'Digit9') { insideToggle(M); return true; } if (code === 'Digit0') { paxToggle(M); return true; } } }   // 🎥 kamera · 🐊 sürün · 🚪 içeri · 👥 dostlar
  if (M.kind !== 'hum') { if (code === 'KeyX') exitMech(M); else if (code === 'KeyQ') vfire(M, 'spc'); else if (code === 'KeyF') vfire(M, 'pri'); else if (code === 'KeyH') { MK.hint = !MK.hint; hudSync(); } return true; }
  if (code === 'KeyM') { vrSet((VR.m + 1) % 4); return true; }
  if (vrKey(code)) return true;
  switch (code) {
    case 'KeyX': if (M.ghost || (roomCan(M) && !M.shoulder)) roomStand(M); else exitMech(M); break;   // 🪑 koltuktan kalk → meka otomatikte
    case 'KeyQ': startStomp(M); break;
    case 'KeyE': startGrab(M); break;
    case 'KeyR': startSuper(M); break;
    case 'KeyG': startHeroLand(M); break;
    case 'KeyF': startPunch(M); break;
    case 'Space': if (!M.fly) startLaunch(M); break;
    case 'KeyH': MK.hint = !MK.hint; hudSync(); break;
    case 'KeyU': powMenu(); break;
    default: { const pw = POWERS.find(x => x[3] === code || (x[4] && x[4] === code)); if (pw) { pw[5](M); if (MK.powOpen) powMenu(false); } }
  }
  return true;
}
function mouse(btn, down) {
  if (CAR.on && !MK.cine) return true;
  if (MK.fuse) { if (down) MK.fuse.skip = true; return true; }
  if (MK.cine) { if (down) MK.cine.skip = true; return true; }
  if (MK.boarding) return true;
  const M = MK.pilot; if (!M || M.st !== 'pilot') return false; if (M.tr || M.uc) return true;
  if (btn === 0) MK.lmb = down;
  if (btn === 2) MK.beamHeld = down;
  if (M.kind !== 'hum') { if (btn === 0 && down) vfire(M, 'pri'); return true; }
  if (VR.m) { if (G.touchMode) return true; if (btn === 0 && down) vrAction(0, 0); else if (btn === 2 && down) vrKey('KeyQ'); return true; }   // 🎮 VR: ortadaki nişana uzan
  if (btn === 0 && down) { if (M.hold) startThrow(M); else startPunch(M); }
  return true;
}
// 🦖 güç menüsü (U / telefonda 🦖): dev menüsündeki her şey mekada
const POWERS = [
  ['🦁', 'Kükre', 'T', 'KeyT', null, powRoar], ['👏', 'Dev alkış', 'J', 'KeyJ', null, powClap], ['🔥', 'Ateş nefesi', 'B', 'KeyB', null, powFire], ['🌋', 'Deprem', 'K', 'KeyK', null, powQuake],
  ['🚀', 'Süper zıplama', 'N', 'KeyN', null, powJump], ['🦶', 'Tepin', 'Q', 'KeyQ', null, startStomp], ['👊', 'Yumruk / elle ez', 'F', 'KeyF', null, startPunch], ['✋', 'Al / at (araba, kaya, enkaz)', 'E', 'KeyE', null, startGrab],
  ['💥', 'Süper mod', 'R', 'KeyR', null, startSuper], ['🦸', 'Havalı iniş', 'G', 'KeyG', null, startHeroLand], ['🪑', 'Otur / kalk', 'L', 'KeyL', null, powSit], ['🕺', 'Dans et', 'V', 'KeyV', null, powDance],
  ['💪', 'Poz ver', 'P', 'KeyP', null, powFlex], ['😂', 'Alay et (kahkaha)', 'Y', 'KeyY', null, powLaugh], ['📢', 'Şehre seslen', 'O', 'KeyO', null, powShout],
  ['🍔', 'Hamburger ye', '1', 'Digit1', 'Numpad1', M => powEat(M, 'burger')], ['🍕', 'Pizza ye', '2', 'Digit2', 'Numpad2', M => powEat(M, 'pizza')], ['🍦', 'Dondurma ye', '3', 'Digit3', 'Numpad3', M => powEat(M, 'icecream')],
  ['➕', 'Büyü', '+', 'Equal', 'NumpadAdd', M => powSize(M, 1.2)], ['➖', 'Küçül', '−', 'Minus', 'NumpadSubtract', M => powSize(M, 1 / 1.2)],
  ['🗡️', 'Katana (çek / kına koy) · sonra F = kesik', '6', 'Digit6', 'Numpad6', powKatana], ['🐊', 'Sürünme modu (aç / kapat)', '7', 'Digit7', 'Numpad7', powCrawl], ['🎥', 'Kamera türü (normal · kuş bakışı · 360° · ayak · alttan · kokpit)', '8', 'Digit8', 'Numpad8', () => camCycle()], ['🚪', 'İçeri gir / omza çık', '9', 'Digit9', 'Numpad9', insideToggle], ['👥', 'Dostları omza al / indir', '0', 'Digit0', 'Numpad0', paxToggle], ['✨', 'Süper Meta birleşmesi (Gölge Meta ile, 45 sn) · tekrar: ayrıl', '', null, null, M => fuseStart(M)], ['🛡️', 'Zırh değiştir (Samuray, Şövalye, Ağır, Melek, Ninja, Ejderha…)', '', null, null, M => armPick(M)], ['🎬', 'Sinematik ezme (aç / kapat)', '', null, null, () => { MK.cineCrush = !MK.cineCrush; say(MK.cineCrush ? adT('🎬 Sinematik ezme: açık') : adT('🎬 Sinematik ezme: kapalı'), 1.6); }], ['🚀', 'Füze yağmuru (nişanladığın yere)', 'I', 'KeyI', null, powMissile], ['🦾', '8 sırt kolu (aç / kapat)', 'Z', 'KeyZ', null, powArms], ['⚡', 'Çift güç lazeri (iki avuçtan)', '4', 'Digit4', 'Numpad4', powTwin],
  ['🎮', 'VR el (uzan, tut, bırak)', 'M', null, null, () => vrSet(1)], ['🧍', 'VR 2 · tüm vücut (ayaklar da)', 'M ×2', null, null, () => vrSet(2)], ['🥽', 'VR 3 · 360° (telefonu çevir)', 'M ×3', null, null, () => vrSet(3)]];
function powMenu(open = !MK.powOpen) {
  ui(); const el = $('mechPow'), M = MK.pilot; if (open && !(M && M.st === 'pilot' && M.kind === 'hum')) open = false; MK.powOpen = open; el.classList.toggle('on', open);
  if (open) { $('mechPowL').innerHTML = POWERS.map((p, i) => M.t.sari && p[5] === insideToggle ? '' : `<button type="button" data-p="${i}">${p[0]} ${adT(p[1])}<small>${M.t.sari && p[5] === paxToggle ? '' : p[2]}</small></button>`).join('').replace(M.t.sari ? adT(' · kokpit)') : '\0', ')'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
  else try { if (!G.touchMode && !G.lockFailed && MK.pilot) G.tryLock(); } catch (e) {}
}
function on() { if (MK.powOpen && !(MK.pilot && MK.pilot.st === 'pilot')) powMenu(false); return !!(MK.cine || MK.boarding || CAR.on || PIN.M || ED.on || (MK.pilot && (MK.pilot.st === 'pilot' || MK.pilot.st === 'exit'))); }
// yürürken E: yakındaki mekayı çağır / bin
addEventListener('keydown', e => {
  if (e.repeat || G.RACE_LOCK || G.paused || !G.started) return; if (e.target && e.target.matches && e.target.matches('input,textarea,select')) return;
  if (ROOM.on && !MK.pilot && roomIn()) { if (e.code === 'KeyE' && roomUse()) { e.stopImmediatePropagation(); e.preventDefault(); return; } if (e.code === 'KeyX') { roomExit(); e.stopImmediatePropagation(); e.preventDefault(); return; } }   // 🛋️ kokpit odası
  if (e.code === 'KeyE' && nearMech()) { const M = nearMech(); e.stopImmediatePropagation(); e.preventDefault(); if (M.kind !== 'hum') boardStart(M); else if (M.st === 'offer' && M.stT > 1) boardStart(M); else if (M.st === 'bot' && !M.act && !M.fly) { M.st = 'offer'; M.stT = 0; snd('roboarm', { gain: .6 }); } }
}, true);
function nearMech() { if (roomIn()) return null; const P = G.player.position; let b = null, bd = 1e9; for (const M of MK.list) { if (M.enemy || M.remote || (M.st !== 'bot' && M.st !== 'offer') || M.downT > 0) continue; const d = Math.hypot(M.pos.x - P.x, M.pos.z - P.z); if (d < M.H * (M.kind === 'hum' ? .75 : (M.t.rad || .3) + .5) && d < bd) { bd = d; b = M; } } return b; }
function callMech(offer = true) {
  const L = MK.list.filter(M => !M.enemy && !M.remote && M.st !== 'dead' && M !== MK.pilot);
  if (!L.length) { pick('meta'); return adT('🤖 Meka yok — önce çağır'); }
  const P = G.player.position; L.sort((a, b) => Math.hypot(a.pos.x - P.x, a.pos.z - P.z) - Math.hypot(b.pos.x - P.x, b.pos.z - P.z));
  const M = L[0]; if (M.st === 'offer') return adT('🤖 Meka avucunu uzatmış bekliyor'); if (offer) for (const o of L) if (o !== M) leaveMech(o);
  M.st = 'bot'; M.callT = offer ? 30 : 0; M.tgt = null; snd('whistle', { gain: .6 }); return adT('📣 ') + tn(M.t) + adT(' yanına geliyor');
}

/* ---------- 🖥️ arayüz ---------- */
const css = `
#mechHud{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:6;display:none;min-width:300px;max-width:94vw;padding:8px 12px 7px;border-radius:14px;background:rgba(6,10,20,.74);border:1px solid rgba(0,229,255,.5);color:#e8fbff;font:600 12px system-ui,sans-serif;text-align:center;box-shadow:0 0 22px rgba(0,229,255,.22);pointer-events:none}
#mechHud .r{display:flex;gap:8px;align-items:center;justify-content:center}#mechHud .bar{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.13);overflow:hidden}#mechHud .bar i{display:block;height:100%;width:50%;background:linear-gradient(90deg,#00e5ff,#7cf7ff)}#mechHud .bar.s i{background:linear-gradient(90deg,#ff3fd8,#ffd0f6)}
#mechHud .k{opacity:.78;font-weight:500;font-size:10.5px;margin-top:4px;line-height:1.35}
body.mechPilot #mechHud{display:block}body.mechPilot #cross{opacity:0}
#mechCross{position:fixed;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border:2px solid rgba(0,229,255,.9);border-radius:50%;z-index:5;display:none;pointer-events:none;box-shadow:0 0 10px #00e5ff,inset 0 0 6px #00e5ff}#mechCross:after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#ff3fd8}
body.mechPilot #mechCross{display:block}
#mechCock{position:fixed;inset:0;z-index:4;display:none;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 54%,rgba(0,30,45,.35) 70%,rgba(2,6,12,.92) 92%)}
#mechCock:before{content:'';position:absolute;inset:4% 6%;border:2px solid rgba(0,229,255,.35);border-radius:46% 46% 30% 30%/60% 60% 40% 40%;box-shadow:0 0 30px rgba(0,229,255,.25) inset}
#mechCock:after{content:'META · KOKPİT';position:absolute;left:50%;top:5.5%;transform:translateX(-50%);color:#7cf7ff;font:700 11px ui-monospace,monospace;letter-spacing:3px;text-shadow:0 0 8px #00e5ff}
body.mechFp #mechCock{display:block}
#mechBars{position:fixed;inset:0;z-index:8;pointer-events:none}#mechBars:before,#mechBars:after{content:'';position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s}#mechBars:before{top:0}#mechBars:after{bottom:0}
body.mechCine #mechBars:before,body.mechCine #mechBars:after{height:11%}
#mechSkip{position:fixed;right:16px;bottom:13%;z-index:9;display:none;color:#fff;font:600 12px system-ui;opacity:.75;pointer-events:none}body.mechCine #mechSkip{display:block}
#mechPick{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(0,4,12,.55);backdrop-filter:blur(3px)}#mechPick.on{display:flex}
#mechPick .bx{width:min(440px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(160deg,#0b1424,#160a22);border:1px solid rgba(0,229,255,.55);border-radius:16px;padding:14px 16px;color:#eaf8ff;font:14px system-ui,sans-serif;box-shadow:0 0 40px rgba(0,229,255,.25)}
#mechPick h3{margin:0 0 8px;font-size:17px}#mechPick .ty{display:grid;grid-template-columns:1fr 1fr;gap:6px}#mechPick .ty button{padding:8px 6px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:600 13px system-ui;text-align:left;cursor:pointer}
#mechPick .ty button small{display:block;font-weight:400;opacity:.7;font-size:11px}#mechPick .ty button.on{border-color:#00e5ff;background:rgba(0,229,255,.16);box-shadow:0 0 12px rgba(0,229,255,.35)}
#mechPick label{display:block;margin:12px 0 4px;font-weight:600}#mechPick input[type=range]{width:100%}#mechPick .pr{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}#mechPick .pr button{flex:1;padding:6px 0;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;cursor:pointer}
#mechPick .go{display:flex;gap:8px;margin-top:14px}#mechPick .go button{flex:1;padding:11px;border-radius:12px;border:0;font:700 14px system-ui;cursor:pointer}#mechGo{background:linear-gradient(90deg,#00c8ff,#ff3fd8);color:#fff}#mechNo{background:rgba(255,255,255,.12);color:#fff}
#mechPick .in{opacity:.75;font-size:12px;margin-top:6px}
#mechSide{position:fixed;left:10px;top:50%;transform:translateY(-50%);z-index:5;display:none;flex-direction:column;gap:6px}#mechSide.on{display:flex}body.mechPilot #mechSide,body.mechCine #mechSide{display:none}
#mechSide button{padding:7px 9px;border-radius:10px;border:1px solid rgba(0,229,255,.45);background:rgba(6,12,24,.78);color:#e8fbff;font:600 12px system-ui;cursor:pointer;text-align:left}
#mechPrompt{position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:6;display:none;padding:7px 14px;border-radius:12px;background:rgba(6,12,24,.8);border:1px solid rgba(0,229,255,.5);color:#e8fbff;font:600 13px system-ui;pointer-events:none}
#mechPad{position:fixed;right:calc(10px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));z-index:7;display:none;grid-template-columns:repeat(4,58px);gap:6px}
body.touch.mechPilot #mechPad{display:grid}body.touch.mechPilot #touchUI .tb{display:none!important}
#mechPad button{height:54px;border-radius:14px;border:1px solid rgba(0,229,255,.5);background:rgba(6,12,24,.72);color:#fff;font:20px system-ui;touch-action:none;line-height:1}#mechPad button small{display:block;font-size:9px;opacity:.8;margin-top:2px}#mechPad button.on{background:rgba(0,229,255,.35)}
body.touch #mechHud .k{display:none}
body.mechSari #mechPad [data-v=inside],body.mechSari #mechPad [data-v=stand],body.mechSari #mechPad [data-v=exit]{display:none}body.mechSari #mechHud,body.mechSari #mechPad button{border-color:rgba(255,196,0,.75);box-shadow:0 0 14px rgba(255,196,0,.18)}body.mechSari #mechHud .bar i{background:linear-gradient(90deg,#ffc400,#fff1a8)}body.mechSari #mechCross{border-color:#ffc400;box-shadow:0 0 10px #ffc400,inset 0 0 6px #ffc400}body.mechSari #mechCross:after{background:#fff}body.mechSari #mechPad button.on{background:rgba(255,196,0,.4)}
#mechCarry{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:33;display:none;width:min(560px,94vw);max-height:86vh;overflow:auto;padding:12px 14px;border-radius:18px;background:rgba(8,14,28,.95);border:1px solid rgba(0,229,255,.5);color:#fff;font:14px system-ui}#mechCarry.on{display:block}#mechCarry h4{margin:0 0 6px;font-size:18px;display:flex;justify-content:space-between}#mechCarry h4 button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}#mechCarry .ct{margin:10px 0 6px;font-weight:800;opacity:.9}#mechCarry .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}#mechCarry .cg button{padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font:14px system-ui;text-align:left;cursor:pointer}#mechCarry .cg button small{display:block;opacity:.65;font-size:11px}#mechCarry .cg button.on{background:rgba(0,229,255,.32);border-color:#00e5ff}#mechCarry .cgo{display:block;width:100%;margin-top:12px;padding:12px;border-radius:12px;border:0;background:linear-gradient(135deg,#00bfa5,#2979ff);color:#fff;font:800 16px system-ui;cursor:pointer}#mechCarry .ch{margin-top:6px;font-size:12px;opacity:.7;text-align:center}
#mechVR{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(60px + env(safe-area-inset-top));z-index:8;display:none;flex-direction:column;gap:5px;padding:8px;border-radius:14px;background:rgba(6,12,24,.72);border:1px solid rgba(105,240,174,.55);color:#fff;font:12px system-ui;max-width:250px}#mechVR.on{display:flex}#mechVR .vrh{font-weight:800;font-size:13px}#mechVR .vrr{display:flex;gap:5px;flex-wrap:wrap}#mechVR button{min-width:44px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:16px system-ui;touch-action:none;line-height:1;padding:0 5px}#mechVR button small{display:block;font-size:9px;opacity:.85}#mechVR button.on{background:rgba(105,240,174,.45)}#mechVR input{flex:1}
#mechVRx{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid rgba(105,240,174,.9);border-radius:50%;z-index:7;display:none;pointer-events:none;box-shadow:0 0 8px rgba(105,240,174,.6)}#mechVRx.on{display:block}#mechVRx:after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#69f0ae}
body.touch.mechVR #mechPad{opacity:.55}
#mechPow{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:31;display:none;width:min(520px,94vw);max-height:80vh;overflow:auto;padding:12px 14px;border-radius:16px;background:rgba(6,10,20,.9);border:1px solid rgba(0,229,255,.55);color:#e8fbff;font:14px system-ui,sans-serif;box-shadow:0 0 30px rgba(0,229,255,.3)}#mechPow.on{display:block}#mechPow h4{margin:0 0 8px;font-size:15px;display:flex;align-items:center}#mechPow h4 button{margin-left:auto;background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:8px;width:30px;height:28px;cursor:pointer}
#mechPowL{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}#mechPowL button{padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:600 13px system-ui;text-align:left;cursor:pointer}#mechPowL button small{float:right;opacity:.6;font-weight:500}
`;
function ui() {
  if ($('mechHud')) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const d = document.createElement('div'); d.innerHTML = `<div id="mechHud"><div class="r"><b id="mechN">🤖</b><span>❤️</span><div class="bar"><i id="mechHp"></i></div><b id="mechSup"></b></div><div class="k" id="mechK"></div></div>
<div id="mechCross"></div><div id="mechCock"></div><div id="mechBars"></div><div id="mechSkip">Space / dokun: geç ⏭</div><div id="mechPrompt"></div>
<div id="mechSide"><button data-mk="call">📣 Yanıma gel</button><button data-mk="board">🛗 Bin</button><button data-mk="crush">🦶 Düşmanları ez</button><button data-mk="bot">⚔️ Bot dövüş: açık</button><button data-mk="wreck">🧱 Kendi yıkımı: açık</button><button data-mk="ed">🛠️ Atölye</button><button data-mk="pax">👥 Dostları omza al</button><button data-mk="arm">🛡️ Zırh değiştir</button></div>
<div id="mechPick"><div class="bx"><h3>🤖 Meka çağır</h3><div class="ty" id="mechTy"></div><label>Boy: <b id="mechSzV"></b></label><input type="range" id="mechSz" min="20" max="640" step="1"><div class="pr" id="mechPr"></div><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="mechEn"> 👾 Düşman olarak çağır (senin mekalarınla dövüşür)</label><div class="in" id="mechIn"></div><div class="go"><button id="mechGo">🚀 Gökten indir</button><button id="mechNo">İptal</button></div></div></div>
<div id="mechPow"><h4>🦖 Dev güçleri<button type="button" id="mechPowX">✕</button></h4><div id="mechPowL"></div></div><div id="mechVR"></div><div id="mechVRx"></div>
<div id="mechPad"><button data-v="atk">⚔️<small>Saldır</small></button><button data-v="ed">🛠️<small>Atölye</small></button><button data-v="pow">🦖<small>Güçler</small></button><button data-v="punch">👊<small>Yumruk</small></button><button data-h="beam">🔦<small>Lazer</small></button><button data-v="stomp">🦶<small>Tepin</small></button><button data-v="grab">✋<small>Al/At</small></button>
<button data-h="up">🚀<small>Uç/Yüksel</small></button><button data-h="down">⬇️<small>Alçal</small></button><button data-t="run">🏃<small>Yıkım</small></button><button data-v="super">💥<small>Süper</small></button>
<button data-v="land">🦸<small>İniş</small></button><button data-v="cam">🎥<small>Kamera</small></button><button data-v="crawl">🐊<small>Sürün</small></button><button data-v="inside">🚪<small>İçeri/Omuz</small></button><button data-v="pax">👥<small>Dostlar</small></button><button data-v="fuse">✨<small>Birleş</small></button><button data-v="arm">🛡️<small>Zırh</small></button><button data-v="fp">👁️<small>1. şahıs</small></button><button data-v="zoom">🔍<small>Yakınlaş</small></button><button data-v="stand">🪑<small>Kalk</small></button><button data-v="exit">🚪<small>İn</small></button></div>`;
  document.body.appendChild(d);
  $('mechPow').addEventListener('pointerdown', e => e.stopPropagation()); $('mechPowX').onclick = () => powMenu(false);
  $('mechPowL').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = POWERS[+b.dataset.p], M = MK.pilot; powMenu(false); if (p && M) p[5](M); });
  { const vp = $('mechVR'); for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'click']) vp.addEventListener(ev, e => e.stopPropagation());
    vp.addEventListener('click', e => { const b = e.target.closest('[data-vr]'); if (!b || b.tagName === 'INPUT') return; const v = b.dataset.vr;
      if (v[0] === 'm' && v.length === 2) vrSet(+v[1]); else if (v === 'off') vrSet(0); else if (v[0] === 's') { VR.side = +v[1]; vrUI(); } else if (v === 'fist') vrKey('KeyZ'); else if (v === 'throw') vrKey('KeyQ'); else if (v === 'drop') vrKey('KeyF');
      else if (v === 'f0') vrKey('Digit4'); else if (v === 'f1') vrKey('Digit5'); else if (v === 'l+') vrKey('Digit7'); else if (v === 'l-') vrKey('Digit8'); else if (v === 't+') vrKey('Digit9'); else if (v === 't-') vrKey('Digit0'); else if (v === 'rc') vrKey('KeyC'); });
    vp.addEventListener('input', e => { if (e.target.dataset.vr === 'reach') VR.reach = +e.target.value / 100; });
    // 👆 dokunmatik: ekrana dokun → o noktaya uzan
    const cv = G.renderer && G.renderer.domElement; if (cv) { cv.addEventListener('pointerdown', e => { if (VR.m && G.touchMode) VR.tap = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
      cv.addEventListener('pointerup', e => { const tp = VR.tap; VR.tap = null; if (!tp || !VR.m || !G.touchMode) return; if (Math.hypot(e.clientX - tp.x, e.clientY - tp.y) > 14 || performance.now() - tp.t > 380) return; const r = cv.getBoundingClientRect(); vrAction((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }, true); } }
  const ty = $('mechTy'); for (const k in TYPES) { const t = TYPES[k], b = document.createElement('button'); b.dataset.t = k; b.innerHTML = `${t.ic} ${tn(t)}<small>${adT(t.desc)}</small>`; b.onclick = () => pickSel(k); ty.appendChild(b); }
  const pr = $('mechPr'); for (const h of [24, 36, 50, 80, 120, 160, 240, 320, 480, 640]) { const b = document.createElement('button'); b.textContent = h + ' m'; b.onclick = () => { MK.pickH = h; pickSync(); }; pr.appendChild(b); }
  $('mechSz').oninput = e => { MK.pickH = +e.target.value; pickSync(); };
  $('mechGo').onclick = () => { closePick(); if (!TYPES[MK.pickType].enemy) MK.gameType = MK.pickType; const en = TYPES[MK.pickType].enemy || $('mechEn').checked; spawn(MK.pickType, MK.pickH, { offer: !en, enemy: en }); try { if (!G.touchMode && !G.lockFailed) G.tryLock(); } catch (e) {} };
  $('mechNo').onclick = () => { closePick(); try { if (!G.touchMode && !G.lockFailed) G.tryLock(); } catch (e) {} };
  $('mechSide').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.mk;
    const MM = () => MK.list.find(m => !m.enemy && !m.remote && m.kind === 'hum' && m.st !== 'dead');
    if (k === 'pax') paxToggle(); else if (k === 'arm') { const m = MM(); if (m) armPick(m); else say(adT('🛡️ Önce bir meka çağır'), 1.6); } else if (k === 'crush') crushCmd(); else if (k === 'ed') edOpen(); else if (k === 'wreck') { MK.wreck = !MK.wreck; hudSync(); say(MK.wreck ? adT('🧱 Mekalar kendi kendine yıkabilir') : adT('🕊️ Mekalar artık bir şey yıkmaz, sadece gezer'), 1.6); } else if (k === 'call') say(callMech(true), 1.8); else if (k === 'bot') { MK.bot = !MK.bot; hudSync(); say(MK.bot ? adT('⚔️ Bot dövüş açık') : adT('🕊️ Bot dövüş kapalı (sadece takip)'), 1.4); }
    else if (k === 'board') { const M = nearMech(); if (M) { if (M.kind !== 'hum' || (M.st === 'offer' && M.stT > 1)) boardStart(M); else { M.st = 'offer'; M.stT = 0; } } else say(callMech(true), 1.8); } });
  const pad = $('mechPad'), act = v => { const M = MK.pilot; if (!M || M.tr || M.uc) return; if (v === 'ed') { edOpen(M); return; } if (v === 'atk') { atkStart(M); return; } if (v === 'cam') { camCycle(); return; } if (M.kind !== 'hum') { if (v === 'punch') { MK.vk.fire = true; vfire(M, 'pri'); } else if (v === 'stomp') vfire(M, 'spc'); else if (v === 'exit') exitMech(M); else if (v === 'fp') { if (G.fpToggle) G.fpToggle(); else fpToggle(); } return; } ({ fuse: () => fuseStart(M), stand: () => roomStand(M), crawl: () => powCrawl(M), inside: () => insideToggle(M), pax: () => paxToggle(M), arm: () => armPick(M), pow: () => powMenu(), punch: () => mouse(0, true), stomp: () => startStomp(M), grab: () => startGrab(M), super: () => startSuper(M), land: () => startHeroLand(M), fp: () => { if (G.fpToggle) G.fpToggle(); else fpToggle(); }, zoom: () => { if (MK.fp) MK.zoom = MK.zoom >= 6 ? 1 : MK.zoom * 2; else MK.camK = MK.camK > 1.5 ? .6 : MK.camK * 1.5; }, exit: () => { if (M.ghost) ghostEnd(false); else { if (ROOM.M === M) roomClear(); exitMech(M); } } }[v] || (() => {}))(); };
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.dataset.v) act(b.dataset.v); if (b.dataset.h) { MK.vk[b.dataset.h] = true; b.classList.add('on'); if (b.dataset.h === 'up' && MK.pilot && !MK.pilot.fly) startLaunch(MK.pilot); } if (b.dataset.t) { MK.vk[b.dataset.t] = !MK.vk[b.dataset.t]; b.classList.toggle('on', MK.vk[b.dataset.t]); } });
  const up = e => { const b = e.target.closest && e.target.closest('#mechPad button'); if (b && b.dataset.v === 'punch') MK.vk.fire = false; if (b && b.dataset.h) { MK.vk[b.dataset.h] = false; b.classList.remove('on'); } };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('pointerleave', up, true);
  addEventListener('pointerdown', e => { if (MK.cine && e.target && e.target.tagName === 'CANVAS') MK.cine.skip = true; if (MK.fuse && e.target && e.target.tagName === 'CANVAS') MK.fuse.skip = true; }, true);
}
function pickSel(k) { MK.pickType = k; MK.pickH = TYPES[k].H; pickSync(); }
function pickSync() {
  for (const b of $('mechTy').children) b.classList.toggle('on', b.dataset.t === MK.pickType);
  $('mechSz').value = MK.pickH; $('mechSz').min = TYPES[MK.pickType].kind ? 12 : 20; $('mechSzV').textContent = MK.pickH + ' m (~' + Math.round(MK.pickH / 3.2) + adT(' kat') + ')';
  const t = TYPES[MK.pickType]; $('mechIn').textContent = t.enemy ? adT('👾 Düşman: senin mekalarınla dövüşür, insanlara dokunmaz.') : t.vrm ? t.ic + ' ' + tn(t) + adT(' iner, avucunu yere koyar: üstüne yürü → kolundan omzuna çıkarsın, omzundan onu yönetirsin. Güçler: U')  : t.kind ? adT('🛗 İndikten sonra yanına git, E (ya da “Bin”) ile kokpite atla.') : adT('🛬 İnince avucunu yere koyar: üstüne yürü → kolundan kafasına çık → kokpit.');
}
function pick(type) {
  ui(); try { if (G.ADM && G.ADM.open && G.admToggle) G.admToggle(false); } catch (e) {}
  if (type) pickSel(type); else pickSync(); $('mechPick').classList.add('on'); MK.ui = true;
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  return '';
}
function closePick() { $('mechPick').classList.remove('on'); MK.ui = false; }
let hudF = 0;
function hudSync() {
  ui(); const M = MK.pilot, pil = !!(M && M.st === 'pilot');
  document.body.classList.toggle('mechPilot', pil); document.body.classList.toggle('mechFp', pil && MK.fp && !M.t.sari); document.body.classList.toggle('mechSari', pil && !!M.t.sari);
  if (pil) { $('mechN').textContent = M.t.ic + ' ' + tn(M.t); $('mechK').textContent = keysOf(M); }
  $('mechSide').classList.toggle('on', MK.list.some(m => !m.enemy && !m.remote && m.st !== 'dead' && !m.t.sari) && !pil);
  const bb = $('mechSide').querySelector('[data-mk=bot]'); if (bb) bb.textContent = MK.bot ? adT('⚔️ Bot dövüş: açık') : adT('🕊️ Bot dövüş: kapalı'); const bw = $('mechSide').querySelector('[data-mk=wreck]'); if (bw) bw.textContent = MK.wreck ? adT('🧱 Kendi yıkımı: açık') : adT('🕊️ Kendi yıkımı: kapalı');
}
function hudTick() {
  if (!$('mechHud')) return; const M = MK.pilot;
  if ((++hudF & 3) === 0) {
    if (M && M.st === 'pilot') { $('mechHp').style.width = (M.hp / M.hpMax * 100).toFixed(1) + '%'; $('mechSup').textContent = M.sup > 0 ? '💥 ' + Math.ceil(M.sup) : ''; }
    const pe = $('mechPrompt'), Pm = !MK.pilot && !MK.boarding && !MK.cine ? (MK.prompt || nearMech()) : null;
    if (Pm) { pe.style.display = 'block'; pe.textContent = Pm.kind !== 'hum' ? (G.touchMode ? adT('🛗 “Bin”e dokun: ') + tn(Pm.t) : adT('🛗 E: ') + tn(Pm.t) + adT(' kokpitine bin')) : Pm.st === 'offer' ? (G.touchMode ? adT('🛗 Avucuna yürü ya da “Bin”e dokun') : adT('🛗 Avucuna yürü ya da E: bin')) : (G.touchMode ? adT('🛗 “Bin”e dokun: meka avucunu uzatsın') : adT('🛗 E: meka avucunu uzatsın')); } else pe.style.display = 'none';
    const pil = !!(M && M.st === 'pilot'); if (document.body.classList.contains('mechPilot') !== pil) hudSync();
  }
}

/* ---------- 👑 admin: en başa "🤖 Mekalar" ---------- */
try {
  const items = [
    ['mk_meta', '💠', 'Meta Meka çağır (boyut seç)', 'Summon Meta Mecha (pick size)', () => pick('meta')],
    ['mk_ed', '🛠️', 'Meka atölyesi (şekil tak, animasyon, füze boyu)', 'Mech workshop', () => { edOpen(); return '🛠️'; }],
    ['mk_crush', '🦶', 'Mekalara: düşmanları ez + beni güvenli yere taşı', 'Mechs: crush enemies + carry me to safety', () => { crushCmd(); return '🦶'; }],
    ['mk_pick', '🤖', 'Savaş robotu seç + çağır', 'Pick + summon a battle mech', () => pick(null)],
    ['mk_kale', '🛡️', 'Demir Kale çağır', 'Summon Iron Bastion', () => pick('kale')],
    ['mk_simsek', '⚡', 'Şimşek çağır', 'Summon Bolt', () => pick('simsek')],
    ['mk_kurt', '🐺', 'Kızıl Kurt çağır', 'Summon Red Wolf', () => pick('kurt')],
    ['mk_mia', '🌸', 'Mia çağır (aynı model, dev boy, Meta güçleri)', 'Summon Mia (same model, giant, Meta powers)', () => pick('mia')],
    ['mk_cop', '🕴️', 'Men meka çağır (dev boy, tüm güçler)', 'Summon Men mech (giant, all powers)', () => pick('cop')],
    ['mk_sigma', '🗿', 'Faruk meka çağır', 'Summon Faruk mech', () => pick('sigma')],
    ['mk_anime', '🎀', 'Anime Kız meka çağır', 'Summon Anime Girl mech', () => pick('anime')],
    ['mk_luna', '🌙', 'Luna meka çağır', 'Summon Luna mech', () => pick('luna')],
    ['mk_mita', '🖤', 'Mita meka çağır', 'Summon Mita mech', () => pick('mita')],
    ['mk_boy', '🧢', 'Anime Erkek meka çağır', 'Summon Anime Boy mech', () => pick('boy')],
    ['mk_custom', '🧩', 'Kendi modelimi meka yap', 'Make my own model a mech', () => pick('custom')],
    ['mk_carry', '🤲', 'Meka beni taşısın (meka + yer seç)', 'A mech carries me (pick mech + place)', () => carryUI()],
    ['mk_orumcek', '🕷️', 'Örümcek Tank çağır', 'Summon Spider Tank', () => pick('orumcek')],
    ['mk_topcu', '🦿', 'Topçu Yürüteç çağır', 'Summon Artillery Walker', () => pick('topcu')],
    ['mk_kolos', '🛡️', 'Paletli Kolos çağır', 'Summon Tracked Colossus', () => pick('kolos')],
    ['mk_kartal', '🦅', 'Kartal Savaş Gemisi çağır', 'Summon Eagle Gunship', () => pick('kartal')],
    ['mk_enemy', '👾', 'Düşman meka çağır (dövüş)', 'Summon enemy mech (fight)', () => pick('dusman')],
    ['mk_mp', '👥', 'Çok oyunculu meka savaşı (takım maçı)', 'Multiplayer mech battle (teams)', () => mpStart()],
    ['mk_call', '📣', 'Mekayı yanıma çağır', 'Call my mech over', () => callMech(true)],
    ['mk_bot', '⚔️', 'Bot dövüş aç / kapa', 'Toggle bot fighting', () => { MK.bot = !MK.bot; hudSync(); return MK.bot ? adT('⚔️ Bot dövüş açık') : adT('🕊️ Bot dövüş kapalı'); }],
    ['mk_heal', '🔧', 'Mekaları onar', 'Repair mechs', () => { for (const M of MK.list) if (!M.enemy) { M.hp = M.hpMax; M.downT = 0; M.supCd = 0; } return '🔧'; }],
    ['mk_clear', '🧹', 'Tüm mekaları kaldır', 'Remove all mechs', () => { for (const M of MK.list.slice()) removeMech(M); return '🧹'; }],
    ['mk_fp', '👁️', '1. şahıs aç / kapa (` ya da F4)', 'First person on/off (` or F4)', () => { if (G.fpToggle) G.fpToggle(); return ''; }],
    ['focusAll', '🎯', 'Odak modu: her zaman (bakmadığın yer durur)', 'Focus mode: always (unseen parts pause)'],
  ];
  const cat = ['🤖 Mekalar', '🤖 Mechs', items];
  if (G.ADM_LIST && G.ADM_F) { G.ADM_LIST.splice(0, 0, cat); for (const [id, ic, tr, en, fn] of items) G.ADM_F[id] = { id, ic, tr, en, fn }; }
} catch (e) {}

window.__meka = { edOn: () => ED.on, ghostify, fuseApply, fspark, fuseFlash, fuseStart, fuseEnd, novaStart, FUSE: () => MK.fuse, ROOM, roomStand, roomUse, roomExit, roomIn, ghostStart, ghostEnd, gOn: () => ROOM.on, ground: roomGround, CMODES, camCycle, powCrawl, insideToggle, paxToggle, PAX, rideNpc, rideBuddy, crushCam, ARMS, armPick, armorApply, armSet, powKatana, katSet, startSlash, crushCmd, edOpen, edClose, ED, PIN, pinchStart, safeHigh, DESN, decoAll, decoBuild, roamPick, grabThrow, palmSeat, atkStart, shoulderStart, leaveMech, VR, vrSet, vrAction, CAR, carryUI, carryStart, powMissile, powArms, powTwin, MIS, net, mpStart, rpCap, rpSet, rpHide, rpObjs, MK, TYPES, tick, cam, fovK, fpToggle, wheel, pinch, key, mouse, on, spawn, pick, callMech, removeMech, ui: () => MK.ui, fp: () => !!(MK.pilot && MK.fp && MK.pilot.st === 'pilot'), pilot: () => MK.pilot,
  T: { PK, REST, forceOut, pistTick, hairTick, beamTick, hudSync, ring, say, snd, shake, dust, gnd, heroImpact, rayHit, targets, apply, smooth, boardStart, enterPilot, exitMech, startPunch, startStomp, startGrab, startThrow, startSuper, startLaunch, startHeroLand, blast, clearPeople, pose, build } };
try { ui(); } catch (e) {}
})();

/* 🗺️ S.F.T · haritalar.js — Duraklat menüsü → 🌀 Işınla: 11 yeni harita (tasarımlar bu oyuna özgüdür).
   🏔️ Karlı Dağlar · 🌋 Volkan Adası · 🏜️ Kızıl Kanyon · 🌲 Sisli Orman · 🏝️ Tropik Ada · 🌾 Çiftlik · 🌸 Japon Bahçesi ·
   🏛️ Antik Harabeler · 🌕 Ay Üssü · 💎 Kristal Mağara · 🎄 Yılbaşı Köyü.
   Her harita ilk girişte kurulur: gerçek yükseklikli arazi (yüzey dokusu + kabartma), su, yapraklı ağaçlar, hava (kar, kül, sis, yaprak,
   yıldız…), ortam sesleri ve binilen şeyler (teleferik, tekne, traktör, ay aracı, maden vagonu). Yalnızca duraklat menüsünden gidilir.
   18.41: görünmez duvarlar 4 kat uzakta — her harita o kadar devam eder (yeni köyler, adacıklar, çiftlikler, tapınaklar, harabeler, göller…);
   uzak bitki / kaya hücreleri gizlenir, iç alan eski sıklıkta kalır.
   index.html bunu yükler; oyunun değişkenlerine window.__sftG (G) ile erişir. */
(() => {
'use strict';
const boot = () => { const G = window.__sftG; if (!G || !G.THREE || !G.XMAP || !G.TP_LIST || !G.AREAS || !G.teleportTo || !G.fx || !window.__sftEsya || !window.__LIB) return setTimeout(boot, 400); try { init(G); } catch (e) { console.error('haritalar.js', e); } };
boot();
function init(G) {
  const T = G.THREE, A = G.fx.api, X = G.XMAP, H = window.__sftEsya.H, PI = Math.PI, TAU = PI * 2, merge = window.__LIB.mergeGeometries;
  const tr = s => (G.adT ? G.adT(s) : s), msg = (t, d = 2) => { try { G.showMsg(t, d); } catch (e) {} };
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), tv = V3(), tv2 = V3(), tq = new T.Quaternion(), te = new T.Euler(), tm = new T.Matrix4(), ts = V3();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const Q = () => (G.GFX && G.GFX.q) || 'high', QK = () => ({ low: .25, mid: .5, high: .8, ultra: 1 })[Q()] || .8, COARSE = !!G.IS_COARSE;
  const pv = () => (G.touchMode ? '👆 ' : 'V — ');

  /* ---------- 🎲 gürültü ---------- */
  const hash = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vn(x, y, s = 0, P = 0) { let xi = Math.floor(x), yi = Math.floor(y); const xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); let x1 = xi + 1, y1 = yi + 1;
    if (P) { xi = ((xi % P) + P) % P; yi = ((yi % P) + P) % P; x1 = ((x1 % P) + P) % P; y1 = ((y1 % P) + P) % P; }
    const a = hash(xi, yi, s), b = hash(x1, yi, s), c = hash(xi, y1, s), d = hash(x1, y1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function fbm(x, y, o = 5, s = 0, P = 0) { let f = 0, a = .5, t = 0, p = P; for (let i = 0; i < o; i++) { f += a * vn(x, y, s + i * 17, p); t += a; x *= 2; y *= 2; p *= 2; a *= .5; } return f / t; }
  function ridged(x, y, o = 5, s = 0) { let f = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(vn(x, y, s + i * 31) * 2 - 1); f += a * n * n; t += a; x *= 2.05; y *= 2.05; a *= .5; } return f / t; }
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- 🧱 dokular (tekrarlayan, gri tonlu yüzey + kabartma) ---------- */
  function clean(t) {   // saydam kenarların rengi siyah kalmasın (uzaktan bakınca yapraklar / otlar kararmasın)
    const c = t.image, g = c.getContext('2d'), W = c.width, Hh = c.height, im = g.getImageData(0, 0, W, Hh), d = im.data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } if (!n) return t; r /= n; gg /= n; b /= n;
    const out = new Uint8Array(d.length); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const s = (y * W + x) * 4, o = ((Hh - 1 - y) * W + x) * 4, a = d[s + 3]; if (a < 8) { out[o] = r; out[o + 1] = gg; out[o + 2] = b; out[o + 3] = 0; } else { out[o] = d[s]; out[o + 1] = d[s + 1]; out[o + 2] = d[s + 2]; out[o + 3] = a; } }
    const dt = new T.DataTexture(out, W, Hh, T.RGBAFormat); dt.colorSpace = T.SRGBColorSpace; dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.generateMipmaps = true; dt.minFilter = T.LinearMipmapLinearFilter; dt.magFilter = T.LinearFilter; dt.anisotropy = t.anisotropy; dt.needsUpdate = true; t.dispose(); return dt; }
  const TEX = {};
  function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = (G.renderer.capabilities.getMaxAnisotropy && G.renderer.capabilities.getMaxAnisotropy()) || 4; return t; }
  function hTex(N, hf, lo, hi, str) {   // yükseklik fonksiyonundan albedo (gri) + normal haritası
    const Hh = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) Hh[y * N + x] = hf(x, y, N);
    const al = canvasTex(N, N, (g) => { const im = g.createImageData(N, N); for (let i = 0; i < N * N; i++) { const v = (lo + (hi - lo) * Hh[i]) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
    const nm = canvasTex(N, N, (g) => { const im = g.createImageData(N, N), h = (x, y) => Hh[((y + N) % N) * N + ((x + N) % N)]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (h(x + 1, y) - h(x - 1, y)) * str, dy = (h(x, y + 1) - h(x, y - 1)) * str, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4; im.data[i] = (-dx / l * .5 + .5) * 255; im.data[i + 1] = (dy / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, false);
    return { map: al, nrm: nm }; }
  function detail(kind) { if (TEX[kind]) return TEX[kind]; const P = 8, F = (x, y, N, o, s, p = P) => fbm(x / N * p, y / N * p, o, s, p); let r;
    if (kind === 'grass') r = hTex(256, (x, y, N) => F(x, y, N, 5, 1) * .55 + vn(x / N * 64, y / N * 64, 5, 64) * .45, .62, 1.04, 5);
    else if (kind === 'rock') r = hTex(256, (x, y, N) => { const c = 1 - Math.abs(F(x, y, N, 4, 3) * 2 - 1); return F(x, y, N, 5, 2, 4) * .6 + Math.pow(c, 6) * -.5 + vn(x / N * 96, y / N * 96, 9, 96) * .25 + .25; }, .55, 1.05, 7);
    else if (kind === 'sand') r = hTex(256, (x, y, N) => (Math.sin((x / N * 6 + F(x, y, N, 3, 4) * 1.6) * TAU) * .5 + .5) * .35 + vn(x / N * 128, y / N * 128, 7, 128) * .4 + F(x, y, N, 4, 5) * .25, .86, 1.02, 3);
    else if (kind === 'snow') r = hTex(256, (x, y, N) => F(x, y, N, 5, 6) * .7 + vn(x / N * 128, y / N * 128, 8, 128) * .3, .86, 1.02, 2.2);
    else if (kind === 'soil') r = hTex(256, (x, y, N) => F(x, y, N, 5, 11) * .6 + vn(x / N * 48, y / N * 48, 12, 48) * .4, .6, 1.02, 5);
    else if (kind === 'regolith') r = hTex(256, (x, y, N) => { let h = F(x, y, N, 5, 13) * .6 + vn(x / N * 128, y / N * 128, 14, 128) * .4; for (let k = 0; k < 7; k++) { const cx = hash(k, 1, 77) * N, cy = hash(k, 2, 77) * N, rr = 6 + hash(k, 3, 77) * 18; let dx = Math.abs(x - cx), dy = Math.abs(y - cy); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const d = Math.hypot(dx, dy) / rr; if (d < 1.3) h += d < 1 ? (d * d - 1) * .35 : (1.3 - d) * .5; } return h; }, .6, 1.05, 6);
    else if (kind === 'stone') r = hTex(256, (x, y, N) => { const t = 32, row = Math.floor(y / t), xx = (x + (row % 2) * 16) % t, yy = y % t, j = Math.min(xx, t - xx, yy, t - yy); return (j < 2 ? .1 : .65) + F(x, y, N, 4, 15) * .3 + vn(x / N * 96, y / N * 96, 16, 96) * .1; }, .55, 1.02, 6);
    else if (kind === 'wood') r = hTex(256, (x, y, N) => Math.sin((x / N * 24 + F(x, y, N, 3, 18) * 3) * TAU) * .25 + .5 + vn(x / N * 8, y / N * 128, 19, 128) * .3, .7, 1.02, 3);
    else r = hTex(128, (x, y, N) => F(x, y, N, 4, 20), .8, 1, 2);
    return TEX[kind] = r; }
  function waterNrm() { if (TEX.water) return TEX.water; const N = 256, Hh = (x, y) => fbm(x / N * 6, y / N * 6, 5, 40, 6) * .7 + Math.sin((x / N * 9 + fbm(x / N * 4, y / N * 4, 3, 41, 4) * 2) * TAU) * .08; return TEX.water = hTex(N, (x, y) => Hh(x, y), 1, 1, 9).nrm; }

  /* ---------- 🔊 ortam sesleri ---------- */
  const SND = { list: [] };
  function amb(on, def) { for (const s of SND.list) try { s.stop(); } catch (e) {} SND.list = []; if (!on || !def) return; for (const [type, g, f] of def) try { SND.list.push(H.loopSnd(type, g, f)); } catch (e) {} }
  const chirp = (f = 3200, g = .02) => { try { H.beep(f, f * 1.25, .07, 'sine', g); H.beep(f * 1.1, f * .9, .06, 'sine', g * .8, .09); } catch (e) {} };

  /* ---------- 🧩 parça birleştirme (köşe renkli tek geometri) ---------- */
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V3(), _s = V3();
  function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, jit = .06) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); g.applyMatrix4(_m);
    const c = new T.Color(color), n = g.attributes.position.count, ca = new Float32Array(n * 3), P = g.attributes.position;
    for (let i = 0; i < n; i++) { const k = 1 + (vn(P.getX(i) * 3.1, P.getZ(i) * 3.1 + P.getY(i) * 2.3, 3) - .5) * jit * 2; ca[i * 3] = c.r * k; ca[i * 3 + 1] = c.g * k; ca[i * 3 + 2] = c.b * k; }
    g.setAttribute('color', new T.BufferAttribute(ca, 3)); return g; }
  const mergeP = parts => { const g = merge(parts, false); for (const p of parts) p.dispose(); return g; };
  const VC = (o = {}) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .85, metalness: 0 }, o));
  const MAT = {}; const vcMat = (k, o) => MAT[k] || (MAT[k] = VC(o));
  function rockGeo(seed = 1, det = 2) { const g = new T.IcosahedronGeometry(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { tv.set(p.getX(i), p.getY(i), p.getZ(i)); const k = .72 + fbm(tv.x * 1.3 + seed, tv.y * 1.3 + tv.z * 1.1, 4, seed) * .6; tv.multiplyScalar(k); if (tv.y < -.3) tv.y = -.3 + (tv.y + .3) * .3; p.setXYZ(i, tv.x, tv.y, tv.z); } g.computeVertexNormals(); return g; }

  /* ---------- 🌳 yapraklı ağaçlar: gövde (birleşik) + yaprak kartları (saydam doku, hacimli ışık için dışa bakan normaller) ---------- */
  function leafTex(kind) { const k = 'leaf_' + kind; if (TEX[k]) return TEX[k]; const N = 256, R = rng(kind.length * 977 + 3);
    const cols = { green: ['#3f6b2a', '#4e7d32', '#5c8a3a', '#2f5420', '#6b9644'], olive: ['#7d8a5c', '#8e9a6a', '#6c7a4f', '#a2ab82'], sakura: ['#f7c6d9', '#f3b0c9', '#fbd9e6', '#eea0bd', '#ffffff'], palm: ['#4f7f2c', '#5f9136', '#3e6a24'], autumn: ['#c8762a', '#d99b3a', '#a65424', '#e0b24c'] }[kind] || ['#4e7d32'];
    const t = canvasTex(N, N, (g) => { g.clearRect(0, 0, N, N); for (let i = 0; i < 260; i++) { const x = 18 + R() * (N - 36), y = 18 + R() * (N - 36), d = Math.hypot(x - N / 2, y - N / 2) / (N / 2); if (d > .95 && R() < .8) continue; const a = R() * TAU, l = 7 + R() * 10, w = l * (kind === 'sakura' ? .8 : .42);
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[(R() * cols.length) | 0]; g.beginPath(); g.ellipse(0, 0, l, w, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore(); } });
    return TEX[k] = clean(t); }
  function cardsGeo(cx, cy, cz, rx, ry, rz, n, sz, seed) {   // yaprak kartları bir elipsoidin içine dağılır, normaller merkezden dışarı
    const R = rng(seed), parts = []; for (let i = 0; i < n; i++) { const u = R() * TAU, v = Math.acos(R() * 2 - 1), rr = Math.cbrt(R()) * .85; const x = Math.sin(v) * Math.cos(u) * rx * rr, y = Math.cos(v) * ry * rr, z = Math.sin(v) * Math.sin(u) * rz * rr;
      const g = new T.PlaneGeometry(sz, sz); g.applyMatrix4(_m.compose(_p.set(cx + x, cy + y, cz + z), _q.setFromEuler(_e.set(R() * PI, R() * PI, R() * PI)), _s.set(1, 1, 1)));
      const nn = g.attributes.normal, pp = g.attributes.position; for (let k = 0; k < nn.count; k++) { tv.set((pp.getX(k) - cx) / rx, (pp.getY(k) - cy) / ry * .8 + .25, (pp.getZ(k) - cz) / rz).normalize(); nn.setXYZ(k, tv.x, tv.y, tv.z); }
      parts.push(g.toNonIndexed()); g.dispose(); }
    const out = merge(parts, false); for (const p of parts) p.dispose(); return out; }
  function trunkGeo(h, r0, r1, col, bends = 0, seed = 1, branches = 0) { const R = rng(seed), parts = [part(new T.CylinderGeometry(r1, r0, h, 9, 4), col, 0, h / 2, 0)];
    if (bends) { const p = parts[0].attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) + Math.sin(y * 3 + seed) * bends * y); p.setZ(i, p.getZ(i) + Math.cos(y * 2.3 + seed) * bends * y); } parts[0].computeVertexNormals(); }
    for (let b = 0; b < branches; b++) { const a = R() * TAU, y = h * (.55 + R() * .35), L = h * (.25 + R() * .2); parts.push(part(new T.CylinderGeometry(r1 * .35, r1 * .6, L, 6), col, Math.cos(a) * L * .35, y + L * .3, Math.sin(a) * L * .35, Math.sin(a) * .9, 0, -Math.cos(a) * .9)); }
    return mergeP(parts); }
  const TRK = () => vcMat('trunk', { roughness: .95, map: detail('wood').map, normalMap: detail('wood').nrm, normalScale: new T.Vector2(.9, .9) });
  function leafMat(kind) { const k = 'lm_' + kind; return MAT[k] || (MAT[k] = new T.MeshStandardMaterial({ map: leafTex(kind), alphaTest: .42, side: T.DoubleSide, roughness: .78, vertexColors: false })); }
  // 🌳 türler: [gövde geometrisi, yaprak geometrisi, yaprak türü]
  const TTC = {}; function treeType(kind, seed = 1) { const k = kind + '|' + seed; return TTC[k] || (TTC[k] = treeType0(kind, seed)); }
  function treeType0(kind, seed = 1) {
    if (kind === 'broad') return [trunkGeo(4.2, .28, .17, 0x5a4330, .25, seed, 4), cardsGeo(0, 5.4, 0, 2.8, 2.2, 2.8, 70, 1.9, seed), 'green'];
    if (kind === 'sakura') return [trunkGeo(3, .25, .14, 0x4a2f28, .45, seed, 5), cardsGeo(0, 3.9, 0, 3.2, 1.7, 3.2, 80, 1.6, seed), 'sakura'];
    if (kind === 'maple') return [trunkGeo(3.6, .24, .14, 0x4a3328, .35, seed, 5), cardsGeo(0, 4.6, 0, 3, 1.9, 3, 75, 1.6, seed), 'autumn'];
    if (kind === 'olive') return [trunkGeo(2.6, .32, .16, 0x6b5a48, .6, seed, 4), cardsGeo(0, 3.4, 0, 2.4, 1.4, 2.4, 55, 1.5, seed), 'olive'];
    if (kind === 'redwood') return [trunkGeo(34, 1.5, .45, 0x7a3e28, .3, seed, 0), cardsGeo(0, 29, 0, 5, 9, 5, 120, 3.2, seed), 'green'];
    if (kind === 'palm') { const parts = [], N = 9; let x = 0, y = 0; for (let i = 0; i < N; i++) { const yy = i * .95, xx = Math.pow(i / N, 2) * 1.6; parts.push(part(new T.CylinderGeometry(.17 - i * .008, .2 - i * .008, 1, 8), i % 2 ? 0x8b6b48 : 0x7a5c3d, xx, yy + .5, 0, 0, 0, -.2 * i / N)); x = xx; y = yy; }
      for (let c = 0; c < 4; c++) parts.push(part(new T.SphereGeometry(.15, 7, 6), 0x5b4026, x + Math.cos(c * 1.6) * .22, y + .8, Math.sin(c * 1.6) * .22));
      const tg = mergeP(parts), fr = []; for (let f = 0; f < 9; f++) { const a = f / 9 * TAU, g = new T.PlaneGeometry(.9, 3.4, 1, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1.7) / 3.4; p.setZ(i, -v * v * 1.4); } g.translate(0, 1.7, 0); g.rotateX(-1.05); g.rotateY(a); g.translate(x, y + 1, 0); fr.push(g.toNonIndexed()); g.dispose(); }
      const lg = merge(fr, false); for (const g of fr) g.dispose(); return [tg, lg, 'palm']; }
    if (kind === 'pine' || kind === 'pinesnow') { const parts = [part(new T.CylinderGeometry(.14, .26, 2.2, 7), 0x4a3526, 0, 1.1, 0)]; const L = 6; for (let i = 0; i < L; i++) { const r = 2.3 * (1 - i / (L + .5)) + .3, y = 1.6 + i * 1.25; const cg = new T.ConeGeometry(r, 2.2, 11, 2); const p = cg.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), w = 1 + Math.sin(a * 11 + i) * .12; p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); }
        parts.push(part(cg, i % 2 ? 0x24452b : 0x2c5232, 0, y, 0, 0, i * .7, 0, 1, 1, 1, .14)); if (kind === 'pinesnow') parts.push(part(new T.ConeGeometry(r * .82, .9, 11), 0xf2f6fb, 0, y + .55, 0, 0, i * .7, 0, 1, 1, 1, .03)); }
      return [mergeP(parts), null]; }
    if (kind === 'cypress') return [mergeP([part(new T.CylinderGeometry(.12, .2, 1.5, 6), 0x4a3526, 0, .75, 0), part(new T.SphereGeometry(1, 10, 10), 0x2a4426, 0, 5, 0, 0, 0, 0, 1.05, 4.6, 1.05, .16)]), null];
    if (kind === 'cactus') { const parts = [part(new T.CylinderGeometry(.32, .36, 5, 10), 0x4f7a3a, 0, 2.5, 0), part(new T.SphereGeometry(.32, 10, 6, 0, TAU, 0, PI / 2), 0x4f7a3a, 0, 5, 0)]; for (const s of [-1, 1]) { const y = 2 + seed % 2 * .5 + (s > 0 ? .4 : 0); parts.push(part(new T.CylinderGeometry(.22, .22, 1, 8), 0x4f7a3a, s * .75, y, 0, 0, 0, PI / 2), part(new T.CylinderGeometry(.22, .22, 1.6, 8), 0x4f7a3a, s * 1.2, y + .7, 0), part(new T.SphereGeometry(.22, 8, 5, 0, TAU, 0, PI / 2), 0x4f7a3a, s * 1.2, y + 1.5, 0)); } return [mergeP(parts), null]; }
    if (kind === 'bamboo') { const parts = []; const R = rng(seed); for (let i = 0; i < 7; i++) { const x = (R() - .5) * 1.6, z = (R() - .5) * 1.6, h = 7 + R() * 4; for (let k = 0; k < 8; k++) { parts.push(part(new T.CylinderGeometry(.07, .075, h / 8 - .05, 7), k % 2 ? 0x7da04a : 0x86aa52, x, k * h / 8 + h / 16, z), part(new T.CylinderGeometry(.085, .085, .05, 7), 0x5d7d36, x, (k + 1) * h / 8, z)); } } return [mergeP(parts), cardsGeo(0, 8.5, 0, 1.8, 2.6, 1.8, 40, 1.2, seed), 'green']; }
    return [trunkGeo(3, .2, .12, 0x5a4330), cardsGeo(0, 4, 0, 2, 1.6, 2, 40, 1.6, seed), 'green']; }
  // 🌲 ağaçları yerleştir: aynı türden hepsi tek çizim (InstancedMesh)
  function forest(M, kind, list, opt = {}) { if (!list.length) return; const variants = opt.var || 2, per = [];
    for (let v = 0; v < variants; v++) per.push([]); list.forEach((t, i) => per[i % variants].push(t));
    for (let v = 0; v < variants; v++) { const L = per[v]; if (!L.length) continue; const [tg, lg, lk] = treeType(kind, (opt.seed || 7) + v * 13);
      const mk = (geo, mat) => { const im = new T.InstancedMesh(geo, mat, L.length); L.forEach((t, i) => { _m.compose(_p.set(t.x, t.y, t.z), _q.setFromEuler(_e.set(t.tilt || 0, t.ry || 0, 0)), _s.set(t.s, t.s * (t.sy || 1), t.s)); im.setMatrixAt(i, _m); if (t.c && im.setColorAt) im.setColorAt(i, t.c); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = true; im.computeBoundingSphere(); M.g.add(im); return im; };
      mk(tg, kind === 'pine' || kind === 'pinesnow' || kind === 'cypress' || kind === 'cactus' ? vcMat('tree_' + kind, { roughness: .9 }) : TRK());
      if (lg) { const lm = leafMat(lk); const im = mk(lg, lm); if (opt.tint) { L.forEach((t, i) => im.setColorAt(i, new T.Color().setHSL(opt.tint[0] + (Math.random() - .5) * opt.tint[1], opt.tint[2], opt.tint[3] + (Math.random() - .5) * .1))); im.instanceColor.needsUpdate = true; } M.leaves.push(im); } }
    if (opt.obs !== false) for (const t of list) if (M.obs.length < (opt.maxObs || 900)) M.obs.push({ x: M.cx + t.x, z: M.cz + t.z, r: (opt.r || .35) * t.s, h: t.y + (opt.oh || 4) * t.s, top: t.y + (opt.oh || 4) * t.s, stand: false, pass: false }); }
  // 🪨 kayalar, çalılar vb.: tek geometri, çok kopya
  function scatter(M, geo, mat, list, obsR = 0) { if (!list.length) return null; const im = new T.InstancedMesh(geo, mat, list.length); list.forEach((t, i) => { _m.compose(_p.set(t.x, t.y, t.z), _q.setFromEuler(_e.set(t.rx || 0, t.ry || 0, t.rz || 0)), _s.set(t.s * (t.sx || 1), t.s * (t.sy || 1), t.s * (t.sz || 1))); im.setMatrixAt(i, _m); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); M.g.add(im);
    if (obsR) for (const t of list) M.obs.push({ x: M.cx + t.x, z: M.cz + t.z, r: obsR * t.s * (t.sx || 1), h: t.y + t.s * (t.sy || 1) * .8, top: t.y + t.s * (t.sy || 1) * .8, stand: true, pass: false }); return im; }

  /* ---------- 🌾 çimen öbekleri (rüzgârda sallanır) ---------- */
  const WIND = { uT: { value: 0 } };
  function tuftTex(kind) { const k = 'tuft_' + kind; if (TEX[k]) return TEX[k]; const N = 128, R = rng(kind.length * 31 + 5), C = { grass: ['#4b7a2c', '#5d8c34', '#3d6823', '#77a043', '#8aa94e'], dry: ['#b9a061', '#a68d4f', '#c9b277', '#8f7a3e'], wheat: ['#d8b85c', '#c9a447', '#e3c873', '#b89238'], fern: ['#3a6b2a', '#4a7d33', '#2c5a20'], poppy: ['#5d8c34', '#4b7a2c', '#6b9a3c'] }[kind];
    return TEX[k] = clean(canvasTex(N, N, (g) => { g.clearRect(0, 0, N, N); for (let i = 0; i < (kind === 'fern' ? 14 : 44); i++) { const x0 = N / 2 + (R() - .5) * N * .7, h = N * (.45 + R() * .5), bend = (R() - .5) * N * .35; g.strokeStyle = C[(R() * C.length) | 0]; g.lineWidth = kind === 'fern' ? 2.5 : 1.5 + R() * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, N); g.quadraticCurveTo(x0 + bend * .3, N - h * .6, x0 + bend, N - h); g.stroke();
      if (kind === 'poppy' && R() < .45) { g.fillStyle = R() < .8 ? '#d7261e' : '#f2f2f2'; g.beginPath(); g.arc(x0 + bend, N - h, 4 + R() * 3, 0, TAU); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x0 + bend, N - h, 1.4, 0, TAU); g.fill(); }
      if (kind === 'wheat') { g.fillStyle = '#e8cf86'; g.beginPath(); g.ellipse(x0 + bend, N - h, 2.5, 7, bend * .01, 0, TAU); g.fill(); } if (kind === 'fern') for (let k = 0; k < 10; k++) { const t = k / 10, px = x0 + bend * t * t, py = N - h * t; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 10 * (1 - t), py - 4); g.moveTo(px, py); g.lineTo(px + 10 * (1 - t), py - 4); g.stroke(); } } })); }
  const TFC = {}; function tufts(M, kind, list, size = 1) { if (!list.length) return; const tk = kind + '|' + size; let geo, mat; if (TFC[tk]) [geo, mat] = TFC[tk]; else { const g = new T.PlaneGeometry(1.1 * size, .8 * size); g.translate(0, .4 * size, 0); const g2 = g.clone().rotateY(PI / 2), g3 = g.clone().rotateY(PI / 4); geo = merge([g.toNonIndexed(), g2.toNonIndexed(), g3.toNonIndexed()], false);
    const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);   // yukarı bakan normal: yer gibi aydınlanır
    mat = new T.MeshStandardMaterial({ map: tuftTex(kind), alphaTest: .4, side: T.DoubleSide, roughness: .9 });
    mat.onBeforeCompile = sh => { sh.uniforms.uT = WIND.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 wp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wp = instanceMatrix * wp;\n#endif\n wp = modelMatrix * wp; float k = max(position.y, 0.0); transformed.x += sin(uT * 1.7 + wp.x * .35 + wp.z * .2) * .12 * k; transformed.z += cos(uT * 1.3 + wp.z * .4) * .08 * k; }'); };
    mat.customProgramCacheKey = () => 'sftTuft'; TFC[tk] = [geo, mat]; }
    const im = new T.InstancedMesh(geo, mat, list.length); list.forEach((t, i) => { _m.compose(_p.set(t.x, t.y, t.z), _q.setFromEuler(_e.set(0, t.ry || 0, 0)), _s.set(t.s, t.s * (t.sy || 1), t.s)); im.setMatrixAt(i, _m); }); im.receiveShadow = true; im.castShadow = false; im.computeBoundingSphere(); M.g.add(im); return im; }

  /* ---------- ⛰️ arazi ---------- */
  // ⛰️ ızgara: eski alan aynı sıklıkta, 4 kat büyüyen dış halka biraz daha seyrek (arazi devam eder, performans korunur)
  function gridAxis(S, N, E, f) { const a = S / 2, st = S / N; let No = 0, s2 = st * f; if (E > a + 1) { No = Math.ceil((E - a) / s2); s2 = (E - a) / No; }
    const Nt = N + 2 * No, X = new Float32Array(Nt + 1); for (let i = 0; i <= Nt; i++) X[i] = i < No ? -a - (No - i) * s2 : i <= No + N ? -a + (i - No) * st : a + (i - No - N) * s2;
    return { X, Nt, a, st, s2, No, N, fi: l => l < -a ? No - (-a - l) / s2 : l <= a ? No + (l + a) / st : No + N + (l - a) / s2 }; }
  function gridGeo(ax, hf, up = true) { const Nt = ax.Nt, g = new T.PlaneGeometry(Nt, Nt, Nt, Nt); g.rotateX(up ? -PI / 2 : PI / 2); const P = g.attributes.position;
    for (let k = 0; k < P.count; k++) { const i = Math.round(P.getX(k) + Nt / 2), j = Math.round(P.getZ(k) + Nt / 2); P.setXYZ(k, ax.X[i], hf(i, j, ax.X[i], ax.X[j]), ax.X[j]); } return g; }
  const extOf = (M, S, rim) => Math.max(S / 2, (M.R4 || 0) + (rim ?? Math.max(170, S / 2 - (M.r0 || S / 2))));
  function terrain(M, o) {
    const S = o.S, N = Math.round(o.N * (COARSE ? .7 : 1)), ax = gridAxis(S, N, extOf(M, S, o.rim), COARSE ? 2.6 : 2.05), W = ax.Nt + 1, Hh = new Float32Array(W * W);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) Hh[j * W + i] = o.h(ax.X[i], ax.X[j]);
    const geo = gridGeo(ax, (i, j) => Hh[j * W + i]), P = geo.attributes.position;
    geo.computeVertexNormals(); const Nr = geo.attributes.normal, col = new Float32Array(P.count * 3), c = new T.Color();
    for (let k = 0; k < P.count; k++) { o.col(c, P.getX(k), P.getZ(k), P.getY(k), Nr.getY(k)); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, P.getX(k) / (o.tile || 5), P.getZ(k) / (o.tile || 5));
    const D = detail(o.tex || 'grass'); const mat = new T.MeshStandardMaterial({ vertexColors: true, map: D.map, normalMap: D.nrm, normalScale: new T.Vector2(o.ns || 1, o.ns || 1), roughness: o.rough ?? .95, metalness: 0 });
    const m = new T.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = !COARSE; M.g.add(m); M.ter = m;
    M.T = { N: ax.Nt, H: Hh, ax }; return m; }
  function hAt(M, lx, lz) { const t = M.T; if (!t) return 0; const fx = t.ax.fi(lx), fz = t.ax.fi(lz); if (fx < 0 || fz < 0 || fx >= t.N || fz >= t.N) return t.H[0]; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, W = t.N + 1, H0 = t.H;
    // üçgen içi doğrusal (çizilen yüzeyle aynı): PlaneGeometry köşegeni
    const a = H0[j * W + i], b = H0[j * W + i + 1], c = H0[(j + 1) * W + i], d = H0[(j + 1) * W + i + 1]; return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }

  /* ---------- 🌊 su ---------- */
  function envFor(top, hor, gnd) { const sc = new T.Scene(), mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(hor) }, c: { value: new T.Color(gnd) } }, vertexShader: 'varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main() { float y = vP.y; vec3 col = y > 0.0 ? mix(b, a, pow(y, 0.55)) : mix(b, c, pow(-y, 0.35)); gl_FragColor = vec4(col, 1.0); }' });
    sc.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), mat)); const sun = new T.Mesh(new T.SphereGeometry(2.4, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(1, .95, .85).multiplyScalar(8) })); sun.position.set(22, 26, 14); sc.add(sun);
    const pm = new T.PMREMGenerator(G.renderer), rt = pm.fromScene(sc, .03); pm.dispose(); mat.dispose(); return rt.texture; }
  function water(M, o) { const W = o.W || o.S, Dd = o.D || o.S, geo = new T.PlaneGeometry(W, Dd, 1, 1); geo.rotateX(-PI / 2); const nm = waterNrm().clone(); nm.needsUpdate = true; nm.repeat.set(W / 14, Dd / 14);
    const mat = new T.MeshPhysicalMaterial({ color: o.color, roughness: o.rough ?? .05, metalness: 0, transparent: true, opacity: o.op ?? .82, normalMap: nm, normalScale: new T.Vector2(o.ns ?? .55, o.ns ?? .55), envMap: M.env, envMapIntensity: o.env ?? 1.1, clearcoat: .6, clearcoatRoughness: .08, depthWrite: false });
    const m = new T.Mesh(geo, mat); m.position.set(o.x || 0, o.y, o.z || 0); m.receiveShadow = true; m.renderOrder = 2; M.g.add(m); M.waters.push({ m, nm, sp: o.sp || 1 }); return m; }
  function shore(M, list, y) {   // kıyıda köpük çizgisi (arazinin su seviyesini kestiği yerler)
    const t = M.T; if (!t) return; const X = t.ax.X, W = t.N + 1, st0 = t.ax.st, pts = [];
    for (let j = 0; j <= t.N; j++) for (let i = 0; i < t.N; i++) { const a = t.H[j * W + i], b = t.H[j * W + i + 1]; if ((a - y) * (b - y) < 0) pts.push([X[i] + (y - a) / (b - a) * (X[i + 1] - X[i]), X[j], X[i + 1] - X[i]]); }
    for (let i = 0; i <= t.N; i++) for (let j = 0; j < t.N; j++) { const sp = X[j + 1] - X[j]; if (sp < st0 * 1.5) continue; const a = t.H[j * W + i], b = t.H[(j + 1) * W + i]; if ((a - y) * (b - y) < 0) pts.push([X[i], X[j] + (y - a) / (b - a) * sp, sp]); }
    if (!pts.length) return; const g = new T.PlaneGeometry(1, 1).rotateX(-PI / 2), mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false, map: canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }) });
    const im = new T.InstancedMesh(g, mat, pts.length); pts.forEach(([x, z, sp], i) => { const k = 2.6 * Math.max(1, sp / st0) ** .85; _m.compose(_p.set(x, y + .03, z), _q.identity(), _s.set(k, 1, k)); im.setMatrixAt(i, _m); }); im.renderOrder = 3; im.computeBoundingSphere(); M.g.add(im); M.foam = im; }

  /* ---------- ❄️ havada süzülenler (kar, kül, polen, yaprak, ateşböceği…) ---------- */
  const dotTex = (() => { let t; return () => t || (t = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); })); })();
  function airy(M, o) { const n = Math.round(o.n * QK()), B = o.box || 40, pos = new Float32Array(n * 3), ph = new Float32Array(n); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * B; pos[i * 3 + 1] = Math.random() * (o.h || 20); pos[i * 3 + 2] = (Math.random() - .5) * B; ph[i] = Math.random() * TAU; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const mat = new T.PointsMaterial({ color: o.color, size: o.size || .12, map: dotTex(), transparent: true, opacity: o.op ?? .9, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending, sizeAttenuation: true, fog: !o.add });
    const p = new T.Points(geo, mat); p.frustumCulled = false; G.scene.add(p); const R = { p, pos, ph, n, B, o }; M.air.push(R); p.visible = false; return R; }
  function airTick(M, R, dt) { const c = G.camera.position, o = R.o, B = R.B, h = o.h || 20, P = R.pos, t = M.t; R.p.visible = true;
    for (let i = 0; i < R.n; i++) { let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const f = R.ph[i];
      y += (o.vy || -1) * dt; x += ((o.vx || 0) + Math.sin(t * (o.sw || 1) + f) * (o.dr || .3)) * dt; z += ((o.vz || 0) + Math.cos(t * (o.sw || 1) * .8 + f * 1.3) * (o.dr || .3)) * dt;
      if (y < 0) y += h; else if (y > h) y -= h; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; }
    R.p.position.set(Math.round(c.x / B) * B, (o.base ?? (c.y - h * .35)), Math.round(c.z / B) * B);
    for (let i = 0; i < R.n; i++) { let x = P[i * 3] + R.p.position.x - c.x, z = P[i * 3 + 2] + R.p.position.z - c.z; if (x > B / 2) P[i * 3] -= B; else if (x < -B / 2) P[i * 3] += B; if (z > B / 2) P[i * 3 + 2] -= B; else if (z < -B / 2) P[i * 3 + 2] += B; }
    R.p.geometry.attributes.position.needsUpdate = true; if (o.blink) R.p.material.opacity = .55 + Math.sin(t * 2.3) * .35; }

  /* =================== 🗺️ harita çatısı =================== */
  const MAPS = [];
  function defMap(def) {
    const i = MAPS.length, cx = 72000 + (i % 5) * 6000, cz = -72000 - Math.floor(i / 5) * 6000;
    const r0 = def.r, R4 = r0 * 4;   // 🧱 görünmez duvar 4 kat uzakta: harita da o kadar devam eder
    const M = Object.assign({ i, cx, cz, g: new T.Group(), obs: [], leaves: [], waters: [], air: [], lights: [], built: false, on: false, t: 0, ride: null, rideables: [], cells: [] }, def, { r0, R4, r: R4, treeVis: def.treeVis || (def.area && def.area.fog ? def.area.fog[1] + 80 : 1e9) });   // 🌲 sisin ardındaki ağaç hücreleri çizilmez
    M.g.name = 'harita_' + def.key; M.g.position.set(cx, 0, cz);
    G.AREAS[def.key] = Object.assign({ cx, cz, r: R4, outdoor: true }, def.area);
    try { G.LOAD_NAMES[def.key] = def.name; } catch (e) {}
    G.TP_LIST.push([def.key, def.icon, def.name]);
    try { if (G.MP_REGIONS) G.MP_REGIONS[def.key] = def.icon + ' ' + def.name; } catch (e) {}   // 👥 çok oyunculuda oylamayla gidilir
    X.ground[def.key] = (x, z, y, g) => { const lx = x - cx, lz = z - cz; let h = M.T ? hAt(M, lx, lz) : 0; if (M.ground) h = M.ground(M, lx, lz, y, h); return Math.max(g, h); };
    X.tp[def.key] = () => { const busy = G.admBusy && G.admBusy(); if (busy) { msg(busy, 1.8); return; } const [sx, sz, f] = M.spawn;
      G.teleportTo(def.key, cx + sx, cz + sz, f, def.icon + ' ' + tr(def.name), () => { try { if (!M.built) build(M); A.pos.y = G.groundAt(A.pos.x, A.pos.z, 999) + .02; A.vy = 0; A.onGround = true; } catch (e) { console.warn(e); } }); };
    X.prompt[def.key] = () => prompt(M);
    MAPS.push(M); return M; }
  function build(M) { if (M.built) return; const t0 = performance.now(); M.built = true; M.env = envFor(M.envC[0], M.envC[1], M.envC[2]);
    try { M.build(M); } catch (e) { console.error('harita kurulum ' + M.key, e); }
    M.g.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial && !o.material.envMap && o.material.metalness > .3) o.material.envMap = M.env; });
    M.ms = Math.round(performance.now() - t0); }
  function enter(M) { build(M); if (!M.g.parent) G.scene.add(M.g); { const have = new Set(G.obstacles); for (const o of M.obs) if (!have.has(o)) G.obstacles.push(o); } for (const l of M.lights) l.visible = true;
    try { if (G.obgBuild) G.obgBuild(M.obs); } catch (e) {}   // çok engel: zemin araması ızgaradan
    SAFE.ok = false; CT.t = 0;
    try { const gy = G.groundAt(A.pos.x, A.pos.z, 999); if (A.pos.y < gy) { A.pos.y = gy + .02; A.vy = 0; A.onGround = true; } } catch (e) {}
    M.on = true; M.t = 0; GU.ok = false; amb(true, M.snd); if (M.enter) try { M.enter(M); } catch (e) { console.warn(e); }
    if (M.welcome) setTimeout(() => { if (M.on) msg(M.icon + ' ' + tr(M.welcome), 4); }, 1100); }
  function leave(M) { if (M.ride) rideEnd(M, true); if (M.g.parent) G.scene.remove(M.g); const set = new Set(M.obs); for (let i = G.obstacles.length - 1; i >= 0; i--) if (set.has(G.obstacles[i])) G.obstacles.splice(i, 1);
    for (const R of M.air) R.p.visible = false; amb(false); M.on = false; try { if (G.obgBuild) G.obgBuild([]); } catch (e) {} if (M.leave) try { M.leave(M); } catch (e) {} }
  X.area.push(key => { for (const M of MAPS) if (M.on && M.key !== key) leave(M); const M = MAPS.find(m => m.key === key); if (M && !M.on) enter(M); });

  // 🧗 dik yamaçtan yürüyerek çıkılmaz (zıplayıp çıkılabilir)
  const GU = { x: 0, z: 0, y: 0, ok: false };
  const SAFE = { x: 0, y: 0, z: 0, ok: false, m: -9 };
  function guard(M) { const p = A.pos; if (M.ride || M.noGuard) { GU.ok = false; return; } if (!A.onGround) { GU.ok = false; return; }
    if (M.seaY != null) { if (hAt(M, p.x - M.cx, p.z - M.cz) < M.seaY - 1.75 && p.y < M.seaY + .4) {   // 🌊 derin suya yürünmez (sığ suda yürünür)
        if (SAFE.ok) { p.set(SAFE.x, SAFE.y, SAFE.z); A.vel.x *= -.2; A.vel.z *= -.2; } if (M.t - SAFE.m > 3) { SAFE.m = M.t; msg('🌊 ' + tr('Su çok derin, ileri gidemezsin'), 1.6); } GU.ok = false; return; }
      SAFE.x = p.x; SAFE.y = p.y; SAFE.z = p.z; SAFE.ok = true; }
    if (GU.ok) { const d = Math.hypot(p.x - GU.x, p.z - GU.z), dh = p.y - GU.y; if (dh > .3 && d < 4 && dh / Math.max(d, .01) > 1.45) { p.x = GU.x; p.z = GU.z; p.y = GU.y; A.vel.x *= -.2; A.vel.z *= -.2; return; } }
    GU.x = p.x; GU.z = p.z; GU.y = p.y; GU.ok = true; }

  /* ---------- 🚤 binilen şeyler (tekne, traktör, teleferik, ay aracı, vagon) ---------- */
  function rideable(M, o) { o.t = 0; o.state = 'idle'; M.rideables.push(o); place(M, o, 0); return o; }
  function place(M, o, k) { const c = o.curve, p = c.getPointAt(clamp(k, 0, 1)), t = c.getTangentAt(clamp(k, 0, 1)); if (o.ground) p.y = hAt(M, p.x, p.z) + (o.gy || 0); o.obj.position.copy(p); if (o.face !== false) { tv.copy(p).add(t.setY(o.pitch ? t.y : 0)); o.obj.lookAt(tv.x + M.cx, tv.y, tv.z + M.cz); } return p; }
  function rideStart(M, o) { M.ride = { o, k: o.state === 'back' ? o.t : 0, ob: { x: 0, z: 0, r: .9, h: 0, top: 0, stand: true, pass: false } }; o.state = 'ride'; G.obstacles.push(M.ride.ob); msg(o.icon + ' ' + tr(o.go || 'Hareket ediyor!'), 1.6); try { H.beep(300, 600, .25, 'triangle', .05); } catch (e) {} }
  function rideEnd(M, quiet) { const R = M.ride; if (!R) return; const i = G.obstacles.indexOf(R.ob); if (i >= 0) G.obstacles.splice(i, 1); M.ride = null; const o = R.o; o.t = R.k; o.state = R.k >= 1 ? 'idle' : 'back'; if (R.k >= 1) o.t = 0;
    if (!quiet) { const s = o.obj.getWorldPosition(tv), side = V3(1.6, 0, 0).applyQuaternion(o.obj.quaternion); A.pos.set(s.x + side.x, 0, s.z + side.z); A.pos.y = G.groundAt(A.pos.x, A.pos.z, s.y + 2) + .02; A.vy = 0; A.onGround = true; if (o.end) o.end(M); } }
  function rideTick(M, dt) {
    for (const o of M.rideables) { if (o.state === 'back') { o.t = Math.min(1, o.t + dt / o.dur * 2); place(M, o, o.t); if (o.t >= 1) { o.state = 'idle'; o.t = 0; place(M, o, 0); } } else if (o.state === 'idle' && o.idle) o.idle(M, o, dt); if (o.tick) o.tick(M, o, dt); }
    const R = M.ride; if (!R) return; const o = R.o; R.k = Math.min(1, R.k + dt / o.dur); const p = place(M, o, R.k), s = o.seat || V3(0, 1, 0), w = tv2.copy(s).applyQuaternion(o.obj.quaternion).add(p);
    A.pos.set(M.cx + w.x, w.y, M.cz + w.z); A.vel.set(0, 0, 0); A.vy = 0; A.onGround = true; R.ob.x = A.pos.x; R.ob.z = A.pos.z; R.ob.h = R.ob.top = w.y;
    if (R.k >= 1) { rideEnd(M); msg(o.icon + ' ' + tr(o.done || 'Vardık!'), 1.4); } }
  function prompt(M) { if (!M.on) return null; if (M.ride) return [pv() + tr('İn') + ' ' + M.ride.o.icon, () => rideEnd(M)];
    const p = A.pos; for (const o of M.rideables) { if (o.state !== 'idle') continue; const w = o.obj.getWorldPosition(tv); if (Math.hypot(p.x - w.x, p.z - w.z) < (o.near || 3.2) && Math.abs(p.y - w.y) < 4) return [pv() + o.icon + ' ' + tr(o.label), () => rideStart(M, o)]; }
    if (M.prompt) return M.prompt(M); return null; }

  X.tick.push((dt, rdt) => { const M = MAPS.find(m => m.on); if (!M) return; if (!dt) { for (const R of M.air) R.p.visible = true; return; } M.t += dt; WIND.uT.value += dt;
    for (const w of M.waters) { w.nm.offset.x += dt * .012 * w.sp; w.nm.offset.y += dt * .008 * w.sp; }
    for (const R of M.air) airTick(M, R, dt);
    try { rideTick(M, dt); } catch (e) { console.warn('binek', e); }
    try { cellsTick(M, dt); } catch (e) {}
    try { if (M.tick) M.tick(M, dt); } catch (e) { console.warn('harita ' + M.key, e); }
    guard(M); });
  /* ---------- 🌐 çok oyunculu: arkadaşın bindiği araç da görünür; çan, kristal sesleri herkese ---------- */
  { const NH = A.net.hook, RR = new Map();
    const rdOut = m => { try { const M = MAPS.find(q => q.on); if (M && M.ride) m.rd = [M.i, M.rideables.indexOf(M.ride.o), Math.round(M.ride.k * 1000) / 1000]; } catch (e) {} };
    const rdIn = (p, av, st, dt, here) => { try { remRide(p, st, here, dt); } catch (e) { console.warn('ağ binek', e); } };
    if (Array.isArray(NH.outs)) { NH.outs.push(rdOut); NH.avs.push(rdIn); }   // 🌐 eşyalar modülü kendi kancasını sonradan kursa da ezilmez
    else { const o0 = NH.out; NH.out = m => { if (o0) o0(m); rdOut(m); }; const a0 = NH.av; NH.av = (p, av, st, dt, here) => { if (a0) a0(p, av, st, dt, here); rdIn(p, av, st, dt, here); }; }
    function drop(id) { const r = RR.get(id); if (r && r.obj && r.obj.parent) r.obj.parent.remove(r.obj); RR.delete(id); }
    function remRide(p, st, here, dt) { const rd = here && Array.isArray(st.rd) ? st.rd : null, M = rd && MAPS[rd[0]], o = M && M.on && M.rideables[rd[1]]; let r = RR.get(p.id);
      if (!o) { if (r) drop(p.id); return; } if (!r || r.o !== o) { drop(p.id); const c = o.obj.clone(true); M.g.add(c); r = { o, obj: c, k: rd[2], seen: 0 }; RR.set(p.id, r); } r.seen = performance.now(); r.k = lerp(r.k, rd[2], Math.min(1, dt * 8)); place(M, Object.assign({}, o, { obj: r.obj }), r.k); }
    setInterval(() => { const now = performance.now(); for (const [id, r] of RR) if (now - r.seen > 3000 || !r.obj.parent || !r.obj.parent.parent) drop(id); }, 1500);
    H.NEVH.hb = a => { const M = MAPS[a[0]]; if (M && M.on && M.ring) M.ring(M, true); };
    H.NEVH.kc = a => { const M = MAPS[a[0]], c = M && M.on && M.crys && M.crys[a[1]]; if (c) { const d = Math.hypot(c.x + M.cx - A.pos.x, c.z + M.cz - A.pos.z), k = Math.max(0, 1 - d / 40); if (k > .03) try { H.beep(c.f, c.f, 1.4, 'sine', .05 * k); H.beep(c.f * 2.01, c.f * 2, .9, 'sine', .02 * k); } catch (e) {} } }; }

  // 🧱 yardımcılar: bina / nesne parçaları (tek çizimde birleşir)
  const BOX = (w, h, d) => new T.BoxGeometry(w, h, d);
  function solid(M, parts, mat, opt = {}) { if (!parts.length) return null; const m = new T.Mesh(mergeP(parts), mat || vcMat('solid', { roughness: .85 })); m.castShadow = opt.cast !== false; m.receiveShadow = true; M.g.add(m); return m; }
  const boxOb = (M, x, z, hx, hz, y0, top, stand = true) => { const o = { box: true, x: M.cx + x, z: M.cz + z, hx, hz, h: top, top, stand, pass: false }; M.obs.push(o); return o; };
  const cylOb = (M, x, z, r, top, stand = false) => { const o = { x: M.cx + x, z: M.cz + z, r, h: top, top, stand, pass: false }; M.obs.push(o); return o; };
  const glowMat = (c, k = 2) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .4 });
  function pick(R, a) { return a[(R() * a.length) | 0]; }
  // 🌲 dağıtıcı: alanda rastgele noktalar (koşul sağlanana kadar)
  function spots(M, n, seed, ok, rmin = 0, rmax = 300) { const R = rng(seed), out = []; let tries = 0; while (out.length < n && tries++ < n * 30) { const a = R() * TAU, d = rmin + Math.sqrt(R()) * (rmax - rmin), x = Math.cos(a) * d, z = Math.sin(a) * d, y = hAt(M, x, z); if (ok && !ok(x, z, y, R)) continue; out.push({ x, z, y, s: 1, ry: R() * TAU, R }); } return out; }
  // 🗺️ dış halka (4 kat büyüyen alan): eşit dağılım + hücrelere bölünmüş çizim (uzaktaki hücreler gizlenir → akıcı)
  function band(M, n, seed, ok, rmin, rmax) { rmin = rmin ?? M.r0 * .85; rmax = rmax ?? M.R4 * .97; const R = rng(seed), out = [], a2 = rmin * rmin, b2 = rmax * rmax; let tries = 0;
    while (out.length < n && tries++ < n * 30) { const a = R() * TAU, d = Math.sqrt(a2 + R() * (b2 - a2)), x = Math.cos(a) * d, z = Math.sin(a) * d, y = hAt(M, x, z); if (ok && !ok(x, z, y, R)) continue; out.push({ x, z, y, s: 1, ry: R() * TAU, R }); } return out; }
  const groups = (list, cell) => { const m = new Map(); for (const t of list) { const k = Math.floor(t.x / cell) * 4096 + Math.floor(t.z / cell); let L = m.get(k); if (!L) m.set(k, L = []); L.push(t); } return [...m.values()]; };
  function cellAdd(M, objs, L, vis) { let x = 0, z = 0; for (const t of L) { x += t.x; z += t.z; } x /= L.length; z /= L.length; let r = 0; for (const t of L) r = Math.max(r, Math.hypot(t.x - x, t.z - z)); for (const o of objs) if (o) M.cells.push({ o, x, z, r, vis }); }
  function cellTufts(M, kind, list, size, vis = 240) { for (const L of groups(list, 130)) cellAdd(M, [tufts(M, kind, L, size)], L, vis); }
  function cellScatter(M, geo, mat, list, obsR = 0, vis = 420) { const out = []; for (const L of groups(list, 200)) { const im = scatter(M, geo, mat, L, obsR); cellAdd(M, [im], L, vis); out.push([im, L]); } return out; }
  function cellForest(M, kind, list, opt = {}, vis) { for (const L of groups(list, 240)) { const n0 = M.g.children.length, l0 = M.leaves.length; forest(M, kind, L, Object.assign({ maxObs: 3800 }, opt)); cellAdd(M, M.g.children.slice(n0), L, vis || M.treeVis || 1e9); } }
  function cellSolid(M, list, mk, vis = 700, cell = 260) { for (const L of groups(list, cell)) { const n0 = M.g.children.length; mk(L); cellAdd(M, M.g.children.slice(n0), L, vis); } }
  const CT = { t: 0 };
  function cellsTick(M, dt) { if ((CT.t -= dt) > 0 || !M.cells.length) return; CT.t = .3; const lx = A.pos.x - M.cx, lz = A.pos.z - M.cz; for (const c of M.cells) c.o.visible = Math.hypot(lx - c.x, lz - c.z) - c.r < c.vis; }
  const slopeAt = (M, x, z) => { const e = 1.5; return Math.hypot(hAt(M, x + e, z) - hAt(M, x - e, z), hAt(M, x, z + e) - hAt(M, x, z - e)) / (2 * e); };

  /* =================== 🏔️ 1) KARLI DAĞLAR =================== */
  defMap({ key: 'h_dag', icon: '🏔️', name: 'Karlı Dağlar', r: 238, spawn: [-8, 40, PI],
    area: { bg: 0xc3d1e2, fog: [90, 760], sky: 0xeaf1fb, gnd: 0xb9c7d6, sunC: 0xfff1e0, sunI: 1.9, cloud: .5, sunDir: [.45, .42, .35] },
    envC: [0x8fb0d8, 0xe6edf6, 0xdfe6ee], snd: [['noise', .03, 340]],
    welcome: 'Karlı Dağlar: teleferikle zirveye çık, donmuş gölde kay; dağ evlerinin bacaları tütüyor.',
    lake: [72, 52, 46], vil: [-22, 82], lakes: [[72, 52, 46], [-430, 250, 58], [360, -380, 44], [-180, -560, 36]], vils: [[-22, 82], [470, 300], [-560, -210]],
    h(x, z) { const d = Math.hypot(x, z); let h = 12 + fbm(x * .008, z * .008, 4, 1) * 8;
      h += sst(-40, -232, z) * 58 * (1 - sst(38, 95, Math.abs(x))) * (1 - sst(-300, -430, z));   // ⛷️ kayak yamacı (kuzey)
      let hill = sst(260, 420, d) * ridged(x * .005, z * .005, 5, 5) * 95 * sst(.36, .62, vn(x * .0028, z * .0028, 6));   // ⛰️ dış halka: yeni tepeler, aralarında vadiler
      if (hill > 0) { for (const [lx, lz, lr] of this.lakes) hill *= sst(lr + 15, lr + 150, Math.hypot(x - lx, z - lz)); for (const [vx, vz] of this.vils) hill *= sst(60, 180, Math.hypot(x - vx, z - vz)); }
      h += hill + sst(879, 1104, d) * (70 + ridged(x * .004, z * .004, 5, 2) * 200);   // 🏔️ çevredeki zirveler (artık 4 kat uzakta)
      for (const [lx, lz, lr] of this.lakes) { const dl = Math.hypot(x - lx, z - lz); if (dl < lr + 10) h = lerp(11, h, sst(lr - 6, lr + 10, dl)); }
      for (const [vx, vz] of this.vils) { const dv = Math.hypot(x - vx, z - vz); if (dv < 70) h = lerp(13.2, h, sst(45, 70, dv)); } return h; },
    build(M) {
      const D = this; terrain(M, { S: 920, N: 150, tex: 'snow', tile: 5, ns: .7, rough: .82, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const rock = sst(.8, .64, ny) * (y > 13 ? 1 : .3), n = fbm(x * .05, z * .05, 3, 3); c.setRGB(.9 + n * .06, .93 + n * .05, .98); c.lerp(new T.Color(.33 + n * .12, .32 + n * .1, .33 + n * .08), rock); } });
      // 🧊 donmuş göl
      const [lx, lz, lr] = D.lake; const ice = new T.Mesh(new T.CircleGeometry(lr + 4, 64).rotateX(-PI / 2), new T.MeshPhysicalMaterial({ color: 0xc6dfee, roughness: .1, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMap: M.env, envMapIntensity: 1.2, normalMap: detail('snow').nrm, normalScale: new T.Vector2(.15, .15) }));
      ice.position.set(lx, 11.08, lz); ice.receiveShadow = true; M.g.add(ice);
      for (const [ax, az, ar] of D.lakes.slice(1)) { const m2 = new T.Mesh(new T.CircleGeometry(ar + 4, 64).rotateX(-PI / 2), ice.material); m2.position.set(ax, 11.08, az); m2.receiveShadow = true; M.g.add(m2); }
      // 🌲 karlı çamlar
      const R = rng(11), tl = spots(M, 460, 3, (x, z, y) => Math.hypot(x - lx, z - lz) > lr + 8 && Math.hypot(x - D.vil[0], z - D.vil[1]) > 52 && (Math.abs(x) > 44 || z > -30) && y < 140 && slopeAt(M, x, z) < .75, 18, 330);
      tl.forEach(t => { t.s = .75 + R() * .95; }); forest(M, 'pinesnow', tl, { var: 3, r: .32, oh: 7, maxObs: 260 });
      // 🏠 dağ evleri (taş temel, ahşap duvar, karlı çatı, tüten baca)
      const wood = [], glow = [], P = []; M.chim = [];
      const homes = [[-48, 60, 0], [-22, 52, 0], [4, 64, PI / 2], [-52, 98, PI / 2], [-24, 108, PI], [6, 96, PI]];
      for (const [vx, vz] of D.vils.slice(1)) homes.push([vx - 16, vz - 8, 0], [vx + 10, vz - 15, PI / 2], [vx - 6, vz + 16, PI], [vx + 17, vz + 8, -PI / 2]);   // 🏘️ dış halkada iki yeni köy
      for (const [hx, hz, ry] of homes) { const y = hAt(M, hx, hz) - .3, w = 7, d = 9, hh = 4.2, ca = Math.cos(ry), sa = Math.sin(ry), W = (lx2, ly, lz2) => [hx + lx2 * ca + lz2 * sa, y + ly, hz - lx2 * sa + lz2 * ca];
        const add = (g, col, lx2, ly, lz2, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const [X0, Y0, Z0] = W(lx2, ly, lz2); P.push(part(g, col, X0, Y0, Z0, rx, ry, rz, sx, sy, sz)); };
        add(BOX(w + .4, 1, d + .4), 0x7d7f84, 0, .5, 0); add(BOX(w, hh, d), 0x6b4a2f, 0, 1 + hh / 2, 0);
        for (const s of [-1, 1]) { add(BOX(w / 2 / Math.cos(.62) + .9, .35, d + 1.4), 0x4a3528, s * w / 4, 1 + hh + Math.tan(.62) * w / 4, 0, 0, -s * .62); add(BOX(w / 2 / Math.cos(.62) + .9, .28, d + 1.5), 0xf4f7fb, s * w / 4 - s * .06, 1 + hh + Math.tan(.62) * w / 4 + .3, 0, 0, -s * .62); }
        for (const s of [-1, 1]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-w / 2, 0, 0, w / 2, 0, 0, 0, Math.tan(.62) * w / 2, 0]), 3)); g.computeVertexNormals(); add(g, 0x5d4129, 0, 1 + hh, s * d / 2); add(g.clone().rotateY(PI), 0x5d4129, 0, 1 + hh, s * d / 2); }
        add(BOX(1, 3.2, 1), 0x6f6a66, w * .25, 1 + hh + 2.2, -d * .2); add(BOX(1.3, .25, 1.3), 0xeef2f6, w * .25, 1 + hh + 3.85, -d * .2);
        add(BOX(1.3, 2.3, .15), 0x3a2618, 0, 2.15, d / 2 + .03);
        for (const [wx, wz, wr] of [[-2, d / 2 + .05, 0], [2, d / 2 + .05, 0], [w / 2 + .05, 1.5, PI / 2], [-w / 2 - .05, -1.5, PI / 2]]) { const [X0, Y0, Z0] = W(wx, 3, wz); glow.push(part(BOX(1.2, 1.2, .1), 0xffc67a, X0, Y0, Z0, 0, ry + wr)); P.push(part(BOX(1.45, 1.45, .08), 0x2b1d12, ...W(wx * 1.0, 3, wz * .99), 0, ry + wr)); }
        { const [X0, Y0, Z0] = W(w * .25, 1 + hh + 4.1, -d * .2); M.chim.push(V3(X0, Y0, Z0)); }
        const hx2 = Math.abs(ca) > .5 ? w / 2 + .3 : d / 2 + .3, hz2 = Math.abs(ca) > .5 ? d / 2 + .3 : w / 2 + .3; boxOb(M, hx, hz, hx2, hz2, y, y + 1 + hh + Math.tan(.62) * w / 2, true); }
      solid(M, P, vcMat('dagEv', { roughness: .88, map: detail('wood').map })); const gm = new T.Mesh(mergeP(glow), glowMat(0xffb35a, 1.6)); M.g.add(gm);
      // 🌲 dış halka: kümeler halinde karlı çam ormanları
      { const okO = (x, z, y) => !D.lakes.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 8) && !D.vils.some(([a, b]) => Math.hypot(x - a, z - b) < 55) && y < 150 && slopeAt(M, x, z) < .75 && vn(x * .006, z * .006, 9) > .4;
        const to = band(M, Math.round(950 * Math.max(.45, QK())), 33, okO); to.forEach(t => { t.s = .75 + R() * .95; }); cellForest(M, 'pinesnow', to, { var: 3, r: .32, oh: 7 }); }
      // ⛄ kardan adam
      { const x = -10, z = 70, y = hAt(M, x, z); solid(M, [part(new T.SphereGeometry(.9, 18, 14), 0xf2f5f9, x, y + .8, z), part(new T.SphereGeometry(.65, 16, 12), 0xf2f5f9, x, y + 2.1, z), part(new T.SphereGeometry(.45, 14, 10), 0xf2f5f9, x, y + 3.05, z), part(new T.ConeGeometry(.08, .5, 8), 0xff7a1a, x, y + 3.05, z + .62, PI / 2), part(new T.SphereGeometry(.06, 6, 5), 0x111111, x + .15, y + 3.2, z + .4), part(new T.SphereGeometry(.06, 6, 5), 0x111111, x - .15, y + 3.2, z + .4), part(new T.TorusGeometry(.5, .1, 6, 16), 0xc0392b, x, y + 2.7, z, PI / 2), part(new T.CylinderGeometry(.03, .03, 1.3, 5), 0x4a3526, x + .9, y + 2.3, z, 0, 0, 1), part(new T.CylinderGeometry(.03, .03, 1.3, 5), 0x4a3526, x - .9, y + 2.3, z, 0, 0, -1), part(new T.CylinderGeometry(.32, .32, .5, 12), 0x222222, x, y + 3.6, z), part(new T.CylinderGeometry(.5, .5, .05, 14), 0x222222, x, y + 3.36, z)]); cylOb(M, x, z, .9, y + 3.5); }
      // 🚡 teleferik: iki istasyon, direkler, halat, dönen sandalyeler
      const bz = -46, tz = -208, by = hAt(M, 0, bz), ty = hAt(M, 0, tz), cab = z => hAt(M, 0, z) + 9 - Math.sin(clamp((z - bz) / (tz - bz), 0, 1) * PI * 6) * .6, SP = [];
      const st = (z, y, s) => { SP.push(part(BOX(10, .5, 7), 0x6f6f72, 0, y + .25, z), part(BOX(10, .4, 7.4), 0xf0f3f7, 0, y + 6.3, z)); for (const [px, pz] of [[-4.5, -3], [4.5, -3], [-4.5, 3], [4.5, 3]]) SP.push(part(BOX(.4, 6, .4), 0x3b4a5c, px, y + 3.2, z + pz)); SP.push(part(new T.CylinderGeometry(2.6, 2.6, .5, 24), 0x2c3e50, 0, y + 6.8, z + s * 2)); boxOb(M, 0, z, 5, 3.5, y, y + .5, true); };
      st(bz, by, -1); st(tz, ty, 1);
      for (let z = bz - 30; z > tz + 20; z -= 30) { const y = hAt(M, 0, z); SP.push(part(new T.CylinderGeometry(.35, .5, 11, 10), 0x3b4a5c, 0, y + 5.5, z), part(BOX(8, .4, .6), 0x3b4a5c, 0, y + 10.8, z)); cylOb(M, 0, z, .6, y + 11); }
      solid(M, SP, vcMat('lift', { roughness: .5, metalness: .4 }));
      const cpts = []; for (let k = 0; k <= 24; k++) { const z = bz + (tz - bz) * k / 24; cpts.push(V3(3, k === 0 ? by + 6.8 : k === 24 ? ty + 6.8 : cab(z) + 1.6, z)); }
      const cp2 = cpts.map(p => V3(-3, p.y, p.z)); const cab1 = new T.CatmullRomCurve3(cpts), cab2 = new T.CatmullRomCurve3(cp2);
      for (const c of [cab1, cab2]) { const tb = new T.Mesh(new T.TubeGeometry(c, 120, .05, 5), new T.MeshStandardMaterial({ color: 0x222222, roughness: .5, metalness: .6 })); M.g.add(tb); }
      const chairG = mergeP([part(BOX(.08, 1.7, .08), 0x2c3e50, 0, -.85, 0), part(BOX(1.4, .1, .6), 0x3b6fb6, 0, -1.7, .05), part(BOX(1.4, .6, .08), 0x3b6fb6, 0, -1.4, -.25), part(BOX(1.4, .06, .06), 0x2c3e50, 0, -1.15, .5)]);
      const chM = vcMat('chair', { roughness: .4, metalness: .3 }); M.chairs = []; for (let k = 0; k < 14; k++) { const m = new T.Mesh(chairG, chM); m.castShadow = true; M.g.add(m); M.chairs.push({ m, k: k / 14 }); } M.cab = [cab1, cab2];
      const mkChair = () => { const g = new T.Group(); const m = new T.Mesh(chairG, chM); m.position.y = 1.7; m.castShadow = true; g.add(m); M.g.add(g); return g; };
      const up = new T.CatmullRomCurve3([V3(3, by + .55, bz + 2), ...cpts.slice(1, -1).map(p => V3(3, p.y - 1.15, p.z)), V3(3, ty + .55, tz - 2)]);
      const dn = new T.CatmullRomCurve3(up.points.map(p => V3(-3, p.y, p.z)).reverse());
      rideable(M, { obj: mkChair(), curve: up, dur: 42, icon: '🚡', label: 'Teleferiğe bin (zirveye)', go: 'Zirveye çıkıyoruz!', done: 'Zirvedesin! Aşağı kayarak inebilirsin.', seat: V3(0, .05, .1), near: 3.6, pitch: false });
      rideable(M, { obj: mkChair(), curve: dn, dur: 42, icon: '🚡', label: 'Teleferikle aşağı in', go: 'Aşağı iniyoruz!', done: 'Köydesin.', seat: V3(0, .05, .1), near: 3.6, pitch: false });
      airy(M, { n: 2400, color: 0xffffff, size: .11, vy: -1.3, dr: .6, sw: .9, h: 30, box: 60, op: .95 });
      M.iceV = V3(); },
    tick(M, dt) { for (const c of M.chairs) { c.k = (c.k + dt / 70) % 1; const up = c.k < .5, k = up ? c.k * 2 : (c.k - .5) * 2, cv = M.cab[up ? 0 : 1], p = cv.getPointAt(up ? k : 1 - k); c.m.position.copy(p); }
      M.smT = (M.smT || 0) - dt; if (M.smT <= 0) { M.smT = .22; for (const c of M.chim) if (Math.random() < .7 && Math.abs(A.pos.x - M.cx - c.x) + Math.abs(A.pos.z - M.cz - c.z) < 320) A.spawnDust(M.cx + c.x, c.y, M.cz + c.z, .25, 1.4, .5, .2, 0x9c9ea4); }
      const p = A.pos, onIce = A.onGround && p.y < 11.6 && this.lakes.some(([lx, lz, lr]) => Math.hypot(p.x - M.cx - lx, p.z - M.cz - lz) < lr);   // ⛸️ buzda kayarsın
      if (onIce) { M.iceV.lerp(tv.set(A.vel.x, 0, A.vel.z), 1 - Math.exp(-dt * 1.1)); A.vel.x = M.iceV.x; A.vel.z = M.iceV.z; } else M.iceV.set(A.vel.x, 0, A.vel.z); } });

  /* =================== 🌋 2) VOLKAN ADASI =================== */
  defMap({ key: 'h_volkan', icon: '🌋', name: 'Volkan Adası', r: 262, spawn: [110, 190, -2.62],
    area: { bg: 0xb59a88, fog: [80, 820], sky: 0xd9bba4, gnd: 0x3a2e2a, sunC: 0xffd0a0, sunI: 1.7, cloud: .6, sunDir: [.5, .35, .2] },
    envC: [0x8a7a72, 0xd8b8a0, 0x2a2624], snd: [['noise', .028, 780], ['noise', .022, 95]],
    welcome: 'Volkan Adası: kara kumlu sahil, akan lav (yaklaşma, sıcak!), tüten krater. Arada bir püskürür!',
    lavaA: .55, lavaEnd: 250, seaY: 6,
    cones: [[-430, 300, 150, 55], [400, -420, 120, 42], [-160, -600, 100, 34], [560, 300, 85, 28]],   // 🌋 dış halkada küçük cüruf konileri
    h(x, z) { const d = Math.hypot(x, z), rr = d / (860 + (vn(x * .004, z * .004, 5) - .5) * 230 + (vn(x * .016, z * .016, 7) - .5) * 50), land = 1 - sst(.84, 1.06, rr);   // 🏝️ ada artık 3,5 kat büyük
      let h = 6 - (1 - land) * 4.6; if (land > 0) { let L = 6.4 + land * (2.5 + fbm(x * .02, z * .02, 4, 6) * 5 + sst(300, 460, d) * fbm(x * .008, z * .008, 4, 16) * 16); { const cone = Math.pow(Math.max(0, 1 - d / 215), 1.55); L += cone * 108 * (1 + (ridged(Math.atan2(z, x) * 6, d * .02, 3, 15) - .5) * .12 * sst(30, 90, d)); } if (d < 32) L -= (1 - (d / 32) ** 2) * 30;
        for (const [cx, cz, cr, ch] of this.cones) { const dc = Math.hypot(x - cx, z - cz); if (dc < cr) { L += Math.pow(1 - dc / cr, 1.4) * ch; if (dc < cr * .2) L -= (1 - (dc / (cr * .2)) ** 2) * ch * .28; } }
        h = lerp(h, L, land); }
      const a = Math.atan2(z, x), da = Math.atan2(Math.sin(a - this.lavaA - Math.sin(d * .03) * .12), Math.cos(a - this.lavaA - Math.sin(d * .03) * .12)) * d; if (d > 30 && d < this.lavaEnd && Math.abs(da) < 5) h -= (1 - (da / 5) ** 2) * 1.6; return h; },
    build(M) {
      const D = this; { let e = 250; for (let d = 255; d < 1150; d += 5) { const a = D.lavaA + Math.sin(d * .03) * .12; if (D.h(Math.cos(a) * d, Math.sin(a) * d) < 6.5) { e = d; break; } } D.lavaEnd = e; }   // 🔥 lav nehri yeni kıyıya kadar akar
      terrain(M, { S: 1000, N: 170, tex: 'soil', tile: 5, ns: 1.3, rough: .92, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .04, z * .04, 3, 7), d = Math.hypot(x, z); c.setRGB(.13 + n * .07, .12 + n * .06, .12 + n * .05); if (y < 8.6) c.setRGB(.06 + n * .03, .058 + n * .03, .062 + n * .03); if (y < 5.9) c.setRGB(.16, .15, .15);
          const veg = sst(.5, .68, fbm(x * .018, z * .018, 4, 8)) * sst(9, 14, y) * (1 - sst(150, 120, 240 - d)) * sst(.6, .9, ny); c.lerp(new T.Color(.2 + n * .08, .3 + n * .1, .12), veg * .85); if (d < 40 && y > 70) c.lerp(new T.Color(.35, .22, .14), .5);
          const veg2 = sst(.42, .62, fbm(x * .012, z * .012, 4, 17)) * sst(7.6, 9.8, y) * sst(300, 430, d) * sst(.72, .9, ny) * (1 - sst(30, 46, y)); if (veg2 > 0) c.lerp(new T.Color(.17 + n * .08, .32 + n * .1, .1), veg2 * .9); } });
      water(M, { S: 3200, y: 6, color: 0x1b5262, op: .9, ns: .6 }); shore(M, null, 6);
      // 🔥 lav nehri (akan doku) + krater gölü
      const lt = canvasTex(256, 256, (g, W, Hh) => { g.fillStyle = '#1a0b06'; g.fillRect(0, 0, W, Hh); const R = rng(5); for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * Hh; g.strokeStyle = `rgba(255,${120 + R() * 110 | 0},${20 + R() * 40 | 0},${.6 + R() * .4})`; g.lineWidth = 1 + R() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + (R() - .5) * 60, y + k * 14); g.stroke(); } const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(255,90,10,.25)'); gr.addColorStop(.5, 'rgba(255,170,40,.35)'); gr.addColorStop(1, 'rgba(255,90,10,.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); });
      lt.repeat.set(1, 8); const lm = new T.MeshStandardMaterial({ color: 0x2a1208, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 2.4, roughness: .7, map: lt }); M.lavaT = lt;
      const pts = []; for (let d = 30; d <= D.lavaEnd + 2; d += 5) { const a = D.lavaA + Math.sin(d * .03) * .12; pts.push(V3(Math.cos(a) * d, 0, Math.sin(a) * d)); } M.lava = pts;
      const pos = [], uv = [], idx = []; pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r0 = pts[Math.max(i - 1, 0)]; tv.subVectors(q, r0).setY(0).normalize(); const sx = -tv.z, sz = tv.x, w = 3.6 + Math.sin(i * .7) * .8; for (const s of [-1, 1]) { const x = p.x + sx * w * s, z = p.z + sz * w * s; pos.push(x, hAt(M, x, z) + .35, z); uv.push(s < 0 ? 0 : 1, i / 6); } if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } p.y = hAt(M, p.x, p.z) + .35; });
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); lg.setIndex(idx); lg.computeVertexNormals(); M.g.add(new T.Mesh(lg, lm));
      const cy = hAt(M, 0, 0); M.craterY = cy + 2.2; const pool = new T.Mesh(new T.CircleGeometry(24, 40).rotateX(-PI / 2), lm); pool.position.y = M.craterY; M.g.add(pool);
      const L = new T.PointLight(0xff6a20, 4, 160, 1.6); L.position.set(0, M.craterY + 8, 0); M.g.add(L); M.lights.push(L); M.cl = L;
      // 🌴 sahil palmiyeleri, bazalt kayalar, buhar delikleri
      const R = rng(21), pl = spots(M, 120, 9, (x, z, y) => y > 6.5 && y < 10.5 && slopeAt(M, x, z) < .4, 150, 280); pl.forEach(t => { t.s = .9 + R() * .45; t.tilt = (R() - .5) * .3; }); forest(M, 'palm', pl, { var: 3, r: .28, oh: 6 });
      const rk = spots(M, 170, 13, (x, z, y) => y > 6.2 && Math.hypot(x, z) > 40, 30, 280); rk.forEach(t => { t.s = .5 + R() * R() * 3.2; t.sy = .6 + R() * .4; t.y -= .2 * t.s; t.rx = R(); });
      { const im = scatter(M, rockGeo(3, 1), new T.MeshStandardMaterial({ roughness: .95, flatShading: true, map: detail('rock').map }), rk, .8); const cc = new T.Color(); for (let i = 0; i < rk.length; i++) { cc.setRGB(.16 + R() * .06, .14 + R() * .05, .13 + R() * .05); im.setColorAt(i, cc); } }
      M.vents = spots(M, 10, 31, (x, z, y) => y > 18 && y < 60, 60, 190).map(t => V3(t.x, t.y, t.z));
      // 🌴 dış halka: yeşil ovalar, kıyı palmiyeleri, orman, bazalt kayalar, cüruf konilerinde buhar
      { const nearCone = (x, z, k) => D.cones.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * k), lavaOk = (x, z) => { const d = Math.hypot(x, z), a = Math.atan2(z, x), da = Math.atan2(Math.sin(a - D.lavaA - Math.sin(d * .03) * .12), Math.cos(a - D.lavaA - Math.sin(d * .03) * .12)) * d; return Math.abs(da) > 9; };
        const pb = band(M, Math.round(900 * Math.max(.45, QK())), 34, (x, z, y) => y > 6.5 && y < 10.8 && slopeAt(M, x, z) < .4 && lavaOk(x, z), 300); pb.forEach(t => { t.s = .9 + R() * .45; t.tilt = (R() - .5) * .3; }); cellForest(M, 'palm', pb, { var: 3, r: .28, oh: 6 });
        const green = (x, z, y) => y > 9 && y < 30 && slopeAt(M, x, z) < .5 && fbm(x * .012, z * .012, 4, 17) > .5 && lavaOk(x, z) && !nearCone(x, z, .7);
        const jb = band(M, Math.round(700 * Math.max(.45, QK())), 35, green, 300); jb.forEach(t => { t.s = .8 + R() * .5; }); cellForest(M, 'broad', jb, { var: 2, r: .35, oh: 5, tint: [.27, .08, .4, .8] });
        cellTufts(M, 'grass', band(M, Math.round(9000 * QK()), 36, green, 300).map(t => Object.assign(t, { s: .8 + R() * .7 })), 1.1);
        const rb = band(M, 650, 37, (x, z, y) => y > 6.2 && lavaOk(x, z), 260); rb.forEach(t => { t.s = .5 + R() * R() * 3.4; t.sy = .6 + R() * .4; t.y -= .2 * t.s; t.rx = R(); });
        const rg = rockGeo(3, 1), rmat = new T.MeshStandardMaterial({ roughness: .95, flatShading: true, map: detail('rock').map }), cc = new T.Color();
        for (const [im, L] of cellScatter(M, rg, rmat, rb, .8, 600)) { for (let i = 0; i < L.length; i++) { cc.setRGB(.16 + R() * .06, .14 + R() * .05, .13 + R() * .05); im.setColorAt(i, cc); } }
        for (const [cx, cz, cr] of D.cones) for (let k = 0; k < 4; k++) { const a = R() * TAU, r = cr * (.2 + R() * .35), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; M.vents.push(V3(x, hAt(M, x, z), z)); } }
      // 💨 krater dumanı
      M.smoke = []; const sm = new T.SpriteMaterial({ map: dotTex(), color: 0x4e4844, transparent: true, opacity: .55, depthWrite: false }); for (let i = 0; i < 18; i++) { const s = new T.Sprite(sm.clone()); s.userData.k = i / 18; M.g.add(s); M.smoke.push(s); }
      M.bombs = []; M.erT = 18;
      airy(M, { n: 1000, color: 0x6a6460, size: .07, vy: -.45, dr: .5, h: 26, box: 60, op: .7 }); },
    tick(M, dt) { M.lavaT.offset.y -= dt * .05; M.cl.intensity = 4 + Math.sin(M.t * 7) * .7 + Math.sin(M.t * 13) * .4;
      for (const s of M.smoke) { s.userData.k = (s.userData.k + dt / 26) % 1; const k = s.userData.k; s.position.set(Math.sin(k * 5 + s.id) * 6 + k * 40, M.craterY + k * 140, Math.cos(k * 4) * 6 + k * 18); s.scale.setScalar(14 + k * 70); s.material.opacity = .5 * (1 - k) * sst(0, .08, k); }
      M.vT = (M.vT || 0) - dt; if (M.vT <= 0) { M.vT = .3; for (const v of M.vents) if (Math.random() < .5 && Math.abs(A.pos.x - M.cx - v.x) + Math.abs(A.pos.z - M.cz - v.z) < 360) A.spawnDust(M.cx + v.x, v.y + .3, M.cz + v.z, .4, 2.2, .2, 0, 0xe8e8e8); }
      const p = A.pos, lx = p.x - M.cx, lz = p.z - M.cz;   // 🔥 lava değersen seni fırlatır (zarar yok)
      if ((M.hotT = (M.hotT || 0) - dt) <= 0) { let hot = Math.hypot(lx, lz) < 24 && p.y < M.craterY + 1.5; if (!hot) for (const q of M.lava) if (Math.abs(q.x - lx) < 4.6 && Math.abs(q.z - lz) < 4.6 && Math.hypot(q.x - lx, q.z - lz) < 4.2 && p.y < q.y + 1.2) { hot = true; break; }
        if (hot) { M.hotT = .6; A.vy = 11; A.onGround = false; const d = Math.hypot(lx, lz) || 1, a = Math.atan2(lz, lx) - this.lavaA; A.vel.x = lx / d * 4 + -Math.sin(this.lavaA) * Math.sign(Math.sin(a)) * 7; A.vel.z = lz / d * 4 + Math.cos(this.lavaA) * Math.sign(Math.sin(a)) * 7; msg('🔥 ' + tr('Çok sıcak! Lavdan uzak dur'), 1.2); try { H.hiss(.4, .2, 600, .6); } catch (e) {} } }
      const slot = Math.floor(Date.now() / 32000); if (M.slot == null) M.slot = slot; if (slot !== M.slot) { M.slot = slot; const SR = rng(slot % 2000000 + 11);   // 🌋 püskürme saati herkeste aynı (çok oyunculuda birlikte görülür)
        const near = Math.hypot(lx, lz) < 420; if (near) { try { H.beep(48, 28, 3, 'sawtooth', .22); H.hiss(2.5, .3, 220, .4); } catch (e) {} A.shake = Math.max(A.shake || 0, .3); msg('🌋 ' + tr('Volkan püskürüyor!'), 2); }
        for (let i = 0; i < 14; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(.6 + SR() * .9, 1), new T.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xff5a10, emissiveIntensity: 2.5, roughness: .8 })); m.position.set(0, M.craterY + 4, 0); const a = SR() * TAU, sp = 14 + SR() * 22; M.bombs.push({ m, v: V3(Math.cos(a) * sp * .5, 26 + SR() * 22, Math.sin(a) * sp * .5) }); M.g.add(m); } }
      for (let i = M.bombs.length - 1; i >= 0; i--) { const b = M.bombs[i]; b.v.y -= 20 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 3; if (Math.random() < .5) A.spawnDust(M.cx + b.m.position.x, b.m.position.y, M.cz + b.m.position.z, .2, .5, 0, 0, 0x5a4a44);
        const gy = Math.max(6, hAt(M, b.m.position.x, b.m.position.z)); if (b.m.position.y < gy) { for (let k = 0; k < 6; k++) A.spawnDust(M.cx + b.m.position.x, gy + .3, M.cz + b.m.position.z, 1, 2, 0, 0, gy <= 6.01 ? 0xffffff : 0x3a3330); M.g.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); M.bombs.splice(i, 1); } } } });

  { const M = MAPS.find(m => m.key === 'h_volkan'), a = Math.atan2(190, 110); for (let d = 300; d < 1150; d += 4) if (M.h(Math.cos(a) * d, Math.sin(a) * d) < 7.4) { M.spawn = [Math.cos(a) * (d - 16), Math.sin(a) * (d - 16), M.spawn[2]]; break; } }   // 🏖️ giriş yine kara kumlu sahilde (ada büyüdü)
  /* =================== 🏜️ 3) KIZIL KANYON =================== */
  const xc = z => Math.sin(z * .007) * 55 + Math.sin(z * .019 + 1) * 14;
  defMap({ key: 'h_kanyon', icon: '🏜️', name: 'Kızıl Kanyon', r: 238, spawn: [xc(30) + 22, 30, PI],
    area: { bg: 0xe3c7a4, fog: [150, 1100], sky: 0xb8d4ee, gnd: 0x9a5a3a, sunC: 0xffdcae, sunI: 2.1, cloud: .18, sunDir: [.65, .28, .2] },
    envC: [0x7fa8d8, 0xf0d8b8, 0x8a4a30], snd: [['noise', .02, 620], ['noise', .012, 1700]],
    welcome: 'Kızıl Kanyon: katman katman kırmızı kayalar, doğal kemer, kaktüsler; rüzgâr çalı toplarını yuvarlıyor.',
    h(x, z) { const dx = Math.abs(x - xc(z)) + (fbm(x * .02, z * .02, 3, 9) - .5) * 26; let h = 14 + fbm(x * .03, z * .03, 3, 10) * 1.6;
      if (dx < 9) h -= (1 - (dx / 9) ** 2) * 3.4; const q = (a, b) => sst(a, b, dx); h += 26 * q(40, 58) + 28 * q(96, 116) + 34 * q(168, 196) + ridged(x * .006, z * .006, 4, 11) * 8 * q(60, 200);
      const pl = q(215, 270); if (pl > 0) h += pl * (sst(.53, .585, vn(x * .005, z * .005, 18)) * 48 + (fbm(x * .01, z * .01, 3, 19) - .5) * 10 - sst(.63, .69, vn(x * .004 + 7, z * .004, 20)) * 34);   // 🏜️ yaylada masa tepeler ve kuru dereler
      return h; },
    build(M) {
      const D = this; terrain(M, { S: 940, N: 165, tex: 'rock', tile: 7, ns: 1.25, rough: .93, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .03, z * .03, 3, 12), b = Math.sin(y * .55 + n * 2.2) * .5 + .5, b2 = Math.sin(y * 2.1 + n) * .5 + .5; c.setHSL(.035 + b * .025, .5 + b2 * .12, .3 + b * .16 + n * .05);
          const dx = Math.abs(x - xc(z)); if (y < 15.6 && ny > .8) c.lerp(new T.Color(.74 + n * .06, .58 + n * .05, .42), .85); if (dx < 15 && y < 14.6) c.lerp(new T.Color(.36, .4, .22), sst(15, 9, dx) * .7); } });
      { const E = M.T.ax.X[M.T.N]; water(M, { W: 260, D: 2 * E, y: 12.55, color: 0x4b7a68, op: .86, ns: .7, sp: 3 }); }   // 💧 dere kanyon boyunca devam eder
      // 🌉 doğal kemer
      for (const [z0, sd] of [[-70, 1], [440, -1], [-560, 1], [760, 1]]) { const x0 = xc(z0) + 30 * sd, y0 = hAt(M, x0, z0); const g = new T.TorusGeometry(15, 3.6, 14, 40, PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (fbm(p.getX(i) * .2, p.getY(i) * .2 + p.getZ(i) * .3, 3, 14) - .5) * .5; const cx = p.getX(i), cy = p.getY(i); const a = Math.atan2(cy, cx); p.setXYZ(i, Math.cos(a) * 15 + (cx - Math.cos(a) * 15) * k, Math.sin(a) * 15 + (cy - Math.sin(a) * 15) * k, p.getZ(i) * k * 1.2); } g.computeVertexNormals();
        const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xa4553a, roughness: .95, map: detail('rock').map, normalMap: detail('rock').nrm })); m.position.set(x0, y0 - 1, z0); m.rotation.y = PI / 2 + .2; m.castShadow = m.receiveShadow = true; M.g.add(m);
        for (const s of [-1, 1]) cylOb(M, x0 - s * 15 * Math.sin(.2), z0 - s * 15 * Math.cos(.2), 3.8, y0 + 12); }
      // 🌵 kaktüsler, çalılar, kayalar
      const R = rng(41), floor = (x, z, y) => y < 15.8 && Math.abs(x - xc(z)) > 13 && slopeAt(M, x, z) < .3;
      const cc = spots(M, 75, 15, floor, 0, 260); cc.forEach(t => { t.s = .7 + R() * .6; }); forest(M, 'cactus', cc, { var: 3, r: .5, oh: 5 });
      // 🌵 dış halka: kanyon tabanı boyunca ve yaylada kaktüs, çalı, kaya
      { const hi = (x, z, y) => y > 60 && slopeAt(M, x, z) < .35, cb = band(M, 260, 151, floor, 230).concat(band(M, 300, 152, hi, 230)); cb.forEach(t => { t.s = .7 + R() * .6; }); cellForest(M, 'cactus', cb, { var: 3, r: .5, oh: 5 });
        cellTufts(M, 'dry', band(M, Math.round(4200 * QK()), 153, (x, z, y) => y < 16 && Math.abs(x - xc(z)) > 9.5, 230).concat(band(M, Math.round(5200 * QK()), 154, hi, 230)).map(t => Object.assign(t, { s: .7 + R() * .8 })), 1);
        const rb = band(M, 700, 155, (x, z) => Math.abs(x - xc(z)) > 11, 260); rb.forEach(t => { t.s = .5 + R() * R() * 4; t.sy = .5 + R() * .5; t.y -= .25 * t.s; t.rx = R(); });
        cellScatter(M, rockGeo(7, 1), new T.MeshStandardMaterial({ roughness: .95, flatShading: true, map: detail('rock').map, color: 0xb0623f }), rb, .7, 650); }
      tufts(M, 'dry', spots(M, Math.round(1800 * QK()), 16, (x, z, y) => y < 16 && Math.abs(x - xc(z)) > 9.5, 0, 260).map(t => Object.assign(t, { s: .7 + R() * .8 })), 1);
      const rk = spots(M, 140, 17, (x, z, y) => Math.abs(x - xc(z)) > 11, 0, 300); rk.forEach(t => { t.s = .5 + R() * R() * 4; t.sy = .5 + R() * .5; t.y -= .25 * t.s; t.rx = R(); });
      scatter(M, rockGeo(7, 1), new T.MeshStandardMaterial({ roughness: .95, flatShading: true, map: detail('rock').map, color: 0xb0623f }), rk, .7);
      // 🌾 çalı topları (rüzgârla yuvarlanır)
      const tw = []; for (let i = 0; i < 60; i++) { const a = R() * TAU, b = R() * PI, L = .5 + R() * .7; tw.push(part(new T.CylinderGeometry(.015, .02, L, 3), 0x8b6a3e, Math.cos(a) * Math.sin(b) * .35, Math.cos(b) * .35, Math.sin(a) * Math.sin(b) * .35, R() * PI, R() * PI, R() * PI)); }
      const twg = mergeP(tw), twm = vcMat('tumble', { roughness: 1 }); M.tumble = []; for (let i = 0; i < 24; i++) { const m = new T.Mesh(twg, twm); m.castShadow = true; M.g.add(m); M.tumble.push({ m, z: -880 + i * 74 + R() * 20, off: (R() - .5) * 24, v: 3 + R() * 3 }); }
      // 🦅 kartallar
      const eg = mergeP([part(new T.SphereGeometry(.35, 8, 6), 0x3a2a1e, 0, 0, 0, 0, 0, 0, 1, .8, 2.2), part(new T.SphereGeometry(.2, 8, 6), 0xf2ede4, 0, .1, .85), part(BOX(3.6, .06, .8), 0x2e2218, 0, .05, 0), part(BOX(.7, .05, .6), 0x2e2218, 0, 0, -.9)]);
      M.eagles = []; for (let i = 0; i < 8; i++) { const m = new T.Mesh(eg, vcMat('kartal')); M.g.add(m); M.eagles.push({ m, a: R() * TAU, r: 60 + R() * 60, y: 70 + R() * 40, c: i < 3 ? V3((R() - .5) * 120, 0, (R() - .5) * 160) : V3((R() - .5) * 900, 40, (R() - .5) * 1500) }); }
      airy(M, { n: 600, color: 0xd9b48a, size: .05, vy: .05, vx: 1.5, dr: .5, h: 10, box: 50, op: .5 }); },
    tick(M, dt) { for (const t of M.tumble) { t.z += t.v * dt * .35; if (t.z > 900) t.z = -900; if (Math.abs(t.z - (A.pos.z - M.cz)) > 260) continue; const x = xc(t.z) + 20 + t.off, y = hAt(M, x, t.z), b = Math.abs(Math.sin(M.t * 2.2 + t.off)) * .5; t.m.position.set(x + Math.sin(t.z * .1) * 2, y + .45 + b, t.z); t.m.rotation.x += dt * t.v * 1.2; t.m.rotation.z += dt * .4; }
      for (const e of M.eagles) { e.a += dt * 12 / e.r; e.m.position.set(e.c.x + Math.cos(e.a) * e.r, e.y + Math.sin(M.t * .3 + e.r) * 4, e.c.z + Math.sin(e.a) * e.r); e.m.rotation.set(0, -e.a, .35); }
      if ((M.cry = (M.cry || 8) - dt) <= 0) { M.cry = 10 + Math.random() * 14; try { H.beep(2600, 1500, .6, 'sawtooth', .015); } catch (e) {} } } });

  /* =================== 🌲 4) SİSLİ ORMAN =================== */
  const zc = x => Math.sin(x * .012) * 40 + 20;
  defMap({ key: 'h_orman', icon: '🌲', name: 'Sisli Orman', r: 236, spawn: [-30, -20, 0],
    area: { bg: 0xa3b4a6, fog: [6, 165], sky: 0xd4e2d6, gnd: 0x3a4a2a, sunC: 0xfff0d0, sunI: 1.45, cloud: .75, sunDir: [.4, .55, .3] },
    envC: [0xa8bcae, 0xc8d6c8, 0x3a4a30], snd: [['noise', .014, 1900], ['noise', .012, 420]],
    welcome: 'Sisli Orman: dev kızılçamlar, eğreltiotları, parlayan mantarlar, dere ve şelale. Ateşböceklerine dikkat et.',
    treeVis: 260,
    h(x, z) { const d = Math.hypot(x, z); let h = 18 + fbm(x * .01, z * .01, 5, 4) * 15 + sst(280, 430, d) * fbm(x * .006, z * .006, 4, 25) * 30 + sst(908, 1038, d) * 45; const dz = Math.abs(z - zc(x)), lvl = x < 40 ? 15.2 : 11.6; const bed = (x < 38 ? 14.1 : x > 42 ? 10.5 : lerp(14.1, 10.5, (x - 38) / 4));
      if (dz < 18) h = lerp(bed + (dz < 9 ? 0 : (dz - 9) * .35), h, sst(9, 18, dz)); if (dz < 9) h = Math.min(h, bed + (dz / 9) ** 2 * 1.4); return h; },
    build(M) {
      const D = this; terrain(M, { S: 760, N: 150, tex: 'soil', tile: 4, ns: 1.2, rough: .97, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .05, z * .05, 3, 13), m = sst(.45, .65, fbm(x * .02, z * .02, 3, 14)); c.setRGB(.24 + n * .08, .2 + n * .06, .13 + n * .04); c.lerp(new T.Color(.2 + n * .06, .3 + n * .08, .12), m * .8); if (Math.abs(z - zc(x)) < 10) c.lerp(new T.Color(.32, .3, .27), .6); } });
      // 💧 dere (iki seviye) + şelale
      { const E = M.T.ax.X[M.T.N]; water(M, { W: E + 40, D: 2 * E, x: (40 - E) / 2, y: 15.2, color: 0x2e4a40, op: .85, ns: .8, sp: 4 }); water(M, { W: E - 40, D: 2 * E, x: (40 + E) / 2, y: 11.6, color: 0x2e4a40, op: .85, ns: .8, sp: 4 }); }   // 💧 dere haritanın sonuna kadar akar
      const ft = canvasTex(64, 256, (g, W, Hh) => { g.fillStyle = 'rgba(220,235,240,.35)'; g.fillRect(0, 0, W, Hh); const R = rng(8); for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(255,255,255,${.3 + R() * .6})`; g.lineWidth = 1 + R() * 2.5; const x = R() * W, y = R() * Hh; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 3, y + 20 + R() * 40); g.stroke(); } });
      ft.repeat.set(3, 1); const wf = new T.Mesh(new T.PlaneGeometry(16, 4.4), new T.MeshStandardMaterial({ map: ft, transparent: true, opacity: .9, roughness: .2, depthWrite: false, side: T.DoubleSide, emissive: 0x334044, emissiveMap: ft }));
      wf.position.set(40, 13.4, zc(40)); wf.rotation.y = PI / 2 - .05; M.g.add(wf); M.fallT = ft; M.fallP = V3(41.5, 11.7, zc(40));
      // 🌲 dev kızılçamlar + ağaçlar
      const R = rng(51), ok = (x, z, y) => Math.abs(z - zc(x)) > 13 && Math.hypot(x + 30, z + 20) > 10;
      const rw = spots(M, 150, 19, ok, 0, 320); rw.forEach(t => { t.s = .7 + R() * .5; t.y -= .5; }); forest(M, 'redwood', rw, { var: 3, r: 1.4, oh: 30, tint: [.25, .05, .3, .72] });
      const bl = spots(M, 130, 20, ok, 0, 300); bl.forEach(t => { t.s = .6 + R() * .5; }); forest(M, 'broad', bl, { var: 2, r: .3, oh: 4, tint: [.25, .08, .3, .82] });
      tufts(M, 'fern', spots(M, Math.round(3200 * QK()), 21, (x, z) => Math.abs(z - zc(x)) > 9.5, 0, 280).map(t => Object.assign(t, { s: .9 + R() * 1.1 })), 1.6);
      tufts(M, 'grass', spots(M, Math.round(2200 * QK()), 22, (x, z) => Math.abs(z - zc(x)) > 9, 0, 280).map(t => Object.assign(t, { s: .6 + R() * .6 })), .9);
      // 🌲 dış halka: aynı sık orman devam eder (yakındaki hücreler çizilir, sis zaten uzağı saklar)
      { const okb = (x, z, y) => ok(x, z, y) && slopeAt(M, x, z) < 1.1, qk = Math.max(.45, QK());
        const rb = band(M, Math.round(1150 * qk), 251, okb, 250); rb.forEach(t => { t.s = .7 + R() * .5; t.y -= .5; }); cellForest(M, 'redwood', rb, { var: 3, r: 1.4, oh: 30, tint: [.25, .05, .3, .72] });
        const bb = band(M, Math.round(850 * qk), 252, okb, 250); bb.forEach(t => { t.s = .6 + R() * .5; }); cellForest(M, 'broad', bb, { var: 2, r: .3, oh: 4, tint: [.25, .08, .3, .82] });
        cellTufts(M, 'fern', band(M, Math.round(17000 * QK()), 253, (x, z) => Math.abs(z - zc(x)) > 9.5, 250).map(t => Object.assign(t, { s: .9 + R() * 1.1 })), 1.6);
        cellTufts(M, 'grass', band(M, Math.round(12000 * QK()), 254, (x, z) => Math.abs(z - zc(x)) > 9, 250).map(t => Object.assign(t, { s: .6 + R() * .6 })), .9); }
      // 🪵 yosunlu kütükler
      const LP = []; for (const t of spots(M, 24, 23, ok, 5, 230).concat(band(M, 110, 255, ok, 250))) { const L = 8 + R() * 7, ry = R() * PI; LP.push(part(new T.CylinderGeometry(.7, .8, L, 12), 0x4a3a2a, t.x, t.y + .55, t.z, 0, ry, PI / 2), part(new T.CylinderGeometry(.72, .82, L * .7, 12, 1, false, 0, PI), 0x3f5a2a, t.x, t.y + .62, t.z, 0, ry, PI / 2));
        for (const k of [-.35, 0, .35]) cylOb(M, t.x + Math.cos(ry) * L * k, t.z - Math.sin(ry) * L * k, .9, t.y + 1.25, true); }
      solid(M, LP, vcMat('log', { roughness: .95, map: detail('wood').map }));
      // 🍄 mantarlar (bazıları parlar)
      const MP = [], GP = []; for (const t of spots(M, 90, 24, ok, 0, 260).concat(band(M, 420, 256, ok, 270))) { const n = 2 + (R() * 4 | 0), glow = R() < .4; for (let k = 0; k < n; k++) { const x = t.x + (R() - .5), z = t.z + (R() - .5), s = .15 + R() * .25, y = hAt(M, x, z); MP.push(part(new T.CylinderGeometry(s * .25, s * .3, s * 1.6, 7), 0xeee6d6, x, y + s * .8, z)); (glow ? GP : MP).push(part(new T.SphereGeometry(s, 10, 6, 0, TAU, 0, PI / 2), glow ? 0x5fd8ff : (R() < .5 ? 0xb83a26 : 0xc08850), x, y + s * 1.5, z, 0, 0, 0, 1, .55, 1)); } }
      solid(M, MP, vcMat('mush', { roughness: .6 })); if (GP.length) { const g = new T.Mesh(mergeP(GP), new T.MeshStandardMaterial({ vertexColors: true, emissive: 0x2fb8ff, emissiveIntensity: 1.6, roughness: .4 })); M.g.add(g); }
      // ☀️ sisin arasından süzülen ışık huzmeleri
      const rm = new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: .035, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide, fog: false }); M.rays = [];
      for (let i = 0; i < 24; i++) { const g = new T.CylinderGeometry(.6, 7, 70, 16, 1, true); g.translate(0, -35, 0); const m = new T.Mesh(g, rm); const t = (i < 9 ? spots(M, 1, 60 + i, ok, 10, 160) : band(M, 1, 260 + i, ok, 260))[0] || { x: 0, z: 0, y: 20 }; m.position.set(t.x - 14, t.y + 62, t.z - 10); m.rotation.set(.3, 0, -.32); M.g.add(m); M.rays.push(m); }
      airy(M, { n: 520, color: 0xd8ff70, size: .16, vy: 0, dr: .7, sw: .6, h: 6, box: 46, add: true, blink: true, base: null });
      airy(M, { n: 900, color: 0xfff2d0, size: .045, vy: .04, dr: .25, h: 14, box: 40, add: true, op: .5 }); },
    tick(M, dt) { M.fallT.offset.y += dt * 1.6; if ((M.spT = (M.spT || 0) - dt) <= 0) { M.spT = .12; A.spawnDust(M.cx + M.fallP.x, M.fallP.y, M.cz + M.fallP.z + (Math.random() - .5) * 12, .6, 1.4, 1, 0, 0xffffff); }
      if (M.air[0]) M.air[0].o.base = A.pos.y - 1; for (const r of M.rays) r.material.opacity = .03 + Math.sin(M.t * .5) * .01;
      if ((M.bT = (M.bT || 2) - dt) <= 0) { M.bT = 1.2 + Math.random() * 3; chirp(2600 + Math.random() * 1600, .016); } } });

  /* =================== 🏝️ 5) TROPİK ADA =================== */
  defMap({ key: 'h_ada', icon: '🏝️', name: 'Tropik Ada', r: 300, spawn: [0, -92, PI],
    area: { bg: 0xa4daf0, fog: [220, 1500], sky: 0x6cbcec, gnd: 0xe8dcb5, sunC: 0xfff7e6, sunI: 2.15, cloud: .32, sunDir: [.3, .72, .25] },
    envC: [0x4fa6e8, 0xd8eef8, 0xe8dcb5], snd: [['noise', .03, 620], ['noise', .008, 2600]],
    welcome: 'Tropik Ada: sığ turkuaz lagün, mercanlar ve balıklar, su üstü bungalovlar. İskelenin ucundaki tekneye bin!',
    seaY: 6,
    isl: [[0, 30, 142, 22], [-520, 160, 95, 14], [430, -300, 80, 12], [640, 380, 60, 9], [-300, -640, 110, 16], [120, 760, 70, 10], [-820, -180, 55, 8], [820, -120, 75, 11], [-600, 640, 65, 9]],   // 🏝️ ana ada + lagündeki yeni adacıklar
    h(x, z) { const D = Math.hypot(x, z);
      let sea = D < 1200 ? 4.72 + vn(x * .05, z * .05, 32) * .3 : D < 1240 ? lerp(4.9, 5.55, sst(1200, 1220, D)) - sst(1225, 1245, D) * .4 : lerp(5.2, .6, sst(1240, 1330, D));   // sığ lagün 4 kat geniş, mercan resifi duvarın ötesinde
      let best = 0, L = 0; for (const [ix, iz, ir, k] of this.isl) { const d = Math.hypot(x - ix, z - iz); if (d > ir * 1.3 + 20) continue; const rr = d / (ir + (vn(x * .015, z * .015, 31) - .5) * ir * .28), land = 1 - sst(.8, 1.04, rr);
        if (land > best) { best = land; L = 6.5 + land * (1.6 + fbm(x * .02, z * .02, 4, 33) * k * sst(.35, .95, 1 - rr)); } }
      return best > 0 ? lerp(sea, L, best) : sea; },
    build(M) {
      const D = this; terrain(M, { S: 1100, N: 180, tex: 'sand', tile: 5, ns: .8, rough: .9, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .04, z * .04, 3, 34); c.setRGB(.95, .91, .8); if (y < 5.95) c.lerp(new T.Color(.7, .88, .84), .45); if (y < 4) c.lerp(new T.Color(.24, .4, .48), sst(4, 1.5, y)); if (y > 7.6) c.lerp(new T.Color(.2 + n * .1, .38 + n * .12, .14), sst(7.6, 9.5, y)); if (ny < .75 && y > 8) c.lerp(new T.Color(.4, .36, .3), .6); } });
      water(M, { S: 3400, y: 6, color: 0x12aec4, op: .64, rough: .03, ns: .42, env: 1.3 }); shore(M, null, 6);
      const R = rng(61);
      const pl = spots(M, 170, 25, (x, z, y) => y > 6.35 && y < 14 && slopeAt(M, x, z) < .5, 0, 220); pl.forEach(t => { t.s = .85 + R() * .5; t.tilt = (R() - .5) * .35; }); forest(M, 'palm', pl, { var: 3, r: .28, oh: 6 });
      const jg = spots(M, 110, 26, (x, z, y) => y > 10, 0, 200); jg.forEach(t => { t.s = .8 + R() * .5; }); forest(M, 'broad', jg, { var: 2, r: .35, oh: 5, tint: [.28, .08, .4, .85] });
      tufts(M, 'grass', spots(M, Math.round(2600 * QK()), 27, (x, z, y) => y > 8, 0, 200).map(t => Object.assign(t, { s: .8 + R() * .7 })), 1.1);
      // 🏝️ dış halka: adacıklarda palmiye, orman, çimen, kulübe, şemsiye; lagün boyunca mercan
      { const isl = M.isl.slice(1), onI = (x, z) => isl.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * 1.25), qk = Math.max(.45, QK());
        const pb = band(M, Math.round(520 * qk), 351, (x, z, y) => y > 6.35 && y < 14 && slopeAt(M, x, z) < .5 && onI(x, z), 330); pb.forEach(t => { t.s = .85 + R() * .5; t.tilt = (R() - .5) * .35; }); cellForest(M, 'palm', pb, { var: 3, r: .28, oh: 6 });
        const jb = band(M, Math.round(260 * qk), 352, (x, z, y) => y > 10 && onI(x, z), 330); jb.forEach(t => { t.s = .8 + R() * .5; }); cellForest(M, 'broad', jb, { var: 2, r: .35, oh: 5, tint: [.28, .08, .4, .85] });
        cellTufts(M, 'grass', band(M, Math.round(5000 * QK()), 353, (x, z, y) => y > 8 && onI(x, z), 330).map(t => Object.assign(t, { s: .8 + R() * .7 })), 1.1);
        const HP = [], HT = []; for (const [ix, iz, ir] of isl.slice(0, 5)) { const a = R() * TAU; let x = ix + Math.cos(a) * ir * .35, z = iz + Math.sin(a) * ir * .35; const y = hAt(M, x, z) - .2;
          HP.push(part(BOX(5, 3, 5), 0xd9c4a0, x, y + 1.5, z), part(BOX(1.1, 2.1, .1), 0x5a3e28, x, y + 1.05, z + 2.52), part(BOX(1.2, .9, .08), 0x9fd6e8, x + 1.5, y + 1.9, z + 2.52)); HT.push(part(new T.ConeGeometry(4.9, 2.8, 4, 3), 0xc7a564, x, y + 4.4, z, 0, PI / 4, 0, 1, 1, 1, .2)); boxOb(M, x, z, 2.6, 2.6, y, y + 5.6, true); }
        solid(M, HP, vcMat('pier', { roughness: .85, map: detail('wood').map })); solid(M, HT, vcMat('thatch', { roughness: 1, map: tuftTex('dry') }));
        const U2 = []; for (const t of band(M, 12, 354, (x, z, y) => y > 6.4 && y < 7.4 && onI(x, z), 330)) { const c = pick(R, [0xe63946, 0xf4a261, 0x2a9d8f, 0xffffff]); U2.push(part(new T.CylinderGeometry(.05, .05, 2.6, 6), 0xeeeeee, t.x, t.y + 1.3, t.z), part(new T.ConeGeometry(1.6, .6, 12), c, t.x, t.y + 2.7, t.z)); }
        solid(M, U2, vcMat('umb', { roughness: .7 }));
        const cb = band(M, Math.round(1500 * QK()) + 200, 355, (x, z, y) => y < 5.3 && y > 4.4, 330, 1170), cgeo = new T.IcosahedronGeometry(.5, 1), cmat = new T.MeshStandardMaterial({ roughness: .8 }), c2 = new T.Color();
        for (const L of groups(cb, 200)) { const im = new T.InstancedMesh(cgeo, cmat, L.length); L.forEach((t, i) => { const s = .3 + R() * .9; _m.compose(_p.set(t.x, t.y + .1, t.z), _q.setFromEuler(_e.set(R(), R() * 3, 0)), _s.set(s, s * (.5 + R()), s)); im.setMatrixAt(i, _m); im.setColorAt(i, c2.set(pick(R, [0xff6f61, 0xffb347, 0xb565d9, 0x4ecdc4, 0xffe66d, 0xff8fb1]))); }); im.computeBoundingSphere(); M.g.add(im); cellAdd(M, [im], L, 230); } }
      // 🛖 iskele + su üstü bungalovlar
      const P = [], deck = 7.35, plank = 0xb08a5a, post = 0x6b4f35; const pz0 = -96, pz1 = -205;
      for (let z = pz0; z > pz1; z -= .6) P.push(part(BOX(2.6, .12, .5), plank, 0, deck - .06, z, 0, (R() - .5) * .03, 0, 1, 1, 1, .12));
      for (let z = pz0; z > pz1; z -= 4) for (const s of [-1, 1]) P.push(part(new T.CylinderGeometry(.13, .15, 5, 7), post, s * 1.2, deck - 2.5, z));
      boxOb(M, 0, (pz0 + pz1) / 2, 1.3, (pz0 - pz1) / 2, 0, deck, true);
      const bung = [[-13, -150], [13, -150], [-13, -186], [13, -186]], TH = []; for (const [bx, bz] of bung) { const s = Math.sign(bx);
        for (let x = 1.3; x < Math.abs(bx) - 3; x += .6) P.push(part(BOX(.5, .12, 2.2), plank, s * x, deck - .06, bz)); boxOb(M, s * (Math.abs(bx) / 2), bz, Math.abs(bx) / 2 - 1.3, 1.1, 0, deck, true);
        P.push(part(BOX(9, .25, 9), plank, bx, deck - .12, bz)); for (const [px, pz] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [0, 0]]) P.push(part(new T.CylinderGeometry(.2, .22, 5, 8), post, bx + px, deck - 2.6, bz + pz)); boxOb(M, bx, bz, 4.5, 4.5, 0, deck, true);
        P.push(part(BOX(5.5, 3, 5.5), 0xd9c4a0, bx, deck + 1.5, bz - 1), part(BOX(1.1, 2.1, .1), 0x5a3e28, bx - s * 0, deck + 1.05, bz + 1.8), part(BOX(1.3, 1, .08), 0x9fd6e8, bx + 1.6, deck + 1.9, bz + 1.8), part(BOX(1.3, 1, .08), 0x9fd6e8, bx - 1.6, deck + 1.9, bz + 1.8));
        TH.push(part(new T.ConeGeometry(5.4, 3, 4, 3), 0xc7a564, bx, deck + 4.4, bz - 1, 0, PI / 4, 0, 1, 1, 1, .2)); boxOb(M, bx, bz - 1, 2.9, 2.9, deck, deck + 5.5, true);
        P.push(part(BOX(3.6, .1, 1.4), 0xffffff, bx + s * 2.2, deck + .3, bz + 3.3), part(BOX(3.6, .06, 1.4), 0x2f9bd6, bx + s * 2.2, deck + .38, bz + 3.3)); }
      solid(M, P, vcMat('pier', { roughness: .85, map: detail('wood').map })); solid(M, TH, vcMat('thatch', { roughness: 1, map: tuftTex('dry') }));
      // ⛱️ şemsiyeler
      const U = []; for (const t of spots(M, 6, 28, (x, z, y) => y > 6.4 && y < 7.4, 80, 160)) { const c = pick(R, [0xe63946, 0xf4a261, 0x2a9d8f, 0xffffff]); U.push(part(new T.CylinderGeometry(.05, .05, 2.6, 6), 0xeeeeee, t.x, t.y + 1.3, t.z), part(new T.ConeGeometry(1.6, .6, 12), c, t.x, t.y + 2.7, t.z), part(BOX(.8, .12, 2), 0xffffff, t.x + 1.2, t.y + .35, t.z + .4)); }
      solid(M, U, vcMat('umb', { roughness: .7 }));
      // 🪸 mercanlar + 🐠 balık sürüleri
      const co = spots(M, Math.round(320 * QK()) + 60, 29, (x, z, y) => y < 5.3 && y > 4.4 && Math.hypot(x, z) < 310 && !(Math.abs(x) < 20 && z < -90), 60, 320); const cg = new T.InstancedMesh(new T.IcosahedronGeometry(.5, 1), new T.MeshStandardMaterial({ roughness: .8 }), co.length); const ccol = new T.Color();
      co.forEach((t, i) => { const s = .3 + R() * .9; _m.compose(_p.set(t.x, t.y + .1, t.z), _q.setFromEuler(_e.set(R(), R() * 3, 0)), _s.set(s, s * (.5 + R()), s)); cg.setMatrixAt(i, _m); cg.setColorAt(i, ccol.set(pick(R, [0xff6f61, 0xffb347, 0xb565d9, 0x4ecdc4, 0xffe66d, 0xff8fb1]))); }); M.g.add(cg);
      const fg = mergeP([part(new T.SphereGeometry(.12, 8, 6), 0xffffff, 0, 0, 0, 0, 0, 0, .55, 1, 1.6), part(new T.ConeGeometry(.1, .18, 4), 0xffffff, 0, 0, -.25, -PI / 2)]); M.fish = new T.InstancedMesh(fg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .4 }), 60 + 8 * 12); M.fishD = [];
      for (let k = 0; k < 13; k++) { const I2 = M.isl[1 + (k - 5) % 8], c = k < 5 ? V3((R() - .5) * 200, 0, -120 - R() * 150) : V3(I2[0] + Math.cos(k * 2.3) * (I2[2] + 40), 0, I2[1] + Math.sin(k * 2.3) * (I2[2] + 40)), col = pick(R, [0xffa630, 0x3fa7ff, 0xffe14d, 0xff5d8f]); for (let j = 0; j < 12; j++) { M.fishD.push({ c, a: R() * TAU, r: 3 + R() * 4, sp: .4 + R() * .3, y: 0, o: V3((R() - .5) * 2, R() * .4, (R() - .5) * 2) }); M.fish.setColorAt(k * 12 + j, ccol.set(col)); } } M.g.add(M.fish);
      // 🚤 tekne (iskelenin ucundan lagünü dolaşır)
      const boat = new T.Group(); solid({ g: boat }, [part(BOX(2.2, .8, 5.6), 0xf6f6f6, 0, .4, 0), part(new T.ConeGeometry(1.1, 1.8, 4), 0xf6f6f6, 0, .4, 3.6, PI / 2, PI / 4, 0, 1.4, 1, .55), part(BOX(2.3, .15, 5.7), 0x1d6fa3, 0, .05, 0), part(BOX(1.6, .9, 1.4), 0x9fd6e8, 0, 1.2, .8), part(BOX(.5, 1, .6), 0x333333, 0, .7, -3)]);
      M.g.add(boat); const bp = [V3(5, 6.15, -204), V3(40, 6.15, -238)]; for (let k = 1; k <= 11; k++) { const a = -PI / 2 + .45 + k / 12 * (TAU - .9), r = 222 + Math.sin(k * 1.7) * 18; bp.push(V3(Math.cos(a) * r, 6.15, 30 + Math.sin(a) * r)); } bp.push(V3(-40, 6.15, -238), V3(-5, 6.15, -212), V3(5, 6.15, -204));
      rideable(M, { obj: boat, curve: new T.CatmullRomCurve3(bp), dur: 70, icon: '🚤', label: 'Tekneye bin (ada turu)', go: 'Ada turu başladı!', done: 'Tur bitti, iskeledesin.', seat: V3(0, .9, -.6), near: 4,
        tick(M2, o) { if (o.state === 'ride' || o.state === 'back') { o.obj.rotation.z = Math.sin(M.t * 2) * .03; if (Math.random() < .3) A.spawnDust(M.cx + o.obj.position.x, 6.1, M.cz + o.obj.position.z, .5, .3, 0, 0, 0xffffff); } else o.obj.position.y = 6.15 + Math.sin(M.t * 1.5) * .05; } });
      // 🕊️ martılar
      const gg = mergeP([part(new T.SphereGeometry(.18, 8, 6), 0xf4f4f4, 0, 0, 0, 0, 0, 0, 1, .8, 2), part(BOX(1.6, .03, .35), 0xe8e8e8, 0, .05, 0), part(new T.ConeGeometry(.04, .14, 5), 0xf0a020, 0, 0, .42, PI / 2)]); M.gulls = []; for (let i = 0; i < 14; i++) { const m = new T.Mesh(gg, vcMat('gull')); M.g.add(m); const I2 = M.isl[1 + i % 8]; M.gulls.push({ m, a: R() * TAU, r: 30 + R() * 60, y: 22 + R() * 20, c: i < 6 ? V3((R() - .5) * 100, 0, -60 - R() * 120) : V3(I2[0], 0, I2[1]) }); } },
    tick(M, dt) { const fi = M.fish; M.fishD.forEach((f, i) => { f.a += dt * f.sp; const x = f.c.x + Math.cos(f.a) * f.r + f.o.x, z = f.c.z + Math.sin(f.a) * f.r + f.o.z, y = Math.min(5.6, hAt(M, x, z) + .45 + f.o.y); _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, -f.a, 0)), _s.set(1, 1, 1)); fi.setMatrixAt(i, _m); }); fi.instanceMatrix.needsUpdate = true;
      for (const g of M.gulls) { g.a += dt * 9 / g.r; g.m.position.set(g.c.x + Math.cos(g.a) * g.r, g.y + Math.sin(M.t + g.r) * 2, g.c.z + Math.sin(g.a) * g.r); g.m.rotation.set(0, -g.a, .3); }
      if ((M.gT = (M.gT || 4) - dt) <= 0) { M.gT = 5 + Math.random() * 9; try { H.beep(1900, 1300, .35, 'triangle', .02); H.beep(1800, 1250, .3, 'triangle', .015, .4); } catch (e) {} } } });

  /* ---------- 🐄 basit hayvanlar (yürür, otlar, ses çıkarır) ---------- */
  function animal(M, kind, x, z, region) { const g = new T.Group(), P = [], L = [];
    const leg = (lx, lz, h, w, c) => { const pv = new T.Group(); pv.position.set(lx, h, lz); const m = new T.Mesh(BOX(w, h, w), vcMat('an_leg_' + c, { color: c, vertexColors: false, roughness: .9 })); m.position.y = -h / 2; m.castShadow = true; pv.add(m); g.add(pv); L.push(pv); };
    if (kind === 'cow') { P.push(part(new T.CapsuleGeometry(.55, 1.3, 4, 10), 0xf4f1ea, 0, 1.25, 0, PI / 2, 0, 0), part(BOX(.5, .55, .7), 0xf4f1ea, 0, 1.45, 1.15), part(BOX(.42, .3, .25), 0xe8b4a8, 0, 1.3, 1.52), part(new T.ConeGeometry(.05, .2, 5), 0xd8cfae, .2, 1.8, 1.1, 0, 0, -.4), part(new T.ConeGeometry(.05, .2, 5), 0xd8cfae, -.2, 1.8, 1.1, 0, 0, .4), part(BOX(.12, .5, .08), 0x2a2a2a, 0, 1.15, -1.15, .3, 0, 0));
      for (let i = 0; i < 5; i++) P.push(part(new T.SphereGeometry(.32, 8, 6), 0x222222, (Math.random() - .5) * .8, 1.3 + Math.random() * .35, (Math.random() - .5) * 1.4, 0, 0, 0, 1, .7, 1.2)); for (const [lx, lz] of [[-.3, .65], [.3, .65], [-.3, -.65], [.3, -.65]]) leg(lx, lz, .85, .18, 0x2a2a2a); }
    else if (kind === 'sheep') { P.push(part(new T.IcosahedronGeometry(.55, 2), 0xf2efe6, 0, .95, 0, 0, 0, 0, 1, .85, 1.25, .25), part(BOX(.3, .35, .4), 0x2b2622, 0, 1.05, .7), part(BOX(.22, .08, .14), 0x2b2622, .2, 1.12, .62), part(BOX(.22, .08, .14), 0x2b2622, -.2, 1.12, .62)); for (const [lx, lz] of [[-.22, .35], [.22, .35], [-.22, -.35], [.22, -.35]]) leg(lx, lz, .55, .1, 0x2b2622); }
    else { P.push(part(new T.SphereGeometry(.2, 10, 8), pick(Math.random, [0xffffff, 0xc8742e, 0x8a4b22]), 0, .38, 0, 0, 0, 0, 1, .95, 1.25), part(new T.SphereGeometry(.12, 8, 6), 0xffffff, 0, .62, .18), part(new T.ConeGeometry(.04, .1, 4), 0xf0a020, 0, .6, .32, PI / 2), part(BOX(.05, .1, .1), 0xd8261e, 0, .76, .18), part(BOX(.05, .2, .2), 0x5a3a20, 0, .5, -.25, .6)); for (const lx of [-.07, .07]) leg(lx, 0, .2, .03, 0xf0a020); }
    const body = new T.Mesh(mergeP(P), vcMat('an_body', { roughness: .95 })); body.castShadow = true; g.add(body); g.position.set(x, hAt(M, x, z), z); M.g.add(g);
    const a = { g, kind, body, L, x, z, tx: x, tz: z, t: Math.random() * 3, sp: kind === 'chicken' ? 1.4 : kind === 'sheep' ? .8 : .7, walk: 0, region, say: 0 }; (M.animals || (M.animals = [])).push(a); return a; }
  function animalsTick(M, dt) { const p = A.pos; for (const a of M.animals || []) { const far = Math.abs(p.x - M.cx - a.x) + Math.abs(p.z - M.cz - a.z) > 300; a.g.visible = !far; if (far) continue; a.t -= dt; if (a.t <= 0) { a.t = 2 + Math.random() * 6; if (Math.random() < .6) { const [rx, rz, rr] = a.region, an = Math.random() * TAU, d = Math.sqrt(Math.random()) * rr; a.tx = rx + Math.cos(an) * d; a.tz = rz + Math.sin(an) * d; } }
      const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz), mv = d > .3; if (mv) { const s = Math.min(d, a.sp * dt); a.x += dx / d * s; a.z += dz / d * s; a.g.rotation.y = lerpAng(a.g.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-dt * 4)); } a.walk += mv ? dt * a.sp * 6 : 0;
      a.g.position.set(a.x, hAt(M, a.x, a.z), a.z); a.L.forEach((l, i) => l.rotation.x = mv ? Math.sin(a.walk + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * .45 : 0); a.body.rotation.x = !mv && a.kind === 'chicken' ? Math.max(0, Math.sin(M.t * 6 + a.x)) * .5 : 0;
      const pd = Math.hypot(p.x - M.cx - a.x, p.z - M.cz - a.z); a.say -= dt; if (pd < 3 && a.say <= 0) { a.say = 6 + Math.random() * 6; try { if (a.kind === 'cow') { H.beep(140, 95, 1.1, 'sawtooth', .07); H.beep(280, 190, 1.1, 'triangle', .03); } else if (a.kind === 'sheep') { for (let k = 0; k < 4; k++) H.beep(420 - k * 10, 400, .12, 'sawtooth', .03, k * .1); } else { for (let k = 0; k < 3; k++) H.beep(1100, 900, .07, 'square', .025, k * .12); } } catch (e) {} }
      if (pd < 1.6 && a.kind !== 'cow') { a.tx = a.x - (p.x - M.cx - a.x) * 2; a.tz = a.z - (p.z - M.cz - a.z) * 2; a.t = 2; } } }
  const lerpAng = (a, b, k) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; };

  /* =================== 🌾 6) ÇİFTLİK =================== */
  const FT = ['wheat', 'soil', 'crop', 'meadow', 'sun', 'wheat', 'crop', 'meadow'];
  const FARMS = [[460, -360, .3], [-520, 330, 2.1], [320, 560, -1.2], [-380, -600, 1]];   // 🏡 dış halkada yeni çiftlik evleri
  const field = (x, z) => { if (Math.hypot(x, z) < 62) return 'yard'; for (const [a, b] of FARMS) if (Math.hypot(x - a, z - b) < 44) return 'yard'; if (Math.abs(x) < 3.2 || Math.abs(z) < 3.2) return 'road'; const i = Math.floor((x + 440) / 56), j = Math.floor((z + 440) / 44); return FT[(hash(i, j, 90) * FT.length) | 0]; };
  defMap({ key: 'h_ciftlik', icon: '🌾', name: 'Çiftlik', r: 250, spawn: [6, 52, PI],
    area: { bg: 0xc2d9ea, fog: [170, 1200], sky: 0x92c2ec, gnd: 0x7a8a4a, sunC: 0xfff0d2, sunI: 1.95, cloud: .45, sunDir: [.5, .42, .35] },
    envC: [0x6aa6e0, 0xdcecf6, 0x6a7a40], snd: [['noise', .012, 520]],
    welcome: 'Çiftlik: buğday tarlaları, ahır, yel değirmeni; inekler, koyunlar, tavuklar. Traktöre binip tarlaları gez!',
    h(x, z) { const d = Math.hypot(x, z); let h = 12 + fbm(x * .006, z * .006, 4, 40) * 20 + sst(980, 1150, d) * 34;
      for (const [a, b] of FARMS) { const df = Math.hypot(x - a, z - b); if (df < 75) h = lerp(12 + fbm(a * .006, b * .006, 4, 40) * 20, h, sst(42, 72, df)); } return lerp(17, h, sst(45, 70, d)); },
    build(M) {
      const D = this; terrain(M, { S: 960, N: 160, tex: 'soil', tile: 4, ns: .9, rough: .95, h: (x, z) => D.h(x, z),
        col: (c, x, z, y) => { const f = field(x, z), n = fbm(x * .05, z * .05, 3, 41), i = Math.floor((x + 440) / 56), j = Math.floor((z + 440) / 44), ex = Math.min((x + 440) - i * 56, (i + 1) * 56 - (x + 440)), ez = Math.min((z + 440) - j * 44, (j + 1) * 44 - (z + 440)), row = Math.sin(x * PI * .9) * .5 + .5;
          if (f === 'yard') c.setRGB(.36 + n * .1, .46 + n * .1, .2); else if (f === 'road') c.setRGB(.5, .4, .28); else if (f === 'wheat') c.setRGB(.74 + n * .08, .62 + n * .06, .3); else if (f === 'soil') c.setRGB(.36 - row * .08, .26 - row * .06, .17 - row * .04); else if (f === 'crop') c.setRGB(.26 + row * .08, .42 + row * .1, .16); else if (f === 'sun') c.setRGB(.3, .44, .18); else c.setRGB(.32 + n * .1, .48 + n * .1, .2);
          if (f !== 'yard' && f !== 'road' && Math.min(ex, ez) < 1.6) c.setRGB(.18, .3, .12); if (Math.hypot(x, z) > 975) c.setRGB(.3 + n * .1, .44 + n * .1, .2); } });
      const R = rng(71), inF = k => (x, z) => field(x, z) === k && Math.hypot(x, z) < 330;
      tufts(M, 'wheat', spots(M, Math.round(7000 * QK()), 42, inF('wheat'), 60, 330).map(t => Object.assign(t, { s: 1 + R() * .4, sy: 1.2 })), 1.1);
      tufts(M, 'grass', spots(M, Math.round(3600 * QK()), 43, (x, z) => { const f = field(x, z); return f === 'meadow' || f === 'yard' || f === 'sun'; }, 20, 330).map(t => Object.assign(t, { s: .7 + R() * .6 })), 1);
      // 🌻 ayçiçekleri (güneşe bakar)
      const sf = spots(M, Math.round(900 * QK()) + 80, 44, inF('sun'), 60, 330); if (sf.length) { const g = mergeP([part(new T.CylinderGeometry(.03, .04, 1.8, 5), 0x4f7a2a, 0, .9, 0), part(new T.CylinderGeometry(.32, .32, .06, 14), 0xf2c418, 0, 1.85, .05, PI / 2 - .3), part(new T.CylinderGeometry(.16, .16, .08, 12), 0x4a2a12, 0, 1.86, .09, PI / 2 - .3), part(BOX(.4, .02, .18), 0x4f7a2a, .15, 1, 0, 0, 0, -.4), part(BOX(.4, .02, .18), 0x4f7a2a, -.15, 1.3, 0, 0, 0, .4)]);
        sf.forEach(t => { t.s = .85 + R() * .35; t.ry = PI * .6 + (R() - .5) * .3; }); M.sunG = g; M.sunM = vcMat('ayc', { roughness: .8 }); scatter(M, g, M.sunM, sf); }
      // 🏚️ ahır, silo, ev, yel değirmeni, çit, saman balyaları
      const P = [], bx = -22, bz = -6, by = hAt(M, bx, bz);
      P.push(part(BOX(12, 6, 18), 0xa8322a, bx, by + 3, bz)); for (const s of [-1, 1]) { P.push(part(BOX(4.4, .3, 19), 0x3c3f44, bx + s * 4.3, by + 7.1, bz, 0, 0, -s * 1.0), part(BOX(4.6, .3, 19), 0x3c3f44, bx + s * 1.6, by + 9.1, bz, 0, 0, -s * .32)); }
      for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(-6, 0); sh.lineTo(-6, 0); sh.lineTo(-3.9, 2.9); sh.lineTo(0, 3.9); sh.lineTo(3.9, 2.9); sh.lineTo(6, 0); sh.lineTo(-6, 0); const g = new T.ShapeGeometry(sh); P.push(part(g, 0xa8322a, bx, by + 6, bz + s * 9.01, 0, s > 0 ? 0 : PI)); }
      for (const s of [-1, 1]) { P.push(part(BOX(5.6, 4.6, .15), 0xa8322a, bx, by + 2.3, bz + s * 9.08), part(BOX(5.8, .25, .2), 0xf4f1ea, bx, by + 4.6, bz + s * 9.12), part(BOX(5.8, .25, .2), 0xf4f1ea, bx, by + .1, bz + s * 9.12)); for (const q of [-1, 1]) P.push(part(BOX(.25, 4.7, .2), 0xf4f1ea, bx + q * 2.8, by + 2.35, bz + s * 9.12), part(BOX(.22, 6.4, .18), 0xf4f1ea, bx, by + 2.3, bz + s * 9.14, 0, 0, q * .88)); }
      boxOb(M, bx, bz, 6.2, 9.2, by, by + 9.6, true);
      const sx = -4, sz = -20, sy = hAt(M, sx, sz); P.push(part(new T.CylinderGeometry(3.4, 3.4, 15, 24), 0xb9c0c6, sx, sy + 7.5, sz), part(new T.SphereGeometry(3.5, 24, 10, 0, TAU, 0, PI / 2), 0x8a9298, sx, sy + 15, sz)); for (let k = 1; k < 6; k++) P.push(part(new T.TorusGeometry(3.42, .06, 4, 32), 0x8a9298, sx, sy + k * 2.6, sz, PI / 2)); cylOb(M, sx, sz, 3.5, sy + 18);
      const hx = 24, hz = 10, hy = hAt(M, hx, hz); P.push(part(BOX(10, 5, 8), 0xf1ede4, hx, hy + 2.5, hz), part(BOX(10.6, .5, 8.6), 0x6a6e74, hx, hy + .25, hz)); for (const s of [-1, 1]) P.push(part(BOX(5.8, .3, 11), 0x4b4f56, hx + s * 2.6, hy + 6.3, hz, 0, 0, -s * .6)); for (const s of [-1, 1]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-5, 0, 0, 5, 0, 0, 0, 3.3, 0]), 3)); g.computeVertexNormals(); P.push(part(g, 0xf1ede4, hx, hy + 5, hz + s * 4, 0, s > 0 ? 0 : PI)); }
      P.push(part(BOX(10, .2, 3), 0x8a6a48, hx, hy + .6, hz + 5.5), part(BOX(10, .2, 3.2), 0x4b4f56, hx, hy + 3.4, hz + 5.5)); for (const q of [-4.6, -1.5, 1.5, 4.6]) P.push(part(BOX(.2, 2.8, .2), 0xf1ede4, hx + q, hy + 2, hz + 6.9)); P.push(part(BOX(1.2, 2.2, .1), 0x6a3e22, hx, hy + 1.6, hz + 4.02));
      const win = []; for (const q of [-3, 3]) win.push(part(BOX(1.4, 1.2, .1), 0x9ccbe6, hx + q, hy + 2.8, hz + 4.03)); boxOb(M, hx, hz, 5.1, 4.1, hy, hy + 8, true); boxOb(M, hx, hz + 5.5, 5.1, 1.6, hy, hy + .7, true);
      // 🌬️ yel değirmeni (tepede)
      const mill = (wx, wz) => { const wy = hAt(M, wx, wz); P.push(part(new T.CylinderGeometry(3, 4.4, 14, 8), 0xe8e0d0, wx, wy + 7, wz), part(new T.ConeGeometry(3.6, 4, 8), 0x5a4030, wx, wy + 16, wz), part(BOX(1.3, 2.2, .1), 0x5a3e28, wx, wy + 1.1, wz + 4.2)); cylOb(M, wx, wz, 4.2, wy + 18);
      const sg = new T.Group(); sg.position.set(wx, wy + 14.5, wz + 3.6); { const S2 = [part(new T.CylinderGeometry(.35, .35, 1.2, 10), 0x3a2a20, 0, 0, 0, PI / 2)]; for (let k = 0; k < 4; k++) { const a = k * PI / 2; S2.push(part(BOX(.3, 11, .2), 0x6a4a32, Math.sin(a) * 5.5, Math.cos(a) * 5.5, .2, 0, 0, -a), part(BOX(1.9, 8, .06), 0xece4d4, Math.sin(a) * 6 + Math.cos(a) * 1.1, Math.cos(a) * 6 - Math.sin(a) * 1.1, .25, 0, 0, -a)); } const sm = new T.Mesh(mergeP(S2), vcMat('sail', { roughness: .8, side: T.DoubleSide })); sm.castShadow = true; sg.add(sm); } M.g.add(sg); return sg; };
      M.sails = mill(80, 70); M.sails2 = mill(-300, 470); M.sails3 = mill(620, 120);   // 🌬️ iki yeni değirmen
      // 🪵 çit (otlak) + saman balyaları + korkuluk
      const fx0 = -70, fx1 = -32, fz0 = 14, fz1 = 52; for (let x = fx0; x <= fx1; x += 2.5) for (const z of [fz0, fz1]) { const y = hAt(M, x, z); P.push(part(BOX(.15, 1.3, .15), 0x7a5a3a, x, y + .65, z), part(BOX(2.6, .1, .06), 0x8a6a48, x + 1.25, y + .95, z), part(BOX(2.6, .1, .06), 0x8a6a48, x + 1.25, y + .5, z)); }
      for (let z = fz0; z <= fz1; z += 2.5) for (const x of [fx0, fx1]) { const y = hAt(M, x, z); P.push(part(BOX(.15, 1.3, .15), 0x7a5a3a, x, y + .65, z), part(BOX(.06, .1, 2.6), 0x8a6a48, x, y + .95, z + 1.25), part(BOX(.06, .1, 2.6), 0x8a6a48, x, y + .5, z + 1.25)); }
      for (const t of spots(M, 16, 45, (x, z) => field(x, z) === 'wheat' || Math.hypot(x + 22, z - 18) < 14, 8, 200)) { P.push(part(new T.CylinderGeometry(.8, .8, 1.3, 16), 0xd6b65e, t.x, t.y + .8, t.z, PI / 2, t.ry, 0)); cylOb(M, t.x, t.z, .9, t.y + 1.6, true); }
      { const t = spots(M, 1, 46, (x, z) => field(x, z) === 'wheat', 80, 200)[0]; if (t) P.push(part(BOX(.12, 2.4, .12), 0x6a4a32, t.x, t.y + 1.2, t.z), part(BOX(1.8, .1, .1), 0x6a4a32, t.x, t.y + 1.9, t.z), part(BOX(.6, .8, .3), 0x3c6ea8, t.x, t.y + 1.75, t.z), part(new T.SphereGeometry(.25, 10, 8), 0xd8c090, t.x, t.y + 2.4, t.z), part(new T.ConeGeometry(.45, .4, 12), 0xc9a447, t.x, t.y + 2.65, t.z)); }
      solid(M, P, vcMat('ciftlik', { roughness: .85, map: detail('wood').map })); M.g.add(new T.Mesh(mergeP(win), new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .3, envMap: M.env })));
      // 🐄 🐑 🐔
      for (let i = 0; i < 6; i++) animal(M, 'cow', -50 + R() * 14, 30 + R() * 14, [-51, 33, 15]);
      for (let i = 0; i < 10; i++) { const t = spots(M, 1, 47 + i, (x, z) => field(x, z) === 'meadow', 70, 160)[0] || { x: 80, z: -80 }; animal(M, 'sheep', t.x, t.z, [t.x, t.z, 14]); }
      for (let i = 0; i < 12; i++) animal(M, 'chicken', 2 + R() * 10, -8 + R() * 10, [6, -4, 12]);
      // 🌾 dış halka: tarlalar haritanın sonuna kadar; yeni çiftlik evleri, hayvanlar, balyalar, tarla kenarında ağaç sıraları
      { const inB = k => (x, z) => field(x, z) === k;
        cellTufts(M, 'wheat', band(M, Math.round(36000 * QK()), 401, inB('wheat'), 300).map(t => Object.assign(t, { s: 1 + R() * .4, sy: 1.2 })), 1.1);
        cellTufts(M, 'grass', band(M, Math.round(14000 * QK()), 402, (x, z) => { const f = field(x, z); return f === 'meadow' || f === 'yard' || f === 'sun'; }, 300).map(t => Object.assign(t, { s: .7 + R() * .6 })), 1);
        const sb = band(M, Math.round(4200 * QK()) + 200, 403, inB('sun'), 300); if (sb.length && M.sunG) { sb.forEach(t => { t.s = .85 + R() * .35; t.ry = PI * .6 + (R() - .5) * .3; }); cellScatter(M, M.sunG, M.sunM, sb, 0, 300); }
        const edge = (x, z) => { const i = Math.floor((x + 440) / 56), j = Math.floor((z + 440) / 44), ex = Math.min((x + 440) - i * 56, (i + 1) * 56 - (x + 440)); return ex < 1.4 && hash(i, j, 93) < .3 && field(x, z) !== 'road' && field(x, z) !== 'yard'; };
        const tb = band(M, 520, 404, edge, 300); tb.forEach(t => { t.s = .8 + R() * .45; }); cellForest(M, 'broad', tb, { var: 2, r: .35, oh: 5, tint: [.25, .08, .4, .8] });
        const FP = [], FW = [];
        const prism = (w, hh, d) => { const g = new T.CylinderGeometry(1, 1, d, 3); g.rotateX(-PI / 2); g.scale(w / 1.732, hh / 1.5, 1); g.translate(0, hh / 3, 0); return g; };
        for (const [fx, fz, ry] of FARMS) { const y = hAt(M, fx, fz), ca = Math.cos(ry), sa = Math.sin(ry), W = (lx, lz) => [fx + lx * ca + lz * sa, fz - lx * sa + lz * ca];
          const add = (L, g, col, lx, ly, lz, rz = 0) => { const [x, z] = W(lx, lz); L.push(part(g, col, x, y + ly, z, 0, ry, rz)); }, ob = (lx, lz, hx, hz, top) => { const [x, z] = W(lx, lz); boxOb(M, x, z, Math.abs(ca) > .5 ? hx : hz, Math.abs(ca) > .5 ? hz : hx, y, y + top, true); };
          // 🏚️ ahır
          add(FP, BOX(10, 5.5, 15), 0xa8322a, -8, 2.75, -4); add(FP, prism(10, 3.6, 15), 0xa8322a, -8, 5.5, -4); for (const sd of [-1, 1]) add(FP, BOX(6.5, .3, 16), 0x3c3f44, -8 + sd * 2.6, 7.4, -4, -sd * .62);
          add(FP, BOX(4.4, 4, .15), 0xf4f1ea, -8, 2.1, 3.55); add(FP, BOX(3.8, 3.4, .1), 0x7a2a22, -8, 2, 3.62); ob(-8, -4, 5.3, 7.8, 9.4);
          // 🛢️ silo
          { const [x, z] = W(6, -10); FP.push(part(new T.CylinderGeometry(2.6, 2.6, 12, 20), 0xb9c0c6, x, y + 6, z), part(new T.SphereGeometry(2.7, 20, 8, 0, TAU, 0, PI / 2), 0x8a9298, x, y + 12, z)); cylOb(M, x, z, 2.8, y + 14.5); }
          // 🏠 ev
          add(FP, BOX(8, 4.4, 7), 0xf1ede4, 9, 2.2, 9); add(FP, prism(8, 2.6, 7), 0xf1ede4, 9, 4.4, 9); for (const sd of [-1, 1]) add(FP, BOX(5.4, .25, 7.8), 0x4b4f56, 9 + sd * 2.05, 5.75, 9, -sd * .58);
          add(FP, BOX(1.2, 2.2, .1), 0x6a3e22, 9, 1.1, 12.55); add(FW, BOX(1.3, 1.1, .1), 0x9ccbe6, 6.6, 2.6, 12.56); add(FW, BOX(1.3, 1.1, .1), 0x9ccbe6, 11.4, 2.6, 12.56); ob(9, 9, 4.3, 3.8, 7);
          for (let k = 0; k < 4; k++) animal(M, 'cow', fx + 18 + R() * 10, fz + R() * 10, [fx + 22, fz + 4, 12]); for (let k = 0; k < 5; k++) animal(M, 'sheep', fx - 20 - R() * 8, fz + 16 + R() * 8, [fx - 24, fz + 20, 11]); for (let k = 0; k < 5; k++) animal(M, 'chicken', fx + R() * 6, fz + 14 + R() * 5, [fx + 3, fz + 16, 7]); }
        for (const t of band(M, 70, 405, inB('wheat'), 300)) { FP.push(part(new T.CylinderGeometry(.8, .8, 1.3, 16), 0xd6b65e, t.x, t.y + .8, t.z, PI / 2, t.ry, 0)); cylOb(M, t.x, t.z, .9, t.y + 1.6, true); }
        solid(M, FP, vcMat('ciftlik', { roughness: .85, map: detail('wood').map })); if (FW.length) M.g.add(new T.Mesh(mergeP(FW), new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .3, envMap: M.env }))); }
      // 🚜 traktör (tarla yollarında tur)
      const tg = new T.Group(); solid({ g: tg }, [part(BOX(1.4, 1, 2.6), 0x2f8a3a, 0, 1.2, .2), part(BOX(1.2, .9, 1.2), 0x2f8a3a, 0, 1.9, -.6), part(BOX(1.3, .08, 1.3), 0x222222, 0, 2.4, -.6), part(new T.CylinderGeometry(.06, .06, 1.2, 6), 0x333333, .5, 2.2, .9), part(new T.CylinderGeometry(.85, .85, .5, 16), 0x1f1f1f, .95, .85, -.8, 0, 0, PI / 2), part(new T.CylinderGeometry(.85, .85, .5, 16), 0x1f1f1f, -.95, .85, -.8, 0, 0, PI / 2), part(new T.CylinderGeometry(.45, .45, .35, 14), 0x1f1f1f, .8, .45, 1.2, 0, 0, PI / 2), part(new T.CylinderGeometry(.45, .45, .35, 14), 0x1f1f1f, -.8, .45, 1.2, 0, 0, PI / 2), part(new T.CylinderGeometry(.4, .4, .52, 12), 0xf2c418, .95, .85, -.8, 0, 0, PI / 2), part(new T.CylinderGeometry(.4, .4, .52, 12), 0xf2c418, -.95, .85, -.8, 0, 0, PI / 2), part(BOX(.6, .15, .5), 0x222222, 0, 1.75, -.7)]); M.g.add(tg);
      const rp = [[5, 40], [4, 150], [30, 230], [150, 205], [200, 90], [150, 4], [60, 5], [5, 40]].map(([x, z]) => V3(x, 0, z));
      rideable(M, { obj: tg, curve: new T.CatmullRomCurve3(rp), dur: 75, ground: true, icon: '🚜', label: 'Traktöre bin (tarla turu)', go: 'Tarla turu başladı!', done: 'Tur bitti.', seat: V3(0, 1.85, -.75), near: 3.6, tick(M2, o, dt) { if (o.state !== 'idle' && Math.random() < .4) { const p = o.obj.position; A.spawnDust(M.cx + p.x + .5, p.y + 2.8, M.cz + p.z, .1, .8, 0, 0, 0x555555); } } });
      airy(M, { n: 500, color: 0xfff6d0, size: .05, vy: .05, dr: .4, h: 10, box: 40, op: .6 }); },
    tick(M, dt) { M.sails.rotation.z += dt * .7; M.sails2.rotation.z += dt * .6; M.sails3.rotation.z += dt * .75; animalsTick(M, dt); if ((M.bT = (M.bT || 2) - dt) <= 0) { M.bT = 1 + Math.random() * 3; chirp(2400 + Math.random() * 1800, .014); } } });

  /* =================== 🌸 7) JAPON BAHÇESİ =================== */
  const POND = [45, 25, 30, 18], PONDS = [[-330, 260, 40, 26], [380, -280, 34, 22], [-210, -480, 46, 30]], SHR = [[260, 330, .6], [-430, -110, -1.4], [130, -540, 2.6]];   // 🌸 dış halka: yeni göletler ve küçük tapınaklar
  defMap({ key: 'h_japon', icon: '🌸', name: 'Japon Bahçesi', r: 215, spawn: [0, 118, PI],
    area: { bg: 0xf0d3bc, fog: [110, 820], sky: 0xf6d4b4, gnd: 0x6a7a4a, sunC: 0xffcf9a, sunI: 1.85, cloud: .35, sunDir: [.72, .22, .3] },
    envC: [0x9cb4d8, 0xf6d4b4, 0x5a6a40], snd: [['noise', .01, 480], ['noise', .008, 2200]],
    welcome: 'Japon Bahçesi: kiraz çiçekleri, koi havuzu, kırmızı köprü, torii kapıları ve pagoda. Tapınak çanını çal!',
    h(x, z) { const d = Math.hypot(x, z); let hill = sst(250, 400, d) * fbm(x * .006, z * .006, 3, 59) * 34;
      if (hill > 0) { for (const [px, pz, rx, rz] of PONDS) hill *= sst(1.4, 3.2, Math.hypot((x - px) / rx, (z - pz) / rz)); for (const [sx, sz] of SHR) hill *= sst(30, 110, Math.hypot(x - sx, z - sz)); }
      let h = 14 + fbm(x * .015, z * .015, 4, 50) * 3.5 + hill + sst(815, 965, d) * 70 * (.6 + ridged(x * .005, z * .005, 4, 51) * .8);
      for (const [px, pz, rx, rz] of PONDS) { const dp = Math.hypot((x - px) / rx, (z - pz) / rz) + (vn(x * .08, z * .08, 52) - .5) * .18; if (dp < 1.25) h = lerp(12.2, h, sst(.85, 1.25, dp)); }
      for (const [sx, sz] of SHR) { const ds = Math.hypot(x - sx, z - sz); if (ds < 30) h = lerp(14.6, h, sst(18, 30, ds)); }
      const dh = Math.hypot(x, z + 95); h += (1 - sst(16, 55, dh)) * 10; const [px, pz, rx, rz] = POND, dp = Math.hypot((x - px) / rx, (z - pz) / rz) + (vn(x * .08, z * .08, 52) - .5) * .18; if (dp < 1.25) h = lerp(12.2, h, sst(.85, 1.25, dp));
      if (Math.abs(x) < 3 && z < 120 && z > -60) h = lerp(h, 14.5, .6); return h; },
    build(M) {
      const D = this; terrain(M, { S: 860, N: 150, tex: 'grass', tile: 4, ns: .8, rough: .95, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .05, z * .05, 3, 53); c.setRGB(.26 + n * .1, .38 + n * .1, .16); if (x > -78 && x < -32 && z > -14 && z < 36) { const st = Math.sin(z * 7) * .5 + .5; c.setRGB(.78 + st * .06, .76 + st * .06, .72 + st * .05); } if (Math.abs(x) < 2.6 && z < 125 && z > -62) c.setRGB(.6, .56, .5); if (ny < .75) c.lerp(new T.Color(.4, .38, .34), .6); if (Math.hypot(x, z) > 175) c.lerp(new T.Color(.3, .36, .26), .5); } });
      water(M, { W: 90, D: 60, x: POND[0], z: POND[1], y: 13.6, color: 0x1f4c46, op: .88, ns: .5 }); for (const [px, pz, rx, rz] of PONDS) water(M, { W: rx * 3, D: rz * 3, x: px, z: pz, y: 13.6, color: 0x1f4c46, op: .88, ns: .5 });
      const R = rng(81), free = (x, z, y) => Math.abs(x) > 6 && Math.hypot((x - POND[0]) / (POND[2] + 6), (z - POND[1]) / (POND[3] + 6)) > 1 && !(x > -82 && x < -28 && z > -18 && z < 40) && Math.hypot(x, z + 95) > 26 && y < 30;
      const sk = spots(M, 64, 54, free, 10, 175); sk.forEach(t => { t.s = .8 + R() * .5; }); forest(M, 'sakura', sk, { var: 3, r: .3, oh: 4 });
      const mp = spots(M, 22, 55, free, 20, 175); mp.forEach(t => { t.s = .8 + R() * .4; }); forest(M, 'maple', mp, { var: 2, r: .3, oh: 4 });
      const pn = spots(M, 30, 56, free, 30, 185); pn.forEach(t => { t.s = .7 + R() * .4; t.sy = .8; }); forest(M, 'pine', pn, { var: 2, r: .3, oh: 7 });
      const bb = spots(M, 16, 57, (x, z) => x < -90 && free(x, z, 0), 60, 170); bb.forEach(t => { t.s = .9 + R() * .3; }); forest(M, 'bamboo', bb, { var: 2, r: 1, oh: 9 });
      tufts(M, 'grass', spots(M, Math.round(2400 * QK()), 58, free, 4, 180).map(t => Object.assign(t, { s: .5 + R() * .5 })), .9);
      // 🌸 dış halka: kiraz koruları, akçaağaç, çam, bambu ormanı, çimen
      { const fb = (x, z, y) => Math.abs(x) > 6 && y < 60 && slopeAt(M, x, z) < .8 && !PONDS.some(([px, pz, rx, rz]) => Math.hypot((x - px) / (rx + 6), (z - pz) / (rz + 6)) < 1) && !SHR.some(([a, b]) => Math.hypot(x - a, z - b) < 24), qk = Math.max(.45, QK());
        const g1 = (x, z) => vn(x * .008, z * .008, 61), sk = band(M, Math.round(620 * qk), 451, (x, z, y) => fb(x, z, y) && g1(x, z) > .5, 190); sk.forEach(t => { t.s = .8 + R() * .5; }); cellForest(M, 'sakura', sk, { var: 3, r: .3, oh: 4 });
        const mb = band(M, Math.round(220 * qk), 452, (x, z, y) => fb(x, z, y) && g1(x, z) < .5, 190); mb.forEach(t => { t.s = .8 + R() * .4; }); cellForest(M, 'maple', mb, { var: 2, r: .3, oh: 4 });
        const pb = band(M, Math.round(380 * qk), 453, (x, z, y) => fb(x, z, y) && (y > 26 || g1(x, z) < .38), 190); pb.forEach(t => { t.s = .7 + R() * .4; t.sy = .8; }); cellForest(M, 'pine', pb, { var: 2, r: .3, oh: 7 });
        const bb = band(M, Math.round(170 * qk), 454, (x, z, y) => fb(x, z, y) && vn(x * .01 + 5, z * .01, 62) > .66, 190); bb.forEach(t => { t.s = .9 + R() * .3; }); cellForest(M, 'bamboo', bb, { var: 2, r: 1, oh: 9 });
        cellTufts(M, 'grass', band(M, Math.round(15000 * QK()), 455, fb, 190).map(t => Object.assign(t, { s: .5 + R() * .5 })), .9); }
      const P = [], RED = 0xd2452a, BLK = 0x1d1d1d;
      // ⛩️ torii kapıları
      for (const z of [78, 58, 38, 18, -2]) { const y = hAt(M, 0, z); for (const s of [-1, 1]) { P.push(part(new T.CylinderGeometry(.32, .36, 5.2, 14), RED, s * 2.6, y + 2.6, z), part(new T.CylinderGeometry(.42, .42, .5, 14), BLK, s * 2.6, y + .25, z)); cylOb(M, s * 2.6, z, .4, y + 6); }
        P.push(part(BOX(7.2, .45, .55), RED, 0, y + 4.1, z), part(BOX(8.6, .35, .75), BLK, 0, y + 5.35, z), part(BOX(8.2, .3, .6), RED, 0, y + 5.05, z), part(BOX(.4, .9, .3), RED, 0, y + 4.6, z)); for (const s of [-1, 1]) P.push(part(BOX(1, .3, .7), BLK, s * 4.5, y + 5.48, z, 0, 0, s * .25)); }
      // 🏯 pagoda (tepede)
      const pyb = hAt(M, 0, -95); for (let k = 0; k < 5; k++) { const w = 9 - k * 1.3, y0 = pyb + k * 3.6; P.push(part(BOX(w, 3, w), 0xf1e8d8, 0, y0 + 1.5, -95)); for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.push(part(BOX(.35, 3, .35), RED, qx * w / 2, y0 + 1.5, -95 + qz * w / 2));
        const rg = new T.ConeGeometry((w + 4.2) * .72, 1.6, 4, 1, true); const p = rg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { p.setY(i, p.getY(i) + .35); } P.push(part(rg, 0x3a3d42, 0, y0 + 3.6, -95, 0, PI / 4, 0, 1, 1, 1, .1)); P.push(part(new T.CylinderGeometry((w + 4.2) * .72 * .7, (w + 4.2) * .72 * .7, .12, 4), 0x2a2c30, 0, y0 + 2.88, -95, 0, PI / 4)); }
      P.push(part(new T.CylinderGeometry(.12, .14, 5, 8), 0xc9a43a, 0, pyb + 21, -95)); for (let k = 0; k < 7; k++) P.push(part(new T.TorusGeometry(.35, .07, 6, 14), 0xc9a43a, 0, pyb + 19.5 + k * .45, -95, PI / 2)); boxOb(M, 0, -95, 4.7, 4.7, pyb, pyb + 18, true);
      for (let z = -70, k = 0; z > -88; z -= 1, k++) { const y = hAt(M, 0, z); P.push(part(BOX(4, .3, 1.05), 0x8a8580, 0, y + .05, z)); }
      // 🏮 taş fenerler
      const lan = []; for (const z of [100, 88, 68, 48, 28, 8, -12, -30, -50]) for (const s of [-1, 1]) { const x = s * 4.4, y = hAt(M, x, z); P.push(part(new T.CylinderGeometry(.45, .55, .3, 6), 0x8f8a82, x, y + .15, z), part(new T.CylinderGeometry(.16, .2, 1.1, 8), 0x8f8a82, x, y + .85, z), part(BOX(.7, .15, .7), 0x8f8a82, x, y + 1.45, z), part(new T.ConeGeometry(.65, .5, 6), 0x7d7870, x, y + 2.2, z), part(new T.SphereGeometry(.1, 6, 5), 0x7d7870, x, y + 2.5, z)); lan.push(part(BOX(.42, .45, .42), 0xffc070, x, y + 1.75, z)); cylOb(M, x, z, .5, y + 2.4); }
      // ⛩️ dış halka: küçük tapınaklar (torii + salon + fenerler), göletlerin çevresinde fenerler
      for (const [sx, sz, ry] of SHR) { const y = hAt(M, sx, sz), ca = Math.cos(ry), sa = Math.sin(ry), Wp = (lx, lz) => [sx + lx * ca + lz * sa, sz - lx * sa + lz * ca], ad = (g, col, lx, ly, lz) => { const [x, z] = Wp(lx, lz); P.push(part(g, col, x, y + ly, z, 0, ry)); };
        for (const s2 of [-1, 1]) { ad(new T.CylinderGeometry(.3, .34, 4.6, 12), RED, s2 * 2.3, 2.3, 14); const [x, z] = Wp(s2 * 2.3, 14); cylOb(M, x, z, .4, y + 4.6); }
        ad(BOX(6.4, .4, .5), RED, 0, 3.7, 14); ad(BOX(7.6, .32, .7), BLK, 0, 4.8, 14); ad(BOX(7.2, .28, .55), RED, 0, 4.5, 14);
        ad(BOX(8, .6, 7), 0x8a8580, 0, .3, 0); ad(BOX(6.4, 3.2, 5.2), 0xf1e8d8, 0, 2.2, 0); for (const [qx, qz] of [[-3.1, -2.5], [3.1, -2.5], [-3.1, 2.5], [3.1, 2.5]]) ad(BOX(.3, 3.2, .3), RED, qx, 2.2, qz);
        const rg = new T.ConeGeometry(6.2, 2.2, 4, 1); rg.rotateY(PI / 4); rg.scale(1.2, 1, 1); ad(rg, 0x3a3d42, 0, 4.9, 0); { const [x, z] = Wp(0, 0); boxOb(M, x, z, 3.6, 3.6, y, y + 6, true); }
        for (const s2 of [-1, 1]) { const [x, z] = Wp(s2 * 4.6, 8); const yy = hAt(M, x, z); P.push(part(new T.CylinderGeometry(.45, .55, .3, 6), 0x8f8a82, x, yy + .15, z), part(new T.CylinderGeometry(.16, .2, 1.1, 8), 0x8f8a82, x, yy + .85, z), part(BOX(.7, .15, .7), 0x8f8a82, x, yy + 1.45, z), part(new T.ConeGeometry(.65, .5, 6), 0x7d7870, x, yy + 2.2, z)); lan.push(part(BOX(.42, .45, .42), 0xffc070, x, yy + 1.75, z)); cylOb(M, x, z, .5, yy + 2.4); } }
      for (const [px, pz, rx, rz] of PONDS) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3, x = px + Math.cos(a) * (rx + 7), z = pz + Math.sin(a) * (rz + 7), y = hAt(M, x, z); P.push(part(new T.CylinderGeometry(.45, .55, .3, 6), 0x8f8a82, x, y + .15, z), part(new T.CylinderGeometry(.16, .2, 1.1, 8), 0x8f8a82, x, y + .85, z), part(BOX(.7, .15, .7), 0x8f8a82, x, y + 1.45, z), part(new T.ConeGeometry(.65, .5, 6), 0x7d7870, x, y + 2.2, z)); lan.push(part(BOX(.42, .45, .42), 0xffc070, x, y + 1.75, z)); cylOb(M, x, z, .5, y + 2.4); }
      M.g.add(new T.Mesh(mergeP(lan), glowMat(0xffb060, 1.3)));
      // 🌉 kırmızı kemer köprü (üstünde yürünür)
      const bxp = 55, z0 = POND[1] - 20, z1 = POND[1] + 20; for (let k = 0; k <= 40; k++) { const t = k / 40, z = z0 + (z1 - z0) * t, y = 14.25 + Math.sin(t * PI) * 2.3; P.push(part(BOX(2.6, .14, 1.05), 0x8b5a3c, bxp, y, z, Math.cos(t * PI) * .36)); if (k % 4 === 0) for (const s of [-1, 1]) P.push(part(BOX(.14, 1.1, .14), RED, bxp + s * 1.3, y + .55, z)); if (k % 2 === 0) cylOb(M, bxp, z, 1.35, y + .08, true); }
      for (const s of [-1, 1]) { const cv = new T.CatmullRomCurve3([...Array(11)].map((_, k) => V3(bxp + s * 1.3, 14.25 + Math.sin(k / 10 * PI) * 2.3 + 1.1, z0 + (z1 - z0) * k / 10))); M.g.add(new T.Mesh(new T.TubeGeometry(cv, 40, .08, 6), new T.MeshStandardMaterial({ color: RED, roughness: .5 }))); }
      // 🔔 çan köşkü
      const bpx = -26, bpz = -68, bpy = hAt(M, bpx, bpz); for (const [qx, qz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) P.push(part(new T.CylinderGeometry(.22, .24, 4, 10), RED, bpx + qx, bpy + 2, bpz + qz)); P.push(part(new T.ConeGeometry(4.2, 1.8, 4, 1), 0x3a3d42, bpx, bpy + 4.8, bpz, 0, PI / 4), part(BOX(.15, 1, .15), 0x333333, bpx, bpy + 3.6, bpz), part(new T.CylinderGeometry(.6, .8, 1.5, 18, 1, true), 0x7a5a2a, bpx, bpy + 2.5, bpz), part(new T.SphereGeometry(.6, 18, 8, 0, TAU, 0, PI / 2), 0x7a5a2a, bpx, bpy + 3.25, bpz));
      boxOb(M, bpx, bpz, 2.3, 2.3, bpy, bpy + .2, true); M.bell = V3(bpx, bpy, bpz);
      // 🪨 taş bahçesi kayaları
      for (const [x, z, s] of [[-62, 0, 1.4], [-48, 18, 1], [-70, 26, .8], [-40, -4, .7], [-56, 30, 1.1]]) { const y = hAt(M, x, z); P.push(part(rockGeo(x, 2), 0x6f6c68, x, y + .2, z, 0, x, 0, s * 1.4, s, s * 1.1, .2), part(new T.TorusGeometry(s * 1.7, .04, 4, 40), 0xd2cfc8, x, y + .03, z, PI / 2)); cylOb(M, x, z, s * 1.3, y + s, true); }
      solid(M, P, vcMat('japon', { roughness: .7 }));
      // 🐟 koi + nilüferler
      const kg = mergeP([part(new T.SphereGeometry(.18, 10, 8), 0xffffff, 0, 0, 0, 0, 0, 0, .6, .5, 1.8), part(new T.ConeGeometry(.16, .3, 6), 0xffffff, 0, 0, -.42, -PI / 2, 0, 0, 1, 1, .3)]); M.koi = new T.InstancedMesh(kg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .35 }), 16 + PONDS.length * 10); M.koiD = []; const cc = new T.Color();
      for (let i = 0; i < 16 + PONDS.length * 10; i++) { M.koiD.push({ p: i < 16 ? POND : PONDS[(i - 16) / 10 | 0], a: R() * TAU, r: .2 + R() * .65, sp: (.15 + R() * .2) * (R() < .5 ? 1 : -1), y: 13.25 + R() * .2 }); M.koi.setColorAt(i, cc.set(pick(R, [0xff7a1a, 0xffffff, 0xf2b632, 0xff4a2a]))); } M.g.add(M.koi);
      const lp = []; for (let i = 0; i < 34; i++) { const a = R() * TAU, r = Math.sqrt(R()) * .85, x = POND[0] + Math.cos(a) * r * POND[2], z = POND[1] + Math.sin(a) * r * POND[3]; if (Math.abs(x - bxp) < 3) continue; lp.push(part(new T.CircleGeometry(.5 + R() * .3, 14, .3, TAU - .3).rotateX(-PI / 2), 0x3f7a2c, x, 13.63, z, 0, R() * TAU)); if (R() < .35) lp.push(part(new T.SphereGeometry(.14, 8, 6), 0xf7c6d9, x, 13.72, z, 0, 0, 0, 1, .6, 1)); }
      solid(M, lp, vcMat('lily', { roughness: .6, side: T.DoubleSide }), { cast: false });
      airy(M, { n: 900, color: 0xf8c8d8, size: .09, vy: -.55, dr: .9, sw: 1.1, h: 18, box: 50, op: .95 }); },
    ring(M, remote) { const b = M.bell, d = Math.hypot(A.pos.x - M.cx - b.x, A.pos.z - M.cz - b.z), k = remote ? Math.max(.15, 1 - d / 160) : 1; try { for (const [f, g, dd] of [[98, .2, 6], [196, .09, 5], [294, .05, 4], [523, .03, 3]]) H.beep(f, f * .995, dd, 'sine', g * k); } catch (e) {} if (!remote) msg('🔔 ' + tr('Gooong…'), 2); for (let i = 0; i < 60; i++) A.spawnDust(M.cx + b.x + (Math.random() - .5) * 10, b.y + 3 + Math.random() * 4, M.cz + b.z + (Math.random() - .5) * 10, .5, .4, 0, 0, 0xf8c8d8); if (!remote) try { H.netEv('hb', M.i); } catch (e) {} },
    prompt(M) { const p = A.pos, b = M.bell; if (Math.hypot(p.x - M.cx - b.x, p.z - M.cz - b.z) < 4.2) return [pv() + '🔔 ' + tr('Tapınak çanını çal'), () => M.ring(M)]; return null; },
    tick(M, dt) { const k = M.koi; M.koiD.forEach((f, i) => { f.a += dt * f.sp; const Q2 = f.p, x = Q2[0] + Math.cos(f.a) * f.r * Q2[2] * .9, z = Q2[1] + Math.sin(f.a) * f.r * Q2[3] * .9; _m.compose(_p.set(x, f.y + Math.sin(M.t + i) * .05, z), _q.setFromEuler(_e.set(0, -f.a + (f.sp > 0 ? 0 : PI) + Math.sin(M.t * 3 + i) * .2, 0)), _s.set(1, 1, 1)); k.setMatrixAt(i, _m); }); k.instanceMatrix.needsUpdate = true;
      if ((M.bT = (M.bT || 3) - dt) <= 0) { M.bT = 4 + Math.random() * 6; try { H.beep(1400, 2600, .5, 'sine', .015); H.beep(2600, 2400, .12, 'sine', .012, .55); H.beep(2600, 2400, .12, 'sine', .012, .7); } catch (e) {} } } });

  /* =================== 🏛️ 8) ANTİK HARABELER =================== */
  const AMP = [-92, 96, 10, 27, .8, .45];   // tiyatro: merkez x,z · iç/dış yarıçap · basamak derinliği / yüksekliği
  const ampH = (M, x, z) => { const [ax, az, r0, r1, dd, hh] = AMP, dx = x - ax, dz = z - az, r = Math.hypot(dx, dz); if (dz < 0 || r < r0 || r > r1 + .4) return null; const k = Math.min(Math.floor((r - r0) / dd) + 1, Math.round((r1 - r0) / dd)); return M.ampY + k * hh; };
  const RUINS = [[380, 260, .4], [-430, 330, -.8], [540, -40, 1.3], [-300, 620, 2.2], [90, 720, -.3], [-640, 40, .9]];   // 🏛️ dış halkada yeni harabe alanları
  defMap({ key: 'h_antik', icon: '🏛️', name: 'Antik Harabeler', r: 250, spawn: [30, 120, PI * .85],
    area: { bg: 0xcde2f0, fog: [200, 1400], sky: 0x82b8e8, gnd: 0xb0a070, sunC: 0xfff0d6, sunI: 2.1, cloud: .22, sunDir: [.4, .6, .3] },
    envC: [0x5c9cdc, 0xdcecf6, 0xa89a70], snd: [['noise', .016, 780]],
    welcome: 'Antik Harabeler: tepedeki yıkık tapınak, taş tiyatro, zeytinlikler ve deniz. Tiyatronun basamaklarına çıkabilirsin.',
    seaY: 6,
    h(x, z) { const coast = -150 + (vn(x * .01, 0, 60) - .5) * 60, dd = Math.hypot(x, z); let hill = sst(300, 460, dd) * ridged(x * .005, z * .005, 4, 71) * 42 * sst(coast + 60, coast + 220, z); if (hill > 0) for (const [rx, rz] of RUINS) hill *= sst(40, 130, Math.hypot(x - rx, z - rz));
      let h = 10 + fbm(x * .01, z * .01, 4, 61) * 9 + hill + sst(980, 1130, dd) * 25 * (z > coast ? 1 : 0); for (const [rx, rz] of RUINS) { const dr = Math.hypot(x - rx, z - rz); if (dr < 40) h = lerp(10 + fbm(rx * .01, rz * .01, 4, 61) * 9, h, sst(22, 40, dr)); }
      const dh = Math.hypot(x, z - 10); h += (1 - sst(36, 130, dh)) * 26; if (dh < 36) h = lerp(36.6, h, sst(26, 36, dh)); const [ax, az] = AMP, da = Math.hypot(x - ax, z - az); h = lerp(11.2, h, sst(30, 44, da));
      const sea = sst(coast + 10, coast - 30, z); return lerp(h, 2.2 + fbm(x * .02, z * .02, 3, 62) * 2, sea); },
    ground(M, x, z, y, h) { const a = ampH(M, x, z); return a != null ? Math.max(h, a) : h; },
    build(M) {
      const D = this; M.ampY = D.h(AMP[0], AMP[1]); terrain(M, { S: 980, N: 170, tex: 'soil', tile: 4, ns: .9, rough: .95, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .05, z * .05, 3, 63); c.setRGB(.58 + n * .1, .54 + n * .1, .32); c.lerp(new T.Color(.36 + n * .08, .44 + n * .08, .22), sst(.45, .7, fbm(x * .02, z * .02, 3, 64)) * .7); if (ny < .78) c.lerp(new T.Color(.72, .68, .6), .7); if (y < 7.2) c.setRGB(.82, .76, .62); if (y < 5.6) c.setRGB(.5, .52, .46); if (Math.abs(x - 30 + z * .1) < 2.2 && z > 40) c.lerp(new T.Color(.66, .58, .46), .7); } });
      water(M, { S: 3200, y: 6, z: -400, color: 0x1e6a94, op: .88, ns: .55, env: 1.25 }); shore(M, null, 6);
      const MAR = 0xe9e1cf, P = [], R = rng(91), ty = 36.6;
      // 🏛️ tapınak: üç basamak, sütunlar (yivli), kırık sütunlar ve düşmüş parçalar
      for (let k = 0; k < 3; k++) P.push(part(BOX(19 - k * 1.2, .45, 37 - k * 1.2), MAR, 0, ty + .22 + k * .45, 10)); boxOb(M, 0, 10, 8.9, 17.9, ty, ty + 1.35, true);
      const colG = (() => { const g = new T.CylinderGeometry(.78, .86, 1, 20, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - Math.pow(Math.abs(Math.sin(a * 10)), 3) * .06; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
      const cols = []; for (let i = 0; i < 6; i++) cols.push([-7.5 + i * 3, -7]); for (let i = 0; i < 6; i++) cols.push([-7.5 + i * 3, 27]); for (let j = 1; j < 11; j++) { cols.push([-7.5, -7 + j * 3.4]); cols.push([7.5, -7 + j * 3.4]); }
      for (const [x, z] of cols) { const broken = R() < .35, Hc = broken ? 1.5 + R() * 5 : 9; P.push(part(colG, MAR, x, ty + 1.35 + Hc / 2, z, 0, R() * TAU, broken ? (R() - .5) * .04 : 0, 1, Hc, 1, .07)); if (!broken) P.push(part(new T.CylinderGeometry(1.05, .8, .5, 16), MAR, x, ty + 1.35 + Hc + .25, z), part(BOX(2.2, .4, 2.2), MAR, x, ty + 1.35 + Hc + .7, z)); cylOb(M, x, z, .9, ty + 1.35 + Hc + .9);
        if (broken) for (let d = 0; d < 3; d++) { const a = R() * TAU, r = 2 + R() * 4, X0 = x + Math.cos(a) * r, Z0 = z + Math.sin(a) * r, Y0 = Math.abs(X0) < 8.9 && Math.abs(Z0 - 10) < 17.9 ? ty + 1.35 : hAt(M, X0, Z0); P.push(part(colG, MAR, X0, Y0 + .75, Z0, PI / 2, a, 0, 1, 1.4, 1, .08)); } }
      for (const [x0, z0, L] of [[-7.5, -7, 9], [-1.5, 27, 12], [7.5, 6.6, 10.2]]) P.push(part(BOX(L === 10.2 ? 2.2 : L, 1.4, L === 10.2 ? L : 2.2), MAR, x0 + (L === 9 ? 4.5 : 0), ty + 12.4, z0));
      P.push(part(BOX(9, 1.6, 2.2), MAR, 14, hAt(M, 14, 0) + .4, 0, .2, .6, .5));
      // 🎭 tiyatro (basamaklar + sahne)
      const [ax, az, r0, r1, dd, hh] = AMP, prof = [[r0 - .01, 0]]; let k = 0; for (let r = r0; r < r1 - .01; r += dd) { k++; prof.push([r, k * hh], [r + dd, k * hh]); } prof.push([r1 + .4, k * hh], [r1 + .4, 0]);
      const lg = new T.LatheGeometry(prof.slice().reverse().map(([r, y]) => new T.Vector2(r, y)), 48, -PI / 2, PI); P.push(part(lg, 0xd8cfbb, ax, M.ampY, az, 0, 0, 0, 1, 1, 1, .1));
      { const sh = new T.Shape(); sh.moveTo(prof[0][0], 0); for (const [r, y] of prof) sh.lineTo(r, y); const EC = []; for (const s of [-1, 1]) EC.push(part(new T.ShapeGeometry(sh), 0xcfc6b2, ax, M.ampY, az, 0, 0, 0, s, 1, 1)); solid(M, EC, vcMat('ampEnd', { roughness: .7, side: T.DoubleSide })); }
      P.push(part(new T.CylinderGeometry(r0 - .5, r0 - .5, .4, 40, 1, false, -PI / 2, PI), 0xbdb4a2, ax, M.ampY + .2, az), part(BOX(20, .8, 5), 0xcfc6b2, ax, M.ampY + .4, az - 3)); boxOb(M, ax, az - 3, 10, 2.5, M.ampY, M.ampY + .8, true);
      // 🗿 kırık heykeller
      for (const [x, z] of [[22, 60], [38, 74], [-18, 52], [10, 42]]) { const y = hAt(M, x, z), ry = R() * TAU; P.push(part(BOX(1.4, 1.6, 1.4), 0xd8d0be, x, y + .8, z), part(new T.CylinderGeometry(.42, .55, 1.8, 12), MAR, x, y + 2.5, z, 0, ry), part(new T.CylinderGeometry(.3, .42, 1.1, 12), MAR, x, y + 3.9, z, 0, ry, 0, 1.3, 1, .8), part(new T.CylinderGeometry(.11, .12, 1, 8), MAR, x + Math.cos(ry) * .5, y + 3.6, z - Math.sin(ry) * .5, 0, 0, .4), part(new T.CylinderGeometry(.13, .13, .3, 8), MAR, x, y + 4.55, z)); cylOb(M, x, z, .9, y + 4.5); }
      // 🧱 dağınık taş bloklar
      for (const t of spots(M, 70, 65, (x, z, y) => y > 8, 0, 220)) { const s = .4 + R() * .9; P.push(part(BOX(1.4 * s, .8 * s, 1 * s), pick(R, [0xd8d0be, 0xc9c0ac, 0xe6dfcd]), t.x, t.y + .3 * s, t.z, (R() - .5) * .3, R() * PI, (R() - .5) * .3)); cylOb(M, t.x, t.z, .8 * s, t.y + .65 * s, true); }
      // 🏛️ dış halka: yıkık sütun sıraları, kaideler, kemerli kapılar, dağınık bloklar
      for (const [rx, rz, ry] of RUINS) { const y = hAt(M, rx, rz), ca = Math.cos(ry), sa = Math.sin(ry), Wr = (lx, lz) => [rx + lx * ca + lz * sa, rz - lx * sa + lz * ca];
        { const [x, z] = Wr(0, 0); for (let k = 0; k < 2; k++) P.push(part(BOX(15 - k * 1.2, .45, 23 - k * 1.2), MAR, x, y + .22 + k * .45, z, 0, ry)); boxOb(M, x, z, Math.abs(ca) > .5 ? 7.4 : 11.4, Math.abs(ca) > .5 ? 11.4 : 7.4, y, y + .9, true); }
        for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const [x, z] = Wr(sd * 5.6, -9 + i * 4.5); if (R() < .25) continue; const broken = R() < .5, Hc = broken ? 1.2 + R() * 4.5 : 7.5; P.push(part(colG, MAR, x, y + .9 + Hc / 2, z, 0, R() * TAU, 0, 1, Hc, 1, .07)); cylOb(M, x, z, .9, y + .9 + Hc);
          if (broken) { const a = R() * TAU, r = 2 + R() * 3, X0 = x + Math.cos(a) * r, Z0 = z + Math.sin(a) * r; P.push(part(colG, MAR, X0, hAt(M, X0, Z0) + .7, Z0, PI / 2, a, 0, 1, 1.5 + R() * 2, 1, .07)); } }
        if (R() < .6) { const [x, z] = Wr(0, 15); for (const sd of [-1, 1]) { const [px, pz] = Wr(sd * 3.2, 15); P.push(part(BOX(1.6, 6.5, 1.6), MAR, px, y + 3.25, pz, 0, ry)); cylOb(M, px, pz, 1.1, y + 6.5); } P.push(part(BOX(8.4, 1.2, 1.8), MAR, x, y + 7.1, z, 0, ry)); } }
      for (const t of band(M, 240, 465, (x, z, y) => y > 8, 260)) { const s2 = .4 + R() * .9; P.push(part(BOX(1.4 * s2, .8 * s2, 1 * s2), pick(R, [0xd8d0be, 0xc9c0ac, 0xe6dfcd]), t.x, t.y + .3 * s2, t.z, (R() - .5) * .3, R() * PI, (R() - .5) * .3)); cylOb(M, t.x, t.z, .8 * s2, t.y + .65 * s2, true); }
      solid(M, P, vcMat('mermer', { roughness: .6, map: detail('stone').map, normalMap: detail('rock').nrm, normalScale: new T.Vector2(.5, .5) }));
      // 🫒 zeytin, 🌲 servi, çimen, gelincik
      const ok = (x, z, y) => y > 8 && Math.hypot(x, z - 10) > 22 && Math.hypot(x - ax, z - az) > 32;
      const ol = spots(M, 62, 66, ok, 20, 240); ol.forEach(t => { t.s = .8 + R() * .5; }); forest(M, 'olive', ol, { var: 3, r: .35, oh: 3, tint: [.2, .06, .15, .9] });
      const cy = spots(M, 46, 67, ok, 30, 230); cy.forEach(t => { t.s = .8 + R() * .5; }); forest(M, 'cypress', cy, { var: 2, r: .5, oh: 9 });
      tufts(M, 'dry', spots(M, Math.round(2600 * QK()), 68, (x, z, y) => y > 7.5, 0, 240).map(t => Object.assign(t, { s: .6 + R() * .6 })), 1);
      { const okb = (x, z, y) => y > 8 && slopeAt(M, x, z) < .7 && !RUINS.some(([a, b]) => Math.hypot(x - a, z - b) < 16), qk = Math.max(.45, QK());
        const ob2 = band(M, Math.round(330 * qk), 466, okb, 260); ob2.forEach(t => { t.s = .8 + R() * .5; }); cellForest(M, 'olive', ob2, { var: 3, r: .35, oh: 3, tint: [.2, .06, .15, .9] });
        const cb = band(M, Math.round(230 * qk), 467, okb, 260); cb.forEach(t => { t.s = .8 + R() * .5; }); cellForest(M, 'cypress', cb, { var: 2, r: .5, oh: 9 });
        cellTufts(M, 'dry', band(M, Math.round(14000 * QK()), 468, (x, z, y) => y > 7.5, 260).map(t => Object.assign(t, { s: .6 + R() * .6 })), 1);
        cellTufts(M, 'poppy', band(M, Math.round(5000 * QK()), 469, (x, z, y) => y > 8 && fbm(x * .03, z * .03, 2, 70) > .5, 260).map(t => Object.assign(t, { s: .6 + R() * .4 })), .9); }
      tufts(M, 'poppy', spots(M, Math.round(900 * QK()), 69, (x, z, y) => y > 8 && fbm(x * .03, z * .03, 2, 70) > .5, 0, 220).map(t => Object.assign(t, { s: .6 + R() * .4 })), .9);
      M.cic = 0; },
    leave(M) { M.cs = null; },
    tick(M, dt) { M.cic = (M.cic || 0) + dt; if (!M.cs) { try { M.cs = H.loopSnd('noise', .01, 5200); SND.list.push(M.cs); } catch (e) {} } if (M.cs) M.cs.set(.004 + (Math.sin(M.cic * 9) > 0 ? .012 : 0) * (.6 + Math.sin(M.cic * .4) * .4), 5200); } });

  /* =================== 🌕 9) AY ÜSSÜ =================== */
  const CR = (() => { const R = rng(101), L = []; for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 45 + R() * 330, r = 6 + R() * R() * 46; L.push([Math.cos(a) * d, Math.sin(a) * d, r, .25 + R() * .2]); }
    const R2 = rng(131); for (let i = 0; i < 170; i++) { const a = R2() * TAU, d = Math.sqrt(420 * 420 + R2() * (1000 * 1000 - 420 * 420)), r = 6 + R2() * R2() * 62; L.push([Math.cos(a) * d, Math.sin(a) * d, r, .25 + R2() * .2]); } return L; })();   // 🌕 dış halkada 170 yeni krater
  const CRB = (() => { const m = new Map(), C = 120; for (const c of CR) { const reach = c[2] * 2.6; for (let i = Math.floor((c[0] - reach) / C); i <= Math.floor((c[0] + reach) / C); i++) for (let j = Math.floor((c[1] - reach) / C); j <= Math.floor((c[1] + reach) / C); j++) { const k = i * 4096 + j; let L = m.get(k); if (!L) m.set(k, L = []); L.push(c); } } return (x, z) => m.get(Math.floor(x / C) * 4096 + Math.floor(z / C)) || []; })();
  const OUTP = [-520, 430], PROBE = [640, -380];
  defMap({ key: 'h_ay', icon: '🌕', name: 'Ay Üssü', r: 260, spawn: [8, 26, PI],
    area: { outdoor: false, bg: 0x000000, fog: [3000, 9000], sky: 0x2c2c38, gnd: 0x0c0c0e, sunC: 0xffffff, sunI: 2.9 },
    envC: [0x111118, 0x2a2a30, 0x6a6a6a], snd: [['noise', .007, 180]],
    welcome: 'Ay Üssü: düşük yerçekimi — çok yükseğe zıplarsın! Kubbeler, güneş panelleri, iniş aracı; ay aracına bin, kraterleri gez.',
    h(x, z) { const d = Math.hypot(x, z); let h = 20 + fbm(x * .012, z * .012, 5, 100) * 7 + sst(1040, 1210, d) * 70 * ridged(x * .006, z * .006, 4, 102);
      for (const [cx, cz, r, k] of CRB(x, z)) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 1.6) h += q < 1 ? (q * q - 1) * r * k * .6 : 0; if (q > .8 && q < 1.6) h += Math.exp(-(((q - 1.02) / .16) ** 2)) * r * k * .32; }
      { const dq = Math.hypot(x - OUTP[0], z - OUTP[1]); if (dq < 50) h = lerp(20 + fbm(OUTP[0] * .012, OUTP[1] * .012, 5, 100) * 7, h, sst(30, 50, dq)); }   // 🛰️ ikinci küçük istasyon zemini
      return lerp(20.5, h, sst(38, 60, d)); },
    build(M) {
      const D = this; terrain(M, { S: 1000, N: 175, tex: 'regolith', tile: 6, ns: 1.3, rough: .97, h: (x, z) => D.h(x, z),
        col: (c, x, z, y, ny) => { const n = fbm(x * .03, z * .03, 4, 103), m = .42 + n * .22; c.setRGB(m, m * .99, m * .97); for (const [cx, cz, r] of CRB(x, z)) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 1) c.multiplyScalar(.9); else if (q < 2.6) { const a = Math.atan2(z - cz, x - cx); if (Math.sin(a * 9 + r) > .7) c.multiplyScalar(1.12); } } } });
      // ✨ yıldızlar + 🌍 Dünya + ☀️ güneş (gökyüzü kamerayla gelir)
      M.sky = new T.Group(); M.sky.renderOrder = -10; { const n = 3500, p = new Float32Array(n * 3), R = rng(104); for (let i = 0; i < n; i++) { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 300, Math.abs(u) * 300 * (R() < .85 ? 1 : -.3), Math.sin(a) * s * 300], i * 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); { const st = new T.Points(g, new T.PointsMaterial({ color: 0xe8ecff, size: 1.6, sizeAttenuation: false, fog: false, depthTest: false, depthWrite: false })); st.renderOrder = -102; st.frustumCulled = false; M.sky.add(st); }
        const et = canvasTex(512, 256, (c, W, Hh) => { c.fillStyle = '#123a7a'; c.fillRect(0, 0, W, Hh); const im = c.getImageData(0, 0, W, Hh); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const la = Math.abs(y / Hh - .5) * 2, v = fbm(x / W * 8, y / Hh * 4, 5, 105, 8), i = (y * W + x) * 4; if (v > .53) { const g2 = la > .78 ? 235 : 0; im.data[i] = g2 || 70 + v * 90; im.data[i + 1] = g2 || 110 + v * 60; im.data[i + 2] = g2 || 50 + v * 20; } const cl = fbm(x / W * 12 + 3, y / Hh * 6, 4, 106, 12); if (cl > .58) { const k = Math.min(1, (cl - .58) * 5); for (let q = 0; q < 3; q++) im.data[i + q] = im.data[i + q] * (1 - k) + 245 * k; } } c.putImageData(im, 0, 0); });
        const earth = new T.Mesh(new T.SphereGeometry(26, 48, 32), new T.MeshStandardMaterial({ map: et, roughness: .8, fog: false, depthTest: false, depthWrite: false })); earth.position.set(-135, 156, -219); earth.rotation.z = .4; earth.renderOrder = -100; M.sky.add(earth); M.earth = earth;
        const atm = new T.Mesh(new T.SphereGeometry(28, 48, 32), new T.MeshBasicMaterial({ color: 0x3a78d8, side: T.BackSide, fog: false, blending: T.AdditiveBlending, depthTest: false, depthWrite: false })); atm.position.copy(earth.position); atm.renderOrder = -101; M.sky.add(atm);
        const sun = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: new T.Color(1, .98, .92).multiplyScalar(3), fog: false, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, transparent: false })); sun.position.set(230, 130, 130); sun.scale.setScalar(40); sun.renderOrder = -101; M.sky.add(sun); }
      M.g.add(M.sky);
      // 🏠 üs: kubbeler, modüller, tüneller, paneller, anten, iniş pisti, iniş aracı, bayrak
      const P = [], W = 0xeef0f2, GR = 0x9aa0a8, glow = [], gy = 20.5;
      for (const [x, z, r] of [[-14, -8, 7], [14, -14, 5], [-4, -30, 4.5]]) { P.push(part(new T.SphereGeometry(r, 28, 14, 0, TAU, 0, PI / 2), W, x, gy, z), part(new T.TorusGeometry(r, .18, 6, 40), GR, x, gy + .1, z, PI / 2)); for (let k = 1; k < 4; k++) P.push(part(new T.TorusGeometry(r * Math.cos(k * .38), .06, 4, 40), 0xcfd4da, x, gy + r * Math.sin(k * .38), z, PI / 2)); for (let w = 0; w < 6; w++) { const a = w / 6 * TAU; glow.push(part(BOX(.9, .5, .1), 0x9fd8ff, x + Math.cos(a) * r * .92, gy + r * .4, z + Math.sin(a) * r * .92, 0, -a + PI / 2, 0)); } cylOb(M, x, z, r * .95, gy + r, true); }
      for (const [x, z, ry, L] of [[2, -10, 0, 10], [-9, -20, 1.2, 9]]) { P.push(part(new T.CylinderGeometry(1.4, 1.4, L, 16), 0xdfe2e6, x, gy + 1.5, z, PI / 2, ry, 0)); }
      for (const [x, z] of [[2, -30], [8, 6], [24, 4]]) { P.push(part(new T.CylinderGeometry(2.2, 2.2, 9, 20), W, x, gy + 2.4, z, 0, 0, PI / 2), part(BOX(9, .5, .2), 0x9fd8ff, x, gy + 2.6, z + 2.2), part(BOX(.6, 2.4, 2.4), GR, x - 4.6, gy + 2.4, z)); glow.push(part(BOX(8, .4, .08), 0x9fd8ff, x, gy + 2.7, z + 2.22)); boxOb(M, x, z, 4.8, 2.3, gy, gy + 4.6, true); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const x = 34 + i * 4.2, z = -26 + j * 3.2; P.push(part(BOX(.12, 1.6, .12), GR, x, gy + .8, z), part(BOX(3.8, .06, 2.6), 0x1b2a5a, x, gy + 1.7, z, -.5)); }
      P.push(part(new T.CylinderGeometry(.15, .2, 9, 8), GR, -30, gy + 4.5, 10), part(new T.SphereGeometry(2.6, 20, 10, 0, TAU, 0, PI / 2.6), 0xeceef0, -30, gy + 9, 10, -.9, .5, 0)); M.blink = V3(-30, gy + 9.4, 10); cylOb(M, -30, 10, .4, gy + 9);
      { const tx = canvasTex(256, 256, (c) => { c.fillStyle = '#4a4a4e'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#e8c83a'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 112, 0, TAU); c.stroke(); c.fillStyle = '#f2f2f2'; c.font = 'bold 130px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', 128, 136); }); const pad = new T.Mesh(new T.CircleGeometry(12, 40).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tx, roughness: .8 })); pad.position.set(40, gy + .06, 26); pad.receiveShadow = true; M.g.add(pad); }
      const GOLD = 0xc9a23a; P.push(part(new T.CylinderGeometry(2.2, 2.6, 2.2, 8), GOLD, 40, gy + 2.4, 26), part(new T.CylinderGeometry(1.6, 2, 2, 8), 0xd8dce2, 40, gy + 4.5, 26), part(new T.ConeGeometry(.9, 1, 12, 1, true), 0x5a5a5e, 40, gy + .9, 26)); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; P.push(part(new T.CylinderGeometry(.09, .09, 3, 6), GR, 40 + Math.cos(a) * 2.6, gy + 1.4, 26 + Math.sin(a) * 2.6, Math.sin(a) * .45, 0, -Math.cos(a) * .45), part(new T.CylinderGeometry(.5, .5, .1, 12), GR, 40 + Math.cos(a) * 3.3, gy + .05, 26 + Math.sin(a) * 3.3)); } cylOb(M, 40, 26, 2.8, gy + 5.5, true);
      { const ft = canvasTex(256, 160, (c) => { c.fillStyle = '#1f6fd6'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#ffffff'; c.font = 'bold 78px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S.F.T', 128, 84); c.fillStyle = '#ffd23a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(40 + i * 44, 24, 6, 0, TAU); c.fill(); } }); P.push(part(new T.CylinderGeometry(.06, .06, 6, 8), 0xdddddd, 18, gy + 3, 20), part(BOX(2.2, .06, .06), 0xdddddd, 19.1, gy + 5.9, 20)); const fl = new T.Mesh(new T.PlaneGeometry(2.2, 1.4), new T.MeshStandardMaterial({ map: ft, side: T.DoubleSide, roughness: .8 })); fl.position.set(19.15, gy + 5.15, 20); M.g.add(fl); }
      solid(M, P, vcMat('us', { roughness: .45, metalness: .25 })); M.g.add(new T.Mesh(mergeP(glow), glowMat(0x9fd8ff, 1.4)));
      M.bl = new T.Mesh(new T.SphereGeometry(.18, 8, 6), glowMat(0xff2a2a, 4)); M.bl.position.copy(M.blink); M.g.add(M.bl);
      // 🪨 kayalar
      // 🛰️ dış halka: radyo çanağı + modüller + paneller; düşmüş eski sonda
      { const P2 = [], g2 = [], [ox, oz] = OUTP, oy = hAt(M, ox, oz);
        P2.push(part(new T.CylinderGeometry(.5, .8, 10, 10), 0x9aa0a8, ox, oy + 5, oz), part(new T.SphereGeometry(7, 28, 12, 0, TAU, 0, PI / 3.2), 0xeceef0, ox, oy + 12.5, oz, PI - .6, .4, 0), part(new T.CylinderGeometry(.12, .12, 5, 6), 0x9aa0a8, ox, oy + 13, oz + 1.2, .5)); cylOb(M, ox, oz, 1.2, oy + 10);
        for (const [x, z, L] of [[ox + 16, oz - 4, 9], [ox + 16, oz + 8, 7]]) { P2.push(part(new T.CylinderGeometry(2.1, 2.1, L, 18), 0xeef0f2, x, oy + 2.3, z, 0, 0, PI / 2), part(BOX(L * .9, .45, .2), 0x9fd8ff, x, oy + 2.5, z + 2.1)); g2.push(part(BOX(L * .8, .35, .12), 0x9fd8ff, x, oy + 2.5, z + 2.12)); boxOb(M, x, z, L / 2, 2.2, oy, oy + 4.4, true); }
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = ox - 22 + i * 4.2, z = oz - 8 + j * 3.2; P2.push(part(BOX(.12, 1.6, .12), 0x9aa0a8, x, oy + .8, z), part(BOX(3.8, .06, 2.6), 0x1b2a5a, x, oy + 1.7, z, -.5)); }
        const [px, pz] = PROBE, py = hAt(M, px, pz); P2.push(part(new T.CylinderGeometry(1.6, 2, 1.8, 8), 0xc9a23a, px, py + 1.2, pz, .35, .6, .2), part(new T.SphereGeometry(1.1, 14, 10), 0xd8dce2, px + .6, py + 2.2, pz, .3), part(new T.CylinderGeometry(.08, .08, 3, 5), 0x9aa0a8, px - 1, py + 1, pz + 1.5, 1.1, 0, .4), part(BOX(4, .05, 1.4), 0x1b2a5a, px + 2.6, py + .5, pz - .8, .2, .4, .5)); cylOb(M, px, pz, 2.2, py + 2.6);
        solid(M, P2, vcMat('us', { roughness: .45, metalness: .25 })); M.g.add(new T.Mesh(mergeP(g2), glowMat(0x9fd8ff, 1.4))); }
      const R = rng(107), rk = spots(M, 140, 108, (x, z) => Math.hypot(x, z) > 50, 40, 330); rk.forEach(t => { t.s = .3 + R() * R() * 3; t.sy = .6 + R() * .4; t.y -= .25 * t.s; t.rx = R(); }); scatter(M, rockGeo(11, 1), new T.MeshStandardMaterial({ color: 0x7a7a7c, roughness: .97, flatShading: true }), rk, .7);
      { const rb = band(M, 800, 109, (x, z) => Math.hypot(x - OUTP[0], z - OUTP[1]) > 30, 300); rb.forEach(t => { t.s = .3 + R() * R() * 3.4; t.sy = .6 + R() * .4; t.y -= .25 * t.s; t.rx = R(); }); cellScatter(M, rockGeo(11, 1), new T.MeshStandardMaterial({ color: 0x7a7a7c, roughness: .97, flatShading: true }), rb, .7, 700); }
      // 🚙 ay aracı (kraterleri dolaşır)
      const rv = new T.Group(); { const Q = [part(BOX(2.4, .35, 3.4), 0xd8dce2, 0, 1, 0), part(BOX(2.6, .08, 2), 0x1b2a5a, 0, 1.7, -.6), part(BOX(.1, .6, .1), 0x9aa0a8, -.8, 1.45, -1.4), part(BOX(.1, .6, .1), 0x9aa0a8, .8, 1.45, -1.4), part(new T.SphereGeometry(.4, 12, 6, 0, TAU, 0, PI / 2), 0xeeeeee, .8, 2.3, 1.2, -.6), part(new T.CylinderGeometry(.03, .03, 1.2, 5), 0x9aa0a8, .8, 1.8, 1.2)];
        for (const s of [-1, 1]) for (const z of [-1.2, 0, 1.2]) Q.push(part(new T.CylinderGeometry(.45, .45, .35, 14), 0x5a5a5e, s * 1.35, .5, z, 0, 0, PI / 2)); solid({ g: rv }, Q, vcMat('rover', { roughness: .5, metalness: .3 })); } M.g.add(rv);
      const rp = [[14, 30], [60, 60], [120, 20], [150, -60], [90, -140], [10, -150], [-80, -110], [-140, -20], [-90, 70], [-20, 60], [14, 30]].map(([x, z]) => V3(x, 0, z));
      rideable(M, { obj: rv, curve: new T.CatmullRomCurve3(rp), dur: 90, ground: true, gy: .02, icon: '🚙', label: 'Ay aracına bin (krater turu)', go: 'Krater turu başladı!', done: 'Üsse döndük.', seat: V3(0, 1.2, .2), near: 3.6, tick(M2, o) { if (o.state !== 'idle' && Math.random() < .5) { const p = o.obj.position; A.spawnDust(M.cx + p.x, p.y + .3, M.cz + p.z, .8, .5, 0, 0, 0x8a8a8a); } } });
      M.lastG = true; },
    tick(M, dt) { M.sky.position.copy(G.camera.position).sub(M.g.position); M.sky.scale.setScalar(Math.min(1, G.camera.far * .82 / 300)); M.earth.rotation.y += dt * .01; M.bl.visible = (M.t % 1.6) < .25;
      if (!A.onGround && !M.ride) A.vy += 20 * dt * .8;   // 🌕 düşük yerçekimi
      if (A.onGround && !M.lastG) for (let i = 0; i < 10; i++) A.spawnDust(A.pos.x, A.pos.y, A.pos.z, .8, .6, 0, 0, 0x9a9a9a); M.lastG = A.onGround; } });

  /* =================== 💎 10) KRİSTAL MAĞARA =================== */
  const LAKE = [70, 40, 42], LAKES = [[-330, 240, 50], [370, -300, 38], [-150, -480, 44], [420, 330, 34]];   // 💎 dış halkada yeni yer altı gölleri
  defMap({ key: 'h_magara', icon: '💎', name: 'Kristal Mağara', r: 175, spawn: [-40, -30, 0],
    area: { outdoor: false, bg: 0x0c1524, fog: [16, 170], sky: 0x6a7e9c, gnd: 0x1e222c, sunC: 0x7a8aa0, sunI: .12 },
    envC: [0x0a1020, 0x182838, 0x05070a], snd: [['noise', .012, 150]],
    welcome: 'Kristal Mağara: parlayan dev kristaller, yer altı gölü, sarkıtlar. Maden vagonuna binip mağarayı gez!',
    h(x, z) { const d = Math.hypot(x, z); let h = 10 + fbm(x * .03, z * .03, 4, 110) * 3.5 + sst(675, 730, d + (vn(x * .02, z * .02, 111) - .5) * 40) * 34; const dl = Math.hypot(x - LAKE[0], z - LAKE[1]); h = lerp(7, h, sst(LAKE[2] - 10, LAKE[2] + 6, dl)); for (const [a, b, r] of LAKES) { const d2 = Math.hypot(x - a, z - b); if (d2 < r + 8) h = lerp(7, h, sst(r - 10, r + 6, d2)); } return h; },
    ceil(x, z) { return 38 + fbm(x * .02, z * .02, 5, 112) * 16 - sst(655, 730, Math.hypot(x, z)) * 10; },
    treeVis: 230,
    noGuard: false,
    build(M) {
      const D = this; terrain(M, { S: 470, N: 120, tex: 'rock', tile: 5, ns: 1.4, rough: .9, h: (x, z) => D.h(x, z), col: (c, x, z, y) => { const n = fbm(x * .06, z * .06, 3, 113); c.setRGB(.22 + n * .1, .21 + n * .09, .24 + n * .1); } });
      // tavan (içten görünür)
      { const ax = gridAxis(470, Math.round(90 * (COARSE ? .7 : 1)), M.T.ax.X[M.T.N], 2.4), g = gridGeo(ax, (i, j, x, z) => D.ceil(x, z), false), p = g.attributes.position; g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 6, p.getZ(i) / 6);
        const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x2a2830, roughness: .95, map: detail('rock').map, normalMap: detail('rock').nrm, side: T.DoubleSide })); m.receiveShadow = true; M.g.add(m); }
      const R = rng(121);
      // sarkıt + dikit
      const cg = new T.ConeGeometry(1, 1, 7, 3); { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (vn(p.getX(i) * 4, p.getY(i) * 6, 114) - .5) * .4; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } cg.computeVertexNormals(); }
      const stm = new T.MeshStandardMaterial({ color: 0x4a4650, roughness: .8, map: detail('rock').map });
      const tites = []; for (let i = 0; i < 340; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 185, x = Math.cos(a) * d, z = Math.sin(a) * d, L = 1 + R() * R() * 9; tites.push({ x, y: D.ceil(x, z) - L / 2 + .3, z, s: 1, sx: .25 + L * .12, sy: L, sz: .25 + L * .12, rx: PI }); } scatter(M, cg, stm, tites);
      { const t2 = band(M, Math.round(1700 * Math.max(.45, QK())), 122, null, 185, 690).map(t => { const L = 1 + R() * R() * 9; return { x: t.x, y: D.ceil(t.x, t.z) - L / 2 + .3, z: t.z, s: 1, sx: .25 + L * .12, sy: L, sz: .25 + L * .12, rx: PI }; }); cellScatter(M, cg, stm, t2, 0, 230); }   // dış halka sarkıtları
      const mites = spots(M, 150, 115, (x, z) => Math.hypot(x - LAKE[0], z - LAKE[1]) > LAKE[2] + 4 && Math.hypot(x + 40, z + 30) > 8, 0, 180); mites.forEach(t => { const L = 1 + R() * R() * 6; t.y += L / 2 - .2; t.s = 1; t.sx = t.sz = .3 + L * .14; t.sy = L; }); scatter(M, cg, stm, mites); for (const t of mites) if (t.sy > 2) cylOb(M, t.x, t.z, t.sx * .8, t.y + t.sy / 2);
      { const lakeOk = (x, z) => !LAKES.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 4), m2 = band(M, 900, 123, lakeOk, 185, 680); m2.forEach(t => { const L = 1 + R() * R() * 6; t.y += L / 2 - .2; t.s = 1; t.sx = t.sz = .3 + L * .14; t.sy = L; }); cellScatter(M, cg, stm, m2, 0, 230); for (const t of m2) if (t.sy > 2.5) cylOb(M, t.x, t.z, t.sx * .8, t.y + t.sy / 2); }
      for (let i = 0; i < 9 + 34; i++) { const a = i < 9 ? i / 9 * TAU + R() * .4 : R() * TAU, d = i < 9 ? 40 + R() * 110 : 200 + R() * 450, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - LAKE[0], z - LAKE[1]) < LAKE[2] + 6 || LAKES.some(([a2, b2, r2]) => Math.hypot(x - a2, z - b2) < r2 + 8)) continue; const y0 = hAt(M, x, z), y1 = D.ceil(x, z), r = 2.5 + R() * 3; const g = new T.CylinderGeometry(r * .7, r * 1.2, y1 - y0, 12, 8), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const yy = p.getY(k) / (y1 - y0) + .5, w = 1 - Math.sin(yy * PI) * .35 + (vn(p.getX(k), p.getY(k) * .3, 116) - .5) * .4; p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); } g.computeVertexNormals(); const m = new T.Mesh(g, stm); m.position.set(x, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; M.g.add(m); cylOb(M, x, z, r * 1.1, y1); }
      // 💎 kristaller (renk renk, parlar)
      const KC = [0x46e0ff, 0xb36bff, 0xff6bd5, 0x6bff9e], hex = new T.CylinderGeometry(.5, .5, 1, 6); const tip = new T.ConeGeometry(.5, .6, 6); tip.translate(0, .8, 0); const crg = merge([hex.toNonIndexed(), tip.toNonIndexed()], false);
      M.crys = []; KC.forEach((c, ci) => { const L = []; for (const t of spots(M, 24, 117 + ci, (x, z) => Math.hypot(x - LAKE[0], z - LAKE[1]) > LAKE[2] - 2 && Math.hypot(x + 40, z + 30) > 10, 10, 175).concat(band(M, 80, 140 + ci, (x, z) => !LAKES.some(([a, b, r]) => Math.hypot(x - a, z - b) < r - 2), 185, 680))) { const n = 4 + (R() * 6 | 0); M.crys.push({ x: t.x, y: t.y + 1.5, z: t.z, c, f: 400 + ci * 150 + R() * 300, cd: 0 }); for (let k = 0; k < n; k++) { const s = .4 + R() * 1, h = 1.5 + R() * 4; L.push({ x: t.x + (R() - .5) * 2.4, y: t.y - .3, z: t.z + (R() - .5) * 2.4, s: 1, sx: s, sy: h, sz: s, rx: (R() - .5) * .9, rz: (R() - .5) * .9, ry: R() * TAU }); } cylOb(M, t.x, t.z, 1.6, t.y + 3); }
        const im = scatter(M, crg, new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: .08, metalness: 0, clearcoat: 1, transparent: true, opacity: .9 }), L); im.castShadow = false; });
      // 💧 yer altı gölü (ışıldar)
      for (const [a, b, r] of [LAKE].concat(LAKES)) { water(M, { W: r * 2.4, D: r * 2.4, x: a, z: b, y: 8.6, color: 0x0f5a66, op: .85, ns: .5 }); const wm = M.waters[M.waters.length - 1].m.material; wm.emissive = new T.Color(0x0a5a6a); wm.emissiveIntensity = .7; }
      // 🛤️ raylar + destek kirişleri + maden vagonu
      const rp = [[-40, -38], [-10, -70], [40, -60], [110, -20], [120, 70], [60, 110], [-20, 120], [-110, 60], [-120, -20], [-70, -40], [-40, -38]].map(([x, z]) => V3(x, D.h(x, z) + .1, z)); const rc = new T.CatmullRomCurve3(rp), RP = [], N2 = 260;
      for (let i = 0; i <= N2; i++) { const k = i / N2, p = rc.getPointAt(k), t = rc.getTangentAt(k); const y = hAt(M, p.x, p.z) + .08, a = Math.atan2(t.x, t.z); RP.push(part(BOX(1.8, .12, .3), 0x4a3424, p.x, y, p.z, 0, a, 0)); if (i % 12 === 0) { for (const s of [-1, 1]) RP.push(part(BOX(.3, 4, .3), 0x5a4030, p.x + Math.cos(a) * 1.6 * s, y + 2, p.z - Math.sin(a) * 1.6 * s, 0, a, 0)); RP.push(part(BOX(3.6, .3, .3), 0x5a4030, p.x, y + 4, p.z, 0, a, 0)); } }
      solid(M, RP, vcMat('ray', { roughness: .9, map: detail('wood').map })); for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 200; i++) { const k = i / 200, p = rc.getPointAt(k), t = rc.getTangentAt(k), a = Math.atan2(t.x, t.z); pts.push(V3(p.x + Math.cos(a) * .55 * s, hAt(M, p.x, p.z) + .2, p.z - Math.sin(a) * .55 * s)); } M.g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 400, .04, 4), new T.MeshStandardMaterial({ color: 0x8a8a8e, metalness: .8, roughness: .35, envMap: M.env }))); }
      const cart = new T.Group(); solid({ g: cart }, [part(BOX(1.4, .9, 2), 0x6a6e74, 0, .9, 0), part(BOX(1.5, .1, 2.1), 0x3a3d42, 0, 1.35, 0), part(BOX(1.2, .05, 1.8), 0x3a2a1e, 0, .5, 0), ...[-1, 1].flatMap(s => [-.7, .7].map(z => part(new T.CylinderGeometry(.25, .25, .15, 12), 0x2a2a2a, s * .65, .3, z, 0, 0, PI / 2))), part(new T.CylinderGeometry(.04, .04, 1, 6), 0x2a2a2a, .6, 1.8, .9)], vcMat('cart', { roughness: .5, metalness: .5 }));
      const lamp = new T.Mesh(new T.SphereGeometry(.14, 8, 6), glowMat(0xffc070, 3)); lamp.position.set(.6, 2.3, .9); cart.add(lamp); const cl = new T.PointLight(0xffb060, 1.6, 14, 1.5); cl.position.copy(lamp.position); cart.add(cl); M.g.add(cart);
      rideable(M, { obj: cart, curve: rc, dur: 65, ground: true, gy: .1, icon: '🛒', label: 'Maden vagonuna bin', go: 'Mağara turu başladı!', done: 'Tur bitti.', seat: V3(0, .55, 0), near: 3.4, tick(M2, o) { if (o.state === 'ride' && Math.random() < .1) try { H.beep(70 + Math.random() * 30, 60, .15, 'square', .02); } catch (e) {} } });
      // 💡 renkli ışıklar en yakın kristallere taşınır + kafa lambası
      M.pl = KC.concat(KC).slice(0, 6).map(c => { const l = new T.PointLight(c, 6, 46, 1.1); M.g.add(l); M.lights.push(l); return l; });
      M.head = new T.PointLight(0xfff0d8, 3.2, 30, 1.1); M.g.add(M.head); M.lights.push(M.head);
      airy(M, { n: 500, color: 0xa8e8ff, size: .05, vy: .03, dr: .2, h: 10, box: 36, add: true, op: .5 });
      airy(M, { n: 120, color: 0x9fd0e8, size: .06, vy: -7, dr: 0, h: 24, box: 40, op: .7 }); },
    tick(M, dt) { const lx = A.pos.x - M.cx, lz = A.pos.z - M.cz; M.head.position.set(lx, A.pos.y + 2.2, lz);
      if ((M.lT = (M.lT || 0) - dt) <= 0) { M.lT = .5; const s = M.crys.map(c => [c, (c.x - lx) ** 2 + (c.z - lz) ** 2]).sort((a, b) => a[1] - b[1]); M.pl.forEach((l, i) => { const c = s[i] && s[i][0]; if (c) { l.position.set(c.x, c.y + 1.2, c.z); l.color.setHex(c.c); } }); }
      for (const l of M.pl) l.intensity = 5.5 + Math.sin(M.t * 1.7 + l.position.x) * 1;
      M.crys.forEach((c, ci) => { c.cd -= dt; if (c.cd <= 0 && (c.x - lx) ** 2 + (c.z - lz) ** 2 < 6) { c.cd = 2.5; try { H.beep(c.f, c.f, 1.4, 'sine', .05); H.beep(c.f * 2.01, c.f * 2, .9, 'sine', .02); H.netEv('kc', M.i, ci); } catch (e) {} } });
      if ((M.dT = (M.dT || 1) - dt) <= 0) { M.dT = .6 + Math.random() * 2.2; try { const f = 1800 + Math.random() * 1600; H.beep(f, f * .5, .08, 'sine', .03); H.beep(f * .9, f * .45, .08, 'sine', .012, .22); } catch (e) {} } } });

  /* =================== 🎄 11) YILBAŞI KÖYÜ =================== */
  {
    const GY = 10, RA = 30, RB2 = 19, TREE = [0, -39], rin = (x, z, k = 1) => (x / (RA * k)) ** 2 + (z / (RB2 * k)) ** 2;
    const FIRES = [[-48, 4], [48, 4], [-37, -29], [37, -29], [-25, 37], [25, 37]], CAB = [[-41, 50], [41, 50], [-64, 25], [64, 25], [-68, -8], [68, -8], [-61, -40], [61, -40], [-39, -66], [39, -66], [-13, -76], [14, -76], [-24, 66], [24, 66]];
    const YEAR = () => { const d = new Date(); return d.getFullYear() + (d.getMonth() > 5 ? 1 : 0); }, DAYS = () => { const d = new Date(), e = new Date(YEAR(), 0, 1); return Math.max(0, Math.ceil((e - d) / 864e5)); };
    const BUL_LATE = [], COL = [0xff3b3b, 0xffc83d, 0x3ddc6b, 0x3da5ff, 0xff6be0, 0xffffff];
    defMap({ key: 'h_yilbasi', icon: '🎄', name: 'Yılbaşı Köyü', r: 150, spawn: [0, 78, PI],
      area: { bg: 0x1a2748, fog: [95, 640], sky: 0x8ea4dc, gnd: 0x59617e, sunC: 0xbccdff, sunI: 1.05, cloud: .3, sunDir: [.45, .62, -.4], N: .92, sunK: 0 },
      envC: [0x16224a, 0x4a5a8c, 0xaab4cc], snd: [['noise', .018, 300]],
      welcome: 'Yılbaşı Köyü: buz pistinde kay, kamp ateşinin başına otur, uçan kızağa bin. Mutlu yıllar!',
      h(x, z) { const d = Math.hypot(x, z), o = sst(98, 190, d); let h = GY + (fbm(x * .02, z * .02, 3, 201) - .5) * 1.1 * sst(50, 98, d) + o * (fbm(x * .011, z * .011, 4, 202) * 26 - 3);
        h += sst(200, 430, d) * (18 + ridged(x * .0052, z * .0052, 5, 203) * 150); return h; },
      build(M) {
        const D = this, R = rng(2027), few = COARSE || QK() < .5, add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); M.g.add(o); return o; };
        terrain(M, { S: 620, N: 130, tex: 'snow', tile: 5, ns: .7, rough: .78, h: (x, z) => D.h(x, z), col: (c, x, z, y, ny) => { const rock = sst(.76, .58, ny) * (y > 26 ? 1 : 0), n = fbm(x * .05, z * .05, 3, 3); c.setRGB(.88 + n * .08, .92 + n * .06, 1); c.lerp(new T.Color(.3 + n * .1, .31 + n * .1, .36 + n * .08), rock);
          if (Math.abs(x) < 3.6 && z > 20 && z < 84 || Math.abs(Math.sqrt(rin(x, z, 1.32)) - 1) < .07) c.lerp(new T.Color(.72, .68, .66), .55); } });   // süpürülmüş yürüyüş yolları
        const P = [], GL = {}, gl = (k, g) => (GL[k] ||= []).push(g), poly = (x, z, hx, hz, ry, top) => { const c = Math.cos(ry), s = Math.sin(ry), V = []; let mx = 0, mz = 0; for (const [a, b] of [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]) { const px = x + a * c + b * s, pz = z - a * s + b * c; V.push(M.cx + px, M.cz + pz); mx = Math.max(mx, Math.abs(px - x)); mz = Math.max(mz, Math.abs(pz - z)); } M.obs.push({ box: true, poly: V, x: M.cx + x, z: M.cz + z, hx: mx, hz: mz, r: Math.hypot(mx, mz), h: top, top, stand: true, pass: false }); };
        const at = (x, y, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return { p: (g, col, a, b, e, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => P.push(part(g, col, x + a * c + e * s, y + b, z - a * s + e * c, rx, ry, rz, sx, sy, sz)), w: (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c] }; };
        const cyl = (r, h, n = 8, r2) => new T.CylinderGeometry(r2 ?? r, r, h, n), sph = (r, n = 8) => new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0));
        /* 💡 ışık telleri: ampuller (dört grup sırayla yanıp söner) + yumuşak hale */
        const BUL = [[], [], [], []], WIRE = []; let bi = 0; const bulb = (x, y, z, c, g) => BUL[g ?? bi % 4].push([x, y, z, c ?? COL[bi++ % 6]]);
        const strand = (a, b, sag, n, c) => { let q = null; for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - Math.sin(k * PI) * sag, z = lerp(a[2], b[2], k); if (q) WIRE.push(...q, x, y, z); q = [x, y, z]; if (i && i < n) bulb(x, y - .1, z, c); } };
        /* ⛸️ buz pisti */
        { const ice = new T.Mesh(new T.CircleGeometry(1, 72).rotateX(-PI / 2), new T.MeshPhysicalMaterial({ color: 0xbfe2f7, roughness: .12, clearcoat: 1, clearcoatRoughness: .06, envMap: M.env, envMapIntensity: 1.3, normalMap: detail('snow').nrm, normalScale: new T.Vector2(.12, .12), emissive: 0x17324a, emissiveIntensity: .55,
            map: canvasTex(1024, 1024, (g, W) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(110,150,185,.35)'; for (let i = 0; i < 420; i++) { const a = Math.random() * TAU, r = Math.random() * W * .48, x = W / 2 + Math.cos(a) * r, y = W / 2 + Math.sin(a) * r, l = 20 + Math.random() * 110, b = Math.random() * TAU; g.lineWidth = .6 + Math.random(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(b) * l, y + Math.sin(b) * l, x + Math.cos(b + .8) * l * 1.5, y + Math.sin(b + .8) * l * 1.5); g.stroke(); }
              g.strokeStyle = 'rgba(214,40,60,.7)'; g.lineWidth = 10; g.beginPath(); g.arc(W / 2, W / 2, W * .47, 0, TAU); g.stroke(); g.save(); g.translate(W / 2, W / 2); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 16; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 170); g.moveTo(0, 90); g.lineTo(42, 130); g.moveTo(0, 90); g.lineTo(-42, 130); g.stroke(); } g.restore(); }) }));
          ice.scale.set(RA, 1, RB2); ice.receiveShadow = true; add(ice, 0, GY + .06, 0);
          const N = 96; for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, x = Math.cos(a) * (RA + .3), z = Math.sin(a) * (RB2 + .3); if (Math.abs(x) < 3) continue; const ry = Math.atan2(-RA * Math.sin(a), RB2 * Math.cos(a)), L = TAU / N * Math.hypot(RA * Math.sin(a), RB2 * Math.cos(a)) + .06, q = at(x, GY, z, ry); q.p(BOX(.14, .85, L), i % 2 ? 0xf6f8fb : 0xd7263d, 0, .43, 0); q.p(BOX(.24, .1, L), 0xf2f6fb, 0, .9, 0); cylOb(M, x, z, L * .52, GY + 1); } }
        { const st = detail('stone'), mk = (g, rx, ry) => { const m = new T.MeshStandardMaterial({ color: 0xa9adbc, map: st.map.clone(), normalMap: st.nrm.clone(), roughness: .9 }); for (const q of [m.map, m.normalMap]) { q.repeat.set(rx, ry); q.needsUpdate = true; } const o = new T.Mesh(g, m); o.receiveShadow = true; return o; };   // taş yollar
          add(mk(new T.PlaneGeometry(6.4, 36).rotateX(-PI / 2), 2.4, 13.5), 0, GY + .05, 38.5); const rg = new T.RingGeometry(1, 1.105, 90, 1).rotateX(-PI / 2), uv = rg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (i % 91) / 90, i > 90 ? 1 : 0); const w = mk(rg, 80, 1.4); w.scale.set(37.5, 1, 26.5); add(w, 0, GY + .04, 0); }
        /* 🏮 pistin çevresinde direkler ve aralarında ışıklar */
        const PO = []; for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, x = Math.cos(a) * 34.5, z = Math.sin(a) * 23.5; PO.push([x, z]); const q = at(x, GY, z, 0); q.p(cyl(.09, 5.2, 8), 0x23303f, 0, 2.6, 0); q.p(cyl(.2, .35, 10), 0x23303f, 0, .17, 0); q.p(new T.TorusGeometry(.34, .1, 7, 16), 0x2c6b3a, 0, 4, 0); q.p(sph(.09), 0xd7263d, 0, 3.7, .08); gl('warm', part(sph(.24, 12), 0xffe0a0, x, GY + 5.4, z)); q.p(new T.ConeGeometry(.34, .25, 8), 0xf2f6fb, 0, 5.75, 0); cylOb(M, x, z, .18, GY + 5.5); }
        PO.forEach((p, i) => { const b = PO[(i + 1) % 16]; if (Math.abs((p[0] + b[0]) / 2) < 1 && p[1] > 0) strand([p[0], GY + 5.1, p[1]], [b[0], GY + 5.1, b[1]], .3, 14); else strand([p[0], GY + 5.1, p[1]], [b[0], GY + 5.1, b[1]], 1, 16); });
        /* 🎄 dev ağaç */
        { const [tx, tz] = TREE, H0 = GY + .9, LY = 9; P.push(part(cyl(8.6, .5, 40), 0xf2f6fb, tx, GY + .25, tz), part(cyl(7.6, .5, 40), 0xb5273a, tx, GY + .65, tz), part(cyl(.9, 4, 12), 0x4a3021, tx, GY + 2.6, tz)); cylOb(M, tx, tz, 7.6, GY + .9, true); cylOb(M, tx, tz, 3.4, GY + 27);
          for (let i = 0; i < LY; i++) { const r = 6.9 * (1 - i / (LY + .4)) + .4, y = H0 + 2.9 + i * 2.35, g = new T.ConeGeometry(r, 4.1, 26, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), w = 1 + Math.sin(a * 13 + i * 2) * .07; p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); } g.computeVertexNormals(); P.push(part(g, i % 2 ? 0x1d5631 : 0x22633a, tx, y, tz, 0, i * .8, 0, 1, 1, 1, .2)); if (i % 2 === 0) P.push(part(new T.ConeGeometry(r * .62, 1.3, 20), 0xeaf2fa, tx, y + 1.3, tz)); }
          const N = few ? 260 : 460; for (let i = 0; i < N; i++) { const k = i / N, y = H0 + 1.4 + k * 21.6, r = 6.95 * (1 - k) + .3, a = k * TAU * 11; bulb(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r); }
          const orn = []; for (let i = 0; i < 170; i++) { const k = Math.sqrt(R()) * .93, y = H0 + 1.6 + (1 - k) * 21, r = 6.7 * k + .35, a = R() * TAU; orn.push({ x: tx + Math.cos(a) * r, y, z: tz + Math.sin(a) * r, s: .2 + R() * .22 }); }
          const om = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ metalness: .75, roughness: .18, envMap: M.env }), orn.length), OC = [0xe0243f, 0xffc531, 0x2f8bff, 0xe9edf5, 0xb14aed].map(c => new T.Color(c)); orn.forEach((t, i) => { _m.compose(_p.set(t.x, t.y, t.z), _q.identity(), _s.setScalar(t.s)); om.setMatrixAt(i, _m); om.setColorAt(i, OC[i % 5]); }); om.computeBoundingSphere(); M.g.add(om);
          const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2, r = i % 2 ? .62 : 1.5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const sg = new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08 }); sg.translate(0, 0, -.15); M.star = add(new T.Mesh(sg, new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.7, .55), toneMapped: false })), tx, H0 + 25.2, tz);
          const PC = [[0xd7263d, 0xffd34d], [0x2f8f4e, 0xf6f6f6], [0x2f6fd0, 0xffffff], [0xffc83d, 0xc0203a], [0x8d3fc4, 0xffe08a]]; for (let i = 0; i < 46; i++) { const a = R() * TAU, r = 6 + R() * 4.6, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r, s = .45 + R() * .65, h = s * (.6 + R() * .6), [c, b] = PC[i % 5], y = GY + (r < 7.4 ? .9 : r < 8.6 ? .5 : 0), q = at(x, y, z, R() * 3); q.p(BOX(s, h, s), c, 0, h / 2, 0); q.p(BOX(s * 1.02, h * 1.01, s * .16), b, 0, h / 2, 0); q.p(BOX(s * .16, h * 1.01, s * 1.02), b, 0, h / 2, 0); for (const k of [-1, 1]) q.p(new T.TorusGeometry(s * .15, s * .045, 5, 10), b, k * s * .14, h + s * .1, 0, 0, k * .5); }
          for (const i of [1, 4, 7, 9, 12, 14]) strand([tx, GY + 19, tz], [PO[i][0], GY + 5.1, PO[i][1]], 3.2, few ? 18 : 30, 0xffd58a); }
        /* 🏠 odun evler (kütük duvar, karlı çatı, ışıklı saçak, tüten baca, çelenkli kapı) */
        M.chim = []; CAB.forEach(([hx, hz], n) => { const ry = Math.atan2(-hx, -hz), y = hAt(M, hx, hz) - .15, q = at(hx, y, hz, ry), w = 6.6 + (n % 3) * .8, d = 7.6, hh = 3.3, WL = [0x7a5231, 0x6a4527, 0x8a5e38][n % 3], sl = .72, rh = Math.tan(sl) * w / 2;
          q.p(BOX(w + .7, .6, d + .7), 0x6f7278, 0, .3, 0); for (let i = 0; i < 8; i++) { const ly = .8 + i * .41, o = i % 2 ? .22 : 0; for (const s of [-1, 1]) { q.p(cyl(.23, w + .7, 7).rotateZ(PI / 2), i % 2 ? WL : new T.Color(WL).multiplyScalar(.88).getHex(), 0, ly, s * d / 2); P.push(part(cyl(.23, d + .7, 7).rotateX(PI / 2), i % 2 ? WL : new T.Color(WL).multiplyScalar(.9).getHex(), ...q.w(s * w / 2, ly + .2, 0), 0, ry, 0)); } } q.p(BOX(w - .1, hh + .2, d - .1), 0x4d3320, 0, .6 + hh / 2, 0);
          for (const s of [-1, 1]) { const L = w / 2 / Math.cos(sl) + .8; q.p(BOX(L, .2, d + 1.6), 0x3f2a1c, s * w / 4, .75 + hh + rh / 2 + .12, 0, 0, -s * sl); q.p(BOX(L + .1, .34, d + 1.75), 0xf3f7fc, s * w / 4 - s * .05, .75 + hh + rh / 2 + .42, 0, 0, -s * sl); for (let k = 0; k < 5; k++) q.p(new T.ConeGeometry(.06, .3 + (k * 7 % 4) * .09, 5).rotateX(PI), 0xd6ecfb, s * (w / 2 + .52), .4 + hh, -d / 2 + .8 + k * 1.6);
            const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(new Float32Array([-w / 2, 0, 0, w / 2, 0, 0, 0, rh, 0]), 3)); tg.computeVertexNormals(); q.p(s > 0 ? tg : tg.rotateY(PI), 0x5d4129, 0, .7 + hh, s * d / 2); }
          q.p(BOX(.95, 3.4, .95), 0x726b66, w * .27, 1 + hh + 1.6, -d * .22); q.p(BOX(1.2, .25, 1.2), 0xf3f7fc, w * .27, 1 + hh + 3.4, -d * .22); M.chim.push(V3(...q.w(w * .27, 1 + hh + 3.7, -d * .22)));
          q.p(BOX(1.25, 2.2, .14), [0x9c2b2b, 0x2d5d3a, 0x2f4f7f][n % 3], 0, 1.75, d / 2 + .24); q.p(new T.TorusGeometry(.34, .11, 7, 18), 0x2c6b3a, 0, 2.15, d / 2 + .36); for (let k = 0; k < 6; k++) q.p(sph(.06, 6), 0xd7263d, Math.cos(k) * .34, 2.15 + Math.sin(k) * .34, d / 2 + .45); q.p(BOX(2.4, .16, 1.5), 0x5d4129, 0, .62, d / 2 + 1); for (const s of [-1, 1]) q.p(cyl(.07, 2.4, 6), 0x5d4129, s * 1.1, 1.8, d / 2 + 1.6); q.p(BOX(2.8, .16, 1.9), 0xf3f7fc, 0, 3.05, d / 2 + 1, .16);
          for (const [wx, wz, wr] of [[-w * .32, d / 2 + .24, 0], [w * .32, d / 2 + .24, 0], [w / 2 + .24, .4, PI / 2], [-w / 2 - .24, .4, PI / 2]]) { const c = q.w(wx, 2.2, wz); gl('win', part(BOX(1, 1, .08), 0xffc570, ...c, 0, ry + wr)); P.push(part(BOX(1.24, .1, .16), 0x2b1d12, ...q.w(wx, 2.75, wz), 0, ry + wr), part(BOX(1.3, .14, .26), 0xf3f7fc, ...q.w(wx, 1.66, wz), 0, ry + wr), part(BOX(.06, 1.05, .12), 0x2b1d12, ...c, 0, ry + wr), part(BOX(1.05, .06, .12), 0x2b1d12, ...c, 0, ry + wr)); }
          const top = .95 + hh + rh, e = d / 2 + .85; for (const s of [-1, 1]) { strand(q.w(s * (w / 2 + .55), .55 + hh, e), q.w(0, top + .12, e), .12, 9); strand(q.w(s * (w / 2 + .6), .5 + hh, -e), q.w(s * (w / 2 + .6), .5 + hh, e), .12, few ? 8 : 14); }
          for (let k = 0; k < 7; k++) q.p(cyl(.16, 1.1, 7).rotateX(PI / 2), 0x7a5231, -w / 2 - .75, .2 + (k > 3 ? .3 : 0), -d * .3 + (k % 4) * .34 + (k > 3 ? .17 : 0));   // odun yığını
          poly(hx, hz, w / 2 + .4, d / 2 + .4, ry, y + .95 + hh + rh * .6); });
        /* 🔥 kamp ateşleri + kamp sandalyeleri */
        const CH = [[], [], []], seats = [], seats2 = []; M.fl = []; FIRES.forEach(([x, z], f) => { for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; P.push(part(rockGeo(k, 0), 0x767b82, x + Math.cos(a) * .95, GY + .12, z + Math.sin(a) * .95, 0, a, 0, .27, .22, .24)); } for (let k = 0; k < 5; k++) P.push(part(cyl(.1, 1.15, 7), 0x4a3021, x + Math.cos(k * 1.257) * .25, GY + .4, z + Math.sin(k * 1.257) * .25, Math.sin(k * 1.257) * -.55, 0, Math.cos(k * 1.257) * .55)); cylOb(M, x, z, 1, GY + .5);
          for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + f, cx = x + Math.cos(a) * 3.1, cz = z + Math.sin(a) * 3.1, ry = Math.atan2(x - cx, z - cz); CH[(k + f) % 3].push({ x: cx, y: GY, z: cz, ry, s: 1 }); seats.push([cx, cz, ry, k]); cylOb(M, cx, cz, .26, GY + .46, true); }
          const q = at(x + 4.6, GY, z + 1.5, f); q.p(cyl(.45, .5, 12), 0x7a5231, 0, .25, 0); q.p(cyl(.5, .05, 12), 0xf3f7fc, 0, .52, 0); for (const k of [-.18, .16]) { q.p(cyl(.07, .16, 8), k > 0 ? 0xd7263d : 0xf6f6f6, k, .62, k * .6); q.p(sph(.05, 6), 0xffffff, k, .71, k * .6); } });
        [0xc0392b, 0x2f6fb5, 0x2f8f4e].forEach((c, i) => { const L = []; for (const s of [-1, 1]) { L.push(part(BOX(.035, .76, .035), 0xaeb7c0, s * .27, .3, 0, .75), part(BOX(.035, .76, .035), 0xaeb7c0, s * .27, .3, 0, -.75), part(BOX(.035, .6, .035), 0xaeb7c0, s * .29, .76, -.26, -.2), part(BOX(.07, .035, .44), 0x23282f, s * .32, .64, -.02)); } L.push(part(BOX(.54, .035, .46), c, 0, .42, 0, .08), part(BOX(.54, .52, .035), c, 0, .77, -.27, -.2), part(BOX(.5, .06, .4), 0xf3f7fc, 0, .455, -.02, .08, 0, 0, .001, .001, .001)); scatter(M, mergeP(L), vcMat('kampS', { roughness: .7 }), CH[i]); });
        { const fg = mergeP([...Array(9)].map((_, i) => { const a = i * 2.4, r = i ? .1 + (i % 3) * .14 : 0, h = i ? .65 + (i * 37 % 5) * .15 : 1.55, g = new T.ConeGeometry(.24 - i * .012, h, 7, 4).translate(0, h / 2, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getY(k) / h; p.setX(k, p.getX(k) + Math.sin(u * 4 + i) * .1 * u); p.setZ(k, p.getZ(k) + Math.cos(u * 3.4 + i * 2) * .1 * u); } return part(g, [0xff5a12, 0xff8a1e, 0xffb83a][i % 3], Math.cos(a) * r, 0, Math.sin(a) * r); })), fm = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }); fm.color.setScalar(1.25);
          FIRES.forEach(([x, z], i) => { const m = add(new T.Mesh(fg, fm), x, GY + .2, z); M.fl.push(m); if (i < (few ? 2 : 4)) { const l = new T.PointLight(0xff9a3d, 5, 19, 1.4); add(l, x, GY + 1.5, z); M.lights.push(l); (M.fli ||= []).push(l); } }); const l = new T.PointLight(0xffdf9a, 7, 46, 1.1); add(l, TREE[0], GY + 9, TREE[1] + 9); M.lights.push(l); }
        /* 🍭 pazar tezgâhları, kemer, şeker bastonları, kardan adamlar */
        const STL = []; for (const z of [33, 39, 45]) for (const s of [-1, 1]) STL.push([s * 8.6, z, s > 0 ? -PI / 2 : PI / 2]); STL.push([-17, -41, PI / 2 - .3], [17, -41, -PI / 2 + .3], [-15, -50, PI / 2], [15, -50, -PI / 2]);
        STL.forEach(([x, z, ry], n) => { const q = at(x, GY, z, ry), c = [0xc8283c, 0x2f8f4e, 0x2f6fb5, 0xd9902f][n % 4]; q.p(BOX(3.6, .95, 1.1), 0x7a5231, 0, .48, .5); q.p(BOX(3.8, .08, 1.35), 0x9a6d42, 0, .99, .5); for (const a of [-1.75, 1.75]) for (const b of [-1.1, 1]) q.p(BOX(.12, 2.9, .12), 0x5d4129, a, 1.45, b); q.p(BOX(3.6, 1.9, .08), 0x6a4527, 0, 1.4, -1.12); for (let k = 0; k < 8; k++) q.p(BOX(.48, .07, 3), k % 2 ? 0xf6f6f6 : c, -1.68 + k * .48, 2.98, 0, .16); q.p(BOX(3.9, .16, 2.6), 0xf3f7fc, 0, 3.12, -.15, .16);
          for (let k = 0; k < 11; k++) { const a = -1.5 + k * .3, t = n % 5; if (t === 0) { q.p(cyl(.07, .16, 8), k % 2 ? 0xd7263d : 0xf6f6f6, a, 1.11, .55); } else if (t === 1) q.p(sph(.12, 10), COL[k % 5], a, 1.13, .5 + (k % 2) * .25); else if (t === 2) { q.p(BOX(.22, .2, .22), COL[(k + 2) % 5], a, 1.13, .55); q.p(BOX(.05, .21, .23), 0xffffff, a, 1.13, .55); } else if (t === 3) { q.p(cyl(.11, .05, 10), 0xb9793f, a, 1.06, .5); q.p(new T.TorusGeometry(.09, .035, 6, 12).rotateX(PI / 2), 0xf6a5c0, a, 1.1, .5); } else { q.p(new T.TorusGeometry(.1, .03, 6, 10, PI), k % 2 ? 0xd7263d : 0xffffff, a, 1.25, .5); q.p(cyl(.03, .25, 6), k % 2 ? 0xd7263d : 0xffffff, a + .1, 1.14, .5); } }
          strand(q.w(-1.9, 2.85, 1.55), q.w(1.9, 2.85, 1.55), .18, 11); poly(x, z, 1.9, 1.25, ry, GY + 1); });
        for (let z = 30; z <= 48; z += 3) strand([-6.6, GY + 4.4 + (z % 2) * .2, z], [6.6, GY + 4.4 + ((z + 1) % 2) * .2, z + 2], .9, 15);
        for (const s of [-1, 1]) for (const z of [30, 36, 42, 48, 50]) { P.push(part(cyl(.08, 4.6, 7), 0x5d4129, s * 6.6, GY + 2.3, z)); }
        const cane = (x, z, k, ry) => { const q = at(x, GY, z, ry); for (let i = 0; i < 8; i++) q.p(cyl(.13 * k, .32 * k, 8), i % 2 ? 0xf8f8f8 : 0xd7263d, 0, (.16 + i * .32) * k, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * PI + .22; q.p(cyl(.13 * k, .3 * k, 8), i % 2 ? 0xf8f8f8 : 0xd7263d, (.5 - Math.cos(a) * .5) * k, (2.56 + Math.sin(a) * .5) * k, 0, 0, PI / 2 - a + PI / 2); } cylOb(M, x, z, .16 * k, GY + 2.6 * k); };
        for (let z = 26; z < 70; z += 7) for (const s of [-1, 1]) if (z !== 54) cane(s * 4.4, z, 1, s > 0 ? PI : 0); cane(-31, 26, 1.5, 0); cane(31, 26, 1.5, PI); cane(-10, -27, 1.4, 0); cane(10, -27, 1.4, PI);
        const smL = [[-9, 25.5], [31, -24], [-31, -24], [-13, 56], [13, 56], [-50, -20], [52, 34], [-52, 38], [8, -60]]; smL.forEach(([x, z], n) => { const y = hAt(M, x, z), q = at(x, y, z, Math.atan2(-x, -z)), k = .85 + (n % 3) * .18, c = [0xd7263d, 0x2f6fb5, 0x2f8f4e][n % 3]; q.p(sph(.85 * k, 16), 0xf4f7fb, 0, .75 * k, 0); q.p(sph(.6 * k, 14), 0xf4f7fb, 0, 1.95 * k, 0); q.p(sph(.42 * k, 14), 0xf4f7fb, 0, 2.8 * k, 0); q.p(new T.ConeGeometry(.07 * k, .5 * k, 7).rotateX(PI / 2), 0xff7a1a, 0, 2.8 * k, .6 * k); for (const s of [-1, 1]) { q.p(sph(.05 * k, 6), 0x111111, s * .15 * k, 2.92 * k, .38 * k); q.p(cyl(.03 * k, 1.1 * k, 5), 0x4a3526, s * .85 * k, 2.2 * k, 0, 0, -s * 1); } for (let i = 0; i < 3; i++) q.p(sph(.05 * k, 6), 0x111111, 0, (1.7 + i * .22) * k, .57 * k); q.p(new T.TorusGeometry(.42 * k, .1 * k, 7, 16).rotateX(PI / 2), c, 0, 2.42 * k, 0); q.p(BOX(.18 * k, .6 * k, .08 * k), c, .25 * k, 2.12 * k, .5 * k); if (n % 2) { q.p(cyl(.3 * k, .42 * k, 12), 0x20242b, 0, 3.4 * k, 0); q.p(cyl(.46 * k, .05, 14), 0x20242b, 0, 3.2 * k, 0); } else { q.p(new T.ConeGeometry(.36 * k, .75 * k, 12), 0xd7263d, 0, 3.5 * k, 0); q.p(new T.TorusGeometry(.35 * k, .09 * k, 6, 14).rotateX(PI / 2), 0xffffff, 0, 3.16 * k, 0); q.p(sph(.11 * k, 8), 0xffffff, 0, 3.9 * k, 0); } cylOb(M, x, z, .8 * k, y + 2.4 * k); });
        /* 🧊 buz heykeller, piknik masaları, yer fenerleri, küçük süslü çamlar, kar yığınları */
        { const IC = [], ic = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => IC.push(part(g, 0xbfe9ff, x, y, z, rx, ry, rz, s, s, s, .02));
          [[-20, 27.5], [-41, 21], [41, 21], [-43, -14], [43, -14], [-24, -33], [24, -33], [-31, 48], [31, 48]].forEach(([x, z], n) => { const y = GY + .6; P.push(part(BOX(1.8, .6, 1.8), 0xeaf2fa, x, GY + .3, z)); gl('ice', part(BOX(1.86, .08, 1.86), 0x59c8ff, x, GY + .56, z)); cylOb(M, x, z, 1, GY + 2.6, true);
            if (n % 3 === 0) for (let k = 0; k < 6; k++) { ic(BOX(.12, 2.1, .12), x, y + 1.35, z, 0, 0, k * PI / 6 * 2); ic(BOX(.1, .5, .1), x + Math.sin(k * PI / 3) * .72, y + 1.35 + Math.cos(k * PI / 3) * .72, z, 0, 0, -k * PI / 3 + .8); ic(BOX(.1, .5, .1), x + Math.sin(k * PI / 3) * .72, y + 1.35 + Math.cos(k * PI / 3) * .72, z, 0, 0, -k * PI / 3 - .8); }
            else if (n % 3 === 1) { ic(sph(.62, 14), x, y + .7, z); ic(sph(.42, 14), x, y + 1.6, z + .08); for (const s of [-1, 1]) { ic(sph(.15, 8), x + s * .3, y + 1.95, z); ic(sph(.2, 8), x + s * .5, y + .85, z + .35); ic(sph(.24, 8), x + s * .34, y + .16, z + .4); } ic(sph(.17, 8), x, y + 1.52, z + .46); }
            else for (let k = 0; k < 7; k++) { const a = k * 2.4, h = k ? .8 + (k * 5 % 4) * .28 : 2.6; ic(new T.CylinderGeometry(.02, .26, h, 6), x + Math.cos(a) * (k ? .45 : 0), y + h / 2, z + Math.sin(a) * (k ? .45 : 0), Math.sin(a) * (k ? .3 : 0), 0, -Math.cos(a) * (k ? .3 : 0)); } });
          const im = new T.Mesh(mergeP(IC), new T.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .78, roughness: .08, clearcoat: 1, envMap: M.env, envMapIntensity: 1.6, emissive: 0x2a8fd0, emissiveIntensity: .5 })); im.castShadow = true; M.g.add(im);
          [[-19, 34], [19, 45], [-19, 45], [-54, 16], [54, 16], [-30, -54], [30, -54]].forEach(([x, z], n) => { const q = at(x, GY, z, n * .7); q.p(BOX(2.2, .09, .85), 0x8a5e38, 0, .78, 0); q.p(BOX(2, .1, .7), 0xf3f7fc, .05, .85, 0); for (const s of [-1, 1]) { q.p(BOX(2.2, .08, .3), 0x8a5e38, 0, .46, s * .72); q.p(BOX(.1, .8, 1.5), 0x5d4129, s * .8, .4, 0); const c = q.w(0, 0, s * .72); seats2.push([c[0], c[2], n * .7 + (s > 0 ? PI : 0), 2]); } for (const k of [-.6, 0, .55]) { q.p(cyl(.06, .15, 8), COL[(n + 2) % 5], k, .97, .15); } gl('warm', part(BOX(.2, .28, .2), 0xffd890, ...q.w(.3, 1.04, -.12))); poly(x, z, 1.15, .95, n * .7, GY + .82); });
          for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, k = i % 2 ? 1.0 : 1, x = Math.cos(a) * 42.6 * k, z = Math.sin(a) * 31 * k; if (Math.abs(x) < 7 && z > 0 || FIRES.some(([b, c]) => Math.hypot(x - b, z - c) < 5) || Math.hypot(x - 20, z - 30) < 6 || Math.hypot(x - TREE[0], z - TREE[1]) < 11) continue; P.push(part(BOX(.3, .06, .3), 0x23303f, x, GY + .05, z), part(BOX(.34, .07, .34), 0x23303f, x, GY + .5, z), part(new T.ConeGeometry(.24, .16, 4), 0xf3f7fc, x, GY + .6, z, 0, PI / 4)); gl('warm', part(BOX(.22, .38, .22), 0xffc870, x, GY + .27, z)); }
          for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 44 + R() * 44, x = Math.cos(a) * d, z = Math.sin(a) * d, s = .7 + R() * 1.5; if (Math.abs(x) < 9 && z > 0 || CAB.some(([b, c]) => Math.hypot(x - b, z - c) < 7) || FIRES.some(([b, c]) => Math.hypot(x - b, z - c) < 6)) continue; P.push(part(sph(1, 12), 0xeef4fb, x, hAt(M, x, z) - .12 * s, z, 0, a, 0, s * 1.3, s * .5, s)); } }
        { const z = 54, W = 6.2; for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) P.push(part(cyl(.42, .5, 12), i % 2 ? 0xf8f8f8 : 0xd7263d, s * W, GY + .25 + i * .5, z)); P.push(part(sph(.6, 12), 0xf3f7fc, s * W, GY + 6.4, z)); cylOb(M, s * W, z, .5, GY + 6.6); }
          P.push(part(new T.TorusGeometry(W, .32, 8, 36, PI), 0x2c6b3a, 0, GY + 6, z, 0, 0, 0, 1, .55, 1)); for (let i = 1; i < 26; i++) { const a = i / 26 * PI; bulb(Math.cos(a) * W, GY + 6 + Math.sin(a) * W * .55, z + .38); bulb(Math.cos(a) * W, GY + 6 + Math.sin(a) * W * .55, z - .38); }
          const tx = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#7d1022'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd66b'; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fff4d0'; g.font = '900 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tr('MUTLU YILLAR'), w / 2, h / 2 + 8, w - 70); }), sm = new T.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .75, roughness: .6 });
          for (const s of [0, PI]) { const m = add(new T.Mesh(new T.PlaneGeometry(8.4, 2.1), sm), 0, GY + 7.2, z + (s ? -.2 : .2)); m.rotation.y = s; } P.push(part(BOX(8.7, 2.4, .3), 0x4a0c16, 0, GY + 7.2, z));
          const SG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, SP = { a: [0, 1.7, 1], b: [.62, .85, 0], c: [.62, -.85, 0], d: [0, -1.7, 1], e: [-.62, -.85, 0], f: [-.62, .85, 0], g: [0, 0, 1] };
          String(YEAR()).split('').forEach((ch, i) => { for (const k of SG[ch]) { const [a, b, hz] = SP[k]; gl('gold', part(hz ? BOX(1, .26, .35) : BOX(.26, 1.2, .35), 0xffd76a, -2.85 + i * 1.9 + a * .8, GY + 11.15, z, 0, 0, 0, 1, 1, 1, 0).translate(0, b * .8, 0)); } });
          M.dayC = document.createElement('canvas'); M.dayC.width = 512; M.dayC.height = 384; M.dayT = new T.CanvasTexture(M.dayC); M.dayT.colorSpace = T.SRGBColorSpace; const b = add(new T.Mesh(new T.PlaneGeometry(3.2, 2.4), new T.MeshStandardMaterial({ map: M.dayT, emissive: 0xffffff, emissiveMap: M.dayT, emissiveIntensity: .7 })), -12.6, GY + 2.7, -24.5); P.push(part(BOX(3.5, 2.7, .16), 0x5d4129, -12.6, GY + 2.7, -24.6), part(cyl(.1, 1.6, 7), 0x5d4129, -13.8, GY + .8, -24.6), part(cyl(.1, 1.6, 7), 0x5d4129, -11.4, GY + .8, -24.6), part(BOX(3.8, .2, .5), 0xf3f7fc, -12.6, GY + 4.15, -24.6)); cylOb(M, -12.6, -24.6, 1.4, GY + 4); }
        /* 🦌 geyikler ve uçan kızak */
        const deer = (L, x, y, z, k = 1, nose = 0x222222) => { const c = 0x8a5a35, p = (g, col, a, b, e, rx = 0, rz = 0) => L.push(part(g, col, x + a * k, y + b * k, z + e * k, rx, 0, rz, k, k, k)); p(new T.CapsuleGeometry(.24, .75, 3, 9).rotateX(PI / 2), c, 0, 1.05, 0); for (const s of [-1, 1]) for (const e of [-.38, .38]) p(cyl(.055, .95, 6), 0x6a4226, s * .14, .47, e); p(cyl(.13, .65, 8), c, 0, 1.45, .55, .5); p(new T.CapsuleGeometry(.12, .25, 3, 8).rotateX(PI / 2), c, 0, 1.78, .8); p(sph(.065, 7), nose, 0, 1.77, 1.06); p(sph(.09, 6), 0xffffff, 0, 1.15, -.62); for (const s of [-1, 1]) { p(cyl(.022, .55, 5), 0xd9c39a, s * .2, 2.12, .66, -.15, -s * .5); p(cyl(.018, .3, 5), 0xd9c39a, s * .38, 2.28, .72, .5, -s * .9); p(cyl(.018, .26, 5), 0xd9c39a, s * .2, 2.3, .56, -.5, 0); } p(new T.TorusGeometry(.17, .035, 6, 12).rotateX(PI / 2 + .5), 0xd7263d, 0, 1.4, .5); };
        for (const [x, z] of [[-21, -57], [-17.5, -59], [22, -57], [27, 24.5]]) { deer(P, x, GY, z, 1.05); cylOb(M, x, z, .5, GY + 1.6); }
        { const L = [], sg = new T.Group(); L.push(part(BOX(1.5, .12, 2.1), 0x8e1b2b, 0, .55, 0), part(BOX(1.5, .8, .12), 0xb5273a, 0, .95, -1), part(BOX(1.5, .5, .1), 0xb5273a, 0, .8, 1.02, -.25), part(BOX(1.3, .16, .6), 0x3a2618, 0, .8, -.55)); for (const s of [-1, 1]) { L.push(part(BOX(.1, .6, 2.1), 0xb5273a, s * .75, .85, 0), part(BOX(.12, .08, 2.15), 0xffd34d, s * .75, 1.17, 0), part(BOX(.08, .1, 3), 0xffd34d, s * .62, .12, .15), part(new T.TorusGeometry(.35, .05, 6, 10, PI / 2).rotateY(PI / 2), 0xffd34d, s * .62, .47, 1.65)); for (const e of [-.7, .7]) L.push(part(cyl(.035, .45, 6), 0xffd34d, s * .62, .33, e)); }
          for (let i = 0; i < 5; i++) L.push(part(BOX(.4, .36, .36), [0x2f8f4e, 0xffc83d, 0x2f6fd0, 0xd7263d, 0xf6f6f6][i], -.45 + (i % 3) * .45, 1.05 + (i > 2 ? .34 : 0), -1.32)); for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { deer(L, s * .55, 0, 2.9 + r * 1.9, .9, r === 2 && s > 0 ? 0xff2020 : 0x222222); L.push(part(BOX(.03, .03, 1.9), 0x5a2a18, s * .55, .95, 1.95 + r * 1.9)); }
          const m = new T.Mesh(mergeP(L), vcMat('kizak', { roughness: .6 })); m.castShadow = true; sg.add(m); const lt = new T.Mesh(sph(.13, 8), new T.MeshBasicMaterial({ color: new T.Color(3, .5, .4), toneMapped: false })); lt.position.set(.55, 1.6, 7.7); sg.add(lt); M.g.add(sg);
          const C = [[20, .1, 28.5], [31, .5, 30], [47, 9, 26], [78, 24, 4], [64, 31, -52], [6, 38, -92], [-60, 31, -62], [-84, 25, 0], [-60, 22, 52], [-6, 19, 88], [16, 9, 56], [13.5, 2, 33], [20, .1, 28.5]].map(([x, y, z]) => V3(x, GY + y, z));
          rideable(M, { obj: sg, curve: new T.CatmullRomCurve3(C, false, 'catmullrom', .5), dur: 46, icon: '🛷', label: 'Noel kızağına bin (köyün üstünde uç)', go: 'Ho ho ho! Uçuyoruz!', done: 'Kızak yere indi.', seat: V3(0, .45, -.45), near: 4, pitch: true, tick(M2, o) { if (o.state !== 'idle' && Math.random() < .5) { const w = o.obj.getWorldPosition(tv); A.spawnDust(w.x, w.y + .4, w.z, .5, .7, 0, 0, 0xffe9a8); } if (o.state === 'ride' && Math.random() < .035) { const f = 2100 + Math.random() * 500; try { H.beep(f, f, .22, 'sine', .018); H.beep(f * 1.5, f * 1.5, .16, 'sine', .01); } catch (e) {} } } }); }
        /* hepsi tek çizimde */
        { const m = vcMat('yilbasi', { roughness: .82 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.34, .26, .2);'); }; m.customProgramCacheKey = () => 'sftYilbasi'; solid(M, P, m); }   // ışıklı köy: ahşap ve süsler karanlıkta kaybolmasın
        const GMt = { warm: new T.Color(2, 1.5, .85), win: new T.Color(1.7, 1.12, .55), gold: new T.Color(2.4, 1.75, .6), ice: new T.Color(.5, 1.5, 2.4) }; for (const k in GL) { const m = new T.Mesh(mergeP(GL[k]), new T.MeshBasicMaterial({ color: GMt[k], toneMapped: false })); M.g.add(m); }
        { const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(WIRE, 3)); M.g.add(new T.LineSegments(w, new T.LineBasicMaterial({ color: 0x1d2a26 }))); M.bul = BUL.map((L, gi) => { const im = new T.InstancedMesh(new T.IcosahedronGeometry(.085, 0), new T.MeshBasicMaterial({ toneMapped: false }), L.length), c = new T.Color(), pos = new Float32Array(L.length * 3), cl = new Float32Array(L.length * 3); L.forEach(([x, y, z, col], i) => { _m.makeTranslation(x, y, z); im.setMatrixAt(i, _m); c.set(col); im.setColorAt(i, c); pos.set([x, y, z], i * 3); cl.set([c.r, c.g, c.b], i * 3); }); im.computeBoundingSphere(); M.g.add(im); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(cl, 3)); const pt = new T.Points(g, new T.PointsMaterial({ size: .85, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: .5 })); M.g.add(pt); return [im.material, pt.material, gi]; }); }
        /* 🌲 karlı çamlar: köyün kıyısında sık orman, uzakta kümeler; bazıları süslü */
        { const ok = (x, z) => !CAB.some(([a, b]) => Math.hypot(x - a, z - b) < 8) && !FIRES.some(([a, b]) => Math.hypot(x - a, z - b) < 7) && !(Math.abs(x) < 12 && z > 0), tl = spots(M, 330, 211, (x, z, y) => ok(x, z) && Math.hypot(x, z) > (Math.abs(x) < 20 ? 96 : 80), 74, 200); tl.forEach(t => { t.s = .8 + R() * .9; }); forest(M, 'pinesnow', tl, { var: 3, r: .34, oh: 7, maxObs: 900 });
          const near = [[-34, 58], [34, 58], [-54, 41], [54, 41], [-70, 10], [71, 9], [-68, -26], [68, -26], [-51, -55], [52, -55], [-27, -74], [28, -74], [0, -82], [-15, 25], [-29, -45], [29, -46], [-46, 22], [46, 20], [-13.5, 30], [-13.5, 49], [-57, 5], [57, 6], [-47, -34], [48, -35], [-20, 58], [20, 59]].map(([x, z], i) => ({ x, z, y: hAt(M, x, z), s: .8 + (i % 4) * .16, ry: i })); forest(M, 'pinesnow', near, { var: 3, r: .4, oh: 7 });
          for (const t of near) for (let i = 0, n = few ? 16 : 30; i < n; i++) { const k = i / n, a = k * TAU * 4.5, r = 2.35 * (1 - k * .92) * t.s; BUL_LATE.push([t.x + Math.cos(a) * r, t.y + (1.1 + k * 7.2) * t.s, t.z + Math.sin(a) * r, COL[i % 6]]); }
          const to = band(M, Math.round(800 * Math.max(.4, QK())), 212, (x, z, y) => y < 120 && slopeAt(M, x, z) < .8 && vn(x * .006, z * .006, 213) > .42, 200, 560); to.forEach(t => { t.s = .8 + R() * 1.1; }); cellForest(M, 'pinesnow', to, { var: 3, r: .34, oh: 7 }); }
        { const L = BUL_LATE.splice(0), im = new T.InstancedMesh(new T.IcosahedronGeometry(.1, 0), new T.MeshBasicMaterial({ toneMapped: false }), L.length), c = new T.Color(), pos = [], cl = []; L.forEach(([x, y, z, col], i) => { _m.makeTranslation(x, y, z); im.setMatrixAt(i, _m); im.setColorAt(i, c.set(col)); pos.push(x, y, z); cl.push(c.r, c.g, c.b); }); im.computeBoundingSphere(); M.g.add(im); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); const pt = new T.Points(g, new T.PointsMaterial({ size: .95, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: .5 })); M.g.add(pt); M.bul.push([im.material, pt.material, 1.5]); }
        /* 🌌 kuzey ışıkları + ay */
        { M.sky = new T.Group(); G.scene.add(M.sky); M.sky.visible = false; const mt = M.aurM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { t: { value: 0 } }, vertexShader: 'uniform float t; varying vec2 vU; void main() { vU = uv; vec3 p = position; p.z += sin(p.x * .02 + t * .22) * 22.0 + sin(p.x * .047 - t * .31) * 9.0; p.y += sin(p.x * .017 + t * .15) * 10.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
            fragmentShader: 'uniform float t; varying vec2 vU; void main() { float r = sin(vU.x * 90.0 + sin(vU.x * 17.0 + t * .5) * 4.0 + t * .7) * .5 + .5, b = smoothstep(0.0, .12, vU.y) * pow(1.0 - vU.y, 1.7), e = smoothstep(0.0, .16, vU.x) * smoothstep(1.0, .84, vU.x), w = .55 + .45 * sin(vU.x * 9.0 - t * .25); vec3 c = mix(vec3(.12, 1.0, .5), vec3(.55, .25, 1.0), smoothstep(.15, .85, vU.y)); gl_FragColor = vec4(c * b * e * w * (.45 + r * .4) * .62, 1.0); }' });
          for (const [z, y, w] of [[-270, 120, 560], [-300, 165, 470]]) { const m = new T.Mesh(new T.PlaneGeometry(w, 95, 70, 1), mt); m.position.set(z === -270 ? -40 : 70, y, z); m.frustumCulled = false; m.renderOrder = -900; M.sky.add(m); }
          const mo = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: 0xbfd0ff, transparent: true, opacity: .55, depthWrite: false, fog: false, blending: T.AdditiveBlending })); mo.position.set(150, 205, -135); mo.scale.setScalar(110); M.sky.add(mo); const md = new T.Mesh(new T.CircleGeometry(10.5, 40), new T.MeshBasicMaterial({ color: 0xf6f3e4, fog: false, toneMapped: false })); md.position.copy(mo.position); md.lookAt(0, 0, 0); M.sky.add(md); }
        /* 🎆 havai fişek */
        M.fw = [0, 1, 2].map(() => { const N = few ? 90 : 170, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); const m = new T.Points(g, new T.PointsMaterial({ size: 1.5, map: dotTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); m.frustumCulled = false; m.visible = false; M.g.add(m); return { m, N, v: new Float32Array(N * 3), t: 9 }; }); M.fwT = 4;
        /* 🧍 kayanlar, oturanlar, gezenler, satıcılar */
        M.ppl = []; const hat = (rig, c) => { const g = new T.Mesh(mergeP([part(new T.ConeGeometry(.165, .34, 12), c, 0, .22, -.02, -.15), part(new T.TorusGeometry(.155, .045, 7, 14).rotateX(PI / 2), 0xffffff, 0, .08, 0), part(sph(.05, 8), 0xffffff, 0, .4, -.05)]), vcMat('sapka', { roughness: .8 })); rig.head.add(g); }, scarf = (rig, c) => { const g = new T.Mesh(new T.TorusGeometry(.085, .035, 6, 14).rotateX(PI / 2), new T.MeshStandardMaterial({ color: c, roughness: .9 })); g.position.y = .05; rig.look.add(g); };
        const man = (c, i, k = 1) => { const rig = G.createStickman(c), h = new T.Group(); rig.noRtx = true; rig.stick.userData.noRtx = true; try { const j = G.STK.indexOf(rig); if (j >= 0) G.STK.splice(j, 1); } catch (e) {} h.add(rig.stick); h.scale.setScalar(k); M.g.add(h); rig.stick.traverse(o => { if (o.isMesh) o.castShadow = !few; }); if (i % 3 !== 2) hat(rig, i % 4 === 3 ? 0x2f8f4e : 0xd7263d); scarf(rig, COL[i % 5]); return { rig, h }; }, CO = [0x1e3a6e, 0x7a1f2b, 0x24573a, 0x3b2a5a, 0x222831, 0x8a4b1f, 0x1f5a63, 0x5a2340];
        const nS = few ? 5 : 11, nC = few ? 6 : 15, nW = few ? 3 : 8, nV = few ? 3 : STL.length;
        for (let i = 0; i < nS; i++) { const p = man(CO[i % 8], i, i % 4 === 3 ? .72 : 1); M.ppl.push(Object.assign(p, { k: 'skate', a: i / nS * TAU, r: .42 + (i % 4) * .13, sp: (.2 + (i % 3) * .05) * (i % 5 === 4 ? -1 : 1), ph: i })); }
        const used = new Set(); for (let i = 0; i < nC; i++) { const j = (i * 3 + (i / 14 | 0)) % seats.length; if (used.has(j)) continue; used.add(j); const [x, z, ry] = seats[j], p = man(CO[(i + 3) % 8], i + 1); p.h.position.set(x, GY - .03, z); p.h.rotation.y = ry; M.ppl.push(Object.assign(p, { k: 'sit', ph: i })); }
        for (let i = 0; i < nW; i++) { const p = man(CO[(i + 5) % 8], i + 2, i % 4 === 1 ? .7 : 1); M.ppl.push(Object.assign(p, { k: 'walk', a: i / nW * TAU, sp: (i % 2 ? 1 : -1) * (1.2 + (i % 3) * .2), ph: i, o: (i % 3) * .035 })); }
        for (let i = 0; i < nV; i++) { const [x, z, ry] = STL[i], p = man(CO[(i + 1) % 8], i); p.h.position.set(x - Math.sin(ry) * .55, GY, z - Math.cos(ry) * .55); p.h.rotation.y = ry; M.ppl.push(Object.assign(p, { k: 'sell', ph: i * 1.7 })); }
        M.bench = seats.filter((_, j) => !used.has(j)).map(([x, z, ry]) => ({ x: M.cx + x, z: M.cz + z, y: GY, rot: ry, len: .7, two: false })).concat(seats2.map(([x, z, ry, len]) => ({ x: M.cx + x, z: M.cz + z, y: GY, rot: ry, len, two: false })));
        airy(M, { n: 3400, color: 0xffffff, size: .13, vy: -1.5, dr: .7, sw: .9, h: 32, box: 64, op: .95 }); airy(M, { n: 900, color: 0xffffff, size: .3, vy: -2, dr: .8, sw: .6, h: 60, box: 150, op: .6 });
        M.iceV = V3(); M.flT = 0; },
      enter(M) { M.sky.visible = true; for (const b of M.bench) if (!G.BENCHES.includes(b)) G.BENCHES.push(b); M.jT = 6;
        const g = M.dayC.getContext('2d'), n = DAYS(); g.fillStyle = '#12351f'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#ffd66b'; g.lineWidth = 12; g.strokeRect(10, 10, 492, 364); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff4d0'; g.font = '800 54px Georgia, serif'; g.fillText(tr(n ? 'Yeni yıla' : 'Hoş geldin'), 256, 80, 460); g.fillStyle = '#ffd34d'; g.font = '900 170px Georgia, serif'; g.fillText(n ? n : YEAR(), 256, 205, 460); if (n) { g.fillStyle = '#fff4d0'; g.font = '800 54px Georgia, serif'; g.fillText(tr('gün kaldı'), 256, 322, 460); } M.dayT.needsUpdate = true; },
      leave(M) { M.sky.visible = false; const S = new Set(M.bench); for (let i = G.BENCHES.length; i--;) if (S.has(G.BENCHES[i])) G.BENCHES.splice(i, 1); },
      tick(M, dt) { const t = M.t, p = A.pos, lx = p.x - M.cx, lz = p.z - M.cz, cam = G.camera.position; M.sky.position.set(cam.x, 0, cam.z); M.aurM.uniforms.t.value = t;
        for (const [a, b, g] of M.bul) { const k = .35 + .65 * Math.max(0, Math.sin(t * 2.1 + g * PI / 2)) ** .7; a.color.setScalar(.5 + k * 1.3); b.opacity = .16 + k * .5; }
        M.star.rotation.y = t * .5; M.fl.forEach((m, i) => { m.scale.set(1 + Math.sin(t * 9 + i) * .08, 1 + Math.sin(t * 13 + i * 2) * .16, 1 + Math.cos(t * 10 + i) * .08); m.rotation.y = t * 1.3 + i; }); if (M.fli) M.fli.forEach((l, i) => { l.intensity = 5 + Math.sin(t * 11 + i * 2) * .9 + Math.sin(t * 23 + i) * .5; });
        if ((M.smT = (M.smT || 0) - dt) <= 0) { M.smT = .22; for (const c of M.chim) if (Math.random() < .6 && Math.abs(lx - c.x) + Math.abs(lz - c.z) < 220) A.spawnDust(M.cx + c.x, c.y, M.cz + c.z, .25, 1.4, .5, .2, 0x8f93a0); for (const [fx, fz] of FIRES) if (Math.abs(lx - fx) + Math.abs(lz - fz) < 60) A.spawnDust(M.cx + fx, GY + 1.3, M.cz + fz, .2, 1.8, .1, .1, Math.random() < .5 ? 0xffb347 : 0x777777); }
        // ⛸️ pistte kayarsın
        const on = A.onGround && p.y < GY + .6 && rin(lx, lz) < 1; if (on) { M.iceV.lerp(tv.set(A.vel.x, 0, A.vel.z), 1 - Math.exp(-dt * 1.1)); A.vel.x = M.iceV.x; A.vel.z = M.iceV.z; if (A.vel.x ** 2 + A.vel.z ** 2 > 16 && Math.random() < .25) A.spawnDust(p.x, p.y + .05, p.z, .15, .5, 0, 0, 0xe8f6ff); } else M.iceV.set(A.vel.x, 0, A.vel.z);
        // 🧍 kalabalık (uzaktakiler gizlenir, ortadakiler yarı hızda canlanır)
        M.fr = (M.fr || 0) + 1; M.ppl.forEach((q, i) => { const h = q.h; let sp = 0;
          if (q.k === 'skate') { q.a += q.sp * dt; const s = Math.sign(q.sp), r = q.r + Math.sin(t * .23 + q.ph) * .05; h.position.set(Math.cos(q.a) * RA * r, GY + .07, Math.sin(q.a) * RB2 * r); h.rotation.y = Math.atan2(-Math.sin(q.a) * RA * s, Math.cos(q.a) * RB2 * s); h.rotation.z = s * .1; sp = 2.1 + Math.sin(t * 1.3 + q.ph) * 1.1; }
          else if (q.k === 'walk') { const L = Math.hypot(39.5 * Math.sin(q.a), 28.5 * Math.cos(q.a)); q.a += q.sp * dt / L; const s = Math.sign(q.sp), k = 1 + q.o; h.position.set(Math.cos(q.a) * 39.5 * k, GY, Math.sin(q.a) * 28.5 * k); h.rotation.y = Math.atan2(-Math.sin(q.a) * 39.5 * s, Math.cos(q.a) * 28.5 * s); sp = Math.abs(q.sp) * 1.25; }
          const d = Math.hypot(cam.x - M.cx - h.position.x, cam.z - M.cz - h.position.z); h.visible = d < (COARSE ? 85 : 140); if (!h.visible) return; q.dt = (q.dt || 0) + dt; if (d > 34 && (M.fr + i) % 3) return; const r = q.rig, dd = Math.min(.1, q.dt); q.dt = 0;
          const o = q.o1 || (q.o1 = { speed: 0 }); o.speed = sp; o.sit = q.k === 'sit'; try { G.animateStick(r, dd, o); } catch (e) {}
          if (q.k === 'skate') { r.armL.sh.rotation.z = .55; r.armR.sh.rotation.z = -.55; r.torso.rotation.x = .16; } else if (q.k === 'sit') { r.look.rotation.y = Math.sin(t * .5 + q.ph) * .4; r.armR.sh.rotation.x = -.9 + Math.sin(t * .8 + q.ph) * .12; r.armL.sh.rotation.x = -.9 + Math.cos(t * .7 + q.ph) * .1; } else if (q.k === 'sell') { const w = Math.sin(t * .6 + q.ph) > .4; r.armR.sh.rotation.x = w ? -2.7 : -.7; r.armR.sh.rotation.z = w ? -.25 + Math.sin(t * 9) * .3 : -.1; r.armL.sh.rotation.x = -.7; } });
        // 🎆 arada bir havai fişek
        if ((M.fwT -= dt) <= 0) { const f = M.fw.find(q => q.t > 3); M.fwT = f ? (Math.random() < .5 ? .5 : 5 + Math.random() * 7) : 1; if (f) { f.t = 0; f.m.position.set((Math.random() - .5) * 130, GY + 58 + Math.random() * 26, -105 - Math.random() * 50); f.m.material.color.setHex(COL[(Math.random() * 6) | 0]).multiplyScalar(2); const P = f.m.geometry.attributes.position.array, s = 11 + Math.random() * 7; for (let i = 0; i < f.N; i++) { tv.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(s * (.75 + Math.random() * .3)); f.v.set([tv.x, tv.y, tv.z], i * 3); P[i * 3] = P[i * 3 + 1] = P[i * 3 + 2] = 0; } f.m.visible = true; try { G.play('boom', { gain: .1 }); } catch (e) {} } }
        for (const f of M.fw) { if (f.t > 3) { f.m.visible = false; continue; } f.t += dt; const P = f.m.geometry.attributes.position.array, dr = Math.exp(-dt * 1.1); for (let i = 0; i < f.N * 3; i++) { if (i % 3 === 1) f.v[i] -= 4.5 * dt; f.v[i] *= dr; P[i] += f.v[i] * dt; } f.m.geometry.attributes.position.needsUpdate = true; f.m.material.opacity = Math.max(0, 1 - (f.t / 2.6) ** 2); }
        // 🔔 çan sesiyle hafif bir ezgi (Jingle Bells, 1857)
        if ((M.jT -= dt) <= 0) { M.jT = 34; const k = Math.max(0, 1 - Math.hypot(lx - TREE[0], lz - TREE[1]) / 120) * .035; if (k > .004) { const N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 }; let s = 0; for (const q of 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ')) { const f = N[q[0]], b = parseFloat(q.slice(1)) * .29; try { H.beep(f, f, .55, 'sine', k, s); H.beep(f * 3, f * 3, .28, 'sine', k * .25, s); } catch (e) {} s += b; } } } } });
  }

  window.__haritalar = { MAPS, hAt, build, enter, leave, kit: { defMap, part, mergeP, vcMat, rng, fbm, ridged, vn, sst, lerp, clamp, V3, detail, canvasTex, terrain, hAt, cellForest, cellTufts, cellScatter, water, rockGeo, leaves: M => M.leaves } };   // kit: pist.js kullanır
  console.log('🗺️ haritalar.js: ' + MAPS.length + ' yeni harita');
}
})();

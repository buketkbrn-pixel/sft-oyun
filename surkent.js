/* ⚔️ S.F.T · Surlu Şehir + Taş Devler (surkent.js) — Durdurma menüsü → ⚔️ Surlu Şehir, ya da 🎮 Mini oyunlar → ⚔️ Dev avı.
   Kare surlarla çevrili, boşaltılmış bir şehir (içeride kimse yok); surların dışında tarlalar, dev ağaçlı orman ve dolaşan
   taş devler (yosunlu kaya golemleri). Manevra Teçhizatıyla ağaçlara, evlere, surlara, devlerin kendisine kanca at; sallan,
   gazla atıl ve devin ensesinde parlayan kristali kılıçla kes: dev taşlara ve toza dağılır, bir süre sonra yerden yenisi çıkar.
   Bileğini kesersen diz çöker. Devler kimseye zarar vermez: en fazla seni iter / savurur. Tasarımlar bu oyuna özgüdür.
   index.html bunu yükler; oyunun değişkenlerine window.__sftG (G) ile erişir. */
(() => {
'use strict';
const boot = () => {
  const G = window.__sftG;
  if (!G || !G.fx || !G.THREE || !G.scene || !G.AREAS || !G.teleportTo || !window.__sftEsya) return setTimeout(boot, 400);
  try { init(G); } catch (e) { console.error('surkent.js', e); }
};
boot();

function init(G) {
  const T = G.THREE, A = G.fx.api, PI = Math.PI, TAU = PI * 2, $ = id => document.getElementById(id);
  const tr = s => (G.adT ? G.adT(s) : s), msg = (t, d = 2) => { try { G.showMsg(t, d); } catch (e) {} }, sfx = (id, o) => { try { A.play(id, o || {}); } catch (e) {} };
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), tv = V3(), tv2 = V3(), tv3 = V3();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const angD = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

  /* ---------- 🗺️ bölge ---------- */
  const CX = -60000, CZ = -60000, WH = 42, WIN = 260, WT = 8, WOUT = WIN + WT, WM = WIN + WT / 2, GATE = 18, R_OUT = 640;
  G.AREAS.surkent = { cx: CX, cz: CZ, r: R_OUT + 20, bg: 0xa8cdee, fog: [330, 1550], sky: 0xdcecff, gnd: 0x6e8a4c, sunC: 0xfff1da, sunI: 1.5 };
  try { G.LOAD_NAMES.surkent = 'Surlu Şehir'; } catch (e) {}
  const D = { g: new T.Group(), built: false, on: false, obs: [], giants: [], chunks: [], kills: 0, prevEq: null, hudT: 0, arrT: 0, houses: [], mesh: null, wrecked: [] };
  D.g.name = 'surkentRoot';
  try { D.total = +localStorage.getItem('sftDevKirdi') || 0; } catch (e) { D.total = 0; }

  /* ---------- 🎲 hep aynı harita ---------- */
  let SEED = 20261219;
  const rnd = () => { SEED = SEED + 0x6D2B79F5 | 0; let t = Math.imul(SEED ^ SEED >>> 15, 1 | SEED); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];

  /* ---------- 🎨 dokular ---------- */
  const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const brickTex = canv(256, 256, (g, w, h) => {   // sur taşı: 1 m × 0,5 m bloklar
    g.fillStyle = '#7d7a73'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2 ? 32 : 0), y = r * 32, v = 200 + Math.random() * 45 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(x + 2, y + 2, 60, 28);
      for (let i = 0; i < 18; i++) { const s = Math.random() * 30 | 0; g.fillStyle = `rgba(0,0,0,${Math.random() * .07})`; g.fillRect(x + 2 + Math.random() * 56, y + 2 + Math.random() * 25, 2 + s % 4, 2); } }
  });
  const houseTex = canv(256, 256, (g, w, h) => {   // sıva + pencere (4 m × 4 m bir kat)
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .045})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = 'rgba(70,52,38,.55)'; g.fillRect(0, 0, w, 10);   // kat kirişi
    for (const x of [44, 156]) { g.fillStyle = '#d9d2c4'; g.fillRect(x - 6, 78, 68, 112); g.fillStyle = '#33465e'; g.fillRect(x, 84, 56, 100); g.fillStyle = 'rgba(190,220,255,.35)'; g.fillRect(x + 4, 88, 20, 40);
      g.fillStyle = '#d9d2c4'; g.fillRect(x + 26, 84, 4, 100); g.fillRect(x, 130, 56, 4); g.fillStyle = '#6b4a32'; g.fillRect(x - 10, 190, 76, 8); }
  });
  const roofTex = canv(128, 128, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, r * 16 + 13, w, 3); for (let c = 0; c < 8; c++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .1})`; g.fillRect(c * 16 + (r % 2) * 8, r * 16, 15, 13); } }
  });
  const STONE_M = new T.MeshStandardMaterial({ map: brickTex, vertexColors: true, roughness: .93 });
  const HOUSE_M = new T.MeshStandardMaterial({ map: houseTex, vertexColors: true, roughness: .9 });
  const ROOF_M = new T.MeshStandardMaterial({ map: roofTex, vertexColors: true, roughness: .8, flatShading: true });
  const PLAIN_M = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 });

  /* ---------- 🧱 her şey birkaç birleşik ağa yazılır (az çizim) ---------- */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S3 = V3(), P3 = V3(), CL = new T.Color(), NM = new T.Matrix3();
  const ACC = () => ({ p: [], n: [], u: [], c: [], i: [] });
  const BOX = new T.BoxGeometry(1, 1, 1);
  const ROOF4 = (() => { const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(PI / 4).toNonIndexed(); g.computeVertexNormals(); return g; })();
  const CYL = new T.CylinderGeometry(1, 1, 1, 20, 1), CONE = (() => { const g = new T.ConeGeometry(1, 1, 20, 1).toNonIndexed(); g.computeVertexNormals(); return g; })();
  function put(acc, geo, x, y, z, sx, sy, sz, col, ry = 0, uvS = 4, uvMode = 0) {
    E.set(0, ry, 0); Q.setFromEuler(E); M4.compose(P3.set(x, y, z), Q, S3.set(sx, sy, sz)); NM.getNormalMatrix(M4);
    const pa = geo.attributes.position, na = geo.attributes.normal, b = acc.p.length / 3; CL.setHex(col);
    for (let k = 0; k < pa.count; k++) {
      tv.fromBufferAttribute(pa, k).applyMatrix4(M4); acc.p.push(tv.x, tv.y, tv.z);
      tv2.fromBufferAttribute(na, k).applyMatrix3(NM).normalize(); acc.n.push(tv2.x, tv2.y, tv2.z); acc.c.push(CL.r, CL.g, CL.b);
      const ax = Math.abs(tv2.x), ay = Math.abs(tv2.y), az = Math.abs(tv2.z);
      if (uvMode === 1) acc.u.push((ax > az ? tv.z : tv.x) / uvS, tv.y / uvS * 2.2);   // çatı: yatay sıralar
      else if (ay > ax && ay > az) acc.u.push(tv.x / uvS, tv.z / uvS); else if (ax > az) acc.u.push(tv.z / uvS, tv.y / uvS); else acc.u.push(tv.x / uvS, tv.y / uvS);
    }
    if (geo.index) for (let k = 0; k < geo.index.count; k++) acc.i.push(b + geo.index.getX(k)); else for (let k = 0; k < pa.count; k++) acc.i.push(b + k);
  }
  function accMesh(acc, mat, cast) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(acc.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(acc.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(acc.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(acc.c, 3));
    g.setIndex(acc.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(acc.i, 1) : new T.Uint16BufferAttribute(acc.i, 1)); g.computeBoundingSphere();
    const m = new T.Mesh(g, mat); m.castShadow = !!cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); return m;
  }
  // fiziği olan kutu (yerel x, z: şehir merkezine göre)
  function solid(acc, x, z, w, d, y0, top, col, o2) {
    put(acc, BOX, CX + x, (y0 + top) / 2, CZ + z, w, top - y0, d, col);
    const o = { x: CX + x, z: CZ + z, box: true, hx: w / 2, hz: d / 2, r: Math.hypot(w, d) / 2, h: top, top, stand: false, pass: false, sur: true };
    if (y0 > .05) { o.y0 = y0; o.tb = y0; } Object.assign(o, o2 || {}); D.obs.push(o); return o;
  }
  const cylOb = (x, z, r, top, y0) => { const o = { x: CX + x, z: CZ + z, r, h: top, top, stand: false, pass: false, sur: true }; if (y0) { o.y0 = y0; o.tb = y0; } D.obs.push(o); return o; };

  /* ---------- 🏰 kurulum ---------- */
  function build() {
    if (D.built) return; D.built = true; SEED = 20261219;
    const S = ACC(), H = ACC(), RF = ACC(), P = ACC();
    // 🌱 zemin: çayır + şehir içi toprak + taş yollar + tarlalar
    const meadow = new T.Mesh(new T.CircleGeometry(R_OUT + 320, 96).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: G.speckleTexture ? G.speckleTexture('#6f9446', '#5f843a', '#86a95a', 160) : null, color: 0xffffff, roughness: 1 }));
    meadow.position.set(CX, 0, CZ); meadow.receiveShadow = true; D.g.add(meadow);
    const flat = (x, z, w, d, col, y = .03) => put(P, BOX, CX + x, y, CZ + z, w, .04, d, col);
    flat(0, 0, WIN * 2, WIN * 2, 0xb8a582, .02);
    flat(0, 0, 16, WIN * 2, 0x9b958b, .05); flat(0, 0, WIN * 2, 16, 0x9b958b, .05);
    { const pl = new T.Mesh(new T.CircleGeometry(58, 48).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0xa7a097, roughness: .95 })); pl.position.set(CX, .095, CZ); pl.receiveShadow = true; D.g.add(pl); }
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const L = R_OUT - WOUT + 40, m = WOUT + L / 2; flat(dx * m, dz * m, dx ? L : 12, dz ? L : 12, 0xa08a62, .04); }
    for (let i = 0; i < 46; i++) {   // 🌾 tarlalar (sur ile orman arasında)
      const a = R(0, TAU), r = R(WOUT + 26, WOUT + 58), x = Math.cos(a) * r * 1.08, z = Math.sin(a) * r * 1.08; if (Math.abs(x) < 16 || Math.abs(z) < 16) continue;
      flat(x, z, R(18, 34), R(14, 28), pick([0xd8c060, 0x9fbf4a, 0xc7a64a, 0x7fae46, 0xe0cf7a]), .045);
    }
    // 🧱 surlar: 4 kenar (ortada kapı), köşe ve kapı kuleleri, mazgallar
    const WC = 0xd9d4c8, BASE = 0xb5ae9f;
    for (const sd of [0, 1, 2, 3]) {
      const segs = [[-WOUT, -GATE / 2], [GATE / 2, WOUT]];
      for (const [a, b] of segs) {
        const c = (a + b) / 2, L = b - a, along = sd < 2;   // 0: güney (+z) 1: kuzey (-z) 2: doğu (+x) 3: batı (-x)
        const pz = sd === 0 ? WM : sd === 1 ? -WM : 0, px = sd === 2 ? WM : sd === 3 ? -WM : 0;
        const x = along ? c : px, z = along ? pz : c, w = along ? L : WT, d = along ? WT : L;
        solid(S, x, z, w, d, 0, WH, WC);
        put(S, BOX, CX + x, 3.5, CZ + z, w + (along ? 0 : 2.4), 7, d + (along ? 2.4 : 0), BASE);   // taban kuşağı
        put(S, BOX, CX + x, WH - 4, CZ + z, w + (along ? 0 : 1.2), 1.2, d + (along ? 1.2 : 0), BASE);   // üst kuşak
        for (let t = a + 2.5; t < b - 1.5; t += 5) for (const off of [-WT / 2 + .6, WT / 2 - .6]) {   // mazgallar
          const mx = along ? t : px + off, mz = along ? pz + off : t; put(S, BOX, CX + mx, WH + 1.2, CZ + mz, along ? 2.6 : 1.2, 2.4, along ? 1.2 : 2.6, WC);
        }
      }
      // kapı kemeri (altından geçilir)
      { const along = sd < 2, pz = sd === 0 ? WM : sd === 1 ? -WM : 0, px = sd === 2 ? WM : sd === 3 ? -WM : 0;
        solid(S, along ? 0 : px, along ? pz : 0, along ? GATE : WT, along ? WT : GATE, 22, WH, WC);
        put(S, BOX, CX + (along ? 0 : px), 22.6, CZ + (along ? pz : 0), along ? GATE + 2 : WT + 1.6, 1.2, along ? WT + 1.6 : GATE + 2, BASE);   // kemer kuşağı
        for (const s of [-1, 1]) { const gx = along ? s * (GATE / 2 + 7) : px, gz = along ? pz : s * (GATE / 2 + 7); put(S, CYL, CX + gx, (WH + 10) / 2, CZ + gz, 8, WH + 10, 8, WC); cylOb(gx, gz, 8, WH + 10);
          put(RF, CONE, CX + gx, WH + 10 + 6, CZ + gz, 9.5, 12, 9.5, 0x3d6f8f, 0, 3, 1); }
        // 🚩 sancaklar (oyunun kendi turuncu-lacivert renkleri)
        for (const s of [-1, 1]) { const bx = along ? s * 40 : px + (sd === 2 ? 1 : -1) * (WT / 2 + .3), bz = along ? pz + (sd === 0 ? 1 : -1) * (WT / 2 + .3) : s * 40;
          put(P, BOX, CX + bx, WH - 12, CZ + bz, along ? 7 : .3, 22, along ? .3 : 7, 0x1f3556); put(P, BOX, CX + bx, WH - 12, CZ + bz, along ? 2.4 : .36, 22, along ? .36 : 2.4, 0xff7a1a); }
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * WM, z = sz * WM; put(S, CYL, CX + x, (WH + 14) / 2, CZ + z, 16, WH + 14, 16, WC); put(S, BOX, CX + x, 3.5, CZ + z, 30, 7, 30, BASE); cylOb(x, z, 16, WH + 14);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; put(S, BOX, CX + x + Math.cos(a) * 15, WH + 15.2, CZ + z + Math.sin(a) * 15, 2.6, 2.4, 2.6, WC, -a); } }
    // 🏘️ evler (yollar ve meydan boş kalır)
    const WALLC = [0xfff6e8, 0xf3e3c3, 0xefe6d8, 0xf6d9c4, 0xe9eef2, 0xfbe7b0, 0xe8d6c8, 0xd9e6d2], ROOFC = [0xb4532f, 0x8e3b28, 0x3d5a73, 0x4a6b52, 0xa06a2c, 0x6c4a8a, 0x2f6f7a, 0xc2643a];
    for (let gx = -WIN + 22; gx <= WIN - 22; gx += 25) for (let gz = -WIN + 22; gz <= WIN - 22; gz += 25) {
      const x = gx + R(-2.5, 2.5), z = gz + R(-2.5, 2.5); if (Math.abs(x) < 17 || Math.abs(z) < 17 || Math.hypot(x, z) < 72 || rnd() < .12) continue;
      const w = R(9, 16), d = R(9, 16), rc = Math.hypot(x, z) / (WIN * 1.4), h = Math.round((5 + R(0, 7) + (1 - rc) * 14) / 4) * 4, rh = Math.min(w, d) * R(.42, .62);
      const wc = pick(WALLC), rcol = pick(ROOFC), hv0 = H.p.length / 3, rv0 = RF.p.length / 3, pv0 = P.p.length / 3;
      const o = solid(H, x, z, w, d, 0, h, wc); o.top = o.h = h + rh * .45;
      put(RF, ROOF4, CX + x, h + rh / 2, CZ + z, w * 1.12, rh, d * 1.12, rcol, 0, 3, 1);
      if (rnd() < .45) { const cx = x + R(-w / 4, w / 4), cz = z + R(-d / 4, d / 4); put(P, BOX, CX + cx, h + rh * .7, CZ + cz, 1.1, rh * .9, 1.1, 0x8a7f72); }   // baca
      D.houses.push({ x: CX + x, z: CZ + z, r: Math.hypot(w, d) / 2, h: h + rh, ob: o, cols: [wc, rcol, 0x8a7f72], rg: [['H', hv0, H.p.length / 3], ['RF', rv0, RF.p.length / 3], ['P', pv0, P.p.length / 3]] });
    }
    // 🕰️ meydan: saat kulesi + çeşme
    solid(S, 0, 0, 14, 14, 0, 62, 0xe2ddd2); put(S, BOX, CX, 3, CZ, 18, 6, 18, BASE);
    for (const [nx, nz] of [[0, 7.05], [0, -7.05], [7.05, 0], [-7.05, 0]]) put(P, BOX, CX + nx, 52, CZ + nz, nx ? .2 : 8, 8, nx ? 8 : .2, 0xfaf4e2);   // saat kadranları
    for (const [nx, nz] of [[0, 7.2], [0, -7.2], [7.2, 0], [-7.2, 0]]) { put(P, BOX, CX + nx, 53, CZ + nz, nx ? .2 : .5, 3.4, nx ? .5 : .2, 0x2a2a2a); put(P, BOX, CX + nx, 52, CZ + nz, nx ? .2 : 2.6, .5, nx ? 2.6 : .2, 0x2a2a2a); }
    put(RF, ROOF4, CX, 62 + 11, CZ, 16, 22, 16, 0x3d5a73, 0, 3, 1);
    put(S, CYL, CX + 30, .8, CZ + 30, 7, 1.6, 7, 0xcfc8ba); put(P, CYL, CX + 30, 1.45, CZ + 30, 6.2, .1, 6.2, 0x4f9ec4); put(S, CYL, CX + 30, 3, CZ + 30, .8, 4.4, .8, 0xcfc8ba); cylOb(30, 30, 7, 1.6);
    D.mesh = { H: accMesh(H, HOUSE_M, true), RF: accMesh(RF, ROOF_M, true), P: accMesh(P, PLAIN_M, false) }; D.g.add(accMesh(S, STONE_M, true), D.mesh.H, D.mesh.RF, D.mesh.P);
    // 🌲 dev ağaçlı orman (sallanmak için)
    const trees = []; let guard = 0;
    while (trees.length < 90 && guard++ < 4000) {
      const a = R(0, TAU), r = R(WOUT + 70, R_OUT - 10), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 20 || Math.abs(z) < 20 || Math.max(Math.abs(x), Math.abs(z)) < WOUT + 60) continue;
      if (trees.some(t => Math.hypot(t.x - x, t.z - z) < 20)) continue;
      trees.push({ x, z, h: R(24, 42), r: R(1.3, 2.3), c: R(6.5, 10.5) });
    }
    const TR = new T.InstancedMesh(new T.CylinderGeometry(.75, 1, 1, 10, 1), new T.MeshStandardMaterial({ color: 0x6a523a, roughness: .95 }), trees.length);
    const LV = new T.InstancedMesh((() => { const g = new T.IcosahedronGeometry(1, 1).toNonIndexed(); g.computeVertexNormals(); return g; })(), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, flatShading: true }), trees.length * 3);
    const m4 = new T.Matrix4(), q4 = new T.Quaternion(), lc = new T.Color(); let li = 0;
    trees.forEach((t, i) => {
      m4.compose(P3.set(CX + t.x, t.h / 2, CZ + t.z), q4.identity(), S3.set(t.r, t.h, t.r)); TR.setMatrixAt(i, m4);
      for (let k = 0; k < 3; k++) { const s = t.c * (1 - k * .22); m4.compose(P3.set(CX + t.x + R(-1, 1), t.h - 2 + k * t.c * .6, CZ + t.z + R(-1, 1)), q4.setFromAxisAngle(tv.set(0, 1, 0), R(0, 6)), S3.set(s, s * .8, s)); LV.setMatrixAt(li, m4); LV.setColorAt(li++, lc.setHSL(R(.24, .32), R(.35, .5), R(.22, .32))); }
      cylOb(t.x, t.z, t.r + .2, t.h - 2);
      cylOb(t.x, t.z, t.c * .85, t.h + t.c * 1.3, t.h - 3);   // taç: kanca tutar, üstünde durulur
    });
    for (const m of [TR, LV]) { m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); D.g.add(m); }
    // 🪨 tarlalarda kaya yığınları
    for (let i = 0; i < 26; i++) { const a = R(0, TAU), r = R(WOUT + 30, R_OUT - 20), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 16 || Math.abs(z) < 16) continue;
      const s = R(1.5, 4.2), m = new T.Mesh(ROCK, STONES[i % STONES.length]); m.position.set(CX + x, s * .45, CZ + z); m.scale.set(s * 1.3, s, s * 1.1); m.rotation.y = R(0, 6); m.castShadow = m.receiveShadow = true; D.g.add(m); cylOb(x, z, s * 1.1, s * 1.3); }
    // 👹 taş devler
    for (let i = 0; i < 10; i++) D.giants.push(makeGiant(i, i < 8 ? 'out' : 'in'));
  }

  /* ---------- 🪨 taş dev (yosunlu kaya golemi, ensesinde parlayan kristal) ---------- */
  const ROCK = (() => {   // pürüzlü kaya
    const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; let s = 7;
    const map = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!map.has(k)) { s = (s * 16807) % 2147483647; map.set(k, .82 + (s / 2147483647) * .3); } const f = map.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
    const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
  })();
  const STONES = [0x8c8579, 0x9a8a72, 0x6e6a66, 0xa47f62, 0x7d8a86].map(c => new T.MeshStandardMaterial({ color: c, roughness: .96, flatShading: true }));
  const MOSS = new T.MeshStandardMaterial({ color: 0x5e7d38, roughness: 1, flatShading: true });
  const CRYS = new T.MeshStandardMaterial({ color: 0x9ff4ff, emissive: 0x31d6ff, emissiveIntensity: 2.4, roughness: .15, metalness: .1, flatShading: true });
  const CRYS2 = new T.MeshStandardMaterial({ color: 0x5fb6c9, emissive: 0x1c7f99, emissiveIntensity: .8, roughness: .3, flatShading: true });
  const EYE = new T.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffa22a, emissiveIntensity: 2.2 });
  const OCTA = new T.OctahedronGeometry(1, 0), SPH = new T.SphereGeometry(1, 10, 8);
  const rock = (par, mt, x, y, z, sx, sy, sz, ry = 0) => { const m = new T.Mesh(ROCK, mt); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const piv = (par, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
  // 🚀 her eklemdeki parçalar tek ağa birleşir (dev başına ~15 çizim)
  const GIANT_M = new T.MeshStandardMaterial({ vertexColors: true, roughness: .96, flatShading: true }), NM3 = new T.Matrix3(), MC = new T.Color();
  function mergeList(list, colored) {
    const p = [], n = [], c = [];
    for (const m of list) {
      m.updateMatrix(); NM3.getNormalMatrix(m.matrix); const g = m.geometry, pa = g.attributes.position, na = g.attributes.normal, idx = g.index; MC.copy(m.material.color);
      const cnt = idx ? idx.count : pa.count;
      for (let k = 0; k < cnt; k++) { const v = idx ? idx.getX(k) : k; tv.fromBufferAttribute(pa, v).applyMatrix4(m.matrix); p.push(tv.x, tv.y, tv.z); tv.fromBufferAttribute(na, v).applyMatrix3(NM3).normalize(); n.push(tv.x, tv.y, tv.z); if (colored) c.push(MC.r, MC.g, MC.b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); if (colored) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeBoundingSphere(); return g;
  }
  function bake(g) {
    const pivs = []; g.root.traverse(o => { if (o.isGroup || o === g.root) pivs.push(o); });
    for (const pv of pivs) {
      const kids = pv.children.filter(o => o.isMesh); if (!kids.length) continue;
      const rocks = kids.filter(o => o.geometry === ROCK), byMat = new Map();
      for (const o of kids) if (o.geometry !== ROCK) { if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(o); }
      for (const o of rocks) if (o.material !== MOSS) g.specs.push({ pv, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
      if (rocks.length) { const m = new T.Mesh(mergeList(rocks, true), GIANT_M); m.castShadow = m.receiveShadow = true; pv.add(m); }
      for (const [mt, l] of byMat) { const m = new T.Mesh(mergeList(l, false), mt); pv.add(m); if (l.includes(g.napeC)) g.napeC = m; }
      for (const o of kids) pv.remove(o);
    }
  }
  function makeGiant(i, zone) {
    const mt = STONES[i % STONES.length], g = { id: i, zone, mt: STONES[i % STONES.length], specs: [], root: new T.Group(), alive: true, st: 'walk', t: 0, ph: R(0, 6), yaw: R(0, TAU), tgt: V3(), tgtT: 0, cd: 2, kneelT: 0, deadT: 0, hitCd: 0, rise: 0, parts: [] };
    const r = g.root; g.pos = r.position; D.g.add(r);
    g.hips = piv(r, 0, 4.3, 0); g.parts.push(rock(g.hips, mt, 0, 0, 0, 1.5, .75, .95));
    g.spine = piv(g.hips, 0, .4, 0);
    g.parts.push(rock(g.spine, mt, 0, 1.5, 0, 1.85, 1.5, 1.15), rock(g.spine, mt, 0, 2.1, .32, 1.5, 1.0, .9, .3), rock(g.spine, mt, -1.95, 2.75, 0, .95, .85, .95), rock(g.spine, mt, 1.95, 2.75, 0, .95, .85, .95));
    rock(g.spine, MOSS, -1.9, 3.45, -.1, .8, .28, .8); rock(g.spine, MOSS, .4, 2.6, -1.0, 1.0, .9, .3); rock(g.spine, MOSS, 1.7, 3.4, .2, .6, .22, .6);
    for (let k = 0; k < 4; k++) { const c = new T.Mesh(OCTA, CRYS2); c.position.set((k % 2 ? .35 : -.35), 1.0 + k * .45, -1.05); c.scale.set(.18, .42, .18); c.rotation.set(-.5, k, 0); g.spine.add(c); }
    g.neck = piv(g.spine, 0, 3.1, 0); g.parts.push(rock(g.neck, mt, 0, .3, 0, .65, .5, .65));
    g.head = piv(g.neck, 0, 0, 0); g.parts.push(rock(g.head, mt, 0, 1.1, .1, .98, .88, 1.0), rock(g.head, mt, 0, .62, .45, .72, .38, .62), rock(g.head, mt, 0, 1.45, .55, 1.0, .26, .5));
    rock(g.head, MOSS, 0, 1.92, -.05, .8, .25, .8);
    for (const s of [-1, 1]) { const e = new T.Mesh(SPH, EYE); e.position.set(s * .36, 1.17, .93); e.scale.setScalar(.14); g.head.add(e); }
    g.nape = new T.Group(); g.nape.position.set(0, .35, -.82); g.neck.add(g.nape);   // 💎 zayıf nokta: ense
    { const c = new T.Mesh(OCTA, CRYS); c.scale.set(.42, .62, .42); c.rotation.x = -.35; g.nape.add(c); for (let k = 0; k < 3; k++) { const s = new T.Mesh(OCTA, CRYS); const a = k / 3 * TAU; s.position.set(Math.cos(a) * .35, .1 + Math.sin(a) * .25, -.05); s.scale.set(.14, .3, .14); s.rotation.set(-.6, a, .4); g.nape.add(s); } g.napeC = c; }
    g.arms = []; g.elb = [];
    for (const s of [-1, 1]) { const a = piv(g.spine, s * 2.2, 2.6, 0), e = piv(a, 0, -2.4, 0); g.parts.push(rock(a, mt, 0, -1.2, 0, .68, 1.3, .68), rock(e, mt, 0, -1.1, 0, .78, 1.25, .78), rock(e, mt, 0, -2.45, .1, .9, .82, .9)); a.rotation.z = s * .12; g.arms.push(a); g.elb.push(e); }
    g.legs = []; g.knees = [];
    for (const s of [-1, 1]) { const l = piv(g.hips, s * 1.0, -.2, 0), k = piv(l, 0, -2.1, 0); g.parts.push(rock(l, mt, 0, -1.05, 0, .85, 1.18, .85), rock(k, mt, 0, -1.0, 0, .76, 1.12, .76), rock(k, mt, 0, -1.85, .38, .9, .38, 1.25)); g.legs.push(l); g.knees.push(k); }
    g.ob = { x: 0, z: 0, r: 2, h: 10, top: 10, tb: 0, stand: false, pass: false, sur: true, giant: g };
    bake(g); respawn(g, true); return g;
  }
  const inZone = (g, x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); return g.zone === 'in' ? m < WIN - 16 && Math.hypot(x, z) > 64 : m > WOUT + 26 && Math.hypot(x, z) < R_OUT - 20; };
  function zonePoint(g, out, far) {
    for (let k = 0; k < 60; k++) {
      const x = g.zone === 'in' ? R(-WIN + 20, WIN - 20) : Math.cos(R(0, TAU)) * R(WOUT + 40, R_OUT - 40), z = g.zone === 'in' ? R(-WIN + 20, WIN - 20) : Math.sin(R(0, TAU)) * R(WOUT + 40, R_OUT - 40);
      if (!inZone(g, x, z)) continue; if (far && D.on && Math.hypot(CX + x - A.pos.x, CZ + z - A.pos.z) < far) continue; return out.set(CX + x, 0, CZ + z);
    }
    return out.set(CX + (g.zone === 'in' ? 120 : WOUT + 90), 0, CZ);
  }
  function respawn(g, first) {
    g.H = g.zone === 'in' ? R(9, 13) : R(10, 21); g.s = g.H / 10; g.root.scale.setScalar(g.s); g.spd = 1.7 + g.H * .12;
    zonePoint(g, g.pos, first ? 0 : 140); g.yaw = R(0, TAU); g.root.rotation.y = g.yaw; zonePoint(g, g.tgt); g.tgtT = R(8, 16);
    g.alive = true; g.st = first ? 'walk' : 'rise'; g.rise = first ? 1 : 0; g.root.visible = true; g.kneelT = 0; g.cd = 2; g.frozenT = 0; g.stagT = 0; if (g.ice) g.ice.visible = false;
    g.ob.r = g.H * .19; g.ob.h = g.ob.top = g.H * .92; g.ob.pass = false; g.ob.x = g.pos.x; g.ob.z = g.pos.z;
    if (!first) { g.pos.y = -g.H; if (D.on && !G.obstacles.includes(g.ob)) G.obstacles.push(g.ob); }
  }

  /* ---------- 💥 kırılma: taşlara ve toza dağılır (kan yok) ---------- */
  function crumble(g) {
    g.alive = false; g.st = 'dead'; g.deadT = 9; g.ob.pass = true; { const i = G.obstacles.indexOf(g.ob); if (i >= 0) G.obstacles.splice(i, 1); }
    g.root.updateMatrixWorld(true);
    const wq = new T.Quaternion(), ws = V3();
    for (const p of g.specs) {
      if (D.chunks.length > 90) { const o = D.chunks.shift(); D.g.remove(o.m); }
      const m = new T.Mesh(ROCK, g.mt); m.position.copy(p.p).applyMatrix4(p.pv.matrixWorld); p.pv.getWorldQuaternion(wq); m.quaternion.copy(wq).multiply(p.q); p.pv.getWorldScale(ws); m.scale.copy(p.s).multiply(ws).multiplyScalar(.85); m.castShadow = true; D.g.add(m);
      tv.subVectors(m.position, g.pos); tv.y = 0; tv.normalize();
      D.chunks.push({ m, v: V3(tv.x * R(2, 7) + R(-2, 2), R(2, 8), tv.z * R(2, 7) + R(-2, 2)), w: V3(R(-3, 3), R(-3, 3), R(-3, 3)), t: 0, r: m.scale.y * .7 });
    }
    g.nape.getWorldPosition(tv);
    for (let i = 0; i < 40; i++) A.spawnDust(tv.x, tv.y, tv.z, 2.5, 3, 0, 0, 0x8ff0ff);
    for (let i = 0; i < 70; i++) A.spawnDust(g.pos.x + R(-g.H * .3, g.H * .3), R(0, g.H * .8), g.pos.z + R(-g.H * .3, g.H * .3), g.H * .25, 2.5, 0, 0, 0xb8ad9c);
    g.root.visible = false; sfx('boom', { gain: .8 }); A.shake = Math.max(A.shake || 0, .45);
  }
  function tickChunks(dt) {
    for (let i = D.chunks.length - 1; i >= 0; i--) {
      const c = D.chunks[i], m = c.m; c.t += dt;
      if (c.t < 3.2) { c.v.y -= 18 * dt; m.position.addScaledVector(c.v, dt); m.rotation.x += c.w.x * dt; m.rotation.y += c.w.y * dt; m.rotation.z += c.w.z * dt;
        if (m.position.y < c.r) { m.position.y = c.r; c.v.y = Math.abs(c.v.y) * .3; c.v.x *= .6; c.v.z *= .6; c.w.multiplyScalar(.6); } }
      else { m.position.y -= dt * 1.4; if (c.t > 6) { D.g.remove(m); D.chunks.splice(i, 1); } }
    }
  }

  /* ---------- ⚔️ kılıç vuruşu (Manevra Teçhizatı çağırır) ---------- */
  function slash(o, d, pp) {
    if (!D.on) return null;
    for (const g of D.giants) {   // önce ense
      if (!g.alive || g.st === 'rise') continue; g.nape.getWorldPosition(tv); const dn = tv.distanceTo(o), reach = 3.4 + g.H * .14;
      if (dn > reach) continue; tv2.subVectors(tv, o).normalize(); if (tv2.dot(d) < .05 && dn > 2.4) continue;
      killG(g); return 'nape';
    }
    for (const g of D.giants) {   // sonra gövde / bilek
      if (!g.alive || g.st === 'rise') continue; const hd = Math.hypot(pp.x - g.pos.x, pp.z - g.pos.z);
      if (hd > g.H * .22 + 3.2 || pp.y > g.H + 1.5) continue;
      if (pp.y < g.H * .32 && g.hitCd <= 0 && g.st !== 'kneel') { g.st = 'kneel'; g.kneelT = 5; g.hitCd = 1; sfx('slam', { gain: .5 }); msg('🦵 ' + tr('Bileği kesildi! Dev diz çöktü — şimdi enseye!'), 2); }
      return 'body';
    }
    return null;
  }

  function killG(g) { crumble(g); D.kills++; D.total++; try { localStorage.setItem('sftDevKirdi', D.total); } catch (e) {} msg('💥 ' + tr('Ense kristali kırıldı! Taş dev çöktü') + ' · ⚔️ ' + D.kills, 2.4); hud(true); }
  // 🔫 silahlar: p noktasında R yarıçaplı vuruş (kind: 'hit' | 'freeze' | 'push')
  const ICE_M = new T.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .45, roughness: .1, metalness: .1, emissive: 0x2a6f99, emissiveIntensity: .25, flatShading: true, depthWrite: false });
  function hit(p, R = 1, kind = 'hit') {
    if (!D.on || !p) return null; let res = null;
    for (const g of D.giants) {
      if (!g.alive || g.st === 'rise') continue;
      g.nape.getWorldPosition(tv); if (kind === 'hit' && tv.distanceTo(p) < R + .6 + g.H * .04) { killG(g); res = 'nape'; continue; }
      const hd = Math.hypot(p.x - g.pos.x, p.z - g.pos.z); if (hd > g.ob.r + R + .5 || p.y > g.H * 1.05 + R || p.y < g.pos.y - R - 1) continue;
      if (kind === 'stun') { g.frozenT = Math.max(g.frozenT || 0, 5); res = res || 'stun'; continue; }   // 🕸️ ağ / 💤 uyku iğnesi: bir süre durur
      if (kind === 'freeze') { g.frozenT = 4.5; if (!g.ice) { g.ice = new T.Mesh(ROCK, ICE_M); g.ice.position.set(0, 5, 0); g.ice.scale.set(2.8, 5.6, 2.1); g.root.add(g.ice); } g.ice.visible = true; res = res || 'freeze'; continue; }
      if (kind === 'push') g.stagT = 1.2;
      if (p.y < g.H * .32 && g.st !== 'kneel' && g.hitCd <= 0) { g.st = 'kneel'; g.kneelT = 5; g.hitCd = 1; res = res || 'kneel'; } else res = res || 'body';
    }
    return res;
  }
  // 💜 mor yumruk / büyük tepinme: evler yıkılır (duvarlar ve saat kulesi sağlam), 50 sn sonra yeniden yapılır
  function smash(p, R) {
    if (!D.on || !D.mesh || !p) return 0; let n = 0;
    for (const hs of D.houses) {
      if (hs.save || Math.hypot(hs.x - p.x, hs.z - p.z) - hs.r > R || p.y > hs.h + R) continue; hs.save = []; hs.t = 0;
      for (const [k, a, b] of hs.rg) { if (b <= a) continue; const pa = D.mesh[k].geometry.attributes.position, arr = pa.array; hs.save.push([k, a, arr.slice(a * 3, b * 3)]);
        for (let i = a; i < b; i++) { arr[i * 3 + 1] = arr[i * 3 + 1] * .05 + .05; arr[i * 3] = hs.x + (arr[i * 3] - hs.x) * 1.08; arr[i * 3 + 2] = hs.z + (arr[i * 3 + 2] - hs.z) * 1.08; } pa.needsUpdate = true; }
      hs.ob.pass = true; D.wrecked.push(hs); n++;
      for (let i = 0; i < 26; i++) A.spawnDust(hs.x + R2(-hs.r, hs.r) * .7, R2(0, hs.h * .6), hs.z + R2(-hs.r, hs.r) * .7, hs.r * .35 + 1, 2.5, 0, 0, 0xb5aa98);
      for (let i = 0; i < 14; i++) { if (D.chunks.length > 90) { const o = D.chunks.shift(); D.g.remove(o.m); } const m = new T.Mesh(GEO_BOX, new T.MeshStandardMaterial({ color: hs.cols[i % 3], roughness: .9 })); m.material.userData.own = true; const sz = R2(.4, 1.4); m.scale.set(sz, sz * .6, sz); m.position.set(hs.x + R2(-hs.r, hs.r) * .6, R2(1, hs.h * .7), hs.z + R2(-hs.r, hs.r) * .6); D.g.add(m); D.chunks.push({ m, v: V3(R2(-6, 6), R2(2, 8), R2(-6, 6)), w: V3(R2(-3, 3), R2(-3, 3), R2(-3, 3)), t: 0, r: sz * .3 }); }
    }
    if (n) { sfx('boom', { gain: .9 }); A.shake = Math.max(A.shake || 0, .4); }
    return n;
  }
  const R2 = (a, b) => a + Math.random() * (b - a), GEO_BOX = new T.BoxGeometry(1, 1, 1);
  function tickWreck(dt) { for (let i = D.wrecked.length - 1; i >= 0; i--) { const hs = D.wrecked[i]; hs.t += dt; if (hs.t < 50) continue;
      for (const [k, a, sv] of hs.save) { const pa = D.mesh[k].geometry.attributes.position; pa.array.set(sv, a * 3); pa.needsUpdate = true; } hs.save = null; hs.ob.pass = false; D.wrecked.splice(i, 1);
      for (let j = 0; j < 16; j++) A.spawnDust(hs.x + R2(-hs.r, hs.r) * .6, R2(0, hs.h), hs.z + R2(-hs.r, hs.r) * .6, hs.r * .3, 1.5, 0, 0, 0xfff3d0); } }
  const near = (p, R) => D.on ? D.giants.filter(g => g.alive && g.st !== 'rise' && Math.hypot(p.x - g.pos.x, p.z - g.pos.z) < R + g.ob.r) : [];

  /* ---------- 🚶 dev yapay zekâsı: dolaşır, yaklaşanı kovalar, kolunu savurup iter (zarar vermez) ---------- */
  function tickGiant(g, dt) {
    if (g.st === 'dead') { g.deadT -= dt; if (g.deadT <= 0) respawn(g, false); return; }
    const P = A.pos, dx = P.x - g.pos.x, dz = P.z - g.pos.z, dp = Math.hypot(dx, dz), Cm = A.camera.position, far = dp > 520 && Math.hypot(Cm.x - g.pos.x, Cm.z - g.pos.z) > 520;
    g.cd -= dt; g.hitCd -= dt;
    if (g.frozenT > 0) { g.frozenT -= dt; if (g.frozenT <= 0 && g.ice) { g.ice.visible = false; for (let i = 0; i < 30; i++) A.spawnDust(g.pos.x + R(-g.H * .25, g.H * .25), R(0, g.H), g.pos.z + R(-g.H * .25, g.H * .25), g.H * .2, 2, 0, 0, 0xcff3ff); } g.ob.x = g.pos.x; g.ob.z = g.pos.z; return; }   // 🧊 donmuş
    if (g.stagT > 0) { g.stagT -= dt; g.root.rotation.z = Math.sin(g.stagT * 14) * .05 * g.stagT; } else g.root.rotation.z = 0;
    if (g.st === 'rise') {   // yerden çıkış
      g.rise += dt / 2.6; g.pos.y = -g.H * (1 - Math.min(1, g.rise)); if (Math.random() < dt * 30) A.spawnDust(g.pos.x + R(-g.H * .3, g.H * .3), .3, g.pos.z + R(-g.H * .3, g.H * .3), g.H * .2, 2, 0, 0, 0x8a7a5e);
      if (g.rise >= 1) { g.pos.y = 0; g.st = 'walk'; } g.ob.x = g.pos.x; g.ob.z = g.pos.z; return;
    }
    const inCity = Math.max(Math.abs(P.x - CX), Math.abs(P.z - CZ)) < WOUT + 4, chase = dp < 130 && (g.zone === 'in' ? inCity : !inCity || dp < 60);
    if (chase) g.tgt.set(P.x, 0, P.z); else { g.tgtT -= dt; if (g.tgtT <= 0 || Math.hypot(g.tgt.x - g.pos.x, g.tgt.z - g.pos.z) < 8) { zonePoint(g, g.tgt); g.tgtT = R(9, 18); } }
    let mv = 0;
    if (g.st === 'kneel') { g.kneelT -= dt; if (g.kneelT <= 0) g.st = 'walk'; }
    else if (g.st === 'swing') {
      g.t += dt; const ty = Math.atan2(dx, dz); g.yaw += clamp(angD(g.yaw, ty), -dt * 1.5, dt * 1.5);
      if (!g.hit && g.t > .62) { g.hit = true; const reach = g.H * .45 + 3;
        if (dp < reach + 1.5 && P.y < g.H * 1.15 + g.pos.y) { const k = 1 / Math.max(dp, .01); A.vel.x = dx * k * 20; A.vel.z = dz * k * 20; A.vy = 11; A.onGround = false; A.shake = Math.max(A.shake || 0, .35); sfx('slam', { gain: .6 }); msg('🪨 ' + tr('Dev seni savurdu! (zarar yok)'), 1.4); } }
      if (g.t > 1.25) { g.st = 'walk'; g.cd = 3.2; }
    } else {
      const ty = Math.atan2(g.tgt.x - g.pos.x, g.tgt.z - g.pos.z), da = angD(g.yaw, ty); g.yaw += clamp(da, -dt * 1.1, dt * 1.1);
      if (Math.abs(da) < .7) mv = g.spd * (chase ? 1.35 : 1);
      if (chase && g.cd <= 0 && dp < g.H * .45 + 3 && P.y < g.H * 1.1 + g.pos.y && Math.abs(angD(g.yaw, Math.atan2(dx, dz))) < .9) { g.st = 'swing'; g.t = 0; g.hit = false; sfx('whoosh', { gain: .5 }); }
      if (chase && dp < g.H * .3) mv = 0;
    }
    if (mv) { const nx = g.pos.x + Math.sin(g.yaw) * mv * dt, nz = g.pos.z + Math.cos(g.yaw) * mv * dt; if (inZone(g, nx - CX, nz - CZ)) { g.pos.x = nx; g.pos.z = nz; } else if (!chase) g.tgtT = 0; }
    g.root.rotation.y = g.yaw; g.ob.x = g.pos.x; g.ob.z = g.pos.z; g.ob.top = g.ob.h = g.H * (g.st === 'kneel' ? .66 : .92);
    if (far) return;
    // 🦿 animasyon
    const k = 1 - Math.exp(-dt * 9), kn = g.st === 'kneel';
    const ph0 = g.ph; if (mv) g.ph += dt * mv / g.s * .55;
    const sw = mv ? Math.sin(g.ph) : 0;
    if (mv && Math.floor(ph0 / PI) !== Math.floor(g.ph / PI) && dp < 90) { const f = 1 - dp / 90; A.shake = Math.max(A.shake || 0, .06 * f * g.s); sfx('slam', { gain: .18 * f }); const s = Math.floor(g.ph / PI) % 2 ? 1 : -1;
      for (let i = 0; i < 4; i++) A.spawnDust(g.pos.x + Math.cos(g.yaw) * s * g.s, .2, g.pos.z - Math.sin(g.yaw) * s * g.s, g.s * .8, 1, 0, 0, 0xa8916c); }
    g.hips.position.y = lerp(g.hips.position.y, kn ? 2.3 : 4.3 + Math.abs(Math.cos(g.ph)) * .12, k);
    g.spine.rotation.x = lerp(g.spine.rotation.x, kn ? .55 : .08, k);
    g.legs.forEach((l, i) => { const s = i ? -1 : 1; l.rotation.x = lerp(l.rotation.x, kn ? -1.25 : sw * .5 * s, k); g.knees[i].rotation.x = lerp(g.knees[i].rotation.x, kn ? 2.0 : Math.max(0, -sw * s) * .7, k); });
    g.arms.forEach((a, i) => { let tx = kn ? -.5 : -sw * .35 * (i ? -1 : 1), te = -.3;
      if (g.st === 'swing' && i === 1) { const t = g.t; tx = t < .5 ? lerp(0, -2.5, t / .5) : t < .8 ? lerp(-2.5, -.5, (t - .5) / .3) : lerp(-.5, 0, (t - .8) / .45); te = t < .5 ? -.9 : -.2; }
      a.rotation.x = lerp(a.rotation.x, tx, g.st === 'swing' ? 1 - Math.exp(-dt * 22) : k); g.elb[i].rotation.x = lerp(g.elb[i].rotation.x, te, k); });
    g.head.rotation.y = lerp(g.head.rotation.y, chase ? clamp(angD(g.yaw, Math.atan2(dx, dz)), -.8, .8) : 0, k);
  }

  /* ---------- 🖥️ ekran ---------- */
  const st = document.createElement('style');
  st.textContent = '#surHud{position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);z-index:30;pointer-events:none;font:800 13px system-ui,sans-serif;color:#fff;display:none;text-align:center}#surHud .s{background:rgba(14,20,30,.7);border-radius:14px;padding:5px 14px;display:inline-block;white-space:nowrap;transition:transform .2s}#surHud .s.p{transform:scale(1.25)}#surHud .t{margin-top:4px;font-size:11px;font-weight:700;opacity:.85;text-shadow:0 1px 3px #000}';
  document.head.appendChild(st);
  const hd = document.createElement('div'); hd.id = 'surHud'; hd.innerHTML = '<div class="s"></div><div class="t"></div>'; document.body.appendChild(hd);
  function hud(pop) {
    const n = D.giants.filter(g => g.alive).length; hd.querySelector('.s').textContent = '⚔️ ' + tr('Kırılan dev') + ': ' + D.kills + '  ·  🪨 ' + tr('Ayakta') + ': ' + n;
    hd.querySelector('.t').textContent = '💎 ' + tr('Ensedeki parlayan kristali kes') + (A.touch ? ' · KILIÇ' : ' · ' + tr('tekerlek'));
    if (pop) { const s = hd.querySelector('.s'); s.classList.add('p'); setTimeout(() => s.classList.remove('p'), 250); }
  }

  /* ---------- 🗺️ giriş / çıkış ---------- */
  function area() {
    if (G.curKey !== 'surkent') { if (D.on) leave(); return; }
    try { build(); } catch (e) { console.warn('surkent kurulum', e); }
    if (!D.g.parent) G.scene.add(D.g);
    for (const o of D.obs) if (!G.obstacles.includes(o)) G.obstacles.push(o);
    for (const g of D.giants) { if (g.alive && !G.obstacles.includes(g.ob)) G.obstacles.push(g.ob); }
    D.on = true; D.kills = 0; D.arrT = 0; hd.style.display = 'block'; hud(); label();
    try { const eq = G.INV.eq; if (eq !== 'manevra') { D.prevEq = eq; G.equip('manevra'); } } catch (e) {}
    setTimeout(() => { if (D.on) msg('⚔️ ' + tr('Surlu Şehir! Taş devler surların dışında dolaşıyor. Kancayla sallan, gazla atıl, ensedeki kristali kes.'), 4.5); }, 900);
  }
  function leave() {
    if (D.g.parent) G.scene.remove(D.g);
    const set = new Set(D.obs); for (const g of D.giants) set.add(g.ob);
    for (let i = G.obstacles.length - 1; i >= 0; i--) if (set.has(G.obstacles[i])) G.obstacles.splice(i, 1);
    for (const c of D.chunks) D.g.remove(c.m); D.chunks.length = 0;
    D.on = false; hd.style.display = 'none'; label();
    try { if (D.prevEq && G.INV.eq === 'manevra') G.equip(D.prevEq); } catch (e) {} D.prevEq = null;
  }
  function open() {
    const busy = G.admBusy && G.admBusy(); if (busy) { msg(busy, 1.8); return; }
    G.teleportTo('surkent', CX + 40, CZ + WM, 0, '⚔️ ' + tr('Surlu Şehir'), () => { try { A.pos.y = WH + .05; A.vy = 0; A.onGround = true; } catch (e) {} });
  }
  function goHome() { if (!D.on) return; G.teleportTo('hub', 0, 7.5, 0, tr('🏡 Köye döndün')); }
  function tick(dt) {
    if (!D.on || !dt) return; D.arrT += dt;
    CRYS.emissiveIntensity = 2.2 + Math.sin(D.arrT * 4) * .8;
    for (const g of D.giants) tickGiant(g, dt);
    tickChunks(dt); tickWreck(dt);
    D.hudT -= dt; if (D.hudT <= 0) { D.hudT = .5; hud(); }
  }

  /* ---------- 🔘 menüler ---------- */
  function label() { const b = $('pSur'); if (b) b.innerHTML = D.on ? `🏡 ${tr('Köye dön')} <small>${tr('surlu şehirden çık')}</small>` : `⚔️ ${tr('Surlu Şehir')} <small>${tr('taş devler · manevra teçhizatı')}</small>`; }
  try {
    const after = $('pBlok') || $('pCity');
    if (after && !$('pSur')) { after.insertAdjacentHTML('afterend', '<button id="pSur"></button>'); label(); $('pSur').addEventListener('click', () => { G.resumeGame(); setTimeout(() => { if (D.on) goHome(); else open(); }, 60); }); }
  } catch (e) { console.warn('surkent menü', e); }
  const addGameBtn = (n = 0) => {
    const box = document.querySelector('#oyMenu .b'), r = box && box.querySelector('.r');
    if (!box || !r) { if (n < 30) setTimeout(() => addGameBtn(n + 1), 500); return; }
    if (box.querySelector('[data-sur]')) return;
    const b = document.createElement('button'); b.className = 'g'; b.dataset.sur = '1';
    b.innerHTML = '⚔️ ' + tr('Dev avı') + '<small>' + tr('Surlu şehir, dolaşan taş devler. Manevra Teçhizatıyla sallan, ensedeki kristali kes. Devler zarar vermez, sadece iter.') + '</small>';
    r.parentNode.insertBefore(b, r);
    b.addEventListener('click', e => { e.stopPropagation(); $('oyMenu').style.display = 'none'; try { if (G.paused) G.resumeGame(); } catch (er) {} setTimeout(() => { if (D.on) msg('⚔️ ' + tr('Zaten Surlu Şehirdesin'), 1.4); else open(); }, 200); });
  };
  addGameBtn();

  window.__devler = { newGiant: i => { const g = makeGiant(i, 'out'); D.g.remove(g.root); return g; }, tick, area, open, goHome, slash, hit, near, smash, D, build };
}
})();

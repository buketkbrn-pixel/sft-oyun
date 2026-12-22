/* 🟦 S.F.T · Blok Salonları (blok.js) — sadece durdurma menüsünden gidilen, kapalı, kocaman, renkli bloklu salonlar.
   Backrooms gibi birbirine açılan odalar ama korkunç değil: aydınlık, pastel, ıssız (insan yok). Parkur yapan çöp adam botları
   takla atar, beceri gösterir; büyük salonlarda zeplinler süzülür (güvertelerine binilir). Ağ atıcı kendiliğinden takılır:
   duvar koşusu, duvardan duvara takla, kenara tutunma, 🌪️ ağ fırtınası için yapıldı.
   index.html bunu yükler; oyunun değişkenlerine window.__sftG (G) ile erişir. Tasarımlar bu oyuna özgüdür. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s);
const CX = 60000, CZ = 60000, N = 9, S = 40, H0 = N * S / 2, TILE = 2, MID = (N - 1) / 2;   // 9×9 oda, her oda 40 m (360 m × 360 m)
G.AREAS.blok = { cx: CX, cz: CZ, r: H0 * 1.45, bg: 0xf4effc, fog: [170, 480], sky: 0xffffff, gnd: 0xe8e0f6, sunC: 0xffffff, sunI: 1.1 };
G.LOAD_NAMES.blok = 'Blok Salonları';
const B = { g: new T.Group(), built: false, on: false, obs: [], ovh: [], boxes: [], grid: new Map(), cells: [], rooms: [], bots: [], blimps: [], pads: [], pits: [], balls: null, prevEq: null, arrT: 0, portal: null, room: null };
B.g.name = 'blokRoot';

/* ---------- 🎲 hep aynı harita (çok oyunculuda da herkeste aynı) ---------- */
let SEED = 20261207;
const rnd = () => { SEED = SEED + 0x6D2B79F5 | 0; let t = Math.imul(SEED ^ SEED >>> 15, 1 | SEED); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (a, b) => a + rnd() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PAL = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff, 0xc77dff, 0xff9f1c, 0x2ec4b6, 0xff70a6, 0x70d6ff, 0x9b5de5, 0xf15bb5, 0x00bbf9, 0x00d9b5, 0xfee440, 0x8ac926, 0xff595e];
const PASTEL = [0xfde2e4, 0xdcefe7, 0xcddafd, 0xfff1e6, 0xdfe7fd, 0xf3f0ea, 0xfad2e1, 0xd8f3dc, 0xfff3b0, 0xe6d3fc, 0xd4f8c4, 0xcfe8fe, 0xffe5cc, 0xe0f7fa];
const FLOORS = [0xbfd7ea, 0xf6c6d0, 0xc9e4c5, 0xffe0a3, 0xd6c8f5, 0xb8e6e0, 0xf9d7b5, 0xcde3f7, 0xe9c9e8, 0xd0ecb4];

/* ---------- 🧱 geometri: kutular tek bir birleşik ağa yazılır (her malzeme bir çizim) ---------- */
const tileTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .025})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(6, 6, 244, 4); g.fillRect(6, 6, 4, 244);
  g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(6, 246, 244, 4); g.fillRect(246, 6, 4, 244);
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t;
})();
const MAT = new T.MeshLambertMaterial({ map: tileTex, vertexColors: true }), GLOW = new T.MeshBasicMaterial({ color: 0xfffdf2 });
const acc = () => ({ p: [], n: [], u: [], c: [], i: [] });
const A_WALL = acc(), A_BLK = acc(), A_GLOW = acc();
const FACES = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
const CL = new T.Color();
function box(A, x, y, z, w, h, d, col) {   // y: alt yüz · col: renk ya da 6 yüzün renkleri (+x −x +y −y +z −z)
  const H = [w / 2, h / 2, d / 2], c = [x, y + h / 2, z];
  for (let f = 0; f < 6; f++) {
    const [n, ua, va] = FACES[f], hu = Math.abs(ua[0]) * H[0] + Math.abs(ua[1]) * H[1] + Math.abs(ua[2]) * H[2], hv = Math.abs(va[0]) * H[0] + Math.abs(va[1]) * H[1] + Math.abs(va[2]) * H[2];
    const hn = Math.abs(n[0]) * H[0] + Math.abs(n[1]) * H[1] + Math.abs(n[2]) * H[2], b = A.p.length / 3;
    CL.setHex(Array.isArray(col) ? col[f] : col); if (f === 3) CL.multiplyScalar(.9);
    for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const px = c[0] + n[0] * hn + ua[0] * su * hu + va[0] * sv * hv, py = c[1] + n[1] * hn + ua[1] * su * hu + va[1] * sv * hv, pz = c[2] + n[2] * hn + ua[2] * su * hu + va[2] * sv * hv;
      A.p.push(px, py, pz); A.n.push(n[0], n[1], n[2]); A.c.push(CL.r, CL.g, CL.b);
      if (n[1]) A.u.push(px / TILE, pz / TILE); else A.u.push((n[0] ? pz * -n[0] : px * n[2]) / TILE, py / TILE);   // dünya ölçeğinde karolar: kutular arasında hizalı
    }
    A.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
}
function accMesh(A, mat, cast) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(A.n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(A.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(A.c, 3)); g.setIndex(A.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(A.i, 1) : new T.Uint16BufferAttribute(A.i, 1));
  g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.castShadow = !!cast; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
}
/* fiziği olan kutu: harita yereli (x, z merkeze göre) · y0 > 0 ise asma blok (altından geçilir, kafa çarpar) */
function solid(x, z, w, d, y0, top, col, o2) {
  const op = o2 || {}, wx = CX + x, wz = CZ + z;
  box(op.acc || A_BLK, wx, y0, wz, w, top - y0, d, col);
  if (op.vis) return null;
  const o = { x: wx, z: wz, box: true, hx: w / 2, hz: d / 2, r: Math.hypot(w, d) / 2, h: top, top, stand: false, pass: false, blk: true };
  if (y0 > .05) { o.y0 = y0; o.tb = y0; if (op.slab) o.slab = true; B.ovh.push(o); }
  B.obs.push(o); camBox(wx, wz, w / 2, d / 2, y0, top); return o;
}
function camBox(x, z, hx, hz, y0, y1) {
  const b = { x, z, hx, hz, y0, y1 };
  for (let i = Math.floor((x - hx - CX) / 10); i <= Math.floor((x + hx - CX) / 10); i++) for (let j = Math.floor((z - hz - CZ) / 10); j <= Math.floor((z + hz - CZ) / 10); j++) { const k = i * 1000 + j; let a = B.grid.get(k); if (!a) B.grid.set(k, a = []); a.push(b); }
}
function camHit(x, y, z, m) {
  const a = B.grid.get(Math.floor((x - CX) / 10) * 1000 + Math.floor((z - CZ) / 10)); if (!a) return false;
  for (const b of a) if (y > b.y0 - m && y < b.y1 + m && Math.abs(x - b.x) < b.hx + m && Math.abs(z - b.z) < b.hz + m) return true;
  return false;
}

/* ---------- 🗺️ oda planı ---------- */
const CEIL = { lobi: 9, koridor: 7.5, parkur: 16, sutun: 24, havuz: 9, top: 10, trambolin: 28, labirent: 9, kup: 14, kule: 60, salon: 36, meydan: 34, tirmanis: 22, halka: 26 };
const NAMES = { lobi: '🟦 Lobi', koridor: '🟨 Pastel Koridor', parkur: '🟧 Parkur Odası', sutun: '🟩 Sütun Ormanı', havuz: '🟦 Havuz Odası', top: '🟪 Top Havuzu', trambolin: '🟥 Trambolin Salonu', labirent: '🌈 Renkli Labirent', kup: '🧊 Küp Tepeleri', kule: '🗼 Yüksek Kule', salon: '🎈 Zeplin Salonu', meydan: '🎪 Dev Meydan', tirmanis: '🧗 Tırmanış Duvarları', halka: '⭕ Halka Parkuru' };
const HALLS = [{ i: 1, j: 1, t: 'salon' }, { i: 6, j: 1, t: 'meydan' }, { i: 1, j: 6, t: 'meydan' }, { i: 6, j: 6, t: 'salon' }], TOWERS = [[0, MID], [N - 1, MID]];
function plan() {
  for (let i = 0; i < N; i++) { B.cells[i] = []; for (let j = 0; j < N; j++) B.cells[i][j] = { i, j, room: null }; }
  const mk = (type, cells) => { const r = { type, cells, ceil: CEIL[type], name: NAMES[type], wall: pick(PASTEL), wall2: pick(PASTEL), floor: pick(FLOORS), acc: shuf(PAL.slice()).slice(0, 6), routes: [], id: B.rooms.length };
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const c of cells) { c.room = r; x0 = Math.min(x0, c.i * S - H0); x1 = Math.max(x1, (c.i + 1) * S - H0); z0 = Math.min(z0, c.j * S - H0); z1 = Math.max(z1, (c.j + 1) * S - H0); }
    r.x = (x0 + x1) / 2; r.z = (z0 + z1) / 2; r.hx = (x1 - x0) / 2 - .5; r.hz = (z1 - z0) / 2 - .5; B.rooms.push(r); return r; };
  for (const h of HALLS) mk(h.t, [B.cells[h.i][h.j], B.cells[h.i + 1][h.j], B.cells[h.i][h.j + 1], B.cells[h.i + 1][h.j + 1]]);
  mk('lobi', [B.cells[MID][MID]]); for (const [i, j] of TOWERS) mk('kule', [B.cells[i][j]]);
  const bag = shuf([].concat(...Object.entries({ koridor: 12, parkur: 8, sutun: 7, havuz: 4, top: 4, trambolin: 5, labirent: 6, kup: 6, tirmanis: 5, halka: 5 }).map(([k, n]) => Array(n).fill(k))));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (!B.cells[i][j].room) mk(bag.pop() || 'koridor', [B.cells[i][j]]);
  // 🚪 kapılar: rastgele ağaç (her oda bağlı) + fazladan döngüler
  const edges = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = B.cells[i][j]; if (i + 1 < N) edges.push({ a, b: B.cells[i + 1][j], v: true }); if (j + 1 < N) edges.push({ a, b: B.cells[i][j + 1], v: false }); }
  const inner = edges.filter(e => e.a.room !== e.b.room), seen = new Set([B.cells[MID][MID].room]), stack = [B.cells[MID][MID].room];
  while (stack.length) {
    const r = stack[stack.length - 1], opts = shuf(inner.filter(e => (e.a.room === r && !seen.has(e.b.room)) || (e.b.room === r && !seen.has(e.a.room))));
    if (!opts.length) { stack.pop(); continue; }
    const e = opts[0], nr = e.a.room === r ? e.b.room : e.a.room; e.door = true; seen.add(nr); stack.push(nr);
  }
  for (const e of inner) if (!e.door && rnd() < .32) e.door = true;
  B.edges = edges;
}
/* ---------- 🧱 duvarlar, kapılar, döşeme, tavan, ışıklar ---------- */
function buildShell() {
  const wallSeg = (v, line, a0, a1, y0, y1, colA, colB, slab) => {   // v: x sabit (z boyunca) · colA: −yöndeki oda, colB: +yöndeki oda
    const L = a1 - a0; if (L < .05) return; const m = (a0 + a1) / 2;
    const col = v ? [colB, colA, colA, colA, colA, colA] : [colA, colA, colA, colA, colB, colA];
    if (v) solid(line, m, 1, L, y0, y1, col, { acc: A_WALL, slab }); else solid(m, line, L, 1, y0, y1, col, { acc: A_WALL, slab });
  };
  const edgeWall = (v, line, a0, a1, ra, rb, door) => {
    const hi = Math.max(ra ? ra.ceil : 0, rb ? rb.ceil : 0) + 1, ca = ra ? ra.wall : 0xffffff, cb = rb ? rb.wall : 0xffffff;
    if (!door) { wallSeg(v, line, a0, a1, 0, hi, ca, cb); return; }
    const lo = Math.min(ra.ceil, rb.ceil), big = lo >= 14, dw = big ? 9 : 6, dh = big ? Math.min(11, lo - 2) : Math.min(5.6, lo - 1.2), c = (a0 + a1) / 2 + R(-9, 9), d0 = c - dw / 2, d1 = c + dw / 2;
    wallSeg(v, line, a0, d0, 0, hi, ca, cb); wallSeg(v, line, d1, a1, 0, hi, ca, cb); wallSeg(v, line, d0, d1, dh, hi, ca, cb, true);
    // eşik döşemesi ve renkli kapı çerçevesi
    const fc = pick(PAL);
    if (v) { solid(line, c, 1.02, dw, -1, 0, ra.floor, { acc: A_WALL, vis: true }); for (const s of [d0, d1]) solid(line, s, 1.3, .3, 0, dh, fc, { vis: true }); solid(line, c, 1.3, dw + .3, dh, dh + .3, fc, { vis: true }); }
    else { solid(c, line, dw, 1.02, -1, 0, ra.floor, { acc: A_WALL, vis: true }); for (const s of [d0, d1]) solid(s, line, .3, 1.3, 0, dh, fc, { vis: true }); solid(c, line, dw + .3, 1.3, dh, dh + .3, fc, { vis: true }); }
  };
  for (const e of B.edges) {
    if (e.a.room === e.b.room) continue;
    if (e.v) { const line = (e.a.i + 1) * S - H0; edgeWall(true, line, e.a.j * S - H0, (e.a.j + 1) * S - H0, e.a.room, e.b.room, e.door); }
    else { const line = (e.a.j + 1) * S - H0; edgeWall(false, line, e.a.i * S - H0, (e.a.i + 1) * S - H0, e.a.room, e.b.room, e.door); }
  }
  for (let k = 0; k < N; k++) {   // dış duvarlar
    const a0 = k * S - H0, a1 = a0 + S, w = r => r.ceil + 1;
    let r = B.cells[0][k].room; solid(-H0, (a0 + a1) / 2, 1, S + 1, 0, w(r), r.wall, { acc: A_WALL });
    r = B.cells[N - 1][k].room; solid(H0, (a0 + a1) / 2, 1, S + 1, 0, w(r), r.wall, { acc: A_WALL });
    r = B.cells[k][0].room; solid((a0 + a1) / 2, -H0, S + 1, 1, 0, w(r), r.wall, { acc: A_WALL });
    r = B.cells[k][N - 1].room; solid((a0 + a1) / 2, H0, S + 1, 1, 0, w(r), r.wall, { acc: A_WALL });
  }
  for (const r of B.rooms) {
    if (r.type !== 'havuz' && r.type !== 'top') solid(r.x, r.z, r.hx * 2, r.hz * 2, -1, 0, r.floor, { acc: A_WALL, vis: true });
    solid(r.x, r.z, r.hx * 2, r.hz * 2, r.ceil, r.ceil + 1, CL.setHex(r.wall).lerp(new T.Color(0xffffff), .55).getHex(), { acc: A_WALL, slab: true });
    // 💡 tavan ışıkları (alçak odalarda floresan şeritler, yüksek salonlarda kare lambalar)
    const low = r.ceil <= 12, sp = low ? 6 : 10;
    for (let x = -r.hx + sp / 2; x < r.hx; x += sp) for (let z = -r.hz + sp / 2; z < r.hz; z += sp) box(A_GLOW, CX + r.x + x, r.ceil - .04, CZ + r.z + z, low ? 2.6 : 3, .04, low ? 1 : 3, 0xffffff);
    // süpürgelik: duvar diplerinde renkli şerit (odanın ilk vurgu rengi)
    const bc = r.acc[0];
    solid(r.x, r.z - r.hz + .06, r.hx * 2, .12, 0, .35, bc, { vis: true }); solid(r.x, r.z + r.hz - .06, r.hx * 2, .12, 0, .35, bc, { vis: true });
    solid(r.x - r.hx + .06, r.z, .12, r.hz * 2, 0, .35, bc, { vis: true }); solid(r.x + r.hx - .06, r.z, .12, r.hz * 2, 0, .35, bc, { vis: true });
  }
}

/* ---------- 🏗️ oda içleri (kapılara 3,5 m boşluk bırakılır) ---------- */
const P3 = (x, y, z, o) => Object.assign(new T.Vector3(CX + x, y, CZ + z), o || {});
function chain(r, n, x0, z0, a0, da, rad, h0, dh, w, thick, col) {   // havada spiral basamaklar · bot rotası döner
  const pts = []; let h = h0;
  for (let k = 0; k < n; k++) { const a = a0 + k * da, x = r.x + x0 + Math.cos(a) * rad, z = r.z + z0 + Math.sin(a) * rad; solid(x, z, w, w, thick ? h - thick : 0, h, col ? col(k) : pick(r.acc)); pts.push(P3(x, h, z)); h += dh; }
  return pts;
}
const GEN = {
  lobi(r) {
    // 🪧 karşılama tabelası
    const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 1024, 400); gr.addColorStop(0, '#4d96ff'); gr.addColorStop(.5, '#c77dff'); gr.addColorStop(1, '#ff70a6'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 400);
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 14; i++) g.fillRect(i * 80, 0, 36, 400);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 96px system-ui'; g.fillText('BLOK SALONLARI', 512, 120);
    g.font = '600 34px system-ui'; ['🕸️ Ağ atıcı takılı · duvarda yana koş: tek elle, çok hızlı', '␣ duvarda: duvardan duvara takla · yana paralel sıçra', '🧗 kenarlara tutun · T: 🌪️ ağ fırtınası', '🎈 zeplinlere bin · 🤸 parkurcu botları izle'].forEach((t, i) => g.fillText(t, 512, 190 + i * 50));
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    const sign = new T.Mesh(new T.PlaneGeometry(13, 5.1), new T.MeshBasicMaterial({ map: tx })); sign.position.set(CX + r.x, 4.3, CZ + r.z - 11.4); B.g.add(sign);
    solid(r.x, r.z - 11.8, 13.6, .6, 1.5, 7.1, 0xffffff); for (const s of [-1, 1]) solid(r.x + s * 6, r.z - 11.8, .6, .6, 0, 1.5, 0xffffff);
    // 🚪 çıkış kapısı (içinden geç: köye dön)
    const pg = new T.Group(); pg.position.set(CX + r.x, 0, CZ + r.z + 14); B.g.add(pg);
    const ring = new T.Mesh(new T.TorusGeometry(2.3, .28, 12, 40), new T.MeshBasicMaterial({ color: 0x9b5de5 })); ring.position.y = 2.6; pg.add(ring);
    const fill = new T.Mesh(new T.CircleGeometry(2.05, 40), new T.MeshBasicMaterial({ color: 0xc8a2ff, transparent: true, opacity: .45, side: T.DoubleSide, depthWrite: false })); fill.position.y = 2.6; pg.add(fill);
    const lc = document.createElement('canvas'); lc.width = 512; lc.height = 128; const lg = lc.getContext('2d'); lg.fillStyle = '#fff'; lg.font = '800 64px system-ui'; lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.fillText('🚪 Köye dön', 256, 64);
    const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace; const lab = new T.Sprite(new T.SpriteMaterial({ map: lt, transparent: true, depthWrite: false })); lab.scale.set(4.4, 1.1, 1); lab.position.y = 5.6; pg.add(lab);
    B.portal = { g: pg, ring, fill, x: CX + r.x, z: CZ + r.z + 14 };
    // ısınma basamakları
    for (let k = 0; k < 5; k++) solid(r.x - 12 + k * 2.6, r.z + 2, 2.4, 2.4, 0, .7 + k * .7, r.acc[k % 6]);
    solid(r.x + 12, r.z + 2, 4, 4, 0, 3.2, r.acc[1]); solid(r.x + 12, r.z - 5, 3, 3, 0, 1.4, r.acc[2]);
  },
  koridor(r) {   // backrooms gibi ama aydınlık: sütunlar, bölme duvarlar, alçak bloklar
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if ((i || j) && rnd() < .85) solid(r.x + i * 10, r.z + j * 10, 1.4, 1.4, 0, r.ceil, r.wall2);
    for (let k = RI(3, 5); k > 0; k--) {
      const hor = rnd() < .5, L = R(6, 12), a = hor ? r.hx : r.hz, b = hor ? r.hz : r.hx, pa = R(-(a - 4 - L / 2), a - 4 - L / 2), pb = R(-(b - 5), b - 5);
      if (Math.abs(pb) < 2.5) continue; solid(hor ? r.x + pa : r.x + pb, hor ? r.z + pb : r.z + pa, hor ? L : .6, hor ? .6 : L, 0, r.ceil, rnd() < .5 ? r.wall : r.wall2);
    }
    for (let k = 0; k < 4; k++) solid(r.x + R(-r.hx + 5, r.hx - 5), r.z + R(-r.hz + 5, r.hz - 5), R(1.4, 2.6), R(1.4, 2.6), 0, R(.6, 1.3), pick(r.acc));
  },
  parkur(r) {   // yükselen sütun basamaklar, tepede bayrak
    const a0 = R(0, 6.28), pts = [P3(r.x + Math.cos(a0 - .6) * 15, 0, r.z + Math.sin(a0 - .6) * 15, { run: true, skill: true })]; let h = 1.2;
    for (let k = 0; k < 10; k++) { const a = a0 + k * .62, rr = k % 2 ? 9 : 11, x = r.x + Math.cos(a) * rr, z = r.z + Math.sin(a) * rr, w = k === 9 ? 6 : R(3.2, 4.4); solid(x, z, w, w, 0, h, r.acc[k % 6]); pts.push(P3(x, h, z)); if (k < 9) h += R(.95, 1.15); }
    const L = pts[pts.length - 1]; box(A_BLK, L.x, L.y, L.z, .15, 3.4, .15, 0xffffff); box(A_BLK, L.x + .7, L.y + 2.5, L.z, 1.3, .8, .06, 0xff595e);
    pts.push(P3(r.x - Math.cos(a0) * 6, 0, r.z - Math.sin(a0) * 6, { run: true, skill: true }));
    for (let k = 0; k < 3; k++) solid(r.x + R(-6, 6), r.z + R(-6, 6), R(1.5, 2.5), R(1.5, 2.5), 0, R(.8, 1.4), pick(r.acc));
    r.routes.push(pts);
  },
  sutun(r) {   // uzun sütunlar (duvar koşusu, duvardan duvara) + aralarda asma basamaklar
    const P = [-13, -4.33, 4.33, 13]; for (const a of P) for (const b of P) solid(r.x + a, r.z + b, 2.2, 2.2, 0, r.ceil, r.acc[(P.indexOf(a) + P.indexOf(b)) % 6]);
    const pts = [P3(r.x + 8.7, 0, r.z + 0, { run: true, skill: true })].concat(chain(r, 7, 0, 0, 0, .9, 8.7, 2.2, 2.0, 3.2, .8));
    pts.push(P3(r.x, 0, r.z, { run: true, skill: true })); r.routes.push(pts);
  },
  havuz(r) {   // aydınlık havuz odası (karo, sığ su)
    const rot = rnd() < .5, w = rot ? 12 : 24, d = rot ? 24 : 12, D = 1.6, hx = r.hx, hz = r.hz;
    solid(r.x, r.z - (hz + d / 2) / 2, hx * 2, hz - d / 2, -1, 0, 0xf2f6f8, { acc: A_WALL, vis: true }); solid(r.x, r.z + (hz + d / 2) / 2, hx * 2, hz - d / 2, -1, 0, 0xf2f6f8, { acc: A_WALL, vis: true });
    solid(r.x - (hx + w / 2) / 2, r.z, hx - w / 2, d, -1, 0, 0xf2f6f8, { acc: A_WALL, vis: true }); solid(r.x + (hx + w / 2) / 2, r.z, hx - w / 2, d, -1, 0, 0xf2f6f8, { acc: A_WALL, vis: true });
    solid(r.x, r.z, w, d, -D - 1, -D, 0x7fd3f0, { acc: A_WALL, vis: true });
    for (const [x, z, ww, dd] of [[0, -d / 2, w, .2], [0, d / 2, w, .2], [-w / 2, 0, .2, d], [w / 2, 0, .2, d]]) solid(r.x + x, r.z + z, ww, dd, -D, 0, 0x9fe3f7, { acc: A_WALL, vis: true });
    const water = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0x58c7f3, transparent: true, opacity: .5, depthWrite: false })); water.position.set(CX + r.x, -.32, CZ + r.z); B.g.add(water);
    B.pits.push({ x: CX + r.x, z: CZ + r.z, hx: w / 2, hz: d / 2, d: D });
    for (let k = 0; k < 3; k++) { const t = new T.Mesh(new T.TorusGeometry(.7, .25, 10, 24).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: pick(PAL) })); t.position.set(CX + r.x + R(-w / 3, w / 3), -.25, CZ + r.z + R(-d / 3, d / 3)); B.g.add(t); }
    const e = rot ? [0, -d / 2 - 2] : [-w / 2 - 2, 0]; solid(r.x + e[0], r.z + e[1], 2.2, 2.2, 0, 1.4, r.acc[0]); solid(r.x + e[0] * 1.25 + (rot ? 3 : 0), r.z + e[1] * 1.25 + (rot ? 0 : 3), 2.2, 2.2, 0, 2.8, r.acc[1]);
    for (let k = 0; k < 4; k++) solid(r.x + (rot ? (k < 2 ? -9 : 9) : -8 + k * 5.3), r.z + (rot ? -8 + (k % 2) * 16 : -10), 1.4, 2.4, 0, .5, r.acc[2 + k % 3]);
  },
  top(r) {   // 🟣 top havuzu: içine atla, toplar etrafa açılır
    const W = 22, D = 1.3, hx = r.hx, hz = r.hz;
    solid(r.x, r.z - (hz + W / 2) / 2, hx * 2, hz - W / 2, -1, 0, r.floor, { acc: A_WALL, vis: true }); solid(r.x, r.z + (hz + W / 2) / 2, hx * 2, hz - W / 2, -1, 0, r.floor, { acc: A_WALL, vis: true });
    solid(r.x - (hx + W / 2) / 2, r.z, hx - W / 2, W, -1, 0, r.floor, { acc: A_WALL, vis: true }); solid(r.x + (hx + W / 2) / 2, r.z, hx - W / 2, W, -1, 0, r.floor, { acc: A_WALL, vis: true });
    solid(r.x, r.z, W, W, -D - 1, -D, 0xffffff, { acc: A_WALL, vis: true });
    for (const [x, z, ww, dd] of [[0, -W / 2, W + .6, .3], [0, W / 2, W + .6, .3], [-W / 2, 0, .3, W], [W / 2, 0, .3, W]]) solid(r.x + x, r.z + z, ww, dd, -D, .25, r.acc[0], { vis: true });
    B.pits.push({ x: CX + r.x, z: CZ + r.z, hx: W / 2, hz: W / 2, d: D, balls: true });
    const n = 38, sp = W / n, M4 = new T.Matrix4(), base = [];
    const im = new T.InstancedMesh(new T.SphereGeometry(.3, 10, 8), new T.MeshLambertMaterial(), n * n);
    for (let i = 0, k = 0; i < n; i++) for (let j = 0; j < n; j++, k++) { const p = new T.Vector3(CX + r.x - W / 2 + (i + .5) * sp + R(-.08, .08), R(-.42, -.12), CZ + r.z - W / 2 + (j + .5) * sp + R(-.08, .08)); base.push(p); M4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(k, M4); im.setColorAt(k, CL.setHex(pick(PAL))); }
    im.instanceMatrix.needsUpdate = true; im.receiveShadow = true; B.g.add(im); (B.ballSets = B.ballSets || []).push({ im, base, x: CX + r.x, z: CZ + r.z, W });
    for (const [x, z, h] of [[-14, -14, 2.2], [14, -14, 3.2], [14, 14, 2.2], [-14, 14, 3.2]]) solid(r.x + x, r.z + z, 3, 3, 0, h, pick(r.acc));
  },
  trambolin(r) {   // 🔴 zıplama ped'leri ve yüksek platformlar
    const pads = [[0, 0]].concat([0, 1, 2, 3].map(k => [Math.cos(k * 1.571 + .785) * 9, Math.sin(k * 1.571 + .785) * 9]));
    const padP = [];
    for (const [x, z] of pads) {
      const c = pick(r.acc), m = new T.Mesh(new T.CylinderGeometry(1.7, 1.8, .35, 28), new T.MeshLambertMaterial({ color: 0x2b2f45 })); m.position.set(CX + r.x + x, .175, CZ + r.z + z); B.g.add(m);
      const top = new T.Mesh(new T.CylinderGeometry(1.45, 1.45, .05, 28), new T.MeshLambertMaterial({ color: c })); top.position.set(CX + r.x + x, .37, CZ + r.z + z); B.g.add(top);
      B.obs.push({ x: CX + r.x + x, z: CZ + r.z + z, box: true, hx: 1.5, hz: 1.5, r: 2.1, h: .35, top: .35, stand: false, pass: false, blk: true });
      B.pads.push({ x: CX + r.x + x, z: CZ + r.z + z, r: 1.6, top: .35, v: 19, m: top, t: 0 }); padP.push(P3(r.x + x, .35, r.z + z, { pad: true }));
    }
    const hp = []; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3, x = r.x + Math.cos(a) * 14, z = r.z + Math.sin(a) * 14, h = 8 + (k % 3) * 3; solid(x, z, 5, 5, h - 1, h, r.acc[k % 6]); hp.push(P3(x, h, z)); }
    for (let k = 0; k < 5; k++) { const a = R(0, 6.28), s = R(1.6, 2.6), y = R(15, 22); solid(r.x + Math.cos(a) * R(4, 10), r.z + Math.sin(a) * R(4, 10), s, s, y, y + s, pick(PAL)); }
    const route = []; for (let k = 0; k < 6; k++) { route.push(padP[1 + k % 4], hp[k]); route.push(padP[0]); } r.routes.push(route);
  },
  labirent(r) {   // 🌈 alçak duvarlı renkli labirent (üstlerinde koşulur)
    const n = 5, cs = 7, o = -n * cs / 2, H = 3.2, vis = [], wallsV = [], wallsH = [];
    for (let i = 0; i < n; i++) { vis[i] = []; wallsV[i] = []; wallsH[i] = []; for (let j = 0; j < n; j++) { vis[i][j] = false; wallsV[i][j] = true; wallsH[i][j] = true; } }
    const st = [[0, 0]]; vis[0][0] = true;
    while (st.length) { const [i, j] = st[st.length - 1], nb = shuf([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([a, b]) => [i + a, j + b, a, b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !vis[a][b]);
      if (!nb.length) { st.pop(); continue; } const [a, b, da, db] = nb[0]; if (da) wallsV[Math.min(i, a)][j] = false; else wallsH[i][Math.min(j, b)] = false; vis[a][b] = true; st.push([a, b]); }
    const tops = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i < n - 1 && wallsV[i][j]) { const x = r.x + o + (i + 1) * cs, z = r.z + o + (j + .5) * cs; solid(x, z, .8, cs + .8, 0, H, PAL[(i * 3 + j) % PAL.length]); tops.push(P3(x, H, z)); }
      if (j < n - 1 && wallsH[i][j]) { const x = r.x + o + (i + .5) * cs, z = r.z + o + (j + 1) * cs; solid(x, z, cs + .8, .8, 0, H, PAL[(i + j * 5 + 7) % PAL.length]); tops.push(P3(x, H, z)); }
    }
    const route = []; let cur = tops[0]; for (let k = 0; k < 8 && cur; k++) { route.push(cur); const nx = tops.filter(p => p !== cur && p.distanceTo(cur) < 9.5 && !route.includes(p)); cur = nx.length ? nx[Math.floor(rnd() * nx.length)] : null; }
    if (route.length > 2) r.routes.push(route.concat(route.slice(1, -1).reverse()));
  },
  kup(r) {   // 🧊 küp tepeleri
    const n = 8, cs = 4, o = -n * cs / 2, hs = [], f1 = R(.3, .6), f2 = R(.3, .6), ph = R(0, 6);
    for (let i = 0; i < n; i++) { hs[i] = []; for (let j = 0; j < n; j++) { const v = Math.sin(i * f1 + ph) + Math.cos(j * f2 + ph * .7) + Math.sin((i + j) * .45); hs[i][j] = Math.max(0, Math.round(v * 1.4 + 1.2)); } }
    const tops = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = hs[i][j]; if (!h) continue; const x = r.x + o + (i + .5) * cs, z = r.z + o + (j + .5) * cs; solid(x, z, cs, cs, 0, h * 1.1, PAL[(h * 3 + i) % PAL.length]); tops.push(P3(x, h * 1.1, z)); }
    const route = []; let cur = tops[Math.floor(rnd() * tops.length)];
    for (let k = 0; k < 10 && cur; k++) { route.push(cur); const nx = tops.filter(p => p !== cur && Math.hypot(p.x - cur.x, p.z - cur.z) < 9 && Math.abs(p.y - cur.y) < 2.4 && !route.includes(p)); cur = nx.length ? nx[Math.floor(rnd() * nx.length)] : null; }
    if (route.length > 2) r.routes.push(route.concat(route.slice(1, -1).reverse()));
  },
  kule(r) {   // 🗼 ortada dev sütun, etrafında göğe çıkan spiral basamaklar
    solid(r.x, r.z, 6, 6, 0, r.ceil, r.acc[0]);
    const pts = chain(r, 26, 0, 0, 0, .42, 9.5, 2, 1.9, 4, 1, k => PAL[k % PAL.length]);
    const top = pts[pts.length - 1]; for (let k = 0; k < 6; k++) { const t = new T.Mesh(new T.TorusGeometry(1.8, .22, 10, 30), new T.MeshLambertMaterial({ color: PAL[(k * 3) % PAL.length] })); t.position.set(CX + r.x + R(-14, 14), R(8, 48), CZ + r.z + R(-14, 14)); t.rotation.y = R(0, 3); B.g.add(t); }
    r.routes.push([P3(r.x + 9.5, 0, r.z + 4, { run: true, skill: true })].concat(pts.slice(0, 12)));
    r.routes.push(pts.slice(10, 26).concat(pts.slice(10, 25).reverse()));
    void top;
  },
  meydan(r) {   // 🎪 dev meydan: basamaklı piramit, köşe kuleleri, kuleler arasında havada köprüler, zeplinler
    for (let t = 0; t < 5; t++) { const w = 26 - t * 5; solid(r.x, r.z, w, w, 0, 1.6 * (t + 1), PAL[(t * 3 + r.id) % PAL.length]); }
    const pyr = []; for (let t = 0; t < 5; t++) pyr.push(P3(r.x + 13 - t * 2.5 - 1.2, 1.6 * (t + 1), r.z));
    r.routes.push([P3(r.x + 16, 0, r.z + 3, { run: true, skill: true })].concat(pyr, [P3(r.x, 8, r.z, { skill: true })], pyr.slice().reverse()));
    const TW = [[-26, -26], [26, -26], [26, 26], [-26, 26]], H = 18;
    TW.forEach(([a, b], k) => { solid(r.x + a, r.z + b, 7, 7, 0, H, r.acc[k]); chain(r, 8, a, b, k * 1.57, .8, 6.6, 2, 2.15, 3, .7, q => PAL[(q + k * 4) % PAL.length]); });
    solid(r.x, r.z - 26, 45, 2.4, H - .6, H, r.acc[4]); solid(r.x, r.z + 26, 45, 2.4, H - .6, H, r.acc[4]); solid(r.x - 26, r.z, 2.4, 45, H - .6, H, r.acc[5]); solid(r.x + 26, r.z, 2.4, 45, H - .6, H, r.acc[5]);
    const loop = []; TW.forEach(([a, b], k) => { const [c, d] = TW[(k + 1) % 4]; loop.push(P3(r.x + a, H, r.z + b, { run: true, skill: true }), P3(r.x + (a + c) / 2, H, r.z + (b + d) / 2, { run: true })); });
    r.routes.push(loop); r.routes.push(loop.slice(4).concat(loop.slice(0, 4)));
    for (let k = 0; k < 8; k++) { const s = R(2, 3.2); solid(r.x + R(-34, 34), r.z + R(-34, 34), s, s, 0, s, pick(PAL)); }
    for (let k = 0; k < 2; k++) blimpMake(r, k * 2);
  },
  tirmanis(r) {   // 🧗 tırmanış duvarları: çıkıntılara zıpla, tutun, tırman; tepede yürü
    const route = [P3(r.x - 12, 0, r.z - 9, { run: true, skill: true })];
    [[-6.5, 16, 0], [6.5, 12, 1]].forEach(([wx, H, k0]) => {
      solid(r.x + wx, r.z, 1.2, 24, 0, H, r.acc[k0]);
      for (let k = 0; k * 2.1 + 2.2 < H - 1; k++) { const y = 2.2 + k * 2.1, z = [-7, 0, 7][(k + k0) % 3]; for (const side of [-1, 1]) solid(r.x + wx + side * .95, r.z + z, .7, 3, y - .35, y, PAL[(k * 2 + k0 * 5 + (side > 0)) % PAL.length]);
        if (wx < 0) route.push(P3(r.x + wx + .95, y, r.z + z)); }
      if (wx < 0) route.push(P3(r.x + wx, H, r.z + 6), P3(r.x + wx, H, r.z - 6, { skill: true }));
    });
    route.push(P3(r.x - 2, 0, r.z - 9, { run: true }));
    r.routes.push(route);
    for (let k = 0; k < 5; k++) solid(r.x + R(-15, 15), r.z + R(-15, -12) * (k % 2 ? 1 : -1), R(1.6, 2.6), R(1.6, 2.6), 0, R(1, 2.6), pick(r.acc));
  },
  halka(r) {   // ⭕ havada basamak taşları, aralarında dev halkalar
    const pts = [P3(r.x - 4, 0, r.z - 4, { run: true, skill: true })]; let prev = null;
    for (let k = 0; k < 15; k++) {
      const a = k * .58, rr = 6 + k * .68, x = r.x + Math.cos(a) * rr, z = r.z + Math.sin(a) * rr, h = 1.6 + k * 1.12; solid(x, z, 2.7, 2.7, h - .5, h, PAL[(k + r.id) % PAL.length]); const p = P3(x, h, z); pts.push(p);
      if (prev && k % 2) { const hp = new T.Mesh(new T.TorusGeometry(2.1, .2, 10, 32), new T.MeshLambertMaterial({ color: PAL[(k * 5) % PAL.length] })); hp.position.set((p.x + prev.x) / 2, (p.y + prev.y) / 2 + 1.6, (p.z + prev.z) / 2); hp.rotation.y = Math.atan2(p.x - prev.x, p.z - prev.z); B.g.add(hp); }
      prev = p;
    }
    pts.push(P3(r.x + 4, 0, r.z + 4, { run: true, skill: true })); r.routes.push(pts);
    for (let k = 0; k < 6; k++) { const s = R(1.5, 2.4), y = R(18, 24); solid(r.x + R(-14, 14), r.z + R(-14, 14), s, s, y, y + s, pick(PAL)); }
  },
  salon(r) {   // 🎈 zeplin salonu: dev sütunlar, orta kule, havada halka gibi dizilmiş platformlar, zeplinler
    for (const a of [-20, 20]) for (const b of [-20, 20]) solid(r.x + a, r.z + b, 4, 4, 0, r.ceil, r.acc[(a > 0) + (b > 0) * 2]);
    solid(r.x, r.z, 10, 10, 0, 12, r.acc[4]); for (let k = 0; k < 5; k++) solid(r.x - 7 - k * 0, r.z - 3 + k * 1.6 - 4, 3, 1.6, 0, 2 + k * 2, r.acc[k % 6]);
    const ring = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, h = 7 + Math.sin(k / 16 * 6.283 * 2) * 3 + k * .4, x = r.x + Math.cos(a) * 28, z = r.z + Math.sin(a) * 28; solid(x, z, 6, 6, h - 1, h, PAL[k % PAL.length]); ring.push(P3(x, h, z)); }
    for (let k = 0; k < 10; k++) { const s = R(2, 3.4); solid(r.x + R(-34, 34), r.z + R(-34, 34), s, s, 0, s, pick(PAL)); }
    for (let k = 0; k < 4; k++) r.routes.push(ring.slice(k * 4).concat(ring.slice(0, k * 4)));
    r.routes.push([P3(r.x + 14, 0, r.z + 14, { run: true, skill: true }), P3(r.x - 14, 0, r.z + 14, { run: true, skill: true }), P3(r.x - 14, 0, r.z - 14, { run: true, skill: true }), P3(r.x + 14, 0, r.z - 14, { run: true, skill: true })]);
    for (let k = 0; k < 3; k++) blimpMake(r, k);
  },
};

/* ---------- 🎈 zeplinler (güvertesine binilir, ağla tutunulur) ---------- */
function blimpTex(c1, c2) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 512, 256); g.fillStyle = c2; for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 30, 256);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 108, 512, 40); g.fillStyle = '#2b2f45'; g.font = '900 40px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S.F.T  ✦  S.F.T', 256, 129);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function blimpMake(r, k) {
  const g = new T.Group(), c1 = '#' + PAL[(k * 5 + r.id) % PAL.length].toString(16).padStart(6, '0'), c2 = '#' + PASTEL[(k * 3 + r.id) % PASTEL.length].toString(16).padStart(6, '0');
  const env = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshLambertMaterial({ map: blimpTex(c1, c2) })); env.scale.set(7.5, 2.9, 2.9); env.rotation.x = Math.PI / 2; env.castShadow = true; g.add(env);
  const dark = new T.MeshLambertMaterial({ color: 0x2b2f45 }), fin = new T.MeshLambertMaterial({ color: PAL[(k * 7 + 3) % PAL.length] });
  for (const [ry, rz] of [[0, 0], [0, Math.PI / 2], [0, Math.PI], [0, -Math.PI / 2]]) { const f = new T.Mesh(new T.BoxGeometry(2.4, .14, 2.2), fin); f.position.set(-6.4, 0, 0); f.rotation.x = rz; f.translateZ(1.6); g.add(f); void ry; }
  const gon = new T.Mesh(new T.BoxGeometry(3.4, 1.1, 1.5), new T.MeshLambertMaterial({ color: 0xffffff })); gon.position.set(.5, -3.2, 0); g.add(gon);
  for (let i = 0; i < 4; i++) { const w = new T.Mesh(new T.BoxGeometry(.5, .45, 1.52), new T.MeshBasicMaterial({ color: 0x70d6ff })); w.position.set(-.6 + i * .75, -3.1, 0); g.add(w); }
  const prop = new T.Group(); prop.position.set(-7.6, 0, 0); g.add(prop); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.08, 2.2, .3), dark); b.rotation.x = i * 2.094; prop.add(b); }
  const deck = new T.Mesh(new T.BoxGeometry(9, .25, 4.4), new T.MeshLambertMaterial({ color: 0xf3e5c8 })); deck.position.y = 2.78; deck.receiveShadow = true; g.add(deck);
  for (const s of [-1, 1]) { const rl = new T.Mesh(new T.BoxGeometry(9, .08, .08), dark); rl.position.set(0, 3.6, s * 2.15); g.add(rl); for (let i = -4; i <= 4; i += 2) { const p = new T.Mesh(new T.BoxGeometry(.08, .8, .08), dark); p.position.set(i, 3.2, s * 2.15); g.add(p); } }
  B.g.add(g);
  const ax = k % 2 ? 'z' : 'x', base = new T.Vector3(CX + r.x + (ax === 'z' ? (k - 1) * 18 : 0), (r.type === 'meydan' ? 23 : 22) + k * 3.5, CZ + r.z + (ax === 'x' ? (k - 1) * 18 : 0));
  const o = { x: base.x, z: base.z, box: true, hx: ax === 'x' ? 4.5 : 2.2, hz: ax === 'x' ? 2.2 : 4.5, r: 5, h: 0, top: 0, y0: 0, tb: 0, stand: false, pass: false, blk: true, blimp: true };
  B.obs.push(o); B.ovh.push(o);
  B.blimps.push({ g, prop, o, ax, base, A: 24, w: .05 + k * .012, ph: k * 2.1, yaw: 0, last: new T.Vector3().copy(base) });
}
function blimpTick(dt, el) {
  const P = G.player.position, W = G.WEB;
  for (const b of B.blimps) {
    const s = Math.sin(el * b.w + b.ph), v = Math.cos(el * b.w + b.ph), off = b.A * s, y = b.base.y + Math.sin(el * .35 + b.ph) * .6;
    const nx = b.ax === 'x' ? b.base.x + off : b.base.x, nz = b.ax === 'z' ? b.base.z + off : b.base.z;
    const dx = nx - b.last.x, dy = y - b.last.y, dz = nz - b.last.z; b.last.set(nx, y, nz);
    const ty = (b.ax === 'x' ? 0 : -Math.PI / 2) + (v < 0 ? Math.PI : 0); b.yaw += G.wrapAng(ty - b.yaw) * (1 - Math.exp(-.7 * dt));
    b.g.position.set(nx, y, nz); b.g.rotation.y = b.yaw; b.prop.rotation.x += dt * 9;
    const o = b.o, top = y + 2.9; o.x = nx; o.z = nz; o.top = o.h = top; o.y0 = o.tb = y - 3.75;
    // 🧍 güvertedeysen ya da zepline ağla tutunduysan seni de taşır
    const onDeck = G.onGround && Math.abs(P.y - top) < .3 && Math.abs(P.x - nx) < o.hx + .3 && Math.abs(P.z - nz) < o.hz + .3;
    const held = W && ((W.wall && W.wall.o === o) || (W.ceil && W.ceil.ob === o) || (W.ledge && W.ledge.o === o));
    if (onDeck || held) { P.x += dx; P.y += dy; P.z += dz; }
    if (W && W.mode === 'zip' && W.zip && W.zip.ob === o) { W.zip.to.x += dx; W.zip.to.y += dy; W.zip.to.z += dz; }
  }
}

/* ---------- 🤸 parkurcu çöp adam botları ---------- */
const FLIPS = ['front', 'back', 'side', 'twist', 'double', 'back', 'front', 'long', 'side', 'twist'];
const SKILLS = ['backflip', 'hand', 'cart', 'spin', 'backflip'];
const BQ = new T.Vector3();
function botMake(route, col, i0) {
  const r = G.createStickman(col, 0xf8f8f8), h = new T.Group(), pv = new T.Group(); pv.position.y = 1; r.stick.position.y = -1; pv.add(r.stick); h.add(pv); B.g.add(h);
  r.stick.traverse(m => { if (m.isMesh) m.castShadow = true; });
  const b = { r, h, pv, route, i: i0 % route.length, seg: null, face: 0, q: [] }; h.position.copy(route[b.i]); B.bots.push(b); botNext(b); return b;
}
function botNext(b) {
  if (b.q.length) { b.seg = b.q.shift(); b.seg.t = 0; return; }
  const L = b.route, p = L[b.i], j = (b.i + 1) % L.length, q = L[j]; b.i = j;
  const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), dy = q.y - p.y; if (d > .1) b.face = Math.atan2(dx, dz);
  if (p.run && q.run && Math.abs(dy) < .2) b.seg = { k: 'run', p, q, T: Math.max(.25, d / 7.5), t: 0 };
  else {
    const fl = FLIPS[Math.floor(Math.random() * FLIPS.length)], A = Math.abs(dy) / 2 + 1.3 + Math.min(2.5, d * .08);
    b.seg = { k: 'jump', p, q, T: Math.min(1.35, Math.max(.6, .5 + d * .045 + Math.abs(dy) * .035)), A, fl, t: 0 };
    b.q.push({ k: 'land', p: q, T: .16 });
  }
  if (q.skill && Math.random() < .55) b.q.push({ k: 'skill', p: q, T: 1.05, s: SKILLS[Math.floor(Math.random() * SKILLS.length)] });
}
function tuck(r, k) { r.legL.hip.rotation.x = r.legR.hip.rotation.x = -1.7 * k; r.legL.kn.rotation.x = r.legR.kn.rotation.x = 2.2 * k; r.armL.sh.rotation.x = r.armR.sh.rotation.x = -1.1 * k; r.armL.el.rotation.x = r.armR.el.rotation.x = -1.3 * k; r.torso.rotation.x = .45 * k; }
function botTick(b, dt, P) {
  const s = b.seg; s.t += dt; const u = Math.min(1, s.t / s.T), e = u * u * (3 - 2 * u), h = b.h, pv = b.pv, r = b.r;
  const far = Math.abs(h.position.x - P.x) + Math.abs(h.position.z - P.z) > 150;
  pv.rotation.set(0, 0, 0); pv.position.set(0, 1, 0); h.rotation.y = b.face;
  if (s.k === 'run') { h.position.lerpVectors(s.p, s.q, u); if (!far) G.animateStick(r, dt, { speed: 7.5, running: true }); }
  else if (s.k === 'jump') {
    h.position.lerpVectors(s.p, s.q, u); h.position.y += 4 * s.A * u * (1 - u) - 0;
    if (!far) {
      G.animateStick(r, dt, { speed: 0, airborne: true }); const th = Math.PI * 2 * e;
      if (s.fl === 'front') pv.rotation.x = th; else if (s.fl === 'back') pv.rotation.x = -th; else if (s.fl === 'side') pv.rotation.z = th;
      else if (s.fl === 'twist') { pv.rotation.y = th; pv.rotation.x = -th; } else if (s.fl === 'double') pv.rotation.x = th * 2;
      if (s.fl === 'long') { r.legL.hip.rotation.x = -1.2; r.legR.hip.rotation.x = .6; r.legL.kn.rotation.x = .3; r.legR.kn.rotation.x = 1.1; r.armL.sh.rotation.set(-2.6, 0, .5); r.armR.sh.rotation.set(-2.6, 0, -.5); }
      else tuck(r, Math.sin(u * Math.PI) * .95);
    }
  }
  else if (s.k === 'land') { h.position.copy(s.p); if (!far) { G.animateStick(r, dt, { speed: 0 }); const k = Math.sin(u * Math.PI); r.legL.hip.rotation.x = r.legR.hip.rotation.x = -.9 * k; r.legL.kn.rotation.x = r.legR.kn.rotation.x = 1.5 * k; pv.position.y = 1 - .35 * k; } if (u >= 1 && !far) G.spawnDust(s.p.x, s.p.y, s.p.z, .4, .4, 0, 0, 0xffffff); }
  else if (s.k === 'skill') {   // yerinde beceri: geri takla, amuda kalkma, yan çark, burgu
    h.position.copy(s.p);
    if (!far) {
      G.animateStick(r, dt, { speed: 0 });
      if (s.s === 'backflip') { h.position.y += 4 * 1.6 * u * (1 - u); pv.rotation.x = -Math.PI * 2 * e; tuck(r, Math.sin(u * Math.PI)); }
      else if (s.s === 'spin') { h.position.y += 4 * 1.2 * u * (1 - u); pv.rotation.y = Math.PI * 4 * e; r.armL.sh.rotation.set(0, 0, .3); r.armR.sh.rotation.set(0, 0, -.3); }
      else if (s.s === 'cart') { pv.rotation.z = Math.PI * 2 * e; pv.position.y = 1 + Math.sin(u * Math.PI) * .25; r.armL.sh.rotation.set(0, 0, 2.6); r.armR.sh.rotation.set(0, 0, -2.6); r.legL.hip.rotation.set(0, 0, .6); r.legR.hip.rotation.set(0, 0, -.6); }
      else { const k = Math.min(1, Math.sin(u * Math.PI) * 1.6); pv.rotation.x = Math.PI * k; pv.position.y = 1 + 1.2 * k; r.armL.sh.rotation.set(-Math.PI * k, 0, .15); r.armR.sh.rotation.set(-Math.PI * k, 0, -.15); r.legL.hip.rotation.x = .25 * k * Math.sin(G.elapsed * 3); r.legR.hip.rotation.x = -.25 * k * Math.sin(G.elapsed * 3); }   // amuda kalk
    }
  }
  if (u >= 1) botNext(b);
}

/* ---------- 🏗️ kurulum ---------- */
function build() {
  if (B.built) return; B.built = true; SEED = 20261207;
  plan(); buildShell();
  for (const r of B.rooms) { try { GEN[r.type](r); } catch (e) { console.warn('blok oda', r.type, e); } }
  B.g.add(accMesh(A_WALL, MAT, false), accMesh(A_BLK, MAT, true), accMesh(A_GLOW, GLOW, false));
  for (const a of [A_WALL, A_BLK, A_GLOW]) { a.p = a.n = a.u = a.c = a.i = null; }
  let ci = 0; for (const r of B.rooms) for (const rt of r.routes) if (rt.length > 1) for (let k = 0; k < (r.type === 'salon' ? 1 : 1); k++) botMake(rt, PAL[(ci++ * 5) % PAL.length], Math.floor(Math.random() * rt.length));
  B.g.add(new T.AmbientLight(0xffffff, .35));
}
function floor(x, z) { for (const p of B.pits) if (Math.abs(x - p.x) < p.hx && Math.abs(z - p.z) < p.hz) return -p.d; return 0; }
function pre(pos) {   // kafa tavana / asma bloğa çarpar (altından geçerken itilmezsin)
  const W = G.WEB; if (W && W.mode) return;
  for (const o of B.ovh) { if (pos.y >= o.y0 || pos.y + 1.75 <= o.y0) continue; if (Math.abs(pos.x - o.x) < o.hx + .1 && Math.abs(pos.z - o.z) < o.hz + .1) { pos.y = o.y0 - 1.76; if (G.vy > 0) G.vy = 0; } }
}
function camBoxAt(x, y, z) { const a = B.grid.get(Math.floor((x - CX) / 10) * 1000 + Math.floor((z - CZ) / 10)); if (a) for (const b of a) if (y > b.y0 && y < b.y1 && Math.abs(x - b.x) < b.hx && Math.abs(z - b.z) < b.hz) return b; return null; }
function cam(tgt, cp) {   // kamera duvarın / tavanın arkasına geçmesin
  const inb = camBoxAt(tgt.x, tgt.y, tgt.z);
  if (inb) { if (tgt.y - inb.y0 < 2.6 && inb.y0 > .5) { const d = inb.y0 - .45 - tgt.y; tgt.y += d; cp.y += d; } else return; }   // tavanda yürürken: bakış noktası tavanın altına iner
  const dx = cp.x - tgt.x, dy = cp.y - tgt.y, dz = cp.z - tgt.z;
  for (let i = 1; i <= 22; i++) { const t = i / 22; if (camHit(tgt.x + dx * t, tgt.y + dy * t, tgt.z + dz * t, .3)) { const tt = Math.max(0, (i - 1.6) / 22); cp.set(tgt.x + dx * tt, tgt.y + dy * tt, tgt.z + dz * tt); break; } }
}
function roomAt(x, z) { const i = Math.floor((x - CX + H0) / S), j = Math.floor((z - CZ + H0) / S); return B.cells[i] && B.cells[i][j] ? B.cells[i][j].room : null; }
function tick(dt) {
  if (!B.on) return; const P = G.player.position, el = G.elapsed; B.arrT += dt;
  if (dt > 0) blimpTick(dt, el);
  for (const b of B.bots) botTick(b, dt, P);
  // 🔴 zıplama ped'leri
  for (const p of B.pads) { p.t = Math.max(0, p.t - dt); p.m.scale.y = 1 + p.t * 6; if (G.onGround && !(G.WEB && G.WEB.mode) && Math.abs(P.y - p.top) < .2 && Math.hypot(P.x - p.x, P.z - p.z) < p.r) { G.vy = p.v; G.onGround = false; p.t = .25; G.play('jump', { gain: .8 }); for (let i = 0; i < 10; i++) G.spawnDust(P.x, P.y, P.z, .8, .8, 0, 0, 0xffffff); } }
  // 🟣 toplar açılır
  if (B.ballSets) for (const s of B.ballSets) {
    if (Math.abs(P.x - s.x) > s.W / 2 + 2 || Math.abs(P.z - s.z) > s.W / 2 + 2) { if (s.dirty) { s.dirty = false; const M4 = new T.Matrix4(); s.base.forEach((p, k) => { M4.makeTranslation(p.x, p.y, p.z); s.im.setMatrixAt(k, M4); }); s.im.instanceMatrix.needsUpdate = true; } continue; }
    const M4 = new T.Matrix4(); let ch = false;
    s.base.forEach((p, k) => { const dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); if (d < 1.6 || s.dirty) { const k2 = Math.max(0, 1 - d / 1.6), o = k2 * .7 / (d || 1); M4.makeTranslation(p.x + dx * o, p.y - k2 * .25 + (d < 1.6 ? Math.sin(el * 8 + k) * .03 : 0), p.z + dz * o); s.im.setMatrixAt(k, M4); ch = true; } });
    s.dirty = true; if (ch) s.im.instanceMatrix.needsUpdate = true;
  }
  // 🚪 çıkış kapısı
  if (B.portal) { B.portal.ring.rotation.z += dt * .6; B.portal.fill.material.opacity = .35 + Math.sin(el * 3) * .12; if (B.arrT > 2 && Math.abs(P.z - B.portal.z) < .7 && Math.abs(P.x - B.portal.x) < 1.8 && P.y < 4) goHome(); }
  const rm = roomAt(P.x, P.z); if (rm !== B.room) { B.room = rm; const e = $('blkRoom'); if (e && rm) e.textContent = rm.name; }
  ui();
}

/* ---------- 🖥️ ekran: oda adı, çıkış, durdurma menüsü düğmesi ---------- */
document.head.insertAdjacentHTML('beforeend', '<style>#blkHud{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:6;display:none;gap:8px;align-items:center;font:700 13px system-ui,sans-serif}#blkHud .pill{background:rgba(255,255,255,.88);color:#2b2f45;border-radius:999px;padding:8px 14px;box-shadow:0 2px 10px rgba(80,60,160,.18)}#blkHud button{background:#9b5de5;color:#fff;border:0;border-radius:999px;padding:8px 14px;font:700 13px system-ui,sans-serif;cursor:pointer}body.touch #blkHud{top:calc(54px + env(safe-area-inset-top))}</style>');
document.body.insertAdjacentHTML('beforeend', `<div id="blkHud"><span class="pill" id="blkRoom">🟦 Lobi</span><button id="blkExit" type="button">🚪 ${adT('Köye dön')}</button></div>`);
for (const ev of ['pointerdown', 'mousedown', 'touchstart']) $('blkExit').addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('blkExit').addEventListener('click', e => { e.stopPropagation(); goHome(); });
function ui() { const s = B.on && !G.paused && !G.photoMode; $('blkHud').style.display = s ? 'flex' : 'none'; }
function menuLabel() { const b = $('pBlok'); if (b) b.innerHTML = B.on ? `🏡 ${adT('Köye dön')} <small>${adT('blok salonlarından çık')}</small>` : `🟦 ${adT('Blok Salonları')} <small>${adT('renkli parkur odaları · ağ atıcı · zeplinler')}</small>`; }
try {
  const c = $('pCity'); c.insertAdjacentHTML('afterend', '<button id="pBlok"></button>'); menuLabel();
  $('pBlok').addEventListener('click', () => { G.resumeGame(); setTimeout(() => { if (B.on) goHome(); else open(); }, 60); });
} catch (e) { console.warn('blok menü', e); }

/* ---------- 🗺️ giriş / çıkış ---------- */
function area() {
  if (G.curKey !== 'blok') { if (B.on) leave(); return; }
  try { build(); } catch (e) { console.warn('blok kurulum', e); }
  if (!B.g.parent) G.scene.add(B.g);
  for (const o of B.obs) if (!G.obstacles.includes(o)) G.obstacles.push(o);
  B.on = true; B.arrT = 0; B.room = null; menuLabel();
  try { if (G.INV.eq !== 'web') { B.prevEq = G.INV.eq; G.equip('web'); } } catch (e) {}
  setTimeout(() => { if (B.on) G.showMsg('🟦 ' + adT('Blok Salonları! Ağ atıcı takıldı · duvarda yana koş · Boşluk: duvardan duvara · T: ağ fırtınası'), 4); }, 900);
}
function leave() {
  if (B.g.parent) G.scene.remove(B.g);
  const set = new Set(B.obs); for (let i = G.obstacles.length - 1; i >= 0; i--) if (set.has(G.obstacles[i])) G.obstacles.splice(i, 1);
  B.on = false; menuLabel(); ui();
  try { if (B.prevEq && G.INV.eq === 'web') G.equip(B.prevEq); } catch (e) {} B.prevEq = null;
}
function open() { const busy = G.admBusy && G.admBusy(); if (busy) { G.showMsg(busy, 1.8); return; } G.teleportTo('blok', CX, CZ + 8, Math.PI, '🟦 ' + adT('Blok Salonları')); }
function goHome() { if (!B.on) return; G.teleportTo('hub', 0, 7.5, 0, adT('🏡 Köye döndün')); }

window.__blk = { tick, area, open, goHome, floor, pre, cam, roomAt, B };
})(window.__sftG);

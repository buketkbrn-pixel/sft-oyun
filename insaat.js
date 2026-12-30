/* 🏗️ S.F.T · insaat.js — admin panelinin en başındaki İnşaat bölümü.
   Şehir binaları, battle royale yapıları, bütün haritaların yapıları, mobilya, oturma seti (1, 2 ve 2'nin katları, en fazla 84 sandalye),
   tek sandalye / tek masa, doğa, yol, şekil… ve bütün canavarlar. Yapıların modelleri models/yapilar.bin dosyasında. */
(() => {
'use strict';
const boot = () => { const G = window.__sftG; if (!G || !G.THREE || !G.renderer || !G.admToggle || !G.fx || !G.cosTargets || !window.__mk || !window.__mk.items || !document.body) return setTimeout(boot, 400); try { init(G); } catch (e) { console.error('insaat.js', e); } };
boot();
function init(G) {
  const T = G.THREE, MKI = window.__mk.items, MB = window.__mk.b, PI = Math.PI, TAU = PI * 2, $ = id => document.getElementById(id);
  const tt = (a, b) => (G.LANG === 'en' ? b : a), msg = (t, d = 2) => { try { G.showMsg(t, d); } catch (e) {} }, snd = (n, o) => { try { G.play(n, o); } catch (e) {} };
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), r2 = v => Math.round(v * 100) / 100;
  const P = () => G.player.position, now = () => G.elapsed, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { B, Cy, Sp, Co, S: mkS } = MB, MAT = (c, o) => G.M(c, o);
  const outdoor = () => !['home', 'house', 'mall', 'closet'].includes(G.curKey);
  const gnd = (x, z, y) => { try { const g = G.groundAt(x, z, y); return isFinite(g) ? g : 0; } catch (e) { return 0; } };

  /* =================== 📦 hazır yapılar (models/yapilar.bin) =================== */
  const PK = { items: [], map: {}, st: 0, dv: null, base: 0, tex: [], geo: {}, prom: null };
  const EMIS = [];   // ışıklı parçalar: gündüz sönük, gece parlak
  function packLoad() {
    return PK.prom ||= (async () => {
      const r = await fetch('models/yapilar.bin'); if (!r.ok) throw new Error('yapilar.bin ' + r.status);
      let b = await r.arrayBuffer(); const u = new Uint8Array(b, 0, 2);
      if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const dv = new DataView(b), n = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n)));
      PK.dv = b; PK.base = 8 + n; PK.texs = H.tex; for (const it of H.items) { it.id = 'y:' + it.id; PK.items.push(it); PK.map[it.id] = it; }
      PK.st = 2; return PK;
    })().catch(e => { console.warn('🏗️ yapılar yüklenemedi', e); PK.st = 3; PK.prom = null; return null; });
  }
  function packTex(i) {
    if (PK.tex[i]) return PK.tex[i]; const [o, l] = PK.texs[i], t = PK.tex[i] = new T.Texture(), im = new Image();
    t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    im.onload = () => { t.image = im; t.needsUpdate = true; URL.revokeObjectURL(im.src); }; im.src = URL.createObjectURL(new Blob([new Uint8Array(PK.dv, PK.base + o, l)], { type: 'image/webp' })); return t;
  }
  const PM = {};
  function packMat(f, ti) {
    const k = f + '|' + ti; if (PM[k]) return PM[k]; let m;
    if (f === 1) { m = new T.MeshBasicMaterial({ vertexColors: true, map: ti >= 0 ? packTex(ti) : null, side: T.DoubleSide }); EMIS.push(m); }
    else if (f === 2) m = new T.MeshStandardMaterial({ vertexColors: true, map: ti >= 0 ? packTex(ti) : null, transparent: true, opacity: .5, roughness: .12, metalness: .3, side: T.DoubleSide, depthWrite: false });
    else if (f === 3) { const F = window.__mk.facade('apt'); m = new T.MeshStandardMaterial({ vertexColors: true, map: F.map, emissiveMap: F.em, emissive: 0xffb04a, emissiveIntensity: 0, roughness: .8, side: T.DoubleSide }); window.__mk.wins.push(m); }
    else m = new T.MeshStandardMaterial({ vertexColors: true, map: ti >= 0 ? packTex(ti) : null, roughness: .85, side: T.DoubleSide, alphaTest: ti >= 0 ? .4 : 0 });
    return PM[k] = m;
  }
  function packParts(it) {   // bir yapının ağları (bir kez kurulur, her kopya aynı geometriyi kullanır)
    if (PK.geo[it.id]) return PK.geo[it.id]; const o = PK.base + it.o, n = it.nt, pv = new Int16Array(PK.dv.slice(o, o + n * 18)), cv = new Uint8Array(PK.dv, o + n * 18, n * 3), uvN = it.g.reduce((a, g) => a + (g[1] >= 0 ? g[2] : 0), 0), uv = uvN ? new Uint16Array(PK.dv.slice(PK.base + it.u, PK.base + it.u + uvN * 12)) : null;
    const out = [], c = new T.Color(); let t0 = 0, u0 = 0;
    for (const [f, ti, cnt, um, vm, du, dv] of it.g) {
      const p = new Float32Array(cnt * 9), nr = new Float32Array(cnt * 9), g = new T.BufferGeometry();
      for (let i = 0; i < cnt * 9; i++) p[i] = pv[t0 * 9 + i] * it.q;
      for (let i = 0; i < cnt; i++) { const k = i * 9, ax = p[k + 3] - p[k], ay = p[k + 4] - p[k + 1], az = p[k + 5] - p[k + 2], bx = p[k + 6] - p[k], by = p[k + 7] - p[k + 1], bz = p[k + 8] - p[k + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; for (let j = 0; j < 9; j += 3) { nr[k + j] = x / l; nr[k + j + 1] = y / l; nr[k + j + 2] = z / l; } }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 3));
      { const q = new Float32Array(cnt * 9); for (let i = 0; i < cnt; i++) { const k = (t0 + i) * 3; c.setRGB(cv[k] / 255, cv[k + 1] / 255, cv[k + 2] / 255, T.SRGBColorSpace); for (let j = 0; j < 9; j += 3) { q[i * 9 + j] = c.r; q[i * 9 + j + 1] = c.g; q[i * 9 + j + 2] = c.b; } } g.setAttribute('color', new T.BufferAttribute(q, 3)); }
      if (ti >= 0) { const q = new Float32Array(cnt * 6); for (let i = 0; i < cnt * 3; i++) { q[i * 2] = um + uv[u0 + i * 2] / 65535 * du; q[i * 2 + 1] = vm + uv[u0 + i * 2 + 1] / 65535 * dv; } u0 += cnt * 6; g.setAttribute('uv', new T.BufferAttribute(q, 2)); }
      if (f === 3) { const q = new Float32Array(cnt * 6); for (let i = 0; i < cnt * 3; i++) { const nx = nr[i * 3], ny = nr[i * 3 + 1], up = Math.abs(ny) > .5; q[i * 2] = up ? .01 : (Math.abs(nx) > .5 ? p[i * 3 + 2] : p[i * 3]) / 10; q[i * 2 + 1] = up ? .01 : p[i * 3 + 1] / 12; } g.setAttribute('uv', new T.BufferAttribute(q, 2)); }
      g.computeBoundingSphere(); out.push({ g, m: packMat(f, ti), glass: f === 2, em: f === 1 }); t0 += cnt;
    }
    return PK.geo[it.id] = out;
  }
  function packBuild(it) { const g = new T.Group(); for (const q of packParts(it)) { const m = new T.Mesh(q.g, q.m); m.castShadow = !q.glass && !q.em; m.receiveShadow = !q.em; g.add(m); } return g; }

  /* =================== 🪑 mobilya ve oturma seti =================== */
  const WOOD = 0x9a6a3c, WD = 0x6f4726, WHITE = 0xf3f1ec, STEEL = 0xb9c2ca, DARK = 0x2a2e35;
  const FN = {};   // id → { ic, n, f(g), hit | hits, sit, noStand }
  const F_ = (id, ic, n, f, o = {}) => { FN['m:' + id] = { ic, n, f: () => mkS('ins_' + id, f), ...o }; };
  function chairAt(g, x, z, back, c = WOOD) {   // back: sırtlığın yönü (+1 → +z, −1 → −z)
    B(g, .44, .05, .44, c, x, .46, z); for (const a of [-.18, .18]) for (const b of [-.18, .18]) B(g, .045, .46, .045, WD, x + a, .23, z + b);
    for (const a of [-.18, .18]) B(g, .045, .5, .045, WD, x + a, .72, z + back * .2); for (const y of [.68, .88]) B(g, .36, .11, .03, c, x, y, z + back * .2);
  }
  function tableAt(g, L, W) {
    B(g, L, .06, W, 0xa97744, 0, .75); B(g, L - .16, .08, W - .16, WD, 0, .68); const n = Math.max(2, Math.ceil(L / 2.6) + 1), lx = L / 2 - .12, lz = W / 2 - .12;
    for (let i = 0; i < n; i++) for (const z of [-lz, lz]) B(g, .08, .72, .08, WD, -lx + i / (n - 1) * lx * 2, .36, z);
  }
  // 🪑 sayı: 1, 2 ve 2'nin katları · sandalyeler iki uzun kenara dizilir, masa ona göre uzar
  const SEATS = [1]; for (let i = 2; i <= 84; i += 2) SEATS.push(i);
  function setDim(n) { const side = Math.max(1, n / 2), W = n <= 2 ? .8 : n <= 8 ? .95 : 1.15; return { side: Math.ceil(side), W, L: n <= 2 ? .85 : Math.ceil(side) * .68 + .12 }; }
  function setMake(n) {
    const d = setDim(n), zc = d.W / 2 + .2, L = [];
    for (let s = 0; s < (n === 1 ? 1 : 2); s++) for (let i = 0; i < d.side; i++) L.push([(i - (d.side - 1) / 2) * .68, s ? -zc : zc, s ? -1 : 1]);
    return { ic: '🪑', n: tt(n + ' sandalyelik masa', 'Table for ' + n), f: () => mkS('ins_set' + n, g => { tableAt(g, d.L, d.W); for (const [x, z, b] of L) chairAt(g, x, z, b); }),
      hits: [{ b: [d.L / 2, d.W / 2, .78] }, ...L.map(([x, z]) => ({ b: [.22, .22, .5], o: [x, z] }))], sit: L.map(([x, z, b]) => [x, z, b > 0 ? PI : 0, .6]), noStand: false, hx: d.L / 2 + .1, hz: zc + .3, h: 1 };
  }
  F_('sandalye', '🪑', tt('Tek sandalye', 'Single chair'), g => chairAt(g, 0, 0, -1), { hit: { b: [.24, .24, .5] }, sit: [[0, 0, 0, .6]] });
  F_('masa', '🟫', tt('Tek masa', 'Single table'), g => tableAt(g, 1.5, .9), { hit: { b: [.75, .45, .78] } });
  F_('buzdolabi', '🧊', tt('Buzdolabı', 'Fridge'), g => { B(g, .8, 1.85, .7, WHITE, 0, .95); B(g, .78, .02, .02, 0x8a8f96, 0, 1.25, .355); for (const y of [.75, 1.5]) B(g, .03, .42, .04, STEEL, -.32, y, .37); B(g, .22, .3, .02, DARK, .15, 1.5, .355); }, { hit: { b: [.4, .36, 1.88] } });
  F_('ocak', '🍳', tt('Ocak ve fırın', 'Stove'), g => { B(g, .65, .88, .62, WHITE, 0, .44); B(g, .66, .03, .63, DARK, 0, .9); for (const x of [-.16, .16]) for (const z of [-.14, .14]) Cy(g, .09, .09, .02, 0x555a60, x, .925, z, 14); B(g, .5, .4, .02, DARK, 0, .42, .315); B(g, .5, .03, .04, STEEL, 0, .68, .33); for (let i = 0; i < 4; i++) Cy(g, .025, .025, .03, STEEL, -.22 + i * .145, .8, .32, 8).rotation.x = PI / 2; B(g, .8, .1, .5, STEEL, 0, 1.75, -.05); B(g, .3, .6, .28, STEEL, 0, 2.05, -.12); }, { hit: { b: [.33, .32, .92] } });
  F_('tezgah', '🚰', tt('Mutfak tezgâhı ve evye', 'Kitchen counter'), g => { B(g, 2.2, .86, .62, 0xe8e2d6, 0, .43); B(g, 2.26, .05, .68, 0x5d6168, 0, .89); for (let i = 0; i < 4; i++) { B(g, .5, .7, .02, WHITE, -.81 + i * .54, .44, .32); B(g, .03, .16, .03, STEEL, -.62 + i * .54, .6, .34); } B(g, .55, .02, .4, STEEL, .45, .92); B(g, .45, .01, .3, 0x7f8890, .45, .935); Cy(g, .02, .02, .3, STEEL, .45, 1.06, -.22, 8); B(g, .03, .03, .2, STEEL, .45, 1.2, -.13); B(g, 2.2, .6, .34, WHITE, 0, 1.95, -.15); }, { hit: { b: [1.12, .34, .92] } });
  F_('dolap', '🚪', tt('Gardırop', 'Wardrobe'), g => { B(g, 1.6, 2.1, .6, 0xc9a06a, 0, 1.05); B(g, 1.66, .06, .64, WD, 0, 2.12); for (const x of [-.4, .4]) B(g, .76, 1.95, .02, 0xdcb884, x, 1.05, .31); for (const x of [-.06, .06]) B(g, .02, .3, .03, DARK, x, 1.05, .335); }, { hit: { b: [.8, .32, 2.15] } });
  F_('pcmasa', '🖥️', tt('Bilgisayar masası', 'Computer desk'), g => { B(g, 1.4, .05, .7, 0x3b3f46, 0, .75); for (const x of [-.65, .65]) B(g, .05, .73, .6, DARK, x, .37); B(g, .7, .42, .03, 0x111318, 0, 1.12, -.2); const e = B(g, .66, .37, .01, MAT(0x2f7dff, { emissive: 0x2f7dff, emissiveIntensity: .9 }), 0, 1.12, -.18); e.castShadow = false; B(g, .06, .16, .06, DARK, 0, .85, -.2); B(g, .25, .02, .16, DARK, 0, .785, -.2); B(g, .46, .02, .15, 0xd7dbe0, 0, .785, .12); B(g, .07, .03, .11, 0xd7dbe0, .34, .79, .12); B(g, .22, .48, .5, 0x15181d, .5, .24, -.05); chairAt(g, 0, .75, 1, 0x30343c); }, { hits: [{ b: [.7, .35, .78] }, { b: [.24, .24, .5], o: [0, .75] }], sit: [[0, .75, PI, .6]] });
  F_('kuvet', '🛁', tt('Küvet', 'Bathtub'), g => { B(g, 1.7, .08, .8, WHITE, 0, .1); for (const z of [-.37, .37]) B(g, 1.7, .5, .07, WHITE, 0, .33, z); for (const x of [-.82, .82]) B(g, .07, .5, .8, WHITE, x, .33); B(g, 1.56, .02, .66, MAT(0x8fd3f0, { roughness: .1 }), 0, .42); Cy(g, .02, .02, .3, STEEL, -.8, .7, 0, 8); B(g, .18, .03, .03, STEEL, -.72, .85); for (let i = 0; i < 9; i++) Sp(g, rnd(.06, .11), 0xffffff, rnd(-.1, .65), .45, rnd(-.25, .25), 8); }, { hit: { b: [.85, .4, .58] } });
  F_('klozet', '🚽', tt('Klozet', 'Toilet'), g => { Cy(g, .2, .15, .38, WHITE, 0, .19, .06, 16); const s = Cy(g, .23, .22, .05, WHITE, 0, .41, .06, 18); s.scale.z = 1.2; B(g, .44, .4, .18, WHITE, 0, .62, -.24); B(g, .46, .04, .2, 0xe2e2e2, 0, .84, -.24); Cy(g, .03, .03, .02, STEEL, 0, .87, -.24, 10); }, { hit: { b: [.22, .32, .44] }, sit: [[0, .05, 0, .6]] });
  F_('lavabo', '🪞', tt('Lavabo ve ayna', 'Sink and mirror'), g => { B(g, .8, .7, .45, 0xc9a06a, 0, .4); B(g, .86, .1, .5, WHITE, 0, .8); Cy(g, .19, .15, .03, 0xdfe6ea, 0, .86, .03, 18); Cy(g, .015, .015, .18, STEEL, 0, .94, -.17, 8); B(g, .02, .02, .13, STEEL, 0, 1.03, -.11); B(g, .7, .9, .03, WD, 0, 1.6, -.22); B(g, .62, .82, .01, MAT(0xcfe6f2, { roughness: .05, metalness: .85 }), 0, 1.6, -.2); }, { hit: { b: [.43, .25, .86] } });
  F_('camasir', '🧺', tt('Çamaşır makinesi', 'Washing machine'), g => { B(g, .62, .85, .6, WHITE, 0, .43); Cy(g, .21, .21, .03, STEEL, 0, .42, .31, 22).rotation.x = PI / 2; Cy(g, .16, .16, .04, MAT(0x24405a, { roughness: .1 }), 0, .42, .315, 22).rotation.x = PI / 2; B(g, .56, .1, .02, 0xd4d8dc, 0, .77, .305); Cy(g, .035, .035, .03, DARK, .2, .77, .32, 12).rotation.x = PI / 2; }, { hit: { b: [.31, .31, .86] } });
  F_('koltuk', '💺', tt('Tekli koltuk', 'Armchair'), g => { B(g, .85, .32, .8, 0x3e6f8e, 0, .24); B(g, .6, .14, .62, 0x5b94b8, 0, .46, .05); B(g, .85, .62, .2, 0x3e6f8e, 0, .68, -.32); for (const x of [-.36, .36]) B(g, .15, .5, .76, 0x3e6f8e, x, .42); for (const x of [-.34, .34]) for (const z of [-.3, .3]) B(g, .06, .1, .06, WD, x, .05, z); }, { hit: { b: [.42, .4, .55] }, sit: [[0, .1, 0, .7]] });
  F_('kose', '🛋️', tt('Köşe koltuk', 'Corner sofa'), g => { const c = 0x8a8f98, d = 0x6d727b; B(g, 2.8, .34, .9, d, 0, .25); B(g, .9, .34, 1.3, d, .95, .25, 1.05); B(g, 2.7, .15, .74, c, 0, .48, .08); B(g, .76, .15, 1.3, c, .93, .48, 1); B(g, 2.8, .55, .2, d, 0, .68, -.36); B(g, .2, .55, 2.1, d, 1.32, .68, .6); B(g, .2, .5, .9, d, -1.32, .45); for (const x of [-.8, .1]) B(g, .4, .36, .12, 0xd99a3c, x, .72, -.18).rotation.x = -.3; }, { hits: [{ b: [1.4, .45, .56] }, { b: [.45, .65, .56], o: [.95, 1.05] }], sit: [[-.3, .1, 0, 1.9], [.95, 1.05, -PI / 2, 1]] });
  F_('sehpa', '☕', tt('Orta sehpa', 'Coffee table'), g => { B(g, 1.1, .05, .6, 0xa97744, 0, .42); B(g, 1, .03, .5, 0x8d5f33, 0, .16); for (const x of [-.48, .48]) for (const z of [-.23, .23]) B(g, .05, .4, .05, WD, x, .2, z); Cy(g, .05, .04, .09, WHITE, .2, .49, .05, 12); B(g, .24, .03, .17, 0xb5452f, -.22, .46, 0, .3); }, { hit: { b: [.55, .3, .45] } });
  F_('ranza', '🛏️', tt('Ranza', 'Bunk bed'), g => { for (const x of [-.5, .5]) for (const z of [-1, 1]) B(g, .08, 1.9, .08, WD, x, .95, z); for (const y of [.4, 1.4]) { B(g, 1.02, .1, 2.02, WOOD, 0, y); B(g, .94, .16, 1.94, WHITE, 0, y + .12); B(g, .96, .06, 1.2, y > 1 ? 0xe07a5f : 0x3d85c6, 0, y + .22, .32); B(g, .62, .1, .32, 0xffffff, 0, y + .25, -.72); } B(g, .04, .22, 1.3, WOOD, .5, 1.72, -.3); for (let i = 0; i < 5; i++) B(g, .3, .04, .04, WD, .3, .35 + i * .27, 1.06); }, { hits: [{ b: [.52, 1.02, .6] }, { b: [.52, 1.02, 1.6], y0: 1.35 }] });
  F_('komodin', '🛋️', tt('Komodin ve lamba', 'Nightstand'), g => { B(g, .5, .5, .42, WOOD, 0, .27); for (const y of [.17, .38]) { B(g, .44, .18, .02, 0xb98450, 0, y, .215); Sp(g, .02, DARK, 0, y, .235, 8); } Cy(g, .07, .09, .03, STEEL, 0, .54, 0, 12); Cy(g, .015, .015, .22, STEEL, 0, .65, 0, 6); Cy(g, .09, .15, .18, MAT(0xffe9b8, { emissive: 0xffcf7a, emissiveIntensity: .7 }), 0, .82, 0, 14); }, { hit: { b: [.25, .22, .53] } });
  F_('somine', '🔥', tt('Şömine', 'Fireplace'), g => { const st = MAT(0x9a5a44); B(g, 1.7, .12, .8, 0x5d6168, 0, .06, .05); for (const x of [-.62, .62]) B(g, .4, 1.05, .6, st, x, .6); B(g, 1.64, .3, .6, st, 0, 1.2); B(g, 1.8, .09, .72, WD, 0, 1.4); B(g, 1, 1.3, .5, st, 0, 2.05, -.05); B(g, .9, .95, .06, 0x1c1614, 0, .58, -.26); for (let i = 0; i < 3; i++) Cy(g, .05, .05, .6, WD, 0, .2 + i * .06, .02 + (i - 1) * .07, 7).rotation.z = PI / 2 + (i - 1) * .15; const fl = MAT(0xffa53a, { emissive: 0xff7a1a, emissiveIntensity: 2.2 }); for (let i = 0; i < 5; i++) Co(g, .09, .3 + (i % 2) * .16, fl, -.24 + i * .12, .42 + (i % 2) * .06, .02, 7); }, { hit: { b: [.85, .36, 1.45] } });
  F_('ayna', '🪞', tt('Boy aynası', 'Standing mirror'), g => { B(g, .7, 1.75, .05, WD, 0, 1, 0).rotation.x = -.08; B(g, .6, 1.62, .02, MAT(0xcfe6f2, { roughness: .04, metalness: .9 }), 0, 1, .03).rotation.x = -.08; for (const x of [-.3, .3]) B(g, .05, 1.2, .05, WD, x, .58, -.25).rotation.x = .25; }, { hit: { b: [.36, .2, 1.85] } });
  F_('kampsand', '⛺', tt('Kamp sandalyesi', 'Camp chair'), g => { const c = 0xc0392b; for (const s of [-1, 1]) { const a = B(g, .03, .75, .03, STEEL, s * .26, .3, 0); a.rotation.x = .75; const b = B(g, .03, .75, .03, STEEL, s * .26, .3, 0); b.rotation.x = -.75; B(g, .03, .6, .03, STEEL, s * .28, .76, -.26).rotation.x = -.2; B(g, .06, .03, .42, DARK, s * .31, .64, -.02); } B(g, .52, .03, .44, c, 0, .42).rotation.x = .08; B(g, .52, .5, .03, c, 0, .76, -.27).rotation.x = -.2; }, { hit: { b: [.3, .28, .46] }, sit: [[0, 0, 0, .6]] });
  F_('sira', '🏫', tt('Okul sırası', 'School desk'), g => { B(g, 1.2, .04, .45, 0xc9a06a, 0, .74, .15); B(g, 1.16, .02, .36, 0x9aa0a8, 0, .6, .15); for (const x of [-.55, .55]) { B(g, .05, .72, .05, 0x3f6fa0, x, .36, .32); B(g, .05, .72, .05, 0x3f6fa0, x, .36, -.02); } B(g, 1.2, .05, .34, 0xc9a06a, 0, .45, -.5); B(g, 1.2, .22, .04, 0xc9a06a, 0, .8, -.68); for (const x of [-.55, .55]) { B(g, .05, .45, .05, 0x3f6fa0, x, .22, -.5); B(g, .05, .5, .05, 0x3f6fa0, x, .68, -.68); } }, { hits: [{ b: [.6, .23, .76], o: [0, .15] }, { b: [.6, .2, .48], o: [0, -.52] }], sit: [[0, -.5, 0, 1.2]] });
  F_('tahta', '🟩', tt('Yazı tahtası', 'Blackboard'), g => { B(g, 2.4, 1.2, .05, 0x1f5c46, 0, 1.5); for (const y of [.88, 2.12]) B(g, 2.5, .06, .08, WD, 0, y); for (const x of [-1.22, 1.22]) B(g, .06, 1.3, .08, WD, x, 1.5); for (const x of [-1, 1]) { B(g, .06, .9, .06, WD, x, .45); B(g, .06, .05, .6, WD, x, .03); } B(g, .1, .03, .03, 0xffffff, .5, .93, .06); }, { hit: { b: [1.25, .1, 2.15] } });
  F_('okuldolap', '🗄️', tt('Metal dolap', 'Locker'), g => { for (let i = 0; i < 3; i++) { const x = -.42 + i * .42; B(g, .41, 1.85, .45, 0x3f7fb5, x, .95); B(g, .37, 1.75, .02, 0x5595c9, x, .95, .23); for (let k = 0; k < 4; k++) B(g, .2, .015, .01, DARK, x, 1.55 + k * .05, .245); B(g, .03, .12, .03, STEEL, x + .13, .95, .25); } }, { hit: { b: [.64, .24, 1.88] } });
  F_('kitaplik', '📚', tt('Büyük kitaplık', 'Bookcase'), g => { B(g, 1.6, 2.1, .04, WD, 0, 1.05, -.16); for (const x of [-.8, .8]) B(g, .05, 2.1, .36, WOOD, x, 1.05); for (let i = 0; i < 6; i++) B(g, 1.6, .04, .36, WOOD, 0, .04 + i * .41); const C = [0xb5452f, 0x2f6fb5, 0x3f8f4a, 0xd9a441, 0x6a4c93, 0x2a9d8f, 0xe8e2d6]; for (let r = 0; r < 5; r++) { let x = -.74, k = r * 5; while (x < .68) { const w = .04 + ((k * 37) % 5) * .012, h = .24 + ((k * 53) % 7) * .014; if ((k * 29) % 11) B(g, w, h, .2, C[(k * 31) % 7], x + w / 2, .06 + r * .41 + h / 2, -.02); x += w + .006; k++; } } }, { hit: { b: [.82, .2, 2.12] } });
  F_('avize', '💡', tt('Tavan lambası direği', 'Hanging lamp'), g => { Cy(g, .22, .26, .05, DARK, 0, .03, 0, 16); Cy(g, .03, .03, 2.3, DARK, 0, 1.15, 0, 8); B(g, .9, .03, .03, DARK, .42, 2.3); Cy(g, .008, .008, .35, DARK, .82, 2.12, 0, 5); Cy(g, .06, .24, .2, 0xd9a441, .82, 1.88, 0, 18); Sp(g, .09, MAT(0xfff1c4, { emissive: 0xffd88a, emissiveIntensity: 1.6 }), .82, 1.8, 0, 12); }, { hit: { c: [.2, 2.3] } });
  F_('bar', '🍹', tt('Bar tezgâhı ve tabureler', 'Bar counter'), g => { B(g, 2.6, 1.05, .5, WD, 0, .53); B(g, 2.8, .06, .7, 0xa97744, 0, 1.08); for (let i = 0; i < 6; i++) B(g, .02, .9, .02, 0x3f2814, -1.1 + i * .44, .55, .26); for (const x of [-.9, 0, .9]) { Cy(g, .18, .18, .06, 0xb5452f, x, .74, .75, 16); Cy(g, .03, .03, .7, STEEL, x, .37, .75, 8); Cy(g, .18, .2, .03, STEEL, x, .02, .75, 16); } }, { hits: [{ b: [1.35, .3, 1.11] }, ...[-.9, 0, .9].map(x => ({ c: [.18, .77], o: [x, .75] }))] });

  /* =================== 📚 katalog =================== */
  const BR = {   // 4 m ızgaraya oturan battle royale parçaları (rampadan yürünür)
    'b:duvar': { ic: '🧱', n: tt('Duvar', 'Wall'), snap: 4, f: g => plank(4, 4, .2, 0, 2, 0), hit: { b: [2, .12, 4] } },
    'b:kapi': { ic: '🚪', n: tt('Kapılı duvar', 'Wall with door'), snap: 4, f: () => { const g = new T.Group(); for (const [w, h, x, y] of [[1.4, 4, -1.3, 2], [1.4, 4, 1.3, 2], [1.2, 1.6, 0, 3.2]]) g.add(plankM(w, h, .2, x, y, 0)); return g; }, hits: [{ b: [.7, .12, 4], o: [-1.3, 0] }, { b: [.7, .12, 4], o: [1.3, 0] }, { b: [.6, .12, 4], y0: 2.4 }] },
    'b:pencere': { ic: '🪟', n: tt('Pencereli duvar', 'Wall with window'), snap: 4, f: () => { const g = new T.Group(); for (const [w, h, x, y] of [[1.2, 4, -1.4, 2], [1.2, 4, 1.4, 2], [1.6, 1.3, 0, .65], [1.6, 1.2, 0, 3.4]]) g.add(plankM(w, h, .2, x, y, 0)); return g; }, hits: [{ b: [.6, .12, 4], o: [-1.4, 0] }, { b: [.6, .12, 4], o: [1.4, 0] }, { b: [.8, .12, 1.3] }, { b: [.8, .12, 4], y0: 2.8 }] },
    'b:zemin': { ic: '⬜', n: tt('Zemin / kat', 'Floor'), snap: 4, f: () => plank(4, .2, 4, 0, .1, 0), hit: { b: [2, 2, .2] } },
    'b:rampa': { ic: '📐', n: tt('Rampa', 'Ramp'), snap: 4, f: () => { const g = plank(4, .2, 5.66, 0, 2, 0); g.children[0].rotation.x = -PI / 4; return g; }, ramp: [0, 0, 4, 4, 4, 0, 0] },
    'b:cati': { ic: '🔺', n: tt('Çatı', 'Roof'), snap: 4, f: () => { const g = new T.Group(), m = new T.Mesh(new T.ConeGeometry(2.83, 2, 4).rotateY(PI / 4), brMat()); m.position.y = 1; m.castShadow = m.receiveShadow = true; g.add(m); return g; }, hits: [{ b: [2, 2, .7] }, { b: [1.3, 1.3, 1.35] }, { b: [.6, .6, 2] }] },
  };
  const brMat = () => G.BR_BMAT || MAT(0xb07a3e);
  function plankM(w, h, d, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), brMat()); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
  function plank(...a) { const g = new T.Group(); g.add(plankM(...a)); return g; }
  const TABS = [['otur', '🪑', tt('Oturma seti', 'Seating')], ['sehir', '🏙️', tt('Şehir binaları', 'City')], ['br', '🎯', 'Battle royale'], ['harita', '🗺️', tt('Harita yapıları', 'Map buildings')], ['mob', '🛋️', tt('Mobilya', 'Furniture')], ['diger', '🌳', tt('Diğer yapılar', 'Other')], ['mon', '👹', tt('Canavarlar', 'Monsters')]];
  const MKNO = new Set(['portal', 'coin', 'heart', 'tramp', 'boost', 'check', 'finish', 'spawn', 'pit', 'vehicle', 'froad', 'froadn', 'fdirt', 'fwalk', 'text3d']);   // yalnızca harita yapıcıda iş görenler
  const MKOK = id => { const it = MKI[id]; return it && !MKNO.has(id) && it.cat !== 'npc' && it.cat !== 'bulmaca' && !['npc', 'mon', 'pet'].includes(it.act); };
  const MKSEH = ['apt', 'tower', 'office', 'shop', 'cafe', 'house', 'kiosk', 'busstop'];
  function listOf(tab) {
    const y = k => PK.items.filter(i => i.k === k).map(i => i.id), mk = f => Object.keys(MKI).filter(id => MKOK(id) && f(MKI[id], id)).map(id => 'k:' + id);
    if (tab === 'sehir') return [...y('sehir'), ...MKSEH.map(i => 'k:' + i)]; if (tab === 'br') return [...Object.keys(BR), ...y('br'), 'k:crate', 'k:house']; if (tab === 'harita') return [...y('harita'), ...mk((i, id) => i.cat === 'yapi' && !MKSEH.includes(id))];
    if (tab === 'mob') return [...Object.keys(FN), ...mk(i => i.cat === 'esya')]; if (tab === 'diger') return mk(i => i.cat !== 'yapi' && i.cat !== 'esya'); if (tab === 'mon') return Object.keys(MON); return [];
  }
  // id → ortak tanım { ic, n, build(), boxes, cyl, sit, ramp, hx, hz, h }
  function defOf(id, p) {
    if (id === 'set') return setMake(SEATS.includes(p) ? p : 2); if (BR[id]) return BR[id]; if (FN[id]) return FN[id]; if (id.startsWith('y:')) return PK.map[id] || null; if (id.startsWith('k:')) return MKI[id.slice(2)] || null; return null;
  }
  function buildOf(id, p) { const d = defOf(id, p); if (!d) return null; if (id.startsWith('y:')) return packBuild(d); if (id.startsWith('k:')) return d.f({ t: d.id, v: p | 0 }); return d.f(); }
  const SIZE = {};
  function sizeOf(id, p, g) {   // yarı en, yarı boy, yükseklik
    const k = id + '|' + (id === 'set' ? p : ''); if (SIZE[k]) return SIZE[k]; const d = defOf(id, p); if (d.hx) return SIZE[k] = [d.hx, d.hz, d.h];
    const b = new T.Box3().setFromObject(g), i = g.matrixWorld.clone().invert(); b.applyMatrix4(i); return SIZE[k] = [Math.max(.3, -b.min.x, b.max.x), Math.max(.3, -b.min.z, b.max.z), Math.max(.3, b.max.y)].map(v => isFinite(v) ? Math.min(v, 200) : 1);
  }

  /* =================== 🧱 kurulan eşyalar =================== */
  const ST = { mine: {}, key: null, recs: [], ramps: [], undo: [], seq: 1, ver: 1, nearT: 0 };   // mine[bölge] = [{ i, t, x, y, z, r, s, p }]
  const LIM = 600, ANIM = { spin: 1, spinz: 1, spinc: 1, flame: 1, bob: 1, bobs: 1, wave: 1 };
  try { ST.mine = JSON.parse(localStorage.getItem('sftInsaat') || '{}') || {}; } catch (e) { ST.mine = {}; }
  for (const k in ST.mine) for (const o of ST.mine[k]) ST.seq = Math.max(ST.seq, (o.i | 0) + 1);
  let saveT = 0; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('sftInsaat', JSON.stringify(ST.mine)); } catch (e) {} }, 300); };
  function physOf(rec) {   // engeller: kutular (90° dönüşte düz, diğer açılarda çokgen), silindirler; oturma yerleri; rampalar
    const o = rec.o, d = rec.d, s = o.s || 1, ry = o.r || 0, cs = Math.cos(ry), sn = Math.sin(ry), Y = o.y, tw = (x, z) => [o.x + (x * cs + z * sn) * s, o.z + (-x * sn + z * cs) * s], ob = [];
    const q4 = Math.round(ry / (PI / 2)), sq = Math.abs(ry - q4 * PI / 2) < .01, odd = Math.abs(q4) % 2;
    const box = (cx, cz, hx, hz, y0, y1, st) => { const [x, z] = tw(cx, cz), b = { x, z, box: true, h: Y + y1 * s, top: Y + y1 * s, tb: Y + y0 * s, stand: st, pass: false, ins: true };
      if (sq) { b.hx = (odd ? hz : hx) * s; b.hz = (odd ? hx : hz) * s; } else { const V = []; let mx = 0, mz = 0; for (const [a, c] of [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]) { const q = tw(cx + a, cz + c); V.push(q[0], q[1]); mx = Math.max(mx, Math.abs(q[0] - x)); mz = Math.max(mz, Math.abs(q[1] - z)); } b.poly = V; b.hx = mx; b.hz = mz; }
      b.r = Math.hypot(b.hx, b.hz); if (y0 > .01) b.y0 = Y + y0 * s; ob.push(b); };
    if (d.ob) for (let i = 0; i < d.ob.length; i += 6) box(d.ob[i], d.ob[i + 1], d.ob[i + 2], d.ob[i + 3], d.ob[i + 4], d.ob[i + 5], true);
    else for (const h of d.hits || (d.hit ? [d.hit] : [])) { const [ox, oz] = h.o || [0, 0]; if (h.b) box(ox, oz, h.b[0], h.b[1], h.y0 || 0, h.b[2], true); else { const [r, top] = h.c || h.s, [x, z] = tw(ox, oz); ob.push({ x, z, r: r * s, h: h.s ? Y + top * s : Infinity, top: Y + top * s, tb: Y, stand: !!h.s, pass: false, ins: true }); } }
    rec.ob = ob; rec.seats = (d.sit || []).map(([x, z, rr, len]) => { const q = tw(x, z); return { x: q[0], z: q[1], y: Y, rot: ry + (rr || 0), len: (len || .6) * s, two: false, holder: rec.g, ins: true }; });
    rec.ramp = d.ramp ? (() => { const [ox, oz, w, l, h, rr, steps] = d.ramp, q = tw(ox, oz); return { x: q[0], z: q[1], ry: ry + (rr || 0), w: w * s, l: l * s, h: h * s, y0: Y, steps: steps || 0 }; })() : null;
  }
  function physOn(rec, on) {   // yalnızca yakındaki yapıların engelleri oyuna girer (binlerce kutu her karede taranmasın)
    if (rec.on === on) return; rec.on = on;
    if (on) { G.obstacles.push(...rec.ob); G.BENCHES.push(...rec.seats); if (rec.ramp) ST.ramps.push(rec.ramp); return; }
    const S = new Set(rec.ob), Q = new Set(rec.seats); let j = 0; for (const o of G.obstacles) if (!S.has(o)) G.obstacles[j++] = o; G.obstacles.length = j; j = 0; for (const b of G.BENCHES) if (!Q.has(b)) G.BENCHES[j++] = b; G.BENCHES.length = j; const i = ST.ramps.indexOf(rec.ramp); if (i >= 0) ST.ramps.splice(i, 1);
  }
  function recAdd(o, own) {
    const d = defOf(o.t, o.p); if (!d) return null; let g; try { g = buildOf(o.t, o.p); } catch (e) { console.warn('inşaat', o.t, e); return null; } if (!g) return null;
    const h = new T.Group(); h.add(g); h.position.set(o.x, o.y, o.z); h.rotation.y = o.r || 0; h.scale.setScalar(o.s || 1); G.scene.add(h); h.updateMatrixWorld(true);
    const rec = { o, d, g: h, own, on: false, an: [] }; const sz = sizeOf(o.t, o.p, g); rec.R = Math.hypot(sz[0], sz[1]) * (o.s || 1); rec.H = sz[2] * (o.s || 1);
    h.traverse(n => { if (n.name && ANIM[n.name]) rec.an.push([n, n.name, n.position.y, n.scale.y, Math.random() * 6]); });
    physOf(rec); ST.recs.push(rec); ST.nearT = 0; return rec;
  }
  function recDel(rec) { physOn(rec, false); G.scene.remove(rec.g); const i = ST.recs.indexOf(rec); if (i >= 0) ST.recs.splice(i, 1); if (rec === ST.aim) ST.aim = null; }
  const areaL = () => (ST.mine[G.curKey] ||= []);
  function placeObj(o) { const L = areaL(); if (L.length >= LIM) { msg('🏗️ ' + tt(`Bir bölgeye en fazla ${LIM} parça konur`, `Up to ${LIM} pieces per area`), 2.4); return null; } o.i = ST.seq++; const r = recAdd(o, 'me'); if (!r) return null; L.push(o); ST.undo.push(o.i); ST.ver++; save(); netSend({ k: 'a', a: G.curKey, o, v: ST.ver }); return r; }
  function removeOwn(ids) { const S = new Set(ids), L = areaL(); ST.mine[G.curKey] = L.filter(o => !S.has(o.i)); for (const r of ST.recs.slice()) if (r.own === 'me' && S.has(r.o.i)) recDel(r); ST.undo = ST.undo.filter(i => !S.has(i)); ST.ver++; save(); netSend({ k: 'd', a: G.curKey, L: ids, v: ST.ver }); }
  function areaEnter() {   // bölge değişti: eskiler kalkar, bu bölgede kurulanlar gelir
    for (const r of ST.recs.slice()) recDel(r); ST.key = G.curKey; ST.undo = []; monClear(false); const L = ST.mine[ST.key] || [], need = L.some(o => o.t.startsWith('y:')) || [...FR.values()].some(f => (f.L[ST.key] || []).some(o => o.t.startsWith('y:')));
    const go = () => { if (ST.key !== G.curKey) return; for (const o of L) if (!ST.recs.some(r => r.own === 'me' && r.o.i === o.i)) recAdd(o, 'me'); for (const [id, f] of FR) for (const o of f.L[ST.key] || []) if (!ST.recs.some(r => r.own === id && r.o.i === o.i)) recAdd(o, id); };
    if (need) packLoad().then(go); else go();
  }
  function ground(x, z, y, g) { for (const r of ST.ramps) { const dx = x - r.x, dz = z - r.z, c = Math.cos(r.ry), s = Math.sin(r.ry), lx = c * dx - s * dz, lz = s * dx + c * dz; if (Math.abs(lx) > r.w / 2 || Math.abs(lz) > r.l / 2) continue; const k = (lz + r.l / 2) / r.l, h = r.y0 + (r.steps ? Math.ceil(k * r.steps) / r.steps : k) * r.h + .1; if (h <= y + .75 && h > g) g = h; } return g; }

  /* =================== 📍 yerleştirme =================== */
  const PL = { on: false, t: null, p: 0, rot: 0, sc: 1, up: 0, g: null, pos: V3(), ry: 0 };
  function ghost() {
    if (PL.g) G.scene.remove(PL.g); const g = new T.Group(), m = buildOf(PL.t, PL.p); if (!m) return false; g.add(m); g.updateMatrixWorld(true); PL.sz = sizeOf(PL.t, PL.p, m); const [hx, hz, h] = PL.sz;
    const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(hx * 2 + .1, h + .1, hz * 2 + .1)), new T.LineBasicMaterial({ color: 0x7cffb0, toneMapped: false })); e.position.y = h / 2; g.add(e);
    const a = new T.Mesh(new T.ConeGeometry(.25 + Math.min(1, hx * .06), .6 + Math.min(2, hx * .12), 4).rotateX(PI / 2), new T.MeshBasicMaterial({ color: 0xffe066, toneMapped: false })); a.position.set(0, .3, hz + .8 + hz * .08); g.add(a); PL.g = g; G.scene.add(g); return true;
  }
  async function placeStart(t, p = 0) {
    if (!outdoor()) return msg('🏡 ' + tt('Dışarıda kullan', 'Use it outdoors')); if (t.startsWith('y:') && PK.st !== 2) await packLoad();
    PL.t = t; PL.p = p; PL.rot = 0; PL.sc = 1; PL.up = 0; if (!ghost()) return msg('⚠️ ' + tt('Bu yapı yüklenemedi', 'Could not load it')); PL.on = true; barUI(true); try { G.admToggle(false); } catch (e) {} placeTick(); msg('📍 ' + tt('Bak, yerini seç, ✅ Koy de. İstediğin kadar koyabilirsin.', 'Look at the spot and press ✅ Place. You can place many.'), 3);
  }
  function aimPoint(max) { const cam = G.camera, d = V3(), o = cam.position; cam.getWorldDirection(d); for (let t = 2; t < max; t += t < 30 ? .5 : 1) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, g = gnd(x, z, y + .3); if (y <= g) return V3(x, g, z); } return null; }
  function placeTick() {
    if (!PL.on || !PL.g) return; const p = P(), d = defOf(PL.t, PL.p), [hx, hz] = PL.sz, R = Math.max(hx, hz) * PL.sc, q = aimPoint(60 + R * 2) || V3(p.x + Math.sin(G.facing) * (R + 6), p.y, p.z + Math.cos(G.facing) * (R + 6));
    let dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); const mn = (d.snap ? 2.2 : R + 1.2); if (l < mn) { const f = V3(); G.camera.getWorldDirection(f); const fl = Math.hypot(f.x, f.z) || 1; dx = f.x / fl; dz = f.z / fl; q.x = p.x + dx * mn; q.z = p.z + dz * mn; }
    const face = Math.atan2(p.x - q.x, p.z - q.z); let ry = Math.round(face / (PI / 2)) * PI / 2 + PL.rot * PI / 4;
    if (d.snap === 4) { ry = Math.round(ry / (PI / 2)) * PI / 2; const a = Math.round(ry / (PI / 2)); if (d === BR['b:zemin'] || d === BR['b:rampa'] || d === BR['b:cati']) { q.x = Math.floor(q.x / 4) * 4 + 2; q.z = Math.floor(q.z / 4) * 4 + 2; } else if (Math.abs(a) % 2) { q.x = Math.round(q.x / 4) * 4; q.z = Math.floor(q.z / 4) * 4 + 2; } else { q.x = Math.floor(q.x / 4) * 4 + 2; q.z = Math.round(q.z / 4) * 4; } if (d === BR['b:rampa']) ry += PI; }
    PL.ry = ry; PL.pos.set(q.x, gnd(q.x, q.z, Math.max(p.y, q.y) + 1.2) + PL.up, q.z); PL.g.position.copy(PL.pos); PL.g.rotation.y = ry; PL.g.scale.setScalar(PL.sc);
  }
  function put1() { if (!PL.on) return; const o = { t: PL.t, x: r2(PL.pos.x), y: r2(PL.pos.y), z: r2(PL.pos.z), r: Math.round(PL.ry * 1e4) / 1e4, s: PL.sc, p: PL.p }; if (placeObj(o)) { snd('hit', { gain: .5 }); for (let i = 0; i < 14; i++) G.spawnDust(o.x + rnd(-1, 1) * PL.sz[0], o.y + .2, o.z + rnd(-1, 1) * PL.sz[1], .6, 1.4, 0, 0, 0xb9a88a); barUI(true); } }
  function placeEnd(back) { PL.on = false; if (PL.g) G.scene.remove(PL.g); PL.g = null; barUI(false); if (back) { try { G.admToggle(true); } catch (e) {} UI.col = false; mount(); render(); } }
  function aimedRec() { const q = aimPoint(90); if (!q) return null; let b = null, bd = 1e9; for (const r of ST.recs) { if (r.own !== 'me') continue; const d = Math.hypot(r.o.x - q.x, r.o.z - q.z); if (d < r.R + 1.5 && d - r.R * .5 < bd) { bd = d - r.R * .5; b = r; } } return b; }

  /* =================== 👹 canavarlar =================== */
  const M_ = { list: [], rem: new Map(), seq: 1, sendT: 0, cnt: 1, suru: {} },   // suru[g] = { ad, emir }: 🎛️ yönetim merkezinden çağrılan sürüler
    swing = k => k <= 0 ? 0 : k < .5 ? -2.4 * (k / .5) : -2.4 + 3.2 * ((k - .5) / .5);
  const stickMon = (rig, s = 1) => { rig.stick.visible = true; const g = new T.Group(); g.add(rig.stick); g.scale.setScalar(s); return { g, pose(m, dt, sp) { G.animateStick(rig, dt, { speed: Math.min(4, sp / s), running: false }); if (m.atk > 0) { const a = swing(1 - m.atk / .8); rig.armR.sh.rotation.x = a; rig.armL.sh.rotation.x = a * .8; } if (m.dead) rig.stick.rotation.x = -Math.min(1.5, m.dead * 2.4); } }; };
  const horned = (col, hd, s) => { const rig = G.createStickman(col, hd); rig.noRtx = true; for (const e of rig.head.children) { e.material = new T.MeshBasicMaterial({ color: 0xff1744, toneMapped: false }); e.scale.setScalar(1.7); } const hm = MAT(0x212121); for (const k of [-1, 1]) { const h = new T.Mesh(new T.ConeGeometry(.045, .2, 8), hm); h.position.set(k * .09, .13, 0); h.rotation.z = -k * .45; rig.head.add(h); } rig.stick.traverse(o => { if (o.isMesh) o.castShadow = true; }); return stickMon(rig, s); };
  const partMon = s => { const g = G.PLACEHOLDERS.monster(), p = g.userData.parts; let ph = 0; g.scale.setScalar(s); return { g, pose(m, dt, sp) { ph += dt * (sp / s * 2.2 + .5); const q = Math.sin(ph), a = Math.min(1, sp / s / 4), w = m.atk > 0 ? swing(1 - m.atk / .8) : 0; p.legL.rotation.x = -q * .6 * a; p.legR.rotation.x = q * .6 * a; p.armL.rotation.x = q * .5 * a - .5 + w; p.armR.rotation.x = -q * .5 * a - .5 + w; p.armL.rotation.z = .15; p.armR.rotation.z = -.15; p.torso.rotation.x = .2 + (w ? .2 : 0); p.body.position.y = Math.abs(Math.cos(ph)) * .08 * a; if (m.dead) p.body.rotation.x = -Math.min(1.5, m.dead * 2.4); } }; };
  const macMon = (mk, pose) => { const M = window.__mac.mk, b = mk(M); return { g: b.g, b, pose: (m, dt, sp) => pose(M, b, m, dt, sp) }; };
  const spaceMon = kind => { const g = window.__spc.mobMesh(kind); if (g.userData.hb) g.userData.hb.visible = false; let ph = Math.random() * 6; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, pose(m, dt) { ph += dt; const w = 1 + Math.sin(ph * 6) * .06; g.scale.set(w, 1 / w, w); if (g.userData.spin) g.userData.spin.rotation.y += dt * 2; if (g.userData.ring) { g.userData.ring.rotation.z += dt * 1.5; g.userData.tent.forEach((q, k) => { q.rotation.x = Math.sin(ph * 2.5 + k) * .45; }); } if (m.dead) g.scale.multiplyScalar(Math.max(.01, 1 - m.dead)); } }; };
  const legWalk = (a, q, k, amp = .5) => { for (const [i, L] of a.entries()) { const s = Math.sin(q) * (i ? -1 : 1); L[0].rotation.x = s * amp * k; L[1].rotation.x = Math.max(0, i ? Math.sin(q) : -Math.sin(q)) * .7 * k; } };
  const MON = {
    'c:canavar': { ic: '👾', n: tt('Arena canavarı', 'Arena monster'), hp: 60, sp: 3.4, d: 10, H: 2.3, R: .7, f: () => partMon(1) },
    'c:devcanavar': { ic: '😈', n: tt('Dev arena canavarı', 'Giant arena monster'), hp: 260, sp: 3.2, d: 18, H: 5, R: 1.5, f: () => partMon(2.2) },
    'c:zombi': { ic: '🧟', n: tt('Zombi', 'Zombie'), hp: 50, sp: 2.6, d: 8, H: 2.2, R: .5, f: () => stickMon(G.makeThemeRig('zombie')) },
    'c:iskelet': { ic: '💀', n: tt('İskelet', 'Skeleton'), hp: 50, sp: 3.2, d: 9, H: 2.2, R: .5, f: () => stickMon(G.makeThemeRig('skeleton')) },
    'c:kemikkral': { ic: '👑', n: tt('Kemik Kral', 'Bone King'), hp: 480, sp: 2.9, d: 22, H: 5.6, R: 1.3, f: () => { const r = G.makeThemeRig('skeleton'), c = MAT(0xffc83d, { metalness: .85, roughness: .25 }), k = new T.Mesh(new T.CylinderGeometry(.13, .15, .1, 12, 1, true), c.clone()); k.material.side = T.DoubleSide; k.position.y = .2; r.head.add(k); for (let i = 0; i < 5; i++) { const q = new T.Mesh(new T.ConeGeometry(.03, .1, 5), c); q.position.set(Math.cos(i * 1.257) * .13, .29, Math.sin(i * 1.257) * .13); r.head.add(q); } return stickMon(r, 2.6); } },
    'c:mikrop': { ic: '🦠', n: tt('Uzay mikrobu', 'Space germ'), hp: 40, sp: 3.4, d: 7, H: 2, R: 1, fly: 1.3, f: () => spaceMon('germ') },
    'c:kozmik': { ic: '👁️', n: tt('Kozmik yaratık', 'Cosmic creature'), hp: 130, sp: 2.4, d: 14, H: 3, R: 2, fly: 4, f: () => spaceMon('beast') },
    'c:spor': { ic: '🕷️', n: tt('Spor yavrusu', 'Spore minion'), hp: 30, sp: 4.4, d: 6, H: 1.4, R: .5, f: () => { let ph = 0; return macMon(M => M.minion(1), (M, b, m, dt, sp) => { ph += dt * (2 + sp); M.minPose(b, ph, Math.min(1, sp / 3), dt); if (m.dead) b.g.scale.setScalar(Math.max(.01, 1 - m.dead)); }); } },
    'c:canavarm': { ic: '🐲', n: tt('Dikenli canavar', 'Spiked beast'), hp: 420, sp: 4.6, d: 20, H: 6.5, R: 2, f: () => macMon(M => M.beast({ s: 1 }), beastP) },
    'c:canavarm2': { ic: '🐉', n: tt('Dev dikenli canavar', 'Giant spiked beast'), hp: 1400, sp: 5.4, d: 34, H: 16, R: 4.6, f: () => macMon(M => M.beast({ s: 2.5, body: 0x3d2b52, spike: 0xff5a5a, eye: 0xff7a4a }), beastP) },
    'c:agac': { ic: '🌳', n: tt('Yürüyen ağaç', 'Walking tree'), hp: 900, sp: 2.6, d: 28, H: 20, R: 3.4, f: () => macMon(M => M.tree(), (M, b, m, dt, sp) => { const p = b.P; p.wake = Math.min(1, p.wake + dt * .6); b.inf = 1; p.wk = Math.min(1, sp / 2); p.ph += dt * sp * .6; p.swL = m.atk > 0 ? 1 - m.atk / .8 : 0; p.die = m.dead ? Math.min(1, m.dead) : 0; if (m.hurt > 0) b.flash = 1; M.treePose(b, dt, now()); }) },
    'c:ejderha': { ic: '🐉', n: tt('Ejderha', 'Dragon'), hp: 700, sp: 6, d: 24, H: 4, R: 2.4, fly: 2.2, f: () => { const q = G.buildDragon(), g = new T.Group(); g.add(q.g); let ph = 0; return { g, pose(m, dt, sp) { ph += dt * 5; for (const W of [q.wingL, q.wingR]) { W.root.rotation.z = W.s * Math.sin(ph) * .55; W.outer.rotation.z = -W.s * Math.sin(ph - .7) * .4; } if (q.head) q.head.rotation.x = m.atk > 0 ? swing(1 - m.atk / .8) * .3 : 0; if (q.jaw) q.jaw.rotation.x = m.atk > 0 ? .5 : .05; if (m.dead) q.g.rotation.z = Math.min(1.5, m.dead * 2); } }; } },
    'c:tasdev': { ic: '🗿', n: tt('Taş Dev', 'Stone Giant'), hp: 1500, sp: 3.6, d: 30, H: 17, R: 4, f: () => { const q = G.bossFig(); let ph = 0; return { g: q.g, pose(m, dt, sp) { ph += dt * sp * .72; const k = Math.min(1, sp / 3), s = Math.sin(ph), w = m.atk > 0 ? swing(1 - m.atk / .8) : 0; for (const L of q.P.legs) { L.leg.rotation.x = s * L.s * .5 * k; L.kn.rotation.x = Math.max(0, s * L.s) * .7 * k; } for (const A of q.P.arms) { A.arm.rotation.x = -s * A.s * .35 * k + w; A.el.rotation.x = -.3; } q.P.hips.position.y = 7.2 + Math.abs(Math.cos(ph)) * .25 * k; q.st.emissive.setRGB(m.hurt > 0 ? .6 : 0, m.hurt > 0 ? .15 : 0, 0); if (m.dead) q.g.rotation.x = -Math.min(1.45, m.dead * m.dead * .7); } }; } },
    'c:golem': { ic: '🪨', n: tt('Yosunlu kaya devi', 'Mossy rock giant'), hp: 1200, sp: 3.4, d: 28, H: 14, R: 3.4, f: () => { const q = window.__devler.newGiant((Math.random() * 5) | 0), g = new T.Group(); q.root.position.set(0, 0, 0); q.root.rotation.set(0, 0, 0); q.root.scale.setScalar(1.4); q.root.visible = true; g.add(q.root); let ph = 0; return { g, pose(m, dt, sp) { ph += dt * sp * .8; const k = Math.min(1, sp / 3), s = Math.sin(ph), w = m.atk > 0 ? swing(1 - m.atk / .8) : 0; legWalk([[q.legs[0], q.knees[0]], [q.legs[1], q.knees[1]]], ph, k); q.arms.forEach((a, i) => { a.rotation.x = (i ? 1 : -1) * s * .4 * k + w; q.elb[i].rotation.x = -.35; }); q.hips.position.y = 4.3 + Math.abs(Math.cos(ph)) * .12 * k; if (m.dead) q.root.rotation.x = -Math.min(1.45, m.dead * m.dead * .7); } }; } },
    'c:uzayli': { ic: '👽', n: tt('Dev uzaylı', 'Giant alien'), hp: 1100, sp: 4.5, d: 26, H: 20, R: 3.6, f: () => alienP(false, 1.9) },
    'c:uzaylilider': { ic: '🛸', n: tt('Uzaylı lideri', 'Alien leader'), hp: 2600, sp: 6, d: 40, H: 34, R: 6, f: () => alienP(true, 3.2) },
    'c:kizildev': { ic: '👹', n: tt('Kızıl Dev', 'Crimson Giant'), hp: 2200, sp: 5, d: 30, H: 23, R: 4, f: () => horned(0x8e1b1b, 0xffab91, 12) },
    'c:tasdev2': { ic: '🗿', n: tt('Gri Dev', 'Grey Giant'), hp: 2200, sp: 5, d: 30, H: 23, R: 4, f: () => horned(0x616161, 0xbdbdbd, 12) },
    'c:mordev': { ic: '🟣', n: tt('Mor Dev', 'Purple Giant'), hp: 2200, sp: 5, d: 30, H: 23, R: 4, f: () => horned(0x4a148c, 0xe1bee7, 12) },
    'c:yesildev': { ic: '🟢', n: tt('Yeşil Dev', 'Green Giant'), hp: 2200, sp: 5, d: 30, H: 23, R: 4, f: () => horned(0x1b5e20, 0xc5e1a5, 12) },
    'c:buzdev': { ic: '🔵', n: tt('Buz Devi', 'Ice Giant'), hp: 2200, sp: 5, d: 30, H: 23, R: 4, f: () => horned(0x0d47a1, 0xb3e5fc, 12) },
    'c:devasa': { ic: '🌋', n: tt('Devasa canavar (260 m)', 'Colossus (260 m)'), hp: 12000, sp: 7, d: 60, H: 260, R: 78, far: 190, f: () => macMon(M => M.colossus(), (M, b, m, dt) => { b.rise = m.dead ? Math.max(0, b.rise - dt * .35) : Math.min(1, b.rise + dt * .3); b.P.swing = m.atk > 0 ? Math.sin((1 - m.atk / .8) * PI) : 0; b.P.roar = Math.max(0, Math.sin(now() * .4) - .8) * 4; M.colPose(b, dt, now()); }) },
  };
  function beastP(M, b, m, dt, sp) { const p = b.P; p.wk = Math.min(1, sp / 4); p.ph += dt * sp * 1.1 / b.s; p.swR = m.atk > 0 ? 1 - m.atk / .8 : 0; p.die = m.dead ? Math.min(1, m.dead * 1.2) : 0; p.roar = Math.max(0, p.roar - dt); if (m.hurt > 0) b.flash = 1; M.beastPose(b, dt, now()); }
  function alienP(leader, sc) { const q = window.__sehir.makeAlien(leader); q.root.scale.setScalar(sc); const g = new T.Group(); g.add(q.root); let ph = 0; return { g, pose(m, dt, sp) { ph += dt * sp / (sc * 1.1); const k = Math.min(1, sp / 3), s = Math.sin(ph), w = m.atk > 0 ? swing(1 - m.atk / .8) : 0; q.legs[0].hip.rotation.x = s * .45 * k; q.legs[1].hip.rotation.x = -s * .45 * k; q.legs[0].kn.rotation.x = Math.max(0, -s) * .7 * k; q.legs[1].kn.rotation.x = Math.max(0, s) * .7 * k; q.arms[0].sh.rotation.x = -s * .35 * k + w; q.arms[1].sh.rotation.x = s * .35 * k; q.body.position.y = Math.abs(Math.cos(ph)) * .15 * k; if (m.dead) q.root.rotation.x = -Math.min(1.5, m.dead * m.dead * .7); } }; }
  function barTex(m) { const c = document.createElement('canvas'); c.width = 256; c.height = 44; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; m.bc = c; m.bt = t; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); const w = clamp(m.D.H * .55, 1.3, 26); s.scale.set(w, w * .172, 1); return s; }
  function barDraw(m) { const x = m.bc.getContext('2d'), k = clamp(m.hp / m.max, 0, 1); x.clearRect(0, 0, 256, 44); x.font = 'bold 20px system-ui'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#000c'; x.strokeText(m.D.n, 128, 18); x.fillStyle = '#fff'; x.fillText(m.D.n, 128, 18); x.fillStyle = '#0009'; x.fillRect(28, 26, 200, 13); x.fillStyle = k > .5 ? '#59d86b' : k > .25 ? '#ffc53d' : '#ff5252'; x.fillRect(30, 28, 196 * k, 9); m.bt.needsUpdate = true; }
  const MAXM = 80;
  function monMake(id, x, y, z, own, i, hp, o) {   // o: { s: boy, c: can, v: hız, h: hasar (hepsi kat), b: boss, g: sürü, mx: toplam can }
    let D = MON[id]; if (!D) return null; if (o) { const s = clamp(+o.s || 1, .15, 8); D = Object.assign({}, D, { k: s, H: D.H * s, R: D.R * s, fly: D.fly ? D.fly * Math.sqrt(s) : 0, far: D.far && D.far * s, hp: o.mx || Math.max(1, Math.round(D.hp * (o.c || 1))), sp: D.sp * (o.v || 1), d: Math.round(D.d * (o.h ?? 1)), n: (o.b ? '👑 ' : '') + D.n }); } let q; try { q = D.f(); } catch (e) { console.warn('canavar', id, e); return null; }
    const h = new T.Group(); if (q.g.parent) q.g.parent.remove(q.g); q.g.position.set(0, 0, 0); if (D.k && D.k !== 1) { const w = new T.Group(); w.scale.setScalar(D.k); w.add(q.g); h.add(w); } else h.add(q.g); h.position.set(x, y, z); G.scene.add(h);
    const m = { id, D, q, h, pos: h.position, hp: hp || D.hp, max: D.hp, i: i || M_.seq++, own, st: 'chase', cd: 1 + Math.random(), atk: 0, hurt: 0, dead: 0, sp: 0, g: o && o.g, boss: !!(o && o.b), yaw: Math.atan2(P().x - x, P().z - z), kb: V3(), px: { insHit: null, state: 'chase', hp: 1, barT: 0, aggroT: 0, holder: h, body: q.g, vel: V3() } };
    m.px.insHit = (d, dir) => hitMon(m, d, dir); m.bar = barTex(m); m.bar.position.y = D.H + (D.fly || 0) * 0 + clamp(D.H * .08, .3, 8); h.add(m.bar); barDraw(m); return m;
  }
  function monSpawn(id, n = 1) {
    if (!outdoor()) return msg('🏡 ' + tt('Dışarıda kullan', 'Use it outdoors')); const D = MON[id], p = P(), f = V3(); G.camera.getWorldDirection(f); const fl = Math.hypot(f.x, f.z) || 1, a0 = Math.atan2(f.x / fl, f.z / fl), d = D.far || D.R * 1.6 + 7; let c = 0;
    if (D.far) n = 1;
    for (let k = 0; k < n; k++) { if (M_.list.length >= MAXM) { msg('👹 ' + tt(`Aynı anda en fazla ${MAXM} canavar`, `Up to ${MAXM} monsters at once`), 2); break; } const row = Math.floor(k / 5), a = a0 + ((k % 5) - (Math.min(n, 5) - 1) / 2) * Math.min(.5, (D.R * 2.4 + 1) / d), dd = d + row * (D.R * 2.4 + 1), x = p.x + Math.sin(a) * dd, z = p.z + Math.cos(a) * dd, m = monMake(id, x, gnd(x, z, p.y + 6), z, 'me'); if (!m) break; M_.list.push(m); c++; for (let i = 0; i < 16; i++) G.spawnDust(x + rnd(-1, 1) * Math.min(6, D.R), m.pos.y + .3, z + rnd(-1, 1) * Math.min(6, D.R), 1, 2, 0, 0, 0x7a5a8a); }
    if (c) { snd('monster', { gain: .7 }); try { G.shake = Math.max(G.shake, Math.min(1, D.H * .03)); } catch (e) {} M_.sendT = 0; }
  }
  function monDel(m, L) { G.scene.remove(m.h); m.bar.material.map.dispose(); m.bar.material.dispose(); const i = L ? L.indexOf(m) : -1; if (i >= 0) L.splice(i, 1); m.gone = true; }
  function monClear(send) { for (const m of M_.list.slice()) monDel(m); M_.list.length = 0; for (const R of M_.rem.values()) for (const m of R.values()) monDel(m); M_.rem.clear(); if (send) netSend({ k: 'm', a: G.curKey, L: [] }); }
  function hitMon(m, d, dir, kim) {   // kendi canavarımız: hasar; arkadaşınki: ona bildir
    if (m.dead || m.gone) return; m.hurt = .15; if (m.own !== 'me') { netSend({ k: 'mh', to: m.own, i: m.i, d: Math.round(d), x: dir ? r2(dir.x) : 0, z: dir ? r2(dir.z) : 0 }); return; }
    m.hp -= d; barDraw(m); if (dir && m.D.R < 2) m.kb.set(dir.x, 0, dir.z).multiplyScalar(Math.min(7, 2 + d * .08)); if (m.hp <= 0) { m.dead = .001; m.px.state = 'dead'; m.bar.visible = false; snd('monster', { gain: .6 }); if (kim !== 'mon') try { G.progAdd(Math.round(clamp(m.max / 6, 5, 500)), m.pos.clone().setY(m.pos.y + Math.min(20, m.D.H))); } catch (e) {} }
  }
  const allMon = () => { const L = M_.list.slice(); for (const R of M_.rem.values()) L.push(...R.values()); return L.filter(m => !m.dead && !m.gone && m.h.visible); };
  const base = m => m.pos.y - (m.lift || 0);
  function targets() { return allMon().map(m => ({ id: m, p: m.pos, h: m.D.H, r: m.D.R, boss: m.D.H > 8, hit: (d, dir) => hitMon(m, d, dir) })); }
  function punch(dir) { const p = P(), gs = G.giant ? Math.max(1, G.giantS) : 1, sup = G.ADM.superPunch ? 4 : 1; for (const m of allMon()) { const dx = m.pos.x - p.x, dz = m.pos.z - p.z, d = Math.hypot(dx, dz); if (d - m.D.R > 1.7 * gs || p.y > m.pos.y + m.D.H + 1 || p.y + 2.4 * gs < m.pos.y - .5) continue; if (d > m.D.R + .3 && (dx * dir.x + dz * dir.z) / d < .4) continue; hitMon(m, 25 * gs * sup, dir); for (let i = 0; i < 10; i++) G.spawnDust(p.x + dir.x * 1.2 * gs, p.y + 1.2 * gs, p.z + dir.z * 1.2 * gs, .4, 1.5, dir.x * 2, dir.z * 2, 0xc77dff); G.shake = Math.max(G.shake, .25); } }
  function ray(o, d, max, dmg) {   // mermi: dik silindir
    let best = max, hit = null; for (const m of allMon()) { const ox = o.x - m.pos.x, oz = o.z - m.pos.z, a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - m.D.R * m.D.R, q = b * b - 4 * a * c; if (q < 0 || a < 1e-8) continue; const t = Math.max(0, (-b - Math.sqrt(q)) / (2 * a)), y = o.y + d.y * t; if ((-b + Math.sqrt(q)) < 0 || t >= best || y < m.pos.y - .2 || y > m.pos.y + m.D.H) continue; best = t; hit = m; }
    if (!hit) return null; hitMon(hit, dmg, d); return best;
  }
  const plList = () => { const L = []; try { if (G.MP && G.MP.on) for (const id in G.MP.players) { const q = G.MP.players[id]; if (id !== G.MP.me.id && q.av && q.av.holder && q.av.holder.visible) L.push([id, q.av.holder.position]); } } catch (e) {} return L; };
  function monStep(m, dt, PL_, BT) {
    const D = m.D, q = m.pos; m.atk = Math.max(0, m.atk - dt); m.hurt = Math.max(0, m.hurt - dt); m.cd -= dt; let sp = 0;
    if (m.dead) { m.dead += dt; m.q.pose(m, dt, 0); if (m.dead > 1.6) q.y -= dt * D.H * .5; if (m.dead > 3.6) monDel(m, M_.list); return; }
    if (m.px.__frz > 0 || m.__frz > 0) { m.q.pose(m, 0, 0); return; }
    // hedef: en yakın oyuncu ya da bot
    let tx = P().x, ty = P().y, tz = P().z, kind = G.dead ? null : 'me', bd = G.dead ? 1e9 : Math.hypot(tx - q.x, tz - q.z), who = null; const em = m.g && M_.suru[m.g] ? M_.suru[m.g].emir : 'saldir';
    if (em !== 'saldir') {   // 🎛️ sürüye verilen emir
      PL_ = []; BT = null; kind = em === 'gel' || em === 'koru' || em === 'kac' ? em : null; bd = Math.hypot(tx - q.x, tz - q.z);
      if (em === 'koru' || em === 'kavga') { let b = em === 'koru' ? 45 : 1e9; for (const o of M_.list) { if (o === m || o.dead || (em === 'kavga' && o.g === m.g && M_.suru[m.g].takim)) continue; const e2 = o.g && M_.suru[o.g] ? M_.suru[o.g].emir : 'saldir'; if (em === 'koru' && e2 !== 'saldir' && e2 !== 'kavga') continue; const d = Math.hypot(o.pos.x - q.x, o.pos.z - q.z) - o.D.R; if (d < b) { b = d; who = o; } } if (who) { kind = 'mon'; tx = who.pos.x; ty = base(who); tz = who.pos.z; bd = b; } }
      if (em === 'dans') { m.yaw += dt * 2.6; m.zip = Math.abs(Math.sin(now() * 5 + m.i)) * Math.min(1.2, D.H * .14); }
    } if (em !== 'dans') m.zip = 0;
    for (const [id, p] of PL_) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; tx = p.x; ty = p.y; tz = p.z; kind = 'pl'; who = id; } }
    if (BT) for (const b of BT) { if (b.down || b.dead || !b.v) continue; const d = Math.hypot(b.pos.x - q.x, b.pos.z - q.z); if (d < bd * .9) { bd = d; tx = b.pos.x; ty = b.pos.y; tz = b.pos.z; kind = 'bot'; who = b; } }
    const reach = D.R + 1 + D.H * .06; if (kind) { const w = Math.atan2(tx - q.x, tz - q.z) + (kind === 'kac' ? PI : 0); m.yaw += G.wrapAng(w - m.yaw) * Math.min(1, dt * (D.R > 2 ? 2.2 : 6)); }
    const dur = kind === 'gel' || kind === 'koru' ? reach + 2.5 + (m.i % 5) * D.R : reach;
    if (kind && (kind === 'kac' ? bd < 60 : bd > dur) && !(m.atk > 0)) { sp = D.sp * (kind === 'gel' && bd > 14 ? 2 : 1); const sl = 1; q.x += Math.sin(m.yaw) * sp * dt * sl; q.z += Math.cos(m.yaw) * sp * dt * sl; }
    q.x += m.kb.x * dt; q.z += m.kb.z * dt; m.kb.multiplyScalar(Math.exp(-5 * dt));
    for (const o of M_.list) if (o !== m && !o.dead) { const dx = q.x - o.pos.x, dz = q.z - o.pos.z, d = Math.hypot(dx, dz), w = m.D.R + o.D.R; if (d < w && d > .01 && m.D.R <= o.D.R) { q.x += dx / d * (w - d) * .5; q.z += dz / d * (w - d) * .5; } }
    if (D.R < 1.4 && !D.fly) G.collideObstacles(q, D.R); else if (!D.far) { const A = G.curArea; if (A && !A.box && A.r) { const ax = q.x - A.cx, az = q.z - A.cz, l = Math.hypot(ax, az); if (l > A.r) { q.x = A.cx + ax * A.r / l; q.z = A.cz + az * A.r / l; } } }
    const g = D.R > 2 ? (() => { try { return G.terrH(q.x, q.z) || gnd(q.x, q.z, q.y + 3); } catch (e) { return gnd(q.x, q.z, q.y + 3); } })() : gnd(q.x, q.z, base(m) + 1); m.lift = D.fly ? D.fly + Math.sin(now() * 1.7 + m.i) * .3 : 0;
    const wy = g + m.lift + (m.zip || 0); q.y += clamp(wy - q.y, -12 * dt, 14 * dt); if (Math.abs(wy - q.y) > 30) q.y = wy;
    if (kind && kind !== 'gel' && kind !== 'koru' && kind !== 'kac' && bd <= reach + .6 && m.cd <= 0 && Math.abs(ty - base(m)) < D.H + 2) { m.cd = 1.5 + Math.random() * .8; m.atk = .8; m.hitT = .42; }
    if (m.hitT > 0 && (m.hitT -= dt) <= 0) {
      const dx = tx - q.x, dz = tz - q.z, l = Math.hypot(dx, dz) || 1; if (l < reach + 1.6) { if (kind === 'me') G.damagePlayer(D.d, V3(dx / l, 0, dz / l)); else if (kind === 'pl') netSend({ k: 'ma', to: who, d: D.d, x: r2(dx / l), z: r2(dz / l) }); else if (kind === 'mon') { if (!who.dead) hitMon(who, D.d * 1.8, { x: dx / l, y: 0, z: dz / l }, 'mon'); } else if (kind === 'bot') try { window.__bots.hurtBot(who, D.d); } catch (e) {} }
      if (D.H > 8) { snd('slam', { gain: .6 }); G.shake = Math.max(G.shake, clamp(.9 - bd / 60, 0, .7)); for (let i = 0; i < 24; i++) G.spawnDust(q.x + Math.sin(m.yaw) * D.R + rnd(-2, 2), g + .3, q.z + Math.cos(m.yaw) * D.R + rnd(-2, 2), 2, 2.4, 0, 0, 0x8a7a6a); }
    }
    m.sp = sp; m.h.rotation.y = m.yaw; m.q.pose(m, dt, sp);
  }
  function monTick(dt) {
    if (M_.list.length) { const PL_ = plList(); let BT = null; try { BT = window.__bots.BOTS; if (BT && BT.length > 300) BT = BT.slice(0, 300); } catch (e) {} const p = G.camera.position; for (const m of M_.list.slice()) { try { monStep(m, dt, PL_, BT); } catch (e) { console.warn('canavar', m.id, e); monDel(m, M_.list); } m.bar.visible = !m.dead && Math.hypot(p.x - m.pos.x, p.z - m.pos.z) < 60 + m.D.H * 4; } }
    for (const [id, R] of M_.rem) { if (!(G.MP && G.MP.on && G.MP.players[id])) { for (const m of R.values()) monDel(m); M_.rem.delete(id); continue; }
      for (const m of [...R.values()]) { m.atk = Math.max(0, m.atk - dt); m.hurt = Math.max(0, m.hurt - dt); if (m.dead) { m.dead += dt; if (m.dead > 3) { monDel(m); R.delete(m.i); continue; } } else if (m.tp) { const ox = m.pos.x, oz = m.pos.z, k = Math.min(1, dt * 5); m.pos.lerp(m.tp, k); m.yaw += G.wrapAng(m.ty - m.yaw) * k; m.h.rotation.y = m.yaw; m.sp = m.sp * .8 + Math.hypot(m.pos.x - ox, m.pos.z - oz) / Math.max(dt, .001) * .2; } try { m.q.pose(m, dt, m.dead ? 0 : m.sp); } catch (e) {} if (now() - m.seen > 8) { monDel(m); R.delete(m.i); } } }
  }

  /* =================== 👥 çok oyunculu =================== */
  const FR = new Map();   // arkadaş id → { L: { bölge: [...] }, v: { bölge: sürüm } }
  const net = () => { try { return !!(G.MP && G.MP.on); } catch (e) { return false; } }, netSend = m => { if (!net()) return; m.t = 'ins'; try { G.mpSend(m); } catch (e) {} };
  const cleanO = o => o && typeof o.t === 'string' && [o.x, o.y, o.z].every(v => typeof v === 'number' && isFinite(v)) ? { i: o.i | 0, t: o.t.slice(0, 40), x: o.x, y: o.y, z: o.z, r: +o.r || 0, s: clamp(+o.s || 1, .2, 8), p: +o.p || 0 } : null;
  function onNet(m, f) {
    let me = null; try { me = G.MP.me.id; } catch (e) {} if (!me || f === me || (m.to && m.to !== me)) return; if (m.k === 'cr') { try { window.__bots.crowdNet(m, f); } catch (e) {} return; }
    let F = FR.get(f); if (!F) FR.set(f, F = { L: {}, v: {} }); const a = m.a, here = a === G.curKey, add = o => { const go = () => { if (G.curKey === a && !ST.recs.some(r => r.own === f && r.o.i === o.i)) recAdd(o, f); }; if (o.t.startsWith('y:') && PK.st !== 2) packLoad().then(go); else go(); };
    if (m.k === 'a') { const o = cleanO(m.o); if (!o) return; const L = (F.L[a] ||= []); if (L.length >= LIM || L.some(q => q.i === o.i)) return; L.push(o); F.v[a] = m.v; if (here) add(o); }
    else if (m.k === 'd') { const S = new Set(m.L || []); F.L[a] = (F.L[a] || []).filter(o => !S.has(o.i)); F.v[a] = m.v; for (const r of ST.recs.slice()) if (r.own === f && S.has(r.o.i)) recDel(r); }
    else if (m.k === 'h') { if (here && F.v[a] !== m.v && now() - (F.q || -9) > 3) { F.q = now(); netSend({ k: 'q', to: f, a }); } }
    else if (m.k === 'q') netSend({ k: 'L', to: f, a, v: ST.ver, L: ST.mine[a] || [] });
    else if (m.k === 'L') { const L = (m.L || []).slice(0, LIM).map(cleanO).filter(Boolean), S = new Set(L.map(o => o.i)); F.L[a] = L; F.v[a] = m.v; if (here) { for (const r of ST.recs.slice()) if (r.own === f && !S.has(r.o.i)) recDel(r); for (const o of L) add(o); } }
    else if (m.k === 'm') {   // arkadaşın canavarları
      let R = M_.rem.get(f); if (!here) { if (R) { for (const q of R.values()) monDel(q); M_.rem.delete(f); } return; } if (!R) M_.rem.set(f, R = new Map()); const seen = new Set(), L = m.L || [];
      for (const [i, id, x, y, z, w, hp, at, bo, mx, bs] of L.slice(0, MAXM)) { seen.add(i); let q = R.get(i); if (!q) { q = monMake(id, x, y, z, f, i, hp, bo ? { s: bo, mx: +mx || 0, b: bs } : null); if (!q) continue; R.set(i, q); q.tp = V3(x, y, z); } q.tp.set(x, y, z); q.ty = w; q.seen = now(); if (at && !(q.atk > 0)) q.atk = .8; if (hp !== q.hp) { q.hp = hp; barDraw(q); if (hp <= 0 && !q.dead) { q.dead = .001; q.bar.visible = false; } } }
      if (!m.pt) for (const [i, q] of R) if (!seen.has(i) && !q.dead) { monDel(q); R.delete(i); }
    }
    else if (m.k === 'mh') { const q = M_.list.find(o => o.i === m.i); if (q) hitMon(q, clamp(+m.d || 0, 0, 2000), { x: +m.x || 0, y: 0, z: +m.z || 0 }); }
    else if (m.k === 'ma') { if (!G.dead) G.damagePlayer(clamp(+m.d || 0, 0, 80), V3(+m.x || 0, 0, +m.z || 0)); }
  }
  let hashT = 0;
  function netTick(dt) {
    if (!net()) { if (FR.size) { for (const r of ST.recs.slice()) if (r.own !== 'me') recDel(r); FR.clear(); } return; }
    hashT -= dt; if (hashT <= 0) { hashT = 4; if ((ST.mine[G.curKey] || []).length) netSend({ k: 'h', a: G.curKey, v: ST.ver }); for (const id of [...FR.keys()]) if (!G.MP.players[id]) { for (const r of ST.recs.slice()) if (r.own === id) recDel(r); FR.delete(id); } }
    M_.sendT -= dt; if (M_.sendT <= 0) { M_.sendT = .22; if (M_.list.length || M_.had) { M_.had = M_.list.length > 0; netSend({ k: 'm', a: G.curKey, L: M_.list.map(m => [m.i, m.id, r2(m.pos.x), r2(m.pos.y), r2(m.pos.z), r2(m.yaw), Math.max(0, Math.round(m.hp)), m.atk > .5 ? 1 : 0, m.D.k || 1, m.max, m.boss ? 1 : 0]) }); } }
  }

  /* =================== 🖥️ arayüz =================== */
  const UI = { tab: 'otur', col: true, seat: 4 };
  document.head.insertAdjacentHTML('beforeend', `<style>
#admInsW .bx{overflow:hidden;min-height:0}#admIns{padding:4px 1px 6px}
#admIns .insTb{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}#admIns .insTb::-webkit-scrollbar{display:none}
#admIns button{border-radius:12px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.05);color:#e8eeff;font:600 11px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#admIns button:active{transform:scale(.96)}#admIns .insTb button{flex:0 0 auto;min-height:40px;padding:6px 12px;border-radius:20px;font-size:12px;white-space:nowrap}
#admIns button.on{background:linear-gradient(135deg,#3a7bff,#7a4dff)!important;border-color:#9fb8ff;color:#fff!important}
#admIns .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;max-height:min(52vh,420px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:1px}
#admIns .gr button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;padding:5px 3px;min-height:92px;line-height:1.2;content-visibility:auto;contain-intrinsic-size:88px 98px}
#admIns .gr i{font-style:normal;font-size:30px;width:60px;height:60px;display:flex;align-items:center;justify-content:center;border-radius:9px;background-color:rgba(255,255,255,.05);background-repeat:no-repeat}
#admIns .nt{font:500 11px system-ui;opacity:.7;margin:8px 2px 0;line-height:1.4}
#admIns .sr{display:flex;align-items:center;gap:10px;margin:4px 2px 10px}#admIns .sr input{flex:1;min-width:0;height:40px}#admIns .sr b{min-width:104px;text-align:right;font-size:13px}
#admIns .b2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}#admIns .b2 button{min-height:46px;font-size:12.5px;padding:6px}#admIns .go{background:linear-gradient(135deg,#2a9d62,#1b7a4a)!important;border-color:#6fe0a5!important;color:#fff}
#admIns .red{background:rgba(220,50,50,.28);border-color:rgba(255,120,120,.5)}
#insBar{position:fixed;left:50%;bottom:calc(132px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100050;display:none;flex-direction:column;align-items:center;gap:7px;width:max-content;max-width:calc(100vw - 20px)}#insBar.on{display:flex}
#insBar .nm{font:700 13px system-ui;color:#fff;background:rgba(18,22,30,.82);border-radius:14px;padding:5px 12px}#insBar .rw{display:flex;gap:6px}
#insBar button{border:0;border-radius:15px;min-width:44px;height:44px;padding:0 12px;font:700 15px system-ui;color:#fff;background:rgba(18,22,30,.92);box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;touch-action:manipulation}#insBar .ok{background:#2a9d62;padding:0 26px}#insBar button:active{transform:scale(.94)}
#insCross{position:fixed;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #7cffb0;border-radius:50%;z-index:100049;display:none;pointer-events:none}#insCross.on{display:block}</style>`);
  const TH = { map: null, st: 0 };   // küçük resimler
  function thumbLoad() { if (TH.st) return; TH.st = 1; fetch('models/insaat_resim.json').then(r => r.json()).then(j => { TH.map = j; TH.st = 2; if (admOn() && !UI.col) render(); }).catch(() => { TH.st = 3; }); }
  const thumb = (id, ic) => { const m = TH.map, k = m && m.ix[id]; if (k == null) return `<i>${ic}</i>`; const c = m.cols, px = 60; return `<i style="background-image:url(models/insaat_resim.webp);background-size:${c * px}px auto;background-position:-${(k % c) * px}px -${Math.floor(k / c) * px}px"></i>`; };
  const admOn = () => { const a = $('admin'); return !!(a && a.classList.contains('on')); };
  function html() {
    let h = `<div class="insTb">${TABS.map(([k, ic, n]) => `<button data-tab="${k}"${UI.tab === k ? ' class="on"' : ''}>${ic} ${n}</button>`).join('')}</div>`;
    if (UI.tab === 'otur') { const d = setDim(UI.seat); h += `<div class="sr"><input type="range" id="insSeat" min="0" max="${SEATS.length - 1}" step="1" value="${SEATS.indexOf(UI.seat)}" style="--p:${SEATS.indexOf(UI.seat) / (SEATS.length - 1) * 100}%"><b id="insSeatN">${UI.seat} ${tt('sandalye', 'chairs')}</b></div><div class="nt" id="insSeatL" style="margin:0 2px 8px">${tt('Masa boyu', 'Table length')}: ${d.L.toFixed(1)} m</div>
      <button class="go" data-set="1" style="width:100%;min-height:48px;font-size:13.5px">✅ ${tt('Oturma setini koy', 'Place the set')}</button><div class="b2"><button data-t="m:sandalye">🪑 ${tt('Tek sandalye', 'Single chair')}</button><button data-t="m:masa">🟫 ${tt('Tek masa', 'Single table')}</button></div>`; }
    else {
      const need = UI.tab === 'sehir' || UI.tab === 'br' || UI.tab === 'harita'; if (need && PK.st < 2) { if (!PK.st || PK.st === 3) packLoad().then(() => render()); h += `<div class="nt">⏳ ${tt('Yapılar yükleniyor…', 'Loading buildings…')}</div>`; }
      if (UI.tab === 'mon') h += `<div class="b2" style="grid-template-columns:repeat(4,1fr);margin:0 0 8px">${[1, 5, 10].map(n => `<button data-n="${n}"${M_.cnt === n ? ' class="on"' : ''}>×${n}</button>`).join('')}<button class="red" data-a="monx">🧹 ${tt('Hepsini gönder', 'Remove all')}</button></div>`;
      h += `<div class="gr">${listOf(UI.tab).map(id => { const d = UI.tab === 'mon' ? MON[id] : defOf(id); return d ? `<button data-${UI.tab === 'mon' ? 'm' : 't'}="${id}">${thumb(id, d.ic)}${esc(G.adT ? G.adT(d.n) : d.n)}</button>` : ''; }).join('')}</div>`;
    }
    const n = (ST.mine[G.curKey] || []).length; h += `<div class="b2"><button data-a="undo">↩️ ${tt('Son koyduğunu geri al', 'Undo last')}</button><button class="red" data-a="clr">🧨 ${tt('Buradakileri sil', 'Clear here')} (${n})</button></div><div class="nt">${tt('Koydukların bu cihazda kalır; bölgeye dönünce yerinde olur.', 'What you build stays on this device and returns with the area.')}</div>`;
    return h;
  }
  const head = () => `🏗️ ${tt('İnşaat', 'Construction')}`;
  window.__insAdmHTML = () => `<div class="ac bots${UI.col ? ' col' : ''}" data-insec="1">${head()}</div><div class="agw${UI.col ? ' col' : ''}" id="admInsW"><div class="bx"><div id="admIns">${UI.col ? '' : html()}</div></div></div>`;
  function render() { const e = $('admIns'); if (!e || UI.col) return; thumbLoad(); const g = e.querySelector('.gr'), s = g ? g.scrollTop : 0, k = e.dataset.tab, tb = e.querySelector('.insTb'), sl = tb ? tb.scrollLeft : 0; e.innerHTML = html(); e.dataset.tab = UI.tab; const g2 = e.querySelector('.gr'); if (g2 && k === UI.tab) g2.scrollTop = s; const t2 = e.querySelector('.insTb'); if (t2) { t2.scrollLeft = sl; const on = t2.querySelector('.on'); if (on && k !== UI.tab) t2.scrollLeft = on.offsetLeft - t2.offsetLeft - (t2.clientWidth - on.offsetWidth) / 2; } }
  function mount() {
    const body = $('admBody'); if (!body) return; let sec = body.querySelector('[data-insec]'); if (!sec) { const w = document.createElement('div'); w.innerHTML = window.__insAdmHTML(); for (const n of [...w.childNodes].reverse()) body.insertBefore(n, body.firstChild); sec = body.querySelector('[data-insec]'); } else if (sec !== body.firstElementChild) { const W = $('admInsW'); body.insertBefore(W, body.firstChild); body.insertBefore(sec, W); }
    sec.classList.toggle('col', UI.col); const W = $('admInsW'); if (W) W.classList.toggle('col', UI.col); if (!UI.col && !$('admIns').childElementCount) render();
  }
  setInterval(() => { if (!admOn()) return; mount(); const q = (($('admQ') || {}).value || '').trim().toLocaleLowerCase('tr'), hit = !q || /inşa|insa|yapı|bina|masa|sandalye|mobilya|koltuk|canavar|ev|build/.test(q); for (const e of [document.querySelector('[data-insec]'), $('admInsW')]) if (e) e.classList.toggle('hid', !hit); }, 700);
  document.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest('[data-insec]'); if (s) { e.stopPropagation(); e.preventDefault(); UI.col = !UI.col; snd('ui'); mount(); return; }
    const b = e.target.closest && e.target.closest('#admIns button'); if (!b) return; e.stopPropagation(); snd('ui'); const d = b.dataset;
    if (d.tab) { UI.tab = d.tab; render(); } else if (d.set) placeStart('set', UI.seat); else if (d.t) placeStart(d.t); else if (d.m) { monSpawn(d.m, M_.cnt); try { G.admToggle(false); } catch (x) {} } else if (d.n) { M_.cnt = +d.n; render(); }
    else if (d.a === 'monx') { monClear(true); msg('🧹 ' + tt('Canavarlar gönderildi', 'Monsters removed'), 1.4); }
    else if (d.a === 'undo') { const i = ST.undo.pop(); if (i == null) msg(tt('Geri alınacak bir şey yok', 'Nothing to undo'), 1.4); else { removeOwn([i]); render(); } }
    else if (d.a === 'clr') { const L = areaL(); if (!L.length) return; if (!UI.sure) { UI.sure = 1; b.textContent = '❗ ' + tt('Emin misin? Tekrar bas', 'Sure? Press again'); setTimeout(() => { UI.sure = 0; render(); }, 2500); } else { UI.sure = 0; removeOwn(L.map(o => o.i)); render(); } }
  }, true);
  document.addEventListener('input', e => { if (e.target.id !== 'insSeat') return; UI.seat = SEATS[+e.target.value] || 1; e.target.style.setProperty('--p', +e.target.value / (SEATS.length - 1) * 100 + '%'); $('insSeatN').textContent = UI.seat + ' ' + tt('sandalye', 'chairs'); $('insSeatL').textContent = tt('Masa boyu', 'Table length') + ': ' + setDim(UI.seat).L.toFixed(1) + ' m'; });
  document.body.insertAdjacentHTML('beforeend', `<div id="insBar"><div class="nm"></div><div class="rw"><button data-i="rot">↻</button><button data-i="sm">➖</button><button data-i="bg">➕</button><button data-i="dn">⬇️</button><button data-i="up">⬆️</button></div><div class="rw"><button class="ok" data-i="ok">✅ ${tt('Koy', 'Place')}</button><button data-i="un">↩️</button><button data-i="del">🗑️</button><button data-i="no">✕</button></div></div><div id="insCross"></div>`);
  const BAR = $('insBar'); for (const ev of ['pointerdown', 'touchstart', 'mousedown']) BAR.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  function barUI(on) { BAR.classList.toggle('on', on); $('insCross').classList.toggle('on', on); if (on) { const d = defOf(PL.t, PL.p); BAR.querySelector('.nm').textContent = (d.ic || '') + ' ' + (G.adT ? G.adT(d.n) : d.n) + (PL.sc !== 1 ? ' · ×' + PL.sc : '') + (PL.up ? ' · ' + (PL.up > 0 ? '+' : '') + PL.up + ' m' : '') + ' · ' + (ST.mine[G.curKey] || []).length; } }
  function act(k) {
    if (k === 'ok') put1(); else if (k === 'rot') PL.rot = (PL.rot + 1) % 8; else if (k === 'sm' || k === 'bg') { const S = [.25, .5, .75, 1, 1.25, 1.5, 2, 3, 4]; PL.sc = S[clamp(S.indexOf(PL.sc) + (k === 'bg' ? 1 : -1), 0, S.length - 1)]; barUI(true); } else if (k === 'up' || k === 'dn') { PL.up = r2(clamp(PL.up + (k === 'up' ? .5 : -.5), -10, 60)); barUI(true); }
    else if (k === 'un') { const i = ST.undo.pop(); if (i != null) { removeOwn([i]); barUI(true); } } else if (k === 'del') { const r = aimedRec(); if (r) { removeOwn([r.o.i]); snd('hit', { gain: .4 }); barUI(true); } else msg(tt('Silmek için koyduğun bir yapıya bak', 'Look at something you placed to delete it'), 1.6); } else placeEnd(true);
  }
  BAR.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; e.stopPropagation(); snd('ui'); act(b.dataset.i); });
  addEventListener('keydown', e => { if (!PL.on || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; const k = { Enter: 'ok', KeyR: 'rot', Escape: 'no', Backspace: 'un', Delete: 'del', Equal: 'bg', Minus: 'sm', PageUp: 'up', PageDown: 'dn' }[e.code]; if (k) { act(k); e.preventDefault(); e.stopPropagation(); } }, true);

  /* =================== ⏱️ her kare =================== */
  let bad = 0;
  function tick(dt) {
    if (ST.key !== G.curKey) { if (PL.on) placeEnd(false); areaEnter(); }
    if (PL.on) placeTick(); const p = P(); ST.nearT -= dt;
    if (ST.nearT <= 0) { ST.nearT = .35; const f = G.camera.position; for (const r of ST.recs) { const d = Math.hypot(r.o.x - p.x, r.o.z - p.z) - r.R; physOn(r, r.on ? d < 48 : d < 36); r.g.visible = Math.hypot(r.o.x - f.x, r.o.z - f.z) - r.R < Math.max(70, r.R * 14 + 40); }
      const N = clamp((G.DAY.N - .15) / .55, 0, 1); for (const m of EMIS) m.color.setScalar(.75 + N * .9); if (ST.recs.length || PL.on) for (const m of window.__mk.wins) if (!G.inMaker) m.emissiveIntensity = N * 1.5; }
    const t = now(); for (const r of ST.recs) if (r.an.length && r.g.visible) for (const [n, k, y, s, ph] of r.an) { if (k === 'spin') n.rotation.z += dt * .9; else if (k === 'spinz') n.rotation.z += dt * 2; else if (k === 'spinc') n.rotation.y += dt * 1.4; else if (k === 'flame') n.scale.y = s * (1 + Math.sin(t * 11 + ph) * .18); else if (k === 'bob' || k === 'bobs') n.position.y = y + Math.sin(t * 2 + ph) * .1; else if (k === 'wave') n.rotation.y = Math.sin(t * 2.4 + ph) * .25; }
    monTick(dt); netTick(dt);
  }
  G.fx.onTick(dt => { if (bad > 20 || !(dt > 0)) return; try { tick(Math.min(dt, .1)); bad = 0; } catch (e) { if (!bad++) console.error('insaat', e); } });
  window.__ins = { ST, PL, M: M_, MON, FN, BR, PK, TABS, listOf, defOf, buildOf, sizeOf, packLoad, setDim, SEATS, place: placeStart, put: put1, act, end: placeEnd, placeObj, removeOwn, spawn: monSpawn, clear: monClear, monMake, targets, punch, ray, ground, get gOn() { return ST.ramps.length > 0; }, proxies: () => allMon().map(m => m.px), net: onNet, send: netSend, UI, render, thumb, thumbLoad, thumbSt: () => TH.st, MAXM, gnd, outdoor, aimPoint, monDel: m => monDel(m, M_.list), monHit: hitMon, monAll: allMon, monAdd: (id, x, y, z, o) => { const m = M_.list.length < MAXM && monMake(id, x, y, z, 'me', 0, 0, o); if (m) { M_.list.push(m); M_.sendT = 0; } return m; } };
}
})();

/* 🎮 S.F.T · Kontrol modu (kontrol.js) — yalnızca admin. Admin panelindeki 👥'nin yanındaki "🎮 Kontrol" düğmesiyle açılır.
   Dünya durur (▶️ ile akıtılabilir), bütün harita düşük grafikle kuş bakışı görünür. Araçlar: gökten inen dev el (tut, taşı, at, ez, parmakla fırlat),
   dev kalemle yere yazı / çizim, yağmur, kar, sis, fırtına, şimşek, meteor, yapı silme / geri alma, inşaattaki her şeyi koyma, dünya kuralları (yerçekimi, hız…),
   kişi menüsü (içine gir, koştur, ışınla, dondur, meka çağır, görünüşünü kopyala, çoğalt, boz, karakterini / rengini / boyunu değiştir…), admin ve çok oyunculu admin
   panelleri seçilen kişiye. Çok oyunculuda dev eli, kalemi, yazıları ve havayı aynı bölgedeki herkes görür; komutlar yalnız admin olandan kabul edilir. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), tt = (a, b) => G.LANG === 'en' ? b : a, PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, r2 = v => Math.round(v * 100) / 100, r3 = v => [r2(v.x), r2(v.y), r2(v.z)], rnd = (a, b) => a + Math.random() * (b - a);
const now = () => performance.now() / 1000, adm = () => !!G.admUnlocked, mpOn = () => !!(G.MP && G.MP.on), myId = () => mpOn() ? G.MP.me.id : 'ben', P = () => G.player.position;
const snd = (n, o) => { try { G.play(n, o); } catch (e) {} }, msg = (t, d) => G.showMsg(t, d || 1.8), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const gnd = (x, z, y) => { try { return G.groundAt(x, z, y); } catch (e) { return 0; } }, dust = (x, y, z, s, u, vx, vz, c) => { try { G.spawnDust(x, y, z, s, u, vx || 0, vz || 0, c); } catch (e) {} };
const cv = () => G.renderer.domElement;
const K = { on: false, run: false, tool: 'sec', tx: 0, ty: 0, tz: 0, d: 60, yaw: 0, pitch: .95, area: '', hs: 1, kill: true, pen: { c: '#ff3b30', w: 1.2, txt: '', h: 10 }, sel: null, follow: null, sheet: '', place: null, prot: 0, psc: 1, tab: 'sehir', was: null, mine: null, H: null, keys: {}, q: '' };

/* =================== 🌐 ağ: herkese ya da tek kişiye =================== */
const out = m => { if (mpOn()) G.mpSend(Object.assign({ t: 'km', a: G.curKey }, m)); };
const outTo = (id, m) => { if (mpOn()) G.mpSend(Object.assign({ t: 'km', a: G.curKey, to: id }, m)); };
const both = m => { act(m, myId(), true); out(m); };   // bende ve odadakilerde aynı anda
function net(m, f, pl) { if (f === myId()) return; if (m.k === 'lo') { if (K.askL === f) { K.askL = null; lookSet(m.L); msg(`🪞 ${G.mpName(f)} ${tt('gibi görünüyorsun', '— now you look like them')}`); } return; } if (!pl || !pl.admin) return; act(m, f, false); }

/* =================== ✋ dev el modeli (parmaklar aşağıda, avuç +z'ye bakar) =================== */
const HG = {}, SK = new T.MeshStandardMaterial({ color: 0xf2b991, roughness: .55 }), NL = new T.MeshStandardMaterial({ color: 0xffe3d3, roughness: .3 }), CF = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }), SL = new T.MeshStandardMaterial({ color: 0x3f63c9, roughness: .85 });
const cap = (r, l) => HG[r + '_' + l] = HG[r + '_' + l] || new T.CapsuleGeometry(r, l, 5, 12).translate(0, -l / 2, 0);
function newHand() {
  const g = new T.Group(), M = (geo, m, x, y, z, p) => { const o = new T.Mesh(geo, m || SK); o.position.set(x || 0, y || 0, z || 0); o.castShadow = false; o.frustumCulled = false; (p || g).add(o); return o; };
  HG.palm = HG.palm || new T.SphereGeometry(1, 20, 14).scale(1.32, 1.55, .56); HG.heel = HG.heel || new T.SphereGeometry(1, 16, 12).scale(.98, .8, .62); HG.nail = HG.nail || new T.SphereGeometry(.17, 10, 8).scale(1, 1.25, .45); HG.pad = HG.pad || new T.SphereGeometry(.55, 12, 10).scale(1, 1.3, .8);
  HG.cuff = HG.cuff || new T.CylinderGeometry(1.12, 1.02, .9, 20).translate(0, .95, 0); HG.arm = HG.arm || new T.CylinderGeometry(2.1, 1.16, 120, 18).translate(0, 61.2, 0);
  M(HG.palm, SK, 0, -1.35, 0); M(HG.heel, SK, 0, -.25, .04); M(HG.pad, SK, .82, -1.05, .32); M(HG.cuff, CF); M(HG.arm, SL);
  const J = []; for (let i = 0; i < 4; i++) {   // işaret, orta, yüzük, serçe
    const L = [[.95, .72, .5], [1.08, .8, .54], [1, .74, .5], [.76, .55, .42]][i], r = [.285, .295, .28, .24][i], a = new T.Group(); a.position.set(.96 - i * .64, -2.42 + (i === 3 ? .16 : i === 0 ? .06 : 0), .04); a.rotation.z = .1 - i * .066; g.add(a);
    const b = new T.Group(), c = new T.Group(); M(cap(r, L[0]), SK, 0, 0, 0, a); b.position.y = -L[0]; a.add(b); M(cap(r * .94, L[1]), SK, 0, 0, 0, b); c.position.y = -L[1]; b.add(c); M(cap(r * .86, L[2]), SK, 0, 0, 0, c); M(HG.nail, NL, 0, -L[2] - .02, -r * .7, c); J.push([a, b, c]);
  }
  const t0 = new T.Group(); t0.position.set(1.08, -.92, .28); t0.rotation.z = .62; t0.rotation.order = 'ZXY'; g.add(t0); M(cap(.34, .86), SK, 0, 0, 0, t0); const t1 = new T.Group(); t1.position.y = -.86; t0.add(t1); M(cap(.29, .62), SK, 0, 0, 0, t1); M(HG.nail, NL, .2, -.6, .1, t1);
  g.userData.km = true; const h = { g, J, t0, t1, cu: [.12, .12, .12, .12], th: 0 }; pose(h, 'open', 1); return h;
}
const POSE = { open: [[.14, .1, .12, .18], .05], grab: [[.72, .78, .84, .9], .62], fist: [[1.52, 1.55, 1.55, 1.55], 1.1], ready: [[1.42, .5, .42, .36], .95], flick: [[-.38, .42, .36, .3], .2] };
function pose(h, k, a) {
  const [c, t] = POSE[k]; for (let i = 0; i < 4; i++) { h.cu[i] += (c[i] - h.cu[i]) * a; const q = h.cu[i], [x, y, z] = h.J[i]; x.rotation.x = -q * .92; y.rotation.x = -q * 1.08; z.rotation.x = -q * .7; } h.th += (t - h.th) * a; h.t0.rotation.x = -h.th * .75; h.t0.rotation.z = .62 - h.th * .5; h.t1.rotation.z = -h.th * .55; h.t1.rotation.x = -h.th * .5;
}
const GRIP = V3(.35, -3.75, 1.5), TV = V3(), TV2 = V3();
const LQ = new T.Quaternion(), LA = V3(), CPT = { fist: V3(.05, -3.15, .35), flick: V3(1, -4.15, -.4) };
function orient(h, ry, vy, a, s) { h.g.quaternion.setFromAxisAngle(LA.set(0, 1, 0), ry); h.g.quaternion.premultiply(LQ.setFromAxisAngle(LA.set(Math.cos(vy), 0, -Math.sin(vy)), -a)); h.g.scale.setScalar(s); }   // kol bakana ters yöne yatar: el yukarıdan bakınca da görünür
function putHand(h, x, y, z, ry, s, c, a) { orient(h, ry, ry, a == null ? .82 : a, s); TV.copy(c || GRIP).multiplyScalar(s).applyQuaternion(h.g.quaternion); h.g.position.set(x - TV.x, y - TV.y, z - TV.z); }   // tutma noktası (x,y,z)'ye gelir
const handS = () => clamp(K.d / 30, 1, 12) * K.hs;

/* =================== ✨ efektler =================== */
const FX = []; const fx = (o, life, u, end) => { if (o) { o.userData.km = true; G.scene.add(o); } FX.push({ o, t: 0, life, u, end }); };
const glow = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op == null ? 1 : op, depthWrite: false, toneMapped: false, side: T.DoubleSide });
function flash(k) { let e = $('kmFl'); if (!e) { e = document.createElement('div'); e.id = 'kmFl'; document.body.appendChild(e); } e.style.transition = 'none'; e.style.opacity = k; void e.offsetWidth; e.style.transition = 'opacity .5s'; e.style.opacity = 0; }
const near = (p, R) => { const d = Math.hypot(P().x - p[0], P().z - p[2]) / Math.max(1, G.giantS * .5); return d < R && Math.abs(P().y - p[1]) < R * 2 + 4 ? d : -1; };
const camD = p => G.camera.position.distanceTo(TV2.set(p[0], p[1], p[2])), quake = (p, k) => { const d = camD(p); if (!K.on && d < 160) G.shake = Math.max(G.shake, k * (1 - d / 160)); };
function ring(p, s, c) { const m = new T.Mesh(new T.RingGeometry(.82, 1, 48).rotateX(-PI / 2), glow(c, .8)); m.position.set(p[0], p[1] + .15, p[2]); fx(m, .7, (q, t) => { m.scale.setScalar(s * (.3 + t * 3)); m.material.opacity = .8 * (1 - t / .7); }); }
function blast(p, s, c) {
  const m = new T.Mesh(new T.SphereGeometry(1, 20, 14), glow(c || 0xffa030, .9)); m.position.set(p[0], p[1] + s * .4, p[2]); fx(m, .55, (q, t) => { m.scale.setScalar(s * (.4 + t * 3.2)); m.material.opacity = .9 * (1 - t / .55); }); ring(p, s * 2, 0xffe0a0);
  for (let i = 0; i < 34; i++) { const a = rnd(0, 6.28), v = rnd(2, 9) * Math.min(3, s); dust(p[0], p[1] + .6, p[2], .8 * s, 3 * s, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? 0x6d5a48 : 0xff9d3c); } quake(p, 1); snd('boom', { gain: clamp(1 - camD(p) / 500, .15, 1) });
}
function scorch(p, r) { const m = new T.Mesh(new T.CircleGeometry(r, 28).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x14100c, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.set(p[0], p[1] + .07, p[2]); fx(m, 14, (q, t) => { m.material.opacity = .72 * Math.min(1, (14 - t) / 4); }); }
function boltFx(p, s) {
  const mk = (pts, r, op) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', .05), 60, r, 5, false), glow(new T.Color(2.4, 2.4, 3.4), op)), g = new T.Group(), H = 55 + 45 * s, n = 13, main = [];
  for (let i = 0; i <= n; i++) { const f = i / n, w = i && i < n ? 3.2 * s : i ? 0 : 6 * s; main.push(V3(p[0] + rnd(-w, w), p[1] + H * (1 - f), p[2] + rnd(-w, w))); } g.add(mk(main, .16 * s, 1), mk(main, .5 * s, .28));
  for (let b = 0; b < 4; b++) { const q = main[3 + b * 2].clone(), L = [q.clone()], a = rnd(0, 6.28); for (let i = 0; i < 5; i++) { q.x += Math.cos(a) * rnd(1, 3.4) * s; q.z += Math.sin(a) * rnd(1, 3.4) * s; q.y -= rnd(1, 4) * s; L.push(q.clone()); } g.add(mk(L, .07 * s, .8)); }
  g.traverse(o => { o.frustumCulled = false; }); fx(g, .6, (q, t) => { g.visible = t < .12 || (t > .18 && t < .5 && Math.sin(t * 90) > -.4); });
  flash(clamp(1.1 - camD(p) / 700, .25, .9)); scorch(p, 1.8 * s); ring(p, 2.4 * s, 0xbfd4ff); for (let i = 0; i < 18; i++) dust(p[0], p[1] + .3, p[2], .6 * s, 4 * s, rnd(-6, 6) * s, rnd(-6, 6) * s, 0xdfe8ff); quake(p, .8); snd('thunder', { gain: clamp(1 - camD(p) / 700, .25, 1) });
}
function slamFx(p, s, dir, hit) {   // 👊 yumruk gökten iner
  const h = newHand(); pose(h, 'fist', 1); const ry = dir || 0; let done = false; orient(h, ry, ry, .55, s); const up = V3(0, 1, 0).applyQuaternion(h.g.quaternion);
  const sh = new T.Mesh(new T.CircleGeometry(1.5 * s, 28).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthWrite: false })); sh.position.set(p[0], p[1] + .1, p[2]); fx(sh, 1.5, (q, t) => { sh.material.opacity = Math.min(.45, t * 2.4) * (t > 1 ? 1 - (t - 1) * 2 : 1); });
  fx(h.g, 1.55, (q, t) => { const d = t < .28 ? 1 - Math.pow(t / .28, 2.4) : t < .8 ? 0 : Math.pow((t - .8) / .75, 2); putHand(h, p[0], p[1], p[2], ry, s, CPT.fist, .55); h.g.position.addScaledVector(up, d * 50 * s); if (t >= .28 && !done) { done = true; ring(p, 2.4 * s, 0xffffff); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; dust(p[0] + Math.cos(a) * s, p[1] + .3, p[2] + Math.sin(a) * s, .7 * s, 2 * s, Math.cos(a) * 7 * s, Math.sin(a) * 7 * s); } quake(p, 1); snd('boom', { gain: clamp(1 - camD(p) / 500, .2, 1) }); hit && hit(); } });
}
function flickFx(p, s, ry, vy, hit) {   // 👉 gerilmiş işaret parmağı: fiske (−z yönüne)
  const h = newHand(); pose(h, 'ready', 1); let done = false; orient(h, ry, vy, .6, s); const up = V3(0, 1, 0).applyQuaternion(h.g.quaternion), at = CPT.flick.clone().multiplyScalar(s).applyQuaternion(h.g.quaternion);
  fx(h.g, 1.5, (q, t) => { const d = t < .32 ? 1 - Math.pow(t / .32, .5) : t > .85 ? Math.pow((t - .85) / .65, 2) : 0; h.g.position.set(p[0] - at.x, p[1] + .9 - at.y, p[2] - at.z).addScaledVector(up, d * 48 * s); if (t > .44) pose(h, 'flick', .55); if (t > .48 && !done) { done = true; snd('punch', { gain: clamp(1 - camD(p) / 400, .25, 1) }); ring([p[0], p[1] + s, p[2]], s, 0xffffff); hit && hit(); } });
}
function meteorFx(p, s, hit) {
  const g = new T.Group(), a = rnd(0, 6.28), o = V3(p[0] + Math.cos(a) * 90, p[1] + 170, p[2] + Math.sin(a) * 90), e = V3(p[0], p[1] + s, p[2]); const rock = new T.Mesh(new T.IcosahedronGeometry(1.5 * s, 1), new T.MeshStandardMaterial({ color: 0x3a2a22, emissive: 0xff5a10, emissiveIntensity: 1.1, flatShading: true })), fl = new T.Mesh(new T.ConeGeometry(1.7 * s, 13 * s, 16, 1, true).rotateX(PI / 2).translate(0, 0, -6 * s), glow(0xff8a2a, .6)); g.add(rock, fl); g.lookAt(0, 0, 0);
  let done = false; snd('boost'); fx(g, 1.3, (q, t) => { const k = Math.min(1, t / 1.05); g.position.lerpVectors(o, e, k * k); g.lookAt(e.x * 2 - o.x, e.y * 2 - o.y, e.z * 2 - o.z); rock.rotation.x += .2; g.visible = k < 1; if (k >= 1 && !done) { done = true; blast(p, 3.2 * s); scorch(p, 5 * s); flash(.5); hit && hit(); } });
}

/* =================== 🖊️ yer yazısı =================== */
const INK = new Map(), INKQ = []; let inkSeq = 1;
function inkNew(id, c, w) {
  let I = INK.get(id); if (I) return I; const N = 900, g = new T.BufferGeometry(), pos = new Float32Array(N * 6), ix = new Uint16Array((N - 1) * 6); for (let i = 0; i < N - 1; i++) ix.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(new T.BufferAttribute(ix, 1)); g.setDrawRange(0, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.frustumCulled = false; m.renderOrder = 2; m.userData.km = true; G.scene.add(m);
  I = { id, m, pos, w, n: 0, N, p: [], a: G.curKey, dots: [] }; INK.set(id, I); INKQ.push(id); while (INKQ.length > 260) inkDel(INKQ[0]); return I;
}
function inkDel(id) { const I = INK.get(id); if (!I) return; for (const m of [I.m, ...I.dots]) { G.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } INK.delete(id); const i = INKQ.indexOf(id); if (i >= 0) INKQ.splice(i, 1); }
function inkPt(I, x, z, y) {   // şerit araziyi izler
  if (I.n >= I.N) return; const q = I.p[I.n - 1]; if (q && Math.hypot(x - q[0], z - q[2]) < I.w * .18) return; I.p.push([x, y, z]); I.n++; const lift = .06 + I.w * .02;
  const put = i => { const a = I.p[Math.max(0, i - 1)], b = I.p[Math.min(I.n - 1, i + 1)], c = I.p[i]; let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const hw = I.w / 2, o = i * 6; for (let s = 0; s < 2; s++) { const k = s ? 1 : -1, px = c[0] - dz * hw * k, pz = c[2] + dx * hw * k, gy = gnd(px, pz, c[1] + 1.2); I.pos[o + s * 3] = px; I.pos[o + s * 3 + 1] = (Math.abs(gy - c[1]) < 2.5 + I.w ? Math.max(gy, c[1] - 1.5) : c[1]) + lift; I.pos[o + s * 3 + 2] = pz; } };
  if (I.n > 1) put(I.n - 2); put(I.n - 1); I.m.geometry.attributes.position.needsUpdate = true; I.m.geometry.setDrawRange(0, Math.max(0, I.n - 1) * 6);
  if (I.n === 1 || I.w > 2.4 && I.n % 6 === 0) { const d = new T.Mesh(new T.CircleGeometry(I.w / 2, 18).rotateX(-PI / 2), I.m.material.clone()); d.position.set(x, y + lift, z); d.renderOrder = 2; d.userData.km = true; I.dots.push(d); G.scene.add(d); }
}
// tek çizgili harfler: 4×6 ızgarada çiftler (x y); m = −1, n = −2
const GL = { A: '002640 1232', B: '000636454433 03 3342413000 0333', C: '4536160501103041', 'Ç': '4536160501103041 202m1n', D: '00062645412000', E: '46060040 0333', F: '460600 0333', G: '45361605011030414323', 'Ğ': '45361605011030414323 182738', H: '0006 4046 0343', I: '0006', 'İ': '0006 0708', J: '4641301001', K: '0006 460340', L: '060040', M: '0006234640', N: '00064046', O: '100105163645413010', 'Ö': '100105163645413010 1718 3738', P: '00063645443303', Q: '100105163645413010 2240', R: '00063645443303 2340', S: '4536160504133342413010 1001', 'Ş': '453616050413334241301001 202m', T: '0646 2620', U: '060110304146', 'Ü': '060110304146 1718 3738', V: '062046', W: '0610233046', X: '0046 0640', Y: '062346 2320', Z: '06460040',
  0: '100105163645413010 0145', 1: '052620', 2: '0516364540 4500', 3: '05163645443313 3342413010 1001', 4: '30360242', 5: '460604344341301001', 6: '4536160501103041423302', 7: '064610', 8: '130405163645443313020110304142 4233', 9: '443313040516364541301001', '!': '0602 0001', '?': '051636454423 2322 2021', '.': '0001', ',': '011m', '-': '0333', '+': '0343 2125', ':': '0102 0405', '/': '0046', '&': '4014152635342201 01102042', '❤': '200405162536454420', '*': '0145 0541 2026' };
GL[2] = '05163645440040'; GL[8] = '1304051636454433130201103041423313'; GL.S = '453616050413334241301001'; GL.B = '00063645443303 3342413000';
const gv = c => c === 'm' ? -1 : c === 'n' ? -2 : +c;
function layout(s, h) {   // metin → çizgiler (yerel: x sağa, y yukarı), ortalanmış
  const u = h / 6, L = []; let x = 0; for (const ch of s.toLocaleUpperCase('tr').replace(/♥|❤️/g, '❤')) { const g = GL[ch]; if (!g) { x += 3; continue; } let w = 0; for (const st of g.split(' ')) { const a = []; for (let i = 0; i + 1 < st.length; i += 2) { const px = gv(st[i]), py = gv(st[i + 1]); w = Math.max(w, px); a.push([x + px, py]); } if (a.length) L.push(a); } x += w + 1.7; }
  const W = (x - 1.7) / 2; return L.map(a => a.map(([px, py]) => [(px - W) * u, (py - 3) * u]));
}
function mkPen(c) {
  const g = new T.Group(), M = (geo, col) => { const o = new T.Mesh(geo, new T.MeshStandardMaterial({ color: col, roughness: .5, flatShading: true })); o.frustumCulled = false; g.add(o); return o; }; M(new T.ConeGeometry(.42, 1, 6).rotateX(PI).translate(0, .5, 0), c); M(new T.CylinderGeometry(1, .4, 1.5, 6).translate(0, 1.72, 0), 0xf3d2a2); M(new T.CylinderGeometry(1, 1, 10, 6).translate(0, 7.45, 0), 0xffc21a); M(new T.CylinderGeometry(1.03, 1.03, .8, 12).translate(0, 12.8, 0), 0xb0bec5); M(new T.CylinderGeometry(.95, .95, 1.3, 12).translate(0, 13.8, 0), 0xf48fb1);
  g.rotation.set(.32, 0, -.42); g.userData.km = true; const w = new T.Group(); w.userData.km = true; w.add(g); return { g: w, tip: g.children[0], y: 60, t: 0 };
}
const PENS = new Map();   // kişi → gökten inen kalem
function penAt(f, x, y, z, s, c) { let q = PENS.get(f); if (!q) { q = mkPen(c); PENS.set(f, q); G.scene.add(q.g); q.y = 60; q.p = V3(x, y, z); snd('zoom', { gain: .4 }); } q.tip.material.color.set(c); q.tp = V3(x, y, z); q.s = s; q.t = 1.1; }
function penTick(dt) { for (const [f, q] of PENS) { q.t -= dt; q.p.lerp(q.tp, 1 - Math.exp(-26 * dt)); const up = q.t < 0; q.y += ((up ? 90 : 0) - q.y) * (1 - Math.exp(-(up ? 3 : 14) * dt)); q.g.scale.setScalar(q.s); q.g.position.set(q.p.x, q.p.y + q.y * q.s * .6, q.p.z); if (up && q.y > 70) { G.scene.remove(q.g); q.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); PENS.delete(f); } } }
const WR = [];   // kalemin yazdığı metinler
function writeText(m, f) {
  const L = layout(String(m.s).slice(0, 40), m.h), c = Math.cos(m.r), s = Math.sin(m.r), y0 = m.p[1], st = []; let len = 0;
  L.forEach((a, i) => { const q = []; for (let k = 0; k < a.length; k++) { const [x1, z1] = a[k], p = a[k - 1]; const n = p ? Math.max(1, Math.ceil(Math.hypot(x1 - p[0], z1 - p[1]) / (m.h * .045))) : 1; for (let j = 1; j <= n; j++) { const e = p ? [p[0] + (x1 - p[0]) * j / n, p[1] + (z1 - p[1]) * j / n] : [x1, z1]; q.push([m.p[0] + e[0] * c - e[1] * s, m.p[2] - e[0] * s - e[1] * c]); } } len += q.length; st.push(q); });
  if (len) WR.push({ m, f, st, i: 0, k: 0, acc: 0, sp: len / clamp(len / 60, 1.2, 9), y: y0 });
}
function writeTick(dt) {
  for (let w = WR.length - 1; w >= 0; w--) { const W = WR[w], m = W.m; W.acc += W.sp * dt; while (W.acc >= 1) { W.acc--; const q = W.st[W.i]; if (!q) { WR.splice(w, 1); break; } const [x, z] = q[W.k], g = gnd(x, z, W.y + 2.5); W.y = Math.abs(g - W.y) < 6 ? g : W.y; const I = inkNew(m.id + '.' + W.i, m.c, m.w); inkPt(I, x, z, W.y); penAt(W.f, x, W.y, z, clamp(m.h / 11, .5, 9), m.c); if (++W.k >= q.length) { W.k = 0; W.i++; } } }
}

/* =================== 🧍 kişiler =================== */
function me() { return { k: 'me', id: myId(), n: (mpOn() && G.MP.me.name) || tt('Sen', 'You'), pos: P(), s: G.giantS, c: 0xffd166 }; }
function mps() { const L = []; if (mpOn()) for (const id in G.MP.players) { const p = G.MP.players[id]; if (id !== G.MP.me.id) L.push({ k: 'mp', id, n: p.name, p, c: p.color, here: !!(p.av && p.av.holder.visible), pos: p.av ? p.av.holder.position : null, s: p.av ? p.av.holder.scale.x : 1 }); } return L; }
function npcAll() { const L = G.inCity ? (G.CITY.peds || []) : G.curKey === 'hub' ? G.npcs || [] : []; return L.filter(n => n && n.holder && n.holder.parent && n.holder.visible && n !== (G.POSS && G.POSS.n)); }
const npcT = n => ({ k: 'npc', id: n, n: n.name || tt('Köylü', 'Villager'), npc: n, pos: n.holder.position, s: n.holder.scale.x || 1, c: 0xffffff, here: true });
function fresh(t) { if (!t) return null; if (t.k === 'all') return t; if (t.k === 'me') return me(); if (t.k === 'mp') return mps().find(q => q.id === t.id) || null; return t.npc && t.npc.holder.parent ? npcT(t.npc) : null; }
const ALL = () => ({ k: 'all', id: '*', n: tt('Herkes', 'Everyone'), c: 0x7cf7ff });
function scr(v, o = {}) { TV.copy(v).project(G.camera); const r = cv().getBoundingClientRect(); o.x = (TV.x * .5 + .5) * r.width + r.left; o.y = (-TV.y * .5 + .5) * r.height + r.top; o.z = TV.z; return o; }
function pickP(x, y, R = 46) {   // parmağın altındaki kişi (arkadaşlar öncelikli)
  let b = null, bd = R; const L = [me(), ...mps().filter(q => q.here)], t = (q, k) => { const o = scr(TV2.set(q.pos.x, q.pos.y + .95 * q.s, q.pos.z)); if (o.z > 1) return; const d = Math.hypot(o.x - x, o.y - y) * k; if (d < bd) { bd = d; b = q; } };
  for (const q of L) t(q, 1); if (!b) for (const n of npcAll()) t(npcT(n), 1.25); return b;
}

/* ---------- uçan / düşen gövdeler ---------- */
const BD = [], grav = () => 24 * (G.CHEAT.grav || 1);
function body(o) { const i = BD.findIndex(b => b.key === o.key); if (i >= 0) BD.splice(i, 1); BD.push(Object.assign({ t: 0, v: V3(), h: 0 }, o)); }
function bodyTick(dt) {
  for (let i = BD.length - 1; i >= 0; i--) {
    const b = BD[i], p = b.p; b.t += dt; b.v.y -= grav() * dt; p.addScaledVector(b.v, dt); const A = G.AREAS[G.curKey]; if (A && A.r && !A.box) { const dx = p.x - A.cx, dz = p.z - A.cz, d = Math.hypot(dx, dz), R = A.r - 3; if (d > R) { p.x = A.cx + dx / d * R; p.z = A.cz + dz / d * R; b.v.x *= -.4; b.v.z *= -.4; } }
    const g = gnd(p.x, p.z, p.y + .8) + b.h; let end = b.t > 14; if (p.y <= g && b.v.y <= 0) { p.y = g; if (!b.soft && b.v.y < -13) { for (let k = 0; k < 10; k++) dust(p.x, g + .2, p.z, .6, 1.6, rnd(-3, 3), rnd(-3, 3)); snd('hit', { gain: .4 }); b.v.y *= -.34; b.v.x *= .6; b.v.z *= .6; } else end = true; }
    b.set(p, b); if (end) { BD.splice(i, 1); b.end && b.end(p); }
  }
}
const npcEnd = n => { n.holder.rotation.x = n.holder.rotation.z = 0; if (n.kmSt) { n.state = 'idle'; n.kmSt = null; } n.timer = 1.2; try { n.vel.set(0, 0, 0); } catch (e) {} n.vy = 0; };
function throwNpc(n, v) { n.kmSt = n.kmSt || n.state || 'idle'; n.state = 'held'; body({ key: n, p: n.holder.position.clone(), v, set: (p, b) => { n.holder.position.copy(p); const sp = b.v.length(); if (sp > 8) n.holder.rotation.x += sp * .006; else n.holder.rotation.x *= .85; }, end: () => npcEnd(n) }); }
// bana yapılanlar: tutulma, fırlatılma, ezilme
const ME = { hold: null, fly: false, sq: 0, kill: false, spin: 0 };
function meHold(p, f) { if (!ME.hold) { try { G.dropCarried(false); if (G.RIDE && G.RIDE.on) G.rideExit(); } catch (e) {} if (f !== myId()) { msg('✋ ' + tt('Gökten inen dev el seni tuttu!', 'A giant hand from the sky grabbed you!'), 2.4); snd('uproot'); } if (!K.on && ME.d0 == null) { ME.d0 = G.dist; G.dist = Math.max(G.dist, 15); } } ME.hold = { p: V3(...p), t: now(), f }; ME.fly = false; const i = BD.findIndex(b => b.key === 'me'); if (i >= 0) BD.splice(i, 1); }
function meRel(v) { ME.hold = null; ME.fly = true; const h = Math.hypot(v[0], v[2]); if (h > 14) snd('boost', { gain: .5 }); body({ key: 'me', p: P().clone(), v: V3(...v), set: (p, b) => { P().copy(p); G.vel.set(0, 0, 0); G.vy = 0; G.onGround = false; ME.spin = b.v.length() > 14 ? ME.spin + b.v.length() * .008 : ME.spin * .9; }, end: () => { ME.fly = false; ME.spin = 0; G.charHolder.rotation.x = 0; G.vel.set(0, 0, 0); G.vy = 0; } }); }
function meCrush(kill) { if (G.dead) return; ME.sq = 1.25; ME.kill = kill; snd('hit', { oof: true }); }
const meKill = () => { try { G.mpAdmCmd({ c: 'kill' }, true); } catch (e) {} };
function meTick(dt) {
  if (ME.hold) { if (now() - ME.hold.t > 2.2) { meRel([0, 0, 0]); } else { P().lerp(ME.hold.p, 1 - Math.exp(-18 * dt)); G.vel.set(0, 0, 0); G.vy = 0; G.onGround = false; } }
  if (ME.d0 != null && !ME.hold && !ME.fly) { G.dist = ME.d0; ME.d0 = null; }   // el bırakınca kamera eski uzaklığına döner
  const H = G.charHolder; if (ME.spin) H.rotation.x = -ME.spin;
  if (ME.sq > 0) { ME.sq -= dt; const s = G.giantS, k = ME.sq > .25 ? 1 : ME.sq / .25; H.scale.set(s * (1 + .75 * k), s * (1 - .93 * k), s * (1 + .75 * k)); if (ME.sq <= 0) { H.scale.setScalar(s); if (ME.kill) meKill(); } }
}
const SQM = new Map();   // ezilmiş görünen arkadaşlar ve köylüler
function sqTick(dt) { for (const [o, q] of SQM) { q.t -= dt; const k = q.t > .25 ? 1 : Math.max(0, q.t / .25); o.scale.set(1 + .75 * k, 1 - .93 * k, 1 + .75 * k); if (q.t <= 0) { o.scale.set(1, 1, 1); SQM.delete(o); } } }

/* ---------- 🫠 bozma ---------- */
const DEF = new Map(), DEFS = { fat: { x: 2.3, y: .85, z: 2.3 }, long: { x: .7, y: 2.6, z: .7 }, thin: { x: 1, y: 1, z: .06 }, short: { x: 1.5, y: .38, z: 1.5 }, up: { up: 1 }, jelly: { w: 1 }, bend: { b: .55 }, wide: { x: 3.2, y: 1, z: .7 } };
function defOne(o, d, base, H) { const t = now(); let x = d.x || 1, y = d.y || 1, z = d.z || 1; if (d.w) { const q = Math.sin(t * 8) * .3; x *= 1 + q; z *= 1 + q; y *= 1 - q; } o.scale.set(base * x, base * y, base * z); if (d.up || d.b) { o.rotation.z = d.up ? PI : Math.sin(t * 3) * d.b; } if (d.up) o.position.y = H * base * y; o.userData.kmDef = d; }
function defOff(o, base) { if (!o || !o.userData.kmDef) return; const d = o.userData.kmDef; o.userData.kmDef = null; o.scale.setScalar(base); if (d.up || d.b) o.rotation.z = 0; if (d.up) o.position.y = 0; }
function defTick() {
  for (const [id, d] of DEF) { if (id === myId() || id === 'ben') { if (ME.sq <= 0 && !G.dead) defOne(G.charHolder, d, G.giantS, 1.95); } else if (typeof id === 'string') { const p = mpOn() && G.MP.players[id]; if (!p) { DEF.delete(id); continue; } if (p.av && !SQM.has(p.av.body)) defOne(p.av.body, d, 1, 1.95); } else if (id.body && !SQM.has(id.body)) defOne(id.body, d, 1, 1.95); }
}
function defSet(id, k) {
  const o = id === myId() ? G.charHolder : typeof id === 'string' ? (mpOn() && G.MP.players[id] && G.MP.players[id].av || {}).body : id.body, b = id === myId() ? G.giantS : 1; defOff(o, b); if (!k) { DEF.delete(id); return; } DEF.set(id, DEFS[k] || k);
}
const rndDef = () => { const q = Object.keys(DEFS), a = q[Math.random() * q.length | 0]; return a; };

/* ---------- 🪞 görünüş ---------- */
const lookOf = () => ({ o: JSON.parse(JSON.stringify(G.OUTFIT)), b: Object.assign({}, G.BODY), c: G.mpxMyChar() });
function lookSet(L, mine) {
  if (!L || !L.o) return; if (!K.mine && !mine) K.mine = lookOf(); const O = G.OUTFIT; for (const k in O) { const q = L.o[k]; if (!q) continue; O[k].s = clamp(q.s | 0, 0, 999); O[k].c = clamp(q.c | 0, 0, 60); if (/^#[0-9a-f]{6}$/i.test(q.h || '')) O[k].h = q.h; else delete O[k].h; }
  if (L.b) for (const k in G.BODY) if (typeof G.BODY[k] === 'number' && Number.isFinite(+L.b[k])) G.BODY[k] = clamp(+L.b[k], .2, 4); try { G.applyBodyShape(); } catch (e) {} try { G.applyOutfit(); } catch (e) {}
  if (L.c && L.c !== G.mpxMyChar()) charSet(L.c); if (mine) K.mine = null; snd('magic', { gain: .5 });
}
function charSet(c) { if (!G.MPX_CHARS.some(q => q[0] === c)) return; let s = null; try { s = localStorage.getItem('copAdamKarakter'); } catch (e) {} G.pickChar(c); setTimeout(() => { try { if (s == null) localStorage.removeItem('copAdamKarakter'); else localStorage.setItem('copAdamKarakter', s); } catch (e) {} }, 400); }   // kalıcı kaydı değiştirmez
function lookRnd() { const L = lookOf(); for (const k in L.o) L.o[k] = { s: Math.random() * 6 | 0, c: Math.random() * 14 | 0 }; for (const k in L.b) if (typeof L.b[k] === 'number') L.b[k] = rnd(.8, 1.3); lookSet(L); }
function lookCol(c) { if (!/^#[0-9a-f]{6}$/i.test(c || '')) return; const L = lookOf(); for (const k of ['shirt', 'pants']) { L.o[k].h = c; if (!L.o[k].s) L.o[k].s = 1; } lookSet(L); }

/* ---------- 🧬 kopyalar ---------- */
const CL = [];
function clone(id, p, ry) {
  const isMe = id === myId(), pl = !isMe && mpOn() && G.MP.players[id], src = isMe ? G.charHolder : pl && pl.av ? pl.av.body : id && id.body ? id.body : null; if (!src) return;
  const sv = []; src.traverse(o => { sv.push([o, o.userData]); o.userData = {}; }); let c = null; try { c = G.SkeletonUtils.clone(src); } catch (e) { console.warn('kopya', e); } finally { for (const [o, u] of sv) o.userData = u; } if (!c) return;
  const del = []; c.traverse(o => { if (o.isSprite || o.isLight || o.isPoints) del.push(o); if (o.isMesh) o.frustumCulled = false; }); for (const o of del) o.parent && o.parent.remove(o); const g = new T.Group(); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); const s = isMe ? G.giantS : pl ? pl.av.holder.scale.x : 1; c.scale.setScalar(s); g.add(c); g.position.set(...p); g.rotation.y = ry || 0; g.userData.kmClone = true; G.scene.add(g); CL.push(g); while (CL.length > 40) G.scene.remove(CL.shift());
  for (let i = 0; i < 14; i++) dust(p[0], p[1] + 1, p[2], .8, 2, 0, 0, 0x9be7ff); snd('pop');
}
const cloneX = () => { for (const g of CL.splice(0)) G.scene.remove(g); };

/* =================== 🧱 dünyadaki nesneler: seç, taşı, sil, geri getir =================== */
const RC = new T.Raycaster(), BX = new T.Box3(), UND = [];
function rayAt(x, y) { const r = cv().getBoundingClientRect(); RC.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1), G.camera); return RC.ray.clone(); }
function cont() { const s = new Set([G.scene]); try { if (G.CITY && G.CITY.g) s.add(G.CITY.g); if (G.CITY && G.CITY.varG) s.add(G.CITY.varG); if (window.__kent) s.add(__kent.K.g); } catch (e) {} return s; }
const flat = b => big(b) > 11 && b.max.y - b.min.y < 1.3;   // çim, yol, meydan: zemin sayılır
const big = b => Math.max(b.max.x - b.min.x, b.max.z - b.min.z);
function noPick(o) { if (o.isPoints || o.isLine || o.isSprite || o === G.ground || !o.geometry) return true; if (o.isInstancedMesh && !o.count) return true; const PL = mpOn() ? new Set(Object.values(G.MP.players).map(p => p.av && p.av.holder)) : null; for (let p = o; p; p = p.parent) if (!p.visible || p.userData.km || p.userData.edHelper || p === G.player || (PL && PL.has(p))) return true; const m = [].concat(o.material)[0]; if (m && (m.depthWrite === false && m.transparent || m.isShaderMaterial && m.side === T.BackSide)) return true; return false; }
function instBox(m, i, out) { const M = new T.Matrix4(); m.getMatrixAt(i, M); M.premultiply(m.matrixWorld); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return out.copy(m.geometry.boundingBox).applyMatrix4(M); }
// bazı haritalarda binlerce parça tek ağda birleşik: dokunulan evin / eşyanın köşeleri ayrılır (değen küçük parçalarla birlikte)
const ISL = new WeakMap();
function islands(m) {
  const g = m.geometry; let I = ISL.get(g); if (I !== undefined) { if (I && I.dirty) isBox(I); return I; } const A = g.attributes.position; if (!A || A.isInterleavedBufferAttribute || !(A.array instanceof Float32Array) || A.count > 9e5) { ISL.set(g, null); return null; }
  const n = A.count, a = A.array, pr = new Int32Array(n), cap = 1 << Math.ceil(Math.log2(n * 2 + 2)), H = new Int32Array(cap).fill(-1), find = x => { while (pr[x] !== x) x = pr[x] = pr[pr[x]]; return x; }, un = (x, y) => { x = find(x); y = find(y); if (x !== y) pr[x] = y; }; for (let i = 0; i < n; i++) pr[i] = i;
  const q = (i, k) => Math.round(a[i * 3 + k] * 50); for (let i = 0; i < n; i++) { const x = q(i, 0), y = q(i, 1), z = q(i, 2); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (cap - 1), j; while ((j = H[h]) >= 0 && !(q(j, 0) === x && q(j, 1) === y && q(j, 2) === z)) h = (h + 1) & (cap - 1); if (j >= 0) un(i, j); else H[h] = i; }
  const ix = g.index ? g.index.array : null, t = ix ? ix.length : n; for (let i = 0; i + 2 < t; i += 3) { const b = ix ? ix[i] : i, c = ix ? ix[i + 1] : i + 1, d = ix ? ix[i + 2] : i + 2; un(b, c); un(c, d); }
  const id = new Int32Array(n), mp = new Map(); for (let i = 0; i < n; i++) { const r = find(i); let c = mp.get(r); if (c === undefined) mp.set(r, c = mp.size); id[i] = c; } I = { id, n: mp.size, a, box: new Float32Array(mp.size * 6) }; isBox(I); ISL.set(g, I); return I;
}
function isBox(I) { const b = I.box, a = I.a; for (let c = 0; c < I.n; c++) { b[c * 6] = b[c * 6 + 1] = b[c * 6 + 2] = 1e9; b[c * 6 + 3] = b[c * 6 + 4] = b[c * 6 + 5] = -1e9; } for (let i = 0; i < I.id.length; i++) { const c = I.id[i] * 6; for (let k = 0; k < 3; k++) { const v = a[i * 3 + k]; if (v < b[c + k]) b[c + k] = v; if (v > b[c + 3 + k]) b[c + 3 + k] = v; } } I.dirty = false; }
function pickIsl(o, h) {
  const I = islands(o); if (!I || !h.face) return null; const wb = (m, J, c, out) => out.set(V3(J.box[c * 6], J.box[c * 6 + 1], J.box[c * 6 + 2]), V3(J.box[c * 6 + 3], J.box[c * 6 + 4], J.box[c * 6 + 5])).applyMatrix4(m.matrixWorld), B = wb(o, I, I.id[h.face.a], new T.Box3()); if (big(B) > 46 || flat(B)) return null;
  const S = [[o, I]]; for (const m of o.parent.children) if (m !== o && m.isMesh && !m.isInstancedMesh && m.visible && m.geometry.attributes.position.count > 60 && !noPick(m)) { BX.setFromObject(m); if (big(BX) > 46 && BX.intersectsBox(B)) { const J = islands(m); if (J) S.push([m, J]); } }
  const pick = S.map(() => new Set()); pick[0].add(I.id[h.face.a]); const q = new T.Box3(), e = new T.Box3(), u = new T.Box3(), lim = clamp(big(B) * 1.9, 5, 46); for (let r = 0; r < 6; r++) { let ch = false; e.copy(B).expandByScalar(.08); S.forEach(([m, J], s) => { for (let c = 0; c < J.n; c++) { if (pick[s].has(c)) continue; wb(m, J, c, q); if (q.isEmpty() || !q.intersectsBox(e)) continue; if (big(q) > lim || flat(q) || (q.max.y - q.min.y < .12 && big(q) > 3)) continue; u.copy(B).union(q); if (big(u) > lim) continue; pick[s].add(c); B.copy(u); e.copy(B).expandByScalar(.08); ch = true; } }); if (!ch) break; }
  const parts = []; S.forEach(([m, J], s) => { if (!pick[s].size) return; const L = []; for (let i = 0; i < J.id.length; i++) if (pick[s].has(J.id[i])) L.push(i); parts.push({ g: m, I: J, L }); }); return { parts, box: B, pt: h.point };
}
function gSet(q, fn) { const A = q.g.geometry.attributes.position, a = A.array; let lo = 1e9, hi = -1; q.L.forEach((i, j) => { fn(a, i * 3, j * 3); if (i < lo) lo = i; if (i > hi) hi = i; }); if (A.addUpdateRange) A.addUpdateRange(lo * 3, (hi - lo + 1) * 3); A.needsUpdate = true; q.I.dirty = true; }
function pickObj(ray) {   // ışının altındaki yapı / eşya; zemin ve çok büyük parçalar sayılmaz
  RC.ray.copy(ray); RC.far = 5000; RC.camera = G.camera; let H = []; try { H = RC.intersectObjects(G.scene.children, true); } catch (e) { console.warn('kontrol ışın', e); } const C = cont();
  for (const h of H) {
    const o = h.object; if (noPick(o)) continue;
    if (o.isInstancedMesh && h.instanceId != null) { const b = instBox(o, h.instanceId, new T.Box3()); if (big(b) > 130 || flat(b)) return { ground: true, pt: h.point }; const L = [], c = b.getCenter(V3()), cx = c.x, cz = c.z, q = new T.Box3(), n = G.icN(o);   // gövde + yaprak gibi ayrı ağlardaki aynı eşya birlikte
      G.scene.traverseVisible(m => { if (!m.isInstancedMesh || (m !== o && (G.icN(m) !== n || noPick(m)))) return; if (h.instanceId >= G.icN(m)) return; instBox(m, h.instanceId, q); const e = q.getCenter(TV); if (m === o || Math.hypot(e.x - cx, e.z - cz) < Math.max(1.2, big(b) * .4)) { L.push({ m, i: h.instanceId }); b.union(q); } }); return { parts: L, box: b, pt: h.point }; }
    let r = o; BX.setFromObject(o); if (big(BX) > 46) { const g = pickIsl(o, h); if (g) return g; } if (big(BX) > 130 || flat(BX)) return { ground: true, pt: h.point }; const b = BX.clone(); while (r.parent && !C.has(r.parent)) { const p = r.parent; BX.setFromObject(p); if (big(BX) > 46) break; r = p; b.copy(BX); } if (r.userData.kmClone || b.isEmpty()) return { ground: true, pt: h.point }; return { parts: [{ o: r }], box: b, pt: h.point };
  }
  return null;
}
const obsIn = b => { const L = [], m = .7; for (const o of G.obstacles) { if (o.x > b.min.x - m && o.x < b.max.x + m && o.z > b.min.z - m && o.z < b.max.z + m && (o.hx || o.r || 0) <= (b.max.x - b.min.x) * .75 + 1.5) L.push(o); } return L; };
const isPlayerObj = h => h.parts.length === 1 && h.parts[0].o && ((G.npcs || []).some(n => n.holder === h.parts[0].o) || (G.inCity && (G.CITY.peds || []).some(n => n.holder === h.parts[0].o)));
function grabH(h) { for (const q of h.parts) { if (q.g) { const a = q.g.geometry.attributes.position.array; q.p0 = new Float32Array(q.L.length * 3); q.L.forEach((i, j) => { for (let k = 0; k < 3; k++) q.p0[j * 3 + k] = a[i * 3 + k]; }); } else if (q.o) { q.p0 = q.o.position.clone(); q.v0 = q.o.visible; q.s0 = q.o.scale.clone(); } else { q.M0 = new T.Matrix4(); q.m.getMatrixAt(q.i, q.M0); } } h.obs = obsIn(h.box).map(o => ({ o, x: o.x, z: o.z, pass: o.pass, h: o.h, top: o.top, y0: o.y0, tb: o.tb })); h.d = V3(); return h; }
function moveH(h, d) {   // d: dünyada kayma
  h.d.copy(d); for (const q of h.parts) { if (q.g) { const e = d.clone().applyMatrix3(new T.Matrix3().setFromMatrix4(new T.Matrix4().copy(q.g.matrixWorld).invert())), v = [e.x, e.y, e.z]; gSet(q, (a, i, j) => { for (let k = 0; k < 3; k++) a[i + k] = q.p0[j + k] + v[k]; }); } else if (q.o) { TV.copy(d); if (q.o.parent && q.o.parent !== G.scene) { const w = new T.Matrix3().setFromMatrix4(new T.Matrix4().copy(q.o.parent.matrixWorld).invert()); TV.applyMatrix3(w); } q.o.position.copy(q.p0).add(TV); if (!q.o.matrixAutoUpdate) q.o.updateMatrix(); } else { const M = q.M0.clone(); TV.copy(d).applyMatrix3(new T.Matrix3().setFromMatrix4(new T.Matrix4().copy(q.m.matrixWorld).invert())); M.elements[12] += TV.x; M.elements[13] += TV.y; M.elements[14] += TV.z; q.m.setMatrixAt(q.i, M); q.m.instanceMatrix.needsUpdate = true; } }
  for (const o of h.obs) { o.o.x = o.x + d.x; o.o.z = o.z + d.z; for (const k of ['h', 'top', 'y0', 'tb']) if (typeof o[k] === 'number' && Math.abs(o[k]) < 1e4) o.o[k] = o[k] + d.y; }
}
function hideH(h, on) {
  for (const q of h.parts) { if (q.g) gSet(q, (a, i, j) => { for (let k = 0; k < 3; k++) a[i + k] = on ? q.p0[k] : q.p0[j + k]; }); else if (q.o) { q.o.visible = !on && q.v0; q.o.userData.smashed = on || undefined; if (on) q.o.scale.multiplyScalar(1e-4); else q.o.scale.copy(q.s0); if (!q.o.matrixAutoUpdate) q.o.updateMatrix(); } else { const M = q.M0.clone(); if (on) M.scale(TV.set(1e-5, 1e-5, 1e-5)); q.m.setMatrixAt(q.i, M); q.m.instanceMatrix.needsUpdate = true; } }
  for (const o of h.obs) o.o.pass = on ? true : o.pass; if (!on) moveH(h, h.d); try { G.CULL && (G.CULL.t = 0); } catch (e) {}
}
function dropFx(b) { const c = b.getCenter(V3()), s = big(b); for (let i = 0; i < 30; i++) dust(rnd(b.min.x, b.max.x), b.min.y + rnd(0, 1) * Math.min(8, b.max.y - b.min.y), rnd(b.min.z, b.max.z), .5 + s * .08, 2, rnd(-4, 4), rnd(-4, 4), 0xb9a88a); return c; }
function findBy(m) { const r = new T.Ray(V3(...m.o), V3(...m.d)), h = pickObj(r); if (!h || h.ground) return null; const c = h.box.getCenter(V3()); return Math.hypot(c.x - m.c[0], c.z - m.c[2]) < Math.max(3, big(h.box) * .6) ? grabH(h) : null; }
const rayMsg = (r, h) => { const c = h.box.getCenter(V3()); return { o: r3(r.origin), d: [r.direction.x, r.direction.y, r.direction.z].map(v => +v.toFixed(5)), c: r3(c) }; };
function delAt(x, y) {
  const r = rayAt(x, y), h = pickObj(r); if (!h || h.ground) { msg('🧨 ' + tt('Zemin silinemez, bir yapıya ya da eşyaya dokun', 'The ground cannot be removed, tap a structure or item')); return; } const pl = isPlayerObj(h); if (pl) { msg('🧍 ' + tt('Bu bir kişi. ✋ ile tutabilir, 👊 ile ezebilirsin.', 'That is a person. Use ✋ or 👊.')); return; }
  const id = myId() + ':' + (++inkSeq), q = rayMsg(r, h); grabH(h); h.id = id; hideH(h, true); dropFx(h.box); snd('boom', { gain: .4 }); UND.push(h); out(Object.assign({ k: 'del', id }, q)); sub();
}
function undo(n = 1) {
  let c = 0; for (let i = UND.length - 1; i >= 0 && c < n; i--) { const h = UND[i]; if (!h.id.startsWith(myId() + ':')) continue; UND.splice(i, 1); if (h.moved) moveH(h, V3()); else hideH(h, false); out({ k: 'und', id: h.id }); c++; }
  if (c) { snd('magic', { gain: .4 }); msg(`↩️ ${c} ${tt('yapı geri geldi', 'restored')}`); } else msg(tt('Geri getirilecek bir şey yok', 'Nothing to restore')); sub();
}

/* =================== 📨 komutlar: gönderen de alanlar da aynı işi yapar =================== */
const RH = new Map();   // başkalarının dev eli
function act(m, f, mine) {
  const here = !m.a || m.a === G.curKey;
  switch (m.k) {
    case 'hold': meHold(m.p, f); break;
    case 'rel': meRel(m.v); break;
    case 'mk': try { const M = window.__meka, t = M.TYPES[m.ty]; if (t) { if (mpOn() && !mine) msg(`🤖 ${tt('Sana meka geliyor', 'A mecha is coming')}: ${t.ic} ${G.LANG === 'en' ? t.en : t.tr}`, 2.6); M.spawn(m.ty, clamp(+m.H || t.H, 12, 640), { offer: !t.enemy, enemy: !!t.enemy }); } } catch (e) { console.warn(e); } break;
    case 'gl': outTo(f, { k: 'lo', L: lookOf() }); break;
    case 'sl': lookSet(m.L); msg('🎭 ' + tt('Admin görünüşünü değiştirdi', 'The admin changed your look')); break;
    case 'rl': lookRnd(); break;
    case 'lc': lookCol(m.c); break;
    case 'lb': if (K.mine) lookSet(K.mine, true); break;
    case 'dmg': if (!G.dead) { G.damagePlayer(clamp(+m.d || 0, 0, 1e4), V3(0, 0, 0)); } break;
    case 'wx': G.WX.all = m.m !== 'clear' && m.m !== 'auto'; G.admWx(m.m); K.wx = m.m; dark(); break;
    case 'tm': if (Number.isFinite(+m.v)) G.admTime(+m.v); break;
    case 'def': defSet(m.id, m.d); break;
    case 'clx': cloneX(); break;
  }
  if (!here) return;
  switch (m.k) {
    case 'h': if (!mine) { if (m.off) { const q = RH.get(f); if (q) q.t = -1; } else { let q = RH.get(f); if (!q) { q = { h: newHand(), p: V3(m.p[0], m.p[1] + 40 * m.s, m.p[2]) }; G.scene.add(q.h.g); RH.set(f, q); } q.tp = V3(...m.p); q.ry = m.r; q.s = m.s; q.m = m.m; q.t = 1.5; } } break;
    case 'slam': slamFx(m.p, m.s, m.r, () => { const R = 1.7 * m.s + .5; if (near(m.p, R) >= 0) meCrush(m.d); if (mpOn()) for (const q of mps()) if (q.here && Math.hypot(q.pos.x - m.p[0], q.pos.z - m.p[2]) < R) SQM.set(q.p.av.body, { t: 1.25 }); for (const n of npcAll()) if (n.body && Math.hypot(n.holder.position.x - m.p[0], n.holder.position.z - m.p[2]) < R) SQM.set(n.body, { t: 1.6 }); }); break;
    case 'flick': flickFx(m.p, m.s, m.r, m.y || 0); break;
    case 'bolt': boltFx(m.p, m.s); if (m.d && near(m.p, 2.2 + 1.2 * m.s) >= 0 && !G.dead) { meRel([rnd(-5, 5), 13, rnd(-5, 5)]); G.damagePlayer(45, V3(0, 0, 0)); } break;
    case 'met': meteorFx(m.p, m.s, () => { const R = 9 * m.s, q = near(m.p, R); if (q >= 0 && !G.dead) { const dx = P().x - m.p[0], dz = P().z - m.p[2], l = Math.hypot(dx, dz) || 1, v = 26 * (1.2 - q / R); meRel([dx / l * v, 14, dz / l * v]); if (m.d) G.damagePlayer(60 * (1.2 - q / R), V3(0, 0, 0)); } for (const n of npcAll()) { const H = n.holder.position, dx = H.x - m.p[0], dz = H.z - m.p[2], l = Math.hypot(dx, dz) || 1; if (l < R) throwNpc(n, V3(dx / l * 20, 12, dz / l * 20)); } }); break;
    case 'ink': { const I = inkNew(m.id, m.c, clamp(+m.w || 1, .1, 30)); let l = null; for (let i = 0; i + 2 < m.p.length; i += 3) { l = [m.p[i], m.p[i + 1], m.p[i + 2]]; inkPt(I, l[0], l[2], l[1]); } if (l && !mine) penAt(f, l[0], l[1], l[2], clamp(m.w * .55, .5, 9), m.c); break; }
    case 'txt': writeText(m, f); break;
    case 'ix': if (m.id) { for (const id of [...INK.keys()]) if (id === m.id || id.startsWith(m.id + '.')) inkDel(id); for (let i = WR.length - 1; i >= 0; i--) if (WR[i].m.id === m.id) WR.splice(i, 1); } else { WR.length = 0; for (const id of [...INK.keys()]) inkDel(id); } break;
    case 'cl': { const id = m.id; clone(id, m.p, m.r); break; }
    case 'del': if (!mine) { const h = findBy(m); if (h) { h.id = m.id; h.own = false; hideH(h, true); dropFx(h.box); UND.unshift(h); } } break;
    case 'mv': if (!mine) { const h = findBy(m); if (h) { h.id = m.id; h.moved = true; moveH(h, V3(...m.v)); UND.unshift(h); } } break;
    case 'und': { const i = UND.findIndex(h => h.id === m.id); if (i >= 0) { const h = UND.splice(i, 1)[0]; if (h.moved) moveH(h, V3()); else hideH(h, false); } break; }
  }
}
function dark() { const e = $('kmDark'); if (!e) return; const hub = G.curKey === 'hub' || G.inMaker; e.style.opacity = !G.WX.all || hub ? 0 : ({ rain: .22, storm: .42, snow: .06, fog: .12 })[K.wx] || 0; e.style.background = K.wx === 'fog' || K.wx === 'snow' ? '#dfe7ee' : '#0d1420'; }

/* =================== 🧍 kişi komutları =================== */
const cmd = (t, c, a) => { if (t.k === 'me') G.mpAdmCmd({ c, a: a || {}, f: myId() }, true); else if (t.k === 'mp') G.mpAdm(t.id, c, a); else if (t.k === 'all') for (const q of mps()) G.mpAdm(q.id, c, a); };
const kmTo = (t, m) => { if (t.k === 'me') act(m, myId(), true); else if (t.k === 'mp') outTo(t.id, m); else if (t.k === 'all') for (const q of mps()) outTo(q.id, m); };
const each = (t, fn) => { if (t.k === 'all') for (const q of mps()) fn(q); else fn(t); };
const TG = {};   // açık / kapalı tutulanlar
const CMD = [   // [id, simge, tr, en, kimler (e: ben, m: arkadaş, n: köylü, h: herkes), iş]
  ['enter', '🎮', 'İçine gir ve yönet', 'Enter and control', 'emn', t => enterP(t)],
  ['follow', '👁️', 'Takip et', 'Follow', 'emn', t => { K.follow = K.follow ? null : t; msg(K.follow ? '👁️ ' + t.n : tt('Takip bitti', 'Stopped following')); }],
  ['cam', '🎥', 'Yanına uç', 'Fly there', 'emn', t => flyTo(t.pos, Math.max(16, 9 * t.s))],
  ['hand', '✋', 'Dev elle tut', 'Grab by hand', 'emn', t => { setTool('el'); sheet(''); flyTo(t.pos, Math.min(K.d, 70)); setTimeout(() => { const q = fresh(t); if (q && q.pos) grabStart({ who: q }, q.pos.x, q.pos.z, true); }, 350); }],
  ['crush', '👊', 'Ez', 'Crush', 'emnh', t => each(t, q => q.pos && q.here !== false && slam(q.pos))],
  ['flick', '👉', 'Parmakla fırlat', 'Flick away', 'emnh', t => each(t, q => q.pos && q.here !== false && flick(q, rnd(0, 6.28), 1))],
  ['launch', '🚀', 'Havaya uçur', 'Launch up', 'emnh', t => { if (t.k === 'npc') throwNpc(t.npc, V3(rnd(-6, 6), 32, rnd(-6, 6))); else each(t, q => kmTo(q, { k: 'rel', v: [rnd(-6, 6), 34, rnd(-6, 6)] })); }],
  ['run', '🏃', 'Bir yere koştur', 'Run to a spot', 'em', t => aim('run', t, '🏃 ' + tt('Nereye koşsun? Yere dokun.', 'Tap where to run.'))],
  ['tp', '✨', 'Işınla', 'Teleport', 'emnh', t => aim('tp', t, '✨ ' + tt('Nereye ışınlansın? Yere dokun.', 'Tap where to teleport.'))],
  ['mech', '🤖', 'Meka çağır', 'Summon mecha', 'emh', t => { sheet('mek'); }],
  ['lock', '🧊', 'Dondur / çöz', 'Freeze / unfreeze', 'mh', t => { const on = TG['l' + t.id] = !TG['l' + t.id]; cmd(t, 'lock', { on }); msg((on ? '🧊 ' : '🔥 ') + t.n); }],
  ['kill', '💀', 'Öldür', 'Kill', 'emh', t => cmd(t, 'kill')],
  ['heal', '❤️', 'Dirilt / can doldur', 'Revive / heal', 'emh', t => cmd(t, 'heal')],
  ['bolt', '⚡', 'Şimşek düşür', 'Strike lightning', 'emnh', t => each(t, q => { if (q.pos && q.here !== false) both({ k: 'bolt', p: r3(q.pos), s: boltS(), d: K.kill ? 1 : 0 }); })],
  ['copy', '🪞', 'Görünüşünü kopyala', 'Copy their look', 'm', t => { K.askL = t.id; outTo(t.id, { k: 'gl' }); }],
  ['mine', '↩️', 'Eski görünüşüme dön', 'My old look back', 'e', () => { if (K.mine) lookSet(K.mine, true); else msg(tt('Zaten kendi görünüşündesin', 'Already your own look')); }],
  ['give', '🎭', 'Bana benzet', 'Make them look like me', 'mh', t => kmTo(t, { k: 'sl', L: lookOf() })],
  ['rlook', '🎲', 'Rastgele görünüş', 'Random look', 'emh', t => kmTo(t, { k: 'rl' })],
  ['back', '↩️', 'Eski haline döndür', 'Restore their look', 'mh', t => kmTo(t, { k: 'lb' })],
  ['clone', '🧬', 'Kopyasını çıkar', 'Make a clone', 'em', t => { const a = rnd(0, 6.28), p = [r2(t.pos.x + Math.cos(a) * 2 * t.s), 0, r2(t.pos.z + Math.sin(a) * 2 * t.s)]; p[1] = r2(gnd(p[0], p[2], t.pos.y + 1)); both({ k: 'cl', id: t.id, p, r: r2(rnd(0, 6.28)) }); }],
  ['clonex', '🧹', 'Kopyaları sil', 'Remove clones', 'emh', () => both({ k: 'clx' })],
  ['coins', '🪙', '100 para ver', 'Give 100 coins', 'mh', t => cmd(t, 'x', { k: 'coins' })],
  ['item', '🎁', 'Eşya ver', 'Give an item', 'emh', t => cmd(t, 'item', {})],
];
const DEFL = [['fat', '🎈', 'Şişko', 'Fat'], ['long', '🦒', 'Upuzun', 'Tall'], ['thin', '📄', 'Kâğıt gibi', 'Paper'], ['short', '🥞', 'Basık', 'Squashed'], ['wide', '↔️', 'Geniş', 'Wide'], ['up', '🙃', 'Baş aşağı', 'Upside down'], ['jelly', '🍮', 'Jöle', 'Jelly'], ['bend', '🌊', 'Sallanan', 'Swaying'], ['rnd', '🎲', 'Rastgele', 'Random'], ['', '✅', 'Düzelt', 'Fix']];
const SIZES = [[.3, '🐜', 'Minik', 'Tiny'], [1, '📏', 'Normal', 'Normal'], [2.2, '💪', '2×', '2×'], [8, '🦖', 'Dev', 'Giant'], [25, '🗻', 'Çok dev', 'Huge']];
const KC = { me: 'e', mp: 'm', npc: 'n', all: 'h' };
function deform(t, k) { const d = k === 'rnd' ? rndDef() : k; if (t.k === 'npc') defSet(t.npc, d); else each(t, q => both({ k: 'def', id: q.id, d })); snd('pop'); }
function sizeP(t, v) { if (t.k === 'npc') { t.npc.holder.scale.setScalar(v); return; } cmd(t, 'size', { v }); }
function charP(t, c) { if (t.k === 'me') { if (!K.mine) K.mine = lookOf(); charSet(c); } else cmd(t, 'x', { k: 'char', v: c }); }
function enterP(t) {   // karakterinin içine gir: kontrol modu kapanır, üstte "geri dön" düğmesi kalır
  exit(true); K.in = t; $('kmBack').style.display = 'block'; $('kmBack').textContent = `🎮 ${tt('Kontrol moduna dön', 'Back to control mode')}`;
  if (t.k === 'mp') G.mpCtlStart(t.id); else if (t.k === 'npc') { const z = G.BODYSZ.v; if (G.npcHumanOf(t.npc)) { G.possStart(t.npc); const S = G.POSS; if (S.n) { S.size = z; S.dwarf = false; if (S.rider) { G.scene.remove(S.rider); S.rider = null; } } } else P().set(t.pos.x + 1.2, t.pos.y, t.pos.z); }
}
function backIn() { const t = K.in; K.in = null; $('kmBack').style.display = 'none'; try { if (t && t.k === 'mp' && G.MP.ctlTgt) G.mpCtlStop(); if (G.POSS && G.POSS.n) G.possEnd(true); } catch (e) {} enter(); }

/* =================== ✋ tut / taşı / at =================== */
function groundRay(x, y) {   // parmağın altındaki yer
  const r = rayAt(x, y), o = r.origin, d = r.direction; let t = 0, py = 0; for (let i = 0; i < 420; i++) { const X = o.x + d.x * t, Y = o.y + d.y * t, Z = o.z + d.z * t, g = gnd(X, Z, Y + .2); if (Y <= g + .02) { let a = py, b = t; for (let k = 0; k < 9; k++) { const c = (a + b) / 2, yy = o.y + d.y * c; if (yy <= gnd(o.x + d.x * c, o.z + d.z * c, yy + .2)) b = c; else a = c; } return V3(o.x + d.x * b, gnd(o.x + d.x * b, o.z + d.z * b, o.y + d.y * b + .4), o.z + d.z * b); } py = t; t += Math.max(.35, Math.min((Y - g) * .55, 60)); if (t > 6000) break; } return null;
}
function grabStart(t, x, z, sticky) {
  if (K.g) grabEnd(true); const s = handS(), pos = t.who ? t.who.pos : t.h.box.getCenter(V3()), y = t.who ? t.who.pos.y : t.h.box.min.y, sz = t.who ? 1.6 * t.who.s : Math.min(9 * s, t.h.box.max.y - t.h.box.min.y); if (t.h) grabH(t.h);
  K.g = { t, ph: 'go', k: 0, s, sz, y0: y, f: V3(pos.x, y, pos.z), w: V3(pos.x, y, pos.z), sticky: !!sticky, tr: [], ry: K.yaw, last: 0, lift: 0 }; if (!K.H) { K.H = newHand(); G.scene.add(K.H.g); } K.H.g.visible = true; K.H.vis = 1; snd('boost', { gain: .35 }); sub();
}
function grabMove(x, y) { const g = K.g; if (!g) return; const q = groundRay(x, y); if (!q) return; g.w.set(q.x, q.y, q.z); g.lift = 2.4 * g.s; const n = now(); g.tr.push([n, q.x, q.z]); while (g.tr.length > 2 && n - g.tr[0][0] > .14) g.tr.shift(); }
function setT(g, p) {   // tutulanı p'ye (ayak noktası) koy
  const t = g.t; if (t.who) { const w = t.who; if (w.k === 'me') meHold(r3(p), myId()); else if (w.k === 'npc') { const n = w.npc; n.kmSt = n.kmSt || n.state || 'idle'; n.state = 'held'; n.holder.position.copy(p); } else { if (now() - g.last > .066) { g.last = now(); outTo(w.id, { k: 'hold', p: r3(p) }); } const a = w.p.av; if (a) a.holder.position.copy(p); } }
  else { const c = t.h.box; moveH(t.h, TV2.set(p.x - (c.min.x + c.max.x) / 2, p.y - c.min.y, p.z - (c.min.z + c.max.z) / 2).clone()); }
}
function grabEnd(quick) {
  const g = K.g; if (!g) return; K.g = null; const a = g.tr[0], b = g.tr[g.tr.length - 1]; let vx = 0, vz = 0; if (!quick && a && b && b[0] - a[0] > .02 && now() - b[0] < .12) { vx = (b[1] - a[1]) / (b[0] - a[0]); vz = (b[2] - a[2]) / (b[0] - a[0]); } let l = Math.hypot(vx, vz); if (l < 9) vx = vz = l = 0; else { const m = Math.min(95, l) / l; vx *= m; vz *= m; l *= m; }
  const v = [r2(vx), l ? r2(7 + l * .22) : 0, r2(vz)], t = g.t; if (t.who) { const w = t.who; if (w.k === 'me') meRel(v); else if (w.k === 'npc') throwNpc(w.npc, V3(...v)); else outTo(w.id, { k: 'rel', v }); }
  else { const h = t.h, c = h.box, mx = (c.min.x + c.max.x) / 2, mz = (c.min.z + c.max.z) / 2, fin = p => { h.moved = true; h.id = myId() + ':' + (++inkSeq); UND.push(h); out(Object.assign({ k: 'mv', id: h.id, v: r3(h.d) }, h.rm)); snd('hit', { gain: .4 }); for (let i = 0; i < 12; i++) dust(p.x, p.y + .2, p.z, 1 + big(c) * .1, 1.5, rnd(-3, 3), rnd(-3, 3)); }; body({ key: h, p: g.f.clone(), v: V3(...v), soft: false, set: p => moveH(h, V3(p.x - mx, p.y - c.min.y, p.z - mz)), end: fin }); }
  if (l) snd('uproot', { throw: true }); g.end = 0; K.gx = g; out({ k: 'h', off: 1 }); sub();
}
function handTick(dt) {
  const H = K.H, g = K.g; if (g) {
    g.k += dt; const w = g.t.who ? fresh(g.t.who) : null; if (g.t.who && (!w || (w.k === 'mp' && !w.here))) { grabEnd(true); return; } if (w && w.k === 'mp') g.t.who = w;
    if (g.ph === 'go') { const k = Math.min(1, g.k / .3), e = 1 - Math.pow(1 - k, 2); if (w && w.k !== 'me') g.f.copy(w.pos); g.py = g.f.y + g.sz * .82 + (1 - e) * 40 * g.s; putHand(H, g.f.x, g.py, g.f.z, g.ry, g.s); pose(H, k > .75 ? 'grab' : 'open', .3); if (k >= 1) { g.ph = 'hold'; snd('grab'); if (g.t.who && g.t.who.k === 'mp') g.last = 0; if (g.drop) { grabEnd(); return; } } }
    else { const a = 1 - Math.exp(-13 * dt); g.f.x += (g.w.x - g.f.x) * a; g.f.z += (g.w.z - g.f.z) * a; g.f.y += (g.w.y + g.lift - g.f.y) * a; setT(g, g.f); if (g.dropW && Math.hypot(g.w.x - g.f.x, g.w.z - g.f.z) < .25 * g.s + .2) { g.tr.length = 0; grabEnd(); return; } putHand(H, g.f.x, g.f.y + g.sz * .82, g.f.z, g.ry, g.s); pose(H, 'grab', .4); }
    K.ht = (K.ht || 0) - dt; if (K.ht <= 0) { K.ht = .08; out({ k: 'h', p: [r2(g.f.x), r2(g.ph === 'go' ? g.py : g.f.y + g.sz * .82), r2(g.f.z)], r: r2(g.ry), s: r2(g.s), m: g.ph === 'go' ? 'open' : 'grab' }); }
  } else if (H && H.g.visible) { H.vis -= dt * 1.6; pose(H, 'open', .3); H.g.position.y += dt * 90 * H.g.scale.x * (1.3 - H.vis); if (H.vis <= 0) H.g.visible = false; }
  for (const [f, q] of RH) { q.t -= dt; const up = q.t < 0; q.p.lerp(TV.set(q.tp.x, q.tp.y + (up ? 60 * q.s : 0), q.tp.z), 1 - Math.exp(-(up ? 3 : 14) * dt)); putHand(q.h, q.p.x, q.p.y, q.p.z, q.ry, q.s); pose(q.h, up ? 'open' : q.m === 'grab' ? 'grab' : 'open', .35); if (q.t < -1.4) { G.scene.remove(q.h.g); RH.delete(f); } }
}
const boltS = () => clamp(K.d / 60, .8, 7);
function slam(p) { both({ k: 'slam', p: r3(p), s: r2(handS()), r: r2(K.yaw), d: K.kill ? 1 : 0 }); }
function flick(t, ry, pw) {   // ry: uçacağı yön (dünya açısı, sin/cos)
  const p = t.pos.clone(), s = handS(), v = [r2(Math.sin(ry) * 62 * pw), r2(20 + 12 * pw), r2(Math.cos(ry) * 62 * pw)]; both({ k: 'flick', p: r3(p), s: r2(s), r: r2(ry + PI), y: r2(K.yaw) });
  setTimeout(() => { const q = fresh(t); if (!q) return; if (q.k === 'npc') throwNpc(q.npc, V3(...v)); else kmTo(q, { k: 'rel', v }); }, 480);
}

/* =================== 🧰 araçlar =================== */
const TOOLS = [['sec', '👆', 'Seç', 'Select'], ['el', '✋', 'Dev el', 'Hand'], ['ez', '👊', 'Ez', 'Crush'], ['fis', '👉', 'Fırlat', 'Flick'], ['kal', '🖊️', 'Kalem', 'Pen'], ['sim', '⚡', 'Şimşek', 'Bolt'], ['hav', '🌦️', 'Hava', 'Weather'], ['met', '☄️', 'Meteor', 'Meteor'], ['sil', '🧨', 'Yapı sil', 'Remove'], ['koy', '🏗️', 'Yapı koy', 'Build'], ['top', '🧲', 'Topla', 'Gather']];
const HINT = {
  sec: ['Birine dokun: menüsü açılır · sürükle: gez · iki parmak: yaklaş, döndür', 'Tap a person for the menu · drag to move · pinch to zoom, rotate'], el: ['Kişiyi, arabayı, ağacı, evi tut ve sürükle; hızlı bırakırsan fırlar', 'Grab a person, car, tree or house and drag; release fast to throw'],
  ez: ['Dokunduğun yere gökten dev yumruk iner', 'A giant fist drops where you tap'], fis: ['Kişinin üstünden, uçacağı yöne doğru sürükle', 'Swipe from the person toward where they should fly'], kal: ['Yere çiz. Gezmek için iki parmak kullan.', 'Draw on the ground. Use two fingers to move.'],
  sim: ['Dokunduğun yere şimşek çakar', 'Lightning strikes where you tap'], met: ['Dokunduğun yere meteor düşer', 'A meteor lands where you tap'], sil: ['Yapıya ya da eşyaya dokun: silinir', 'Tap a structure or item to remove it'], koy: ['Listeden seç, sonra yere dokun', 'Pick from the list, then tap the ground'], top: ['Dokunduğun yere herkes gelir', 'Everyone comes where you tap'], hav: ['Bütün dünyanın havası', 'Weather for the whole world'], aim: ['Yere dokun', 'Tap the ground'] };
function setTool(k) { if (document.activeElement && document.activeElement.id === 'kmTxt') document.activeElement.blur(); K.tool = k; K.aim = null; if (K.g && k !== 'el') grabEnd(true); sheet(k === 'koy' ? 'koy' : ''); bar(); sub(); }
function aim(k, t, s) { K.aim = { k, t }; sheet(''); msg(s, 2.4); sub(); }
function tapAt(x, y) {
  if (K.aim) { const q = groundRay(x, y), a = K.aim; if (!q) return; K.aim = null; const p = r3(q); if (a.k === 'run') { if (a.t.k === 'me') { K.run = true; runSync(); G.mpxRun({ k: 'run', p }, myId()); } else cmd(a.t, 'x', { k: 'run', p }); } else if (a.t.k === 'npc') { a.t.npc.holder.position.copy(q); } else { let i = 0; each(a.t, w => cmd(w, 'tp', { k: G.curKey, p: [r2(p[0] + (i ? Math.cos(i) * 1.6 : 0)), p[1], r2(p[2] + (i ? Math.sin(i++) * 1.6 : (i++, 0)))] })); } ring(p, 2, 0x9be7ff); snd('magic', { gain: .4 }); sub(); return; }
  const t = K.tool; if (t === 'sec') { const q = pickP(x, y); if (q) { K.sel = q; sheet('kisi'); } else if (K.sheet) sheet(''); return; }
  if (t === 'sil') { delAt(x, y); return; } if (t === 'hav') return; const w = (t === 'ez' || t === 'sim') && pickP(x, y, 34), q = w && w.pos ? w.pos.clone() : groundRay(x, y); if (!q) return; const p = r3(q);
  if (t === 'ez') slam(q); else if (t === 'sim') both({ k: 'bolt', p, s: r2(boltS()), d: K.kill ? 1 : 0 }); else if (t === 'met') both({ k: 'met', p, s: r2(clamp(K.d / 80, .8, 5)), d: K.kill ? 1 : 0 });
  else if (t === 'kal') { if (!K.pen.txt.trim()) return; const id = myId() + ':t' + (++inkSeq); (K.inks = K.inks || []).push(id); const s = K.pen.txt.trim().slice(0, 40), h = textH(s); both({ k: 'txt', id, s, p, r: r2(K.yaw), h: r2(h), c: K.pen.c, w: r2(h * .13 * Math.sqrt(K.pen.w)) }); }
  else if (t === 'koy') place(q); else if (t === 'top') { let i = 1; for (const o of mps()) { const a = i++ * .9, R = 1.8 + i * .22; cmd(o, 'tp', { k: G.curKey, p: [r2(p[0] + Math.cos(a) * R), p[1], r2(p[2] + Math.sin(a) * R)] }); } const N = npcAll().sort((a, b) => a.holder.position.distanceToSquared(q) - b.holder.position.distanceToSquared(q)).slice(0, 14); N.forEach(n => { const a = i++ * .9, R = 1.8 + i * .22, X = p[0] + Math.cos(a) * R, Z = p[2] + Math.sin(a) * R; n.holder.position.set(X, gnd(X, Z, p[1] + 1), Z); n.holder.rotation.y = n.facing = Math.atan2(p[0] - X, p[2] - Z); }); ring(p, 5, 0xffe066); snd('magic'); msg(`🧲 ${mps().length + N.length} ${tt('kişi toplandı', 'gathered')}`); }
}
const textH = s => { const h = clamp(K.d * .13, 2.5, 150) * (K.pen.h / 10), L = layout(s, 6); let a = 1e9, b = -1e9; for (const q of L) for (const [x] of q) { a = Math.min(a, x); b = Math.max(b, x); } return Math.min(h, .86 * 2 * K.d * Math.tan(G.camera.fov * PI / 360) * innerWidth / innerHeight * 6 / Math.max(6, b - a)); };   // ekrana sığacak boy
async function place(q) {
  const I = window.__ins, id = K.place; if (!I) return; if (!id) { msg('🏗️ ' + tt('Önce listeden bir şey seç', 'Pick something first')); sheet('koy'); return; } if (I.MON[id]) { const m = I.monAdd(id, q.x, q.y, q.z); if (m) { snd('monster', { gain: .7 }); for (let i = 0; i < 20; i++) dust(q.x, q.y + .5, q.z, 1.2, 2, rnd(-4, 4), rnd(-4, 4)); } return; }
  if (id.startsWith('y:') && I.PL && !I.defOf(id)) await I.packLoad(); const d = I.defOf(id, 0); if (!d) return; let x = q.x, z = q.z; if (d.snap) { x = Math.round(x / 4) * 4 + (d.snap === 4 ? 2 : 0); z = Math.round(z / 4) * 4 + (d.snap === 4 ? 2 : 0); } const o = { t: id, x: r2(x), y: r2(q.y), z: r2(z), r: Math.round((K.prot * PI / 180) * 1e4) / 1e4, s: K.psc, p: 0 }; if (I.placeObj(o)) { snd('hit', { gain: .5 }); for (let i = 0; i < 16; i++) dust(x + rnd(-2, 2), q.y + .2, z + rnd(-2, 2), .8, 1.6, 0, 0, 0xb9a88a); }
}
// kalemle çizim
function inkStart(x, y) { const q = groundRay(x, y); if (!q) return; const id = myId() + ':i' + (++inkSeq), w = r2(penW()); (K.inks = K.inks || []).push(id); K.draw = { id, w, q: [], t: 0, y: q.y, c: K.pen.c }; inkMove(x, y); }
const penW = () => clamp(K.d / 60, .5, 9) * K.pen.w;
function inkMove(x, y) { const D = K.draw, q = groundRay(x, y); if (!D || !q) return; const L = D.last, st = D.w * .3, n = L ? Math.min(40, Math.max(1, Math.floor(Math.hypot(q.x - L.x, q.z - L.z) / st))) : 1; if (L && Math.hypot(q.x - L.x, q.z - L.z) < st) return; for (let i = 1; i <= n; i++) { const k = i / n, X = L ? L.x + (q.x - L.x) * k : q.x, Z = L ? L.z + (q.z - L.z) * k : q.z, Y = L ? L.y + (q.y - L.y) * k : q.y; D.q.push(r2(X), r2(Y), r2(Z)); inkPt(inkNew(D.id, D.c, D.w), X, Z, Y); } D.last = q.clone(); penAt('ben', q.x, q.y, q.z, clamp(D.w * .55, .5, 9), D.c); inkOut(); }
function inkOut(f) { const D = K.draw; if (!D || !D.q.length || (!f && now() - D.t < .1)) return; D.t = now(); out({ k: 'ink', id: D.id, c: D.c, w: D.w, p: D.q.splice(0) }); }
function inkUndo() { const id = (K.inks || []).pop(); if (!id) { msg(tt('Silinecek yazın yok', 'Nothing to erase')); return; } both({ k: 'ix', id }); }

/* =================== 🎥 kamera ve dokunuş =================== */
function roofAt() {   // mağara / kapalı yer: kamera tavanın altında kalır
  K.roof = 0; const A = G.AREAS[G.curKey], L = []; if (G.curKey === 'hub' || G.curKey === 'city') return; try { for (const [x, z] of [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]]) { const k = A && A.box ? .15 : 1; RC.set(V3(P().x + x * k, P().y + 2, P().z + z * k), V3(0, 1, 0)); RC.far = 260; RC.camera = G.camera; const h = RC.intersectObjects(G.scene.children, true).find(q => !noPick(q.object) && (A && A.box || big(BX.setFromObject(q.object)) > 110)); if (h) L.push(h.distance + 2); } } catch (e) {} if (L.length >= 4) K.roof = Math.max(2.4, L.sort((a, b) => a - b)[0] * .82);
}
function flyTo(p, d) { K.fly = { x: p.x, z: p.z, y: p.y, d: d || K.d, t: 0, x0: K.tx, z0: K.tz, y0: K.ty, d0: K.d }; }
const areaR = () => { const A = G.AREAS[G.curKey]; return A ? { cx: A.cx, cz: A.cz, r: clamp(A.r || 260, 30, 900) } : { cx: P().x, cz: P().z, r: 200 }; };
function whole() { const A = areaR(); K.follow = null; K.fly = { x: A.cx, z: A.cz, y: 0, d: Math.min(2400, A.r * 1.1 / Math.tan(G.camera.fov * PI / 360) / Math.min(1, innerWidth / innerHeight)), t: 0, x0: K.tx, z0: K.tz, y0: K.ty, d0: K.d }; K.pitch = 1.2; }
function camTick(dt) {
  if (!K.on) return; const k = K.keys, sp = K.d * .9 * dt, kx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), kz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); if (kx || kz) { K.fly = null; K.follow = null; K.tx += (Math.cos(K.yaw) * kx - Math.sin(K.yaw) * kz) * sp; K.tz += (-Math.sin(K.yaw) * kx - Math.cos(K.yaw) * kz) * sp; } K.yaw += ((k.KeyQ ? 1 : 0) - (k.KeyE ? 1 : 0)) * 1.6 * dt; if (K.rot) K.yaw += K.rot * 1.5 * dt; if (K.zm) K.d = clamp(K.d * Math.exp(K.zm * 1.5 * dt), 5, 2400); if (K.tl) K.pitch = clamp(K.pitch + K.tl * dt, .12, 1.5);
  if (K.fly) { const F = K.fly; F.t = Math.min(1, F.t + dt / .7); const e = F.t * F.t * (3 - 2 * F.t); K.tx = F.x0 + (F.x - F.x0) * e; K.tz = F.z0 + (F.z - F.z0) * e; K.ty = F.y0 + (F.y - F.y0) * e; K.d = F.d0 + (F.d - F.d0) * e; if (F.t >= 1) K.fly = null; }
  else { const t = K.follow && fresh(K.follow); if (t && t.pos) { K.tx += (t.pos.x - K.tx) * .2; K.tz += (t.pos.z - K.tz) * .2; } const g = gnd(K.tx, K.tz, K.ty + 6); K.ty += (g - K.ty) * Math.min(1, dt * 4); }
  if (K.roof) K.d = Math.min(K.d, K.roof * 5); const pt = K.roof ? Math.min(K.pitch, Math.asin(Math.min(1, K.roof / K.d))) : K.pitch, c = G.camera, cp = Math.cos(pt), x = K.tx + Math.sin(K.yaw) * cp * K.d, z = K.tz + Math.cos(K.yaw) * cp * K.d; let y = K.ty + Math.sin(pt) * K.d; y = Math.max(y, gnd(x, z, y + 1) + .8); c.position.set(x, y, z); c.lookAt(K.tx, K.ty + 1, K.tz);
  const nr = clamp(K.d * .02, .1, 6), fr = K.d * 5 + 3200; if (c.near !== nr || c.far !== fr) { c.near = nr; c.far = fr; c.updateProjectionMatrix(); } c.updateMatrixWorld(); const f = G.scene.fog; if (f) { f.near = 9e4; f.far = 1.8e5; } marks();
}
function pan(dx, dy) { K.fly = null; K.follow = null; const w = 2 * K.d * Math.tan(G.camera.fov * PI / 360) / innerHeight, a = -dx * w, b = -dy * w / Math.max(.35, Math.sin(K.pitch)); K.tx += Math.cos(K.yaw) * a + Math.sin(K.yaw) * b; K.tz += -Math.sin(K.yaw) * a + Math.cos(K.yaw) * b; }
const PT = new Map(); let G1 = null, A1 = null;   // G1: iki parmak · A1: tek parmak işi
function dn(e) {
  PT.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv().setPointerCapture(e.pointerId); } catch (x) {}
  if (PT.size === 2) { if (A1 && A1.m === 'ink') { inkOut(true); if (now() - A1.t < .25 && K.draw) { both({ k: 'ix', id: K.draw.id }); K.inks.pop(); } K.draw = null; } if (A1 && A1.m === 'grab' && K.g) K.g.sticky = true; A1 = { m: 'no' }; const [a, b] = [...PT.values()]; G1 = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; return; }
  if (PT.size > 2) return; const x = e.clientX, y = e.clientY, A = A1 = { x, y, lx: x, ly: y, t: now(), m: '', id: e.pointerId };
  if (e.button === 2 || e.button === 1) { A.m = 'rot'; return; } if (K.aim) return;
  if (K.tool === 'el') { if (K.g) { A.m = 'grab'; K.g.sticky = false; grabMove(x, y); return; } const q = pickP(x, y); if (q) { grabStart({ who: q }, x, y); A.m = 'grab'; return; } const r = rayAt(x, y), h = pickObj(r); if (h && !h.ground && big(h.box) < 60) { const n = isPlayerObj(h); if (!n) { h.rm = rayMsg(r, h); grabStart({ h }, x, y); A.m = 'grab'; } } return; }
  if (K.tool === 'fis') { const q = pickP(x, y, 60); if (q) { A.m = 'fis'; A.w = q; } return; }
  if (K.tool === 'kal' && !K.pen.txt.trim()) { A.m = 'ink'; inkStart(x, y); }
}
function mv(e) {
  const p = PT.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
  if (PT.size === 2 && G1) { const [a, b] = [...PT.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, an = Math.atan2(b.y - a.y, b.x - a.x), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; let da = an - G1.a; da = Math.atan2(Math.sin(da), Math.cos(da)); K.fly = null; K.d = clamp(K.d * G1.d / d, 5, 2400); K.yaw += da; pan(cx - G1.cx, cy - G1.cy); G1 = { d, a: an, cx, cy }; return; }
  const A = A1; if (!A || A.id !== e.pointerId) return; const x = e.clientX, y = e.clientY, dx = x - A.lx, dy = y - A.ly; A.lx = x; A.ly = y; if (!A.mov && Math.hypot(x - A.x, y - A.y) > 8) A.mov = true;
  if (A.m === 'rot') { K.fly = null; K.yaw -= dx * .006; K.pitch = clamp(K.pitch + dy * .005, .12, 1.5); } else if (A.m === 'grab') { if (A.mov) grabMove(x, y); } else if (A.m === 'ink') inkMove(x, y); else if (A.m === '' && A.mov) pan(dx, dy);
}
function up(e) {
  PT.delete(e.pointerId); if (PT.size < 2) G1 = null; const A = A1; if (!A || (A.id !== undefined && A.id !== e.pointerId)) return; if (PT.size) return; A1 = null; const x = e.clientX, y = e.clientY;
  if (A.m === 'grab') { if (!K.g) return; if (!A.mov && now() - A.t < .4 && !A.again) { if (K.g.placed) K.g.dropW = true; else { K.g.placed = true; K.g.sticky = true; msg('✋ ' + tt('Tutuyorsun: sürükle ya da bırakacağın yere dokun', 'Holding: drag, or tap where to drop')); } return; } if (K.g.ph === 'go') { K.g.drop = true; return; } grabEnd(); return; }
  if (A.m === 'ink') { inkOut(true); K.draw = null; return; } if (A.m === 'fis') { const dx = x - A.x, dy = y - A.y, l = Math.hypot(dx, dy), c = Math.cos(K.yaw), s = Math.sin(K.yaw); let ry; if (l > 14) { const a = dx / l, b = dy / l; ry = Math.atan2(c * a + s * b, -s * a + c * b); } else ry = K.yaw + PI; flick(A.w, ry, clamp(l / 150, .55, 1.7)); return; }
  if (A.m === '' && !A.mov) tapAt(x, y);
}
const onCv = e => K.on && e.target === cv(), eat = e => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
addEventListener('pointerdown', e => { if (onCv(e)) { eat(e); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); dn(e); } }, true);
addEventListener('pointermove', e => { if (K.on && PT.has(e.pointerId)) { eat(e); mv(e); } }, true);
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (K.on && PT.has(e.pointerId)) { eat(e); up(e); } }, true);
for (const n of ['mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'contextmenu', 'dblclick']) addEventListener(n, e => { if (onCv(e)) eat(e); }, { capture: true, passive: false });
addEventListener('mousemove', e => { if (K.on) e.stopImmediatePropagation(); }, true);
addEventListener('wheel', e => { if (!onCv(e)) return; eat(e); K.fly = null; K.d = clamp(K.d * Math.exp(Math.sign(e.deltaY) * .13), 5, 2400); }, { capture: true, passive: false });
addEventListener('keydown', e => { if (!K.on || (e.target.matches && e.target.matches('input,textarea,select'))) return; if (e.code === 'Escape') { eat(e); if (K.aim) { K.aim = null; sub(); } else if (K.sheet) sheet(''); else exit(); return; } K.keys[e.code] = true; eat(e); }, true);
addEventListener('keyup', e => { if (!K.on) return; K.keys[e.code] = false; if (!(e.target.matches && e.target.matches('input,textarea,select'))) e.stopImmediatePropagation(); }, true);

/* =================== 🖥️ arayüz =================== */
document.head.insertAdjacentHTML('beforeend', `<style>
body.kmOn>*:not(canvas):not(script):not(style):not(.kmx):not(#admin):not(#mpAdm):not(#mpNotes):not(#msg):not(#mpVote):not(#mpAsk):not(#mpAnn):not(#mpMap):not(#mpMapPop):not(#mpChat):not(#mechPick):not(#loadScr):not(#sftErrBox):not(#sftCrash):not(#kmFl):not(#kmDark):not(#mpCard):not(#olm){display:none!important}
body.kmOn #admin{z-index:92}body.kmOn #mpAdm{z-index:93}body.kmOn #msg{z-index:95}body.kmOn #mpNotes{z-index:94}body.kmOn canvas{touch-action:none}body.kmOn #olm{display:none!important}
.kmx{font-family:system-ui,sans-serif;color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}.kmx button{font:600 13px system-ui,sans-serif;color:#fff;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.09);border-radius:12px;padding:9px 11px;cursor:pointer;touch-action:manipulation}.kmx button.on:not(.cl){background:linear-gradient(135deg,#f51a0a,#d81b60)!important;border-color:#e5332a!important}.kmx button:active{transform:scale(.96)}
#kmTop{position:fixed;left:0;right:0;top:0;z-index:80;display:none;gap:6px;align-items:center;padding:calc(7px + env(safe-area-inset-top)) 8px 7px;background:linear-gradient(rgba(8,12,24,.85),rgba(8,12,24,0));pointer-events:none}#kmTop>*{pointer-events:auto}#kmTop b{font-size:14px;white-space:nowrap;margin-right:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 4px #000}#kmTop button{padding:8px 10px;white-space:nowrap;background:rgba(14,20,36,.82)}
#kmCam{position:fixed;right:8px;top:50%;transform:translateY(-62%);z-index:79;display:none;flex-direction:column;gap:6px}#kmCam button{width:42px;height:42px;padding:0;font-size:18px;background:rgba(14,20,36,.78)}
#kmBot{position:fixed;left:0;right:0;bottom:0;z-index:80;display:none;flex-direction:column;padding:0 0 calc(6px + env(safe-area-inset-bottom));background:linear-gradient(rgba(8,12,24,0),rgba(8,12,24,.92) 26%);pointer-events:none}#kmBot>*{pointer-events:auto}
#kmSub{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:4px 10px 6px;scrollbar-width:none;font-size:12.5px;max-width:900px;margin:0 auto;box-sizing:border-box;width:100%}#kmSub>*{flex:none}#kmSub .h{opacity:.9;text-shadow:0 1px 3px #000;flex:0 0 auto;max-width:min(330px,70vw);white-space:normal;line-height:1.3}#kmSub input[type=range]{width:96px;accent-color:#f51a0a}#kmSub label{display:flex;gap:5px;align-items:center;background:rgba(14,20,36,.7);border-radius:10px;padding:5px 9px}#kmSub input[type=text]{width:150px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.35);border-radius:10px;color:#fff;font:600 14px system-ui;padding:9px 10px;user-select:text;-webkit-user-select:text}#kmSub .cl{width:30px;height:30px;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.35)}#kmSub .cl.on{border-color:#fff;box-shadow:0 0 0 2px #f51a0a}
#kmBar{display:flex;gap:6px;overflow-x:auto;padding:2px 10px;scrollbar-width:none}@media(min-width:760px){#kmBar{justify-content:center}}#kmBar button{flex:none;min-width:62px;padding:6px 6px 5px;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:11px;background:rgba(14,20,36,.85)}#kmBar button i{font-style:normal;font-size:21px;line-height:1.15}
#kmSh{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(128px + env(safe-area-inset-bottom));z-index:81;display:none;width:min(560px,96vw);max-height:min(52vh,460px);overflow:auto;box-sizing:border-box;background:rgba(13,18,32,.96);border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:12px;box-shadow:0 14px 44px rgba(0,0,0,.55);overscroll-behavior:contain}#kmSh h4{margin:12px 0 6px;font-size:13px;opacity:.9}#kmSh .hd{display:flex;align-items:center;gap:8px;position:sticky;top:-12px;background:rgba(13,18,32,.98);margin:-12px -12px 6px;padding:10px 12px;z-index:2}#kmSh .hd b{font-size:15.5px;flex:1}
#kmSh .g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#kmSh .g button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;padding:6px 3px;font-size:11.5px;line-height:1.15}#kmSh .g button i{font-style:normal;font-size:20px;width:60px;display:block;text-align:center}#kmSh .g.t button i{height:60px;font-size:34px;line-height:60px}#kmSh .c{display:flex;gap:6px;flex-wrap:wrap}#kmSh .c button{border-radius:999px;padding:8px 12px}#kmSh .r{display:grid;grid-template-columns:104px 1fr 56px;gap:8px;align-items:center;margin:7px 0;font-size:13px}#kmSh input[type=range]{width:100%;accent-color:#f51a0a;height:26px}#kmSh .r b{text-align:right;font-variant-numeric:tabular-nums}#kmSh .nt{opacity:.7;font-size:12px;line-height:1.4;margin-top:8px}@media(min-width:520px){#kmSh .g{grid-template-columns:repeat(5,1fr)}}
#kmMk{position:fixed;left:0;top:0;z-index:70;display:none;pointer-events:none}#kmMk div{position:absolute;left:0;top:0;white-space:nowrap;font:700 12px system-ui;padding:3px 8px;border-radius:999px;background:rgba(10,14,26,.8);border:1.5px solid #fff;margin:-30px 0 0;will-change:transform}#kmMk div.s{background:#d81b60}
#kmBack{position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top));transform:translateX(-50%);z-index:62;display:none;white-space:nowrap;font:700 13px system-ui;color:#fff;background:linear-gradient(135deg,#dd1709,#ad1457);border:1px solid #e5332a;border-radius:999px;padding:9px 15px;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}
#kmFl,#kmDark{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:3}#kmFl{background:#eef3ff}#kmDark{transition:opacity 1.2s;z-index:2}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="kmDark"></div><div id="kmMk" class="kmx"></div><div id="kmTop" class="kmx"></div><div id="kmCam" class="kmx"><button data-h="zm" data-v="-1">＋</button><button data-h="zm" data-v="1">－</button><button data-h="rot" data-v="1">↺</button><button data-h="rot" data-v="-1">↻</button><button data-h="tl" data-v=".9">⬆</button><button data-h="tl" data-v="-.9">⬇</button></div><div id="kmSh" class="kmx"></div><div id="kmBot" class="kmx"><div id="kmSub"></div><div id="kmBar"></div></div><button id="kmBack" class="kmz"></button>`);
for (const b of $('kmCam').children) { const s = v => { K[b.dataset.h] = v; }; b.addEventListener('pointerdown', e => { e.stopPropagation(); K.fly = null; s(+b.dataset.v); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, () => s(0)); }
$('kmBack').addEventListener('click', e => { e.stopPropagation(); backIn(); });
for (const id of ['kmTop', 'kmCam', 'kmSh', 'kmBot', 'kmBack']) for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) $(id).addEventListener(ev, e => e.stopPropagation(), { passive: true });
function runSync() { G.paused = !K.run; top(); }
function top() { $('kmTop').innerHTML = `<b>🎮 ${innerWidth < 480 ? tt('Kontrol', 'Control') : tt('Kontrol modu', 'Control mode')}</b><button data-k="run" class="${K.run ? 'on' : ''}">${K.run ? '⏸️ ' + tt('Durdur', 'Pause') : '▶️ ' + tt('Akıt', 'Run')}</button><button data-k="world">🌍</button><button data-k="kisi">👤 ${tt('Kişiler', 'People')}</button><button data-k="kural">⚖️</button><button data-k="x" style="background:#8e1b1b">✕</button>`; }
function bar() { const e = $('kmBar'), sl = e.scrollLeft; e.innerHTML = TOOLS.map(([k, ic, a, b]) => `<button data-t="${k}" class="${K.tool === k ? 'on' : ''}"><i>${ic}</i>${tt(a, b)}</button>`).join('') + `<button data-k="calis"><i>🛠️</i>${tt('Çalışma', 'Work')}</button><button data-k="admin"><i>⚙️</i>Admin</button><button data-k="mpadm"><i>👥</i>${tt('ÇO admin', 'MP admin')}</button>`; e.scrollLeft = sl; }
const COLS = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#00c7ff', '#3a6bff', '#bf5af2', '#ffffff', '#111111'];
function sub() {
  if (!K.on) return; const e = $('kmSub'), t = K.tool, B = (k, s, on) => `<button data-k="${k}"${on ? ' class="on"' : ''}>${s}</button>`, H = s => `<span class="h">${tt(...HINT[s])}</span>`, S = (k, ic, v, a, b, st) => `<label>${ic}<input type="range" data-s="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`; let h = '';
  if (K.aim) h = H('aim') + B('aimx', '✕ ' + tt('Vazgeç', 'Cancel')); else if (t === 'sec') h = H('sec'); else if (t === 'el') h = (K.g ? B('drop', '⬇️ ' + tt('Bırak', 'Drop'), true) : '') + S('hs', '✋', K.hs, .5, 3, .1) + B('undo', '↩️ ' + tt('Geri al', 'Undo')) + H('el');
  else if (t === 'ez') h = S('hs', '👊', K.hs, .5, 3, .1) + B('kill', (K.kill ? '💀 ' : '🙂 ') + (K.kill ? tt('Ezilen ölür', 'Crushed die') : tt('Ezilen ölmez', 'Crushed survive')), K.kill) + H('ez'); else if (t === 'fis') h = S('hs', '👉', K.hs, .5, 3, .1) + H('fis');
  else if (t === 'kal') h = `<input type="text" id="kmTxt" maxlength="40" placeholder="${tt('Yazı yaz…', 'Type text…')}" value="${esc(K.pen.txt)}">` + (K.pen.txt.trim() ? S('ph', '🔠', K.pen.h, 3, 40, 1) : '') + COLS.map(c => `<button class="cl${K.pen.c === c ? ' on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('') + S('pw', '〰️', K.pen.w, .3, 4, .1) + B('inku', '↩️ ' + tt('Son yazıyı sil', 'Erase last')) + B('inkx', '🧽 ' + tt('Hepsini sil', 'Erase all')) + `<span class="h">${K.pen.txt.trim() ? tt('Yazının geleceği yere dokun', 'Tap where the text goes') : tt(...HINT.kal)}</span>`;
  else if (t === 'sim' || t === 'met') h = B('kill', (K.kill ? '💥 ' + tt('Can yakar', 'Hurts') : '🙂 ' + tt('Zararsız', 'Harmless')), K.kill) + H(t); else if (t === 'hav') h = [['rain', '🌧️', 'Yağmur', 'Rain'], ['storm', '⛈️', 'Fırtına', 'Storm'], ['snow', '❄️', 'Kar', 'Snow'], ['fog', '🌫️', 'Sis', 'Fog'], ['clear', '☀️', 'Açık', 'Clear'], ['auto', '🔄', 'Kendiliğinden', 'Auto']].map(([k, i, a, b]) => `<button data-wx="${k}" class="${K.wx === k ? 'on' : ''}">${i} ${tt(a, b)}</button>`).join('');
  else if (t === 'sil') h = B('undo', '↩️ ' + tt('Geri getir', 'Restore')) + B('undoa', '♻️ ' + tt('Hepsini geri getir', 'Restore all') + ` (${UND.filter(q => q.id.startsWith(myId() + ':')).length})`) + H('sil'); else if (t === 'koy') h = B('koyl', '📋 ' + tt('Liste', 'List')) + S('prot', '🔄', K.prot, 0, 345, 15) + S('psc', '📏', K.psc, .5, 3, .25) + B('koyu', '↩️ ' + tt('Geri al', 'Undo')) + H('koy'); else h = H(t);
  if (document.activeElement && document.activeElement.id === 'kmTxt' && e.contains(document.activeElement)) return; e.innerHTML = h;
}
const RULES = [['gravFlip', '🙃', 'Ters yerçekimi', 'Flipped gravity'], ['zeroG', '🛰️', 'Yerçekimsiz', 'Zero gravity'], ['moon', '🌙', 'Ay yerçekimi', 'Moon gravity'], ['bounce', '🏀', 'Yer lastik', 'Bouncy ground'], ['slowmo', '🐌', 'Ağır çekim', 'Slow motion'], ['fast', '⏩', 'Hızlı zaman', 'Fast time'], ['freeze', '🧊', 'Zamanı dondur', 'Freeze time'], ['daylock', '🔒', 'Saati kilitle', 'Lock time'], ['god', '🛡️', 'Herkes ölümsüz', 'Everyone immortal'], ['noKnock', '🧱', 'İtilme yok', 'No knockback'], ['npcGiant', '🦖', 'Köylüler dev', 'Giant villagers'], ['npcTiny', '🐜', 'Köylüler minik', 'Tiny villagers'], ['wr_quake', '🌋', 'Sürekli deprem', 'Endless quake'], ['wr_wind', '🌬️', 'Sert rüzgâr', 'Strong wind'], ['wr_pogo', '🦘', 'Pogo zıplama', 'Pogo jumping'], ['wr_giantSteps', '🦶', 'Dev adımlar', 'Giant steps']];
function sheet(k) { K.sheet = k; const e = $('kmSh'); if (!k) { e.style.display = 'none'; return; } e.style.display = 'block'; shDraw(true); }
function shDraw(fr) {
  const e = $('kmSh'), k = K.sheet, st = fr ? 0 : e.scrollTop, hd = t => `<div class="hd"><b>${t}</b><button data-k="shx">✕</button></div>`, L = [me(), ...mps()]; let h = '';
  if (k === 'kisi') {
    let t = fresh(K.sel) || me(); K.sel = t; const kc = KC[t.k]; h = hd(`${t.k === 'npc' ? '🧍' : t.k === 'all' ? '🌍' : '👤'} ${esc(t.n)}${t.k === 'mp' && !t.here ? ` <small style="opacity:.65">${tt('başka bölgede', 'in another area')}</small>` : ''}`) + `<div class="c">${(mps().length ? [ALL(), ...L] : L).concat(t.k === 'npc' ? [t] : []).map((q, i) => `<button data-p="${q.k === 'npc' ? 'npc' : esc(q.id)}" class="${q.id === t.id ? 'on' : ''}">${q.k === 'me' ? '🙋 ' + tt('Ben', 'Me') : (q.k === 'all' ? '🌍 ' : '') + esc(q.n)}</button>`).join('')}</div>`;
    h += `<div class="g" style="margin-top:10px">${CMD.filter(c => c[4].includes(kc)).map(c => `<button data-cmd="${c[0]}"${c[0] === 'follow' && K.follow ? ' class="on"' : ''}><i>${c[1]}</i>${tt(c[2], c[3])}</button>`).join('')}</div>`;
    h += `<h4>🫠 ${tt('Karakterini boz', 'Distort')}</h4><div class="c">${DEFL.map(d => `<button data-def="${d[0]}">${d[1]} ${tt(d[2], d[3])}</button>`).join('')}</div><h4>📏 ${tt('Boy', 'Size')}</h4><div class="c">${SIZES.map(s => `<button data-sz="${s[0]}">${s[1]} ${tt(s[2], s[3])}</button>`).join('')}</div>`;
    if (t.k !== 'npc') h += `<h4>🎭 ${tt('Karakter', 'Character')}</h4><div class="c">${G.MPX_CHARS.map(c => `<button data-ch="${c[0]}">${G.adT(c[1])}</button>`).join('')}</div><h4>🎨 ${tt('Kıyafet rengi', 'Outfit colour')}</h4><div class="c">${COLS.map(c => `<button data-lc="${c}" style="background:${c};width:34px;height:34px;padding:0"></button>`).join('')}</div>`;
    if (t.k !== 'npc') h += `<h4>➕ ${tt('Daha fazlası', 'More')}</h4><div class="c"><button data-k="padm">⚙️ ${tt('Admin panelindeki her şey', 'Everything in admin')}</button>${t.k !== 'me' && mpOn() ? `<button data-k="pmp">👥 ${tt('Çok oyunculu admindeki her şey', 'Everything in MP admin')}</button>` : ''}</div>`;
    if (!mpOn()) h += `<div class="nt">${tt('Odaya girince arkadaşların burada görünür. Köylülere haritada dokunabilirsin.', 'Friends appear here in a room. You can also tap villagers on the map.')}</div>`;
  } else if (k === 'mek') { const t = fresh(K.sel) || me(), M = window.__meka; h = hd(`🤖 ${tt('Meka çağır', 'Summon mecha')} → ${esc(t.n)}`) + `<div class="g">${M ? Object.keys(M.TYPES).filter(q => q !== 'custom').map(q => { const y = M.TYPES[q]; return `<button data-mek="${q}"><i>${y.ic}</i>${esc(G.LANG === 'en' ? y.en : y.tr)}</button>`; }).join('') : ''}</div>`; }
  else if (k === 'kural') {
    const v = q => q === 'hp' ? G.HPMAX : G.CHEAT[q]; h = hd('⚖️ ' + tt('Dünya kuralları', 'World rules')) + G.CHEAT_DEF.slice().reverse().map(([q, ic, a, b, mn, mx, s]) => `<div class="r"><span>${ic} ${tt(a, b)}</span><input type="range" data-ru="${q}" min="${mn}" max="${mx}" step="${s}" value="${v(q)}"><b>${q === 'hp' ? v(q) : (+v(q)).toFixed(2) + '×'}</b></div>`).join('') + `<div class="r"><span>🕒 ${tt('Saat', 'Time')}</span><input type="range" data-ru="tm" min="0" max="24" step=".25" value="${G.DAY.t}"><b>${hm(G.DAY.t)}</b></div>`;
    h += `<div class="g">${RULES.filter(r => G.ADM_F[r[0]]).map(r => `<button data-rt="${r[0]}" class="${G.ADM[r[0]] === true ? 'on' : ''}"><i>${r[1]}</i>${tt(r[2], r[3])}</button>`).join('')}${mpOn() ? `<button data-rm="pvp" class="${G.MP.set.pvp ? 'on' : ''}"><i>⚔️</i>${tt('Birbirine vurma', 'PvP')}</button><button data-rm="collide" class="${G.MP.set.collide ? 'on' : ''}"><i>🤜</i>${tt('Çarpışma', 'Collision')}</button>` : ''}</div><div class="c" style="margin-top:10px"><button data-k="ru0">♻️ ${tt('Kuralları sıfırla', 'Reset rules')}</button></div>${mpOn() ? `<div class="nt">${tt('Kurallar odadaki herkeste geçerli.', 'Rules apply to everyone in the room.')}</div>` : ''}`;
  } else if (k === 'koy') {
    const I = window.__ins; if (!I) h = hd('🏗️') + '⏳'; else { I.thumbLoad(); const need = ['sehir', 'br', 'harita'].includes(K.tab) && !I.listOf(K.tab).some(q => q.startsWith('y:')); if (need && !K.pk) { K.pk = I.packLoad().then(() => { if (K.sheet === 'koy') shDraw(); }, () => { K.pk = null; }); } if (I.thumbSt() < 2 && !K.thT) K.thT = setTimeout(() => { K.thT = 0; if (K.sheet === 'koy') shDraw(); }, 900);
      h = hd('🏗️ ' + tt('Yapı koy', 'Build')) + `<div class="c" style="margin-bottom:8px">${I.TABS.filter(q => q[0] !== 'otur').map(q => `<button data-tab="${q[0]}" class="${K.tab === q[0] ? 'on' : ''}">${q[1]} ${q[2]}</button>`).join('')}</div><div class="g t">${I.listOf(K.tab).map(id => { const d = K.tab === 'mon' ? I.MON[id] : I.defOf(id); return d ? `<button data-pl="${id}" class="${K.place === id ? 'on' : ''}">${I.thumb(id, d.ic)}${esc(G.adT(d.n))}</button>` : ''; }).join('')}</div>`; }
  }
  e.innerHTML = h; e.scrollTop = st;
}
const hm = t => `${String(Math.floor(t) % 24).padStart(2, '0')}:${String(Math.floor(t % 1 * 60)).padStart(2, '0')}`;
function admFor(t) { const id = t.k === 'all' ? 'all' : t.k === 'me' ? 'me' : t.id; if (mpOn()) G.MP.ap = id; sheet(''); G.admToggle(true); }
$('kmTop').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { snd('ui'); key(b.dataset.k); } });
$('kmBar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; snd('ui'); if (b.dataset.t) setTool(b.dataset.t); else key(b.dataset.k); });
$('kmSub').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; snd('ui'); if (b.dataset.c) { K.pen.c = b.dataset.c; sub(); } else if (b.dataset.wx) { both({ k: 'wx', m: b.dataset.wx }); sub(); } else key(b.dataset.k); });
$('kmSub').addEventListener('input', e => { const q = e.target; if (q.id === 'kmTxt') { const a = !!K.pen.txt.trim(); K.pen.txt = q.value; if (a !== !!q.value.trim()) K.redo = true; return; } const v = +q.value; ({ hs: () => { K.hs = v; if (K.g) K.g.s = handS(); }, pw: () => { K.pen.w = v; }, ph: () => { K.pen.h = v; }, prot: () => { K.prot = v; }, psc: () => { K.psc = v; } })[q.dataset.s]?.(); });
$('kmSub').addEventListener('change', e => { if (e.target.id === 'kmTxt') { e.target.blur(); setTimeout(sub, 0); } });
$('kmSub').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.target.blur(); setTimeout(sub, 0); } });
$('kmSub').addEventListener('focusout', e => { if (e.target.id === 'kmTxt') setTimeout(sub, 60); });
$('kmSh').addEventListener('input', e => { const q = e.target, r = q.dataset.ru; if (!r) return; const v = +q.value, b = q.nextElementSibling; if (r === 'tm') { b.textContent = hm(v); G.admTime(v); if (!K.tmT) K.tmT = setTimeout(() => { K.tmT = 0; out({ k: 'tm', v: G.DAY.t }); }, 150); } else { G.cheatSet(r, v); b.textContent = r === 'hp' ? v : v.toFixed(2) + '×'; allAp(() => G.mpCheat(r, v)); } });
const allAp = fn => { const M = G.MP, s = M.ap; M.ap = 'all'; try { fn(); } finally { M.ap = s; } };
$('kmSh').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); snd('ui'); const d = b.dataset, t = fresh(K.sel) || me();
  if (d.k) key(d.k); else if (d.p) { K.sel = d.p === '*' ? ALL() : d.p === 'npc' ? K.sel : d.p === myId() ? me() : mps().find(q => q.id === d.p) || me(); shDraw(); if (K.sel.pos && K.sel.k !== 'me') flyTo(K.sel.pos, K.d); }
  else if (d.cmd) { CMD.find(c => c[0] === d.cmd)[5](t); if (d.cmd === 'follow') shDraw(); } else if ('def' in d) deform(t, d.def); else if (d.sz) sizeP(t, +d.sz); else if (d.ch) charP(t, d.ch); else if (d.lc) kmTo(t, { k: 'lc', c: d.lc });
  else if (d.mek) { kmTo(t, { k: 'mk', ty: d.mek }); sheet(''); if (t.k === 'me') { K.run = true; runSync(); } msg(`🤖 → ${t.n}`); } else if (d.rt) { allAp(() => G.admPress(d.rt)); shDraw(); } else if (d.rm) { G.mpSend({ t: 'room', set: { [d.rm]: !G.MP.set[d.rm] } }); setTimeout(() => shDraw(), 160); }
  else if (d.tab) { K.tab = d.tab; shDraw(true); } else if (d.pl) { K.place = d.pl; sheet(''); K.tool = 'koy'; bar(); sub(); const I = window.__ins, q = I.MON[d.pl] || I.defOf(d.pl); msg(`🏗️ ${q ? G.adT(q.n) : ''} · ${tt('koymak istediğin yere dokun', 'tap where to place it')}`, 2.2); }
});
function key(k) {
  const t = fresh(K.sel) || me();
  ({ x: () => exit(), run: () => { K.run = !K.run; runSync(); msg(K.run ? '▶️ ' + tt('Dünya çalışıyor', 'World running') : '⏸️ ' + tt('Dünya durdu', 'World paused'), 1.2); }, world: () => whole(), kisi: () => sheet(K.sheet === 'kisi' ? '' : 'kisi'), kural: () => sheet(K.sheet === 'kural' ? '' : 'kural'), shx: () => sheet(''), aimx: () => { K.aim = null; sub(); }, drop: () => grabEnd(true), kill: () => { K.kill = !K.kill; sub(); }, undo: () => undo(), undoa: () => undo(1e3), inku: () => inkUndo(), inkx: () => { both({ k: 'ix' }); K.inks = []; }, koyl: () => sheet(K.sheet === 'koy' ? '' : 'koy'), koyu: () => { const I = window.__ins, i = I && I.ST.undo.pop(); if (i == null) msg(tt('Geri alınacak bir şey yok', 'Nothing to undo')); else I.removeOwn([i]); },
    calis: () => { exit(true); K.edB = true; __ed.enter(); }, admin: () => { sheet(''); if (mpOn()) G.mpApUI(); G.admToggle(!G.ADM.open); }, mpadm: () => { sheet(''); G.mpAdmOpen(); }, padm: () => admFor(t), pmp: () => { G.MP.adSel = t.k === 'mp' ? t.id : G.MP.adSel; sheet(''); $('mpAdm').classList.add('on'); G.mpAdmUI(); }, ru0: () => { allAp(() => { for (const [q, , , , , , , df] of G.CHEAT_DEF) { G.cheatSet(q, df); G.mpCheat(q, df); } for (const r of RULES) if (G.ADM[r[0]] === true) G.admPress(r[0]); }); shDraw(); } })[k]?.();
}
function marks() {   // isimler: arkadaşlar, ben ve seçili kişi
  const E = $('kmMk'), L = [me(), ...mps().filter(q => q.here)]; const s = K.sel && K.sel.k === 'npc' && fresh(K.sel); if (s) L.push(s); while (E.childElementCount > L.length) E.lastChild.remove(); while (E.childElementCount < L.length) E.appendChild(document.createElement('div'));
  L.forEach((q, i) => { const d = E.children[i], o = scr(TV2.set(q.pos.x, q.pos.y + 2.1 * q.s, q.pos.z)), n = (q.k === 'me' ? '🙋 ' : q.k === 'mp' ? '👤 ' : '🧍 ') + q.n; if (d.textContent !== n) d.textContent = n; const c = '#' + new T.Color(q.c).getHexString(); if (d.dataset.c !== c) { d.dataset.c = c; d.style.borderColor = c; } d.className = K.sel && K.sel.id === q.id ? 's' : ''; d.style.display = o.z > 1 ? 'none' : ''; d.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translateX(-50%)`; });
}

/* =================== 🚪 aç / kapat =================== */
function gfxLow(on) { const X = G.GFX; if (on) { if (X.q === 'low' && !X.rtx) return; K.was.gfx = { q: X.q, rtx: X.rtx, toast: X.toast }; X.q = 'low'; X.rtx = false; } else { if (!K.was || !K.was.gfx) return; Object.assign(X, K.was.gfx); K.was.gfx = null; } try { G.gfxBuild(); } catch (e) { console.warn('kontrol grafik', e); } }
function enter() {
  if (K.on || !G.started) return; if (!adm()) { msg('🔒 ' + tt('Kontrol modu için admin gerekir', 'Control mode needs admin'), 2.4); return; } if (G.teleporting) return;
  try { if (window.__ed && __ed.ED.on) __ed.exit(); if (G.MP.ctlTgt) G.mpCtlStop(); G.admToggle(false); $('mpAdm').classList.remove('on'); if (window.__ins && __ins.PL.on) __ins.end(); } catch (e) {} K.in = null; K.edB = false; $('kmBack').style.display = 'none';
  const c = G.camera; K.on = true; K.was = { near: c.near, far: c.far, gfx: null }; K.run = false; K.area = G.curKey; K.keys = {}; K.follow = null; K.aim = null; K.wx = G.WX.mode; G.paused = true; try { G.pauseEl.style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); G.clearInputs(); G.setHeadHidden(false); } catch (e) {} if (G.dist < 4) G.dist = 5;
  K.tx = P().x; K.ty = P().y; K.tz = P().z; K.yaw = G.yaw; K.pitch = 1; K.d = 12; roofAt(); flyTo(P(), G.AREAS[G.curKey] && G.AREAS[G.curKey].box ? 14 : 62); gfxLow(true); document.body.classList.add('kmOn'); for (const [i, d] of [['kmTop', 'flex'], ['kmBot', 'flex'], ['kmCam', 'flex'], ['kmMk', 'block']]) $(i).style.display = d; K.sel = null; top(); bar(); setTool(K.tool); sheet(''); snd('zoom');
}
function exit(keep) {
  if (!K.on) return; if (K.g) grabEnd(true); K.draw = null; PT.clear(); G1 = A1 = null; sheet(''); K.on = false; G.fx.api.setCam(null); document.body.classList.remove('kmOn'); for (const i of ['kmTop', 'kmBot', 'kmCam', 'kmMk']) $(i).style.display = 'none'; try { G.admToggle(false); $('mpAdm').classList.remove('on'); } catch (e) {}
  gfxLow(false); G.WX.rs = 1; const c = G.camera; c.near = K.was.near; c.far = K.was.far; c.updateProjectionMatrix(); if (G.scene.fog) { const A = G.AREAS[G.curKey]; if (A && A.fog) { G.scene.fog.near = A.fog[0]; G.scene.fog.far = A.fog[1]; } } if (K.H) K.H.g.visible = false; K.keys = {}; try { G.resumeGame(); } catch (e) { G.paused = false; }
}
const camFn = dt => { try { camTick(dt); } catch (e) { console.warn('kontrol kamera', e); } };
G.XMAP.tick.push((dt, rdt) => {
  const d = Math.min(rdt || .016, .06); if (K.on) { G.fx.api.setCam(camFn); if (!K.run && !G.paused) G.paused = true; if (document.pointerLockElement) document.exitPointerLock(); if (!adm()) { exit(); return; } if (K.area !== G.curKey) { K.area = G.curKey; K.g = null; roofAt(); flyTo(P(), K.d); } if (!K.run) { G.WX.tx = (G.WX.tx || 0) + d; try { G.dustUpd(d); } catch (e) {} } G.WX.rs = clamp(K.d / 24, 1, 26); if (K.redo && !(document.activeElement && document.activeElement.id === 'kmTxt')) { K.redo = false; sub(); } }
  else if (K.edB && !(window.__ed && __ed.ED.on)) { K.edB = false; enter(); return; }   // 🛠️ çalışma modundan çıkınca buraya dönülür
  if (K.in && !K.on) { const t = K.in; if (t.k === 'mp' && !G.MP.ctlTgt || t.k === 'npc' && G.POSS && !G.POSS.n && G.npcHumanOf(t.npc)) { K.in = null; $('kmBack').style.display = 'none'; } }
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += d; try { f.u && f.u(f.o, f.t); } catch (e) { f.t = 1e9; console.warn('kontrol efekt', e); } if (f.t >= f.life) { if (f.o) { G.scene.remove(f.o); f.o.traverse(o => { if (o.isMesh && !Object.values(HG).includes(o.geometry)) { o.geometry.dispose(); if (![SK, NL, CF, SL].includes(o.material)) o.material.dispose(); } }); } FX.splice(i, 1); f.end && f.end(); } }
  handTick(d); bodyTick(d); meTick(d); sqTick(d); penTick(d); writeTick(d); if (DEF.size) defTick(); if (K.arw !== G.curKey) { K.arw = G.curKey; dark(); }
});
if ($('mpAdm')) new MutationObserver(() => { const h = $('mpAdm').querySelector('h4'); if (!h || h.querySelector('.kmB')) return; const b = document.createElement('button'); b.className = 'kmB'; b.textContent = '🎮 ' + tt('Kontrol modu', 'Control mode'); b.style.cssText = 'background:linear-gradient(135deg,#dd1709,#ad1457);border-color:#e5332a;margin-left:6px;padding:4px 9px;font-size:12px'; b.addEventListener('click', e => { e.stopPropagation(); if (K.on) $('mpAdm').classList.remove('on'); else enter(); }); h.appendChild(b); }).observe($('mpAdm'), { childList: true });
window.__kontrol = { enter, exit, net, act, K, setTool, sheet, tapAt, groundRay, grabStart, grabMove, grabEnd, slam, flick, undo, delAt, pickObj, rayAt, layout, me, mps, npcAll, npcT, ME, BD, INK, UND, DEF, CL, FX, newHand, pose, putHand, whole, lookOf, lookSet, enterP, backIn, get on() { return K.on; } };
})(window.__sftG);

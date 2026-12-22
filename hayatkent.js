/* 🏘️ S.F.T · Hayat Kasabası (hayatkent.js) — Hayat Modu'nun kendi haritası.
   Evimiz (içine girilir), okul, üniversite, market (içine girilir, dev olunca çatısı sökülür), AVM, hastane, karakol, banka, iş merkezi,
   kafe, pizzacı, spor salonu, basket sahası, park (oyun parkı, fıskiye, koşu pisti), otel (havuzlu), plaj, iskele ve tur teknesi.
   📖 Hayat Kataloğu: bütün yerler kart kart, harita üstünde; "Yol göster" ile ışık sütunu + mini harita rotası, "Git" ile ışınlanma.
   Çöp adam kasabalılar kaldırımda yürür; dev gelince ya da biri silah çekince kaçar, sakinleşince döner (kimse ezilmez).
   Devken bir binanın içine girersen bina parça parça çöker; ertesi gün tamir edilir. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => (G.adT ? G.adT(s) : s);
const CX = 30000, CZ = -30000;
G.AREAS.yasam = { cx: CX, cz: CZ, r: 470, bg: 0x9fd4ff, fog: [260, 1150], sky: 0xd4ecff, gnd: 0x5d7f3e, sunC: 0xfff1d6, sunI: 1.55 };
try { if (G.LOAD_NAMES) G.LOAD_NAMES.yasam = 'Hayat Kasabası'; } catch (e) {}
const YK = { g: new T.Group(), pg: new T.Group(), built: false, obs: [], peds: [], cars: [], bld: [], P: {}, deb: [], rub: [], panicT: 0, panicR: 0, taskMk: null, userMk: null, boat: null, mk: null, home: null, mapT: 0 };
YK.g.name = 'hayatKentRoot'; YK.g.position.set(CX, 0, CZ); YK.pg.name = 'hayatKentPeople';
const on = () => G.curKey === 'yasam';
let RS = 11; const rr = () => { RS = (RS * 16807) % 2147483647; return RS / 2147483647; }, RR = (a, b) => a + rr() * (b - a), pick = a => a[(rr() * a.length) | 0];
const MC = {}; const M = (c, o) => { const k = c + '|' + JSON.stringify(o || {}); return MC[k] || (MC[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85 }, o || {}))); };
function box(w, h, d, m, x, y, z, par, sh = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (sh) { o.castShadow = true; o.receiveShadow = true; } (par || YK.g).add(o); return o; }
function cyl(rt, rb, h, m, x, y, z, par, seg = 12) { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = true; (par || YK.g).add(o); return o; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function obs(x, z, hx, hz, h, ext) { const o = Object.assign({ box: true, x: CX + x, z: CZ + z, hx, hz, r: Math.hypot(hx, hz), h, top: h, pass: false, yk: true }, ext || {}); YK.obs.push(o); return o; }
function obsR(x, z, r, h) { const o = { x: CX + x, z: CZ + z, r, h, top: h, pass: false, yk: true }; YK.obs.push(o); return o; }
function signTex(txt, bg = '#0d47a1', fg = '#ffffff', w = 1024, h = 192) { return canvasTex(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = fg; let fs = 92; g.font = `900 ${fs}px system-ui`; while (g.measureText(txt).width > W - 60 && fs > 30) { fs -= 4; g.font = `900 ${fs}px system-ui`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 4); }); }
function sign(par, txt, w, y, x, z, ry, bg, fg) { const m = new T.Mesh(new T.PlaneGeometry(w, w * .1875), new T.MeshBasicMaterial({ map: signTex(adT(txt), bg, fg) })); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; }
const NT = {}, NIGHT = []; function nightTex(wall, win) { const k = 'n' + win; if (NT[k]) return NT[k]; let r = 7; const q = () => (r = (r * 16807) % 2147483647) / 2147483647; return NT[k] = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); for (const [x, y] of [[14, 22], [74, 22], [14, 80], [74, 80]]) { if (q() < .35) continue; g.fillStyle = q() < .5 ? '#ffd58a' : '#fff1c9'; g.fillRect(x, y, 40, 30); } }); }
const FT = {}; function facadeTex(wall, win) { const k = wall + win; if (FT[k]) return FT[k]; return FT[k] = canvasTex(128, 128, (g, W, H) => { g.fillStyle = wall; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, H - 10, W, 10); for (const [x, y] of [[14, 22], [74, 22], [14, 80], [74, 80]]) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 2, y - 2, 44, 34); g.fillStyle = win; g.fillRect(x, y, 40, 30); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, 40, 6); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 19, y, 2, 30); } }); }
const FACE = { n: [0, -1, Math.PI], s: [0, 1, 0], e: [1, 0, Math.PI / 2], w: [-1, 0, -Math.PI / 2] };
// 🏢 bina: cepheli kutu + çatı + kapı + tabela; dev içine girerse çöker
function bld(o) {
  const g = new T.Group(); g.position.set(o.x, 0, o.z); YK.g.add(g); const ft = facadeTex(o.wall || '#e9e1d2', o.win || '#8fc9f0');
  const tx = ft.clone(); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(Math.max(1, Math.round(o.w / 6)), Math.max(1, Math.round(o.h / 3.6))); tx.needsUpdate = true;
  const tz = ft.clone(); tz.wrapS = tz.wrapT = T.RepeatWrapping; tz.repeat.set(Math.max(1, Math.round(o.d / 6)), tx.repeat.y); tz.needsUpdate = true;
  const nt = nightTex(o.wall || '#e9e1d2', o.win || '#8fc9f0'), ex = nt.clone(), ez = nt.clone(); for (const [e, t0] of [[ex, tx], [ez, tz]]) { e.wrapS = e.wrapT = T.RepeatWrapping; e.repeat.copy(t0.repeat); e.needsUpdate = true; }
  const sx = new T.MeshStandardMaterial({ map: tx, roughness: .8, emissive: 0xffffff, emissiveMap: ex, emissiveIntensity: 0 }), sz = new T.MeshStandardMaterial({ map: tz, roughness: .8, emissive: 0xffffff, emissiveMap: ez, emissiveIntensity: 0 }), top = M(o.roof || 0x9e9e9e); NIGHT.push(sx, sz);
  const body = new T.Mesh(new T.BoxGeometry(o.w, o.h, o.d), [sz, sz, top, top, sx, sx]); body.position.y = o.h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  box(o.w + .4, .5, o.d + .4, M(o.trim || 0xbdbdbd), 0, o.h + .25, 0, g);
  const F = FACE[o.face || 's'], fd = F[0] ? o.w / 2 : o.d / 2;
  const dr = box(2.4, 2.8, .2, M(0x37474f, { metalness: .4, roughness: .3 }), 0, 1.4, 0, g); dr.position.set(F[0] * (fd + .05), 1.4, F[1] * (fd + .05)); dr.rotation.y = F[2];
  const cn = box(5, .25, 2.4, M(o.trim || 0xbdbdbd), 0, 3.3, 0, g); cn.position.set(F[0] * (fd + 1.1), 3.3, F[1] * (fd + 1.1)); cn.rotation.y = F[2];
  if (o.sign) sign(g, o.sign, Math.min(o.w * .85, 16), Math.min(o.h - 1.2, 5.2), F[0] * (fd + .12), F[1] * (fd + .12), F[2], o.sbg, o.sfg);
  const B = { g, x: o.x, z: o.z, hx: o.w / 2, hz: o.d / 2, h: o.h, col: o.colHex || 0xd7ccc8, ob: [obs(o.x, o.z, o.w / 2, o.d / 2, o.h)], broken: false, name: o.name || '' };
  if (o.brk !== false) YK.bld.push(B); return B;
}
function houseSmall(x, z, ry, col, roof) {   // 🏡 komşu evleri
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; YK.g.add(g); box(9, 3.4, 8, M(col), 0, 1.7, 0, g);
  const rf = new T.Mesh(new T.CylinderGeometry(.01, 6.6, 2.6, 4, 1), M(roof)); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .9); rf.position.y = 4.7; rf.castShadow = true; g.add(rf);
  box(1.4, 2.2, .15, M(0x5d4037), 0, 1.1, 4.05, g); for (const s of [-1, 1]) box(1.5, 1.1, .12, M(0x90caf9, { roughness: .2 }), s * 2.8, 2, 4.03, g);
  const c = Math.cos(ry), s2 = Math.sin(ry), hx = Math.abs(c) * 4.5 + Math.abs(s2) * 4, hz = Math.abs(s2) * 4.5 + Math.abs(c) * 4;
  const B = { g, x, z, hx, hz, h: 4.5, col: new T.Color(col).getHex(), ob: [obs(x, z, hx, hz, 4.5)], broken: false, name: 'ev' }; YK.bld.push(B); return B;
}

/* ---------- 🗺️ kasaba planı: yollar her 120 m'de; kuzeyde iş/okul, ortada ev ve park, güneyde otel, plaj, deniz ---------- */
const RX = [-240, -120, 0, 120, 240], RZ = [-240, -120, 0, 120, 185], ZB = 185, XL = -262, XR = 262, ZT = -262;
const SEA0 = 226;
function seaY(lx, lz) { if (lz < SEA0) return 0; return -Math.min(1.35, (lz - SEA0) * .055); }
const PL = {   // 📖 katalog: [ikon, ad, açıklama, burada neler var]
  home: ['🏠', 'Evimiz', 'Bahçeli iki katlı gibi ferah evimiz: salon, mutfak, yatak odası ve ders masası.', ['😴 Uyu', '✏️ Ödev', '👨‍👩‍👧 Aile']],
  school: ['🏫', 'Okul', 'SFT İlk-Ortaokulu ve Anadolu Lisesi: bahçe, bayrak direği, basket potası, okul servisi.', ['📖 Ders', '📝 Sınav', '🏃 Beden', '🏅 LGS / YKS']],
  uni: ['🎓', 'Üniversite', 'SFT Üniversitesi kampüsü: rektörlük, fakülteler, kütüphane.', ['🎓 Ders', '📝 Final', '🎓 Mezuniyet']],
  market: ['🛒', 'Market', 'İçine girilebilen SFT Market: raflar, dolaplar, kasalar. Dev gelirse çatısı sökülür!', ['🛒 Alışveriş', '💳 Kartla ödeme', '🛍️ Poşet']],
  avm: ['🛍️', 'AVM', 'Kıyafet, ayakkabı, kuyumcu, sinema. Eşinle gezmelik.', ['👕 Kıyafet', '💍 Alyans', '🍿 Sinema']],
  hospital: ['🏥', 'Hastane', 'SFT Devlet Hastanesi. Doktor olursan burada çalışırsın.', ['🩺 Doktor işi']],
  jobs: ['🏢', 'İş Merkezi', 'SFT Plaza: yazılımcılar, avukatlar, mimarlar burada çalışır.', ['💼 İş', '🤝 Mülakat']],
  bank: ['🏦', 'Banka', 'SFT Bankası: muhasebeciler burada çalışır.', ['🧮 İş']],
  police: ['👮', 'Karakol', 'SFT Karakolu ve nezarethane.', ['👮 Polis işi', '⛓️ Nezarethane']],
  rest1: ['☕', 'Deniz Kafe', 'Deniz manzaralı kafe: buluşmalar, çay, tatlı.', ['💘 Buluşma', '👨‍🍳 Aşçı / garson işi']],
  rest2: ['🍕', 'SFT Pizza', 'Kasabanın pizzacısı: kuryeler buradan çıkar.', ['🛵 Kurye işi']],
  gym: ['🏋️', 'Spor Salonu', 'Ağırlıklar, koşu bantları. Antrenörler burada çalışır.', ['💪 Spor', '🏋️ Antrenör işi']],
  court: ['🏀', 'Basket Sahası', 'Arkadaşlarla maç yapmalık açık saha.', ['🏀 Maç']],
  plaza: ['⛲', 'Park ve Meydan', 'Fıskiye, oyun parkı (salıncak, kaydırak), banklar; bayram törenleri ve düğünler burada.', ['🇹🇷 Tören', '💒 Düğün', '📚 Kurs']],
  track: ['🏃', 'Koşu Pisti', 'Parkın çevresindeki kırmızı pist.', ['🏃 3 tur koşu']],
  hotel: ['🏨', 'Otel', 'SFT Otel ★★★★★: havuz, şezlong, deniz manzarası.', ['🛎️ Konakla']],
  beach: ['🏖️', 'Plaj', 'Kum, şemsiyeler, deniz. Yazın yüzmelik.', ['🏊 Deniz']],
  pier: ['🛥️', 'İskele', 'Mavi Tur teknesi buradan kalkar.', ['🎫 Tekne turu']] };

function build() {
  if (YK.built) return; YK.built = true; RS = 11;
  const g = YK.g, grass = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#5f8f3c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${40 + Math.random() * 60 | 0},${110 + Math.random() * 70 | 0},${30 + Math.random() * 40 | 0},.55)`; c.fillRect(Math.random() * W, Math.random() * H, 2, 3); } });
  grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(140, 140);
  const gp = new T.Mesh(new T.PlaneGeometry(1400, 1000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: grass, roughness: 1 })); gp.position.set(0, 0, -310); gp.receiveShadow = true; g.add(gp);
  // 🏖️ kum + deniz tabanı (eğimli) + su
  { const sg = new T.PlaneGeometry(1400, 520, 70, 52).rotateX(-Math.PI / 2), p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 448; p.setY(i, seaY(p.getX(i), z) + (z < SEA0 ? .02 : 0)); } sg.computeVertexNormals();
    const sand = new T.Mesh(sg, M(0xe8d39a, { roughness: 1 })); sand.position.z = 448; sand.receiveShadow = true; g.add(sand);
    const wm = new T.MeshStandardMaterial({ color: 0x2c9fd8, roughness: .12, metalness: .1, transparent: true, opacity: .82 }), w = new T.Mesh(new T.PlaneGeometry(1400, 500).rotateX(-Math.PI / 2), wm); w.position.set(0, -.14, SEA0 + 250); g.add(w); YK.water = w;
    const foam = new T.Mesh(new T.PlaneGeometry(1400, 1.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); foam.position.set(0, -.1, SEA0 + 2.5); g.add(foam); YK.foam = foam; }
  // 🛣️ yollar, kaldırımlar, yaya geçitleri
  const road = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#3d4044'; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; c.fillRect(Math.random() * W, Math.random() * H, 1, 1); } c.fillStyle = '#f5f5f5'; c.fillRect(W / 2 - 2, 0, 4, H * .55); c.fillStyle = '#e0e0e0'; c.fillRect(3, 0, 2, H); c.fillRect(W - 5, 0, 2, H); });
  road.wrapS = road.wrapT = T.RepeatWrapping; const rmH = (L) => { const t = road.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, L / 12); t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, roughness: .95 }); };
  const walk = M(0xb9b6ae, { roughness: .95 });
  for (const x of RX) { const z0 = ZT, z1 = ZB, L = z1 - z0; const r = new T.Mesh(new T.PlaneGeometry(12, L).rotateX(-Math.PI / 2), rmH(L)); r.position.set(x, .03, (z0 + z1) / 2); r.receiveShadow = true; g.add(r); for (const s of [-1, 1]) { const sw = new T.Mesh(new T.PlaneGeometry(3, L).rotateX(-Math.PI / 2), walk); sw.position.set(x + s * 7.5, .05, (z0 + z1) / 2); sw.receiveShadow = true; g.add(sw); } }
  for (const z of RZ) { const L = XR - XL; const r = new T.Mesh(new T.PlaneGeometry(12, L).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), rmH(L)); r.position.set(0, .035, z); r.receiveShadow = true; g.add(r); for (const s of [-1, 1]) { const sw = new T.Mesh(new T.PlaneGeometry(L, 3).rotateX(-Math.PI / 2), walk); sw.position.set(0, .055, z + s * 7.5); sw.receiveShadow = true; g.add(sw); } }
  const zebra = canvasTex(128, 64, (c, W, H) => { c.fillStyle = '#3d4044'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2f2f2'; for (let i = 0; i < 8; i++) c.fillRect(4 + i * 16, 4, 9, H - 8); }), zm = new T.MeshStandardMaterial({ map: zebra, roughness: .9 });
  for (const x of RX) for (const z of RZ) { for (const [dx, dz, ry] of [[0, 9.5, 0], [0, -9.5, 0], [9.5, 0, Math.PI / 2], [-9.5, 0, Math.PI / 2]]) { if (z === ZB && dz > 0) continue; if (z === ZT + 22 && dz < 0) continue; const m = new T.Mesh(new T.PlaneGeometry(12, 4).rotateX(-Math.PI / 2), zm); m.rotation.y = ry; m.position.set(x + dx, .04, z + dz); g.add(m); } }
  // 🌳 ağaçlar ve 💡 sokak lambaları (instanced)
  const trees = [], lamps = [];
  for (const x of RX) for (let z = ZT + 16; z < ZB - 10; z += 20) for (const s of [-1, 1]) { if (RZ.some(q => Math.abs(q - z) < 13)) continue; ((z / 20 | 0) % 3 === 0 ? lamps : trees).push([x + s * 9.6, z]); }
  for (const z of RZ) for (let x = XL + 16; x < XR - 10; x += 20) for (const s of [-1, 1]) { if (RX.some(q => Math.abs(q - x) < 13)) continue; if (z === ZB && s > 0) continue; ((x / 20 | 0) % 3 === 0 ? lamps : trees).push([x, z + s * 9.6]); }
  YK.treeSpots = trees; YK.lampSpots = lamps;
  YK.doors = []; YK.places = PL;
  placesBuild();
  const freeT = ([x, z]) => !YK.doors.some(d => Math.hypot(d.x - x, d.z - z) < 6);
  const TL = trees.filter(freeT).concat(YK.extraTrees || []);
  const trunk = new T.InstancedMesh(new T.CylinderGeometry(.22, .32, 3, 7), M(0x6d4c41), TL.length), crown = new T.InstancedMesh(new T.IcosahedronGeometry(2.1, 1), M(0x3f8a3a, { flatShading: true }), TL.length), d = new T.Object3D(), cc = new T.Color();
  TL.forEach(([x, z], i) => { const s = .8 + rr() * .5; d.position.set(x, 1.5 * s, z); d.scale.setScalar(s); d.rotation.set(0, rr() * 6, 0); d.updateMatrix(); trunk.setMatrixAt(i, d.matrix); d.position.y = 3.6 * s; d.scale.set(s, s * (.9 + rr() * .4), s); d.updateMatrix(); crown.setMatrixAt(i, d.matrix); crown.setColorAt(i, cc.setHSL(.27 + rr() * .07, .45, .3 + rr() * .1)); obsR(x, z, .4, 3); });
  trunk.castShadow = crown.castShadow = true; g.add(trunk, crown);
  const LL = lamps.filter(freeT), pole = new T.InstancedMesh(new T.CylinderGeometry(.08, .12, 5.2, 6), M(0x455a64, { metalness: .5 }), LL.length), head = new T.InstancedMesh(new T.BoxGeometry(.9, .18, .4), new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: .6 }), LL.length);
  LL.forEach(([x, z], i) => { d.position.set(x, 2.6, z); d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix(); pole.setMatrixAt(i, d.matrix); d.position.y = 5.2; d.updateMatrix(); head.setMatrixAt(i, d.matrix); obsR(x, z, .2, 5); });
  g.add(pole, head); YK.lampHead = head;
  pedsBuild(); carsBuild();
}

/* ---------- 🏗️ yerler ---------- */
function door(k, x, z, extra) { YK.P[k] = Object.assign({ k, door: { x, z } }, extra || {}); YK.doors.push({ x, z }); }
function fence(x0, z0, x1, z1, gaps, par) {   // çit: düz bir hat, kapı boşluklarıyla
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2.5), m = M(0x37474f, { metalness: .4 }), ry = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (gaps.some(([gx, gz, r]) => Math.hypot(x - gx, z - gz) < r)) continue; cyl(.05, .05, 1.6, m, x, .8, z, par, 6); }
  const segs = []; let cur = null; for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4), x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, gap = gaps.some(([gx, gz, r]) => Math.hypot(x - gx, z - gz) < r); if (!gap && !cur) cur = [x, z]; if ((gap || i === n * 4) && cur) { segs.push([cur[0], cur[1], x, z]); cur = null; } }
  for (const [a, b, c, e] of segs) { const l = Math.hypot(c - a, e - b); if (l < .5) continue; for (const y of [.5, 1.4]) { const r = box(.06, .07, l, m, (a + c) / 2, y, (b + e) / 2, par, false); r.rotation.y = ry; } const hx = Math.abs(c - a) / 2 + .1, hz = Math.abs(e - b) / 2 + .1; obs((a + c) / 2, (b + e) / 2, hx, hz, 1.5); }
}
function placesBuild() {
  const g = YK.g;
  /* 🏠 evimiz (içine girilir): salon, mutfak, yatak odası, ders masası */
  { const hx = -60, hz = 34, W = 16, D = 11, H = 3.2, wall = M(0xfff3e0), gH = new T.Group(); g.add(gH); const roof = new T.Group(); g.add(roof); YK.home = { x: hx, z: hz, hx: W / 2, hz: D / 2, roof, g: gH };
    box(W, .14, D, M(0xc8a27a, { roughness: .7 }), hx, .07, hz, gH);   // parke
    const hob = [], wl = (w, d, x, z) => { box(w, H, d, wall, x, H / 2, z, gH); hob.push(obs(x, z, w / 2, d / 2, H)); };
    wl(W, .25, hx, hz + D / 2); wl(.25, D, hx - W / 2, hz); wl(.25, D, hx + W / 2, hz); wl((W - 1.8) / 2, .25, hx - W / 4 - .45, hz - D / 2); wl((W - 1.8) / 2, .25, hx + W / 4 + .45, hz - D / 2);   // ön duvarda kapı boşluğu
    wl(.2, 6.6, hx + 2.5, hz + D / 2 - 3.3); wl(.2, 2.2, hx + 2.5, hz - D / 2 + 1.1);   // yatak odası duvarı (kapı boşluklu)
    for (const s of [-1, 1]) { box(2.2, 1.3, .1, M(0x9fd7ff, { roughness: .1, transparent: true, opacity: .6 }), hx + s * 4.6, 1.7, hz - D / 2 - .1, gH, false); }
    box(1.8, .25, .5, M(0x8d6e63), hx, H - .1, hz - D / 2, gH);
    // salon: kanepe, sehpa, halı, televizyon
    box(3.6, .5, 1.1, M(0x5c6bc0), hx - 5, .45, hz + 3.6, gH); box(3.6, .8, .3, M(0x5c6bc0), hx - 5, .8, hz + 4.2, gH); box(3.4, .03, 2.6, M(0xd84315), hx - 5, .16, hz + 1.6, gH); box(1.4, .4, .7, M(0x6d4c41), hx - 5, .35, hz + 1.8, gH);
    box(2.2, 1.25, .08, M(0x111111, { roughness: .2 }), hx - 5, 1.6, hz - D / 2 + .25, gH); box(2.4, .5, .5, M(0x5d4037), hx - 5, .3, hz - D / 2 + .5, gH);
    // mutfak: tezgâh, buzdolabı, yemek masası
    box(.7, .95, 4.2, M(0xeceff1), hx - W / 2 + .5, .48, hz + 1.5, gH); box(.75, .05, 4.2, M(0x795548), hx - W / 2 + .5, .97, hz + 1.5, gH); box(.8, 2, .8, M(0xcfd8dc, { metalness: .3 }), hx - W / 2 + .55, 1, hz - 1.6, gH);
    box(1.8, .08, 1, M(0x8d6e63), hx - .8, .78, hz + 2.2, gH); for (const [a, b] of [[-.6, -.8], [.6, -.8], [-.6, .8], [.6, .8]]) box(.4, .45, .4, M(0x6d4c41), hx - .8 + a, .24, hz + 2.2 + b * .9, gH);
    // yatak odası: yatak, dolap, ders masası + lamba
    box(2, .45, 2.4, M(0x8d6e63), hx + 5.5, .32, hz + 3.5, gH); box(1.9, .2, 2.3, M(0x42a5f5), hx + 5.5, .62, hz + 3.5, gH); box(1.2, .14, .5, M(0xffffff), hx + 5.5, .78, hz + 4.4, gH); box(.6, 2, 1.8, M(0xa1887f), hx + W / 2 - .45, 1, hz - .5, gH);
    box(1.6, .06, .8, M(0xbcaaa4), hx + 4.4, .8, hz - D / 2 + .7, gH); for (const s of [-1, 1]) box(.06, .78, .7, M(0x8d6e63), hx + 4.4 + s * .75, .4, hz - D / 2 + .7, gH); box(.5, .45, .45, M(0x546e7a), hx + 4.4, .23, hz - D / 2 + 1.4, gH); cyl(.05, .1, .5, M(0xffd54f, { emissive: 0xffc107, emissiveIntensity: .5 }), hx + 5, 1.06, hz - D / 2 + .5, gH, 8);
    YK.P.bed = { x: hx + 5.5, z: hz + 2 }; YK.P.desk = { x: hx + 4.4, z: hz - D / 2 + 1.8 };
    // çatı (içerideyken gizlenir)
    const rf = new T.Mesh(new T.CylinderGeometry(.01, 1, 1, 4, 1), M(0xb5452f, { roughness: .8 })); rf.rotation.y = Math.PI / 4; rf.scale.set(W * .78, 2.8, D * .78); rf.position.set(hx, H + 1.4, hz); rf.castShadow = true; roof.add(rf);
    box(W + .3, .25, D + .3, M(0xd7ccc8), hx, H + .12, hz, roof);
    sign(g, 'EVİMİZ', 3.2, 2.85, hx, hz - D / 2 - .16, Math.PI, '#5d4037');
    // bahçe: çit, kapı, aile arabası, posta kutusu
    fence(hx - 14, hz - 15, hx + 14, hz - 15, [[hx, hz - 15, 1.6], [hx + 9, hz - 15, 2]], g); fence(hx - 14, hz - 15, hx - 14, hz + 8, [], g); fence(hx + 14, hz - 15, hx + 14, hz + 8, [], g);
    box(1.6, .02, 9, M(0xbdbdbd), hx, .04, hz - 10.5, g, false); const car = carMesh(0x1e88e5); car.position.set(hx + 9, 0, hz - 9); car.rotation.y = Math.PI / 2; g.add(car); obs(hx + 9, hz - 9, 1.1, 2.2, 1.6);
    cyl(.06, .06, 1.1, M(0x455a64), hx - 2, .55, hz - 15.4, g, 6); box(.4, .3, .5, M(0xe53935), hx - 2, 1.2, hz - 15.4, g);
    for (const [a, b] of [[-10, -9], [-7, -12], [11, 3], [-11, 4]]) (YK.extraTrees = YK.extraTrees || []).push([hx + a, hz + b]);
    YK.homeB = { x: hx, z: hz, hx: W / 2, hz: D / 2, h: 4.5, col: 0xfff3e0, ob: hob, objs: [gH, roof], broken: false, home: true }; (YK.extraB = YK.extraB || []).push(YK.homeB);
    door('home', hx, hz - 17.5, { inside: { x: hx, z: hz } }); }
  const PI0 = Math.PI; for (const [x, z, ry, c, r] of [[-96, 34, PI0, 0xffccbc, 0x6d4c41], [-24, 34, PI0, 0xc5e1a5, 0x8d4b2b], [-90, 92, 0, 0xb3e5fc, 0x5d4037], [-60, 92, 0, 0xfff59d, 0xa1452a], [-30, 92, 0, 0xd1c4e9, 0x6d4c41],
    [-205, 30, PI0, 0xffe0b2, 0x795548], [-180, 30, PI0, 0xc8e6c9, 0x8d4b2b], [-155, 30, PI0, 0xf8bbd0, 0x5d4037], [-205, 92, 0, 0xe1f5fe, 0xa1452a], [-180, 92, 0, 0xffecb3, 0x6d4c41], [-155, 92, 0, 0xdcedc8, 0x5d4037],
    [-90, 152, PI0, 0xffcdd2, 0x6d4c41], [-60, 152, PI0, 0xe0f7fa, 0x8d4b2b], [-30, 152, PI0, 0xfff9c4, 0x5d4037]]) houseSmall(x, z, ry, c, r);
  /* 🏫 okul: iki bina, bahçe, bayrak, basket potası, çit, servis */
  { const sx = -60, sz = -60; bld({ x: -84, z: -88, w: 34, h: 12, d: 14, face: 's', wall: '#f4e3c3', win: '#9fd3ff', roof: 0xb5452f, trim: 0xd7ccc8, sign: 'SFT ATATÜRK İLK-ORTAOKULU', sbg: '#b71c1c', colHex: 0xf4e3c3, name: 'okul' });
    bld({ x: -32, z: -88, w: 30, h: 15, d: 14, face: 's', wall: '#e3f2fd', win: '#7fb8e6', roof: 0x455a64, trim: 0xb0bec5, sign: 'SFT ANADOLU LİSESİ', sbg: '#0d47a1', colHex: 0xe3f2fd, name: 'lise' });
    const yard = new T.Mesh(new T.PlaneGeometry(96, 66).rotateX(-Math.PI / 2), M(0xc9c1b1, { roughness: .95 })); yard.position.set(sx, .045, sz + 14); yard.receiveShadow = true; g.add(yard);
    const ct = new T.Mesh(new T.PlaneGeometry(26, 15).rotateX(-Math.PI / 2), M(0x2e7d32)); ct.position.set(-28, .06, -36); g.add(ct); for (const s of [-1, 1]) { cyl(.08, .08, 3, M(0x616161), -28 + s * 12.4, 1.5, -36, g); box(.1, 1, 1.4, M(0xffffff), -28 + s * 12, 3.1, -36, g); }
    cyl(.07, .09, 12, M(0xcfd8dc, { metalness: .6 }), -60, 6, -42, g, 8); const flag = new T.Mesh(new T.PlaneGeometry(3, 2, 8, 1), new T.MeshStandardMaterial({ map: canvasTex(300, 200, (c, W, H) => { c.fillStyle = '#e30a17'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.beginPath(); c.arc(W * .38, H / 2, H * .25, 0, 6.283); c.fill(); c.fillStyle = '#e30a17'; c.beginPath(); c.arc(W * .41, H / 2, H * .2, 0, 6.283); c.fill(); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? H * .045 : H * .11; c.lineTo(W * .555 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } c.fill(); }), side: T.DoubleSide }));
    flag.position.set(-58.5, 11, -42); g.add(flag); YK.flag = flag;
    for (const [a, b] of [[-100, -30], [-100, -10], [-20, -12], [-96, -50]]) (YK.extraTrees = YK.extraTrees || []).push([a, b]);
    fence(-109, -11, -11, -11, [[sx, -11, 3]], g); fence(-109, -109, -109, -11, [], g); fence(-11, -109, -11, -11, [], g);
    const bus = new T.Group(); box(9, 2.6, 2.4, M(0xfbc02d), 0, 1.6, 0, bus); box(9.05, .9, 2.45, M(0x263238, { roughness: .3 }), 0, 2.2, 0, bus); for (const a of [-3.2, 3.2]) for (const s of [-1, 1]) { const w = cyl(.45, .45, .3, M(0x212121), a, .45, s * 1.2, bus, 12); w.rotation.x = Math.PI / 2; } bus.position.set(-96, 0, -3); g.add(bus); obs(-96, -3, 4.6, 1.3, 2.9);
    door('school', sx, -6, { yard: [[-95, -48], [-95, -18], [-25, -18], [-25, -48]].map(([x, z]) => ({ x, z })), toplanma: { x: -60, z: -30 }, box: [-109, -109, -11, -11] }); }
  /* 🏥 hastane */
  bld({ x: -180, z: -50, w: 54, h: 18, d: 26, face: 's', wall: '#fafafa', win: '#9ad0f5', roof: 0xb0bec5, trim: 0xe53935, sign: '🏥 SFT DEVLET HASTANESİ', sbg: '#c62828', colHex: 0xf5f5f5, name: 'hastane' });
  { const amb = new T.Group(); box(5, 2.2, 2.2, M(0xffffff), 0, 1.4, 0, amb); box(5.05, .3, 2.25, M(0xe53935), 0, 1.6, 0, amb); box(.6, .2, 1.2, M(0x2962ff, { emissive: 0x2962ff, emissiveIntensity: .8 }), .8, 2.6, 0, amb); amb.position.set(-150, 0, -26); g.add(amb); obs(-150, -26, 2.6, 1.2, 2.6); door('hospital', -180, -32 + 8); }
  /* 🛒 market (içine girilir) + 🍕 pizzacı */
  marketBuild(40, -40);
  bld({ x: 92, z: -32, w: 18, h: 6, d: 14, face: 's', wall: '#fff3e0', win: '#ffe082', roof: 0xd84315, trim: 0xd84315, sign: '🍕 SFT PİZZA', sbg: '#d84315', colHex: 0xfff3e0, name: 'pizza' }); door('rest2', 92, -21);
  for (const [a, b] of [[22, -12], [60, -12]]) { const c = carMesh(pick([0xe53935, 0x43a047, 0xfdd835, 0xffffff, 0x8e24aa])); c.position.set(a, 0, b); g.add(c); obs(a, b, 2.2, 1.1, 1.6); }
  /* 🛍️ AVM */
  { const B = bld({ x: 180, z: -66, w: 74, h: 16, d: 44, face: 's', wall: '#eceff1', win: '#80cbc4', roof: 0x78909c, trim: 0x00897b, sign: '🛍️ SFT AVM', sbg: '#00695c', colHex: 0xeceff1, name: 'avm' });
    const gl = box(30, 12, .3, new T.MeshStandardMaterial({ color: 0x9fe0ff, roughness: .05, metalness: .5, transparent: true, opacity: .55 }), 0, 7, 22.2, B.g, false); gl.renderOrder = 2;
    for (const [i, c] of [0xe91e63, 0x3f51b5, 0xff9800, 0x4caf50].entries()) box(6, 4, .2, M(c), -33 + i * 8.2, 10, 22.3, B.g, false);
    for (let k = 0; k < 5; k++) { const c = carMesh(pick([0xe53935, 0x1e88e5, 0xfdd835, 0x9e9e9e, 0x212121])); c.position.set(150 + k * 13, 0, -24 + (k % 2) * 6); c.rotation.y = Math.PI / 2; g.add(c); obs(150 + k * 13, -24 + (k % 2) * 6, 1.1, 2.2, 1.6); }
    door('avm', 180, -40); }
  /* ⛲ park: fıskiye, oyun parkı, banklar, koşu pisti; 🏀 saha + 🏋️ spor salonu */
  { const px = 60, pz = 60, path = M(0xd7ccc8, { roughness: .95 }); for (const [w, d] of [[96, 4], [4, 96]]) { const p = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), path); p.position.set(px, .05, pz); p.receiveShadow = true; g.add(p); }
    const trk = new T.Mesh(new T.RingGeometry(40, 44.5, 64).rotateX(-Math.PI / 2), M(0xc0392b, { roughness: .9 })); trk.position.set(px, .06, pz); g.add(trk); const tl = new T.Mesh(new T.RingGeometry(42.15, 42.35, 64).rotateX(-Math.PI / 2), M(0xffffff)); tl.position.set(px, .07, pz); g.add(tl);
    cyl(6, 6.4, .8, M(0xbdbdbd), px, .4, pz, g, 24); const wtr = new T.Mesh(new T.CircleGeometry(5.6, 24).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x4fc3f7, roughness: .1, transparent: true, opacity: .85 })); wtr.position.set(px, .72, pz); g.add(wtr); cyl(.4, .6, 2, M(0xbdbdbd), px, 1.6, pz, g, 10); obsR(px, pz, 6.4, .8);
    const jet = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(240 * 3), 3)), new T.PointsMaterial({ color: 0xe1f5fe, size: .22, transparent: true, opacity: .85, depthWrite: false })); jet.position.set(px, 0, pz); jet.frustumCulled = false; g.add(jet); YK.jet = jet;
    // oyun parkı
    const pg = new T.Mesh(new T.PlaneGeometry(22, 16).rotateX(-Math.PI / 2), M(0xffcc80, { roughness: 1 })); pg.position.set(px - 22, .055, pz + 22); g.add(pg);
    const st = M(0xe53935, { metalness: .3 }); for (const s of [-1, 1]) { const a = cyl(.07, .07, 3.4, st, px - 28 + s * 2.6, 1.6, pz + 18, g, 6); a.rotation.z = s * .18; } box(5.6, .12, .12, st, px - 28, 3.2, pz + 18, g); YK.swings = [];
    for (const s of [-1, 1]) { const sw = new T.Group(); sw.position.set(px - 28 + s * 1.1, 3.2, pz + 18); g.add(sw); for (const q of [-.25, .25]) box(.03, 2.4, .03, M(0x9e9e9e), q, -1.2, 0, sw, false); box(.7, .06, .3, M(0x1565c0), 0, -2.4, 0, sw); YK.swings.push(sw); }
    const sl = box(1.1, .1, 5, M(0xfdd835), px - 16, 1.3, pz + 22, g); sl.rotation.x = .5; box(1.4, 2.6, 1.4, M(0x43a047), px - 16, 1.3, pz + 19.6, g); const sw2 = box(4.6, .12, .4, M(0x8e24aa), px - 24, .6, pz + 27, g); YK.seesaw = sw2; cyl(.2, .3, .5, M(0x616161), px - 24, .25, pz + 27, g, 8);
    for (const [a, b, ry] of [[px + 12, pz - 8, 0], [px - 12, pz - 8, 0], [px + 12, pz + 8, Math.PI], [px + 18, pz + 20, Math.PI / 2]]) { const bn = new T.Group(); box(2, .1, .5, M(0x8d6e63), 0, .5, 0, bn); box(2, .5, .08, M(0x8d6e63), 0, .8, .24, bn); bn.position.set(a, 0, b); bn.rotation.y = ry; g.add(bn); }
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; (YK.extraTrees = YK.extraTrees || []).push([px + Math.cos(a) * 49, pz + Math.sin(a) * 49]); } for (const [a, b] of [[px + 25, pz + 28], [px + 30, pz - 25], [px - 28, pz - 26]]) YK.extraTrees.push([a, b]);
    sign(g, '⛲ SFT PARKI', 6, 3.2, px, 10.6, Math.PI, '#2e7d32'); for (const s of [-1, 1]) cyl(.1, .1, 3.6, M(0x5d4037), px + s * 3, 1.8, 10.6, g, 6);
    door('plaza', px, 14); door('track', px, pz - 42, { loop: [0, 1, 2, 3].map(i => { const a = i / 4 * Math.PI * 2 - Math.PI / 2; return { x: px + Math.cos(a) * 42.2, z: pz + Math.sin(a) * 42.2 }; }) });
    // 📖 katalog panosu (park girişinde)
    const bd = new T.Group(); bd.position.set(px + 9, 0, 12.5); bd.rotation.y = Math.PI; g.add(bd); for (const s of [-1, 1]) cyl(.08, .08, 2.6, M(0x37474f), s * 1.5, 1.3, 0, bd, 6); YK.board = { x: px + 9, z: 12.5, g: bd }; obs(px + 9, 12.5, 1.7, .3, 2.6);
    // 🏀 basket sahası + 🏋️ spor salonu
    const ct = new T.Mesh(new T.PlaneGeometry(28, 16).rotateX(-Math.PI / 2), M(0x1565c0)); ct.position.set(165, .06, 36); g.add(ct); const cl = new T.Mesh(new T.RingGeometry(2.6, 2.8, 32).rotateX(-Math.PI / 2), M(0xffffff)); cl.position.set(165, .07, 36); g.add(cl);
    for (const s of [-1, 1]) { cyl(.09, .09, 3.1, M(0x616161), 165 + s * 13.4, 1.55, 36, g, 6); box(.1, 1, 1.5, M(0xffffff), 165 + s * 13, 3.2, 36, g); const hp = new T.Mesh(new T.TorusGeometry(.3, .025, 6, 16), M(0xff5722)); hp.rotation.x = Math.PI / 2; hp.position.set(165 + s * 12.6, 3, 36); g.add(hp); }
    fence(150, 26, 180, 26, [[165, 26, 2]], g); door('court', 165, 22);
    bld({ x: 205, z: 82, w: 32, h: 9, d: 26, face: 'n', wall: '#eeeeee', win: '#ffab91', roof: 0x424242, trim: 0xff5722, sign: '🏋️ SFT SPOR SALONU', sbg: '#e64a19', colHex: 0xeeeeee, name: 'spor' }); door('gym', 205, 66); }
  /* 🎓 üniversite */
  { const ux = -60; bld({ x: ux, z: -212, w: 40, h: 16, d: 18, face: 's', wall: '#f5f5f5', win: '#90caf9', roof: 0x8d6e63, trim: 0xd7ccc8, sign: 'SFT ÜNİVERSİTESİ · REKTÖRLÜK', sbg: '#1a237e', colHex: 0xf5f5f5, name: 'rektörlük' });
    for (let k = 0; k < 6; k++) cyl(.6, .7, 10, M(0xfafafa), ux - 15 + k * 6, 5, -201.5, g, 14); const ped = new T.Mesh(new T.CylinderGeometry(.01, 1, 1, 3, 1), M(0xeeeeee)); ped.rotation.set(Math.PI / 2, 0, Math.PI / 2); ped.scale.set(5, 38, 3); ped.position.set(ux, 12, -201); g.add(ped);
    bld({ x: -100, z: -168, w: 16, h: 13, d: 34, face: 'e', wall: '#ffe0b2', win: '#81d4fa', roof: 0x6d4c41, sign: 'MÜHENDİSLİK', sbg: '#e65100', colHex: 0xffe0b2, name: 'fakülte' });
    bld({ x: -20, z: -168, w: 16, h: 13, d: 34, face: 'w', wall: '#e1bee7', win: '#81d4fa', roof: 0x6d4c41, sign: 'TIP · HUKUK', sbg: '#6a1b9a', colHex: 0xe1bee7, name: 'fakülte' });
    cyl(9, 9, 9, new T.MeshStandardMaterial({ color: 0xb3e5fc, roughness: .1, metalness: .4, transparent: true, opacity: .8 }), ux, 4.5, -168, g, 24); const dome = new T.Mesh(new T.SphereGeometry(9, 24, 12, 0, 6.283, 0, Math.PI / 2), M(0x90a4ae, { metalness: .3 })); dome.position.set(ux, 9, -168); g.add(dome); obsR(ux, -168, 9.2, 13); sign(g, '📚 KÜTÜPHANE', 7, 7, ux, -158.7, 0, '#37474f');
    const lawn = new T.Mesh(new T.PlaneGeometry(90, 28).rotateX(-Math.PI / 2), M(0x66bb6a, { roughness: 1 })); lawn.position.set(ux, .045, -142); g.add(lawn);
    for (const s of [-1, 1]) box(1.4, 6, 1.4, M(0x8d6e63), ux + s * 6, 3, -130, g); box(13.4, 1.6, 1.4, M(0x8d6e63), ux, 6.8, -130, g); sign(g, 'SFT ÜNİVERSİTESİ', 10, 6.8, ux, -129.2, 0, '#1a237e'); for (const s of [-1, 1]) obs(ux + s * 6, -130, .7, .7, 6);
    for (const [a, b] of [[-100, -140], [-20, -140], [-90, -200], [-30, -200]]) (YK.extraTrees = YK.extraTrees || []).push([a, b]);
    door('uni', ux, -126, { box: [-109, -229, -11, -131] }); }
  /* 👮 karakol + 🏦 banka */
  bld({ x: -200, z: -168, w: 32, h: 10, d: 22, face: 's', wall: '#e3f2fd', win: '#64b5f6', roof: 0x1565c0, trim: 0x0d47a1, sign: '👮 SFT KARAKOLU', sbg: '#0d47a1', colHex: 0xe3f2fd, name: 'karakol' }); door('police', -200, -150);
  for (const a of [-214, -186]) { const pc = carMesh(0xffffff, 0x1565c0, true); pc.position.set(a, 0, -142); g.add(pc); obs(a, -142, 2.2, 1.1, 1.6); }
  { const B = bld({ x: -146, z: -168, w: 22, h: 12, d: 18, face: 's', wall: '#f5f0e6', win: '#a5d6a7', roof: 0x795548, trim: 0xa1887f, sign: '🏦 SFT BANKASI', sbg: '#2e7d32', colHex: 0xf5f0e6, name: 'banka' }); for (let k = 0; k < 4; k++) cyl(.4, .45, 8, M(0xfafafa), -154 + k * 5.3, 4, -158.3, g, 12); door('bank', -146, -152); }
  /* 🏢 iş merkezi (SFT Plaza) */
  { const B = bld({ x: 52, z: -184, w: 30, h: 56, d: 26, face: 's', wall: '#90a4ae', win: '#b3e5fc', roof: 0x37474f, trim: 0x263238, sign: '🏢 SFT PLAZA', sbg: '#263238', colHex: 0x90a4ae, name: 'plaza' }); door('jobs', 52, -167);
    bld({ x: 96, z: -170, w: 22, h: 26, d: 22, face: 'w', wall: '#cfd8dc', win: '#90caf9', roof: 0x546e7a, colHex: 0xcfd8dc, name: 'ofis' }); }
  /* 🏘️ apartmanlar */
  for (const [x, z, h, c] of [[160, -200, 22, '#ffe0b2'], [205, -200, 30, '#d7ccc8'], [160, -150, 18, '#c5cae9'], [205, -150, 26, '#f8bbd0'], [-200, 152, 14, '#ffecb3'], [-160, 152, 18, '#dcedc8'], [-215, 75, 0, ''], [200, 152, 0, '']]) if (h) bld({ x, z, w: 24, h, d: 18, face: 's', wall: c, win: '#9fd3ff', roof: 0x8d6e63, colHex: new T.Color(c).getHex(), name: 'apartman' });
  /* 🏨 otel + havuz, ☕ deniz kafe */
  { const B = bld({ x: 60, z: 140, w: 44, h: 28, d: 16, face: 'n', wall: '#fff8e1', win: '#4fc3f7', roof: 0x00838f, trim: 0x00838f, sign: '🏨 SFT OTEL ★★★★★', sbg: '#006064', colHex: 0xfff8e1, name: 'otel' });
    for (let f = 1; f < 8; f++) box(44.6, .2, 1.4, M(0xffffff), 0, f * 3.5, 8.6, B.g, false);
    const pool = new T.Mesh(new T.PlaneGeometry(22, 9).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x29b6f6, roughness: .05, transparent: true, opacity: .9 })); pool.position.set(60, .08, 164); g.add(pool); box(23, .14, 10, M(0xeceff1), 60, .03, 164, g, false);
    for (let k = 0; k < 6; k++) { const l = box(.8, .2, 2, M(0xffffff), 46 + k * 5.6, .35, 172.5, g); l.rotation.x = -.15; const u = cyl(.03, .03, 2.4, M(0x9e9e9e), 48.5 + k * 5.6, 1.2, 173, g, 6); const ub = new T.Mesh(new T.ConeGeometry(1.4, .6, 10), M(pick([0xff7043, 0x29b6f6, 0xfdd835]))); ub.position.set(48.5 + k * 5.6, 2.5, 173); g.add(ub); }
    door('hotel', 60, 128); }
  { const B = bld({ x: 180, z: 146, w: 22, h: 5, d: 12, face: 'n', wall: '#e0f7fa', win: '#4dd0e1', roof: 0x0277bd, trim: 0x0277bd, sign: '☕ DENİZ KAFE', sbg: '#0277bd', colHex: 0xe0f7fa, name: 'kafe' });
    for (let k = 0; k < 4; k++) { cyl(.5, .5, .06, M(0xffffff), 170 + k * 6.5, .75, 160, g, 12); cyl(.04, .04, .75, M(0x9e9e9e), 170 + k * 6.5, .37, 160, g, 6); const ub = new T.Mesh(new T.ConeGeometry(1.5, .5, 10), M(0x0288d1)); ub.position.set(170 + k * 6.5, 2.4, 160); g.add(ub); cyl(.03, .03, 2.2, M(0x9e9e9e), 170 + k * 6.5, 1.3, 160, g, 6); }
    door('rest1', 180, 134); }
  /* 🏖️ plaj: şemsiyeler, havlular, cankurtaran kulesi; 🛥️ iskele + tekne */
  { for (let k = 0; k < 18; k++) { const x = -230 + k * 26 + RR(-4, 4), z = 200 + RR(-4, 10); if (Math.abs(x - 60) < 8) continue; cyl(.04, .04, 2.6, M(0xeeeeee), x, 1.3, z, g, 6); const ub = new T.Mesh(new T.ConeGeometry(1.7, .7, 12), M(pick([0xff7043, 0x29b6f6, 0xfdd835, 0xec407a, 0x66bb6a]))); ub.position.set(x, 2.7, z); g.add(ub); box(1, .03, 2, M(pick([0xffffff, 0xe91e63, 0x3f51b5, 0xffeb3b])), x + 1.6, .05, z + .4, g, false); }
    const lt = new T.Group(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = cyl(.07, .07, 3, M(0xffffff), a, 1.5, b, lt, 6); } box(2.6, .15, 2.6, M(0xffffff), 0, 3, 0, lt); box(2.4, 1, .1, M(0xe53935), 0, 3.6, -1.2, lt); lt.position.set(-120, 0, 214); g.add(lt);
    door('beach', -60, 196);
    const pier = M(0x8d6e63, { roughness: .9 }); box(4, .3, 108, pier, 60, .2, 246, g); for (let z = 196; z < 300; z += 6) for (const s of [-1, 1]) cyl(.12, .12, 2.6, M(0x5d4037), 60 + s * 1.8, -.9, z, g, 6);
    YK.obs.push({ box: true, slab: true, stand: true, x: CX + 60, z: CZ + 246, hx: 2, hz: 54, r: 54, h: .35, top: .35, y0: -2, pass: false, yk: true });
    door('pier', 60, 194); YK.dock = { x: 66, z: 294 };
    const bt = new T.Group(), hull = new T.Mesh(new T.BoxGeometry(4, 1.4, 12), M(0xffffff)); hull.position.y = .3; bt.add(hull); box(4.05, .3, 12.05, M(0x1565c0), 0, -.2, 0, bt); const bow = new T.Mesh(new T.ConeGeometry(2, 3, 4), M(0xffffff)); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, .35); bow.position.set(0, .3, 7.4); bt.add(bow);
    box(3, 1.8, 4, M(0xe3f2fd), 0, 1.9, -2, bt); box(3.4, .15, 5, M(0x0d47a1), 0, 2.9, -2, bt); sign(bt, 'MAVİ TUR', 2.8, 2.2, 0, 1.6, 1.98, '#0d47a1'); for (let k = 0; k < 5; k++) { const p = pedMesh(pick([0xe53935, 0x43a047, 0xfdd835, 0x8e24aa, 0x00acc1]), k % 2 === 0); p.h.position.set(k % 2 ? 1.1 : -1.1, .95, 1 + (k >> 1) * 1.6); bt.add(p.h); try { G.animateStick(p.r, .1, { speed: 0, sit: true }); } catch (e) {} }
    g.add(bt); const route = new T.CatmullRomCurve3([[66, 294], [150, 320], [220, 372], [80, 410], [-110, 386], [-180, 320], [-40, 300]].map(([x, z]) => new T.Vector3(x, 0, z)), true);
    YK.boat = { g: bt, route, len: route.getLength(), u: 0, state: 'dock', wait: 16 }; bt.position.set(66, .25, 294); }
}
function marketBuild(mx, mz) {   // 🛒 içine girilen market: duvarlar, raflar, dolaplar, kasalar; dev için sökülebilen çatı
  const g = YK.g, W = 36, D = 22, H = 6.5, gi = new T.Group(); g.add(gi); const wall = new T.MeshStandardMaterial({ map: facadeTex('#ffffff', '#ffe082'), roughness: .8 }), front = mz + D / 2;
  const mob = [], wl = (w, d, x, z, h = H, y = h / 2) => { box(w, h, d, wall, x, y, z, gi); mob.push(obs(x, z, w / 2, d / 2, h)); };
  wl(W, .3, mx, mz - D / 2); wl(.3, D, mx - W / 2, mz); wl(.3, D, mx + W / 2, mz); wl((W - 4) / 2, .3, mx - W / 4 - 1, front); wl((W - 4) / 2, .3, mx + W / 4 + 1, front); box(4, H - 3, .3, wall, mx, H - (H - 3) / 2, front, gi);
  box(W - .6, .08, D - .6, M(0xeceae4, { roughness: .5 }), mx, .06, mz, gi); box(W, 1.2, .35, M(0xe53935), mx, H - .8, front + .05, gi); sign(gi, '🛒 SFT MARKET', 12, H - .8, mx, front + .25, 0, '#c62828');
  box(3.8, 2.8, .1, new T.MeshStandardMaterial({ color: 0xb3e5fc, transparent: true, opacity: .35 }), mx - 7, 1.6, front + .2, gi, false); box(3.8, 2.8, .1, new T.MeshStandardMaterial({ color: 0xb3e5fc, transparent: true, opacity: .35 }), mx + 7, 1.6, front + .2, gi, false);
  const sh = M(0xb0bec5, { metalness: .4, roughness: .5 }), N = 5 * 2 * 3 * 20, PI = new T.InstancedMesh(new T.BoxGeometry(.34, .42, .3), new T.MeshStandardMaterial({ roughness: .6 }), N); PI.castShadow = true; gi.add(PI);
  const q = new T.Matrix4(), pc = [0xe53935, 0xfdd835, 0x43a047, 0x1e88e5, 0xfb8c00, 0x8e24aa, 0xffffff, 0x6d4c41, 0x00acc1, 0xf06292], cc = new T.Color(); let ii = 0;
  for (let r = 0; r < 5; r++) { const sx = mx - 12 + r * 6; box(1.2, 2.2, 10, sh, sx, 1.1, mz - 2, gi); mob.push(obs(sx, mz - 2, .7, 5.1, 2.2)); for (let lv = 0; lv < 3; lv++) box(1.6, .05, 10, sh, sx, .45 + lv * .7, mz - 2, gi, false);
    for (const sd of [-1, 1]) for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 20; k++) { q.makeTranslation(sx + sd * .6, .7 + lv * .7, mz - 6.8 + k * .5); PI.setMatrixAt(ii, q); PI.setColorAt(ii, cc.setHex(pc[(r * 3 + lv + (k >> 2)) % pc.length])); ii++; } }
  PI.instanceMatrix.needsUpdate = true; if (PI.instanceColor) PI.instanceColor.needsUpdate = true;
  box(W - 2, 2.3, .9, new T.MeshStandardMaterial({ color: 0xbbdefb, roughness: .1, metalness: .3, transparent: true, opacity: .75 }), mx, 1.15, mz - D / 2 + .9, gi); mob.push(obs(mx, mz - D / 2 + .9, W / 2 - 1, .5, 2.3));
  for (let k = 0; k < 3; k++) { box(2.4, 1, 1, M(0x37474f), mx - 9 + k * 6, .5, front - 3, gi); box(.5, .4, .1, M(0x212121), mx - 9 + k * 6, 1.25, front - 3, gi); mob.push(obs(mx - 9 + k * 6, front - 3, 1.2, .5, 1)); }
  const RF = new T.Group(); RF.position.set(mx, H + .2, mz); g.add(RF); box(W + .3, .4, D + .3, M(0x9e9e9e, { roughness: .9 }), 0, 0, 0, RF); for (const [a, b] of [[-10, -4], [6, 4], [12, -5]]) box(3, 1.2, 2, M(0xcfd8dc, { metalness: .5 }), a, .8, b, RF);
  YK.mk = { gi, RF, PI, N, x: mx, z: mz, hx: W / 2, hz: D / 2, H, D, st: 0, k: 0, taken: [], broken: false };
  YK.mk.cashier = { x: mx - 9, z: front - 4.2 }; YK.mkB = { x: mx, z: mz, hx: W / 2, hz: D / 2, h: H, col: 0xffffff, ob: mob, objs: [gi, RF], broken: false, market: true }; (YK.extraB = YK.extraB || []).push(YK.mkB);
  door('market', mx, front + 3);
}
function carMesh(col, col2, police) {
  const g = new T.Group(), b = M(col, { metalness: .35, roughness: .4 }); box(4.2, .85, 1.9, b, 0, .7, 0, g); box(2.3, .75, 1.75, M(col2 || 0x263238, { roughness: .25, metalness: .2 }), -.15, 1.45, 0, g);
  for (const a of [-1.35, 1.35]) for (const s of [-1, 1]) { const w = cyl(.36, .36, .28, M(0x212121), a, .36, s * .92, g, 12); w.rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) box(.06, .18, .35, M(0xfffde7, { emissive: 0xfff59d, emissiveIntensity: .5 }), 2.1, .78, s * .65, g, false);
  if (police) { box(.4, .18, 1.2, M(0xe53935, { emissive: 0xff1744, emissiveIntensity: .7 }), -.15, 1.92, -.3, g, false); box(.4, .18, .6, M(0x2962ff, { emissive: 0x2962ff, emissiveIntensity: .7 }), -.15, 1.92, .45, g, false); box(4.22, .25, 1.92, M(0x1565c0), 0, .8, 0, g, false); }
  return g;
}

/* ---------- 🚶 kasabalılar: kaldırımda yürüyenler, bahçede oynayan çocuklar, plajdakiler (kaçarlar, ezilmezler) ---------- */
const PCOL = [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00, 0x00acc1, 0x6d4c41, 0xec407a, 0x546e7a];
function pedMesh(col, fem, kid) { const r = G.createStickman(col), h = new T.Group(); h.add(r.stick); r.noTalk = true; r.stick.traverse(o => { if (o.isMesh) o.castShadow = true; });
  try { const hair = M(pick([0x3e2723, 0x5d4037, 0x212121, 0x8d6e63, 0xd7a35a]), { roughness: .7 }); if (fem) { const hs = new T.Mesh(new T.SphereGeometry(.2, 10, 6, 0, 6.283, 0, 1.9), hair); hs.position.set(0, .03, -.02); r.head.add(hs); const tl = new T.Mesh(new T.CylinderGeometry(.08, .05, .34, 6), hair); tl.position.set(0, -.17, -.15); r.head.add(tl); } else { const hs = new T.Mesh(new T.SphereGeometry(.195, 10, 5, 0, 6.283, 0, 1.15), hair); hs.position.y = .04; r.head.add(hs); } } catch (e) {}
  if (kid) h.scale.setScalar(.66); return { r, h }; }
function ped(x, z, o = {}) { const fem = o.fem != null ? o.fem : rr() < .5, p = pedMesh(o.col || pick(PCOL), fem, o.kid); p.h.position.set(CX + x, 0, CZ + z); p.h.rotation.y = o.ry || 0; YK.pg.add(p.h);
  const n = { r: p.r, h: p.h, kid: !!o.kid, fem, home: { x: CX + x, z: CZ + z, ry: o.ry || 0 }, path: o.path ? o.path.map(([a, b]) => ({ x: CX + a, z: CZ + b })) : null, pi: o.pi || 0, sp: o.sp || RR(1.1, 1.6), pose: o.pose || null, box: o.box || null, tgt: null, tT: 0, ph: rr() * 6, flee: null, line: o.line || null };
  n.spk = { holder: p.h, body: p.h, rig: p.r, fem, kid: !!o.kid }; YK.peds.push(n); return n; }
function blockLoop(bx, bz, w, d) { const a = w / 2 + 7.5, b = d / 2 + 7.5; return [[bx - a, bz - b], [bx + a, bz - b], [bx + a, bz + b], [bx - a, bz + b]]; }
function pedsBuild() {
  const loops = [blockLoop(-60, 60, 105, 105), blockLoop(60, 60, 105, 105), blockLoop(-60, -60, 105, 105), blockLoop(60, -60, 105, 105), blockLoop(180, -60, 105, 105), blockLoop(-180, -60, 105, 105), blockLoop(60, -180, 105, 105), blockLoop(-60, -180, 105, 105)];
  for (let k = 0; k < 18; k++) { const L = loops[k % loops.length], rev = k % 2, pth = rev ? L.slice().reverse() : L, i0 = (k * 3) % 4, t = rr(), a = pth[i0], b = pth[(i0 + 1) % 4], n = ped(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, { path: pth, pi: (i0 + 1) % 4 }); if (k % 6 === 0) n.night = true; }
  for (let k = 0; k < 8; k++) ped(RR(-95, -25), RR(-48, -16), { kid: true, pose: 'play', box: [-100, -50, -20, -14], sp: 2.4 });   // 🏫 bahçede oynayan çocuklar
  ped(-52, -40, { pose: 'idle', ry: 0, line: 'teacher', col: 0x5d4037 });
  for (const [x, z, ry] of [[63, 52, 0], [48, 68, Math.PI / 2], [72, 48, -1]]) ped(x, z, { pose: 'idle', ry });
  for (const [x, z] of [[33, 82], [38, 78], [40, 86]]) ped(x, z, { kid: true, pose: 'play', box: [26, 72, 48, 90], sp: 2 });
  for (const [x, z, ry] of [[72, 52, Math.PI], [48, 52, Math.PI]]) ped(x, z, { pose: 'sit', ry });
  for (let k = 0; k < 7; k++) ped(-220 + k * 62 + RR(-4, 4), 204 + RR(-3, 6), { pose: rr() < .6 ? 'sit' : 'idle', ry: Math.PI + RR(-.6, .6) });
  for (const [x, z] of [[30, -4], [50, -6], [170, -32], [190, -30]]) ped(x, z, { pose: 'shop', ry: Math.PI + RR(-1, 1) });
  ped(YK.mk.cashier.x, YK.mk.cashier.z, { pose: 'idle', ry: Math.PI, line: 'cashier', col: 0xc62828 });
  for (const [x, z] of [[-206, -146], [-194, -146]]) ped(x, z, { pose: 'idle', ry: 0, col: 0x1a237e, line: 'police' });
  for (const [x, z] of [[-70, -138], [-50, -142], [-64, -150]]) ped(x, z, { pose: 'idle', ry: rr() * 6 });
  for (const [x, z] of [[54, 168], [66, 168]]) ped(x, z, { pose: 'sit', ry: 0 });
}
function carsBuild() {
  const outer = [[-237, -237], [237, -237], [237, 182], [-237, 182]], inner = [[-117, -117], [117, -117], [117, 117], [-117, 117]], outerR = [[-243, 188], [243, 188], [243, -243], [-243, -243]], innerR = [[-123, 123], [123, 123], [123, -123], [-123, -123]];
  const loops = [outer, outer, outerR, inner, innerR, inner];
  loops.forEach((L, k) => { const pts = L.map(([x, z]) => new T.Vector3(x, 0, z)), segs = pts.map((p, i) => [p, pts[(i + 1) % pts.length]]), len = segs.reduce((s, [a, b]) => s + a.distanceTo(b), 0), m = carMesh(PCOL[k * 3 % PCOL.length]); YK.g.add(m); YK.cars.push({ m, segs, len, u: k * 210 % len, sp: 9 + k % 3 }); });
}

/* ---------- 🧭 işaret: ışık sütunu + mini harita + rota ---------- */
let beam = null, beamIc = null;
function beamMake() { if (beam) return; beam = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 70, 16, 1, true), new T.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide })); beam.position.y = 35; beam.renderOrder = 3;
  const ring = new T.Mesh(new T.RingGeometry(2.2, 3, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: .8, depthWrite: false })); ring.position.y = -34.8; beam.add(ring); beam.visible = false; YK.g.add(beam); }
function curMk() { return YK.userMk || YK.taskMk; }
function mark(p, label) { YK.taskMk = p ? { x: p.x, z: p.z, label: label || '' } : null; }
function guide(k) { const P = YK.P[k]; if (!P) return; YK.userMk = { x: P.door.x, z: P.door.z, label: `${PL[k][0]} ${adT(PL[k][1])}`, k }; G.showMsg(`📍 ${adT('Yol gösteriliyor')}: ${PL[k][0]} ${adT(PL[k][1])}`, 2.2); }
function go(k) { const P = YK.P[k]; if (!P) return; YK.userMk = null; catClose(); G.teleportTo('yasam', CX + P.door.x, CZ + P.door.z, Math.PI, `${PL[k][0]} ${adT(PL[k][1])}`); }
// 🛣️ rota: kaldırımlardan (yolların kenarından) giden köşeli yol
function route(ax, az, bx, bz) { const nz = v => RZ.reduce((b, q) => Math.abs(q - v) < Math.abs(b - v) ? q : b, RZ[0]), nx = v => RX.reduce((b, q) => Math.abs(q - v) < Math.abs(b - v) ? q : b, RX[0]); const z0 = nz(az), x1 = nx(bx); return [{ x: ax, z: az }, { x: ax, z: z0 }, { x: x1, z: z0 }, { x: x1, z: bz }, { x: bx, z: bz }]; }
function lp() { const P = G.player.position; return { x: P.x - CX, z: P.z - CZ }; }

/* ---------- 🗺️ mini harita + 📖 katalog ---------- */
function css() {
  if ($('ykCss')) return; const s = document.createElement('style'); s.id = 'ykCss';
  s.textContent = `#ykMini{position:fixed;left:12px;top:calc(92px + env(safe-area-inset-top));z-index:45;display:none;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.8);cursor:pointer;background:#5f8f3c}
#ykMini canvas{display:block;width:124px;height:124px}#ykMini b{position:absolute;left:0;right:0;bottom:0;background:rgba(10,16,30,.75);color:#fff;font:700 11px system-ui;padding:2px 4px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ykMini i{position:absolute;top:3px;right:4px;font-style:normal;background:rgba(255,255,255,.9);border-radius:8px;padding:0 5px;font:800 11px system-ui;color:#1565c0}
@media (max-width:640px){#ykMini canvas{width:96px;height:96px}#ykMini{top:calc(124px + env(safe-area-inset-top))}}
#ykCat{position:fixed;inset:0;z-index:61;display:none;align-items:center;justify-content:center;background:rgba(5,8,18,.6)}
#ykCat>div{background:#fffdf7;color:#1b1b1b;border-radius:20px;width:min(760px,95vw);max-height:90vh;overflow:auto;padding:14px 16px;font:15px system-ui;box-shadow:0 10px 40px rgba(0,0,0,.4)}
#ykCat h2{margin:0 0 4px;font:900 21px system-ui}#ykCat .sub{color:#555;font-size:13px;margin-bottom:8px}#ykCat canvas{width:100%;max-width:520px;display:block;margin:0 auto 10px;border-radius:14px;cursor:pointer}
#ykCat .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px}#ykCat .cd{background:#f1f5f9;border-radius:14px;padding:10px;border:2px solid transparent}#ykCat .cd.on{border-color:#ffb300;background:#fff8e1}
#ykCat .cd .t{font:800 16px system-ui}#ykCat .cd .d{font-size:12.5px;color:#455a64;margin:3px 0 6px;line-height:1.35}#ykCat .cd .a{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:7px}#ykCat .cd .a span{background:#e3f2fd;color:#0d47a1;border-radius:9px;padding:1px 7px;font-size:11.5px;font-weight:700}
#ykCat .cd .bt{display:flex;gap:6px}#ykCat .cd button{flex:1;border:0;border-radius:11px;padding:8px;font:800 13px system-ui;background:#ffe082;color:#5d4037}#ykCat .cd button.g{background:#1565c0;color:#fff}#ykCat .x{float:right;border:0;background:#eee;border-radius:10px;padding:4px 10px;font:700 14px system-ui}`;
  document.head.appendChild(s);
  const mm = document.createElement('div'); mm.id = 'ykMini'; mm.innerHTML = '<canvas width="248" height="248"></canvas><i>📖</i><b></b>'; document.body.appendChild(mm); mm.addEventListener('click', () => catOpen());
  const ct = document.createElement('div'); ct.id = 'ykCat'; ct.innerHTML = '<div></div>'; document.body.appendChild(ct); ct.addEventListener('click', e => { if (e.target.id === 'ykCat') catClose(); });
}
const MB = { x0: -275, x1: 275, z0: -275, z1: 330 };
const MP = { home: [-60, 40], school: [-60, -64], uni: [-60, -192], market: [36, -44], rest2: [96, -28], avm: [180, -70], hospital: [-180, -52], police: [-206, -176], bank: [-144, -176], jobs: [52, -196], plaza: [44, 50], track: [104, 64], court: [160, 30], gym: [205, 90], hotel: [60, 140], rest1: [180, 150], beach: [-60, 205], pier: [60, 262] };
const mpt = k => { const q = MP[k]; return q ? { x: q[0], z: q[1] } : YK.P[k].door; };
function drawMap(c, S, opt = {}) {
  const sx = S / (MB.x1 - MB.x0), sz = S / (MB.z1 - MB.z0), k = Math.min(sx, sz), ox = (S - (MB.x1 - MB.x0) * k) / 2, oz = (S - (MB.z1 - MB.z0) * k) / 2, X = x => ox + (x - MB.x0) * k, Z = z => oz + (z - MB.z0) * k;
  c.fillStyle = '#6aa046'; c.fillRect(0, 0, S, S); c.fillStyle = '#e8d39a'; c.fillRect(0, Z(190), S, S); c.fillStyle = '#2c9fd8'; c.fillRect(0, Z(SEA0), S, S);
  c.fillStyle = '#c9c1b1'; c.fillRect(X(-109), Z(-109), (98) * k, 98 * k); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(X(60), Z(60), 42 * k, 0, 6.283); c.lineWidth = Math.max(1, 4 * k); c.strokeStyle = '#c0392b'; c.stroke();
  c.strokeStyle = '#4a4d52'; c.lineWidth = Math.max(2, 12 * k); c.lineCap = 'square'; for (const x of RX) { c.beginPath(); c.moveTo(X(x), Z(ZT)); c.lineTo(X(x), Z(ZB)); c.stroke(); } for (const z of RZ) { c.beginPath(); c.moveTo(X(XL), Z(z)); c.lineTo(X(XR), Z(z)); c.stroke(); }
  c.strokeStyle = '#8d6e63'; c.lineWidth = Math.max(2, 4 * k); c.beginPath(); c.moveTo(X(60), Z(192)); c.lineTo(X(60), Z(300)); c.stroke();
  c.fillStyle = '#9e9e9e'; for (const B of YK.bld) { c.fillStyle = B.broken ? '#795548' : '#b0b6bd'; c.fillRect(X(B.x - B.hx), Z(B.z - B.hz), B.hx * 2 * k, B.hz * 2 * k); }
  if (YK.home) { c.fillStyle = '#ff8a65'; c.fillRect(X(YK.home.x - YK.home.hx), Z(YK.home.z - YK.home.hz), YK.home.hx * 2 * k, YK.home.hz * 2 * k); } if (YK.mk) { c.fillStyle = '#ef9a9a'; c.fillRect(X(YK.mk.x - YK.mk.hx), Z(YK.mk.z - YK.mk.hz), YK.mk.hx * 2 * k, YK.mk.hz * 2 * k); }
  const mk = curMk(), me = lp();
  if (mk) { const R0 = route(me.x, me.z, mk.x, mk.z); c.strokeStyle = '#ffeb3b'; c.lineWidth = Math.max(2, S / 70); c.setLineDash([S / 40, S / 70]); c.beginPath(); R0.forEach((p, i) => i ? c.lineTo(X(p.x), Z(p.z)) : c.moveTo(X(p.x), Z(p.z))); c.stroke(); c.setLineDash([]); }
  const fs = Math.max(10, S / (opt.big ? 24 : 13)); c.font = `${fs}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [kk, P] of Object.entries(YK.P)) { if (!PL[kk]) continue; const q = mpt(kk), sel = (mk && mk.k === kk) || opt.sel === kk; if (sel) { c.fillStyle = '#ffeb3b'; c.beginPath(); c.arc(X(q.x), Z(q.z), fs * .75, 0, 6.283); c.fill(); } c.fillText(PL[kk][0], X(q.x), Z(q.z)); if (opt.big) { c.font = `700 ${fs * .48}px system-ui`; const tw = c.measureText(adT(PL[kk][1])).width; c.fillStyle = 'rgba(255,255,255,.82)'; c.fillRect(X(q.x) - tw / 2 - 3, Z(q.z) + fs * .58, tw + 6, fs * .56); c.fillStyle = '#111'; c.fillText(adT(PL[kk][1]), X(q.x), Z(q.z) + fs * .87); c.font = `${fs}px system-ui`; } }
  if (mk && !mk.k) { c.fillStyle = '#ffeb3b'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(X(mk.x), Z(mk.z), fs * .55, 0, 6.283); c.fill(); c.stroke(); }
  if (on()) { const f = G.facing || 0, px = X(me.x), pz = Z(me.z), r = Math.max(5, S / 24); c.save(); c.translate(px, pz); c.rotate(-f + Math.PI); c.fillStyle = '#ffffff'; c.strokeStyle = '#d32f2f'; c.lineWidth = Math.max(2, r / 3); c.beginPath(); c.moveTo(0, -r); c.lineTo(r * .75, r * .8); c.lineTo(0, r * .35); c.lineTo(-r * .75, r * .8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  return { X, Z, k, ox, oz };
}
function miniTick() {
  const el = $('ykMini'); if (!el) return; const show = on() && YK.built; el.style.display = show ? 'block' : 'none'; if (!show) return;
  const cv = el.firstChild, c = cv.getContext('2d'); drawMap(c, cv.width); const mk = curMk(), me = lp(), b = el.querySelector('b');
  if (mk) { const d = Math.hypot(mk.x - me.x, mk.z - me.z), cam = new T.Vector3(); G.camera.getWorldDirection(cam); const a = Math.atan2(mk.x - me.x, mk.z - me.z) - Math.atan2(cam.x, cam.z), arrows = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'], i = ((Math.round(-a / (Math.PI / 4)) % 8) + 8) % 8;
    b.textContent = `${arrows[i]} ${mk.label || '📍'} · ${Math.round(d)} m`; b.style.display = 'block'; } else { b.textContent = adT('📖 Katalog: dokun'); }
}
function catOpen(sel) {
  css(); const box0 = $('ykCat').firstChild; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} YK.catOpen = true; const me = lp(), mk = curMk();
  box0.innerHTML = `<button class="x">✕</button><h2>📖 ${adT('Hayat Kataloğu')}</h2><div class="sub">🏘️ ${adT('Hayat Kasabası')} — ${adT('gideceğin yeri seç: haritada sarı rota ve ışık sütunu yolu gösterir.')}</div><canvas width="1040" height="1040"></canvas><div class="gr">` +
    Object.keys(PL).filter(k => YK.P[k]).map(k => { const [ic, nm, ds, acts] = PL[k], P = YK.P[k], d = Math.hypot(P.door.x - me.x, P.door.z - me.z); return `<div class="cd ${(mk && mk.k === k) || sel === k ? 'on' : ''}" data-k="${k}"><div class="t">${ic} ${adT(nm)} <small style="float:right;color:#78909c">${on() ? Math.round(d) + ' m' : ''}</small></div><div class="d">${adT(ds)}</div><div class="a">${acts.map(a => `<span>${adT(a)}</span>`).join('')}</div><div class="bt"><button data-g="${k}">📍 ${adT('Yol göster')}</button><button class="g" data-t="${k}">🚀 ${adT('Git')}</button></div></div>`; }).join('') + '</div>';
  $('ykCat').style.display = 'flex'; const cv = box0.querySelector('canvas'), M0 = drawMap(cv.getContext('2d'), cv.width, { big: true, sel });
  cv.onclick = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * cv.width, z = (e.clientY - r.top) / r.height * cv.height; let best = null, bd = 1e9; for (const [k, P] of Object.entries(YK.P)) { if (!PL[k]) continue; const q = mpt(k), d = Math.hypot(M0.X(q.x) - x, M0.Z(q.z) - z); if (d < bd) { bd = d; best = k; } } if (best && bd < 80) { catOpen(best); const el = box0.querySelector(`.cd[data-k="${best}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  box0.querySelector('.x').onclick = catClose; box0.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { if (!on()) { go(b.dataset.g); return; } guide(b.dataset.g); catClose(); }); box0.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go(b.dataset.t));
}
function catClose() { YK.catOpen = false; const c = $('ykCat'); if (c) c.style.display = 'none'; try { if (G.started && !G.touchMode && !G.paused && !G.lockFailed) setTimeout(() => { if (!YK.catOpen && !(window.__yasam && __yasam.ui())) G.tryLock(); }, 90); } catch (e) {} }

/* ---------- 🏪 market çatısı (dev) ---------- */
function mkRoof(open) { const R = YK.mk; if (!R || R.broken) return false; if (open) { if (R.st === 1 || R.st === 2) return false; R.st = 1; try { G.play('uproot', { gain: .8 }); G.shake = Math.max(G.shake || 0, .25); for (let i = 0; i < 24; i++) G.spawnDust(CX + R.x + RR(-18, 18), R.H + .5, CZ + R.z + RR(-11, 11), .8, 1.4, 0, 0, 0xbdbdbd); } catch (e) {} return true; } if (R.st === 0 || R.st === 3) return false; R.st = 3; try { G.play('land', { gain: .6 }); } catch (e) {} return true; }
function mkTake(n) { const R = YK.mk; if (!R) return; const Z = new T.Matrix4().makeScale(0, 0, 0), q = new T.Matrix4(); for (let c = 0; c < n; c++) { const i = (Math.random() * R.N) | 0; if (R.taken.some(x => x[0] === i)) continue; R.PI.getMatrixAt(i, q); R.taken.push([i, q.clone()]); R.PI.setMatrixAt(i, Z); } R.PI.instanceMatrix.needsUpdate = true; }
function mkRestock() { const R = YK.mk; if (!R || !R.taken.length) return; for (const [i, q] of R.taken) R.PI.setMatrixAt(i, q); R.taken.length = 0; R.PI.instanceMatrix.needsUpdate = true; }
function mkTick(dt, inside) { const R = YK.mk; if (!R) return; if (R.st === 1) { R.k = Math.min(1, R.k + dt / 1.5); if (R.k >= 1) R.st = 2; } else if (R.st === 3) { R.k = Math.max(0, R.k - dt / 1.5); if (R.k <= 0) { R.st = 0; mkRestock(); } }
  const k = R.k, e = k * k * (3 - 2 * k), a = -1.22 * e, hz = R.D / 2 + .25; R.RF.rotation.set(a, 0, Math.sin(k * Math.PI) * .08); R.RF.position.set(R.x, (R.H + .2) * (1 - e) + Math.sin(k * Math.PI) * 14 + e * (Math.sin(-a) * hz + .3), R.z - e * (hz + 1.2 - Math.cos(-a) * hz)); R.RF.visible = !R.broken && (R.st !== 0 || !inside); }

/* ---------- 💥 dev içeri girerse bina çöker (parça parça), ertesi gün tamir ---------- */
function crumble(B, mats) {
  if (B.broken) return; B.broken = true; for (const o of B.ob) o.pass = true; const objs = B.objs || [B.g]; for (const o of objs) o.visible = false;
  const S = G.giantS || 1, n = Math.min(40, 14 + Math.round(B.hx * B.hz / 25)), col = B.col || 0xd7ccc8;
  for (let i = 0; i < n && YK.deb.length < 260; i++) { const s = RR(.8, 2.6) * Math.min(1.6, Math.max(.7, B.h / 10)), m = box(s, s * RR(.5, 1), s * RR(.6, 1.2), M(i % 4 ? col : 0x9e9e9e, { roughness: .95 }), B.x + RR(-B.hx, B.hx), RR(.5, B.h), B.z + RR(-B.hz, B.hz));
    YK.deb.push({ m, v: new T.Vector3(RR(-6, 6), RR(2, 8), RR(-6, 6)), w: new T.Vector3(RR(-3, 3), RR(-3, 3), RR(-3, 3)), hh: m.geometry.parameters.height / 2, rest: false }); }
  const pile = new T.Mesh(new T.ConeGeometry(Math.min(B.hx, B.hz) * 1.05, Math.max(1.5, B.h * .16), 9), M(col, { roughness: 1, flatShading: true })); pile.position.set(B.x, Math.max(1.5, B.h * .16) / 2, B.z); pile.castShadow = pile.receiveShadow = true; YK.g.add(pile); YK.rub.push(pile);
  try { G.play('boom', { gain: .7 }); G.shake = Math.max(G.shake || 0, .55); for (let i = 0; i < 40; i++) G.spawnDust(CX + B.x + RR(-B.hx, B.hx), RR(.5, B.h * .8), CZ + B.z + RR(-B.hz, B.hz), RR(1, 2.4), RR(1.5, 3), RR(-2, 2), RR(-2, 2), 0xbcaaa4); } catch (e) {}
  YK.panicR = Math.max(YK.panicR, 60); YK.panicT = Math.max(YK.panicT, 8);
}
function repair() {
  for (const B of YK.bld.concat(YK.extraB || [])) { if (!B.broken) continue; B.broken = false; for (const o of B.ob) o.pass = false; for (const o of (B.objs || [B.g])) o.visible = true; }
  for (const d of YK.deb) YK.g.remove(d.m); YK.deb.length = 0; for (const p of YK.rub) YK.g.remove(p); YK.rub.length = 0; if (YK.mk) { YK.mk.broken = false; YK.mk.st = 0; YK.mk.k = 0; mkRestock(); }
}
function debTick(dt) { for (const d of YK.deb) { if (d.rest) continue; d.v.y -= 20 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += d.w.x * dt; d.m.rotation.z += d.w.z * dt; const gy = Math.max(seaY(d.m.position.x, d.m.position.z), 0) + d.hh; if (d.m.position.y < gy) { d.m.position.y = gy; d.v.multiplyScalar(.35); d.v.y = Math.abs(d.v.y) * .2; d.w.multiplyScalar(.4); if (d.v.lengthSq() < .3) d.rest = true; } } }
function giantBreak(dt) {
  if (!G.giant) return; const S = G.giantS || 1; if (S < 2.2) return; const p = lp(), P = G.player.position, mv = Math.hypot(G.vel ? G.vel.x : 0, G.vel ? G.vel.z : 0) > 1;
  for (const B of YK.bld) { if (B.broken) continue; const m = .3 + (mv ? S * .3 : 0); if (Math.abs(p.x - B.x) < B.hx + m && Math.abs(p.z - B.z) < B.hz + m && P.y < B.h + 1) crumble(B); else if (S > 6 && Math.abs(p.x - B.x) < B.hx && Math.abs(p.z - B.z) < B.hz && P.y >= B.h - .5) crumble(B); }
  for (const B of YK.extraB || []) { if (B.broken || !(Math.abs(p.x - B.x) < B.hx + .2 && Math.abs(p.z - B.z) < B.hz + .2)) continue; crumble(B); if (B.market) YK.mk.broken = true; if (B.home) G.showMsg(adT('🏠 Evin içinde büyüdün, tavan çöktü! (yarın tamir edilir)'), 2.8); }
}

/* ---------- ⏱️ her kare ---------- */
const hourNow = () => (G.DAY ? G.DAY.t : 12), awake = (n, h) => { if (n.path) return h >= 6.5 && h < 22.5 || n.night; if (n.kid && n.box && n.box[1] < -40) return h >= 8 && h < 16; if (n.home.z - CZ > 195) return h >= 9 && h < 19.5; if (n.line === 'police' || n.line === 'cashier') return true; return h >= 7.5 && h < 21.5; };
function pedsTick(dt) {
  const P = G.player.position, S = G.giantS || 1, gi = G.giant && S >= 1.8; YK.panicT = Math.max(0, YK.panicT - dt); const fr = Math.min(85, Math.max(gi ? 9 + 5.5 * S : 0, YK.panicT > 0 ? YK.panicR : 0)); if (YK.panicT <= 0) YK.panicR = 0;
  const hr = hourNow(); for (const n of YK.peds) { const h = n.h, d = Math.hypot(h.position.x - P.x, h.position.z - P.z); h.visible = d < 160 && (awake(n, hr) || !!n.flee); if (!h.visible) continue; if (d > 100 && !n.flee) continue;
    if (fr && d < fr) { if (!n.flee) n.flee = { x: h.position.x, z: h.position.z }; const dx = h.position.x - P.x, dz = h.position.z - P.z, l = d || 1, sp = n.kid ? 5.5 : 7; h.position.x += dx / l * sp * dt; h.position.z += dz / l * sp * dt; h.position.y = 0; h.rotation.y = Math.atan2(dx, dz); try { G.animateStick(n.r, dt, { speed: sp, running: true }); n.r.armL.sh.rotation.x = n.r.armR.sh.rotation.x = -2.6 + Math.sin(G.elapsed * 14 + n.ph) * .3; } catch (e) {} continue; }
    if (n.flee && fr) { try { G.animateStick(n.r, dt, { speed: 0 }); } catch (e) {} h.rotation.y = Math.atan2(P.x - h.position.x, P.z - h.position.z); continue; }
    if (n.flee && !n.path) { const dx = n.flee.x - h.position.x, dz = n.flee.z - h.position.z, l = Math.hypot(dx, dz); if (l < .3) { h.position.x = n.flee.x; h.position.z = n.flee.z; h.rotation.y = n.home.ry; n.flee = null; } else { const m = Math.min(l, 2 * dt); h.position.x += dx / l * m; h.position.z += dz / l * m; h.rotation.y = Math.atan2(dx, dz); try { G.animateStick(n.r, dt, { speed: 2 }); } catch (e) {} continue; } }
    n.flee = null;
    if (n.path) { const t = n.path[n.pi], dx = t.x - h.position.x, dz = t.z - h.position.z, l = Math.hypot(dx, dz); if (l < .5) { n.pi = (n.pi + 1) % n.path.length; continue; } let sp = n.sp; if (d < 1.6 * S) sp = 0; const m = Math.min(l, sp * dt); h.position.x += dx / l * m; h.position.z += dz / l * m; h.rotation.y = Math.atan2(dx, dz); try { G.animateStick(n.r, dt, { speed: sp }); } catch (e) {} continue; }
    if (n.pose === 'play') { n.tT -= dt; if (!n.tgt || n.tT <= 0) { n.tT = RR(1.5, 4); const b = n.box; n.tgt = { x: CX + RR(b[0], b[2]), z: CZ + RR(b[1], b[3]) }; } const dx = n.tgt.x - h.position.x, dz = n.tgt.z - h.position.z, l = Math.hypot(dx, dz); const sp = l > .4 ? n.sp : 0; if (sp) { const m = Math.min(l, sp * dt); h.position.x += dx / l * m; h.position.z += dz / l * m; h.rotation.y = Math.atan2(dx, dz); } try { G.animateStick(n.r, dt, { speed: sp, running: sp > 2 }); } catch (e) {} continue; }
    try { G.animateStick(n.r, dt, { speed: 0, sit: n.pose === 'sit' }); if (n.pose === 'shop') { n.r.armR.sh.rotation.x = -.15; } } catch (e) {}
    if (d < 8 && n.pose !== 'sit') h.rotation.y += ((Math.atan2(P.x - h.position.x, P.z - h.position.z) - h.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 3);
  }
}
function carsTick(dt) {
  const P = G.player.position, S = G.giantS || 1, hr = hourNow(), night = hr < 6 || hr >= 23;
  for (const [ci, c] of YK.cars.entries()) { c.m.visible = !night || ci % 3 === 0; if (!c.m.visible) continue; let u = c.u, acc = 0, seg = null, t = 0; for (const s of c.segs) { const L = s[0].distanceTo(s[1]); if (u <= acc + L) { seg = s; t = (u - acc) / L; break; } acc += L; } if (!seg) { c.u = 0; continue; }
    const x = seg[0].x + (seg[1].x - seg[0].x) * t, z = seg[0].z + (seg[1].z - seg[0].z) * t, dir = Math.atan2(seg[1].x - seg[0].x, seg[1].z - seg[0].z); c.m.position.set(x, 0, z); c.m.rotation.y = dir - Math.PI / 2;
    const wx = CX + x, wz = CZ + z, ax = P.x - wx, az = P.z - wz, fw = ax * Math.sin(dir) + az * Math.cos(dir), sd = Math.abs(ax * Math.cos(dir) - az * Math.sin(dir)), block = (fw > 0 && fw < 11 + 3 * S && sd < 2.5 + S) || (G.giant && Math.hypot(ax, az) < 20 + 4 * S);
    let block2 = block; if (!block2) for (const n of YK.peds) { if (!n.h.visible) continue; const bx = n.h.position.x - wx, bz = n.h.position.z - wz, f2 = bx * Math.sin(dir) + bz * Math.cos(dir); if (f2 > 0 && f2 < 7 && Math.abs(bx * Math.cos(dir) - bz * Math.sin(dir)) < 2) { block2 = true; break; } }
    c.v = Math.max(0, Math.min(c.sp, (c.v || 0) + (block2 ? -18 : 5) * dt)); c.u = (c.u + c.v * dt) % c.len; }
}
function boatTick(dt) {
  const B = YK.boat; if (!B) return; if (B.state === 'dock') { B.wait -= dt; B.g.position.set(YK.dock.x, .25 + Math.sin(G.elapsed * 1.3) * .06, YK.dock.z); B.g.rotation.y = 0; if (B.wait <= 0) { B.state = 'tour'; B.u = 0; } return; }
  B.u += 10 * dt / B.len; if (B.u >= 1) { B.state = 'dock'; B.wait = 18 + Math.random() * 6; return; } const p = B.route.getPointAt(B.u), tg = B.route.getTangentAt(B.u); B.g.position.set(p.x, .25 + Math.sin(G.elapsed * 1.6) * .1, p.z); B.g.rotation.y = Math.atan2(tg.x, tg.z); B.g.rotation.z = Math.sin(G.elapsed * 1.1) * .03;
}
function decoTick(dt) {
  const t = G.elapsed; if (YK.flag) { YK.flag.rotation.y = Math.sin(t * 1.7) * .15; const p = YK.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(t * 5 + x * 2.4) * .12 * (x + 1.5) / 3); } p.needsUpdate = true; }
  if (YK.swings) YK.swings.forEach((s, i) => s.rotation.x = Math.sin(t * 1.8 + i * 1.7) * .5); if (YK.seesaw) YK.seesaw.rotation.z = Math.sin(t * 1.2) * .22;
  if (YK.jet) { const p = YK.jet.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const ph = ((t * .9 + i / p.count) % 1), a = i * 2.39; const r = ph * 4.6; p.setXYZ(i, Math.cos(a) * r, 2.6 + ph * 3.2 - ph * ph * 5.4, Math.sin(a) * r); } p.needsUpdate = true; }
  if (YK.foam) YK.foam.material.opacity = .35 + Math.sin(t * 1.4) * .2; if (YK.water) YK.water.position.y = -.14 + Math.sin(t * .8) * .03;
  const nk = (G.DAY && (G.DAY.t < 6.5 || G.DAY.t > 19)) ? 1 : 0; if (YK.lampHead) YK.lampHead.material.emissiveIntensity = nk ? 1.6 : .25;
  if (YK.nk !== nk) { YK.nk = nk; for (const m of NIGHT) m.emissiveIntensity = nk ? .85 : 0; }   // 🌙 akşam olunca pencerelerde ışık yanar
}
function boardTex() { if (!YK.board || YK.board.m) return; const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'); drawMap(c, 512, { big: true }); c.fillStyle = 'rgba(13,71,161,.9)'; c.fillRect(0, 0, 512, 54); c.fillStyle = '#fff'; c.font = '900 30px system-ui'; c.textAlign = 'center'; c.fillText('📖 ' + adT('HAYAT KASABASI'), 256, 38);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ map: t })); m.position.set(0, 2.5, -.05); m.rotation.y = 0; YK.board.g.add(m); box(3.2, 3.2, .08, M(0x37474f), 0, 2.5, .02, YK.board.g); YK.board.m = m; }
function tick(dt) {
  if (!on() || !YK.built) { const el = $('ykMini'); if (el && el.style.display !== 'none') el.style.display = 'none'; if (beam) beam.visible = false; return; }
  if (!dt) return; const p = lp();
  pedsTick(dt); carsTick(dt); boatTick(dt); decoTick(dt); debTick(dt); giantBreak(dt);
  const H = YK.home, hb = YK.homeB && YK.homeB.broken, inH = H && !hb && Math.abs(p.x - H.x) < H.hx && Math.abs(p.z - H.z) < H.hz; if (H && !hb) H.roof.visible = !inH || G.giant;
  const R = YK.mk, inM = R && Math.abs(p.x - R.x) < R.hx && Math.abs(p.z - R.z) < R.hz && !G.giant; mkTick(dt, inM);
  const mk = curMk(); beamMake(); if (mk) { beam.visible = true; beam.position.set(mk.x, 35, mk.z); beam.material.opacity = .25 + Math.sin(G.elapsed * 3) * .08; if (YK.userMk && Math.hypot(p.x - mk.x, p.z - mk.z) < 9 * Math.max(1, (G.giantS || 1) * .5)) { G.showMsg(`✅ ${mk.label} — ${adT('geldin!')}`, 2); YK.userMk = null; } } else beam.visible = false;
  if ((YK.mapT -= dt) <= 0) { YK.mapT = .25; miniTick(); }
}
function ground(x, z, y, g) { const lx = x - CX, lz = z - CZ; if (lz < SEA0 - 1) return g; const s = seaY(lx, lz); return g <= .001 ? Math.min(g, s) : g; }
function prompt() {
  try { if (window.__yasam && __yasam.prompt) { const r = __yasam.prompt(); if (r) return r; } } catch (e) {}
  const p = lp(); if (YK.board && Math.hypot(p.x - YK.board.x, p.z - YK.board.z) < 4) return [(G.touchMode ? '👆 ' : 'V — ') + '📖 ' + adT('Hayat Kataloğu'), () => catOpen()];
  if (!(window.__yasam && __yasam.L && __yasam.L.on) && YK.P.home && Math.hypot(p.x - YK.P.home.door.x, p.z - YK.P.home.door.z) < 5) return [(G.touchMode ? '👆 ' : 'V — ') + '🧬 ' + adT('Hayat Modunu başlat'), () => { try { __yasam.setup(); } catch (e) {} }];
  return null;
}
function area() {
  if (!on()) { leave(); return; }
  css(); build(); if (!YK.g.parent) G.scene.add(YK.g); if (!YK.pg.parent) G.scene.add(YK.pg); for (const o of YK.obs) if (!G.obstacles.includes(o)) G.obstacles.push(o);
  try { boardTex(); } catch (e) {} for (const n of YK.peds) { if (n.flee) { n.h.position.x = n.flee.x; n.h.position.z = n.flee.z; n.flee = null; } }
  if (!YK.welcomed) { YK.welcomed = true; setTimeout(() => { if (on()) G.showMsg('🏘️ ' + adT('Hayat Kasabası\'na hoş geldin! Sol üstteki haritaya dokun: 📖 Hayat Kataloğu'), 3.6); }, 900); }
}
function leave() { if (YK.g.parent) G.scene.remove(YK.g); if (YK.pg.parent) G.scene.remove(YK.pg); for (const o of YK.obs) { const i = G.obstacles.indexOf(o); if (i >= 0) G.obstacles.splice(i, 1); } const el = $('ykMini'); if (el) el.style.display = 'none'; catClose(); }
function open(k, cb) { build(); const d = (YK.P[k || 'home'] || { door: { x: 0, z: 10 } }).door; G.teleportTo('yasam', CX + d.x, CZ + d.z, Math.PI, '🏘️ ' + adT('Hayat Kasabası'), cb); }
function panic(r, t) { YK.panicR = Math.max(YK.panicR, r); YK.panicT = Math.max(YK.panicT, t); }

/* ---------- 🛠️ admin ---------- */
try { const cat = ['🏘️ Hayat Kasabası', '🏘️ Life Town', [['yk_go', '🏘️', 'Hayat Kasabası\'na git', 'Go to Life Town', () => { open(); return '🏘️'; }], ['yk_fix', '🔧', 'Kasabayı tamir et', 'Repair town', () => { repair(); return '🔧'; }]]]; if (G.ADM_LIST && G.ADM_F) { G.ADM_LIST.splice(1, 0, cat); for (const [id, ic, tr, en, fn] of cat[2]) G.ADM_F[id] = { id, ic, tr, en, fn }; } } catch (e) {}

function brkAt(p, R) {   // 🤖 meka adımı / yumruğu / lazeri: değdiği yapı çöker (önce içindekiler kaçar)
  if (!YK.built || !p) return 0; let n = 0;
  for (const B of YK.bld.concat(YK.extraB || [])) { if (B.broken) continue; if (Math.abs(p.x - B.x) < B.hx + R && Math.abs(p.z - B.z) < B.hz + R && (p.y == null || B.h == null || p.y < B.h + R)) { panic(70, 6); crumble(B); if (B.market && YK.mk) YK.mk.broken = true; n++; } }
  return n;
}
window.__yk = { tick, area, ground, prompt, open, YK, PL, mark, guide, go, catOpen, catClose, route, seaY, mkRoof, mkTake, repair, panic, brkAt, CX, CZ, ui: () => !!YK.catOpen };
})(window.__sftG);

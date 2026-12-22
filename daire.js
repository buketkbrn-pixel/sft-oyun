/* 🚪 S.F.T · Numaralı daireler (daire.js) — sehir.js yükler, window.__sx yoluyla bağlanır.
   Şehirdeki bir binanın kapısına gel (V): zil panelinden daire seç → kapıyı çal ara sahnesi, konuş, içeri gir.
   İçeride yürü; ev halkıyla yemek ye, resim çiz (çizdiğin tabloya dönüşüp duvara asılır), sohbet et, TV izle.
   Arada bir camdan dev bir el girer, birini omuzlarından tutup götürmeye çalışır: yumrukla (F), bıraksın.
   Silah çekersen (G) ev halkı korkar; camı kırıp dışarı atlayabilirsin. İçeride dev olursan (B) yavaşça büyürsün,
   tavan yıkılır, herkes kaçar, dışarıda bina çöker. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3();
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built;
const BNAME = ['Lale', 'Çınar', 'Papatya', 'Gökkuşağı', 'Yıldız', 'Deniz', 'Güneş', 'Menekşe', 'Ihlamur', 'Zambak', 'Martı', 'Kartal'];
const FAM = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Aydın', 'Arslan', 'Doğan', 'Kılıç', 'Öztürk', 'Koç', 'Kurt'];
const FN = [['Ayşe', 1], ['Mehmet', 0], ['Zeynep', 1], ['Can', 0], ['Elif', 1], ['Emre', 0], ['Defne', 1], ['Mert', 0], ['Selin', 1], ['Burak', 0], ['Ece', 1], ['Ali', 0], ['Nil', 1], ['Kerem', 0]];
const COLS = [0xff3b30, 0xff9500, 0xffcc00, 0x34c759, 0x00c7be, 0x30b0ff, 0x007aff, 0x5856d6, 0xaf52de, 0xff2d55, 0x8d6e63, 0x546e7a];
const CHAT = [['Bu aralar şehir çok kalabalık.', 'Evet, metro sayesinde her yere gidiyorum! 🚇'], ['Dün gece reklam panoları çok güzeldi! ✨', 'Tokyo gibi oldu burası!'], ['Tapır Kahve\'nin latte\'sini denedin mi? ☕', 'Bayılırım ona!'], ['Geçen hafta devler geldi, çok korktuk 😨', 'Neyse ki biri hepsini yendi! 💪'], ['Kedimiz kayboldu, görürsen haber ver 🐱', 'Tabii, gözümü açık tutarım!'], ['Akşam yemeğe kal, makarna yapıyoruz 🍝', 'Çok isterim!'], ['SFT Market\'te indirim var! 🛒', 'Hemen gideyim o zaman!'], ['Yeni bir tarif denedim, kek yaptım 🍰', 'Kokusu buraya kadar geliyor!'], ['Çocuklar bugün çok yaramazdı 😅', 'Çocuk dediğin öyle olur!'], ['Balkondaki domatesler kızardı 🍅', 'Akşama salata yaparız!'], ['Otobüs durağında saatlerce bekledim 🚌', 'Ekrandaki süreye bak, işe yarıyor!'], ['Bizim kedi yine buzdolabının üstünde 🐱', 'Hahaha, oranın kralı o!'], ['Dün gece reklam panoları çok parlaktı', 'Perdeleri kapatmadan uyuyamadım 😄'], ['Yarın pazar kurulacak', 'Erkenden gidip taze sebze alalım'], ['Metro yıkıldı diyorlar, doğru mu? 🚇', 'Bir dev çarpmış, ekipler onarıyor!'], ['Bu akşam film gecesi yapalım mı? 🎬', 'Ben patlamış mısırı hazırlarım! 🍿'], ['Komşunun düğünü varmış 💍', 'Ne giysem acaba?']];
const D = { on: false, sc: null, cam: null, last: 0, t: 0, ph: 'off', b: null, k: -1, num: 0, ppl: [], me: null, yaw: Math.PI, pos: new T.Vector3(), keys: {}, mv: { f: 0, t: 0 }, act: null, gun: false, cine: null, hand: null, props: [], ent: null, camP: new T.Vector3(), camL: new T.Vector3(), handCd: 0, seed: 1, door: null, glass: null, ceil: [], art: null, shards: [], fade: 0, look: null, wasPaused: false };
let rs = 1; const rr = () => (rs = (rs * 48271) % 2147483647) / 2147483647, rpick = a => a[(rr() * a.length) | 0];
const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7 }, o));
function box(w, h, d, mat, x, y, z, par) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (par || D.sc).add(m); return m; }
function cyl(r1, r2, h, mat, x, y, z, par, n = 14) { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), mat); m.position.set(x, y, z); (par || D.sc).add(m); return m; }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const artKey = () => 'sftDaireArt';
function artLoad(id) { try { return (JSON.parse(localStorage.getItem(artKey()) || '{}'))[id] || null; } catch (e) { return null; } }
function artSave(id, url) { try { const a = JSON.parse(localStorage.getItem(artKey()) || '{}'); a[id] = url; const ks = Object.keys(a); while (ks.length > 8) delete a[ks.shift()]; localStorage.setItem(artKey(), JSON.stringify(a)); } catch (e) {} }

/* ---------- 🏢 şehirde kapı ---------- */
function nearBld() { if (!inCity() || G.giant || D.on) return -1; const P = G.player.position; if (P.y > 3) return -1; let L = []; try { L = G.cyBldAt(P.x, P.z, 1.6); } catch (e) {} for (const k of L) { const b = G.CITY.bld[k]; if (!b.dead && !b[5] && b[4] >= 8 && !b.office) return k; } return -1; }
function bInfo(k) { const b = G.CITY.bld[k], fl = Math.max(2, Math.floor(b[4] / 3.4)); return { nm: BNAME[k % BNAME.length] + ' ' + adT('Apartmanı'), no: 1 + (k * 7) % 60, fl, n: Math.min(20, fl * 2) }; }
function famOf(k, num) { rs = (k * 7919 + num * 104729) % 2147483646 + 1; for (let i = 0; i < 4; i++) rr(); const fam = rpick(FAM), n = 2 + ((rr() * 3) | 0), used = new Set(), ppl = []; while (ppl.length < n) { const f = rpick(FN); if (used.has(f[0])) continue; used.add(f[0]); ppl.push({ nm: f[0], girl: f[1], col: rpick(COLS) }); } return { fam, ppl }; }
function bell(k) {
  const I = bInfo(k), el = $('dpBell'); D.k = k; let h = `<h3>🏢 ${I.nm} · ${adT('No')} ${I.no}</h3><div class="dpHint">${adT('Bir daire seç, zili çal')} 🔔</div><div class="dpGrid">`;
  for (let i = 1; i <= I.n; i++) { const f = famOf(k, i); h += `<button data-n="${i}"><b>${i}</b><small>${f.fam}</small></button>`; }
  el.innerHTML = h + `</div><button class="dpX">✖ ${adT('Vazgeç')}</button>`; el.style.display = 'block'; try { G.play('ui'); } catch (e) {} if (document.pointerLockElement) document.exitPointerLock();
}

/* ---------- 🛋️ daire sahnesi ---------- */
function build(k, num) {
  rs = (k * 31 + num * 977) % 2147483646 + 1; for (let i = 0; i < 3; i++) rr();
  const sc = D.sc = new T.Scene(), night = (() => { try { return Math.max(0, Math.min(1, (G.CITY.uNight.value - .08) / .95)); } catch (e) { return 0; } })(); D.night = night;
  sc.background = new T.Color(night > .5 ? 0x0b1030 : 0x8ec9ff); D.cam = new T.PerspectiveCamera(62, innerWidth / innerHeight, .05, 120); D.props = []; D.ceil = []; D.shards = [];
  sc.add(new T.HemisphereLight(0xfff4e0, 0x5a4a3a, .95 - night * .3)); const pl = new T.PointLight(0xffe2b8, 1.4 + night * .6, 14, 1.4); pl.position.set(0, 2.7, 0); sc.add(pl); const pl2 = new T.PointLight(0xffe2b8, .7, 8, 1.6); pl2.position.set(0, 2.5, 6.5); sc.add(pl2);
  const dl = new T.DirectionalLight(night > .5 ? 0x8fa8ff : 0xfff1d6, night > .5 ? .2 : .9); dl.position.set(2, 5, -9); sc.add(dl);
  const wallC = rpick([0xf3ead8, 0xe8f0e6, 0xdfe8f2, 0xf6e1e1, 0xefe6f7]), floorM = M(rpick([0xa47148, 0x8d6e63, 0xc19a6b, 0x7b5e45]), { roughness: .55 }), wallM = M(wallC, { roughness: .9 }), white = M(0xfafafa);
  box(12, .1, 9, floorM, 0, -.05, 0); box(12, .1, 9, M(0xf5f5f5, { roughness: 1 }), 0, 3.05, 0).visible = false;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const c = box(2, .12, 2.25, M(0xf7f5f0, { roughness: 1 }), -5 + i * 2, 3.06, -3.375 + j * 2.25); D.ceil.push({ m: c, v: new T.Vector3(R(-2, 2), R(6, 12), R(-2, 2)), r: new T.Vector3(R(-3, 3), R(-3, 3), R(-3, 3)) }); }
  box(.1, 3.1, 9, wallM, -6, 1.55, 0); box(.1, 3.1, 9, wallM, 6, 1.55, 0); box(12, 3.1, .1, wallM, 0, 1.55, 4.5).visible = false;
  for (const [x, w] of [[-5.1, 1.8], [1.8, 8.4]]) box(w, 3.1, .1, wallM, x, 1.55, 4.5); box(1.8, .5, .1, wallM, -3.3, 2.85, 4.5);   // kapılı duvar (kapı x: -4.2..-2.4)
  box(3.5, 3.1, .1, wallM, -4.25, 1.55, -4.5); box(3.5, 3.1, .1, wallM, 4.25, 1.55, -4.5); box(5, .9, .1, wallM, 0, .45, -4.5); box(5, .5, .1, wallM, 0, 2.85, -4.5);   // pencereli duvar
  D.glass = box(5, 1.7, .04, new T.MeshStandardMaterial({ color: 0xbfe3ff, transparent: true, opacity: .22, roughness: .05, metalness: .2, depthWrite: false }), 0, 1.75, -4.5); box(5.1, .08, .12, white, 0, .92, -4.5); box(.08, 1.7, .12, white, 0, 1.75, -4.5);
  const view = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); if (night > .5) { gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2a1f4a'); } else { gr.addColorStop(0, '#6ec6ff'); gr.addColorStop(1, '#d8f0ff'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const bw = 18 + Math.random() * 40, bh = 60 + Math.random() * 160, x = Math.random() * w; g.fillStyle = night > .5 ? '#171b2e' : '#8aa0b8'; g.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 6; y < h - 6; y += 10) for (let xx = x + 3; xx < x + bw - 4; xx += 8) if (Math.random() < (night > .5 ? .5 : .25)) { g.fillStyle = night > .5 ? '#ffd27a' : '#dfe9f5'; g.fillRect(xx, y, 4, 5); } } });
  const vp = new T.Mesh(new T.PlaneGeometry(26, 13), new T.MeshBasicMaterial({ map: view, toneMapped: false })); vp.position.set(0, 1.5, -11); sc.add(vp);
  // 🚪 kapı + koridor
  const door = new T.Group(); door.position.set(-4.2, 0, 4.5); sc.add(door); const dm = M(rpick([0x6d4c41, 0x5d4037, 0x37474f, 0x8d6e63])); box(1.8, 2.6, .08, dm, .9, 1.3, 0, door); const kn = new T.Mesh(new T.SphereGeometry(.05, 8, 6), M(0xffd54f, { metalness: .8 })); kn.position.set(1.6, 1.1, .08); door.add(kn); D.door = door;
  const np = new T.Mesh(new T.PlaneGeometry(.36, .24), new T.MeshBasicMaterial({ map: tex(96, 64, (g, w, h) => { g.fillStyle = '#d4af37'; g.fillRect(0, 0, w, h); g.fillStyle = '#212121'; g.font = 'bold 44px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(num), w / 2, h / 2 + 2); }) })); np.position.set(.9, 1.95, .05); door.add(np);
  const hall = M(0xcfc6b8, { roughness: .95 }); box(6, .1, 5, M(0x9e9e9e), -3.3, -.05, 7); box(.1, 3, 5, hall, -6.3, 1.5, 7); box(.1, 3, 5, hall, -.3, 1.5, 7); box(6, .1, 5, M(0xeeeeee), -3.3, 3.05, 7); box(6, 3, .1, hall, -3.3, 1.5, 9.5);
  const mat = box(1.2, .02, .7, M(0x8d1f1f), -3.3, .01, 5.1);
  // 🛋️ salon
  const sofaM = M(rpick([0x37474f, 0x5c6bc0, 0x8d6e63, 0x00897b, 0xad1457])); box(1, .45, 2.6, sofaM, -3.1, .32, .8); box(.25, .85, 2.6, sofaM, -2.65, .55, .8); for (const z of [-.55, 2.15]) box(1, .65, .22, sofaM, -3.1, .4, z);
  box(2.6, .02, 3.4, M(rpick([0xc62828, 0x1565c0, 0x6a1b9a, 0xef6c00])), -4.2, .012, .8);
  box(.12, .5, 2.2, M(0x3e2723), -5.8, .25, .8); const tvM = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); const tvC = document.createElement('canvas'); tvC.width = 256; tvC.height = 144; D.tvC = tvC; D.tvT = new T.CanvasTexture(tvC); tvM.map = D.tvT; box(.08, .9, 1.6, M(0x111111), -5.88, 1.15, .8); const tv = new T.Mesh(new T.PlaneGeometry(1.5, .82), tvM); tv.position.set(-5.83, 1.15, .8); tv.rotation.y = Math.PI / 2; D.sc.add(tv); D.tvOn = false; tvDraw(0);
  // 🍽️ yemek masası
  const wood = M(0x8d6e63, { roughness: .5 }); box(1.8, .06, 1.1, wood, 2.5, .76, 1); for (const [x, z] of [[1.7, .55], [3.3, .55], [1.7, 1.45], [3.3, 1.45]]) box(.06, .76, .06, wood, x, .38, z);
  D.chairs = [[1.45, 1, Math.PI / 2], [3.55, 1, -Math.PI / 2], [2.5, .05, 0], [2.5, 1.95, Math.PI]].map(([x, z, ry]) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; D.sc.add(g); box(.45, .05, .45, wood, 0, .46, 0, g); box(.45, .5, .05, wood, 0, .72, -.22, g); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) box(.04, .46, .04, wood, a, .23, b, g); D.props.push({ g, fall: 0, ax: R(-1, 1) > 0 ? 1 : -1 }); return { x, z, ry, g }; });
  const food = rpick([[0xffcc80, '🍝'], [0xe57373, '🍲'], [0xaed581, '🥗'], [0xffe082, '🍕']]); D.plates = [];
  for (const [x, z] of [[1.95, 1], [3.05, 1], [2.5, .62], [2.5, 1.38]]) { const p = cyl(.16, .14, .02, white, x, .8, z); const f = cyl(.11, .11, .04, M(food[0]), x, .82, z); D.plates.push({ p, f }); D.props.push({ g: p, fall: 0, ax: 1, small: true }); }
  cyl(.2, .18, .2, M(0xb0bec5, { metalness: .6 }), 2.5, .88, 1); D.food = food[1];
  // 🍳 mutfak
  box(.65, .9, 3.2, M(0xeceff1), 5.65, .45, -2.6); box(.7, .05, 3.3, M(0x424242), 5.62, .92, -2.6); box(.6, 1.9, .9, M(0xcfd8dc, { metalness: .4 }), 5.65, .95, -.5); cyl(.18, .15, .2, M(0x616161, { metalness: .7 }), 5.6, 1.05, -2.2);
  // 📚 raf, 🪴 bitki, 🖼️ çerçeve, 🎨 şövale
  box(.35, 2, 1.6, M(0x6d4c41), 5.8, 1, 2.8); for (let y = .35; y < 1.9; y += .42) for (let i = 0; i < 9; i++) box(.22, .3, .12, M(COLS[(i * 5 + (y * 10 | 0)) % COLS.length]), 5.7, y + .15, 2.15 + i * .15);
  for (const [x, z] of [[-5.5, -4], [5.4, 4], [-1.2, -4.1]]) { const pot = cyl(.22, .17, .4, M(0xbf6f4a), x, .2, z); const pl = new T.Mesh(new T.IcosahedronGeometry(.42, 0), M(0x388e3c)); pl.position.set(x, .75, z); D.sc.add(pl); D.props.push({ g: pot, fall: 0, ax: 1, kid: pl }); }
  const lamp = new T.Group(); lamp.position.set(-5.4, 0, 2.6); D.sc.add(lamp); cyl(.03, .03, 1.5, M(0x212121), 0, .75, 0, lamp, 6); cyl(.12, .25, .3, new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe0a0, emissiveIntensity: .6 }), 0, 1.6, 0, lamp); D.props.push({ g: lamp, fall: 0, ax: -1 });
  const ph = tex(128, 96, (g, w, h) => { g.fillStyle = '#90caf9'; g.fillRect(0, 0, w, h); g.fillStyle = '#66bb6a'; g.fillRect(0, h * .6, w, h); for (let i = 0; i < 3; i++) { g.fillStyle = '#' + COLS[(rr() * COLS.length) | 0].toString(16).padStart(6, '0'); g.fillRect(28 + i * 30, 30, 10, 34); g.beginPath(); g.arc(33 + i * 30, 24, 8, 0, 7); g.fill(); } });
  const fr = new T.Mesh(new T.PlaneGeometry(.7, .52), new T.MeshBasicMaterial({ map: ph })); fr.position.set(5.94, 1.9, -.2); fr.rotation.y = -Math.PI / 2; D.sc.add(fr); box(.04, .6, .8, M(0xffd54f), 5.96, 1.9, -.2);
  const eas = new T.Group(); eas.position.set(-.6, 0, 3.4); eas.rotation.y = Math.PI + .3; D.sc.add(eas); for (const s of [-1, 1]) { const l = box(.04, 1.7, .04, wood, s * .35, .85, 0, eas); l.rotation.z = s * .12; } const easC = new T.Mesh(new T.PlaneGeometry(.9, .68), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9 })); easC.position.set(0, 1.25, .04); eas.add(easC); D.easC = easC; D.props.push({ g: eas, fall: 0, ax: 1 });
  const art = new T.Mesh(new T.PlaneGeometry(1.4, 1.05), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9 })); art.position.set(-1.8, 1.8, 4.44); art.rotation.y = Math.PI; D.sc.add(art); art.visible = false; D.art = art; box(1.5, 1.15, .04, M(0x4e342e), -1.8, 1.8, 4.47).visible = false; D.artF = D.sc.children[D.sc.children.length - 1];
  const saved = artLoad(D.id); if (saved) { const im = new Image(); im.onload = () => { const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; art.material.map = t; art.material.needsUpdate = true; art.visible = true; D.artF.visible = true; }; im.src = saved; }
  // 🧍 ev halkı
  D.ppl = []; const F = famOf(k, num); D.fam = F.fam; const spots = [['home', -3.15, .2, -Math.PI / 2], ['cook', 5.05, -2.4, Math.PI / 2], ['home', -3.15, 1.4, -Math.PI / 2], ['home', 1, -2, 0]];
  F.ppl.forEach((p, i) => { const r = G.createStickman(p.col), h = new T.Group(); h.add(r.stick); sc.add(h); const [st, x, z, ry] = spots[i]; h.position.set(x, 0, z); h.rotation.y = ry; if (p.girl) { const hair = new T.Mesh(new T.SphereGeometry(.19, 12, 8, 0, Math.PI * 2, 0, Math.PI * .6), M(rpick([0x4e342e, 0x212121, 0xffb74d, 0x8d4b2a]))); hair.position.y = .02; hair.scale.set(1.05, 1.1, 1.08); r.head.add(hair); }
    D.ppl.push({ ...p, r, h, st, home: { x, z, ry }, tgt: null, t: R(0, 5), say: 0, sayT: 0, gone: false }); });
  // 🕴️ biz
  const me = G.createStickman(0x263238); D.me = { r: me, h: new T.Group() }; D.me.h.add(me.stick); sc.add(D.me.h); const gun = box(.06, .1, .3, M(0x212121, { metalness: .7 }), 0, -.34, .12, me.armR.el); gun.visible = false; D.gunM = gun;
  D.pos.set(-3.3, 0, 6.2); D.yaw = Math.PI; D.camP.set(-2, 2.1, 9); D.camL.set(-3.3, 1.4, 5);
}
function tvDraw(t) { const c = D.tvC, g = c.getContext('2d'); if (!D.tvOn) { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 256, 144); D.tvT.needsUpdate = true; return; } const hue = (t * 40) % 360; g.fillStyle = `hsl(${hue},70%,55%)`; g.fillRect(0, 0, 256, 144); g.fillStyle = '#fff'; g.beginPath(); g.arc(128 + Math.sin(t * 2) * 60, 70 + Math.cos(t * 3) * 20, 18, 0, 7); g.fill(); g.fillStyle = '#0d47a1'; g.fillRect(0, 118, 256, 26); g.fillStyle = '#fff'; g.font = 'bold 14px system-ui'; g.fillText('SFT TV · ' + adT('Çizgi film') + ' 📺', 8 - (t * 30 % 60), 136); D.tvT.needsUpdate = true; }

/* ---------- 🎬 akış ---------- */
function hook() { if (D.hooked || !window.__cos) return; D.hooked = true; const c0 = __cos.cineOn, r0 = __cos.cineRender, s0 = __cos.cineSkip; __cos.cineOn = () => D.on || c0(); __cos.cineRender = rd => D.on ? render(rd) : r0(rd); __cos.cineSkip = () => D.on ? 0 : s0(); }
function enter(k, num) {
  hook(); if (!window.__cos) { G.showMsg('⏳ ' + adT('Biraz bekle…'), 1.2); return; } $('dpBell').style.display = 'none';
  D.k = k; D.num = num; D.id = k + '-' + num; D.ent = G.player.position.clone(); D.entYaw = G.facing || 0; build(k, num);
  D.on = true; D.ph = 'knock'; D.t = 0; D.last = performance.now(); D.gun = false; D.act = null; D.cine = null; D.hand = null; D.handCd = R(14, 32); D.keys = {}; D.dlg = 0; D.wasPaused = !!G.paused; G.paused = true;
  document.body.classList.add('dpOn'); $('dpUI').style.display = 'block'; ui(); try { G.play('ui'); } catch (e) {}
}
function leave(how) {
  if (!D.on) return; D.on = false; G.paused = D.wasPaused; document.body.classList.remove('dpOn'); for (const id of ['dpUI', 'dpDraw', 'dpDlg']) $(id).style.display = 'none'; $('dpBub').innerHTML = '';
  const P = G.player.position, b = G.CITY.bld[D.k], C = G.AREAS.city; if (D.ent) P.copy(D.ent);
  if (b) { const lx = P.x - C.cx - b[0], lz = P.z - C.cz - b[1], ax = Math.abs(lx) / (b[2] / 2), az = Math.abs(lz) / (b[3] / 2); if (ax > az) P.x = C.cx + b[0] + Math.sign(lx) * (b[2] / 2 + (how === 'win' ? 3.5 : 1.8)); else P.z = C.cz + b[1] + Math.sign(lz) * (b[3] / 2 + (how === 'win' ? 3.5 : 1.8)); }
  try { G.vel.set(0, how === 'win' ? 4 : 0, 0); } catch (e) {}
  if (how === 'win') G.showMsg('🪟 ' + adT('Camı kırıp dışarı atladın!'), 2); else if (how === 'grow') growOut(b); else G.showMsg('🚪 ' + adT('Daireden çıktın'), 1.2);
  D.sc = null;
}
function growOut(b) {
  const C = G.AREAS.city, x = C.cx + b[0], z = C.cz + b[1]; try { window.__dev && (__dev.GC.allow = true); G.giantReq = true; } catch (e) {}
  setTimeout(() => { try { G.cyBlast(x, b[4] * .5, z, Math.max(b[2], b[3]) * .8, 1e7); G.cyBlast(x, 2, z, Math.max(b[2], b[3]) * .7, 1e7); G.shake = Math.max(G.shake, 2); G.play('slam', { gain: 1 }); } catch (e) {}
    for (const n of G.npcs || []) if (n.holder && Math.hypot(n.holder.position.x - x, n.holder.position.z - z) < 70) { n.state = 'flee'; n.timer = 6; n.flee = 6; }
    try { G.cyNews(adT('🏚️ Bir dairede dev büyüdü! Bina çöktü, herkes kaçıyor!')); } catch (e) {} G.showMsg('🦖 ' + adT('Binayı yıkıp dışarı çıktın!'), 2.4); }, 350);
}
function say(p, t, d = 2.6) { p.say = adT(t); p.sayT = d; if (window.__sesSay) __sesSay(p.say, { pitch: p.girl ? 1.3 : .8, rate: 1.04 }); }
function meSay(t, d = 2.4) { D.meSay = adT(t); D.meSayT = d; if (window.__sesSay) __sesSay(D.meSay, { pitch: 1, rate: 1.05 }); }
function ui() {
  const U = $('dpUI'), V = (D.ph === 'in'); let h = '';
  if (V) { h += `<div class="dpTop">🏠 ${adT('Daire')} ${D.num} · ${D.fam} ${adT('ailesi')}</div><div class="dpActs">`;
    const A = [['eat', '🍽️', 'Yemek ye'], ['draw', '🎨', 'Resim çiz'], ['chat', '💬', 'Sohbet'], ['tv', '📺', 'TV izle'], ['gun', D.gun ? '🫳' : '🔫', D.gun ? 'Silahı indir' : 'Silah çek'], ['win', '🪟', 'Camı kır, atla'], ['grow', '🦖', 'Büyü'], ['hand', '👊', 'Ele vur'], ['out', '🚪', 'Çık']];
    for (const [k, ic, t] of A) if (k !== 'hand' || D.hand) h += `<button data-a="${k}">${ic}<small>${adT(t)}</small></button>`; h += `</div><div class="dpPad"><button data-m="l">◀</button><button data-m="f">▲</button><button data-m="b">▼</button><button data-m="r">▶</button></div>`; }
  else h = `<div class="dpTop">🚪 ${adT('Daire')} ${D.num}</div><div class="dpActs"><button data-a="skip">⏭<small>${adT('Geç')}</small></button></div>`;
  U.innerHTML = h;
}
function dialog() {
  const p = D.ppl[0]; D.ph = 'dlg'; const el = $('dpDlg'); el.innerHTML = `<div class="dpQ">${p.nm}: ${adT('Merhaba! Buyurun, kime bakmıştınız?')}</div>` + [['hi', '👋 Merhaba, komşunuzum!'], ['eat', '🍽️ Acıktım, yemek var mı? 😋'], ['draw', '🎨 Birlikte resim çizelim mi?'], ['no', '🙈 Yanlış kapı, pardon!']].map(([k, t]) => `<button data-d="${k}">${adT(t)}</button>`).join(''); el.style.display = 'block'; say(p, 'Merhaba! 😊', 3);
}
function dlgPick(k) {
  const p = D.ppl[0]; $('dpDlg').style.display = 'none';
  if (k === 'no') { meSay('Yanlış kapı, pardon!'); say(p, 'Olur öyle, iyi günler! 👋'); D.ph = 'bye'; D.t = 0; return; }
  meSay(k === 'hi' ? 'Merhaba, komşunuzum!' : k === 'eat' ? 'Acıktım, yemek var mı? 😋' : 'Birlikte resim çizelim mi? 🎨');
  say(p, k === 'hi' ? 'Hoş geldin komşu! Gel içeri 😊' : k === 'eat' ? 'Tam sofrayı kurduk, buyur! ' + D.food : 'Harika fikir! Gel bakalım 🎨'); D.ph = 'enter'; D.t = 0; D.after = k;
}
function doAct(k) {
  if (D.ph !== 'in' || D.cine) return; const P = D.pos;
  if (k === 'out') { D.ph = 'exit'; D.t = 0; return; }
  if (k === 'gun') { D.gun = !D.gun; D.gunM.visible = D.gun; if (D.gun) { meSay('Kimse kıpırdamasın!'); for (const p of D.ppl) if (!p.gone) { p.st = 'cower'; p.tgt = corner(p); say(p, pick(['Aaa! 😱 Ne yapıyorsun?!', 'Lütfen yapma! 😨', 'Çocuklar saklanın!', 'Sakin ol, lütfen!']), 3); } try { G.play('reload'); } catch (e) {} }
    else { meSay('Tamam tamam, şakaydı 😅'); for (const p of D.ppl) if (!p.gone) { p.st = 'back'; say(p, pick(['Of, çok korkuttun bizi! 😮‍💨', 'Bir daha yapma!', 'Kalbim duracaktı…']), 2.6); } } ui(); return; }
  if (k === 'win') { D.cine = { k: 'win', t: 0 }; meSay(D.gun ? 'Hoşça kalın!' : 'Kestirmeden çıkıyorum! 😎'); return; }
  if (k === 'grow') { D.cine = { k: 'grow', t: 0, s: 1 }; meSay('Ah… başım… büyüyorum!'); return; }
  if (k === 'hand') { hitHand(); return; }
  if (D.gun) { G.showMsg('🔫 ' + adT('Önce silahı indir'), 1.4); return; }
  if (k === 'eat') { D.act = { k, t: 0 }; const ch = D.chairs; P.set(ch[0].x, 0, ch[0].z); D.yaw = ch[0].ry; D.ppl.forEach((p, i) => { if (p.gone) return; p.st = 'toSeat'; p.seat = ch[1 + (i % 3)]; }); say(D.ppl[0], 'Afiyet olsun! ' + D.food); return; }
  if (k === 'tv') { D.act = { k, t: 0 }; D.tvOn = true; P.set(-3.15, 0, .8); D.yaw = -Math.PI / 2; for (const p of D.ppl) if (!p.gone && p.st !== 'cook') { p.st = 'toSeat'; p.seat = { x: -3.15, z: p === D.ppl[0] ? .05 : 1.55, ry: -Math.PI / 2 }; } say(D.ppl[0], 'En sevdiğim çizgi film! 📺'); return; }
  if (k === 'chat') { const L = D.ppl.filter(p => !p.gone); if (!L.length) return; const p = L.reduce((a, b) => a.h.position.distanceTo(P) < b.h.position.distanceTo(P) ? a : b), c = pick(CHAT); D.act = { k, t: 0, p, c }; say(p, c[0], 3); return; }
  if (k === 'draw') { drawOpen(); P.set(-.75, 0, 2.5); D.yaw = .17; const p = D.ppl.find(q => !q.gone); if (p) { p.st = 'toSeat'; p.seat = { x: .2, z: 2.7, ry: Math.PI }; p.stand = true; say(p, 'Ne çizeceksin? 🖌️'); } }
}
function corner(p) { const P = D.pos, C = [[-5.3, -3.9], [5.2, 3.9], [-5.3, 3.8], [5.1, -3.9], [3.5, 3.9]]; let b = C[0], bd = -1; for (const c of C) { const d = Math.hypot(c[0] - P.x, c[1] - P.z) + Math.random(); if (d > bd) { bd = d; b = c; } } return { x: b[0] + R(-.4, .4), z: b[1] + R(-.3, .3) }; }

/* ---------- ✋ dev el ---------- */
function makeHand() {
  const g = new T.Group(), skin = M(0xd9a066, { roughness: .6 }); const palm = new T.Mesh(new T.BoxGeometry(1.1, .32, 1.25), skin); g.add(palm);
  const F = []; for (let i = 0; i < 4; i++) { const f = new T.Group(); f.position.set(-.42 + i * .28, 0, .6); g.add(f); const s = new T.Mesh(new T.CapsuleGeometry(.11, .55, 4, 8), skin); s.rotation.x = Math.PI / 2; s.position.z = .32; f.add(s); F.push(f); }
  const th = new T.Group(); th.position.set(.6, 0, .1); g.add(th); const ts = new T.Mesh(new T.CapsuleGeometry(.12, .45, 4, 8), skin); ts.rotation.z = Math.PI / 2; ts.position.x = .25; th.add(ts);
  const arm = new T.Mesh(new T.CylinderGeometry(.5, .6, 8, 12), skin); arm.rotation.x = Math.PI / 2; arm.position.z = -4.6; g.add(arm); g.scale.setScalar(1.25); D.sc.add(g); return { g, F, th, st: 'in', t: 0, hits: 0, tgt: null, held: null, p: new T.Vector3(0, 1.7, -10) };
}
function handStart() { if (D.hand || D.cine || D.ph !== 'in') return; const L = D.ppl.filter(p => !p.gone); if (!L.length) return; D.hand = makeHand(); D.hand.tgt = L.reduce((a, b) => (a.h.position.distanceTo(D.pos) > b.h.position.distanceTo(D.pos) ? a : b)); D.shake = 1;
  shatter(); for (const p of L) { p.st = 'flee'; p.tgt = { x: R(-5, -2), z: R(3.4, 4.1) }; say(p, pick(['AAAA! Dev el! 😱', 'İmdaaat!', 'Kaçın!', 'Bu ne?!']), 2.5); } meSay('Bu da ne?!'); ui(); try { G.play('glass'); } catch (e) {} }
function hitHand() { const H = D.hand; if (!H || H.st === 'out') return; if (H.g.position.distanceTo(V1.set(D.pos.x, 1.4, D.pos.z)) > 2.6) { G.showMsg('👊 ' + adT('Ele yaklaş!'), 1); return; } H.hits++; D.shake = .6; H.recoil = .25; try { G.play('punch'); } catch (e) {} meSay(pick(['Bırak onu! 👊', 'Defol!', 'Al sana!']), 1.2);
  if (H.hits >= 3) { if (H.held) { const p = H.held; H.held = null; p.st = 'drop'; p.t = 0; say(p, 'Teşekkürler! Kurtardın beni! 🙏', 3); } H.st = 'out'; H.t = 0; G.showMsg('💪 ' + adT('Dev el kaçtı!'), 1.6); try { G.progAdd(150, G.player.position.clone()); } catch (e) {} } }
function handTick(dt, t) {
  const H = D.hand; if (!H) return; H.t += dt; const g = H.g, p = H.tgt; H.recoil = Math.max(0, (H.recoil || 0) - dt);
  let goal = V2; if (H.st === 'in') { goal.set(0, 1.7, -3.6); if (H.t > 1.4) { H.st = 'seek'; H.t = 0; } }
  else if (H.st === 'seek') { if (!p || p.gone) { H.st = 'out'; H.t = 0; } else { const ph = p.h.position; goal.set(ph.x, 1.35, ph.z).add(V3.set(Math.sin(t * 2.3) * .3, 0, Math.cos(t * 1.7) * .3)); if (g.position.distanceTo(goal) < .45 || H.t > 9) { H.held = p; p.st = 'held'; H.st = 'take'; H.t = 0; say(p, pick(['Bırak beni! 😭', 'İmdat! Kurtarın!', 'Aaaa!']), 3); } } }
  else if (H.st === 'take') { goal.set(0, 1.9, -6.5); if (H.t > 3.2) { const q = H.held; H.held = null; if (q) { q.gone = true; q.h.visible = false; D.lost = { p: q, t: 0 }; G.showMsg('😨 ' + adT('Dev el') + ' ' + q.nm + adT('\'yı götürdü!'), 2.4); } H.st = 'out'; H.t = 0; } }
  else { goal.set(0, 1.9, -12); if (H.t > 1.6) { D.sc.remove(g); D.hand = null; D.handCd = R(40, 80); ui(); for (const q of D.ppl) if (!q.gone && q.st === 'flee') q.st = 'back'; return; } }
  const sp = H.st === 'seek' ? 2.2 : H.st === 'take' ? 1.6 : H.st === 'out' ? 7 : 4; V1.subVectors(goal, g.position); const d = V1.length(); if (d > .01) g.position.addScaledVector(V1, Math.min(1, sp * dt / d)); if (H.recoil) g.position.z -= dt * 3;
  g.position.x = Math.max(-5.4, Math.min(5.4, g.position.x)); g.position.y = Math.max(.6, g.position.y); const dir = V3.set(g.position.x - 0, 0, g.position.z + 9).normalize(); g.rotation.y = Math.atan2(dir.x, dir.z);
  const grip = H.held ? .9 : H.st === 'seek' ? .25 + Math.sin(t * 4) * .2 : .2; for (const f of H.F) f.rotation.x = grip; H.th.rotation.y = -grip * 1.2;
  if (H.held) { const q = H.held.h; q.position.set(g.position.x, g.position.y - 1.25, g.position.z); q.rotation.y = g.rotation.y + Math.PI; }
  for (const pr of D.props) if (!pr.fall && pr.g.position && g.position.distanceTo(V1.set(pr.g.position.x, pr.small ? .8 : .5, pr.g.position.z)) < 1.1) pr.fall = .001;
}
function shatter() { if (!D.glass || !D.glass.visible) return; D.glass.visible = false; const gm = new T.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false }); for (let i = 0; i < 40; i++) { const s = new T.Mesh(new T.PlaneGeometry(R(.08, .25), R(.08, .25)), gm); s.position.set(R(-2.4, 2.4), R(1, 2.5), -4.5); D.sc.add(s); D.shards.push({ m: s, v: new T.Vector3(R(-1.5, 1.5), R(0, 2.5), R(1, 4) * (D.cine && D.cine.k === 'win' ? -1 : 1)), r: R(-8, 8), l: 2.5 }); } try { G.play('glass'); } catch (e) {} }

/* ---------- 🎨 resim çizme ---------- */
function drawOpen() { const el = $('dpDraw'); el.style.display = 'flex'; const c = $('dpCv'), g = c.getContext('2d'); if (!D.drew) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } D.drawing = true; }
function drawDone(ok) { $('dpDraw').style.display = 'none'; D.drawing = false; if (!ok || !D.on) return; const c = $('dpCv'), cp = document.createElement('canvas'); cp.width = c.width; cp.height = c.height; cp.getContext('2d').drawImage(c, 0, 0); const t = new T.CanvasTexture(cp); t.colorSpace = T.SRGBColorSpace;
  for (const m of [D.easC, D.art]) { m.material.map = t; m.material.needsUpdate = true; } D.art.visible = true; D.artF.visible = true; artSave(D.id, cp.toDataURL('image/jpeg', .7)); const p = D.ppl.find(q => !q.gone); if (p) { say(p, pick(['Çok güzel olmuş! 🎨', 'Vay, sanatçı mısın?! 🤩', 'Bunu duvara asıyoruz! 🖼️']), 3); p.stand = false; p.st = 'back'; } meSay('Duvara asalım! 🖼️'); try { G.progAdd(50, G.player.position.clone()); } catch (e) {} }

/* ---------- ⏱️ her kare ---------- */
function render(rd) {
  const now = performance.now(), dt = Math.min(.05, (now - D.last) / 1000); D.last = now; if (!D.sc) { leave(); return; } D.t += dt; step(dt);
  if (!D.on || !D.sc) return; const sz = rd.getSize(V1); D.cam.aspect = sz.x / Math.max(1, sz.y); D.cam.updateProjectionMatrix(); rd.setRenderTarget(null); rd.render(D.sc, D.cam); bubbles();
}
function step(dt) {
  const t = D.t, me = D.me, P = D.pos; D.shake = Math.max(0, (D.shake || 0) - dt * 1.5); let spd = 0;
  if (D.ph === 'knock') { if (t > .4 && t < 2 && Math.floor(t * 2.5) !== D.kn) { D.kn = Math.floor(t * 2.5); try { G.play('ui'); } catch (e) {} meSay('Tak tak tak 🚪✊', 1.2); }
    if (t > 2.4) { D.door.rotation.y = Math.min(1.25, (t - 2.4) * 2); const p = D.ppl[0]; p.h.position.set(-3, 0, 3.55); p.h.rotation.y = 0; p.st = 'door'; }
    if (t > 3.1 && D.ph === 'knock') dialog(); }
  else if (D.ph === 'enter') { const p = D.ppl[0]; if (t > 1.4) { V1.set(-3.3 - P.x, 0, 2.6 - P.z); const d = V1.length(); if (d > .1) { P.addScaledVector(V1.normalize(), Math.min(d, 2 * dt)); spd = 1; D.yaw = Math.atan2(V1.x, V1.z); } p.h.position.lerp(V3.set(p.home.x, 0, p.home.z), dt * .8); if (d <= .1 || t > 4.5) { D.ph = 'in'; D.t = 0; p.st = p.home && 'back'; ui(); D.door.rotation.y = 0; if (D.after === 'eat' || D.after === 'draw') setTimeout(() => doAct(D.after), 300); } } }
  else if (D.ph === 'bye') { if (t > 1.6) D.door.rotation.y = Math.max(0, D.door.rotation.y - dt * 2.5); if (t > 2.6) leave(); return; }
  else if (D.ph === 'exit') { V1.set(-3.3 - P.x, 0, 5.8 - P.z); const d = V1.length(); D.door.rotation.y = Math.min(1.25, t * 2); if (d > .2 && t < 3) { P.addScaledVector(V1.normalize(), Math.min(d, 2.6 * dt)); spd = 1.3; D.yaw = Math.atan2(V1.x, V1.z); } else { say(D.ppl.find(q => !q.gone) || D.ppl[0], 'Yine bekleriz! 👋', 2); leave(); return; } if (t < .1) for (const q of D.ppl) if (!q.gone) say(q, pick(['Görüşürüz! 👋', 'Yine gel!', 'Hoşça kal!']), 2); }
  else if (D.ph === 'in' && !D.cine) {   // 🚶 yürüme
    const K = D.keys, m = D.mv, f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + m.f, tr = (K.KeyA || K.ArrowLeft ? 1 : 0) - (K.KeyD || K.ArrowRight ? 1 : 0) + m.t;
    D.yaw += tr * 2.6 * dt; if (f) { if (D.act && D.act.k !== 'chat') endAct(); const sp = 2.4 * f; P.x += Math.sin(D.yaw) * sp * dt; P.z += Math.cos(D.yaw) * sp * dt; spd = Math.abs(f); }
    P.x = Math.max(-5.6, Math.min(5.4, P.x)); P.z = Math.max(-4.1, Math.min(4.1, P.z)); for (const [cx, cz, r] of [[-3.1, 0, .55], [-3.1, 1.6, .55], [2.5, 1, .75], [5.6, -1.5, .6], [5.6, 2.8, .4]]) { if (D.act) break; const dx = P.x - cx, dz = P.z - cz, dd = Math.hypot(dx, dz); if (dd < r + .3 && dd > 0) { P.x = cx + dx / dd * (r + .3); P.z = cz + dz / dd * (r + .3); } }
    if (P.z > 3.9 && P.x < -2.5 && P.x > -4.1 && f > 0 && Math.cos(D.yaw) > .5) { D.ph = 'exit'; D.t = 0; }
    D.handCd -= dt; if (D.handCd <= 0 && !D.hand && !D.gun && !D.act) { if (Math.random() < .55) handStart(); else D.handCd = R(20, 40); }
  }
  // 🎬 ara sahneler
  const cn = D.cine; if (cn) { cn.t += dt;
    if (cn.k === 'win') { V1.set(0 - P.x, 0, -3.9 - P.z); const d = V1.length(); if (cn.t < 2.2 && d > .2) { P.addScaledVector(V1.normalize(), Math.min(d, 4 * dt)); spd = 2; D.yaw = Math.atan2(V1.x, V1.z); } else if (!cn.jump) { cn.jump = true; shatter(); D.shake = 1; for (const q of D.ppl) if (!q.gone) say(q, pick(['Ne yapıyor?!', 'Camı kırdı! 😱', 'Dur!']), 2); } if (cn.jump) { cn.jt = (cn.jt || 0) + dt; P.z -= dt * 4; P.y = Math.max(-3, 1.2 * Math.sin(Math.min(Math.PI, cn.jt * 3)) - (cn.jt > 1 ? (cn.jt - 1) * 6 : 0)); if (cn.jt > 1.4) { leave('win'); return; } } }
    if (cn.k === 'grow') { cn.s = Math.min(3.2, 1 + Math.pow(cn.t / 5, 1.6) * 2.4); me.h.scale.setScalar(cn.s); D.shake = Math.min(1.2, cn.t * .25); if (cn.t > .6 && !cn.run) { cn.run = true; for (const q of D.ppl) if (!q.gone) { q.st = 'escape'; say(q, pick(['Dev oluyor! 😱', 'Kaçın! Tavan yıkılacak!', 'İmdaaat!', 'Anneee!']), 3); } }
      if (cn.s * 2 > 3 && !cn.crack) { cn.crack = true; D.shake = 2; try { G.play('slam'); } catch (e) {} for (const c of D.ceil) c.fly = true; for (const pr of D.props) pr.fall = .001; }
      for (const c of D.ceil) if (c.fly) { c.v.y -= 9.8 * dt * .3; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.r.x * dt; c.m.rotation.z += c.r.z * dt; }
      if (cn.t > 6.2) { leave('grow'); return; } } }
  if (D.act) actTick(dt, t);
  // 🧍 ev halkı
  for (const p of D.ppl) pplTick(p, dt, t);
  if (D.lost) { D.lost.t += dt; if (D.lost.t > 9 && D.ph === 'in') { const q = D.lost.p; D.lost = null; q.gone = false; q.h.visible = true; q.h.position.set(-3.3, 0, 4); q.st = 'back'; say(q, 'Dev beni aşağıda bıraktı, iyiyim! 😮‍💨', 3.4); G.showMsg('🙏 ' + q.nm + ' ' + adT('geri döndü!'), 1.8); } }
  handTick(dt, t); for (let i = D.shards.length - 1; i >= 0; i--) { const s = D.shards[i]; s.l -= dt; s.v.y -= 9.8 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.z += s.r * dt; s.m.rotation.x += s.r * .5 * dt; if (s.m.position.y < .02) { s.m.position.y = .02; s.v.set(0, 0, 0); } if (s.l <= 0 && s.v.lengthSq() === 0) { D.sc.remove(s.m); D.shards.splice(i, 1); } }
  for (const pr of D.props) if (pr.fall && pr.fall < 1) { pr.fall = Math.min(1, pr.fall + dt * 2.5); pr.g.rotation.z = pr.ax * pr.fall * Math.PI / 2 * (pr.small ? .4 : 1); if (pr.small) pr.g.position.y = .8 - pr.fall * .78; if (pr.kid) { pr.kid.position.y = .75 - pr.fall * .5; pr.kid.position.x = pr.g.position.x + pr.ax * pr.fall * .4; } }
  if (D.tvOn) tvDraw(t);
  // 🕴️ biz
  me.h.position.set(P.x, P.y, P.z); me.h.rotation.y = D.yaw; try { G.animateStick(me.r, dt, { speed: spd }); } catch (e) {}
  const r = me.r; if (D.gun && !D.cine) { r.armR.sh.rotation.x = -1.5; r.armR.el.rotation.x = -.05; r.armL.sh.rotation.x = -1.3; r.armL.sh.rotation.z = -.4; }
  if (D.act && (D.act.k === 'eat' || D.act.k === 'tv')) sit(r, D.act.k === 'eat' ? Math.max(0, Math.sin(t * 2.2)) : 0);
  if (D.drawing) { r.armR.sh.rotation.x = -1.3 + Math.sin(t * 9) * .15; r.armR.el.rotation.x = -.3; }
  if (D.cine && D.cine.k === 'grow') { for (const [a, s] of [[r.armL, 1], [r.armR, -1]]) { a.sh.rotation.x = -2.5; a.sh.rotation.z = .5 * s; a.el.rotation.x = -1.8; } }
  if (D.hand && D.hand.recoil > .15) { r.armR.sh.rotation.x = -1.6; }
  if (D.meSayT > 0) D.meSayT -= dt;
  camTick(dt);
}
function sit(r, eat) { r.legL.hip.rotation.x = r.legR.hip.rotation.x = -1.5; r.legL.kn.rotation.x = r.legR.kn.rotation.x = 1.5; r.hips.position.y = .62; if (eat != null) { r.armR.sh.rotation.x = -.7 - eat * .9; r.armR.el.rotation.x = -.6 - eat * 1.2; } }
function actTick(dt, t) {
  const a = D.act; a.t += dt;
  if (a.k === 'eat') { for (const pl of D.plates) pl.f.scale.setScalar(Math.max(.05, 1 - a.t / 14)); if (a.t > 2 && !a.s1) { a.s1 = 1; const p = D.ppl.find(q => !q.gone); if (p) say(p, pick(['Nasıl, beğendin mi? 😊', 'Elinize sağlık dedin mi bakalım 😄', 'Biraz daha koyayım mı?']), 3); } if (a.t > 4.5 && !a.s2) { a.s2 = 1; meSay(pick(['Çok lezzetli! 😋', 'Elinize sağlık!', 'Harika olmuş!'])); } if (a.t > 7 && !a.s3) { a.s3 = 1; const p = D.ppl[D.ppl.length - 1]; if (!p.gone) say(p, pick(['Okulda bugün çok eğlendik!', 'Tatlı da var! 🍰', 'Akşam film izleyelim mi?']), 3); } if (a.t > 11) { endAct(); try { G.hp = Math.min(200, (G.hp || 0) + 40); } catch (e) {} G.showMsg('🍽️ ' + adT('Karnın doydu! +40 can'), 1.8); } }
  if (a.k === 'tv') { if (a.t > 2.5 && !a.s1) { a.s1 = 1; say(D.ppl[0], 'Hahaha! 😂', 2); } if (a.t > 6 && !a.s2) { a.s2 = 1; meSay('Çok komik! 😆'); } }
  if (a.k === 'chat') { if (a.t > 3.1 && !a.s1) { a.s1 = 1; meSay(a.c[1], 3); } if (a.t > 6.3 && !a.s2) { a.s2 = 1; say(a.p, pick(['Seninle konuşmak güzel 😊', 'Yine uğra!', 'Haha, aynen!']), 2.6); } if (a.t > 9) D.act = null; }
}
function endAct() { const a = D.act; D.act = null; D.me.r.hips.position.y = 1; if (a && a.k === 'tv') D.tvOn = false, tvDraw(0); for (const p of D.ppl) if (p.st === 'seat' || p.st === 'toSeat') p.st = 'back'; }
function pplTick(p, dt, t) {
  if (p.gone) return; const h = p.h, r = p.r; p.t += dt; let spd = 0; if (p.sayT > 0) p.sayT -= dt;
  const go = (x, z, sp) => { V1.set(x - h.position.x, 0, z - h.position.z); const d = V1.length(); if (d > .12) { h.position.addScaledVector(V1.normalize(), Math.min(d, sp * dt)); h.rotation.y = Math.atan2(V1.x, V1.z); spd = sp / 2.2; return false; } return true; };
  if (p.st === 'toSeat') { if (go(p.seat.x, p.seat.z, 2)) { p.st = 'seat'; h.rotation.y = p.seat.ry; } }
  else if (p.st === 'back') { if (go(p.home.x, p.home.z, 1.8)) { p.st = p === D.ppl[1] ? 'cook' : 'home'; h.rotation.y = p.home.ry; } }
  else if (p.st === 'cower' || p.st === 'flee') { if (p.tgt) go(p.tgt.x, p.tgt.z, 3.4); }
  else if (p.st === 'escape') { if (go(-3.3, 5.5, 3.8)) { p.gone = true; h.visible = false; } }
  else if (p.st === 'drop') { h.position.y = Math.max(0, h.position.y - dt * 4); if (h.position.y <= 0) p.st = 'back'; }
  else if (p.st === 'home' && p.t > 6 && D.ph === 'in' && !D.act && !D.gun) { p.t = 0; if (Math.random() < .35) say(p, pick(['Bugün hava çok güzel ☀️', 'Çay demleyeyim mi? 🫖', 'Şu kitabı bitiremedim 📖', 'Komşu, nasılsın?', 'Akşama ne pişirsek?']), 2.6); }
  try { G.animateStick(r, dt, { speed: spd }); } catch (e) {}
  const S = (o, ax, v) => { o.rotation[ax] = v; }, w = t * 6 + p.col;
  if (spd === 0 && (p.st === 'seat' || (p.st === 'home' && (p.home.ry === -Math.PI / 2)))) { if (!p.stand) sit(r, D.act && D.act.k === 'eat' ? Math.max(0, Math.sin(t * 2 + p.col)) : null); } else r.hips.position.y = 1;
  if (p.st === 'cook' && spd === 0) { S(r.armR.sh, 'x', -1 + Math.sin(w) * .3); S(r.armR.el, 'x', -.8); S(r.armL.sh, 'x', -.8); }
  if (p.st === 'home' && p.home.ry === -Math.PI / 2 && p === D.ppl[2]) { S(r.armL.sh, 'x', -1.2); S(r.armR.sh, 'x', -1.2); S(r.armL.el, 'x', -.9); S(r.armR.el, 'x', -.9); }
  if ((p.st === 'cower' && spd === 0)) { sit(r); r.hips.position.y = .45; for (const [a, s] of [[r.armL, 1], [r.armR, -1]]) { S(a.sh, 'x', -2.7); S(a.sh, 'z', .4 * s); S(a.el, 'x', -1.6 + Math.sin(t * 20) * .05); } h.rotation.y = Math.atan2(D.pos.x - h.position.x, D.pos.z - h.position.z); }
  if (p.st === 'flee' || p.st === 'escape' || p.st === 'held') { for (const [a, s] of [[r.armL, 1], [r.armR, -1]]) { S(a.sh, 'x', -2.8 + Math.sin(t * 14 + s) * .5); S(a.sh, 'z', .5 * s + Math.cos(t * 11) * .3); } }
  if (p.st === 'held') { S(r.legL.hip, 'x', Math.sin(t * 9) * .6); S(r.legR.hip, 'x', -Math.sin(t * 9) * .6); }
  if (p.st === 'door' || (p.sayT > 0 && spd === 0 && p.st !== 'cower' && p.st !== 'seat')) { S(r.armR.sh, 'x', -.5 + Math.sin(w) * .4); S(r.armR.sh, 'z', -.2); }
}
function camTick(dt) {
  const P = D.pos, s = D.me.h.scale.x, cn = D.cine; let cx, cy, cz, lx = P.x, ly = P.y + 1.45 * s, lz = P.z;
  if (D.ph === 'knock' || D.ph === 'dlg' || D.ph === 'bye') { cx = -1.9; cy = 2.1; cz = 9.1; lx = -3.6; ly = 1.5; lz = 4.5; }
  else if (cn && cn.k === 'grow') { cx = 5; cy = 1.4; cz = 3.9; lx = P.x; ly = Math.min(4, 1 + s * 1.1); lz = P.z; }
  else if (cn && cn.k === 'win' && cn.jump) { cx = 1.2; cy = 2; cz = -1; lx = P.x; ly = P.y + 1; lz = P.z - 2; }
  else if (D.drawing) { cx = -.2; cy = 2.1; cz = 1.3; lx = -.6; ly = 1.2; lz = 3.4; }
  else { const d = 3.7; ly = P.y + 1.15 * s; cx = P.x - Math.sin(D.yaw) * d; cy = P.y + 2.55; cz = P.z - Math.cos(D.yaw) * d; if (D.ph !== 'exit' && P.z < 4.4) { cx = Math.max(-5.75, Math.min(5.75, cx)); cz = Math.max(-4.25, Math.min(4.3, cz)); } }
  const k = 1 - Math.exp(-6 * dt); D.camP.lerp(V1.set(cx, cy, cz), k); D.camL.lerp(V2.set(lx, ly, lz), k); D.cam.position.copy(D.camP); if (D.shake) D.cam.position.add(V3.set(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(D.shake * .06)); D.cam.lookAt(D.camL);
}
function bubbles() {
  const el = $('dpBub'), L = []; const add = (pos, t) => { V1.copy(pos).project(D.cam); if (V1.z > 1) return; L.push(`<div class="dpB" style="left:${(V1.x * .5 + .5) * innerWidth}px;top:${(-V1.y * .5 + .5) * innerHeight}px">${t}</div>`); };
  for (const p of D.ppl) if (!p.gone && p.sayT > 0) add(V2.copy(p.h.position).setY(p.h.position.y + 2.35), '<b>' + p.nm + ':</b> ' + p.say);
  if (D.meSayT > 0) add(V2.copy(D.pos).setY(D.pos.y + 2.3 * D.me.h.scale.x + .1), '<b>' + adT('Sen') + ':</b> ' + D.meSay);
  el.innerHTML = L.join('');
}

/* ---------- 🖥️ arayüz ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>body.dpOn > *:not(canvas):not(#dpUI):not(#dpBub):not(#dpDraw):not(#dpDlg):not(#msg):not(script):not(#sftErrBox){visibility:hidden !important}
#dpBell{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;display:none;width:min(92vw,460px);max-height:80vh;overflow:auto;padding:14px;border-radius:16px;background:#151a22f2;color:#fff;font:14px system-ui;box-shadow:0 10px 40px #000a}
#dpBell h3{margin:0 0 4px;font-size:17px}.dpHint{opacity:.75;font-size:12px;margin-bottom:8px}.dpGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#dpBell button,#dpUI button,#dpDlg button,#dpDraw button{border:1px solid #ffffff33;background:#263040;color:#fff;border-radius:10px;padding:7px 8px;font:600 13px system-ui;cursor:pointer}
.dpGrid button{display:flex;flex-direction:column;align-items:center}.dpGrid b{font-size:18px}.dpGrid small{opacity:.7;font-size:10px}.dpX{margin-top:10px;width:100%}
#dpUI{position:fixed;inset:0;z-index:50;display:none;pointer-events:none}.dpTop{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);padding:6px 14px;border-radius:12px;background:#000a;color:#fff;font:700 14px system-ui}
.dpActs{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:5px;max-width:96vw;pointer-events:auto}
.dpActs button{display:flex;flex-direction:column;align-items:center;font-size:19px !important;min-width:54px}.dpActs small{font-size:10px;font-weight:600;opacity:.85}
.dpPad{position:absolute;left:10px;bottom:90px;display:grid;grid-template-columns:repeat(4,46px);gap:5px;pointer-events:auto}.dpPad button{height:46px;font-size:18px !important}
#dpBub{position:fixed;inset:0;z-index:51;pointer-events:none}.dpB{position:absolute;transform:translate(-50%,-100%);max-width:240px;padding:6px 10px;border-radius:12px;background:#fff;color:#222;font:13px system-ui;box-shadow:0 2px 8px #0006;white-space:normal;text-align:center}
#dpDlg{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:55;display:none;width:min(92vw,420px);padding:12px;border-radius:16px;background:#151a22f0;color:#fff}#dpDlg button{display:block;width:100%;margin-top:6px;text-align:left}.dpQ{font:700 14px system-ui}
#dpDraw{position:fixed;inset:0;z-index:58;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#0009}#dpCv{background:#fff;border-radius:8px;touch-action:none;width:min(94vw,560px);height:auto;box-shadow:0 6px 30px #000a}
.dpPal{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:94vw}.dpPal span{width:28px;height:28px;border-radius:50%;border:2px solid #fff;cursor:pointer}</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="dpBell"></div><div id="dpUI"></div><div id="dpBub"></div><div id="dpDlg"></div>
<div id="dpDraw"><div style="color:#fff;font:700 15px system-ui">🎨 ${adT('Resim çiz — bitince tablo olup duvara asılır')}</div><canvas id="dpCv" width="560" height="420"></canvas><div class="dpPal">${['#222', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#ec407a', '#6d4c41', '#fff'].map(c => `<span data-c="${c}" style="background:${c}"></span>`).join('')}</div>
<div><button data-w="4">✏️</button> <button data-w="10">🖌️</button> <button data-w="26">🧽</button> <button data-x="clr">🗑️ ${adT('Temizle')}</button> <button data-x="ok">✅ ${adT('Bitti')}</button> <button data-x="no">✖</button></div></div>`);
for (const id of ['dpBell', 'dpUI', 'dpDlg', 'dpDraw']) for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) $(id).addEventListener(ev, e => e.stopPropagation(), { passive: true });
$('dpBell').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) enter(D.k, +b.dataset.n); else $('dpBell').style.display = 'none'; });
$('dpDlg').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) dlgPick(b.dataset.d); });
$('dpUI').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'skip') { if (D.ph === 'knock') D.t = 3.1; else if (D.ph === 'enter') D.t = 4.5; } else doAct(b.dataset.a); });
for (const ev of ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) $('dpUI').addEventListener(ev, e => { const b = e.target.closest('[data-m]'); if (!b) return; const on = ev === 'pointerdown' ? 1 : 0, k = b.dataset.m; if (k === 'f') D.mv.f = on; if (k === 'b') D.mv.f = -on; if (k === 'l') D.mv.t = on; if (k === 'r') D.mv.t = -on; });
{ const c = $('dpCv'), g = c.getContext('2d'); let col = '#222', w = 6, last = null; const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.addEventListener('pointerdown', e => { last = xy(e); c.setPointerCapture(e.pointerId); D.drew = true; }); c.addEventListener('pointermove', e => { if (!last) return; const p = xy(e); g.strokeStyle = w > 20 ? '#fff' : col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; }); c.addEventListener('pointerup', () => last = null);
  $('dpDraw').addEventListener('click', e => { const s = e.target.closest('[data-c]'), b = e.target.closest('button'); if (s) { col = s.dataset.c; if (w > 20) w = 6; } if (!b) return; if (b.dataset.w) w = +b.dataset.w; if (b.dataset.x === 'clr') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } if (b.dataset.x === 'ok') drawDone(true); if (b.dataset.x === 'no') { drawDone(false); D.ppl.forEach(p => { p.stand = false; if (p.st === 'seat' || p.st === 'toSeat') p.st = 'back'; }); } }); }
addEventListener('keydown', e => {
  if (!D.on) { if (e.code === 'Escape' && $('dpBell').style.display === 'block') { $('dpBell').style.display = 'none'; e.stopImmediatePropagation(); } return; }
  if (D.drawing) { if (e.code === 'Escape') drawDone(false); e.stopImmediatePropagation(); return; }
  e.stopImmediatePropagation(); if (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow')) e.preventDefault(); D.keys[e.code] = true; if (e.repeat) return;
  if (D.ph === 'dlg' && /^Digit[1-4]$/.test(e.code)) { dlgPick(['hi', 'eat', 'draw', 'no'][+e.code.slice(5) - 1]); return; }
  if (D.ph === 'knock' && (e.code === 'Space' || e.code === 'Enter')) { D.t = 3.1; return; }
  const map = { KeyE: null, KeyG: 'gun', KeyB: 'grow', KeyF: 'hand', Escape: 'out', KeyT: 'tv', KeyC: 'chat', KeyY: 'eat', KeyR: 'draw', KeyK: 'win' };
  if (e.code === 'KeyF' && D.hand) { hitHand(); return; } if (map[e.code]) doAct(map[e.code]);
  if (e.code === 'KeyE' || e.code === 'KeyV') { const P = D.pos, near = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r; if (near(2.5, 1, 1.8)) doAct('eat'); else if (near(-.6, 3.4, 1.5)) doAct('draw'); else if (near(-3.1, .8, 1.6)) doAct('tv'); else if (near(0, -4.2, 1.6)) doAct('win'); else if (near(-3.3, 4.2, 1.3)) doAct('out'); else doAct('chat'); }
}, true);
addEventListener('keyup', e => { if (D.on) { D.keys[e.code] = false; e.stopImmediatePropagation(); } }, true);
function prompt() { if (D.on || $('dpBell').style.display === 'block') return null; if (window.__kent && __kent.MT && __kent.MT.ride) return null; const k = nearBld(); if (k < 0) return null; const I = bInfo(k); return [(G.touchMode ? '👆 ' : 'V — ') + '🚪 ' + I.nm + ' · ' + adT('zil paneli'), () => bell(k)]; }
try { const cat = G.ADM_LIST.find(c => c[0] === '🏙️ Şehir'); if (cat) cat[2].push(['dp_hand', '✋', 'Dairede dev el (içerideyken)', 'Giant hand in flat', () => { if (D.on) { D.handCd = 0; handStart(); } else G.showMsg(adT('Önce bir daireye gir'), 1.6); }]); } catch (e) {}
(window.__sx = window.__sx || []).push({ prompt, tick: () => hook() });
window.__daire = { D, enter, leave, on: () => D.on, handStart, doAct };
})(window.__sftG);

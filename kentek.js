/* 🚇 S.F.T · Şehir ekleri (kentek.js) — index.html yükler, sehir.js'nin eklenti yoluna (window.__sx) bağlanır.
   🚇 yer altı metrosu: yol ortasındaki girişlerden merdivenle inilen 3+ istasyon, iki hat, gelen giden trenler, peron kapıları (raylara inilmez), binip sonraki durakta inme
   🪧 trafiğe yol gösteren tabelalar: üst köprü tabelaları (yön + mesafe), sokak adı levhaları, hız / dur / yaya geçidi levhaları, yerde şerit okları
   🏗️ inşaatı süren binalar: beton iskelet, iskele, dönen kule vinç, çit ve uyarı afişleri, beton mikseri, kum yığını
   🏢 uydurma şirketler: çatı logoları ve giriş tabelaları · ⭕ göbekli kavşaklar · 🌳 her sokakta farklı renk ve boyda ağaçlar
   🧩 yeni alanlar: botanik bahçesi (sera + çeşit çeşit ağaç), basketbol sahası + çocuk parkı, benzinlik + itfaiye, pazar yeri + saat kulesi, TV kulesi + müze.
   Tasarımlar bu oyuna özgüdür. */
(function (G) {
'use strict';
const T = G.THREE, adT = s => G.adT(s), $ = id => document.getElementById(id);
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built;
const CA = () => G.AREAS.city;
const E = { built: false, g: new T.Group(), obs: [], st: [], trains: [], anim: [], ride: null, camP: null, camL: new T.Vector3(), cranes: [], peds: [], t: 0, line: null };
E.g.name = 'kentekRoot'; E.g.visible = false;
let rs = 90210; const rr = () => (rs = (rs * 48271) % 2147483647) / 2147483647, RR = (a, b) => a + rr() * (b - a), pickR = a => a[(rr() * a.length) | 0];
const MC = new Map(), M = (c, o) => { const k = c + '|' + (o ? JSON.stringify(o) : ''); let m = MC.get(k); if (!m) { m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o || {})); MC.set(k, m); } return m; };   // aynı renk = aynı malzeme (birleştirme için)
const GLOW = c => { const k = 'g' + c; let m = MC.get(k); if (!m) { m = new T.MeshBasicMaterial({ color: c, toneMapped: false }); MC.set(k, m); } return m; };
const dmy = new T.Object3D(), V1 = new T.Vector3(), V2 = new T.Vector3();
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function fitText(g, text, maxW, fs, weight = 900) { g.font = `${weight} ${fs}px system-ui, sans-serif`; while (g.measureText(text).width > maxW && fs > 12) { fs -= 2; g.font = `${weight} ${fs}px system-ui, sans-serif`; } return fs; }
// birleştirilmiş çizim: aynı malzemeli parçalar tek mesh olur (hızlı)
function batch() {
  const m = new Map();
  return {
    add(geo, mat, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) { const g = geo.clone(); dmy.position.set(x, y, z); dmy.rotation.set(rx, ry, rz, 'YXZ'); dmy.scale.set(sx, sy, sz); dmy.updateMatrix(); g.applyMatrix4(dmy.matrix); if (!m.has(mat)) m.set(mat, []); m.get(mat).push(g); },
    box(w, h, d, mat, x, y, z, ry = 0) { this.add(BOXG, mat, x, y, z, ry, w, h, d); },
    flush(par, shadow = true) { for (const [mat, L] of m) { if (!L.length) continue; let geo; try { geo = G.mergeGeometries(L); } catch (e) { geo = null; } if (!geo) { L.forEach(g => { const o = new T.Mesh(g, mat); par.add(o); }); continue; } L.forEach(g => g.dispose()); const o = new T.Mesh(geo, mat); o.castShadow = shadow; o.receiveShadow = true; par.add(o); } m.clear(); }
  };
}
const BOXG = new T.BoxGeometry(1, 1, 1), CYLG = new T.CylinderGeometry(.5, .5, 1, 10), PLANEG = new T.PlaneGeometry(1, 1);
// engeller (şehir koordinatı → dünya)
function obBox(x, z, hx, hz, top, y0, stand = false) { const A = CA(), o = { box: true, x: A.cx + x, z: A.cz + z, hx, hz, r: Math.hypot(hx, hz), h: stand ? top : Infinity, top, y0, tb: y0 || 0, stand, pass: false, cityB: true, kentek: true }; E.obs.push(o); return o; }
function obCyl(x, z, r, top) { const A = CA(), o = { x: A.cx + x, z: A.cz + z, r, h: Infinity, top, tb: 0, stand: false, pass: false, cityB: true, kentek: true }; E.obs.push(o); return o; }
function sign(text, bg, fg, w, h, o = {}) {
  const t = canvasTex(o.tw || 512, o.th || 128, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); if (o.border) { g.strokeStyle = o.border; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = String(text).split('\n'); lines.forEach((l, i) => { fitText(g, l, W * .9, o.fs || Math.min(70, H / lines.length * .7)); g.fillText(l, W / 2, H * (i + .5) / lines.length + 3); }); });
  const mat = o.glow ? new T.MeshBasicMaterial({ map: t, toneMapped: false, side: T.DoubleSide }) : new T.MeshStandardMaterial({ map: t, roughness: .6, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 });
  return new T.Mesh(new T.PlaneGeometry(w, h), mat);
}

/* =========================================================================================
   🚇 YER ALTI METROSU
   ========================================================================================= */
const MS = { HW: 6.8, HL: 26, FL: -8, BED: -9.1, CEIL: -3, PW: 2.2, STW: 1.1, STL: 14, OPEN: 9.5, TX: 4.5 };
const ST_NAMES = ['Lale Meydanı', 'SFT Merkez', 'Liman', 'Çınaraltı', 'Kuleli', 'Fener', 'Gökkuşağı', 'Bahar'];
const LINE_COL = 0xe53935;
function metroBuild() {
  const Gd = G.CYGRID, { CG, CB } = Gd, k = Math.max(1, (CG >> 1) - 1), rc = Gd.road(k), A = CA();
  const rows = []; for (let j = 1; j <= CG - 2; j += 3) rows.push(j); if (rows.length < 3 && CG >= 6) rows.splice(0, rows.length, 1, CG >> 1, CG - 2);
  const z0 = Gd.road(0) + 18, z1 = Gd.road(CG) - 18; E.line = { x: rc, z0, z1 };
  E.st = rows.map((j, i) => ({ nm: ST_NAMES[i % ST_NAMES.length], zc: Gd.blk(j) + CB / 2, x: rc }));
  const g = new T.Group(); E.g.add(g); E.mg = g; const b = batch(), bS = batch();
  const { HW, HL, FL, BED, CEIL, PW, STW, STL, OPEN } = MS;
  // malzemeler
  const tileT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#eef1f4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9d1d9'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } c.fillStyle = '#e53935'; c.fillRect(0, 150, W, 26); });
  tileT.wrapS = tileT.wrapT = T.RepeatWrapping; tileT.repeat.set(10, 1);
  const mTile = new T.MeshStandardMaterial({ map: tileT, roughness: .35 }), mFloor = M(0xcfc8bd, { roughness: .45 }), mBed = M(0x3a3632, { roughness: 1 }), mCeil = M(0x9aa3ab, { roughness: .7 }), mDark = M(0x2b2f36, { roughness: .9 });
  const mYel = M(0xffd400, { roughness: .5 }), mRail = M(0xb7bcc2, { metalness: .8, roughness: .3 }), mSleep = M(0x5d4a3a), mGlass = new T.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: .28, roughness: .05, metalness: .2, depthWrite: false }), mFrame = M(0x37474f, { metalness: .6, roughness: .35 });
  const mLight = GLOW(0xfff6dc), mRed = M(LINE_COL, { roughness: .4 }), mStep = M(0xb0aaa0, { roughness: .6 }), mSteel = M(0xc7ccd1, { metalness: .7, roughness: .3 });
  const L0 = z0 - 4, L1 = z1 + 4, LL = L1 - L0, LM = (L0 + L1) / 2;
  // 🚇 tünel: taban, duvarlar, tavan (istasyon merdiven boşlukları hariç)
  b.box(HW * 2, .4, LL, mBed, rc, BED - .2, LM);
  for (const s of [-1, 1]) b.box(.3, CEIL - BED, LL, mDark, rc + s * (HW + .15), (CEIL + BED) / 2, LM);
  b.box(HW * 2 + .6, .3, .3, mDark, rc, (CEIL + BED) / 2, L0); b.box(HW * 2 + .6, CEIL - BED, .3, mDark, rc, (CEIL + BED) / 2, L0 - .15); b.box(HW * 2 + .6, CEIL - BED, .3, mDark, rc, (CEIL + BED) / 2, L1 + .15);
  { const cuts = []; for (const S of E.st) cuts.push([S.zc - HL, S.zc - HL + OPEN], [S.zc + HL - OPEN, S.zc + HL]); cuts.sort((a, c) => a[0] - c[0]); let zs = L0;
    for (const [a, c] of cuts) { if (a > zs) b.box(HW * 2 + .6, .35, a - zs, mCeil, rc, CEIL + .175, (zs + a) / 2); for (const s of [-1, 1]) b.box(HW - STW, .35, c - a, mCeil, rc + s * (STW + (HW - STW) / 2), CEIL + .175, (a + c) / 2); zs = c; }
    if (L1 > zs) b.box(HW * 2 + .6, .35, L1 - zs, mCeil, rc, CEIL + .175, (zs + L1) / 2); }
  // raylar ve traversler (iki hat)
  for (const s of [-1, 1]) { const tx = rc + s * MS.TX; for (const q of [-.72, .72]) b.box(.09, .16, LL, mRail, tx + q, BED + .08, LM); }
  { const n = Math.floor(LL / .8), sl = new T.InstancedMesh(new T.BoxGeometry(2.2, .12, .22), mSleep, n * 2); let i = 0; for (let q = 0; q < n; q++) for (const s of [-1, 1]) { dmy.position.set(rc + s * MS.TX, BED + .02, L0 + q * .8 + .4); dmy.rotation.set(0, 0, 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix(); sl.setMatrixAt(i++, dmy.matrix); } sl.receiveShadow = true; g.add(sl); }
  // tünel lambaları
  for (let z = L0 + 6; z < L1; z += 12) for (const s of [-1, 1]) bS.box(.08, .25, 1.6, mLight, rc + s * (HW - .02), CEIL - .6, z);
  // 🚉 istasyonlar
  E.st.forEach((S, si) => {
    const zc = S.zc;
    b.box(PW * 2, FL - BED, HL * 2, mFloor, rc, (FL + BED) / 2, zc);   // ada peron
    for (const s of [-1, 1]) { b.box(.35, .02, HL * 2, mYel, rc + s * (PW - .25), FL + .012, zc); b.box(.3, CEIL - BED, HL * 2, mTile, rc + s * (HW - .14), (CEIL + BED) / 2, zc); }
    // peron kapıları (cam + çerçeve): trene kimse inemez
    for (const s of [-1, 1]) { const x = rc + s * PW; for (let z = zc - HL + 2; z <= zc + HL - 2; z += 4) { b.box(.06, 2.3, 3.4, mGlass, x, FL + 1.15, z + 2); b.box(.12, 2.5, .14, mFrame, x, FL + 1.25, z); } b.box(.14, .14, HL * 2 - 4, mFrame, x, FL + 2.5, zc);
      obBox(x, zc, .08, HL - .2, FL + 2.6, BED - .3); }
    // merdivenler (iki uçta): yukarıdan aşağı, yanlarında duvar ve küpeşte
    for (const d of [-1, 1]) {
      const zt = zc + d * HL, zb = zc + d * (HL - STL), n = 28;
      for (let q = 0; q < n; q++) { const yt = FL * (1 - (q + 1) / n), zq = zb + (zt - zb) * (q + .5) / n; b.box(STW * 2, yt - FL + .2, STL / n + .02, mStep, rc, (yt + FL - .2) / 2, zq); }
      for (const s of [-1, 1]) { const x = rc + s * (STW + .08);
        const len = STL + 1.5, zm = zc + d * (HL - STL + len / 2); b.box(.16, 2.9 - FL + .2, len, mTile, x, (2.9 + FL) / 2, zm);
        b.box(.07, .07, STL + .2, mSteel, x - s * .12, FL / 2 + .95, (zt + zb) / 2, 0, 0); obBox(x, zm, .1, len / 2, 2.9, BED - .4); }
      // sokakta giriş köşkü: cam yanlar, çatı, kırmızı M
      const zk0 = zc + d * (HL - OPEN - .3), zk1 = zc + d * (HL + 1.5), zkm = (zk0 + zk1) / 2, kl = Math.abs(zk1 - zk0);
      for (const s of [-1, 1]) { b.box(.08, 2.6, kl, mGlass, rc + s * (STW + .2), 1.4, zkm); b.box(.12, .12, kl, mFrame, rc + s * (STW + .2), 2.75, zkm); for (const zz of [zk0, zk1]) b.box(.12, 2.9, .12, mFrame, rc + s * (STW + .2), 1.45, zz); }
      b.box(STW * 2 + .5, 2.6, .08, mGlass, rc, 1.4, zk0); obBox(rc, zk0, STW + .2, .1, 2.9, -1);
      b.box(STW * 2 + .9, .2, kl + .6, mFrame, rc, 3, zkm); b.box(STW * 2 + .5, .06, kl + .2, mRed, rc, 3.13, zkm);
      const mk = sign('M', '#e53935', '#ffffff', 1.1, 1.1, { tw: 128, th: 128, fs: 100, glow: true }); mk.position.set(rc, 3.85, zk1 + d * .05); mk.rotation.y = d > 0 ? 0 : Math.PI; g.add(mk);
      const nm = sign('🚇 ' + S.nm, '#1d2733', '#ffffff', 2.4, .5, { glow: true }); nm.position.set(rc, 3.2, zk1 + d * .36); nm.rotation.y = d > 0 ? 0 : Math.PI; g.add(nm);
      // tavandaki merdiven boşluğu çevresi (sokak altı)
      b.box(STW * 2 + .4, -CEIL, .2, mTile, rc, CEIL / 2, zc + d * (HL - OPEN - .1));
      // asfalttaki boşluğun kenar bordürü
      for (const s of [-1, 1]) b.box(.25, .12, OPEN + .2, mFrame, rc + s * (STW + .15), .06, zc + d * (HL - OPEN / 2));
    }
    // uç duvarlar (yer altı), merdiven boşluğu açık
    for (const d of [-1, 1]) for (const s of [-1, 1]) { const w = HW - STW - .2; obBox(rc + s * (STW + .2 + w / 2), zc + d * (HL + .2), w / 2, .2, -.7, BED - .4); }
    obBox(rc - HW - .2, zc, .25, HL, -2.9, BED - .5); obBox(rc + HW + .2, zc, .25, HL, -2.9, BED - .5);
    // tabelalar, banklar, harita, saat, reklamlar
    for (const zz of [zc - 8, zc + 8]) { const s1 = sign('🚇 ' + S.nm, '#1d2733', '#ffffff', 3.2, .6, { glow: true }); s1.position.set(rc, CEIL - .9, zz); g.add(s1); const s2 = s1.clone(); s2.rotation.y = Math.PI; s2.position.z = zz - .02; g.add(s2); bS.box(.04, .9, .04, mFrame, rc - 1.4, CEIL - .45, zz); bS.box(.04, .9, .04, mFrame, rc + 1.4, CEIL - .45, zz); }
    const nx = E.st[si + 1] ? E.st[si + 1].nm : null, pv = E.st[si - 1] ? E.st[si - 1].nm : null;
    for (const s of [-1, 1]) { const dirTxt = (s > 0 ? (nx ? '⬆ ' + nx : '⛔ ' + adT('Son durak')) : (pv ? '⬇ ' + pv : '⛔ ' + adT('Son durak'))); const ds = sign(dirTxt, '#e53935', '#ffffff', 2.6, .45, { glow: true }); ds.position.set(rc + s * (HW - .3), FL + 3.4, zc); ds.rotation.y = -s * Math.PI / 2; g.add(ds); }
    for (const zz of [zc - 3, zc + 3]) { bS.box(1.6, .08, .45, mSteel, rc, FL + .5, zz); for (const q of [-.65, .65]) bS.box(.06, .5, .4, mFrame, rc + q, FL + .25, zz); }
    { const mapT = canvasTex(512, 160, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e53935'; c.lineWidth = 12; c.beginPath(); c.moveTo(40, 80); c.lineTo(W - 40, 80); c.stroke(); E.st.forEach((q, i) => { const x = 40 + (W - 80) * (E.st.length > 1 ? i / (E.st.length - 1) : .5); c.fillStyle = q === S ? '#e53935' : '#ffffff'; c.strokeStyle = '#e53935'; c.lineWidth = 6; c.beginPath(); c.arc(x, 80, 14, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1d2733'; c.textAlign = 'center'; fitText(c, q.nm, 120, 22, 700); c.fillText(q.nm, x, 124); }); c.fillStyle = '#1d2733'; c.font = '900 26px system-ui'; c.textAlign = 'left'; c.fillText('🚇 M1 · SFT Metro', 16, 30); });
      for (const s of [-1, 1]) { const mp = new T.Mesh(new T.PlaneGeometry(3.2, 1), new T.MeshStandardMaterial({ map: mapT, roughness: .5, emissive: 0xffffff, emissiveMap: mapT, emissiveIntensity: .3 })); mp.position.set(rc + s * (HW - .31), FL + 1.9, zc - 14); mp.rotation.y = -s * Math.PI / 2; g.add(mp); } }
    // tavan lambaları
    for (let z = zc - HL + 3; z < zc + HL - 2; z += 5) bS.box(.5, .06, 3, mLight, rc, CEIL - .04, z);
    // reklam panoları (uydurma şirketler)
    for (const s of [-1, 1]) for (const zz of [zc - 20, zc + 20]) { const co = pickR(COMPANIES), ad = sign(co.ic + ' ' + co.nm + '\n' + co.slogan, co.bg, co.fg, 3.4, 1.6, { th: 240, glow: false }); ad.position.set(rc + s * (HW - .31), FL + 2.1, zz); ad.rotation.y = -s * Math.PI / 2; g.add(ad); }
    // bekleyen yolcular (çöp adam)
    for (let q = 0; q < 3; q++) { try { const r = G.createStickman(pickR([0x5c6bc0, 0x26a69a, 0xef6c00, 0x8d6e63, 0xab47bc, 0x546e7a])); const sit = q === 0; r.stick.position.set(rc + (q === 1 ? .9 : q === 2 ? -1 : 0), FL - .02, zc + (sit ? -3.25 : q === 1 ? 6 : -9)); r.stick.rotation.y = q === 1 ? Math.PI : 0; g.add(r.stick); E.peds.push({ r, sit, S }); } catch (e) {} }
  });
  b.flush(g); bS.flush(g, false);
  // 🚆 iki tren: biri batı hattında güneye, biri doğu hattında kuzeye gider; uçlarda döner
  for (const s of [-1, 1]) E.trains.push(trainMake(rc + s * MS.TX, s > 0 ? z0 + 30 : z1 - 30, s > 0 ? 1 : -1));
  holes(rc);
}
function trainMake(x, z, dir) {
  const g = new T.Group(), mBody = M(0xf4f6f8, { roughness: .35, metalness: .2 }), mStripe = M(LINE_COL, { roughness: .4 }), mWin = new T.MeshStandardMaterial({ color: 0x1b2a38, roughness: .1, metalness: .3, emissive: 0xfff3d0, emissiveIntensity: .35 }), mDoor = M(0xb0bec5, { roughness: .4 }), mDark = M(0x263238);
  const cars = [];
  for (let i = 0; i < 3; i++) { const c = new T.Group(), b = batch(); b.box(2.9, 2.7, 12, mBody, 0, 1.75, 0); b.box(2.95, .35, 12.02, mStripe, 0, 1.05, 0); b.box(2.96, .9, 10.6, mWin, 0, 2.15, 0); for (const q of [-3.6, 0, 3.6]) for (const s of [-1, 1]) b.box(.06, 2.1, 1.4, mDoor, s * 1.47, 1.45, q); b.box(2.4, .3, 11, mDark, 0, .35, 0);
    for (const q of [-4, 4]) for (const s of [-.72, .72]) b.add(CYLG, mDark, s, .35, q, 0, .6, .25, .6, 0, Math.PI / 2);
    if (i !== 1) { const nz = i === 0 ? -6.2 : 6.2; b.box(2.7, 2.3, .6, mStripe, 0, 1.6, nz); for (const s of [-.8, .8]) b.box(.3, .2, .06, GLOW(0xfffbe0), s, 1.0, nz + (i === 0 ? -.31 : .31)); }
    b.flush(c); const roof = new T.Mesh(new T.BoxGeometry(2.92, .12, 12), mBody); roof.position.y = 3.15; c.add(roof); c.position.set(0, 0, (i - 1) * 12.4); g.add(c); cars.push({ g: c, roof }); }
  g.position.set(x, MS.BED + .1, z); E.mg.add(g);
  return { g, cars, x, s: z, dir, v: 0, st: 'run', dw: 0, at: -1, nm: '' };
}
// asfaltta merdiven boşlukları + yol çizgisi gizleme
function holes(rc) {
  const C = G.CITY, Gd = G.CYGRID, R = C.rad, { HL, STW, OPEN } = MS;
  const H = []; for (const S of E.st) for (const d of [-1, 1]) { const a = S.zc + d * (HL - OPEN), c = S.zc + d * HL; H.push([rc - STW, rc + STW, Math.min(a, c), Math.max(a, c)]); }
  let disc = null; for (const o of C.g.children) if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && Math.abs((o.geometry.parameters.radius || 0) - R) < .5) { disc = o; break; }
  if (disc) { const sh = new T.Shape(); sh.absarc(0, 0, R, 0, Math.PI * 2, false); for (const [x0, x1, za, zb] of H) { const p = new T.Path(); p.moveTo(x0, -za); p.lineTo(x0, -zb); p.lineTo(x1, -zb); p.lineTo(x1, -za); p.closePath(); sh.holes.push(p); }
    const geo = new T.ShapeGeometry(sh, 96).rotateX(-Math.PI / 2); disc.geometry.dispose(); disc.geometry = geo; }
  // yol ortası kesik çizgileri: boşluğun üstündekiler kalkar
  for (const o of C.g.children) if (o.isInstancedMesh && o.geometry && o.geometry.type === 'BoxGeometry' && Math.abs(o.geometry.parameters.width - .25) < .01 && Math.abs(o.geometry.parameters.depth - 3) < .01) {
    const m4 = new T.Matrix4(), p = new T.Vector3(), Z = new T.Matrix4().makeScale(0, 0, 0); let ch = false;
    for (let i = 0, N = G.icN ? G.icN(o) : o.count; i < N; i++) { o.getMatrixAt(i, m4); p.setFromMatrixPosition(m4); for (const [x0, x1, za, zb] of H) if (p.x > x0 - .6 && p.x < x1 + .6 && p.z > za - 2 && p.z < zb + 2) { o.setMatrixAt(i, Z); ch = true; } }
    if (ch) o.instanceMatrix.needsUpdate = true; }
}
function metroGround(lx, lz, y, g) {
  if (!E.built || !E.line) return g; const { HW, HL, FL, BED, PW, STW, STL, OPEN } = MS, L = E.line;
  if (E.ride) { const tr = E.ride; if (Math.abs(lx - tr.x) < 1.7 && Math.abs(lz - tr.s) < 18) return MS.BED + 1.05; }
  if (Math.abs(lx - L.x) > HW + .5 || lz < L.z0 - 8 || lz > L.z1 + 8) return g;
  for (const S of E.st) { const dx = lx - S.x, dz = lz - S.zc, ad = Math.abs(dz); if (ad > HL + 2) continue;
    const inHole = Math.abs(dx) < STW && ad > HL - OPEN && ad <= HL + .05;
    if (y > -.6 && !inHole) return g;
    if (Math.abs(dx) < STW && ad > HL - STL && ad <= HL + .05) { const t = (ad - (HL - STL)) / STL, ys = FL * (1 - t); if (ys <= y + 1.3) return ys; }
    if (y < -1.4 && ad <= HL + .3) return Math.abs(dx) <= PW ? FL : BED; }
  if (y < -1.4) return BED;   // tünelde (trenle)
  return g;
}
function trainsTick(dt) {
  const L = E.line; if (!L) return; const stops = E.st.map(s => s.zc);
  for (const tr of E.trains) {
    if (tr.st === 'dwell') { tr.dw -= dt; tr.v = 0; if (tr.dw <= 0) { tr.st = 'run'; tr.at = -1; if (E.ride === tr) G.showMsg('🚇 ' + adT('Kapılar kapanıyor') + ' · ' + adT('Sonraki durak') + ': ' + nextStopName(tr), 2.4); } }
    else {
      // sıradaki durak (yöne göre) ya da hat sonu
      if (tr.goal === undefined) { let tgt = null; for (const z of stops) { const d = (z - tr.s) * tr.dir; if (d > .5 && (tgt === null || d < (tgt - tr.s) * tr.dir)) tgt = z; } tr.goal = tgt; }   // kalkışta bir kez seçilir
      const tgt = tr.goal, end = tr.dir > 0 ? L.z1 - 8 : L.z0 + 8, goal = tgt !== null ? tgt : end, dist = (goal - tr.s) * tr.dir;
      const vmax = Math.min(16, Math.sqrt(Math.max(0, dist) * 2 * 1.3) + .4); tr.v += Math.max(-4, Math.min(1.3, (vmax - tr.v))) * dt * 2; tr.v = Math.max(0, Math.min(16, tr.v));
      tr.s += tr.v * tr.dir * dt;
      if (dist < .25) { tr.s = goal; tr.goal = undefined; tr.v = 0; if (tgt !== null) { tr.st = 'dwell'; tr.dw = 9; tr.at = stops.indexOf(goal); if (E.ride === tr) { G.showMsg('🚉 ' + E.st[tr.at].nm + ' · ' + adT('V: in'), 3); try { G.play('ding'); } catch (e) {} } }
        else { tr.dir *= -1; tr.st = 'dwell'; tr.dw = 5; tr.at = -1; } }
    }
    tr.g.position.z = tr.s; tr.g.rotation.y = tr.dir > 0 ? 0 : Math.PI;
    tr.cars[1].roof.visible = E.ride !== tr;
  }
  if (E.ride) { const tr = E.ride, A = CA(); G.player.position.set(A.cx + tr.x, MS.BED + 1.05, A.cz + tr.s); try { G.vel.set(0, 0, 0); G.onGround = true; } catch (e) {} }
}
function nextStopName(tr) { const stops = E.st.map(s => s.zc); let best = null; for (let i = 0; i < stops.length; i++) { const d = (stops[i] - tr.s) * tr.dir; if (d > .5 && (best === null || d < (stops[best] - tr.s) * tr.dir)) best = i; } return best === null ? adT('Hat sonu') : E.st[best].nm; }
function stationAt(lx, lz) { for (const S of E.st) if (Math.abs(lx - S.x) < MS.HW && Math.abs(lz - S.zc) < MS.HL + 1) return S; return null; }
function metroPrompt() {
  if (!E.built || !inCity()) return null; const A = CA(), P = G.player.position, lx = P.x - A.cx, lz = P.z - A.cz, V = G.touchMode ? '👆 ' : 'V — ';
  if (E.ride) { const tr = E.ride; if (tr.st === 'dwell' && tr.at >= 0) { const S = E.st[tr.at]; return [V + '🚪 ' + S.nm + ' ' + adT('durağında in'), () => { E.ride = null; E.camP = null; G.player.position.set(A.cx + S.x + (tr.x > S.x ? 1.2 : -1.2), MS.FL + .05, A.cz + tr.s); try { G.vel.set(0, 0, 0); } catch (e) {} G.showMsg('🚉 ' + S.nm, 1.6); }]; }
    return ['🚇 ' + adT('Sonraki durak') + ': ' + nextStopName(tr), () => {}]; }
  if (P.y > -2 || G.giant) return null; const S = stationAt(lx, lz); if (!S || Math.abs(lx - S.x) > MS.PW + .2) return null;
  for (const tr of E.trains) { if (tr.st !== 'dwell' || Math.abs(tr.s - S.zc) > 1 || Math.abs(lz - tr.s) > 19) continue; if (Math.sign(tr.x - S.x) !== Math.sign(lx - S.x || 1)) continue;
    return [V + '🚇 ' + adT('Metroya bin') + ' (' + adT('Sonraki') + ': ' + nextStopName(tr) + ')', () => { E.ride = tr; E.camP = null; G.showMsg('🚇 ' + adT('Metrodasın · durakta V ile in'), 2.4); try { G.play('door'); } catch (e) {} }]; }
  const any = E.trains.find(t => Math.sign(t.x - S.x) === Math.sign(lx - S.x || 1)); if (any) { const d = Math.abs(any.s - S.zc); return ['🚇 ' + S.nm + ' · ' + (any.st === 'dwell' && d < 1 ? adT('Tren geliyor') : adT('Tren') + ' ~' + Math.max(1, Math.round(d / 12)) + ' ' + adT('sn')), () => {}]; }
  return null;
}
function metroRideCam(c) {
  if (!E.ride || !inCity()) return null; const tr = E.ride, A = CA(), p = V1.set(A.cx + tr.x + (tr.x > E.line.x ? 1.6 : -1.6), MS.CEIL - .9, A.cz + tr.s - tr.dir * 15);
  if (!E.camP) E.camP = p.clone(); E.camP.lerp(p, .15); c.position.copy(E.camP); E.camL.set(A.cx + tr.x, MS.FL + 1.4, A.cz + tr.s + tr.dir * 2); c.lookAt(E.camL); return E.camL;
}
// istasyonun içindeyken kamera duvarların / tavanın dışına çıkmasın
function metroCam(tg, c) {
  if (!E.built || E.ride) return; const A = CA(), P = G.player.position, lx = P.x - A.cx, lz = P.z - A.cz;
  if (P.y > -.9 || P.y < -20) return; const S = stationAt(lx, lz) || (Math.abs(lx - E.line.x) < MS.HW ? { x: E.line.x, zc: lz, tun: true } : null); if (!S) return;
  const { HW, HL, FL, CEIL, STW, STL, OPEN } = MS, cl = (v, a, b) => Math.max(a, Math.min(b, v)); let cx = c.x - A.cx, cz = c.z - A.cz, top = CEIL - .3;
  const pdz = lz - S.zc, side = Math.sign(pdz) || 1;
  if (!S.tun && P.y > CEIL - 2.2 && Math.abs(pdz) > HL - STL && Math.abs(lx - S.x) < STW + .3) {   // merdivenin üst kısmı: kamera merdiven boşluğunda
    cx = cl(cx, S.x - STW + .25, S.x + STW - .25); cz = S.zc + side * cl((cz - S.zc) * side, HL - OPEN + .4, HL + 1.3); top = 2.5;
  } else {
    cx = cl(cx, S.x - HW + .35, S.x + HW - .35); if (!S.tun) cz = cl(cz, S.zc - HL + .4, S.zc + HL - .4);
    if (!S.tun && Math.abs(cx - S.x) < STW && Math.abs(cz - S.zc) > HL - OPEN) top = 2.5;
  }
  c.x = A.cx + cx; c.z = A.cz + cz; c.y = Math.max(FL + .5, Math.min(top, c.y));
}
function pedsTick(dt, lx, lz) { for (const p of E.peds) { const near = Math.abs(p.S.zc - lz) < 60 && Math.abs(p.S.x - lx) < 30; p.r.stick.visible = near; if (near) try { G.animateStick(p.r, dt, p.sit ? { speed: 0, sit: true } : { speed: 0 }); } catch (e) {} } }

/* =========================================================================================
   🏢 UYDURMA ŞİRKETLER
   ========================================================================================= */
const COMPANIES = [
  { nm: 'Tapır Teknoloji', ic: '🦛', slogan: 'Geleceği bugünden kodluyoruz', bg: '#1e3a8a', fg: '#ffffff', col: 0x60a5fa },
  { nm: 'Bulut Kargo', ic: '☁️', slogan: 'Paketin uçarak gelsin', bg: '#0ea5e9', fg: '#ffffff', col: 0x38bdf8 },
  { nm: 'Yıldız Bankası', ic: '⭐', slogan: 'Birikimin yıldız gibi parlasın', bg: '#facc15', fg: '#1f2937', col: 0xfde047 },
  { nm: 'Kartal Hava Yolları', ic: '🦅', slogan: 'Gökyüzü senin', bg: '#b91c1c', fg: '#ffffff', col: 0xf87171 },
  { nm: 'Fıstık Gıda', ic: '🥜', slogan: 'Her lokmada mutluluk', bg: '#92400e', fg: '#fef3c7', col: 0xf59e0b },
  { nm: 'Boncuk Oyuncak', ic: '🧸', slogan: 'Oyun hiç bitmesin', bg: '#db2777', fg: '#ffffff', col: 0xf472b6 },
  { nm: 'Nar Sigorta', ic: '🍎', slogan: 'İçin rahat olsun', bg: '#9f1239', fg: '#ffe4e6', col: 0xfb7185 },
  { nm: 'Pusula Holding', ic: '🧭', slogan: 'Doğru yön, doğru iş', bg: '#0f172a', fg: '#fbbf24', col: 0xfbbf24 },
  { nm: 'Dalga Enerji', ic: '🌊', slogan: 'Temiz enerji, mavi gelecek', bg: '#0e7490', fg: '#ecfeff', col: 0x22d3ee },
  { nm: 'Kuantum Yazılım', ic: '⚛️', slogan: 'Bir bit öteye', bg: '#5b21b6', fg: '#ede9fe', col: 0xa78bfa },
  { nm: 'Mavi Su', ic: '💧', slogan: 'Dağların kalbinden', bg: '#1d4ed8', fg: '#dbeafe', col: 0x93c5fd },
  { nm: 'Çınar Yapı', ic: '🌳', slogan: 'Sağlam temeller', bg: '#166534', fg: '#dcfce7', col: 0x4ade80 },
  { nm: 'Pırıl Temizlik', ic: '🧽', slogan: 'Tertemiz bir şehir', bg: '#14b8a6', fg: '#ffffff', col: 0x5eead4 },
  { nm: 'Roket Pizza', ic: '🍕', slogan: '15 dakikada kapında', bg: '#ea580c', fg: '#fff7ed', col: 0xfb923c },
  { nm: 'Gece Kuşu Sinema', ic: '🦉', slogan: 'Her gece yeni bir hikâye', bg: '#312e81', fg: '#fde68a', col: 0x818cf8 },
  { nm: 'Dalga Petrol', ic: '⛽', slogan: 'Yolun açık olsun', bg: '#0369a1', fg: '#fef08a', col: 0x38bdf8 }];
function logoTex(co) {
  return canvasTex(512, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = co.bg; c.beginPath(); c.roundRect(8, 8, W - 16, H - 16, 40); c.fill(); c.lineWidth = 10; c.strokeStyle = co.fg; c.stroke();
    c.font = '110px system-ui, "Noto Color Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(co.ic, 100, H / 2 + 6);
    c.fillStyle = co.fg; const words = co.nm.split(' '), l1 = words.length > 2 ? words.slice(0, 2).join(' ') : words[0], l2 = words.length > 2 ? words.slice(2).join(' ') : words.slice(1).join(' ');
    c.textAlign = 'left'; fitText(c, l1, W - 200, 64); c.fillText(l1, 180, l2 ? H / 2 - 30 : H / 2 + 4); if (l2) { fitText(c, l2, W - 200, 54); c.fillText(l2, 180, H / 2 + 38); } });
}
function companies() {
  const C = G.CITY, B = C.bld, g = new T.Group(); E.g.add(g);
  const cand = B.map((b, i) => [b, i]).filter(([b]) => !b.dead && !b[5] && b[4] >= 26).sort((a, b) => b[0][4] - a[0][4]).slice(4, 4 + COMPANIES.length * 2);
  let k = 0; const used = [];
  for (const [b] of cand) { if (k >= COMPANIES.length) break; if (used.some(u => Math.hypot(u[0] - b[0], u[1] - b[1]) < 60)) continue; used.push(b); const co = COMPANIES[k++], [x, z, w, d, h] = b;
    const tex = logoTex(co), mat = new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .05, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .55, roughness: .5 });
    const lw = Math.min(w, d) * .9, lg = new T.Mesh(new T.PlaneGeometry(lw, lw / 2), mat); lg.position.set(x, h + lw / 4 + 1.4, z); lg.rotation.y = (k % 2) * Math.PI / 2; g.add(lg);
    const fr = new T.Mesh(new T.BoxGeometry(lw * .8, 1.4, .3), M(0x37474f, { metalness: .5 })); fr.position.set(x, h + .7, z); fr.rotation.y = lg.rotation.y; g.add(fr);
    // giriş tabelası (sokak tarafı)
    const side = Math.abs(x) > Math.abs(z) ? [Math.sign(x) || 1, 0] : [0, Math.sign(z) || 1], pl = sign(co.ic + ' ' + co.nm, co.bg, co.fg, Math.min(9, (side[0] ? d : w) * .55), 1.3, { glow: true });
    pl.position.set(x + side[0] * (w / 2 + .08), 4.6, z + side[1] * (d / 2 + .08)); pl.rotation.y = Math.atan2(side[0], side[1]); g.add(pl); co.at = [x, z]; }
  E.compN = k;
}

/* =========================================================================================
   🪧 TRAFİK TABELALARI + ⭕ GÖBEKLİ KAVŞAKLAR + yerde şerit okları
   ========================================================================================= */
const STREETS = ['Lale Sk.', 'Papatya Cd.', 'Kiraz Sk.', 'Zeytin Sk.', 'Martı Cd.', 'Güneş Sk.', 'Yıldız Cd.', 'Ihlamur Sk.', 'Defne Sk.', 'Rüzgâr Cd.', 'Bulut Sk.', 'Elma Sk.', 'Nergis Cd.', 'Sedir Sk.', 'Liman Cd.', 'Kuleli Sk.', 'Çamlık Cd.', 'Kavak Sk.', 'Menekşe Sk.', 'Gökkuşağı Cd.', 'Atlas Cd.', 'Kumsal Sk.'];
function trafficSigns() {
  const Gd = G.CYGRID, { CG, CR } = Gd, g = new T.Group(); E.g.add(g); const b = batch();
  const mPole = M(0x6b7580, { metalness: .6, roughness: .4 }), mGantry = M(0x8a949e, { metalness: .7, roughness: .35 });
  const roadName = (axis, k) => STREETS[(k * 3 + (axis === 'x' ? 0 : 11)) % STREETS.length];
  // sokak adı levhaları: her kavşağın bir köşesinde iki kanat
  const nameMats = {}; const nmMat = t => nameMats[t] || (nameMats[t] = new T.MeshStandardMaterial({ map: canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, t, W - 20, 34, 800); c.fillText(t, W / 2, H / 2 + 2); }), roughness: .6, side: T.DoubleSide }));
  for (let a = 0; a <= CG; a++) for (let c = 0; c <= CG; c++) { if ((a + c) % 2) continue; const x = Gd.road(a) + CR / 2 + .9, z = Gd.road(c) + CR / 2 + .9; b.add(CYLG, mPole, x, 1.7, z, 0, .12, 3.4, .12);
    b.add(PLANEG, nmMat(roadName('x', c)), x - .8, 3.25, z, 0, 1.5, .38, 1); b.add(PLANEG, nmMat(roadName('z', a)), x, 3.0, z - .8, Math.PI / 2, 1.5, .38, 1); }
  // levhalar: hız sınırı, dur, yaya geçidi, park yapılmaz, metro yönü
  const disc = (kind) => canvasTex(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (kind === 'stop') { c.fillStyle = '#d32f2f'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); } c.fill(); c.fillStyle = '#fff'; c.font = '900 34px system-ui'; c.fillText('DUR', 64, 66); }
    else if (kind === 'walk') { c.fillStyle = '#1976d2'; c.fillRect(6, 6, 116, 116); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(64, 14); c.lineTo(116, 112); c.lineTo(12, 112); c.closePath(); c.fill(); c.font = '56px system-ui, "Noto Color Emoji"'; c.fillText('🚶', 64, 80); }
    else if (kind === 'nopark') { c.fillStyle = '#1565c0'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.stroke(); c.beginPath(); c.moveTo(24, 24); c.lineTo(104, 104); c.stroke(); }
    else if (kind === 'metro') { c.fillStyle = '#e53935'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 76px system-ui'; c.fillText('M', 64, 68); }
    else if (kind === 'yield') { c.fillStyle = '#fff'; c.strokeStyle = '#d32f2f'; c.lineWidth = 14; c.beginPath(); c.moveTo(64, 116); c.lineTo(10, 16); c.lineTo(118, 16); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'round') { c.fillStyle = '#1976d2'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(64, 64, 30, i * 2.1, i * 2.1 + 1.4); c.stroke(); } }
    else { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.stroke(); c.fillStyle = '#111'; c.font = '900 52px system-ui'; c.fillText(kind, 64, 68); } });
  const discMats = {}; const dm = k => discMats[k] || (discMats[k] = new T.MeshStandardMaterial({ map: disc(k), transparent: true, alphaTest: .3, side: T.DoubleSide, roughness: .5 }));
  const put = (kind, x, z, ry, h = 2.4) => { b.add(CYLG, mPole, x, h / 2, z, 0, .08, h, .08); b.add(PLANEG, dm(kind), x, h + .2, z, ry, .75, .75, 1); };
  for (let a = 0; a <= CG; a++) for (let c = 0; c < CG; c++) { const zm = Gd.blk(c) + 10 + ((a * 7 + c * 3) % 3) * 12, x = Gd.road(a) + CR / 2 + .7, kinds = ['50', '30', 'nopark', 'walk', '50', '70'];
    if ((a + c) % 2 === 0) put(kinds[(a * 5 + c) % kinds.length], x, zm, 0); if ((a + c) % 3 === 0) put('stop', Gd.road(a) - CR / 2 - .7, Gd.blk(c) + .8, Math.PI); }
  // 🚇 metro yönü levhaları (istasyonların yakın kavşaklarında)
  for (const S of E.st) for (const d of [-1, 1]) { const x = S.x + d * (CR / 2 + .9); put('metro', x, S.zc + d * 18, d > 0 ? 0 : Math.PI, 2.8); const t = sign('🚇 ' + S.nm, '#e53935', '#fff', 1.6, .34, { glow: true }); t.position.set(x, 2.55, S.zc + d * 18 + .02); t.rotation.y = d > 0 ? 0 : Math.PI; g.add(t); }
  // 🛣️ üst köprü yön tabelaları (ana yollarda, şehre girerken)
  const dests = [['⬆ ' + adT('Merkez'), '⬅ ' + adT('Havalimanı'), '➡ ' + adT('Liman')], ['⬆ ' + adT('Dağ Tüneli'), '↖ ' + adT('Çöl Otobanı'), '↗ ' + adT('Plaza')], ['⬆ ' + adT('Metro M1'), '⬅ ' + adT('Botanik Bahçesi'), '➡ ' + adT('Stadyum')], ['⬆ ' + adT('Sahil'), '⬅ ' + adT('Pazar Yeri'), '➡ ' + adT('TV Kulesi')]];
  const gantry = (x, z, ry, k) => { const w = CR + 2, tx = canvasTex(1024, 220, (c, W, H) => { c.fillStyle = '#0b6b3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#fff'; c.textBaseline = 'middle'; const L = dests[k % dests.length], dist = [(1 + k % 3) + ',2 km', (3 + k % 4) + ' km', (2 + k % 5) + ',5 km'];
      L.forEach((t, i) => { const cx = 30 + i * (W - 60) / 3; c.textAlign = 'left'; fitText(c, t, (W - 60) / 3 - 20, 52, 800); c.fillText(t, cx, 80); c.font = '600 40px system-ui'; c.fillText(dist[i], cx, 160); }); });
    const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o);
    for (const s of [-1, 1]) { const p = new T.Mesh(CYLG, mGantry); p.scale.set(.3, 7, .3); p.position.set(s * w / 2, 3.5, 0); o.add(p); obCyl(x + Math.cos(ry) * s * w / 2, z - Math.sin(ry) * s * w / 2, .25, 7); }
    const beam = new T.Mesh(BOXG, mGantry); beam.scale.set(w + .6, .35, .35); beam.position.y = 6.9; o.add(beam);
    const pnl = new T.Mesh(new T.PlaneGeometry(w * .8, w * .8 * 220 / 1024), new T.MeshStandardMaterial({ map: tx, roughness: .6, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .2 })); pnl.position.set(0, 6.2, .2); o.add(pnl); };
  let gk = 0; for (const a of [1, CG >> 1, CG - 1]) for (const zz of [Gd.blk(0) + 30, Gd.blk(CG - 1) + 26]) gantry(Gd.road(a), zz, zz < 0 ? Math.PI : 0, gk++);
  for (const c of [1, CG - 1]) for (const xx of [Gd.blk(0) + 30, Gd.blk(CG - 1) + 26]) gantry(xx, Gd.road(c), xx < 0 ? -Math.PI / 2 : Math.PI / 2, gk++);
  // yerde şerit okları (kavşağa yaklaşırken)
  const arrT = canvasTex(64, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#f2f2e8'; c.fillRect(26, 40, 12, 80); c.beginPath(); c.moveTo(32, 6); c.lineTo(56, 48); c.lineTo(8, 48); c.closePath(); c.fill(); });
  const arrM = new T.MeshStandardMaterial({ map: arrT, transparent: true, alphaTest: .4, roughness: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const arrs = []; for (let a = 0; a <= CG; a++) for (let c = 0; c < CG; c++) for (const d of [-1, 1]) { const w = d > 0 ? Gd.blk(c) + CB_() - 9 : Gd.blk(c) + 9; if (Math.abs(Gd.road(a) - E.line.x) > 8) arrs.push([Gd.road(a) - d * 3.2, w, d > 0 ? Math.PI : 0]); arrs.push([w, Gd.road(a) + d * 3.2, d > 0 ? -Math.PI / 2 : Math.PI / 2]); }
  const am = new T.InstancedMesh(new T.PlaneGeometry(1.1, 2.6).rotateX(-Math.PI / 2), arrM, arrs.length); arrs.forEach(([x, z, ry], i) => { dmy.position.set(x, .045, z); dmy.rotation.set(0, ry, 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix(); am.setMatrixAt(i, dmy.matrix); }); g.add(am);
  b.flush(g);
}
const CB_ = () => G.CYGRID.CB;
function roundabouts() {
  const Gd = G.CYGRID, { CG } = Gd, g = new T.Group(); E.g.add(g); const b = batch();
  const mCurb = M(0xd8d2c4), mGrass = M(0x5f9e45, { roughness: 1 }), mStone = M(0xc9c1b1, { roughness: .7 }), mBronze = M(0xa0703a, { metalness: .6, roughness: .35 });
  const L = [[1, 1], [CG - 1, 1], [1, CG - 1], [CG - 1, CG - 1], [CG >> 1, (CG >> 1) + 1]].filter(([a, c]) => Math.abs(Gd.road(a) - E.line.x) > 10);
  L.forEach(([a, c], i) => { const x = Gd.road(a), z = Gd.road(c);
    b.add(CYLG, mCurb, x, .1, z, 0, 4.2, .2, 4.2); b.add(CYLG, mGrass, x, .21, z, 0, 3.8, .04, 3.8); obCyl(x, z, 2, .25);
    const kind = i % 3; if (kind === 0) { b.add(CYLG, mStone, x, .9, z, 0, 1, 1.4, 1); b.add(new T.TorusKnotGeometry(.35, .12, 48, 8), mBronze, x, 2.2, z); }
    else if (kind === 1) { for (let q = 0; q < 6; q++) { const a2 = q * 1.047; b.add(new T.IcosahedronGeometry(.35, 0), M([0xff7eb3, 0xffd166, 0xff6b6b][q % 3], { flatShading: true }), x + Math.cos(a2) * 1.2, .5, z + Math.sin(a2) * 1.2); } b.add(CYLG, M(0x6d4c41), x, 1.2, z, 0, .25, 2, .25); b.add(new T.IcosahedronGeometry(1.2, 0), M(0x3f8f3a, { flatShading: true }), x, 2.8, z); }
    else { b.add(CYLG, mStone, x, .6, z, 0, 1.2, .8, 1.2); b.add(new T.ConeGeometry(.4, 3, 4), M(0xeceff1, { metalness: .3 }), x, 2.5, z, Math.PI / 4); } });
  b.flush(g);
}

/* =========================================================================================
   🌳 ÇEŞİTLİ AĞAÇLAR: kaldırım ağaçlarının rengi / boyu farklılaşır + yeni türler
   ========================================================================================= */
const LEAF = [0x4f8f3a, 0x3d7a2e, 0x6aa84f, 0x8bc34a, 0x2e6b30, 0xf4a259, 0xd9534f, 0xffb7c5, 0xe9c46a, 0x7cb342, 0x9ccc65, 0x558b2f];
function varyTrees() {
  const C = G.CITY; let lf = null, tk = null;
  for (const o of C.g.children) if (o.isInstancedMesh && o.geometry && o.geometry.type === 'IcosahedronGeometry' && Math.abs((o.geometry.parameters.radius || 0) - 1.8) < .01) { lf = o; break; }
  for (const o of C.g.children) if (o.isInstancedMesh && o.geometry && o.geometry.type === 'CylinderGeometry' && Math.abs(o.geometry.parameters.height - 3) < .01 && Math.abs(o.geometry.parameters.radiusTop - .18) < .01) { tk = o; break; }
  if (!lf) return; const col = new T.Color(), m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
  lf.material.color.setHex(0xffffff);
  for (let i = 0, N = G.icN ? G.icN(lf) : lf.count; i < N; i++) { lf.getMatrixAt(i, m4); m4.decompose(p, q, s); const street = Math.round(p.z / 35) * 7 + Math.round(p.x / 70); const kind = ((street % LEAF.length) + LEAF.length) % LEAF.length;
    const tall = (i * 7) % 5 === 0 ? 1.35 : 1, sc = s.x * (.8 + ((i * 13) % 7) * .07); q.setFromEuler(new T.Euler(0, i * 1.7, 0)); s.set(sc, sc * tall * (kind === 4 ? 1.6 : 1), sc); m4.compose(p, q, s); lf.setMatrixAt(i, m4);
    col.setHex(LEAF[kind]).offsetHSL(((i * 31) % 10 - 5) * .004, 0, ((i * 17) % 10 - 5) * .012); lf.setColorAt(i, col); }
  lf.instanceMatrix.needsUpdate = true; if (lf.instanceColor) lf.instanceColor.needsUpdate = true; lf.material.needsUpdate = true;
}
// yeni ağaç türleri (birleştirilmiş): selvi, palmiye, huş, meşe, çam, sakura, söğüt, akçaağaç, limon
function treeKinds() {
  const trunk = M(0x6d4c41, { roughness: 1 }), birch = M(0xf1efe9, { roughness: .8 }), palmT = M(0x9c7a4f, { roughness: 1 });
  const leaf = c => M(c, { roughness: .9, flatShading: true });
  return {
    cypress: (b, x, z, s) => { b.add(CYLG, trunk, x, .6 * s, z, 0, .25 * s, 1.2 * s, .25 * s); b.add(new T.ConeGeometry(.9, 6, 7), leaf(0x2e5d34), x, 4 * s, z, 0, s, s, s); },
    palm: (b, x, z, s) => { b.add(CYLG, palmT, x, 3 * s, z, 0, .3 * s, 6 * s, .3 * s, .08); for (let i = 0; i < 7; i++) { const a = i * .9; b.add(new T.ConeGeometry(.5, 3.2, 3), leaf(0x4caf50), x + Math.cos(a) * 1.3 * s, 6 * s, z + Math.sin(a) * 1.3 * s, -a, s, s, s, Math.PI / 2.4); } },
    birch: (b, x, z, s) => { b.add(CYLG, birch, x, 2.5 * s, z, 0, .22 * s, 5 * s, .22 * s); b.add(new T.IcosahedronGeometry(1.5, 0), leaf(0xa5d46a), x, 5.2 * s, z, 0, s * .9, s * 1.3, s * .9); },
    oak: (b, x, z, s) => { b.add(CYLG, trunk, x, 1.6 * s, z, 0, .45 * s, 3.2 * s, .45 * s); for (const [dx, dy, dz, r] of [[0, 4.4, 0, 2.2], [1.4, 3.8, .4, 1.5], [-1.3, 3.9, -.5, 1.6], [.2, 3.6, 1.4, 1.4]]) b.add(new T.IcosahedronGeometry(r, 0), leaf(0x3f7d34), x + dx * s, dy * s, z + dz * s, 0, s, s, s); },
    pine: (b, x, z, s) => { b.add(CYLG, trunk, x, 1 * s, z, 0, .3 * s, 2 * s, .3 * s); for (let i = 0; i < 3; i++) b.add(new T.ConeGeometry(1.8 - i * .45, 2.2, 8), leaf(0x1f5e3a), x, (2.2 + i * 1.3) * s, z, 0, s, s, s); },
    sakura: (b, x, z, s) => { b.add(CYLG, trunk, x, 1.4 * s, z, 0, .3 * s, 2.8 * s, .3 * s); for (const [dx, dz] of [[0, 0], [1, .5], [-.9, .6], [.3, -1]]) b.add(new T.IcosahedronGeometry(1.4, 0), leaf(0xffb7d0), x + dx * s, 3.6 * s, z + dz * s, 0, s, s * .8, s); },
    willow: (b, x, z, s) => { b.add(CYLG, trunk, x, 1.5 * s, z, 0, .4 * s, 3 * s, .4 * s); b.add(new T.CylinderGeometry(1.2, 2.6, 3.4, 9, 1, true), M(0x7fa650, { roughness: .9, side: T.DoubleSide, flatShading: true }), x, 3.2 * s, z, 0, s, s, s); b.add(new T.IcosahedronGeometry(1.4, 0), leaf(0x86b55a), x, 4.8 * s, z, 0, s, s * .6, s); },
    maple: (b, x, z, s) => { b.add(CYLG, trunk, x, 1.4 * s, z, 0, .32 * s, 2.8 * s, .32 * s); b.add(new T.DodecahedronGeometry(1.9, 0), leaf(0xd84315), x, 4 * s, z, 0, s, s, s); },
    lemon: (b, x, z, s) => { b.add(CYLG, trunk, x, .9 * s, z, 0, .2 * s, 1.8 * s, .2 * s); b.add(new T.IcosahedronGeometry(1.2, 1), leaf(0x4f9d3a), x, 2.6 * s, z, 0, s, s, s); for (let i = 0; i < 6; i++) b.add(new T.SphereGeometry(.13, 6, 4), M(0xffeb3b), x + Math.cos(i) * 1.05 * s, (2.4 + Math.sin(i * 2) * .4) * s, z + Math.sin(i) * 1.05 * s); },
  };
}

/* =========================================================================================
   🧩 BLOK DÖNÜŞÜMLERİ: inşaat alanları + yeni yerler
   ========================================================================================= */
function clearBlock(i, j, tag) {   // bloktaki binaları kaldır (kent.js clearBlocks ile aynı yol)
  const C = G.CITY, Gd = G.CYGRID, x0 = Gd.blk(i), z0 = Gd.blk(j), CB = Gd.CB, inB = (x, z, p = 0) => x > x0 - p && x < x0 + CB + p && z > z0 - p && z < z0 + CB + p;
  let m = null, PC = []; try { m = G.cyBldMesh(); PC = G.cyPropsCache(); } catch (e) {} const Z = new T.Matrix4();
  C.bld.forEach((b, k) => { if (!inB(b[0], b[1])) return; hideBld(k, m); });
  for (const P of PC) { let ch = false; for (const e of P.list) if (inB(e.x, e.z, -1)) { e.dead = true; e.x = e.z = 9e4; ch = true; Z.makeScale(0, 0, 0).setPosition(9e4, -300, 9e4); P.m.setMatrixAt(e.i, Z); } if (ch) P.m.instanceMatrix.needsUpdate = true; }
  for (const o of C.g.children) if (!o.isInstancedMesh && o.position.y > .4 && inB(o.position.x, o.position.z, -2)) o.position.y -= 600;
  C.lots[i + ',' + j] = tag; if (m) m.instanceMatrix.needsUpdate = true;
  return { x0, z0, cx: x0 + CB / 2, cz: z0 + CB / 2, CB };
}
function hideBld(k, m) { const C = G.CITY, b = C.bld[k]; if (!b || b.dead) return; b.dead = true; b[5] = 'kentek'; b[4] = 0; if (m) { m.setMatrixAt(k, new T.Matrix4().makeScale(0, 0, 0).setPosition(b[0], -300, b[1])); } try { G.cyHideOnRoof(k); } catch (e) {} const o = C.obs[k]; if (o) { o.pass = true; o.top = o.h = 0; } }
function freeBlocks() {   // kent.js'nin ve özel yerlerin kullanmadığı, metroya değmeyen bloklar
  const Gd = G.CYGRID, { CG } = Gd, L = []; for (let i = 0; i < CG; i++) for (let j = 0; j < CG; j++) { if (G.CITY.lots[i + ',' + j] !== 'bld') continue; const x0 = Gd.blk(i); if (E.line && x0 - 4 < E.line.x + MS.HW && x0 + Gd.CB + 4 > E.line.x - MS.HW) continue; L.push([i, j]); }
  return L;
}
function construction(list) {   // 🏗️ inşaat alanları (küçük binaların yerine)
  const C = G.CITY, g = new T.Group(); E.g.add(g); const b = batch(); let m = null; try { m = G.cyBldMesh(); } catch (e) {}
  const mCon = M(0xb9b4ab, { roughness: .95 }), mCol = M(0xa8a39a, { roughness: .95 }), mScaf = M(0xc0c6cc, { metalness: .6, roughness: .4 }), mPlank = M(0xc89b5c), mFence = M(0xe2e8f0, { roughness: .7 }), mRebar = M(0x8d4b2a, { metalness: .5 });
  const mSand = M(0xd8b56a, { roughness: 1, flatShading: true }), mYel = M(0xffc107, { roughness: .5 }), mRed = M(0xd32f2f), mWhite = M(0xf5f5f5);
  const sites = [];
  for (const [i, j] of list) { const Gd = G.CYGRID, x0 = Gd.blk(i), z0 = Gd.blk(j); const ks = []; C.bld.forEach((bb, k) => { if (!bb.dead && !bb[5] && bb[0] > x0 && bb[0] < x0 + Gd.CB && bb[1] > z0 && bb[1] < z0 + Gd.CB && bb[2] < 30) ks.push(k); }); if (ks.length) sites.push(ks[(i * 3 + j) % ks.length]); }
  const co = COMPANIES.find(c => c.nm === 'Çınar Yapı') || COMPANIES[0];
  const banner = new T.MeshStandardMaterial({ map: canvasTex(512, 128, (c, W, H) => { c.fillStyle = '#ffc107'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; for (let x = -40; x < W; x += 60) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + 30, H); c.lineTo(x + 60, 0); c.lineTo(x + 30, 0); c.fill(); } c.fillStyle = '#fff'; c.fillRect(60, 18, W - 120, H - 36); c.fillStyle = '#166534'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, '🏗️ ' + co.nm + ' · İNŞAAT ALANI · DİKKAT!', W - 140, 40, 900); c.fillText('🏗️ ' + co.nm + ' · İNŞAAT ALANI · DİKKAT!', W / 2, H / 2 + 2); }), roughness: .7, side: T.DoubleSide });
  for (const k of sites) { const bb = C.bld[k], [x, z, w, d, h0] = bb; hideBld(k, m);
    const floors = 2 + (k % 4), FH = 3.4, H = floors * FH, done = floors - 1;
    for (let f = 0; f <= floors; f++) { const y = f * FH; if (f > 0) { b.box(w, .3, d, mCon, x, y, z); obBox(x, z, w / 2, d / 2, y + .15, y - .2, true).slab = true; }
      if (f < floors) for (const cx of [-1, -.33, .33, 1]) for (const cz of [-1, -.33, .33, 1]) { if (Math.abs(cx) < 1 && Math.abs(cz) < 1) continue; const px = x + cx * (w / 2 - .3), pz = z + cz * (d / 2 - .3); if (f < done || (cx + cz) % 2 === 0) { b.box(.5, FH, .5, mCol, px, y + FH / 2, pz); obBox(px, pz, .3, .3, y + FH, y); } } }
    for (let q = 0; q < 6; q++) b.box(.05, 2.4, .05, mRebar, x + (q - 2.5) * w / 7, H + 1.2, z + d / 2 - .4);
    // iskele (ön yüz)
    const sx = x - w / 2 - 1.1; for (let f = 0; f <= floors; f++) { b.box(1, .08, d, mPlank, sx, f * FH + .04, z); b.box(.05, .05, d, mScaf, sx - .5, f * FH + 1.1, z); }
    for (let q = 0; q <= 6; q++) for (const dx of [-.5, .5]) b.box(.07, H + 1.2, .07, mScaf, sx + dx, (H + 1.2) / 2, z - d / 2 + q * d / 6);
    // çit + afiş
    const fw = w + 6, fd = d + 6; for (const [px, pz, lw, ry] of [[x, z - fd / 2, fw, 0], [x, z + fd / 2, fw, 0], [x - fw / 2, z, fd, Math.PI / 2], [x + fw / 2, z, fd, Math.PI / 2]]) { b.box(lw, 2, .08, mFence, px, 1, pz, ry); obBox(px, pz, ry ? .1 : lw / 2, ry ? lw / 2 : .1, 2); const bn = new T.Mesh(new T.PlaneGeometry(Math.min(lw * .7, 12), 1.5), banner); bn.position.set(px + (ry ? Math.sign(px - x) * .06 : 0), 1.1, pz + (ry ? 0 : Math.sign(pz - z) * .06)); bn.rotation.y = ry; g.add(bn); }
    // kule vinç
    const cx2 = x + w / 2 + 2, cz2 = z - d / 2 - 1.5, CH = H + 16; b.box(1, CH, 1, mYel, cx2, CH / 2, cz2); for (let y = 2; y < CH; y += 2) b.box(1.05, .06, 1.05, M(0x333333), cx2, y, cz2); obBox(cx2, cz2, .6, .6, CH);
    const jib = new T.Group(); jib.position.set(cx2, CH, cz2); g.add(jib); const jb = batch(); jb.box(22, .7, .7, mYel, 6, .5, 0); jb.box(6, 1.6, 1.4, M(0x444444), -6.5, -.1, 0); jb.box(1.6, 1.6, 1.6, mWhite, 0, 1.2, 0); jb.add(CYLG, M(0x222222), 12, -6, 0, 0, .04, 12, .04); jb.box(1, .6, 1, mRed, 12, -12.2, 0); jb.flush(jib);
    E.cranes.push({ g: jib, sp: .08 + (k % 3) * .04, ph: k });
    // mikser, kum, tuğla
    b.box(2.4, 1.6, 5.5, M(0x1565c0), x + w / 2 + 2.2, 1.2, z + d / 2 - 2); b.add(new T.CylinderGeometry(1.1, .8, 3, 10), M(0xff9800), x + w / 2 + 2.2, 2.6, z + d / 2 - 1.2, 0, 1, 1, 1, Math.PI / 2 - .25);
    b.add(new T.ConeGeometry(2.2, 1.6, 7), mSand, x - w / 2 - 3, .8, z + d / 2 + 1.2); for (let q = 0; q < 3; q++) b.box(1.2, .5, .8, M(0xb5532a), x + (q - 1) * 1.4, .25, z + d / 2 + 2);
    // işçiler (baretli)
    for (let q = 0; q < 2; q++) { try { const r = G.createStickman(0xff9800); r.stick.position.set(x + (q ? 2 : -2), q ? FH + .15 : 0, z + d / 2 + (q ? -1 : 1.5)); r.stick.rotation.y = q * 2; const hat = new T.Mesh(new T.SphereGeometry(.2, 10, 6, 0, 6.3, 0, 1.6), mYel); hat.position.y = .1; r.head.add(hat); g.add(r.stick); E.peds.push({ r, sit: false, S: { x, zc: z }, work: true }); } catch (e) {} }
  }
  b.flush(g); E.sites = sites.length;
}
function places(list) {
  const kinds = treeKinds(), out = [];
  const mk = [botanic, sportsPark, fuelFire, bazaar, towerMuseum];
  list.slice(0, mk.length).forEach(([i, j], n) => { try { const B = clearBlock(i, j, 'kentek'); mk[n](B, kinds); out.push(mk[n].label); } catch (e) { console.warn('kentek yer', e); } });
  E.places = out;
}
function slab(B, mat, g) { const s = new T.Mesh(new T.BoxGeometry(B.CB, .1, B.CB), mat); s.position.set(B.cx, .09, B.cz); s.receiveShadow = true; g.add(s); }
function placeLabel(text, x, y, z) { try { const s = G.qLabel(text, '#ffffff', 1.6); s.position.set(x, y, z); E.g.add(s); } catch (e) {} }
function botanic(B, kinds) {   // 🌿 botanik bahçesi: cam sera + her türden ağaç + tabelalar
  const g = new T.Group(); E.g.add(g); const b = batch(); slab(B, M(0x6aa84f, { roughness: 1 }), g);
  const path = M(0xd9c9a3); b.box(B.CB, .04, 3, path, B.cx, .16, B.cz); b.box(3, .04, B.CB, path, B.cx, .16, B.cz);
  const dome = new T.Mesh(new T.SphereGeometry(9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .32, roughness: .05, metalness: .3, depthWrite: false, side: T.DoubleSide })); dome.position.set(B.cx + 12, .1, B.cz - 12); g.add(dome);
  const ribs = new T.Mesh(new T.SphereGeometry(9.02, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .55 })); ribs.position.copy(dome.position); g.add(ribs);
  for (let q = 0; q < 10; q++) { const a = q * .63; kinds[pickR(['palm', 'lemon', 'sakura'])](b, B.cx + 12 + Math.cos(a) * 5, B.cz - 12 + Math.sin(a) * 5, .7); }
  obCyl(B.cx + 12, B.cz - 12, 9, 9);
  const names = Object.keys(kinds), spots = [[-18, -18], [-8, -20], [-20, -6], [-18, 8], [-6, 18], [8, 20], [20, 8], [18, 20], [-20, 20], [6, 8], [-8, 6], [-8, -8], [20, -2]];
  spots.forEach(([dx, dz], q) => { const kd = names[q % names.length]; kinds[kd](b, B.cx + dx, B.cz + dz, RR(.85, 1.2)); obCyl(B.cx + dx, B.cz + dz, .45, 4); });
  b.flush(g); placeLabel('🌿 ' + adT('Botanik Bahçesi'), B.cx, 8, B.cz + B.CB / 2 - 2);
}
botanic.label = '🌿 Botanik Bahçesi';
function sportsPark(B, kinds) {   // 🏀 basketbol sahası + 🛝 çocuk parkı
  const g = new T.Group(); E.g.add(g); const b = batch(); slab(B, M(0x7cb342, { roughness: 1 }), g);
  const court = canvasTex(512, 280, (c, W, H) => { c.fillStyle = '#c0632f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(W / 2, 10); c.lineTo(W / 2, H - 10); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 40, 0, 7); c.stroke(); for (const x of [10, W - 10]) { c.beginPath(); c.arc(x, H / 2, 110, -1.3, 1.3, x > W / 2); c.stroke(); c.strokeRect(x > W / 2 ? x - 90 : x, H / 2 - 40, 90, 80); } });
  const ct = new T.Mesh(new T.PlaneGeometry(28, 15).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: court, roughness: .8 })); ct.position.set(B.cx - 8, .16, B.cz - 10); g.add(ct);
  for (const s of [-1, 1]) { const x = B.cx - 8 + s * 14.6; b.box(.15, 3.4, .15, M(0x455a64), x, 1.7, B.cz - 10); b.box(.08, 1.1, 1.8, M(0xffffff), x - s * .3, 3.3, B.cz - 10); b.add(new T.TorusGeometry(.23, .025, 6, 16), M(0xff5722), x - s * .62, 3.05, B.cz - 10, 0, 1, 1, 1, Math.PI / 2); obCyl(x, B.cz - 10, .2, 3.4); }
  for (const [x, z] of [[B.cx - 23, B.cz - 2], [B.cx + 7, B.cz - 2]]) b.box(.08, 3, 18, M(0x90a4ae, { metalness: .5 }), x, 1.5, z - 8);
  // çocuk parkı
  const px = B.cx + 12, pz = B.cz + 12; b.box(16, .05, 16, M(0xf4c27a, { roughness: 1 }), px, .17, pz);
  b.box(2, 2.2, 2, M(0xff7043), px - 4, 1.1, pz - 4); b.add(new T.BoxGeometry(1, .1, 4), M(0x29b6f6), px - 4, 1.2, pz - 1.4, 0, 1, 1, 1, -.55); obBox(px - 4, pz - 4, 1, 1, 2.2, 0, true);
  for (const dx of [-1.5, 1.5]) { b.box(.1, 2.6, .1, M(0x8d6e63), px + 3 + dx, 1.3, pz - 5); b.box(.1, 2.6, .1, M(0x8d6e63), px + 3 + dx, 1.3, pz - 3); }
  b.box(3.4, .1, 2.2, M(0x8d6e63), px + 3, 2.6, pz - 4); for (const dx of [-.7, .7]) { b.box(.02, 1.6, .02, M(0x9e9e9e), px + 3 + dx, 1.8, pz - 4); b.box(.5, .06, .3, M(0xe53935), px + 3 + dx, 1, pz - 4); }
  b.add(CYLG, M(0xffca28), px + 4, .4, pz + 4, 0, 3, .15, 3); b.add(CYLG, M(0x8e24aa), px + 4, .8, pz + 4, 0, .15, .8, .15);
  kinds.oak(b, B.cx + 20, B.cz - 22, 1); kinds.maple(b, B.cx - 20, B.cz + 18, 1); kinds.birch(b, B.cx - 4, B.cz + 20, 1);
  b.flush(g); placeLabel('🏀 ' + adT('Spor ve Oyun Parkı'), B.cx, 6, B.cz + B.CB / 2 - 2);
}
sportsPark.label = '🏀 Spor ve Oyun Parkı';
function fuelFire(B, kinds) {   // ⛽ benzinlik + 🚒 itfaiye
  const g = new T.Group(); E.g.add(g); const b = batch(); slab(B, M(0x9e9e9e, { roughness: .9 }), g);
  const co = COMPANIES.find(c => c.nm === 'Dalga Petrol') || COMPANIES[0], fx = B.cx - 12, fz = B.cz;
  b.box(16, .6, 10, M(0xffffff), fx, 5.2, fz); b.box(16.1, .5, 10.1, M(0x0369a1), fx, 4.75, fz); for (const dx of [-6, 6]) for (const dz of [-3.5, 3.5]) { b.box(.4, 4.6, .4, M(0xe0e0e0), fx + dx, 2.3, fz + dz); obBox(fx + dx, fz + dz, .25, .25, 5.4); }
  for (const dx of [-3, 3]) { b.box(.9, 1.6, .6, M(0x0369a1), fx + dx, .8, fz); b.box(.95, .4, .65, M(0xfef08a), fx + dx, 1.5, fz); obBox(fx + dx, fz, .5, .35, 1.6); }
  const ltx = logoTex(co), lg = new T.Mesh(new T.PlaneGeometry(3, 1.5), new T.MeshStandardMaterial({ map: ltx, transparent: true, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: ltx, emissiveIntensity: .5 })); lg.position.set(fx - 9.5, 6.5, fz + 6); g.add(lg); b.box(.3, 6, .3, M(0x546e7a), fx - 9.5, 3, fz + 6);
  b.box(6, 3.2, 5, M(0xf5f5f5), fx + 2, 1.6, fz - 10); obBox(fx + 2, fz - 10, 3, 2.5, 3.2, 0, true);
  // itfaiye
  const ix = B.cx + 13, iz = B.cz; b.box(18, 8, 14, M(0xc62828, { roughness: .6 }), ix, 4, iz); obBox(ix, iz, 9, 7, 8, 0, true);
  for (let q = 0; q < 3; q++) b.box(4, 4.6, .1, M(0xeceff1), ix - 5.6 + q * 5.6, 2.4, iz - 7.02); b.box(18.1, .5, 14.1, M(0xffffff), ix, 8.2, iz); b.box(2.4, 6, 2.4, M(0xb71c1c), ix + 7, 11, iz + 5);
  const it = sign('🚒 ' + adT('İTFAİYE'), '#b71c1c', '#ffffff', 8, 1.3, { glow: true }); it.position.set(ix, 6.3, iz - 7.06); it.rotation.y = Math.PI; g.add(it);
  b.box(2.5, 2.2, 7, M(0xd32f2f), ix - 5.6, 1.4, iz - 11); b.box(2.3, .3, 6, M(0xbdbdbd), ix - 5.6, 2.7, iz - 11);
  kinds.cypress(b, B.cx - 24, B.cz + 22, 1); kinds.cypress(b, B.cx - 20, B.cz + 22, .9);
  b.flush(g); placeLabel('⛽ ' + co.nm, fx, 8, fz + 6);
}
fuelFire.label = '⛽ Benzinlik ve 🚒 İtfaiye';
function bazaar(B, kinds) {   // 🛒 pazar yeri + 🕰️ saat kulesi
  const g = new T.Group(); E.g.add(g); const b = batch(); slab(B, M(0xd7ccc8, { roughness: .9 }), g);
  const cols = [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00], goods = [0xff7043, 0x9ccc65, 0xffee58, 0xef5350, 0xab47bc, 0xffa726];
  for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const x = B.cx - 18 + q * 9, z = B.cz - 16 + r * 10; b.box(5, .9, 2, M(0x8d6e63), x, .45, z); obBox(x, z, 2.6, 1.1, .9, 0, true);
    for (let s = 0; s < 8; s++) b.add(new T.SphereGeometry(.18, 6, 4), M(goods[(s + q + r) % goods.length]), x - 2 + (s % 4) * 1.3, 1.02, z - .4 + Math.floor(s / 4) * .8);
    b.add(BOXG, M(cols[(q + r * 2) % cols.length]), x, 2.7, z + .2, 0, 5.8, .12, 3.2, .22); for (const dx of [-2.4, 2.4]) b.box(.08, 2.6, .08, M(0x6d4c41), x + dx, 1.3, z + 1.3); }
  // saat kulesi
  const tx = B.cx + 16, tz = B.cz + 14; b.box(4, 16, 4, M(0xd7b98e, { roughness: .8 }), tx, 8, tz); b.add(new T.ConeGeometry(3.2, 4, 4), M(0x6d4c41), tx, 18, tz, Math.PI / 4); obBox(tx, tz, 2.1, 2.1, 16);
  const clk = canvasTex(256, 256, (c, W) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#333'; c.font = '700 30px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; c.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } });
  const hands = []; for (const [rx, rz, ry] of [[0, 2.02, 0], [0, -2.02, Math.PI], [2.02, 0, Math.PI / 2], [-2.02, 0, -Math.PI / 2]]) { const f = new T.Mesh(new T.CircleGeometry(1.5, 24), new T.MeshStandardMaterial({ map: clk, roughness: .6, emissive: 0xfff3d0, emissiveIntensity: .25 })); f.position.set(tx + rx, 13, tz + rz); f.rotation.y = ry; g.add(f);
    for (const [len, w] of [[1, .12], [1.3, .07]]) { const h = new T.Mesh(new T.BoxGeometry(w, len, .04).translate(0, len / 2, 0), M(0x222222)); h.position.copy(f.position).addScaledVector(V1.set(Math.sin(ry), 0, Math.cos(ry)), .03); h.rotation.y = ry; g.add(h); hands.push({ h, min: len > 1.1, ry }); } }
  E.anim.push(() => { const d = G.DAY || {}, hr = typeof d.t === 'number' ? d.t : (Date.now() / 3.6e6) % 24; for (const o of hands) { o.h.rotation.set(0, o.ry, 0); o.h.rotateZ(-(o.min ? (hr % 1) * Math.PI * 2 : (hr % 12) / 12 * Math.PI * 2)); } });
  kinds.oak(b, B.cx - 22, B.cz + 20, .9); kinds.lemon(b, B.cx - 14, B.cz + 22, 1); kinds.lemon(b, B.cx - 6, B.cz + 22, 1);
  b.flush(g); placeLabel('🛒 ' + adT('Pazar Yeri'), B.cx - 4, 6, B.cz - 22);
}
bazaar.label = '🛒 Pazar Yeri ve 🕰️ Saat Kulesi';
function towerMuseum(B, kinds) {   // 🗼 TV kulesi + 🏛️ müze
  const g = new T.Group(); E.g.add(g); const b = batch(); slab(B, M(0xcfd8dc, { roughness: .8 }), g);
  const tx = B.cx + 12, tz = B.cz - 12, mT = M(0xeceff1, { roughness: .5 }), mR = M(0xe53935);
  b.add(new T.CylinderGeometry(1.2, 3, 70, 12), mT, tx, 35, tz); for (let y = 10; y < 70; y += 10) b.add(new T.CylinderGeometry(1.6, 1.6, .6, 12), mR, tx, y, tz, 0, 1 - y / 160, 1, 1 - y / 160);
  b.add(new T.SphereGeometry(5, 18, 12), M(0x90caf9, { metalness: .5, roughness: .2 }), tx, 72, tz, 0, 1, .55, 1); b.add(new T.CylinderGeometry(.2, .3, 22, 6), mT, tx, 86, tz); obCyl(tx, tz, 3.1, 70);
  const blink = new T.Mesh(new T.SphereGeometry(.5, 8, 6), GLOW(0xff1744)); blink.position.set(tx, 97.5, tz); g.add(blink); E.anim.push(t => { blink.visible = (t % 1.4) < .7; });
  const mx = B.cx - 10, mz = B.cz + 8; b.box(26, 1, 16, M(0xe8e1d4), mx, .5, mz); b.box(22, 9, 12, M(0xf3ede2), mx, 5.5, mz - 1); obBox(mx, mz - 1, 11, 6, 10, 0, true);
  for (let q = 0; q < 8; q++) b.add(CYLG, M(0xffffff, { roughness: .5 }), mx - 10.5 + q * 3, 5.5, mz + 6.2, 0, .9, 9, .9);
  b.add(new T.CylinderGeometry(0, 15, 3.5, 3), M(0xf3ede2), mx, 11.6, mz + 3, 0, 1, 1, .5, 0, 0);
  const ms = sign('🏛️ ' + adT('ŞEHİR MÜZESİ'), '#f3ede2', '#5d4037', 10, 1.2, { fs: 60 }); ms.position.set(mx, 10.4, mz + 7.1); g.add(ms);
  kinds.cypress(b, mx - 14, mz + 9, 1); kinds.cypress(b, mx + 14, mz + 9, 1); kinds.pine(b, B.cx + 22, B.cz + 22, 1); kinds.willow(b, B.cx - 22, B.cz - 20, 1.1);
  b.flush(g); placeLabel('🗼 ' + adT('TV Kulesi'), tx, 8, tz + 5);
}
towerMuseum.label = '🗼 TV Kulesi ve 🏛️ Şehir Müzesi';

/* =========================================================================================
   🔧 KURULUM ve DÖNGÜ
   ========================================================================================= */
function build() {
  if (E.built) return; E.built = true; const A = CA(); E.g.position.set(A.cx, 0, A.cz); G.scene.add(E.g);
  const steps = [['metro', metroBuild], ['şirketler', companies], ['tabelalar', trafficSigns], ['kavşaklar', roundabouts], ['ağaçlar', varyTrees]];
  for (const [n, f] of steps) try { f(); } catch (e) { console.warn('kentek ' + n, e); }
  try { const F = freeBlocks(); const P = [], S = []; F.forEach((q, i) => (i % 4 === 1 && P.length < 5 ? P : S).push(q)); const pick = S.filter((q, i) => i % 6 === 2).slice(0, 5); places(P); construction(pick); } catch (e) { console.warn('kentek bloklar', e); }
  for (const o of E.obs) { G.CITY.obs.push(o); if (G.CITY.obsIn) G.obstacles.push(o); }
  // zemin kancası: istasyon merdivenleri ve yer altı
  const K = window.__kent; if (K && !K.__metroWrap) { const og = K.ground; K.ground = (x, z, y, g) => { const r = og(x, z, y, g); if (!E.built) return r; const A2 = CA(); return metroGround(x - A2.cx, z - A2.cz, y, r); }; K.__metroWrap = true; }
}
function tick(dt, ic) {
  if (!ic) { E.g.visible = false; if (E.ride) E.ride = null; return; }
  if (!E.built) { if (!(window.__kent && window.__kent.K && window.__kent.K.built) || !G.CYGRID) return; try { build(); } catch (e) { console.warn('kentek build', e); } }
  E.g.visible = true; if (!dt) return; E.t += dt; const A = CA(), P = G.player.position, lx = P.x - A.cx, lz = P.z - A.cz;
  try { trainsTick(dt); } catch (e) { console.warn('kentek tren', e); }
  for (const c of E.cranes) c.g.rotation.y = Math.sin(E.t * c.sp + c.ph) * 1.4 + c.ph;
  for (const f of E.anim) try { f(E.t); } catch (e) {}
  if ((E.pf = (E.pf || 0) + 1) % 2 === 0) pedsTick(dt * 2, lx, lz);
  const S = P.y < -1 ? stationAt(lx, lz) : null; if (S && S !== E.lastSt) { E.lastSt = S; G.showMsg('🚉 ' + S.nm + ' ' + adT('istasyonu'), 1.8); } if (!S) E.lastSt = null;
}
(window.__sx = window.__sx || []).push({ tick, prompt: metroPrompt, cam: metroRideCam });
window.__metro = { E, MS, cam: metroCam, ground: metroGround, build, COMPANIES };
})(window.__sftG);

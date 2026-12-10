/* 📱 S.F.T · Telefon + SFTgram + Haberler + Mesajlar (sosyal.js) — index.html yükler, sehir.js'nin eklenti yoluna (window.__sx) bağlanır.
   📸 Şehirde doğaüstü bir şey yapınca (dev, uçmak, meka, kozmik küre, ağla sallanmak, SpiderBRK, ultra mod, çatı, polis kovalamacası, uzaylı savaşı…)
      yakındaki insanlar telefonlarını kaldırıp GERÇEKTEN fotoğrafını çeker (oyundan, onların gözünden) ve SFTgram'da seni etiketleyerek paylaşır.
      Ünlüysen sokakta seni tanıyıp foto çekerler. İnsanlar kendi şeylerini de paylaşır: yemek, kedi, gün batımı, caps, spor, sanat, şehir fotoğrafları…
   ❤️ Beğen (çift dokun da olur), 💬 yorum yaz, 📤 paylaş, 🔖 kaydet; profillere, etiketlere (#), keşfete ve hikâyelere gir — her yer gezilebilir.
   🌟 Ünlendikçe yorumlarına verilen tepki büyür: "AMAN TANRIM YORUM YAPTI 😭", imza isteyenler, beğeni yağmuru, haberlere çıkmak…
   📷 Kamera: gördüğünü ya da selfie çek, filtre seç, kendi gönderini paylaş; beğeniler zamanla gelir, takipçin artar.
   📰 Olaylar artık ekrana mesaj olarak düşmez: telefonda 📰 Haberler'e girince görünür (Ayarlar'dan eski haber şeridi geri açılabilir).
   💬 Mesajlar: hayranlar, reklam teklifleri (kabul edince 🪙), polisten nazik bir davet… Hepsi sessizce gelir; telefonda küçük bir rozet görünür. */
(function (G) {
'use strict';
if (!G || !G.THREE || window.__sosyal) return;
const T = G.THREE, $ = id => document.getElementById(id), tt = (tr, en) => G.LANG === 'en' ? en : tr;
const R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(a + Math.random() * (b - a + 1)), pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, now = () => Date.now();
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built;
const FAME = () => (window.__sehir && __sehir.FAME) || { v: 0 };
const fmt = v => { v = Math.max(0, Math.round(v)); return v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace('.0', '') + 'M' : v >= 1e3 ? (v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace('.0', '') + tt('B', 'K') : String(v); };
const ago = ts => { const s = (now() - ts) / 1000; if (s < 60) return tt('şimdi', 'now'); if (s < 3600) return Math.floor(s / 60) + tt(' dk', 'm'); if (s < 86400) return Math.floor(s / 3600) + tt(' sa', 'h'); return Math.floor(s / 86400) + tt(' g', 'd'); };
const tier = () => { const v = FAME().v; return v >= 1e7 ? 4 : v >= 1e6 ? 3 : v >= 1e5 ? 2 : v >= 1e4 ? 1 : v >= 1e3 ? 0 : -1; };
const TIER_N = [['🌟 Mahallenin ünlüsü', '🌟 Local celebrity'], ['⭐ Şehrin yıldızı', '⭐ City star'], ['💫 Ünlü', '💫 Famous'], ['🏆 Süperstar', '🏆 Superstar'], ['👑 Efsane', '👑 Legend']];
const tierName = k => k < 0 ? tt('🙂 Yeni hesap', '🙂 New account') : tt(...TIER_N[k]);
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rp = (r, a) => a[(r() * a.length) | 0];
const ascii = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]/g, '');

/* =========================================================================================
   👥 kullanıcılar
   ========================================================================================= */
const THEMES = {
  food: { ic: '🍕', k: ['pizza', 'burger', 'icecream', 'coffee', 'cake'], bio: ['Yemek her şeydir 🍝', 'Önce kamera yer 📸', 'Şehrin en iyi lezzetleri burada'] },
  cat: { ic: '🐱', k: ['cat', 'cat', 'cat', 'plant', 'coffee'], bio: ['Kedimin resmi hesabı 🐾', 'Miyav. (Kedim yazdı)'] },
  dog: { ic: '🐶', k: ['dog', 'dog', 'beach', 'selfie'], bio: ['Köpeğim benden ünlü 🐕', 'Her gün yürüyüş'] },
  gym: { ic: '💪', k: ['gym', 'gym', 'selfie', 'burger'], bio: ['Bacak günü asla atlanmaz', 'Kaldır, indir, tekrarla 🏋️'] },
  art: { ic: '🎨', k: ['art', 'art', 'plant', 'night'], bio: ['Resim Atölyesi öğrencisi 🎨', 'Renkler konuşur'] },
  travel: { ic: '✈️', k: ['beach', 'mountain', 'sunset', 'rainbow', 'aerial'], bio: ['Haritada boş yer bırakmayacağım 🗺️', 'Gün batımı koleksiyoncusu'] },
  music: { ic: '🎸', k: ['concert', 'concert', 'selfie', 'night'], bio: ['Sokak Sahnesi müdavimi 🎸', 'Hayat bir şarkı 🎶'] },
  meme: { ic: '😂', k: ['meme', 'meme', 'quote', 'cat'], bio: ['Sadece caps 😂', 'Pazartesileri sevmeyenler derneği'] },
  photo: { ic: '📷', k: ['sunset', 'night', 'rainbow', 'aerial', 'mountain'], bio: ['Şehri fotoğraflıyorum 📷', 'Işık avcısı'] },
  car: { ic: '🚗', k: ['car', 'car', 'night', 'sunset'], bio: ['Benzin kokusu = mutluluk', 'Garaj sakini 🔧'] },
};
const SPECIAL = {
  sft_haber: { n: 'SFT Haber', ic: '📰', col: '#d32f2f', v: true, fol: 2.4e6, theme: 'news', bio: 'Şehirden son dakika · 7/24' },
  dev_avcilari: { n: 'Dev Avcıları', ic: '🦖', col: '#2e7d32', v: false, fol: 184e3, theme: 'photo', bio: 'Şehirdeki doğaüstü her şeyi belgeliyoruz 👀' },
  polis_sft: { n: 'SFT Polisi', ic: '👮', col: '#1a237e', v: true, fol: 890e3, theme: 'police', bio: 'Resmi hesap · Güvenli bir şehir için' },
  metro_sft: { n: 'SFT Metro', ic: '🚇', col: '#00838f', v: true, fol: 320e3, theme: 'metro', bio: 'Yer altında hızlı ve güvenli' },
  pizza_sokak: { n: 'Pizza Sokak', ic: '🍕', col: '#e64a19', v: true, fol: 95e3, theme: 'food', bio: 'Şehrin en çıtır pizzası 🍕' },
  lezzet_duragi: { n: 'Lezzet Durağı', ic: '🍔', col: '#f9a825', v: true, fol: 71e3, theme: 'food', bio: 'Burger + patates = mutluluk' },
  sft_hava: { n: 'SFT Hava', ic: '🌦️', col: '#0277bd', v: true, fol: 150e3, theme: 'weather', bio: 'Yarın şemsiye lazım mı? Buradan bak.' },
  dans_kulubu: { n: 'Dans Kulübü', ic: '💃', col: '#ad1457', v: true, fol: 58e3, theme: 'music', bio: 'Her gece parti 🪩' },
  sft_belediye: { n: 'SFT Belediyesi', ic: '🏛️', col: '#455a64', v: true, fol: 410e3, theme: 'city', bio: 'Daha yeşil, daha güzel bir şehir 🌳' },
};
const FIRST = ['Ayşe', 'Mehmet', 'Zeynep', 'Can', 'Elif', 'Burak', 'Deniz', 'Ece', 'Mert', 'Selin', 'Emre', 'Defne', 'Kerem', 'İrem', 'Arda', 'Nehir', 'Barış', 'Ela', 'Onur', 'Melis', 'Kaan', 'Duru', 'Efe', 'Lara', 'Yusuf', 'Asya', 'Tuna', 'Beren', 'Ozan', 'Su', 'Cem', 'Naz', 'Alp', 'Ada'];
const LAST = ['yılmaz', 'kaya', 'demir', 'şahin', 'çelik', 'yıldız', 'aydın', 'öztürk', 'arslan', 'doğan', 'kılıç', 'aslan', 'çetin', 'koç', 'kurt', 'özdemir'];
const cap1 = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
function mkUsers() {
  const r = rng(20261210), U = {}, th = Object.keys(THEMES);
  for (let i = 0; i < FIRST.length; i++) {
    const f = FIRST[i], l = rp(r, LAST), theme = th[i % th.length], a = ascii(f), b = ascii(l);
    let h = [a + '_' + b, a + '.' + (10 + ((r() * 89) | 0)), a + '_' + theme, b + '.' + a, a + (r() < .5 ? '.official' : '_tr'), a + '.' + theme + 'tr'][(r() * 6) | 0];
    while (U[h]) h += (r() * 9) | 0;
    U[h] = { h, n: f + ' ' + cap1(l), ic: THEMES[theme].ic, col: `hsl(${(r() * 360) | 0} 62% 52%)`, theme, bio: rp(r, THEMES[theme].bio), fol: Math.round(60 * Math.pow(900, r())), v: false };
  }
  for (const [h, u] of Object.entries(SPECIAL)) U[h] = Object.assign({ h }, u);
  return U;
}
const USERS = mkUsers(), NPCH = Object.keys(USERS).filter(h => !SPECIAL[h]);
function user(h) {
  if (h === 'me' || h === S.me.h) return meUser();
  if (!USERS[h]) USERS[h] = { h, n: cap1(h.replace(/[._\d]+/g, ' ').trim() || h), ic: pick(['🙂', '😎', '🥰', '🤩', '😄', '🧢', '🎧']), col: `hsl(${RI(0, 359)} 60% 52%)`, theme: pick(Object.keys(THEMES)), bio: '', fol: RI(80, 4000), v: false };
  return USERS[h];
}
function meUser() { return { h: S.me.h, n: S.me.h, ic: '🕴️', col: S.me.col, v: tier() >= 2, me: true, bio: S.me.bio, fol: FAME().v }; }
const pedHandle = n => { const nm = (n && n.name) ? ascii(n.name.split(' ')[0]) : 'sehirli'; let h = nm + '.' + ((Math.abs(hashStr(n && n.name || 'x')) % 90) + 10); return h; };
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

/* =========================================================================================
   🎨 çizimler: kullanıcıların kendi paylaşımları (yemek, kedi, gün batımı, caps…)
   ========================================================================================= */
const W0 = 320, H0 = 400;
function cnv(w = W0, h = H0) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function lg(g, x0, y0, x1, y1, cols) { const q = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => q.addColorStop(i / Math.max(1, cols.length - 1), c)); return q; }
function fillBg(g, cols) { g.fillStyle = lg(g, 0, 0, 0, H0, cols); g.fillRect(0, 0, W0, H0); }
function circ(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, 6.2832); g.fill(); }
function ell(g, x, y, rx, ry, c, rot = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); g.fill(); }
function poly(g, pts, c) { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
function rr(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
function txt(g, s, x, y, size, col, align = 'center', weight = 900, stroke) { g.font = `${weight} ${size}px system-ui,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = size / 5; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function wrap(g, s, x, y, maxW, lh, size, col, weight = 800) {
  g.font = `${weight} ${size}px system-ui,sans-serif`; const lines = []; let L = '';
  for (const w of String(s).split(' ')) { const t2 = L ? L + ' ' + w : w; if (g.measureText(t2).width > maxW && L) { lines.push(L); L = w; } else L = t2; } if (L) lines.push(L);
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; const y0 = y - (lines.length - 1) * lh / 2; lines.forEach((l, i) => g.fillText(l, x, y0 + i * lh)); return lines.length;
}
function heart(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * .35); g.bezierCurveTo(x - s * 1.1, y - s * .35, x - s * .45, y - s * 1.05, x, y - s * .45); g.bezierCurveTo(x + s * .45, y - s * 1.05, x + s * 1.1, y - s * .35, x, y + s * .35); g.fill(); }
function skyline(g, r, y, col, win) { let x = -10; while (x < W0 + 10) { const w = 20 + r() * 40, h = 40 + r() * 140; g.fillStyle = col; g.fillRect(x, y - h, w, h); if (win) for (let yy = y - h + 8; yy < y - 6; yy += 12) for (let xx = x + 5; xx < x + w - 6; xx += 9) if (r() < .45) { g.fillStyle = win; g.fillRect(xx, yy, 4, 6); } x += w + 2; } }
function stick(g, x, y, s, o = {}) {
  const hy = y - 150 * s, sh = [x, hy + 36 * s], hip = [x, y - 62 * s]; g.strokeStyle = o.col || '#111'; g.lineWidth = 7 * s; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(hip[0], hip[1]); g.moveTo(hip[0], hip[1]); g.lineTo(x - 20 * s, y); g.moveTo(hip[0], hip[1]); g.lineTo(x + 20 * s, y);
  const A = o.arms || 'down', arm = (pts) => { g.moveTo(sh[0], sh[1]); for (const p of pts) g.lineTo(p[0], p[1]); };
  if (A === 'up') { arm([[x - 26 * s, hy - 12 * s]]); arm([[x + 26 * s, hy - 12 * s]]); }
  else if (A === 'flex') { arm([[x - 34 * s, sh[1] + 4 * s], [x - 36 * s, sh[1] - 30 * s]]); arm([[x + 34 * s, sh[1] + 4 * s], [x + 36 * s, sh[1] - 30 * s]]); }
  else if (A === 'wave') { arm([[x - 24 * s, sh[1] + 44 * s]]); arm([[x + 30 * s, sh[1] - 6 * s], [x + 36 * s, sh[1] - 40 * s]]); }
  else { arm([[x - 24 * s, sh[1] + 46 * s]]); arm([[x + 24 * s, sh[1] + 46 * s]]); }
  g.stroke(); circ(g, x, hy, 22 * s, o.head || '#fafafa'); g.lineWidth = 2 * s; g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x, hy, 22 * s, 0, 6.2832); g.stroke();
  if (o.shades) { rr(g, x - 17 * s, hy - 9 * s, 14 * s, 9 * s, 3 * s, '#111'); rr(g, x + 3 * s, hy - 9 * s, 14 * s, 9 * s, 3 * s, '#111'); g.fillStyle = '#111'; g.fillRect(x - 3 * s, hy - 7 * s, 6 * s, 2 * s); }
  else { circ(g, x - 7 * s, hy - 3 * s, 2.6 * s, '#222'); circ(g, x + 7 * s, hy - 3 * s, 2.6 * s, '#222'); }
  g.lineWidth = 2.4 * s; g.strokeStyle = '#222'; g.beginPath(); if (o.sad) g.arc(x, hy + 14 * s, 7 * s, Math.PI + .3, -.3); else g.arc(x, hy + 4 * s, 8 * s, .2, Math.PI - .2); g.stroke();
  return hy;
}
const MEMES = [['Pazartesi sabahı alarm çalınca ben:', '“5 dakika daha…”', 'down', false, true], ['Diyete başladım. Pizza Sokak önünden geçerken ben:', '', 'wave'], ['Metroda boş yer bulunca ben:', 'Kral benim 👑', 'flex', true],
  ['Annem: “Odanı topla.” Ben 3 saat sonra:', '“Topluyorum zaten!”', 'down'], ['Şehirde dev görünce herkes: 📱📱📱', 'Ben: şarjım %1', 'down', false, true], ['Wi-Fi koptuğunda ben:', '', 'up'],
  ['Hafta sonu planım:', 'Uyumak. Sonra yine uyumak.', 'down', true], ['Spor salonuna yazıldım (ilk ve son gün):', '', 'flex'], ['Öğretmen: “Sınav kolay olacak.” Sınav:', '', 'up', false, true]];
const QUOTES = ['Bugün yapabileceğin işi yarına bırak, belki yarın dev olursun.', 'Hayat kısa, pizzayı büyük boy al.', 'Kahve içmeden konuşma mesafesi: 3 metre.', 'Başarının sırrı erken kalkmak. Ya da kalkmamak, sen bilirsin.', 'Gülümse, belki birinin kamerasına çıkarsın 📸', 'Hayallerin peşinden koş. Polisin değil.', 'Her bulutun ardında bir gün batımı vardır 🌅'];
const DRAW = {
  sunset(g, r) { fillBg(g, ['#2b1055', '#c33c8f', '#ff8c42', '#ffd56b']); circ(g, 80 + r() * 160, 240, 46, '#fff1b8'); skyline(g, r, 320, '#1d1033', '#ffcf5c'); g.fillStyle = lg(g, 0, 320, 0, 400, ['#4a2366', '#160b29']); g.fillRect(0, 320, W0, 80); for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,210,120,${.55 - i * .05})`; g.fillRect(100 + r() * 60, 328 + i * 7, 80 + r() * 40, 2); } },
  night(g, r) { fillBg(g, ['#050b24', '#13235a', '#2a3f7a']); for (let i = 0; i < 90; i++) circ(g, r() * W0, r() * 250, r() * 1.6 + .3, `rgba(255,255,255,${.4 + r() * .6})`); const mx = 60 + r() * 200; circ(g, mx, 80, 30, '#fff6c8'); circ(g, mx + 13, 72, 27, '#0b1636'); skyline(g, r, 400, '#0a0f24', '#ffd76a'); },
  rainbow(g, r) { fillBg(g, ['#7ec8ff', '#bfe6ff']); const cols = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00a2ff', '#5856d6', '#af52de']; g.lineWidth = 12; g.globalAlpha = .85; cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(160, 330, 190 - i * 12, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; for (let k = 0; k < 3; k++) { const x = r() * W0, y = 60 + r() * 90; for (let j = 0; j < 5; j++) circ(g, x + j * 18 - 36, y + (j % 2) * 8, 22, '#ffffff'); } g.fillStyle = lg(g, 0, 330, 0, 400, ['#5cc85c', '#2e8b3e']); g.fillRect(0, 330, W0, 70); },
  mountain(g, r) { fillBg(g, ['#89c4ff', '#e3f2ff']); const M = (x, w, h, c) => { poly(g, [[x - w, 300], [x, 300 - h], [x + w, 300]], c); poly(g, [[x - w * .28, 300 - h * .72], [x, 300 - h], [x + w * .28, 300 - h * .72], [x + w * .1, 300 - h * .64], [x - w * .08, 300 - h * .7]], '#ffffff'); }; M(70 + r() * 30, 140, 190, '#6d7f99'); M(230 + r() * 40, 150, 230, '#56677f'); M(150, 120, 150, '#7f93ad'); g.fillStyle = lg(g, 0, 300, 0, 400, ['#4f86b8', '#1f4f7a']); g.fillRect(0, 300, W0, 100); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(r() * W0, 310 + r() * 80, 30 + r() * 50, 2); } },
  beach(g, r) { fillBg(g, ['#5ec8ff', '#c8f0ff']); circ(g, 250, 80, 34, '#fff59d'); g.fillStyle = lg(g, 0, 200, 0, 290, ['#1e88e5', '#4fc3f7']); g.fillRect(0, 200, W0, 90); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); const y = 220 + i * 12; for (let x = 0; x <= W0; x += 20) g.lineTo(x, y + Math.sin(x / 20 + i) * 3); g.stroke(); } g.fillStyle = '#f6d7a7'; g.fillRect(0, 285, W0, 115); const ux = 90 + r() * 140; g.strokeStyle = '#6d4c41'; g.lineWidth = 5; g.beginPath(); g.moveTo(ux, 250); g.lineTo(ux + 10, 360); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff5252'; g.beginPath(); g.moveTo(ux, 250); g.arc(ux, 250, 70, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.fill(); } circ(g, 60 + r() * 40, 350, 16, '#ffeb3b'); },
  aerial(g, r) { g.fillStyle = '#5f6368'; g.fillRect(0, 0, W0, H0); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = 8 + i * 80, y = 8 + j * 80, park = r() < .25; rr(g, x, y, 64, 64, 4, park ? '#43a047' : rp(r, ['#cfd8dc', '#b0bec5', '#d7ccc8', '#eceff1'])); for (let k = 0; k < (park ? 5 : 3); k++) park ? circ(g, x + 10 + r() * 44, y + 10 + r() * 44, 6, '#2e7d32') : rr(g, x + 6 + r() * 30, y + 6 + r() * 30, 18 + r() * 10, 18 + r() * 10, 2, 'rgba(0,0,0,.12)'); } for (let k = 0; k < 16; k++) { const v = r() < .5, L = 80 * (1 + ((r() * 3) | 0)) - 4, q = r() * (v ? H0 : W0); rr(g, v ? L : q, v ? q : L, v ? 7 : 11, v ? 11 : 7, 2, rp(r, ['#e53935', '#fdd835', '#1e88e5', '#fafafa'])); } },
  pizza(g, r) { g.fillStyle = '#8d5a3b'; g.fillRect(0, 0, W0, H0); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, i * 52, W0, 3); } circ(g, 160, 200, 130, '#e0a458'); circ(g, 160, 200, 112, '#d84315'); circ(g, 160, 200, 106, '#ffd54f'); for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = r() * 92; circ(g, 160 + Math.cos(a) * d, 200 + Math.sin(a) * d, 6 + r() * 6, 'rgba(255,241,180,.6)'); } for (let i = 0; i < 11; i++) { const a = r() * 6.28, d = r() * 88; circ(g, 160 + Math.cos(a) * d, 200 + Math.sin(a) * d, 13, '#c62828'); circ(g, 157 + Math.cos(a) * d, 197 + Math.sin(a) * d, 4, 'rgba(255,255,255,.25)'); } for (let i = 0; i < 5; i++) { const a = r() * 6.28, d = r() * 80; ell(g, 160 + Math.cos(a) * d, 200 + Math.sin(a) * d, 10, 5, '#2e7d32', a); } g.strokeStyle = 'rgba(120,60,20,.5)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(160 - Math.cos(a) * 112, 200 - Math.sin(a) * 112); g.lineTo(160 + Math.cos(a) * 112, 200 + Math.sin(a) * 112); g.stroke(); } },
  burger(g, r) { fillBg(g, [rp(r, ['#ffe0b2', '#ffccbc', '#fff9c4']), '#ffab91']); ell(g, 160, 330, 140, 22, 'rgba(0,0,0,.15)'); ell(g, 160, 300, 120, 26, '#e0a050'); rr(g, 44, 262, 232, 26, 12, '#5d4037'); poly(g, [[40, 262], [70, 246], [100, 264], [130, 246], [160, 264], [190, 246], [220, 264], [250, 246], [280, 262]], '#fbc02d'); for (let i = 0; i < 9; i++) ell(g, 50 + i * 27, 242, 16, 9, '#66bb6a'); rr(g, 50, 222, 220, 16, 7, '#e53935'); g.fillStyle = '#e0a050'; g.beginPath(); g.ellipse(160, 220, 125, 95, 0, Math.PI, 0); g.fill(); for (let i = 0; i < 14; i++) ell(g, 90 + r() * 140, 160 + r() * 45, 4, 2, '#fff8e1', r() * 3); rr(g, 250, 290, 50, 90, 6, '#d32f2f'); for (let i = 0; i < 7; i++) rr(g, 254 + i * 6, 250 + r() * 20, 6, 60, 2, '#ffca28'); },
  icecream(g, r) { fillBg(g, ['#fce4ec', '#e1f5fe']); poly(g, [[110, 210], [210, 210], [160, 380]], '#d7a15a'); g.strokeStyle = 'rgba(120,70,20,.5)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(110 + i * 17, 210); g.lineTo(160 + i * 4, 380); g.stroke(); } const n = 2 + ((r() * 2) | 0); for (let i = 0; i < n; i++) { const c = rp(r, ['#f48fb1', '#fff59d', '#a5d6a7', '#ce93d8', '#8d6e63', '#ffffff']), y = 200 - i * 58; circ(g, 160, y, 58, c); for (let k = 0; k < 4; k++) ell(g, 120 + k * 26, y + 48, 9, 16, c); } const top = 200 - (n - 1) * 58 - 58; circ(g, 160, top + 4, 14, '#d50000'); for (let i = 0; i < 20; i++) rr(g, 115 + r() * 90, top + 20 + r() * 100, 7, 3, 1, rp(r, ['#e91e63', '#2196f3', '#ffeb3b', '#4caf50'])); },
  coffee(g, r) { g.fillStyle = '#6d4c41'; g.fillRect(0, 0, W0, H0); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, i * 34, W0, 16); } circ(g, 160, 200, 140, '#eeeeee'); circ(g, 160, 200, 125, '#d7d7d7'); rr(g, 250, 182, 66, 30, 14, '#ffffff'); circ(g, 160, 200, 104, '#ffffff'); circ(g, 160, 200, 90, '#8d5524'); circ(g, 160, 200, 80, '#c68642'); g.fillStyle = '#fff3e0'; g.beginPath(); g.moveTo(160, 235); g.bezierCurveTo(100, 195, 120, 150, 160, 175); g.bezierCurveTo(200, 150, 220, 195, 160, 235); g.fill(); ell(g, 60, 350, 26, 10, '#a1887f', .4); },
  cake(g, r) { fillBg(g, ['#fff3e0', '#ffe0b2']); ell(g, 160, 330, 130, 24, '#eceff1'); rr(g, 60, 200, 200, 120, 14, rp(r, ['#f8bbd0', '#d1c4e9', '#ffe082'])); rr(g, 60, 250, 200, 16, 6, '#fff'); for (let i = 0; i < 8; i++) ell(g, 72 + i * 25, 204, 14, 18, '#ffffff'); for (let i = 0; i < 5; i++) { const x = 90 + i * 35; rr(g, x - 4, 150, 8, 50, 3, rp(r, ['#42a5f5', '#ffca28', '#66bb6a', '#ef5350'])); ell(g, x, 140, 6, 11, '#ffb300'); ell(g, x, 143, 3, 6, '#fff59d'); } for (let i = 0; i < 6; i++) circ(g, 80 + r() * 160, 280 + r() * 30, 5, '#e53935'); },
  cat(g, r) { const fur = rp(r, ['#ff9800', '#9e9e9e', '#212121', '#fafafa', '#8d6e63']); fillBg(g, rp(r, [['#ffe0b2', '#ffccbc'], ['#e1f5fe', '#b3e5fc'], ['#f3e5f5', '#e1bee7']])); ell(g, 160, 340, 100, 70, fur); poly(g, [[90, 140], [110, 60], [150, 120]], fur); poly(g, [[230, 140], [210, 60], [170, 120]], fur); poly(g, [[102, 128], [112, 80], [138, 118]], '#f8bbd0'); poly(g, [[218, 128], [208, 80], [182, 118]], '#f8bbd0'); ell(g, 160, 175, 90, 80, fur); const eye = rp(r, ['#7cb342', '#ffb300', '#29b6f6']); ell(g, 125, 165, 16, 20, eye); ell(g, 195, 165, 16, 20, eye); ell(g, 125, 165, 5, 16, '#111'); ell(g, 195, 165, 5, 16, '#111'); circ(g, 120, 158, 4, '#fff'); circ(g, 190, 158, 4, '#fff'); poly(g, [[150, 195], [170, 195], [160, 207]], '#f06292'); g.strokeStyle = fur === '#212121' ? '#bbb' : '#444'; g.lineWidth = 2; for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(160 + s * 18, 205 + i * 5); g.lineTo(160 + s * 80, 198 + i * 12); g.stroke(); } g.beginPath(); g.moveTo(160, 207); g.quadraticCurveTo(150, 220, 140, 214); g.moveTo(160, 207); g.quadraticCurveTo(170, 220, 180, 214); g.stroke(); },
  dog(g, r) { fillBg(g, ['#c8e6c9', '#a5d6a7']); const fur = rp(r, ['#d7a86e', '#8d6e63', '#fafafa', '#3e2723']), ear = fur === '#fafafa' ? '#8d6e63' : '#5d4037'; ell(g, 160, 340, 110, 70, fur); ell(g, 160, 180, 92, 88, fur); ell(g, 78, 190, 28, 62, ear, .25); ell(g, 242, 190, 28, 62, ear, -.25); ell(g, 160, 225, 48, 36, '#f5f5f5'); circ(g, 125, 160, 11, '#111'); circ(g, 195, 160, 11, '#111'); circ(g, 122, 156, 3, '#fff'); circ(g, 192, 156, 3, '#fff'); ell(g, 160, 205, 18, 12, '#111'); ell(g, 160, 252, 13, 20, '#ef5350'); },
  gym(g, r) { fillBg(g, ['#263238', '#37474f']); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 6; i++) g.fillRect(i * 60, 0, 30, H0); g.fillStyle = '#455a64'; g.fillRect(0, 330, W0, 70); const hy = stick(g, 160, 330, 1.1, { arms: 'up' }); g.strokeStyle = '#bdbdbd'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, hy - 26); g.lineTo(280, hy - 26); g.stroke(); for (const x of [52, 268]) rr(g, x - 12, hy - 66, 24, 80, 4, '#212121'); txt(g, rp(r, ['YENİ REKOR! 💪', 'BACAK GÜNÜ', '100 KG!', 'PES ETMEK YOK']), 160, 370, 28, '#ffeb3b'); },
  art(g, r) { g.fillStyle = '#f5f0e6'; g.fillRect(0, 0, W0, H0); if (r() < .5) { const xs = [0, 60 + r() * 80, 180 + r() * 60, W0], ys = [0, 90 + r() * 80, 230 + r() * 80, H0]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = r() < .55 ? '#f5f0e6' : rp(r, ['#d32f2f', '#1565c0', '#fbc02d', '#111']); g.fillRect(xs[i] + 4, ys[j] + 4, xs[i + 1] - xs[i] - 8, ys[j + 1] - ys[j] - 8); } } else for (let i = 0; i < 26; i++) { g.strokeStyle = `hsla(${r() * 360},75%,55%,.75)`; g.lineWidth = 6 + r() * 26; g.lineCap = 'round'; g.beginPath(); const x = r() * W0, y = r() * H0; g.moveTo(x, y); g.bezierCurveTo(x + (r() - .5) * 200, y + (r() - .5) * 200, x + (r() - .5) * 200, y + (r() - .5) * 200, x + (r() - .5) * 160, y + (r() - .5) * 160); g.stroke(); } g.strokeStyle = '#6d4c41'; g.lineWidth = 12; g.strokeRect(6, 6, W0 - 12, H0 - 12); },
  meme(g, r) { const m = rp(r, MEMES); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W0, H0); g.fillStyle = '#eceff1'; g.fillRect(10, 110, 300, 280); wrap(g, m[0], 160, 55, 290, 26, 21, '#111'); stick(g, 160, 370, 1.1, { arms: m[2], shades: m[3], sad: m[4] }); if (m[1]) { rr(g, 20, 120, 280, 54, 10, 'rgba(255,255,255,.92)'); wrap(g, m[1], 160, 147, 270, 22, 18, '#333', 700); } },
  quote(g, r) { fillBg(g, rp(r, [['#ff9a9e', '#fad0c4'], ['#a18cd1', '#fbc2eb'], ['#84fab0', '#8fd3f4'], ['#f6d365', '#fda085'], ['#30cfd0', '#330867']])); txt(g, '“', 50, 80, 110, 'rgba(255,255,255,.6)'); wrap(g, rp(r, QUOTES), 160, 200, 260, 34, 25, '#ffffff', 900); txt(g, '— SFT', 160, 340, 16, 'rgba(255,255,255,.85)', 'center', 700); },
  selfie(g, r) { fillBg(g, ['#90caf9', '#e3f2fd']); skyline(g, r, 300, '#78909c', '#fffde7'); g.fillStyle = '#8bc34a'; g.fillRect(0, 300, W0, 100); g.strokeStyle = '#111'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(160, 255); g.lineTo(160, 420); g.moveTo(160, 290); g.lineTo(255, 245); g.lineTo(268, 175); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(268, 175); g.lineTo(258, 140); g.moveTo(268, 175); g.lineTo(286, 142); g.stroke(); circ(g, 160, 210, 56, '#fafafa'); if (r() < .6) { rr(g, 118, 190, 36, 22, 6, '#111'); rr(g, 166, 190, 36, 22, 6, '#111'); g.fillStyle = '#111'; g.fillRect(150, 196, 20, 5); } else { circ(g, 140, 200, 6, '#222'); circ(g, 180, 200, 6, '#222'); } g.strokeStyle = '#222'; g.lineWidth = 5; g.beginPath(); g.arc(160, 222, 20, .25, Math.PI - .25); g.stroke(); },
  concert(g, r) { fillBg(g, ['#0d0221', '#2a0845']); for (let i = 0; i < 5; i++) { const x = 30 + i * 65; poly(g, [[x, 0], [x - 60 + r() * 30, 300], [x + 60 + r() * 30, 300]], rp(r, ['rgba(255,64,129,.35)', 'rgba(0,229,255,.35)', 'rgba(255,235,59,.35)', 'rgba(124,77,255,.35)'])); } rr(g, 20, 200, 280, 22, 4, '#212121'); stick(g, 160, 200, .7, { arms: 'up' }); for (let i = 0; i < 26; i++) { const x = r() * W0, y = 300 + r() * 100; circ(g, x, y, 14, '#000'); if (r() < .4) { g.strokeStyle = '#000'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 20, y - 45); g.stroke(); } } },
  car(g, r) { fillBg(g, ['#ffb74d', '#ffe0b2']); g.fillStyle = '#424242'; g.fillRect(0, 290, W0, 110); g.fillStyle = '#fff'; for (let x = 0; x < W0; x += 60) g.fillRect(x, 340, 34, 6); const c = rp(r, ['#d32f2f', '#1565c0', '#2e7d32', '#212121', '#ffb300', '#7b1fa2']); rr(g, 40, 210, 240, 70, 18, c); g.fillStyle = c; g.beginPath(); g.moveTo(90, 212); g.lineTo(125, 160); g.lineTo(215, 160); g.lineTo(250, 212); g.fill(); poly(g, [[100, 208], [130, 170], [165, 170], [165, 208]], '#b3e5fc'); poly(g, [[175, 208], [175, 170], [210, 170], [240, 208]], '#b3e5fc'); for (const x of [95, 230]) { circ(g, x, 282, 30, '#111'); circ(g, x, 282, 13, '#bdbdbd'); } rr(g, 262, 226, 18, 12, 4, '#fff59d'); },
  plant(g, r) { fillBg(g, ['#fafafa', '#eeeeee']); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 300, W0, 100); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .38, L = 110 + r() * 60, x2 = 160 + Math.cos(a) * L, y2 = 265 + Math.sin(a) * L; g.strokeStyle = '#2e7d32'; g.lineWidth = 4; g.beginPath(); g.moveTo(160, 265); g.lineTo(x2, y2); g.stroke(); ell(g, x2, y2, 30, 18, rp(r, ['#43a047', '#2e7d32', '#66bb6a']), a); } poly(g, [[110, 270], [210, 270], [195, 370], [125, 370]], rp(r, ['#d84315', '#455a64', '#f5f5f5', '#8d6e63'])); rr(g, 104, 260, 112, 20, 6, '#5d4037'); },
  love(g, r, o) { fillBg(g, ['#ff9a9e', '#fecfef']); for (let i = 0; i < 22; i++) heart(g, r() * W0, r() * H0, 8 + r() * 22, `rgba(255,255,255,${.2 + r() * .4})`); heart(g, 160, 170, 70, '#e91e63'); wrap(g, (o && o.s) || '💕', 160, 310, 270, 28, 22, '#ffffff', 900); },
  card(g, r, o = {}) { fillBg(g, o.cols || ['#37474f', '#263238']); if (o.band) { rr(g, 0, 26, W0, 46, 0, o.band); txt(g, o.bandT || '', 160, 49, 22, '#fff'); } txt(g, o.ic || '📢', 160, 165, 96, '#fff', 'center', 400); wrap(g, o.s || '', 160, 300, 280, 30, 24, '#ffffff', 900); },
};
function art(kind, seed, o) { const [c, g] = cnv(), r = rng(seed || RI(1, 1e9)); try { (DRAW[kind] || DRAW.card)(g, r, o); } catch (e) { g.fillStyle = '#90a4ae'; g.fillRect(0, 0, W0, H0); } return c.toDataURL('image/jpeg', .8); }
const CAP = {
  sunset: [['Bu akşamın gökyüzü 🌅', 'GünBatımı'], ['Şehir bu saatte bambaşka', 'SFTKent'], ['Filtre yok, yemin ederim', 'FiltreYok']],
  night: [['Gece şehri 🌙', 'GeceHayatı'], ['Uyuyamayanlar burada mı?', 'Gece'], ['Yıldızlar bu gece çok parlak ✨', 'Yıldızlar']],
  rainbow: [['Yağmurdan sonra 🌈', 'Gökkuşağı'], ['Dilek tuttum!', 'Gökkuşağı']], mountain: [['Şehirden kaçış ⛰️', 'Doğa'], ['Zirve yakın', 'Dağ']],
  beach: [['Plaj günü 🏖️', 'Plaj'], ['Deniz, kum, güneş', 'Yaz']], aerial: [['Dronla şehir 🚁', 'Dron'], ['Yukarıdan her şey minicik', 'SFTKent']],
  city: [['Şehirde bir gün 📍', 'SFTKent'], ['Bu sokağı çok seviyorum', 'Sokak'], ['Bugünkü yürüyüşümden 🚶', 'Yürüyüş'], ['Şu an buradayım', 'SFTKent']],
  pizza: [['Bugün diyet yok 🍕', 'PizzaGünü'], ['Pizza Sokak yine yaptı yapacağını', 'PizzaSokak'], ['Peynir çekme testi: geçti ✅', 'Pizza']],
  burger: [['Bu burger hayatımı değiştirdi 🍔', 'Burger'], ['Lezzet Durağı ❤️', 'LezzetDurağı']], icecream: [['Dondurmanın mevsimi olmaz 🍦', 'Dondurma'], ['Üç top az mı?', 'Tatlı']],
  coffee: [['Kahvesiz konuşmam ☕', 'KahveSaati'], ['Latte sanatına bakın', 'Kahve']], cake: [['Doğum günüm! 🎂', 'DoğumGünü'], ['Bugün kutlama var 🎉', 'Pasta']],
  cat: [['Kedim yine poz verdi 🐱', 'KediSevenler'], ['Bu bakış ne demek sizce?', 'Kedi'], ['Evin patronu', 'Miyav']], dog: [['En iyi arkadaşım 🐶', 'KöpekSevenler'], ['Yürüyüşe çıktık', 'Hav']],
  gym: [['Bugün de antrenman tamam 💪', 'SporMotivasyonu'], ['Spor Salonu\'nda yeni rekor', 'Spor']], art: [['Yeni tablom 🎨 ne dersiniz?', 'Sanat'], ['Resim Atölyesi\'nde bugün', 'ResimAtölyesi']],
  meme: [['Bu ben 😂', 'Mizah'], ['Etiketle o arkadaşını', 'Caps'], ['Çok gerçek', 'Mizah']], quote: [['Günün sözü ✨', 'Motivasyon'], ['Kaydet, lazım olur', 'Söz']],
  selfie: [['Bugün saçım güzel 🤳', 'Selfie'], ['Selfie zamanı', 'Selfie']], concert: [['Sokak Sahnesi yıktı geçti 🎸', 'Konser'], ['Sesim gitti ama değdi', 'Müzik']],
  car: [['Yeni arabam! 🚗', 'Araba'], ['Garajdan çıktı, parlıyor', 'Garaj']], plant: [['Yeni yaprak açtı 🌱', 'Bitki'], ['Bitkilerimle konuşuyorum, büyüyorlar', 'BitkiAnnesi']],
};
const CARDS = {
  news: [['Belediye Şehir Meydanı\'na yeni banklar koydu', '🪑'], ['Metro hattında yolcu rekoru kırıldı', '🚇'], ['Balık Gölü\'nde rekor balık tutuldu', '🎣'], ['Basket Sahası\'nda gece turnuvası başlıyor', '🏀'], ['Pizza Sokak "dev boy" pizzasını tanıttı', '🍕']],
  police: [['Kayıp kedi sahibine teslim edildi. Mutlu son 🐱', '🐱'], ['Hız sınırına uyalım, şehir hepimizin 🚗', '🚦'], ['Metroda güvenlik tatbikatı yapıldı', '🚇'], ['Bisiklet kaskı hayat kurtarır 🚲', '⛑️'], ['Komşunu tanı: güvenli mahalle', '🏘️']],
  metro: [['Tüm seferler normal işliyor ✅', '🚇'], ['Hafta sonu ek seferler var', '🕒'], ['Lütfen kapılardan uzak durun 🙏', '🚪']],
  weather: [['Yarın güneşli, 26°C ☀️', '☀️'], ['Akşama doğru hafif yağmur ☔', '🌧️'], ['Rüzgâr hızlanıyor, şemsiyene dikkat', '🌬️'], ['Gökkuşağı alarmı! Pencereden bak 🌈', '🌈']],
  city: [['Meydana 500 yeni çiçek dikildi 🌷', '🌷'], ['Şehrini temiz tut kampanyası başladı', '♻️'], ['Yeni bisiklet yolları yolda 🚲', '🚲'], ['Parkta ücretsiz konser bu akşam 🎶', '🎶']],
};
const CARD_COL = { news: [['#d32f2f', '#7f0000'], '#000000aa', 'SON DAKİKA'], police: [['#1a237e', '#0d1340'], '#1565c0', 'SFT POLİSİ'], metro: [['#00838f', '#004d55'], '#26c6da', 'SFT METRO'], weather: [['#4fc3f7', '#0277bd'], '#01579b', 'HAVA DURUMU'], city: [['#66bb6a', '#2e7d32'], '#1b5e20', 'BELEDİYE'] };
const CM_GEN = ['Çok güzel 😍', 'Bayıldım!', 'Harika olmuş', '😂😂', '🔥🔥🔥', 'Kaydettim 🔖', 'Efsane', 'Nerede bu?', 'Ben de istiyorum!', 'Sabah sabah iyi geldi ☀️', 'Muhteşem', '👏👏', 'Paylaşım çok tatlı', 'Ben de oradaydım!', 'Vay be', '💯'];
const CM_K = { pizza: ['Tarif lütfen 🙏', 'Acıktım şimdi 😭', 'Pizza Sokak mı bu?'], burger: ['Patatesler de mükemmel görünüyor', 'Ağzım sulandı'], icecream: ['Hangi aroma?', 'Ben üç top alırdım'], coffee: ['Latte sanatı 10/10', 'Kahvesiz sabah olmaz'],
  cake: ['İyi ki doğdun!! 🎉', 'Bana da bir dilim 🍰'], cat: ['Kediye selam 🐱', 'Bu bakış 😂', 'Pati pati 🐾'], dog: ['Çok tatlı!!', 'Kuyruğunu sallıyor mu? 🐶'], gym: ['Helal olsun 💪', 'Ben de başlıyorum yarın (yine)'],
  art: ['Satılık mı?', 'Renkler harika', 'Sergini bekliyoruz'], meme: ['Etiketledim herkesi 😂', 'Bu tam ben', 'HAHAHA'], quote: ['Çok doğru', 'Duvar kâğıdı yaptım'], sunset: ['Hangi filtre?', 'Renkler inanılmaz'],
  night: ['Uykusuzlar kulübü 🌙'], car: ['Bir tur atalım mı?', 'Çok havalı'], concert: ['Ben de oradaydım!!', 'Sesim hâlâ yok 😂'], plant: ['Yaprağa bak!', 'Benimki hep kuruyor 😩'], beach: ['Kıskandım', 'Yaz bitmesin'],
  real: ['BU NASIL GERÇEK OLABİLİR 😱', 'Photoshop mu bu?', 'Gözlerimle gördüm, gerçek!!', 'Şehrin kahramanı 🙌', 'Beni de uçur 😂', 'Yine mi o?!', 'Haberlere çıktı bile', 'Ben oradaydım!!', 'Bu kişi kim??', 'Telefonum titredi heyecandan', 'Sigortam bunu kapsıyor mu 😅', 'Sonunda biri net çekebildi!', 'Yavaş çekimi var mı?', 'Efsanevi 🔥'],
  me: ['Çok iyi çıkmışsın! 😍', 'Bu ne güzel fotoğraf', 'Takipteyim ✨', 'Bir dahakine beni de çağır', 'Profesyonel fotoğrafçı mısın?', '❤️❤️', 'Hangi filtre?'] };

/* =========================================================================================
   💾 durum
   ========================================================================================= */
const S = { open: false, stack: [], posts: [], byId: new Map(), news: [], notif: [], dms: [], fol: new Set(), me: { h: 'sft_oyuncu', bio: '', col: '#7c4dff' }, set: { photo: true, ticker: false, badge: true },
  seenN: 0, seenNews: 0, id: 1, lastGen: 0, gen0: false, tierSeen: -2, cap: null, capReq: null, tags: {}, stories: null, toastT: 0, saveT: 0, wx: null, dmT: R(40, 80), wantedDm: false, lastWowNews: 0, nextGenOld: 0 };
try { const n = localStorage.getItem('sftMpAd'); if (n && /\S/.test(n)) S.me.h = ascii(n).slice(0, 18) || S.me.h; } catch (e) {}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem('sftSosyal') || 'null'); if (!d) return;
    Object.assign(S.me, d.me || {}); Object.assign(S.set, d.set || {}); S.fol = new Set(d.fol || []); S.notif = d.notif || []; S.news = d.news || []; S.dms = d.dms || []; S.seenN = d.seenN || 0; S.seenNews = d.seenNews || 0; S.tierSeen = d.tierSeen ?? -2; S.tags = d.tags || {};
    for (const p of d.posts || []) { p.id = S.id++; p.gr = null; S.posts.push(p); S.byId.set(p.id, p); }
  } catch (e) { console.warn('sosyal yükle', e); }
}
function save() { clearTimeout(S.saveT); S.saveT = setTimeout(save0, 1500); }
function save0() {
  const keep = S.posts.filter(p => p.me || p.tag).sort((a, b) => b.ts - a.ts).slice(0, 40); let imgs = 0;
  const posts = keep.map(p => { const q = Object.assign({}, p); delete q.gr; delete q.id; q.cm = (q.cm || []).slice(-25); if (q.img && q.img.startsWith('data:') && ++imgs > 22) q.img = null; return q; });
  const d = { me: S.me, set: S.set, fol: [...S.fol], notif: S.notif.slice(0, 60), news: S.news.slice(0, 40).map(n => Object.assign({}, n, { img: null })), dms: S.dms.slice(0, 14), seenN: S.seenN, seenNews: S.seenNews, tierSeen: S.tierSeen, tags: S.tags, posts };
  for (let k = 0; k < 4; k++) { try { localStorage.setItem('sftSosyal', JSON.stringify(d)); return; } catch (e) { d.posts = d.posts.slice(0, Math.max(4, d.posts.length >> 1)); } }
}
load();

/* =========================================================================================
   📝 gönderiler, yorumlar, bildirimler, haberler, mesajlar
   ========================================================================================= */
function addPost(p) { p.id = S.id++; p.cm = p.cm || []; p.likes = p.likes || 0; p.ts = p.ts || now(); S.posts.push(p); S.byId.set(p.id, p); S.posts.sort((a, b) => b.ts - a.ts); for (const t of p.tags || []) bumpTag(t, 1); if (S.posts.length > 220) { const old = S.posts.filter(q => !q.me && !q.tag).slice(-30); for (const q of old) { S.posts.splice(S.posts.indexOf(q), 1); S.byId.delete(q.id); } } return p; }
function bumpTag(t, n) { const e = S.tags[t] || (S.tags[t] = { n: RI(200, 4000), ts: 0 }); e.n += n; e.ts = now(); }
function genComment(kind, p) { const pool = (CM_K[kind] || []).concat(kind === 'real' ? [] : CM_GEN); return { u: pick(NPCH.filter(h => h !== p.u)), t: pick(pool.length ? pool : CM_GEN), likes: RI(0, 30), ts: p.ts + R(6e4, 3e6), rep: [] }; }
function genPost(u, ts, forceTag) {
  u = u || USERS[pickUserH()]; let kind, img, cap, tags; const seed = RI(1, 1e9);
  if (CARDS[u.theme]) { const c = pick(CARDS[u.theme]), col = CARD_COL[u.theme]; kind = 'card'; img = art('card', seed, { s: c[0], ic: c[1], cols: col[0], band: col[1], bandT: col[2] }); cap = c[0]; tags = [{ news: 'SonDakika', police: 'SFTPolis', metro: 'SFTMetro', weather: 'HavaDurumu', city: 'SFTKent' }[u.theme]]; }
  else { kind = pick(THEMES[u.theme] ? THEMES[u.theme].k : ['sunset']); img = art(kind, seed); const c = pick(CAP[kind] || CAP.city); cap = c[0]; tags = [c[1]]; }
  if (forceTag) tags = [forceTag, ...tags.filter(t => t !== forceTag)];
  const likes = Math.round(u.fol * R(.02, .12) + R(2, 40)), p = { u: u.h, img, kind, cap, tags, likes, ts: ts || now() - R(6e4, 1.6e8), cm: [] };
  const nc = clamp(Math.round(Math.sqrt(likes) * R(.15, .5)), 0, 7); for (let i = 0; i < nc; i++) p.cm.push(genComment(kind, p)); p.cmX = Math.round(likes * R(0, .02));
  return addPost(p);
}
function pickUserH() { const F = NPCH.filter(h => S.fol.has(h)); if (F.length && Math.random() < .45) return pick(F); const r = Math.random(); if (r < .14) return pick(Object.keys(SPECIAL)); return pick(NPCH); }
function genFeed() {
  if (!S.gen0) { S.gen0 = true; S.lastGen = now(); for (let i = 0; i < 12; i++) genPost(null, now() - R(3e5, 1.2e8)); return; }
  const k = Math.min(6, Math.floor((now() - S.lastGen) / 75e3)); if (k > 0) { S.lastGen = now(); for (let i = 0; i < k; i++) genPost(null, now() - R(0, 6e4 * 6)); }
}
function genOlder(n) { const oldest = S.posts.length ? S.posts[S.posts.length - 1].ts : now(); for (let i = 0; i < n; i++) genPost(null, oldest - R(6e5, 1.8e7) * (i + 1)); }
function notif(ic, text, o = {}) { S.notif.unshift(Object.assign({ ic, t: text, ts: now() }, o)); if (S.notif.length > 80) S.notif.length = 80; save(); if (S.open) refreshBadges(); }
function newsAdd(t, o = {}) {
  t = String(t || '').replace(/<[^>]+>/g, '').trim(); if (!t) return; if (S.news[0] && S.news[0].t === t && now() - S.news[0].ts < 8000) return;
  const cat = o.cat || (/🚨|👮|polis|Polis|tutuk|karakol|kaçtı|firar/.test(t) ? 'polis' : /🦖|dev |Dev |🤖|meka|uç|🔮|👽|uzaylı|kozmik|💥|yıkıl|devril/.test(t) ? 'wow' : /🌟|ünl|takipçi|⭐|💫|🏆|👑/.test(t) ? 'un' : /☀️|🌧️|yağmur|güneş|hava/.test(t) ? 'hava' : 'sehir');
  S.news.unshift(Object.assign({ t, ts: now(), cat }, o)); if (S.news.length > 60) S.news.length = 60; save(); if (S.open) refreshBadges();
}
const NEWS_CAT = { all: ['🗞️', 'Tümü', 'All'], sehir: ['🏙️', 'Şehir', 'City'], polis: ['🚨', 'Polis', 'Police'], wow: ['😱', 'Olağanüstü', 'Unreal'], un: ['🌟', 'Ünlüler', 'Celebs'], yasam: ['🍕', 'Yaşam', 'Life'], spor: ['🏀', 'Spor', 'Sports'], hava: ['🌦️', 'Hava', 'Weather'] };
const NEWS_FILL = { sehir: ['Belediye Şehir Meydanı\'na yeni banklar koydu 🪑', 'Balık Gölü\'nde rekor balık tutuldu 🎣', 'Metro hattında yolcu rekoru kırıldı 🚇', 'Belediye 200 yeni ağaç dikti 🌳', 'Garaj Sokağı\'nda trafik yoğun 🚗', 'Şehrin en eski saat kulesi onarıldı 🕰️'],
  yasam: ['Pizza Sokak "dev boy" pizzasını tanıttı 🍕', 'Dans Kulübü bu cumartesi 80\'ler gecesi düzenliyor 💃', 'Resim Atölyesi\'nde ücretsiz kurs 🎨', 'Sokak Sahnesi\'nde sürpriz konser 🎸', 'Şehrin en tatlı kedisi seçildi 🐱', 'SFT Market\'te indirim günleri başladı 🛒'],
  spor: ['SFT Kent basket takımı finalde! 🏆', 'Spor Salonu\'nda bench press rekoru 💪', 'Şehir maratonuna kayıtlar başladı 🏃', 'Mahalle futbol turnuvasında son dakika golü ⚽'] };
const NEWS_BODY = { sehir: ['Belediyeden yapılan açıklamada çalışmaların hafta sonuna kadar süreceği belirtildi.', 'Vatandaşlar gelişmeyi sosyal medyada kutladı.', 'Yetkililer herkesi meydana davet etti.'],
  polis: ['Polis vatandaşları sakin olmaya çağırdı. Kimse zarar görmedi.', 'SFT Polisi olayla ilgili çalışmalarını sürdürüyor.', 'Görgü tanıkları olayın çok hızlı geliştiğini anlattı.'],
  wow: ['Görgü tanıkları gördüklerine inanamadıklarını söyledi. Sosyal medya fotoğraflarla doldu.', 'Bilim insanları olayı açıklayamadı. "Daha önce böylesini görmedik" dediler.', 'Olay anı yüzlerce telefonla kayda alındı.'],
  un: ['Hayranlar sosyal medyada tebrik mesajları paylaştı.', 'Ünlü isim takipçilerine teşekkür etti.', 'Gündemin bir numarası yine o.'],
  yasam: ['Etkinliğe yoğun ilgi bekleniyor.', 'İşletme sahipleri herkesi beklediklerini söyledi.'], spor: ['Taraftarlar tribünleri doldurdu.', 'Antrenörler takımdan çok memnun.'], hava: ['Meteoroloji uzmanları dışarı çıkarken hava durumunu kontrol etmeyi öneriyor.'] };
function weather() { if (!S.wx || now() - S.wx.ts > 6e5) S.wx = { ts: now(), c: pick([['☀️', 'Güneşli'], ['⛅', 'Parçalı bulutlu'], ['🌧️', 'Yağmurlu'], ['🌬️', 'Rüzgârlı'], ['🌤️', 'Açık']]), t: RI(14, 31) }; return S.wx; }
function newsFill() {
  const last = S.news.find(n => n.fill); if (last && now() - last.ts < 9e4) return;
  for (let i = 0; i < 2; i++) { const c = pick(Object.keys(NEWS_FILL)); S.news.push({ t: pick(NEWS_FILL[c]), cat: c, ts: now() - R(3e5, 6e6), fill: true }); }
  const w = weather(); S.news.push({ t: `${w.c[0]} ${tt('Bugün hava', 'Weather today')}: ${w.c[1]}, ${w.t}°C`, cat: 'hava', ts: now() - R(6e4, 3e6), fill: true });
  S.news.sort((a, b) => b.ts - a.ts); if (S.news.length > 60) S.news.length = 60;
}
function dmGet(h) { let d = S.dms.find(x => x.u === h); if (!d) { d = { u: h, msgs: [], unread: 0, ts: now() }; S.dms.unshift(d); if (S.dms.length > 16) S.dms.pop(); } return d; }
function dmIn(h, text, o = {}) { const d = dmGet(h); d.msgs.push({ me: false, t: text, ts: now() }); if (d.msgs.length > 30) d.msgs.shift(); d.unread++; d.ts = now(); if (o.offer) d.offer = o.offer; S.dms.sort((a, b) => b.ts - a.ts); save(); if (S.open) { refreshBadges(); if (S.page && S.page.p === 'thread' && S.page.h === h) render(); } }
function fameAdd(n, why) {
  const F = FAME(); n = Math.round(n); if (!(n > 0)) return; F.v += n; F.show = 4; try { localStorage.setItem('sftUn', String(F.v | 0)); } catch (e) {}
  notif('🌟', `+${fmt(n)} ${tt('takipçi', 'followers')}${why ? ' · ' + why : ''}`); tierCheck();
}
function tierCheck() {
  const k = tier(); if (S.tierSeen === -2) { S.tierSeen = k; save(); return; } if (k <= S.tierSeen) return; S.tierSeen = k; save(); if (k < 0) return;
  const nm = tierName(k); notif('🏆', tt('Yeni unvan: ', 'New title: ') + nm + ' · ' + fmt(FAME().v) + ' ' + tt('takipçi', 'followers'));
  newsAdd(tt(`🌟 Herkes onu konuşuyor: @${S.me.h} artık "${nm.replace(/^\S+ /, '')}"`, `🌟 Everyone is talking about @${S.me.h}: now "${nm}"`), { cat: 'un' });
  dmIn('sft_haber', pick(['Tebrikler! 🎉 Seninle kısa bir röportaj yapabilir miyiz?', 'Bu hafta haber bültenimizin yıldızı sensin ⭐', 'Takipçi sayın inanılmaz, bir sırrın var mı? 😄']));
}

/* =========================================================================================
   📸 FOTOĞRAF: oyundan gerçek kare (insanların gözünden)
   ========================================================================================= */
const V1 = new T.Vector3(), V2 = new T.Vector3();
function shoot(from, to, fov = 50) {
  const Rr = G.renderer, cv = Rr && Rr.domElement; if (!cv || !cv.width || !G.scene) return null;
  const cam = S.camO || (S.camO = new T.PerspectiveCamera(50, 1, .1, 6000)); cam.fov = fov; cam.aspect = cv.width / cv.height; cam.far = (G.camera && G.camera.far) || 5000; cam.near = .1;
  if (G.camera) cam.layers.mask = G.camera.layers.mask; cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(to); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  try {
    const rt = Rr.getRenderTarget(); Rr.setRenderTarget(null); Rr.render(G.scene, cam); Rr.setRenderTarget(rt);
    const [c, g] = cnv(); const sw = Math.min(cv.width, cv.height * .8), sh = sw / .8; g.drawImage(cv, (cv.width - sw) / 2, (cv.height - sh) / 2, sw, sh, 0, 0, W0, H0);
    const d = g.getImageData(0, 0, W0, H0).data; let s = 0; for (let i = 0; i < d.length; i += 4 * 997) s += d[i] + d[i + 1] + d[i + 2]; if (s < 40) return null;   // siyah kare (GPU meşgul) → yok say
    return c.toDataURL('image/jpeg', .76);
  } catch (e) { console.warn('foto', e); return null; }
}
const WOW = {
  giant: { cap: ['Şehrin ortasında DEV biri var!! Gerçek bu 😱', 'Binalardan uzun biri yürüyor, şaka değil!', 'Bugün işe geç kaldım çünkü önümde DEV vardı 🦖'], tags: ['DevGörüldü', 'SFTKent'], w: 3, news: '🦖 Şehirde dev görüldü! Vatandaşlar fotoğraf çekmek için yarıştı' },
  meka: { cap: ['Dev robot şehirde yürüyor!! 🤖', 'Bu meka kimin?!', 'Sokakta dev bir robot var, herkes çekiyor'], tags: ['MekaSFT', 'DevRobot'], w: 3, news: '🤖 Dev bir meka şehir sokaklarında görüntülendi' },
  cos: { cap: ['Gökte parlayan bir küre… 🔮', 'Kozmik bir şey oluyor!!'], tags: ['KozmikGüç'], w: 3, news: '🔮 Gökyüzünde açıklanamayan bir ışık küresi' },
  alien: { cap: ['Uzaylılarla savaşan biri var!! 👽', 'Uzaylı saldırısı + kahraman'], tags: ['UzaylıSaldırısı'], w: 3, news: '👽 Uzaylı saldırısında bir kahraman şehri korudu' },
  brk: { cap: ['SpiderBRK görüldü!! 💜', 'Mor-turkuaz kahraman yine burada'], tags: ['SpiderBRK', 'Kahraman'], w: 3, news: '🦸 SpiderBRK yine şehirde görüldü' },
  ultra: { cap: ['8 kollu biri sokakta 😨', 'Robot kollar + lazer = bugün'], tags: ['UltraMod'], w: 2 },
  hero: { cap: ['Bu… ne?! ✨', 'Şehirde garip ama tatlı bir yaratık var'], tags: ['Süper'], w: 2 },
  web: { cap: ['Binalar arasında ağla sallanan biri! 🕸️', 'Ağ adam şehirde!'], tags: ['AğAdam'], w: 2 },
  fly: { cap: ['Gökyüzünde biri UÇUYOR 😳', 'Kuş mu? Uçak mı? Hayır…', 'Başımın üstünden biri uçtu geçti!!'], tags: ['UçanAdam', 'Gökyüzü'], w: 2 },
  roof: { cap: ['Gökdelenin TEPESİNDE biri dikiliyor 😵', 'Oraya nasıl çıktı?!'], tags: ['Çatıda', 'Gökdelen'], w: 2 },
  chase: { cap: ['Canlı polis kovalamacası!! 🚨', 'Polis birini kovalıyor, çok hızlı!!'], tags: ['Kovalamaca', 'SFTPolis'], w: 2 },
  fan: { cap: ['Bakın kimi gördüm!! 😍 @{me}', 'Sokakta @{me} ile karşılaştım, inanamıyorum!', 'Ünlü biri yanımdan geçti: @{me} ⭐'], tags: ['ÜnlüGörüldü'], w: 1 },
};
function wowState() {
  const P = G.player.position; let M = null;
  try { M = window.__meka && __meka.on() && __meka.pilot(); } catch (e) {}
  if (M && M.pos && M.H) return { k: 'meka', at: V1.copy(M.pos).setY(M.pos.y + M.H * .55).clone(), size: M.H };
  if (G.giant) { const s = Math.max(1, G.giantS || 1) * 1.85; return { k: 'giant', at: P.clone().setY(P.y + s * .55), size: s }; }
  try { if (window.__cos && __cos.on()) return { k: 'cos', at: P.clone().setY(P.y + 2), size: 8 }; } catch (e) {}
  try { if (window.__sehir && __sehir.INV && __sehir.INV.st === 'fight') return { k: 'alien', at: P.clone().setY(P.y + 1), size: 6 }; } catch (e) {}
  try { if (G.BRK && G.BRK.on) return { k: 'brk', at: P.clone().setY(P.y + 1), size: 2.2 }; } catch (e) {}
  try { if (G.ROBO && G.ROBO.ultra) return { k: 'ultra', at: P.clone().setY(P.y + 1.4), size: 4 }; } catch (e) {}
  try { if (G.HERO && G.HERO.on) return { k: 'hero', at: P.clone().setY(P.y + 1), size: 2.5 }; } catch (e) {}
  if (G.WEB && G.WEB.att && !G.onGround) return { k: 'web', at: P.clone().setY(P.y + 1), size: 3 };
  if (G.flyingNow) return { k: 'fly', at: P.clone().setY(P.y + 1), size: 2.4 };
  if (G.onGround && P.y > 45) return { k: 'roof', at: P.clone().setY(P.y + 1), size: 3 };
  try { if (window.__polis && __polis.W.stars >= 2 && __polis.W.cops.length) return { k: 'chase', at: P.clone().setY(P.y + 1), size: 6 }; } catch (e) {}
  if (tier() >= 0 && G.onGround) return { k: 'fan', at: P.clone().setY(P.y + 1.1), size: 2 };
  return null;
}
function losOK(a, b) {
  const L = (G.CITY && G.CITY.obs) || []; for (const t of [.25, .45, .65, .82]) { V2.lerpVectors(a, b, t); for (const o of L) { if (!o.box || o.pass) continue; if (Math.abs(V2.x - o.x) < o.hx && Math.abs(V2.z - o.z) < o.hz && V2.y < (o.top ?? 99) && V2.y > (o.y0 || 0) - 1) return false; } } return true;
}
const PH = { list: [], cd: 6, last: {}, cityT: R(35, 60) };
function freeish(n) { return n && !n.dead && n.holder && n.holder.visible && !n.grp && !n.follow && !n.inc && !n.sick && !n.angry && !['held', 'thrown', 'down', 'flee'].includes(n.state) && !(n.flee > 0); }
function startPhoto(w) {
  const P = G.player.position, peds = (G.CITY && G.CITY.peds) || [], maxD = w.size > 10 ? Math.max(90, w.size * 2.2) : w.k === 'fly' ? 60 : w.k === 'fan' ? 16 : 40, minD = w.k === 'fan' ? 3 : Math.max(5, w.size * .8);
  const C = []; for (const n of peds) { if (!freeish(n)) continue; const q = n.holder.position, d = Math.hypot(q.x - w.at.x, q.z - w.at.z); if (d > minD && d < maxD) C.push([d, n]); }
  C.sort((a, b) => a[0] - b[0]);
  for (const [, n] of C.slice(0, 6)) { const eye = n.holder.position.clone().setY(n.holder.position.y + 1.62); if (!losOK(eye, w.at)) continue; photog(n, w); return true; }
  if (w.k === 'fan' || w.k === 'chase' || w.k === 'roof') return false;
  // yakında kimse yoksa: haber helikopteri / dron çeker
  const a = Math.random() * 6.283, d = w.size * 2.6 + 14, from = w.at.clone().add(V1.set(Math.cos(a) * d, w.size * .5 + 6, Math.sin(a) * d)); if (from.y < 2) from.y = 2;
  const img = shoot(from, w.at, clamp(2 * Math.atan(w.size * .8 / d) * 57.3, 18, 75)); if (img) realPost(w, img, pick(['sft_haber', 'dev_avcilari']), true); return !!img;
}
function photog(n, w) {
  const ph = new T.Mesh(new T.BoxGeometry(.08, .14, .015), new T.MeshStandardMaterial({ color: 0x111111, emissive: 0xaaccff, emissiveIntensity: .8 }));
  try { n.rig.armR.el.add(ph); ph.position.set(0, -.38, .05); } catch (e) {}
  const job = { n, w, t: 0, shot: false, ph, h: pedHandle(n) };
  n.grp = { kind: 'ext', fn: (q, dt) => { const P = w.at, h = q.holder; h.rotation.y = Math.atan2(P.x - h.position.x, P.z - h.position.z); try { G.animateStick(q.rig, dt, { speed: 0 }); } catch (e) {} q.rig.armR.sh.rotation.x = -1.9 - (P.y - h.position.y > 6 ? .5 : 0); q.rig.armR.el.rotation.x = -.35; q.rig.neck && (q.rig.neck.rotation.x = -.15); return true; } };
  PH.list.push(job);
  if (Math.random() < .5) try { G.cySay(n, pick(w.k === 'fan' ? ['Sen o musun?! 😍', 'Bir foto lütfen!!', 'İnanamıyorum, gerçekten o!'] : ['Bunu çekmeliyim! 📱', 'İnanılmaz!', 'Viral olacak bu!', 'Kimse inanmayacak!']), 2); } catch (e) {}
}
function photoStep(job, dt) {
  job.t += dt; const n = job.n;
  if (n.dead || !n.holder.visible || (n.grp && n.grp.kind !== 'ext') || ['held', 'thrown', 'flee'].includes(n.state)) { photoEnd(job); return; }
  if (job.t > 1.35 && !job.shot) {
    job.shot = true; const w = wowState() || job.w, eye = n.holder.position.clone().setY(n.holder.position.y + 1.62), d = eye.distanceTo(w.at);
    job.ph.material.emissiveIntensity = 8; setTimeout(() => { try { job.ph.material.emissiveIntensity = .8; } catch (e) {} }, 140);
    try { G.play('shutter', { at: n.holder.position, gain: .5 }); } catch (e) {}
    const img = shoot(eye, w.at, clamp(2 * Math.atan(w.size * (w.k === 'fan' ? .9 : .75) / d) * 57.3, w.k === 'fly' ? 12 : 20, 80)); if (img) realPost(w.k === job.w.k ? w : job.w, img, job.h);
  }
  if (job.t > 2.8) photoEnd(job);
}
function photoEnd(job) { const i = PH.list.indexOf(job); if (i >= 0) PH.list.splice(i, 1); try { if (job.ph.parent) job.ph.parent.remove(job.ph); } catch (e) {} const n = job.n; if (n.grp && n.grp.kind === 'ext') { n.grp = null; n.state = 'idle'; n.timer = R(.5, 2); } }
function realPost(w, img, h, drone) {
  const W = WOW[w.k] || WOW.fan, u = user(h), F = FAME().v, cap = pick(W.cap).replace('{me}', S.me.h) + (w.k !== 'fan' ? ` @${S.me.h}` : '');
  const p = addPost({ u: h, img, kind: 'real', ev: w.k, cap: (drone ? tt('🚁 Helikopterimiz görüntüledi: ', '🚁 Our chopper caught it: ') : '') + cap, tags: W.tags.slice(), likes: RI(1, 9), tag: true, ts: now(), cm: [], loc: '📍 SFT Kent' });
  p.gr = { t: 0, dur: R(70, 160), from: p.likes, to: Math.round((40 + F * R(.03, .09) + (u.fol || 500) * R(.04, .1)) * W.w), cr: .12 * W.w, kind: 'real', fol: Math.round((60 + F * .004) * W.w * R(.7, 1.3)) };
  notif('📸', tt(`@${h} seni bir fotoğrafta etiketledi`, `@${h} tagged you in a photo`), { pid: p.id });
  for (const t of W.tags) bumpTag(t, RI(50, 400) * W.w);
  if (W.news && now() - S.lastWowNews > 150e3) { S.lastWowNews = now(); newsAdd(W.news, { cat: 'wow', pid: p.id, img }); }
  save(); if (S.open && S.page && S.page.p === 'feed') S.dirty = true; return p;
}
function cityPhoto() {
  if (!inCity()) return; const P = G.player.position, Gd = G.CYGRID, A = G.AREAS.city; if (!Gd) return;
  const k = RI(0, Gd.CG), along = R(-120, 120), vert = Math.random() < .5, road = Gd.road(k), hi = Math.random() < .3;
  const from = vert ? new T.Vector3(A.cx + road, hi ? R(25, 60) : 1.7, P.z + along) : new T.Vector3(P.x + along, hi ? R(25, 60) : 1.7, A.cz + road);
  const dir = vert ? new T.Vector3(R(-.3, .3), hi ? -.35 : R(-.02, .12), Math.random() < .5 ? 1 : -1) : new T.Vector3(Math.random() < .5 ? 1 : -1, hi ? -.35 : R(-.02, .12), R(-.3, .3));
  const img = shoot(from, from.clone().add(dir.normalize().multiplyScalar(40)), R(50, 70)); if (!img) return;
  const u = USERS[pick(NPCH.filter(h => ['photo', 'travel', 'car', 'music'].includes(USERS[h].theme)))] || USERS[pick(NPCH)], c = pick(CAP.city);
  const p = addPost({ u: u.h, img, kind: 'city', cap: hi ? tt('Yukarıdan şehir 🏙️', 'The city from above 🏙️') : c[0], tags: [hi ? 'Manzara' : c[1], 'SFTKent'], likes: RI(5, 40), ts: now(), cm: [], loc: '📍 SFT Kent' });
  p.gr = { t: 0, dur: R(80, 200), from: p.likes, to: Math.round(u.fol * R(.04, .15) + 20), cr: .05, kind: 'city' };
}

/* =========================================================================================
   ⏱️ büyüme: beğeniler ve yorumlar zamanla gelir
   ========================================================================================= */
function growTick(dt) {
  for (const p of S.posts) { const g = p.gr; if (!g) continue; g.t += dt; const k = Math.min(1, g.t / g.dur), e = 1 - Math.pow(1 - k, 2.2);
    p.likes = Math.round(g.from + (g.to - g.from) * e);
    if (Math.random() < dt * g.cr && k < 1) { const c = genComment(g.kind === 'real' ? 'real' : g.kind === 'mine' ? (p.ev ? 'real' : 'me') : p.kind, p); c.ts = now(); p.cm.push(c); if (p.me || p.tag) { g.nc = (g.nc || 0) + 1; } }
    if ((p.me || p.tag) && (g.nt = (g.nt || 0) + dt) > 18) { g.nt = 0; const nl = p.likes - (g.nl ?? g.from); if (nl > 0) { notif('❤️', tt(`${fmt(nl)} kişi ${p.me ? 'gönderini' : 'etiketlendiğin fotoğrafı'} beğendi`, `${fmt(nl)} people liked ${p.me ? 'your post' : 'a photo you\'re tagged in'}`), { pid: p.id }); g.nl = p.likes; } if (g.nc) { notif('💬', tt(`${g.nc} yeni yorum`, `${g.nc} new comments`), { pid: p.id }); g.nc = 0; } }
    if (k >= 1) { if (g.fol) fameAdd(g.fol, p.me ? tt('gönderin çok beğenildi', 'your post did great') : tt('fotoğrafın viral oldu', 'your photo went viral')); p.gr = null; save(); } }
}

/* =========================================================================================
   💬 mesajlar: hayranlar, teklifler, polis
   ========================================================================================= */
const FAN_DM = ['Seni dün meydanda gördüm!! Bir selfie çekebilir miyiz? 😍', 'Uçmayı nasıl öğrendin? Ben de istiyorum 😭', 'Kanalıma konuk olur musun? 🎙️', 'Kardeşim senin en büyük hayranın, bir selam yazar mısın?', 'Videon yüzünden işe geç kaldım ama değdi 😂', 'Doğum günümde bir mesaj atar mısın? 🎂', 'Sen gerçek misin yoksa yapay zekâ mı? 🤔', 'Bana da dev olmayı öğret!!', 'Fotoğrafını odama astım 🖼️'];
const FAN_RE = ['AAAA cevap verdi!! 😭😭', 'Çok teşekkür ederim!! Günüm güzelleşti ☀️', 'Ekran görüntüsü aldım, herkese göstereceğim', 'Seni seviyoruz! ❤️', 'Rüya mı bu?!', 'Annem inanmıyor, ona da yazar mısın 😂'];
const BRANDS = [['pizza_sokak', '🍕 Yeni “dev boy” pizzamızı paylaşır mısın?', 'pizza'], ['lezzet_duragi', '🍔 Burgerimizi denemeni isteriz, bir paylaşım yapar mısın?', 'burger'], ['dans_kulubu', '💃 Cumartesi gecesi kulübümüzü paylaşır mısın?', 'concert'], ['sft_belediye', '🌷 “Şehrini temiz tut” kampanyamızın yüzü olur musun?', 'plant'], ['metro_sft', '🚇 Metro reklamımızda yer alır mısın? Bir paylaşım yeter 👋', 'aerial']];
function dmTick(dt) {
  S.dmT -= dt; const k = tier();
  try { const st = window.__polis ? __polis.W.stars : 0; if (st >= 3 && !S.wantedDm) { S.wantedDm = true; dmIn('polis_sft', tt('Merhaba 🙂 Aranıyorsun. Karakolun önünde V tuşuyla teslim olabilirsin, kapımız açık.', 'Hi 🙂 You\'re wanted. You can turn yourself in at the station with V.')); } if (!st) S.wantedDm = false; } catch (e) {}
  if (S.dmT > 0) return; S.dmT = R(55, 120); if (k < 0) return;
  if (k >= 1 && Math.random() < .35 && !S.dms.some(d => d.offer && !d.offer.done)) { const b = pick(BRANDS), coins = Math.round([150, 300, 700, 1600, 4000][k] * R(.8, 1.3)); dmIn(b[0], b[1] + ' ' + tt(`Karşılığında ${coins} 🪙 ödüyoruz.`, `We pay ${coins} 🪙.`), { offer: { coins, kind: b[2], done: false } }); return; }
  dmIn(pick(NPCH), pick(FAN_DM));
}

/* =========================================================================================
   🖥️ TELEFON ARAYÜZÜ
   ========================================================================================= */
document.head.insertAdjacentHTML('beforeend', `<style>
#sgPhone{position:fixed;inset:0;z-index:64;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.35);font:14px system-ui,-apple-system,"Segoe UI",sans-serif;color:#111;-webkit-user-select:none;user-select:none}
#sgPhone.on{display:flex}#sgP{position:relative;width:min(390px,94vw);height:min(800px,94vh);background:#fff;border-radius:38px;border:10px solid #0b0b0b;box-shadow:0 24px 70px rgba(0,0,0,.65);overflow:hidden;display:flex;flex-direction:column}
body.touch #sgP{width:100vw;height:100vh;height:100dvh;border:0;border-radius:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);box-sizing:border-box}
#sgP *{box-sizing:border-box}#sgP button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}#sgP input,#sgP textarea{font:inherit;-webkit-user-select:text;user-select:text}
.sgSt{display:flex;justify-content:space-between;align-items:center;padding:6px 18px 2px;font:600 12px system-ui;flex:none}.sgSt.dk{color:#fff}
.sgHd{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid #eee;flex:none;min-height:46px}.sgHd h2{margin:0;font:800 18px system-ui;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sgHd .lg{font:italic 900 22px Georgia,serif;letter-spacing:-.5px}
.sgHd button{font-size:20px;min-width:30px;min-height:30px}.sgB{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;position:relative}
.sgTab{display:flex;justify-content:space-around;border-top:1px solid #eee;padding:6px 0 8px;flex:none}.sgTab button{font-size:22px;padding:4px 10px;position:relative;opacity:.55}.sgTab button.on{opacity:1}
.sgDotN{position:absolute;top:-2px;right:0;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#ff3040;color:#fff;font:700 10px/16px system-ui;text-align:center}
.sgAv{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;font-size:18px;flex:none;box-shadow:0 0 0 2px #fff,0 0 0 4px #e1306c55}.sgAv.big{width:82px;height:82px;font-size:42px}
.sgPh{display:flex;align-items:center;gap:8px;padding:8px 10px}.sgPh b{font-weight:700;cursor:pointer}.sgPh small{display:block;font-size:11px;opacity:.6}.sgPh .sgT{margin-left:auto;font-size:11px;opacity:.5}.sgV{color:#1d9bf0;font-style:normal;font-size:12px}
.sgImg{position:relative;width:100%;aspect-ratio:4/5;background:#ddd;overflow:hidden}.sgImg img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}.sgNo{display:flex;align-items:center;justify-content:center;height:100%;font-size:50px;opacity:.4}
.sgHeart{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(0);font-size:90px;font-style:normal;transition:transform .25s;pointer-events:none;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}.sgHeart.pop{transform:translate(-50%,-50%) scale(1)}
.sgTagMe{position:absolute;left:8px;bottom:8px;background:rgba(0,0,0,.65);color:#fff;border-radius:10px;padding:2px 8px;font-size:11px}
.sgAct{display:flex;gap:14px;padding:8px 12px 2px;font-size:24px}.sgAct .sgSv{margin-left:auto}.sgAct button.on{animation:sgB .3s}@keyframes sgB{50%{transform:scale(1.3)}}
.sgLk{padding:2px 12px;font-weight:700}.sgCap{padding:2px 12px 2px;line-height:1.35}.sgCap b{font-weight:700;cursor:pointer}.sgCap a,.sgCm a{color:#00376b;cursor:pointer;text-decoration:none}.sgMore{padding:2px 12px;opacity:.55;cursor:pointer}.sgC1{padding:1px 12px;font-size:13px}.sgC1 b{cursor:pointer}
.sgPost{padding-bottom:12px;border-bottom:1px solid #f1f1f1}
.sgStories{display:flex;gap:12px;overflow-x:auto;padding:10px 10px 8px;border-bottom:1px solid #eee}.sgStory{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;max-width:64px;cursor:pointer}.sgStory .sgAv{width:56px;height:56px;font-size:28px;box-shadow:0 0 0 2px #fff,0 0 0 4px #ff8a00}.sgStory.seen .sgAv{box-shadow:0 0 0 2px #fff,0 0 0 4px #ccc}.sgStory span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:64px}
.sgGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}.sgGrid div{aspect-ratio:1;background:#ddd center/cover no-repeat;cursor:pointer;position:relative}.sgGrid div i{position:absolute;right:4px;top:3px;font-style:normal;font-size:12px;filter:drop-shadow(0 1px 1px #000)}
.sgProf{display:flex;gap:16px;align-items:center;padding:14px}.sgStats{display:flex;flex:1;justify-content:space-around;text-align:center}.sgStats b{display:block;font-size:17px}.sgStats span{font-size:12px;opacity:.7}
.sgBtn{display:inline-block;padding:7px 14px;border-radius:9px;background:#efefef;font-weight:700}.sgBtn.bl{background:#0095f6;color:#fff}.sgBtn.rd{background:#ff3040;color:#fff}.sgBtn.gr{background:#2e7d32;color:#fff}
.sgTabs2{display:flex;border-top:1px solid #eee}.sgTabs2 button{flex:1;padding:9px;font-size:18px;opacity:.5;border-bottom:2px solid transparent}.sgTabs2 button.on{opacity:1;border-bottom-color:#111}
.sgList>div{display:flex;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid #f3f3f3;cursor:pointer}.sgList .tx{flex:1;min-width:0}.sgList .tx small{display:block;opacity:.55;font-size:11px}.sgList img{width:44px;height:55px;object-fit:cover;border-radius:4px}
.sgCm{display:flex;gap:9px;padding:8px 12px}.sgCm .tx{flex:1}.sgCm .mt{font-size:11px;opacity:.55;margin-top:2px;display:flex;gap:12px}.sgCm .mt button{opacity:1;font-weight:700}.sgCm .lk{font-size:14px;align-self:center}.sgRep{padding-left:42px}.sgCm.mine .tx>span{background:#e8f4ff;border-radius:8px;padding:1px 4px}
.sgIn{display:flex;gap:8px;align-items:center;padding:8px 10px;border-top:1px solid #eee;flex:none}.sgIn input{flex:1;border:1px solid #ddd;border-radius:20px;padding:9px 14px;outline:none;min-width:0}.sgIn button{color:#0095f6;font-weight:800}
.sgChips{display:flex;gap:6px;overflow-x:auto;padding:6px 10px 0;flex:none}.sgChips button{flex:none;padding:5px 10px;border-radius:14px;background:#f1f1f1;font-size:13px}.sgChips button.on{background:#111;color:#fff}
.sgHome{background:linear-gradient(160deg,#3a1c71,#d76d77 55%,#ffaf7b);color:#fff}.sgClock{text-align:center;font:200 64px system-ui;margin-top:18px}.sgDate{text-align:center;opacity:.85;margin-top:-4px}
.sgWid{margin:14px 16px 4px;padding:12px 14px;border-radius:20px;background:rgba(255,255,255,.18);backdrop-filter:blur(6px);cursor:pointer}.sgWid small{opacity:.8}
.sgApps{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 8px;padding:16px}.sgApp{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;cursor:pointer;position:relative}.sgApp i{display:flex;align-items:center;justify-content:center;width:58px;height:58px;border-radius:16px;font-style:normal;font-size:30px;box-shadow:0 4px 12px rgba(0,0,0,.25)}
.sgApp .sgDotN{top:-4px;right:6px}.sgHomeBar{width:120px;height:5px;border-radius:3px;background:#111;margin:6px auto 4px;flex:none;cursor:pointer;opacity:.8}.sgHome+.sgHomeBar,.sgP-dark .sgHomeBar{background:#fff}
.sgNewsC{display:flex;gap:10px;padding:12px;border-bottom:1px solid #f0f0f0;cursor:pointer}.sgNewsC .ic{font-size:26px;width:40px;text-align:center}.sgNewsC b{display:block;line-height:1.3}.sgNewsC small{opacity:.55}.sgNewsC img{width:64px;height:80px;object-fit:cover;border-radius:6px}
.sgBub{max-width:76%;padding:8px 12px;border-radius:18px;margin:4px 12px;line-height:1.3;word-wrap:break-word}.sgBub.in{background:#efefef;align-self:flex-start}.sgBub.out{background:#3797f0;color:#fff;align-self:flex-end;margin-left:auto}
.sgOffer{margin:8px 12px;padding:12px;border-radius:14px;background:#fff8e1;border:1px solid #ffe082}.sgOffer .row{display:flex;gap:8px;margin-top:8px}
.sgSet label{display:flex;gap:10px;align-items:center;padding:12px 14px;border-bottom:1px solid #f1f1f1}.sgSet input[type=checkbox]{width:20px;height:20px}
#sgToast{position:absolute;left:50%;bottom:70px;transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:7px 14px;border-radius:16px;font-size:13px;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap;z-index:5}#sgToast.on{opacity:1}
#sgStoryV{position:absolute;inset:0;background:#000;z-index:6;display:none;flex-direction:column}#sgStoryV.on{display:flex}#sgStoryV .bars{display:flex;gap:3px;padding:10px 8px 4px}#sgStoryV .bars i{flex:1;height:3px;background:rgba(255,255,255,.35);border-radius:2px;overflow:hidden}#sgStoryV .bars i b{display:block;height:100%;width:0;background:#fff}
#sgStoryV .hd{display:flex;align-items:center;gap:8px;color:#fff;padding:4px 10px}#sgStoryV .hd button{margin-left:auto;color:#fff;font-size:22px}#sgStoryV .im{flex:1;display:flex;align-items:center;justify-content:center}#sgStoryV .im img{width:100%;max-height:100%;object-fit:contain}
.sgEmpty{padding:40px 20px;text-align:center;opacity:.55}.sgSec{padding:10px 12px 4px;font-weight:800}.sgTrend{display:flex;justify-content:space-between;padding:9px 12px;border-bottom:1px solid #f3f3f3;cursor:pointer}.sgTrend small{opacity:.55}
.sgSrch{margin:8px 10px;display:flex}.sgSrch input{flex:1;border:0;background:#efefef;border-radius:10px;padding:9px 12px;outline:none}
#sgPill{position:fixed;right:12px;top:42%;z-index:11;display:none;padding:6px 10px;border-radius:16px;background:rgba(15,18,30,.78);color:#fff;font:700 13px system-ui;cursor:pointer;border:1px solid rgba(255,255,255,.25)}#sgPill.on{display:block}
#tbPhone .sgDot{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;border-radius:9px;background:#ff3040;color:#fff;font:700 10px/17px system-ui;font-style:normal;text-align:center;padding:0 4px}
.sgCapImg{width:100%;aspect-ratio:4/5;object-fit:cover;display:block;background:#222}.sgBig{display:block;width:calc(100% - 24px);margin:10px 12px;padding:14px;border-radius:14px;font:800 16px system-ui;text-align:center}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="sgPhone"><div id="sgP"></div></div><div id="sgPill"></div>`);
const root = $('sgPhone'), PH0 = $('sgP');
for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'wheel', 'contextmenu', 'click', 'dblclick']) root.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'contextmenu') e.preventDefault(); if (e.target === root && ev === 'click') close(); }, { passive: ev !== 'contextmenu' });
$('sgPill').addEventListener('click', e => { e.stopPropagation(); open(); });
$('sgPill').addEventListener('pointerdown', e => e.stopPropagation());

function unread() { const n = S.notif.filter(x => x.ts > S.seenN).length, nw = S.news.filter(x => x.ts > S.seenNews && !x.fill).length, dm = S.dms.reduce((a, d) => a + (d.unread || 0), 0); return { n, nw, dm, all: n + nw + dm }; }
const dotN = v => v > 0 ? `<span class="sgDotN">${v > 9 ? '9+' : v}</span>` : '';
function refreshBadges() { const tab = PH0.querySelector('[data-a="tab"][data-t="notif"]'); if (tab) { const u = unread(); tab.innerHTML = '❤️' + dotN(u.n); } }
let pillT = 0;
function badgeTick(dt) { if ((pillT -= dt) > 0) return; pillT = .5; const u = unread().all, el = $('sgPill'), show = S.set.badge && u > 0 && !S.open && G.started && !G.touchMode && !G.paused; el.classList.toggle('on', show); if (show) el.textContent = '📱 ' + (u > 9 ? '9+' : u); }
function toastIn(m) { let e = $('sgToast'); if (!e) { PH0.insertAdjacentHTML('beforeend', '<div id="sgToast"></div>'); e = $('sgToast'); } e.textContent = m; e.classList.add('on'); clearTimeout(S.toastT); S.toastT = setTimeout(() => e.classList.remove('on'), 1700); }

/* ---------- aç / kapat / gezin ---------- */
function open(page) {
  if (S.open) { if (page) go(page, true); return; }
  if (G.giant) return; S.open = true; root.classList.add('on'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  try { const k = G.keys; if (k) for (const x in k) k[x] = false; G.vel && G.vel.set(0, G.vel.y, 0); } catch (e) {}
  try { G.play('ui'); } catch (e) {}
  S.stack = []; go(page || { p: 'home' }, true);
}
function close() {
  if (!S.open) return; S.open = false; root.classList.remove('on'); stopStory(); save();
  try { if (G.started && !G.paused && !G.touchMode && !G.lockFailed) G.tryLock(); } catch (e) {}
}
function go(pg, reset) { if (reset) S.stack = []; else if (S.page) S.stack.push(S.page); S.page = pg; render(true); }
function back() { if (S.stack.length) { S.page = S.stack.pop(); render(true); } else if (S.page && S.page.p !== 'home') { S.page = { p: 'home' }; render(true); } else close(); }
function statusBar(dark) { const d = new Date(); return `<div class="sgSt${dark ? ' dk' : ''}"><span>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span><span>📶 🔋</span></div>`; }
function hdr(title, o = {}) { return `<div class="sgHd">${o.noBack ? '' : '<button data-a="back">‹</button>'}<h2${o.logo ? ' class="lg"' : ''}>${title}</h2>${o.right || ''}<button data-a="close" title="${tt('Kapat', 'Close')}">✕</button></div>`; }
function gramTabs(cur) { const u = unread(); return `<div class="sgTab"><button data-a="tab" data-t="feed" class="${cur === 'feed' ? 'on' : ''}">🏠</button><button data-a="tab" data-t="explore" class="${cur === 'explore' ? 'on' : ''}">🔍</button><button data-a="tab" data-t="camera">➕</button><button data-a="tab" data-t="notif" class="${cur === 'notif' ? 'on' : ''}">❤️${dotN(u.n)}</button><button data-a="tab" data-t="me" class="${cur === 'me' ? 'on' : ''}">👤</button></div>`; }
function avHtml(h, cls = '') { const u = user(h); return `<span class="sgAv ${cls}" data-a="user" data-h="${esc(u.h)}" style="background:${u.col}">${u.ic}</span>`; }
function hName(h) { const u = user(h); return `<b data-a="user" data-h="${esc(u.h)}">${esc(u.h)}</b>${u.v ? ' <i class="sgV">✔</i>' : ''}`; }
function rich(s) { return esc(s).replace(/@([\w.]+)/g, '<a data-a="user" data-h="$1">@$1</a>').replace(/#([\wçğıöşüÇĞİÖŞÜ]+)/g, '<a data-a="tag" data-t="$1">#$1</a>'); }
function postHtml(p) {
  const tags = (p.tags || []).map(t => `<a data-a="tag" data-t="${esc(t)}">#${esc(t)}</a>`).join(' '), ncm = p.cm.length + (p.cmX || 0);
  return `<div class="sgPost" data-pid="${p.id}"><div class="sgPh">${avHtml(p.u)}<div>${hName(p.u)}${p.loc ? `<small>${esc(p.loc)}</small>` : ''}</div><span class="sgT">${ago(p.ts)}</span></div>
  <div class="sgImg" data-a="img" data-id="${p.id}">${p.img ? `<img src="${p.img}" alt=""${p.flt ? ` style="filter:${esc(p.flt)}"` : ''}>` : '<div class="sgNo">📷</div>'}<i class="sgHeart">❤️</i>${p.tag ? `<span class="sgTagMe">🏷️ @${esc(S.me.h)}</span>` : ''}</div>
  <div class="sgAct"><button data-a="like" data-id="${p.id}" class="${p.liked ? 'on' : ''}">${p.liked ? '❤️' : '🤍'}</button><button data-a="cmts" data-id="${p.id}">💬</button><button data-a="share" data-id="${p.id}">📤</button><button data-a="save" data-id="${p.id}" class="sgSv">${p.saved ? '🔖' : '📑'}</button></div>
  <div class="sgLk" data-lk="${p.id}">${fmt(p.likes)} ${tt('beğeni', 'likes')}</div><div class="sgCap">${hName(p.u)} ${rich(p.cap)} ${tags}</div>
  ${ncm ? `<div class="sgMore" data-a="cmts" data-id="${p.id}">${tt(`${fmt(ncm)} yorumun tümünü gör`, `View all ${fmt(ncm)} comments`)}</div>` + p.cm.slice(-2).map(c => `<div class="sgC1">${hName(c.u)} ${rich(c.t)}</div>`).join('') : ''}</div>`;
}
function grid(L) { return L.length ? `<div class="sgGrid">${L.map(p => `<div data-a="post" data-id="${p.id}" style="background-image:url('${p.img || ''}')">${p.kind === 'real' ? '<i>📸</i>' : p.me ? '<i>⭐</i>' : ''}</div>`).join('')}</div>` : `<div class="sgEmpty">${tt('Henüz gönderi yok', 'No posts yet')}</div>`; }

function render(top) {
  const pg = S.page || { p: 'home' }, f = PAGES[pg.p] || PAGES.home; let body = '', scroll = top ? 0 : (PH0.querySelector('.sgB') || {}).scrollTop || 0;
  try { body = f(pg); } catch (e) { console.warn('telefon', e); body = statusBar() + hdr('📱') + `<div class="sgB"><div class="sgEmpty">⚠️ ${esc(e.message)}</div></div>`; }
  PH0.innerHTML = body + '<div class="sgHomeBar" data-a="home"></div>'; PH0.classList.toggle('sgP-dark', pg.p === 'home');
  const b = PH0.querySelector('.sgB'); if (b) { b.scrollTop = scroll; b.addEventListener('scroll', onScroll, { passive: true }); }
  if (pg.p === 'notif') { S.seenN = now(); save(); } if (pg.p === 'news') { S.seenNews = now(); save(); } if (pg.p === 'thread') { const d = S.dms.find(x => x.u === pg.h); if (d && d.unread) { d.unread = 0; save(); } const m = PH0.querySelector('.sgB'); if (m) m.scrollTop = 1e6; }
  if (pg.p === 'comments' && top) { const m = PH0.querySelector('.sgB'); if (m) m.scrollTop = 1e6; }
}
function onScroll(e) { const b = e.target, pg = S.page; if (!pg || !['feed', 'explore', 'tag'].includes(pg.p)) return; if (b.scrollTop + b.clientHeight > b.scrollHeight - 500 && !S.loading) { S.loading = true; setTimeout(() => { S.loading = false; }, 400);
  if (pg.p === 'feed') { genOlder(5); b.insertAdjacentHTML('beforeend', S.posts.filter(p => !b.querySelector(`[data-pid="${p.id}"]`)).slice(0, 20).map(postHtml).join('')); }
  else if (pg.p === 'explore') { genOlder(9); render(); } } }

const PAGES = {
  home() { const F = FAME().v, k = tier(), u = unread(), top = S.news[0], d = new Date(), w = weather();
    const apps = [['gram', '📸', 'SFTgram', 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', u.n], ['news', '📰', tt('Haberler', 'News'), '#d32f2f', u.nw], ['dms', '💬', tt('Mesajlar', 'Messages'), '#34c759', u.dm], ['camera', '📷', tt('Kamera', 'Camera'), '#424242', 0],
      ['city', '🧭', tt('Şehir', 'City'), '#1976d2', 0], ['me', '👤', tt('Profilim', 'Profile'), '#7c4dff', 0], ['trends', '🔥', tt('Gündem', 'Trends'), '#ff6d00', 0], ['settings', '⚙️', tt('Ayarlar', 'Settings'), '#607d8b', 0], ['carry', '🤲', tt('Meka taşı', 'Mech ride'), '#00897b', 0]];
    return `<div class="sgB sgHome">${statusBar(true)}<div style="display:flex;justify-content:flex-end;padding:0 12px"><button data-a="close" style="color:#fff;font-size:22px">✕</button></div>
      <div class="sgClock">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</div><div class="sgDate">${w.c[0]} ${w.t}°C · ${tt(w.c[1], w.c[1])}</div>
      <div class="sgWid" data-a="open" data-p="me"><b>${tierName(k)}</b><br><small>@${esc(S.me.h)} · ${fmt(F)} ${tt('takipçi', 'followers')}</small></div>
      ${top ? `<div class="sgWid" data-a="open" data-p="news"><small>📰 ${tt('Son dakika', 'Breaking')} · ${ago(top.ts)}</small><br><b>${esc(top.t)}</b></div>` : ''}
      <div class="sgApps">${apps.map(a => `<div class="sgApp" data-a="open" data-p="${a[0]}"><i style="background:${a[3]}">${a[1]}</i>${a[2]}${dotN(a[4])}</div>`).join('')}</div></div>`; },
  gram() { S.page = { p: 'feed' }; return PAGES.feed(); },
  feed() { genFeed(); if (!S.stories) S.stories = NPCH.slice().sort(() => Math.random() - .5).slice(0, 9).map(h => ({ h, seen: false }));
    return statusBar() + hdr('SFTgram', { logo: true, noBack: true, right: `<button data-a="open" data-p="dms" style="position:relative">💬${dotN(unread().dm)}</button>` }) + `<div class="sgB"><div class="sgStories"><div class="sgStory" data-a="open" data-p="camera"><span class="sgAv" style="background:${S.me.col};box-shadow:none">➕</span><span>${tt('Hikâyen', 'Your story')}</span></div>${S.stories.map((s, i) => `<div class="sgStory${s.seen ? ' seen' : ''}" data-a="story" data-i="${i}"><span class="sgAv" style="background:${user(s.h).col}">${user(s.h).ic}</span><span>${esc(s.h)}</span></div>`).join('')}</div>${S.posts.slice(0, 40).map(postHtml).join('')}</div>` + gramTabs('feed'); },
  explore(pg) { if (S.posts.length < 30) genOlder(12); const q = (pg.q || '').trim().toLocaleLowerCase('tr');
    let res = ''; if (q) { const us = Object.values(USERS).filter(u => u.h.includes(ascii(q)) || u.n.toLocaleLowerCase('tr').includes(q)).slice(0, 8), tg = Object.keys(S.tags).filter(t => t.toLocaleLowerCase('tr').includes(q)).slice(0, 6);
      res = `<div class="sgList">${us.map(u => `<div data-a="user" data-h="${esc(u.h)}">${avHtml(u.h)}<div class="tx">${hName(u.h)}<small>${esc(u.n)} · ${fmt(u.fol)} ${tt('takipçi', 'followers')}</small></div></div>`).join('')}${tg.map(t => `<div data-a="tag" data-t="${esc(t)}"><span class="sgAv" style="background:#eee">#</span><div class="tx"><b>#${esc(t)}</b><small>${fmt(S.tags[t].n)} ${tt('gönderi', 'posts')}</small></div></div>`).join('')}</div>`; }
    const L = S.posts.filter(p => !p.me).slice().sort((a, b) => (b.likes * (b.kind === 'real' ? 3 : 1)) - (a.likes * (a.kind === 'real' ? 3 : 1))).slice(0, 60);
    return statusBar() + `<div class="sgHd"><div class="sgSrch" style="flex:1;margin:0"><input id="sgQ" placeholder="🔍 ${tt('Ara: kişi ya da #etiket', 'Search people or #tags')}" value="${esc(pg.q || '')}"></div><button data-a="close">✕</button></div><div class="sgB">${res}${q ? '' : `<div class="sgSec">🔥 ${tt('Gündem', 'Trending')}</div>${trendList(5)}`}${grid(L)}</div>` + gramTabs('explore'); },
  trends() { return statusBar() + hdr('🔥 ' + tt('Gündem', 'Trending')) + `<div class="sgB">${trendList(20)}</div>` + gramTabs('explore'); },
  tag(pg) { let L = S.posts.filter(p => (p.tags || []).includes(pg.t)); if (L.length < 6) { for (let i = 0; i < 6 - L.length; i++) genPost(null, now() - R(6e4, 8e7), pg.t); L = S.posts.filter(p => (p.tags || []).includes(pg.t)); } const e = S.tags[pg.t];
    return statusBar() + hdr('#' + esc(pg.t)) + `<div class="sgB"><div class="sgProf"><span class="sgAv big" style="background:#f2f2f2">#</span><div><b style="font-size:18px">#${esc(pg.t)}</b><br><small>${fmt(e ? e.n : L.length)} ${tt('gönderi', 'posts')}</small></div></div>${grid(L)}</div>` + gramTabs(''); },
  user(pg) { const u = user(pg.h); if (u.me) return PAGES.me(pg); let L = S.posts.filter(p => p.u === u.h); if (L.length < 6 && !u.gen) { u.gen = true; for (let i = 0; i < 9 - L.length; i++) genPost(u, now() - R(3e6, 6e8)); L = S.posts.filter(p => p.u === u.h); } const f = S.fol.has(u.h);
    return statusBar() + hdr(esc(u.h) + (u.v ? ' <i class="sgV">✔</i>' : '')) + `<div class="sgB"><div class="sgProf">${avHtml(u.h, 'big')}<div class="sgStats"><div><b>${L.length}</b><span>${tt('gönderi', 'posts')}</span></div><div><b>${fmt(u.fol + (f ? 1 : 0))}</b><span>${tt('takipçi', 'followers')}</span></div><div><b>${fmt(Math.round(u.fol * .07 + 40))}</b><span>${tt('takip', 'following')}</span></div></div></div>
      <div style="padding:0 14px 10px"><b>${esc(u.n)}</b><br>${esc(u.bio || '')}</div><div style="padding:0 14px 12px;display:flex;gap:8px"><button class="sgBtn ${f ? '' : 'bl'}" data-a="follow" data-h="${esc(u.h)}">${f ? tt('Takiptesin ✓', 'Following ✓') : tt('Takip et', 'Follow')}</button><button class="sgBtn" data-a="dm" data-h="${esc(u.h)}">💬 ${tt('Mesaj', 'Message')}</button></div>${grid(L)}</div>` + gramTabs(''); },
  me(pg) { const mine = S.posts.filter(p => p.me), tg = S.posts.filter(p => p.tag), sv = S.posts.filter(p => p.saved), tab = pg.tab || 'mine', k = tier();
    return statusBar() + hdr(esc(S.me.h) + (k >= 2 ? ' <i class="sgV">✔</i>' : ''), { noBack: S.page.p === 'me' && !S.stack.length, right: '<button data-a="open" data-p="settings">⚙️</button>' }) + `<div class="sgB"><div class="sgProf"><span class="sgAv big" style="background:${S.me.col}">🕴️</span><div class="sgStats"><div><b>${mine.length}</b><span>${tt('gönderi', 'posts')}</span></div><div><b>${fmt(FAME().v)}</b><span>${tt('takipçi', 'followers')}</span></div><div><b>${S.fol.size}</b><span>${tt('takip', 'following')}</span></div></div></div>
      <div style="padding:0 14px 8px"><b>${tierName(k)}</b><br>${esc(S.me.bio || tt('Biyografi ekle ✏️', 'Add a bio ✏️'))}</div><div style="padding:0 14px 12px;display:flex;gap:8px"><button class="sgBtn" data-a="open" data-p="edit">✏️ ${tt('Profili düzenle', 'Edit profile')}</button><button class="sgBtn bl" data-a="open" data-p="camera">📷 ${tt('Paylaş', 'Post')}</button></div>
      <div class="sgTabs2"><button data-a="metab" data-t="mine" class="${tab === 'mine' ? 'on' : ''}">▦</button><button data-a="metab" data-t="tag" class="${tab === 'tag' ? 'on' : ''}">🏷️</button><button data-a="metab" data-t="saved" class="${tab === 'saved' ? 'on' : ''}">🔖</button></div>${grid(tab === 'tag' ? tg : tab === 'saved' ? sv : mine)}</div>` + (S.page.p === 'me' ? gramTabs('me') : ''); },
  edit() { return statusBar() + hdr('✏️ ' + tt('Profili düzenle', 'Edit profile')) + `<div class="sgB" style="padding:12px"><label>${tt('Kullanıcı adı', 'Username')}<div class="sgSrch" style="margin:6px 0 12px"><input id="sgEh" maxlength="18" value="${esc(S.me.h)}"></div></label><label>${tt('Biyografi', 'Bio')}<div class="sgSrch" style="margin:6px 0 12px"><input id="sgEb" maxlength="80" value="${esc(S.me.bio)}"></div></label>
      <div>${tt('Renk', 'Color')}</div><div class="sgChips" style="padding:6px 0 12px">${['#7c4dff', '#e91e63', '#00897b', '#f4511e', '#1e88e5', '#212121', '#fdd835'].map(c => `<button data-a="col" data-c="${c}" style="background:${c};width:34px;height:34px;border-radius:50%;${S.me.col === c ? 'outline:3px solid #111' : ''}"></button>`).join('')}</div><button class="sgBtn bl" data-a="saveProf">💾 ${tt('Kaydet', 'Save')}</button></div>`; },
  notif() { const L = S.notif.slice(0, 60); return statusBar() + hdr(tt('Bildirimler', 'Notifications'), { noBack: true }) + `<div class="sgB sgList">${L.length ? L.map(n => { const p = n.pid && S.byId.get(n.pid); return `<div data-a="${p ? 'post' : n.h ? 'user' : 'nop'}" data-id="${p ? p.id : ''}" data-h="${esc(n.h || '')}"><span class="sgAv" style="background:#f2f2f2;box-shadow:none">${n.ic}</span><div class="tx">${rich(n.t)}<small>${ago(n.ts)}</small></div>${p && p.img ? `<img src="${p.img}" alt="">` : ''}</div>`; }).join('') : `<div class="sgEmpty">${tt('Henüz bildirim yok. Şehirde olağanüstü bir şey yap, insanlar çeksin! 📸', 'No notifications yet. Do something unreal in the city! 📸')}</div>`}</div>` + gramTabs('notif'); },
  post(pg) { const p = S.byId.get(pg.id); if (!p) return statusBar() + hdr('') + '<div class="sgB sgEmpty">—</div>'; return statusBar() + hdr(tt('Gönderi', 'Post')) + `<div class="sgB">${postHtml(p)}</div>` + gramTabs(''); },
  comments(pg) { const p = S.byId.get(pg.id); if (!p) return PAGES.home(); const k = tier();
    const cm = (c, i, j) => `<div class="sgCm${c.me ? ' mine' : ''}">${avHtml(c.u)}<div class="tx">${hName(c.u)} <span>${rich(c.t)}</span><div class="mt"><span>${ago(c.ts)}</span>${c.likes ? `<span>${fmt(c.likes)} ${tt('beğeni', 'likes')}</span>` : ''}${j == null ? `<button data-a="reply" data-i="${i}" data-h="${esc(c.u)}">${tt('Yanıtla', 'Reply')}</button>` : ''}</div></div><button class="lk" data-a="clike" data-i="${i}" data-j="${j ?? ''}">${c.liked ? '❤️' : '🤍'}</button></div>`;
    const list = p.cm.map((c, i) => cm(c, i) + (c.rep && c.rep.length ? `<div class="sgRep">${c.rep.map((r2, j) => cm(r2, i, j)).join('')}</div>` : '')).join('');
    const chips = (p.kind === 'real' || p.ev ? ['🔥 Efsane!', '😱 Bu benim!', '😎 Evet, o bendim', '🙏 Teşekkürler!'] : ['😍 Çok güzel!', '😂😂', '🔥🔥', '👏 Harika', '❤️']).map(c => `<button data-a="chip" data-t="${esc(c)}">${esc(c)}</button>`).join('');
    return statusBar() + hdr(tt('Yorumlar', 'Comments')) + `<div class="sgB"><div class="sgCm">${avHtml(p.u)}<div class="tx">${hName(p.u)} ${rich(p.cap)}<div class="mt"><span>${ago(p.ts)}</span></div></div></div><hr style="border:0;border-top:1px solid #eee;margin:4px 0">${list || `<div class="sgEmpty">${tt('İlk yorumu sen yaz!', 'Be the first to comment!')}</div>`}${p.cmX ? `<div class="sgEmpty" style="padding:12px">+${fmt(p.cmX)} ${tt('yorum daha', 'more comments')}</div>` : ''}</div>
      <div class="sgChips">${chips}</div><div class="sgIn"><span class="sgAv" style="background:${S.me.col};width:30px;height:30px;font-size:15px">🕴️</span><input id="sgCi" maxlength="140" placeholder="${S.replyTo != null ? tt('Yanıt yaz…', 'Write a reply…') : tt(k >= 1 ? 'Yorum yap (herkes görecek!)…' : 'Yorum ekle…', 'Add a comment…')}" value="${esc(S.ciVal || '')}"><button data-a="send">${tt('Paylaş', 'Post')}</button></div>`; },
  news(pg) { newsFill(); const c = pg.c || 'all', L = S.news.filter(n => c === 'all' || n.cat === c);
    return statusBar() + hdr('📰 SFT Haber', { noBack: !S.stack.length }) + `<div class="sgChips">${Object.entries(NEWS_CAT).map(([k, v]) => `<button data-a="ncat" data-c="${k}" class="${k === c ? 'on' : ''}">${v[0]} ${tt(v[1], v[2])}</button>`).join('')}</div><div class="sgB" style="margin-top:6px">${L.length ? L.map(n => `<div class="sgNewsC" data-a="nitem" data-i="${S.news.indexOf(n)}"><div class="ic">${(NEWS_CAT[n.cat] || NEWS_CAT.sehir)[0]}</div><div style="flex:1"><b>${esc(n.t)}</b><small>${tt((NEWS_CAT[n.cat] || NEWS_CAT.sehir)[1], (NEWS_CAT[n.cat] || NEWS_CAT.sehir)[2])} · ${ago(n.ts)}</small></div>${n.pid && S.byId.get(n.pid) && S.byId.get(n.pid).img ? `<img src="${S.byId.get(n.pid).img}" alt="">` : ''}</div>`).join('') : `<div class="sgEmpty">${tt('Bu kategoride haber yok', 'No news here')}</div>`}</div>`; },
  nitem(pg) { const n = S.news[pg.i]; if (!n) return PAGES.news({}); const p = n.pid && S.byId.get(n.pid), r = rng(hashStr(n.t)), body = NEWS_BODY[n.cat] || NEWS_BODY.sehir;
    return statusBar() + hdr('📰 SFT Haber') + `<div class="sgB" style="padding:14px"><small style="color:#d32f2f;font-weight:800">${tt((NEWS_CAT[n.cat] || NEWS_CAT.sehir)[1], '')} · ${ago(n.ts)}</small><h2 style="margin:6px 0 10px;font:800 21px system-ui;line-height:1.25">${esc(n.t)}</h2>${p && p.img ? `<img src="${p.img}" style="width:100%;border-radius:10px" alt=""><small style="opacity:.6">📸 @${esc(p.u)}</small>` : ''}<p style="line-height:1.5">${esc(rp(r, body))} ${esc(rp(r, NEWS_BODY.sehir))}</p>${p ? `<button class="sgBtn bl" data-a="post" data-id="${p.id}">📸 ${tt('Fotoğrafı SFTgram\'da gör', 'See it on SFTgram')}</button>` : ''}</div>`; },
  dms() { const L = S.dms; return statusBar() + hdr('💬 ' + tt('Mesajlar', 'Messages')) + `<div class="sgB sgList">${L.length ? L.map(d => `<div data-a="thread" data-h="${esc(d.u)}">${avHtml(d.u)}<div class="tx">${hName(d.u)}<small>${esc((d.msgs[d.msgs.length - 1] || {}).t || '')}</small></div>${d.unread ? '<span class="sgDotN" style="position:static">' + d.unread + '</span>' : ''}</div>`).join('') : `<div class="sgEmpty">${tt('Mesaj yok. Ünlendikçe hayranların ve markalar yazacak ✨', 'No messages. Fans and brands will write as you get famous ✨')}</div>`}</div>`; },
  thread(pg) { const d = dmGet(pg.h), o = d.offer;
    return statusBar() + hdr(`${avHtml(pg.h)} ${esc(pg.h)}`) + `<div class="sgB" style="display:flex;flex-direction:column;padding:8px 0">${d.msgs.map(m => `<div class="sgBub ${m.me ? 'out' : 'in'}">${rich(m.t)}</div>`).join('')}${o && !o.done ? `<div class="sgOffer">💼 <b>${tt('İş birliği teklifi', 'Brand deal')}</b> · ${o.coins} 🪙<div class="row"><button class="sgBtn gr" data-a="offer" data-h="${esc(pg.h)}" data-y="1">✅ ${tt('Kabul et', 'Accept')}</button><button class="sgBtn" data-a="offer" data-h="${esc(pg.h)}" data-y="0">${tt('Reddet', 'Decline')}</button></div></div>` : ''}</div>
      <div class="sgChips">${['😊 Teşekkürler!', '👋 Selam!', 'Tabii, olur!', 'Şu an müsait değilim', '🙏 Sağ ol'].map(c => `<button data-a="dmchip" data-h="${esc(pg.h)}" data-t="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="sgIn"><input id="sgDi" maxlength="140" placeholder="${tt('Mesaj yaz…', 'Message…')}"><button data-a="dmsend" data-h="${esc(pg.h)}">${tt('Gönder', 'Send')}</button></div>`; },
  camera() { return statusBar() + hdr('📷 ' + tt('Kamera', 'Camera')) + `<div class="sgB" style="padding:6px 0"><div class="sgEmpty" style="padding:18px">${tt('Şu an olağanüstü bir şey yapıyorsan (dev, uçmak, meka…) fotoğrafın çok daha fazla beğeni alır!', 'Doing something unreal (giant, flying, mech…) gets way more likes!')}</div><button class="sgBig sgBtn bl" data-a="shot" data-m="view">📸 ${tt('Gördüğünü çek', 'Shoot what you see')}</button><button class="sgBig sgBtn" style="background:linear-gradient(45deg,#fa7e1e,#d62976);color:#fff" data-a="shot" data-m="selfie">🤳 Selfie</button>${S.capBusy ? `<div class="sgEmpty">⏳ ${tt('Çekiliyor…', 'Shooting…')}</div>` : ''}</div>`; },
  editor() { const c = S.cap; if (!c) return PAGES.camera(); const F = [['', tt('Normal', 'Normal')], ['saturate(1.6) contrast(1.08)', tt('Canlı', 'Vivid')], ['sepia(.55) contrast(1.1) brightness(1.05)', tt('Eski', 'Vintage')], ['grayscale(1) contrast(1.2)', tt('S/B', 'B&W')], ['hue-rotate(170deg) saturate(1.8)', 'Neon'], ['brightness(1.12) saturate(1.25) sepia(.18)', tt('Sıcak', 'Warm')], ['brightness(1.05) saturate(.8) hue-rotate(-12deg) contrast(1.05)', tt('Serin', 'Cool')]];
    const sug = c.ev && WOW[c.ev] ? [tt('Bugün biraz farklıyım 😎', 'Feeling different today 😎'), ...WOW[c.ev].cap.slice(0, 2).map(s => s.replace(/@\{me\}/g, ''))] : [tt('Bugün güzel bir gün ☀️', 'Good day ☀️'), tt('Şehrimden selamlar 👋', 'Greetings from my city 👋'), tt('Yeni ben ✨', 'New me ✨')];
    return statusBar() + hdr(tt('Yeni gönderi', 'New post'), { right: `<button data-a="post2" style="color:#0095f6;font:800 15px system-ui;font-size:15px">${tt('Paylaş', 'Share')}</button>` }) + `<div class="sgB"><img class="sgCapImg" src="${c.img}" style="filter:${c.flt || 'none'}" alt=""><div class="sgChips">${F.map(f => `<button data-a="flt" data-f="${esc(f[0])}" class="${(c.flt || '') === f[0] ? 'on' : ''}">${f[1]}</button>`).join('')}</div>
      <div class="sgSrch"><input id="sgCap" maxlength="120" placeholder="${tt('Açıklama yaz…', 'Write a caption…')}" value="${esc(c.cap || '')}"></div><div class="sgChips" style="flex-wrap:wrap">${sug.map(s => `<button data-a="capsug" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div><button class="sgBig sgBtn bl" data-a="post2">📤 ${tt('Paylaş', 'Share')}</button><button class="sgBig sgBtn" data-a="open" data-p="camera">🔁 ${tt('Yeniden çek', 'Retake')}</button></div>`; },
  settings() { const ck = (k, l) => `<label><input type="checkbox" data-a="set" data-k="${k}" ${S.set[k] ? 'checked' : ''}> ${l}</label>`;
    return statusBar() + hdr('⚙️ ' + tt('Ayarlar', 'Settings')) + `<div class="sgB sgSet">${ck('photo', tt('📸 İnsanlar olağanüstü anlarımı çekip paylaşsın', '📸 People photograph and post my unreal moments'))}${ck('ticker', tt('📰 Haberleri ekranda şerit olarak da göster (eski)', '📰 Also show news as an on-screen ticker (old)'))}${ck('badge', tt('🔴 Telefon rozeti (okunmamış sayısı)', '🔴 Phone badge (unread count)'))}
      <label data-a="reset" style="color:#d32f2f;cursor:pointer">🗑️ ${tt('Telefonu sıfırla (gönderiler, bildirimler, mesajlar)', 'Reset phone (posts, notifications, messages)')}</label><div class="sgEmpty" style="padding:16px;text-align:left">${tt('Telefon: U tuşu ya da 📱 düğmesi · Esc: geri', 'Phone: U key or 📱 button · Esc: back')}</div></div>`; },
};
function trendList(n) { const now0 = now(), L = Object.entries(S.tags).map(([t, e]) => [t, e.n * (now0 - e.ts < 6e5 ? 3 : 1)]).sort((a, b) => b[1] - a[1]).slice(0, n);
  const ev = ['SFTKent', 'KahveSaati', 'GünBatımı', 'KediSevenler', 'PizzaGünü', 'SporMotivasyonu']; for (const t of ev) if (L.length < n && !L.some(x => x[0] === t)) L.push([t, RI(900, 9000)]);
  return L.map(([t, v], i) => `<div class="sgTrend" data-a="tag" data-t="${esc(t)}"><span><small>${i + 1} · ${tt('Gündemde', 'Trending')}</small><br><b>#${esc(t)}</b></span><small>${fmt(v)} ${tt('gönderi', 'posts')}</small></div>`).join(''); }

/* ---------- eylemler ---------- */
let tapT = 0, tapId = 0;
PH0.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || !PH0.contains(el)) return; const a = el.dataset.a, id = +el.dataset.id, p = id ? S.byId.get(id) : null;
  switch (a) {
    case 'close': close(); break; case 'back': back(); break; case 'home': S.page = { p: 'home' }; S.stack = []; render(true); break; case 'nop': break;
    case 'open': { const P = el.dataset.p; if (P === 'carry') { close(); setTimeout(() => { try { window.__meka && __meka.carryUI(); } catch (er) {} }, 30); break; } if (P === 'city') { close(); setTimeout(() => { try { G.cyMenuOpen('phone'); } catch (er) {} }, 30); break; } go({ p: P === 'gram' ? 'feed' : P }); break; }
    case 'tab': { const t = el.dataset.t; S.stack = []; S.page = { p: t === 'camera' ? 'camera' : t }; if (t === 'camera') S.stack.push({ p: 'feed' }); render(true); break; }
    case 'user': go({ p: 'user', h: el.dataset.h }); break;
    case 'tag': go({ p: 'tag', t: el.dataset.t }); break;
    case 'post': if (p) go({ p: 'post', id }); break;
    case 'cmts': if (p) { S.replyTo = null; S.ciVal = ''; go({ p: 'comments', id }); } break;
    case 'img': { const t = performance.now(); if (tapId === id && t - tapT < 320) { if (p && !p.liked) like(p, el.closest('.sgPost')); const h = el.querySelector('.sgHeart'); if (h) { h.classList.add('pop'); setTimeout(() => h.classList.remove('pop'), 600); } tapT = 0; } else { tapT = t; tapId = id; } break; }
    case 'like': if (p) like(p, el.closest('.sgPost'), true); break;
    case 'save': if (p) { p.saved = !p.saved; el.textContent = p.saved ? '🔖' : '📑'; toastIn(p.saved ? tt('🔖 Kaydedildi', '🔖 Saved') : tt('Kayıttan çıkarıldı', 'Removed')); save(); } break;
    case 'share': if (p) { toastIn(tt('📤 Hikâyende paylaştın', '📤 Shared to your story')); p.likes += RI(0, 3 + tier() * 20); if (tier() >= 1) bumpTag((p.tags || ['SFTKent'])[0], RI(20, 300)); } break;
    case 'follow': { const h = el.dataset.h; if (S.fol.has(h)) S.fol.delete(h); else { S.fol.add(h); const k = tier(); if (k >= 1) setTimeout(() => { dmIn(h, pick(['Beni takip ettin!!! 😭 Çerçeveletip asacağım', 'Ünlü biri beni takip etti, bugün bayram 🎉', 'Teşekkürler!! Ben de seni yıllardır takip ediyorum 😄'])); notif('👤', tt(`@${h} seni geri takip etti`, `@${h} followed you back`), { h }); }, RI(1500, 4000)); } save(); render(); break; }
    case 'dm': go({ p: 'thread', h: el.dataset.h }); break; case 'thread': go({ p: 'thread', h: el.dataset.h }); break;
    case 'metab': S.page.tab = el.dataset.t; render(); break;
    case 'col': S.me.col = el.dataset.c; render(); break;
    case 'saveProf': { const h = ascii($('sgEh').value || '').slice(0, 18); if (h) S.me.h = h; S.me.bio = ($('sgEb').value || '').slice(0, 80); save(); toastIn('✅'); back(); break; }
    case 'story': openStory(+el.dataset.i); break;
    case 'reply': S.replyTo = +el.dataset.i; S.ciVal = '@' + el.dataset.h + ' '; render(); setTimeout(() => { const i = $('sgCi'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); break;
    case 'chip': { const i = $('sgCi'); if (i) { i.value = (i.value ? i.value + ' ' : '') + el.dataset.t; S.ciVal = i.value; i.focus(); } break; }
    case 'send': sendComment(); break;
    case 'clike': { const pp = S.byId.get(S.page.id); if (!pp) break; const c = el.dataset.j !== '' ? pp.cm[+el.dataset.i].rep[+el.dataset.j] : pp.cm[+el.dataset.i]; if (!c) break; c.liked = !c.liked; c.likes = Math.max(0, (c.likes || 0) + (c.liked ? 1 : -1)); el.textContent = c.liked ? '❤️' : '🤍'; if (c.liked && !c.me && tier() >= 1 && Math.random() < .6) setTimeout(() => notif('😱', tt(`@${c.u}: Ünlü biri yorumumu beğendi!!`, `@${c.u}: A celebrity liked my comment!!`), { h: c.u }), 1500); break; }
    case 'ncat': S.page.c = el.dataset.c; render(true); break;
    case 'nitem': go({ p: 'nitem', i: +el.dataset.i }); break;
    case 'dmchip': sendDm(el.dataset.h, el.dataset.t); break;
    case 'dmsend': { const i = $('sgDi'); if (i && i.value.trim()) sendDm(el.dataset.h, i.value.trim()); break; }
    case 'offer': offer(el.dataset.h, el.dataset.y === '1'); break;
    case 'shot': capture(el.dataset.m); break;
    case 'flt': if (S.cap) { S.cap.flt = el.dataset.f; S.cap.cap = ($('sgCap') || {}).value || S.cap.cap; render(); } break;
    case 'capsug': { const i = $('sgCap'); if (i) { i.value = el.dataset.t; if (S.cap) S.cap.cap = i.value; } break; }
    case 'post2': publish(); break;
    case 'set': S.set[el.dataset.k] = el.checked; save(); break;
    case 'reset': if (el.dataset.sure) { localStorage.removeItem('sftSosyal'); S.posts = S.posts.filter(q => !q.me && !q.tag); S.byId = new Map(S.posts.map(q => [q.id, q])); S.notif = []; S.dms = []; S.news = []; toastIn('🗑️'); render(); } else { el.dataset.sure = '1'; el.textContent = tt('⚠️ Emin misin? Tekrar dokun', '⚠️ Sure? Tap again'); } break;
  }
});
PH0.addEventListener('input', e => { if (e.target.id === 'sgQ') { const v = e.target.value; S.page.q = v; clearTimeout(S.qT); S.qT = setTimeout(() => { const pos = v.length; render(true); const i = $('sgQ'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 350); } else if (e.target.id === 'sgCi') S.ciVal = e.target.value; else if (e.target.id === 'sgCap' && S.cap) S.cap.cap = e.target.value; });
PH0.addEventListener('keydown', e => { if (e.key === 'Enter') { if (e.target.id === 'sgCi') sendComment(); else if (e.target.id === 'sgDi' && e.target.value.trim()) sendDm(S.page.h, e.target.value.trim()); } });
function like(p, card, toggle) {
  if (toggle && p.liked) { p.liked = false; p.likes = Math.max(0, p.likes - 1); } else if (!p.liked) { p.liked = true; p.likes++; const k = tier();
    if (!p.me && k >= 1 && Math.random() < .35 + k * .12) setTimeout(() => { const u = p.u; p.cm.push({ u, t: pick(k >= 2 ? [`@${S.me.h} GÖNDERİMİ BEĞENDİ 😭😭`, `@${S.me.h} beğendi, ekran görüntüsü aldım!!`, 'Bugün hayatımın en güzel günü ✨'] : [`@${S.me.h} beğendi! 😮`, 'Teşekkürler 😊']), likes: RI(3, 50) * (k + 1), ts: now(), rep: [] }); p.likes += RI(10, 80) * k * k; notif('😱', tt(`@${u}: ünlü biri gönderimi beğendi!`, `@${u}: a celebrity liked my post!`), { pid: p.id }); if (k >= 3 && Math.random() < .3) newsAdd(tt(`🌟 @${S.me.h}, @${u} adlı kullanıcının gönderisini beğendi; o hesap bir gecede ünlendi`, `🌟 @${S.me.h} liked @${u}'s post`), { cat: 'un' }); }, RI(1200, 4000)); }
  if (card) { const b = card.querySelector('[data-a="like"]'); if (b) { b.textContent = p.liked ? '❤️' : '🤍'; b.classList.toggle('on', p.liked); } const l = card.querySelector('[data-lk]'); if (l) l.textContent = fmt(p.likes) + ' ' + tt('beğeni', 'likes'); }
  if (p.me || p.tag) save();
}
function sendComment() {
  const i = $('sgCi'), p = S.byId.get(S.page && S.page.id); if (!i || !p) return; const t = i.value.trim(); if (!t) return;
  const c = { u: S.me.h, t, likes: 0, ts: now(), me: true, rep: [] }, ri = S.replyTo; if (ri != null && p.cm[ri]) p.cm[ri].rep.push(c); else p.cm.push(c); S.replyTo = null; S.ciVal = ''; render(); const b = PH0.querySelector('.sgB'); if (b) b.scrollTop = 1e6;
  react(p, c); if (p.me || p.tag) save();
}
function react(p, c) {   // yoruma tepki: ünlendikçe büyür
  const k = tier(), author = p.me ? null : p.u, fans = () => pick(NPCH.filter(h => h !== p.u));
  const rep = (u, t, dl) => setTimeout(() => { c.rep = c.rep || []; c.rep.push({ u, t, likes: RI(0, 6) * Math.max(1, k * 10), ts: now(), rep: [] }); if (S.open && S.page && S.page.p === 'comments' && S.page.id === p.id) { const v = ($('sgCi') || {}).value; render(); const i = $('sgCi'); if (i && v) i.value = v; } else notif('💬', tt(`@${u} yorumuna yanıt verdi: ${t}`, `@${u} replied: ${t}`), { pid: p.id }); }, dl);
  const likeUp = (n) => { let left = 5; const f = () => { c.likes += Math.round(n / 5 * R(.6, 1.4)); if (--left > 0) setTimeout(f, R(900, 2200)); }; setTimeout(f, R(800, 1500)); };
  if (k < 0) { if (author && Math.random() < .45) rep(author, pick(['Teşekkürler 😊', '😄', 'Sağ ol!']), RI(2500, 6000)); likeUp(RI(0, 4)); return; }
  if (k === 0) { if (author) rep(author, pick(['Teşekkürler! Seni bir yerden tanıyorum sanki 🤔', 'Vay, sen misin? 😮', 'Çok sağ ol!! 😊']), RI(1500, 4000)); likeUp(RI(5, 40)); return; }
  if (author) rep(author, pick(k >= 2 ? [`AMAN TANRIM @${S.me.h} YORUM YAPTI 😭😭`, 'Bu yorumu çerçeveletip asacağım 🖼️', 'Bugün hayatımın en güzel günü ✨', 'ŞAKA MI BU?! Herkes görsün!!'] : ['Şehrin yıldızı yorum yapmış!! ⭐', 'Ekran görüntüsü aldım 📸', 'Çok teşekkür ederim!! 😍']), RI(1200, 3000));
  const nOthers = k >= 3 ? 4 : k >= 2 ? 3 : 1; for (let i = 0; i < nOthers; i++) rep(fans(), pick(k >= 2 ? ['İMZA LÜTFEN ✍️', `@${S.me.h} merhaba ben de buradayım!!`, 'Kıskandım 😩', 'Ünlü biri yorum yapmış diye geldim 👀', 'Beni de fark et 🙏', 'Efsane burada!!'] : ['O gerçekten o mu??', 'Beni de takip et 🙏', 'Vay be!']), RI(2500, 9000));
  likeUp([0, 0, 120, 2500, 30000, 200000][k + 1] * R(.5, 1.5));
  if (author && k >= 2) { const u = user(author); u.fol += RI(100, 2000) * k; }
  if (k >= 3 && Math.random() < .5) setTimeout(() => newsAdd(tt(`🌟 @${S.me.h} bir hayranının gönderisine yorum yaptı, hayranı sevinçten havalara uçtu`, `🌟 @${S.me.h} commented on a fan's post`), { cat: 'un', pid: p.id }), RI(4000, 8000));
}
function sendDm(h, t) { const d = dmGet(h); d.msgs.push({ me: true, t, ts: now() }); d.ts = now(); save(); render(); setTimeout(() => { const off = d.offer && !d.offer.done; dmIn(h, h === 'polis_sft' ? pick(['Anlaşıldı 🙂 Güvenli günler.', 'Kapımız her zaman açık 👮']) : off ? tt('Teklifimizi kabul edersen çok seviniriz 🙏', 'We\'d love it if you accept 🙏') : SPECIAL[h] ? pick(['Teşekkürler! 🙌', 'Harika, görüşmek üzere!']) : pick(FAN_RE)); }, RI(1500, 4500)); }
function offer(h, yes) {
  const d = dmGet(h), o = d.offer; if (!o || o.done) return; o.done = true;
  if (yes) { try { G.progAdd(o.coins, null, 'reklam'); } catch (e) {} d.msgs.push({ me: true, t: tt('Kabul ediyorum! 🤝', 'Deal! 🤝'), ts: now() }); d.msgs.push({ me: false, t: tt(`Harika!! ${o.coins} 🪙 hesabına yattı. Paylaşımını yaptık, seni etiketledik 🙌`, `Awesome!! ${o.coins} 🪙 sent.`), ts: now() });
    const p = addPost({ u: S.me.h, me: true, img: art(o.kind, RI(1, 1e9)), kind: o.kind, cap: tt(`@${h} ile iş birliği 🤝 Herkes denesin!`, `Collab with @${h} 🤝`), tags: ['İşBirliği', 'Reklam'], likes: 0, ts: now(), cm: [] }); p.gr = { t: 0, dur: R(60, 120), from: 0, to: Math.round(FAME().v * R(.02, .06) + 30), cr: .15, kind: 'mine', fol: Math.round(FAME().v * .003 + 20) }; }
  else d.msgs.push({ me: true, t: tt('Teşekkürler ama şimdilik hayır 🙏', 'Thanks, but no for now 🙏'), ts: now() });
  save(); render();
}

/* ---------- 📷 kamera ---------- */
function capture(mode) { S.capBusy = true; S.capReq = { mode, t: performance.now() }; render(); setTimeout(() => { if (S.capReq) doCapture(); }, 450); }
function doCapture() {
  const q = S.capReq; S.capReq = null; S.capBusy = false; if (!q) return; const P = G.player.position, w = wowState(); let img = null;
  if (q.mode === 'selfie') { const ch = G.charHolder; const d = new T.Vector3(); try { ch.getWorldDirection(d); } catch (e) { d.set(0, 0, 1); } d.y = 0; if (d.lengthSq() < .01) d.set(0, 0, 1); d.normalize();
    let s = 1, at = P.clone().setY(P.y + 1.45); try { const M = window.__meka && __meka.on() && __meka.pilot(); if (M && M.H) { s = M.H / 1.85; at = M.pos.clone().setY(M.pos.y + M.H * .8); } else if (G.giant) { s = Math.max(1, G.giantS || 1); at = P.clone().setY(P.y + 1.45 * s); } } catch (e) {}
    const side = new T.Vector3(-d.z, 0, d.x), from = at.clone().addScaledVector(d, 1.9 * s).addScaledVector(side, .35 * s).add(new T.Vector3(0, .25 * s, 0)); img = shoot(from, at.clone().addScaledVector(side, .12 * s), 58); }
  else { const c = G.camera; if (c) { const look = new T.Vector3(); c.getWorldDirection(look); img = shoot(c.position.clone(), c.position.clone().add(look.multiplyScalar(10)), c.fov || 60); } }
  if (!img) { toastIn(tt('📷 Çekilemedi, tekrar dene', '📷 Failed, try again')); render(); return; }
  S.cap = { img, flt: '', cap: '', ev: w && w.k !== 'fan' ? w.k : null }; if (S.open) { S.page = { p: 'editor' }; render(true); }
}
function publish() {
  const c = S.cap; if (!c) return; c.cap = (($('sgCap') || {}).value || c.cap || '').trim(); const F = FAME().v, W = c.ev ? WOW[c.ev] : null;
  const tags = (c.cap.match(/#[\wçğıöşüÇĞİÖŞÜ]+/g) || []).map(t => t.slice(1)); const cap = c.cap.replace(/#[\wçğıöşüÇĞİÖŞÜ]+/g, '').trim() || '📸';
  const p = addPost({ u: S.me.h, me: true, img: c.img, flt: c.flt, kind: c.ev ? 'mine' : 'selfie', ev: c.ev, cap, tags: tags.concat(W ? W.tags : ['SFTKent']).slice(0, 4), likes: 0, ts: now(), cm: [], loc: inCity() ? '📍 SFT Kent' : '' });
  const mult = W ? W.w * 2.2 : 1; p.gr = { t: 0, dur: R(70, 150), from: 0, to: Math.round((RI(4, 25) + F * R(.012, .04) * mult) * (c.flt ? 1.1 : 1)), cr: W ? .3 : .12, kind: 'mine', fol: Math.round((RI(2, 12) + F * .002 * mult) * (W ? 4 : 1)) };
  S.cap = null; save(); S.stack = []; S.page = { p: 'me' }; render(true); toastIn(tt('✅ Paylaşıldı! Beğeniler geliyor…', '✅ Posted! Likes incoming…'));
}

/* ---------- 📖 hikâyeler ---------- */
let stI = 0, stTm = 0, stT0 = 0;
function openStory(i) { stopStory(); let v = $('sgStoryV'); if (!v) { PH0.insertAdjacentHTML('beforeend', '<div id="sgStoryV"></div>'); v = $('sgStoryV'); } stI = i; showStory(); }
function showStory() { const v = $('sgStoryV'), s = S.stories && S.stories[stI]; if (!v || !s) { stopStory(); return; } s.seen = true; if (!s.img) { const u = user(s.h), th = THEMES[u.theme]; s.img = art(th ? pick(th.k) : 'sunset', RI(1, 1e9)); s.ts = now() - R(6e5, 7e7); }
  v.innerHTML = `<div class="bars">${S.stories.map((x, j) => `<i><b style="width:${j < stI ? 100 : 0}%"></b></i>`).join('')}</div><div class="hd">${avHtml(s.h)}<b>${esc(s.h)}</b> <small style="opacity:.7">${ago(s.ts)}</small><button data-a="stx">✕</button></div><div class="im"><img src="${s.img}" alt=""></div><div style="display:flex;gap:8px;padding:10px"><input id="sgSi" placeholder="${tt('Mesaj gönder…', 'Send message…')}" style="flex:1;border:1px solid #666;background:none;color:#fff;border-radius:20px;padding:9px 14px"><button data-a="stlike" style="font-size:24px">🤍</button></div>`;
  v.classList.add('on'); stT0 = performance.now(); const bar = v.querySelectorAll('.bars b')[stI];
  clearInterval(stTm); stTm = setInterval(() => { const k = (performance.now() - stT0) / 4500; if (bar) bar.style.width = Math.min(100, k * 100) + '%'; if (k >= 1 && document.activeElement !== $('sgSi')) { stI++; if (stI >= S.stories.length) stopStory(); else showStory(); } }, 60);
  v.onclick = e => { e.stopPropagation(); const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'stx') { stopStory(); return; } if (a && a.dataset.a === 'stlike') { a.textContent = '❤️'; return; } if (e.target.closest('input')) return; const x = e.clientX - v.getBoundingClientRect().left; stI += x < v.clientWidth / 3 ? -1 : 1; if (stI < 0) stI = 0; if (stI >= S.stories.length) stopStory(); else showStory(); };
  const si = $('sgSi'); si.onkeydown = e => { if (e.key === 'Enter' && si.value.trim()) { const h = s.h, t = si.value.trim(); si.value = ''; const d = dmGet(h); d.msgs.push({ me: true, t, ts: now() }); setTimeout(() => dmIn(h, pick(tier() >= 1 ? FAN_RE : ['Teşekkürler 😊', '😄'])), RI(2000, 5000)); toastIn(tt('💬 Gönderildi', '💬 Sent')); stT0 = performance.now(); } };
}
function stopStory() { clearInterval(stTm); const v = $('sgStoryV'); if (v) v.classList.remove('on'); if (S.open && S.page && S.page.p === 'feed') { PH0.querySelectorAll('.sgStory[data-i]').forEach(el => { const s = S.stories[+el.dataset.i]; if (s && s.seen) el.classList.add('seen'); }); } }

/* ---------- ⌨️ klavye ---------- */
addEventListener('keydown', e => {
  if (!S.open) return; const typing = e.target && /INPUT|TEXTAREA/.test(e.target.tagName);
  if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if ($('sgStoryV') && $('sgStoryV').classList.contains('on')) stopStory(); else back(); return; }
  if (e.code === 'KeyU' && !typing) { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
  e.stopImmediatePropagation();
}, true);
addEventListener('keyup', e => { if (S.open) e.stopImmediatePropagation(); }, true);

/* ---------- 🤳 telefona bakma pozu ---------- */
function hookPose() { const r = G.playerRig; if (!r || (r.post && r.post.__tags && r.post.__tags.has('sg'))) return; const orig = r.post; const f = function (rr, dt, o) { if (orig) orig.call(this, rr, dt, o); if (rr === G.playerRig) try { phonePose(rr); } catch (e) {} }; f.__tags = new Set([...((orig && orig.__tags) || []), 'sg']); r.post = f; }
function phonePose(r) {
  const on = S.open && !G.giant && !G.flyingNow && !(G.RIDE && G.RIDE.on) && !(window.__meka && __meka.on()) && !(window.__polis && (__polis.W.cine || __polis.W.esc));
  if (!S.pm) { S.pm = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(.075, .14, .012), new T.MeshStandardMaterial({ color: 0x111111, roughness: .3, metalness: .5 })), s = new T.Mesh(new T.PlaneGeometry(.065, .125), new T.MeshBasicMaterial({ color: 0x7fb8ff })); s.position.z = .007; S.pm.add(b, s); S.pm.position.set(0, -.36, .05); S.pm.rotation.x = -1.2; }
  if (S.pm.parent !== r.armR.el) r.armR.el.add(S.pm); S.pm.visible = on; if (!on) return;
  r.armR.sh.rotation.set(-.95, 0, .28); r.armR.el.rotation.x = -1.85; r.armL.sh.rotation.set(-.55, 0, -.25); r.armL.el.rotation.x = -1.6; if (r.neck) r.neck.rotation.x = .45;
}

/* ---------- döngü ---------- */
let liveT = 0, tierT = 0;
function liveTick(dt) {
  if ((liveT -= dt) > 0) return; liveT = .6; if (!S.page) return;
  if (['feed', 'post', 'user', 'me'].includes(S.page.p)) PH0.querySelectorAll('[data-lk]').forEach(el => { const p = S.byId.get(+el.dataset.lk); if (p && p.gr) el.textContent = fmt(p.likes) + ' ' + tt('beğeni', 'likes'); });
  if (S.dirty && S.page.p === 'feed') { const b = PH0.querySelector('.sgB'); if (b && b.scrollTop < 40) { S.dirty = false; render(true); } }
  if (S.page.p === 'comments') { const p = S.byId.get(S.page.id); if (p && p.gr && p.cm.length !== S.cmN) { S.cmN = p.cm.length; } }
}
function tick(dt, ic) {
  if (!dt) return; hookPose();
  if (S.capReq) doCapture();
  try { if (ic && S.set.photo) { for (const j of PH.list.slice()) photoStep(j, dt); PH.cd -= dt; PH.cityT -= dt;
      if (PH.cd <= 0 && !PH.list.length) { PH.cd = 2.5; const w = wowState(); if (w && now() - (PH.last[w.k] || 0) > (w.k === 'fan' ? [0, 120, 80, 55, 40, 30][tier() + 1] * 1e3 : 32e3) && (w.k !== 'fan' || Math.random() < .5)) { if (startPhoto(w)) { PH.last[w.k] = now(); PH.cd = 12; } else PH.last[w.k] = now() - 20e3; } }
      if (PH.cityT <= 0) { PH.cityT = R(70, 130); cityPhoto(); } }
    else if (PH.list.length) for (const j of PH.list.slice()) photoEnd(j); } catch (e) { console.warn('sosyal foto', e); }
  try { growTick(dt); dmTick(dt); } catch (e) { console.warn('sosyal', e); }
  if ((tierT -= dt) <= 0) { tierT = 2; tierCheck(); }
  if (S.open) { if (G.giant) close(); else liveTick(dt); }
  badgeTick(dt);
}
(window.__sx = window.__sx || []).push({ tick });
window.__sosyal = {
  S, open, close, toggle: () => S.open ? close() : open(), ui: () => S.open, ticker: () => !!S.set.ticker, fame: fameAdd, notif,
  news: t => newsAdd(t), dot: () => { const u = unread().all; return S.set.badge && u > 0 ? `<i class="sgDot">${u > 9 ? '9+' : u}</i>` : ''; },
  lovePost(text, likes, big) { const m = /^@([\w.]+):\s*(.*)$/.exec(String(text)); const h = m ? m[1] : pick(NPCH), s = m ? m[2] : String(text); const p = addPost({ u: h, img: art('love', RI(1, 1e9), { s }), kind: 'love', cap: s, tags: (s.match(/#[\wçğıöşü]+/gi) || []).map(t => t.slice(1)).concat(['SFTKent']).slice(0, 3), likes: Math.round((likes || 1) * 1000 * R(.8, 1.2)), ts: now(), cm: [] }); p.cap = p.cap.replace(/#[\wçğıöşü]+/gi, '').trim(); p.gr = { t: 0, dur: 90, from: p.likes, to: Math.round(p.likes * R(1.5, 3) + (big ? 2000 : 100)), cr: .1, kind: 'love' }; if (s.includes(S.me.h)) p.tag = true; },
  async wanted() {   // 🚨 polis "aranıyor" afişi: son etiketli fotoğrafınla
    const src = (S.posts.find(p => p.tag && p.img) || {}).img; const [c, g] = cnv(); fillBg(g, ['#f3e2b3', '#e8cf8f']); g.strokeStyle = '#5d4037'; g.lineWidth = 8; g.strokeRect(10, 10, W0 - 20, H0 - 20); txt(g, tt('ARANIYOR', 'WANTED'), 160, 54, 44, '#3e2723');
    if (src) await new Promise(res => { const im = new Image(); im.onload = () => { g.drawImage(im, 60, 92, 200, 210); res(); }; im.onerror = res; im.src = src; }); else { g.fillStyle = '#d7ccc8'; g.fillRect(60, 92, 200, 210); txt(g, '?', 160, 197, 90, '#5d4037'); }
    g.strokeStyle = '#3e2723'; g.lineWidth = 4; g.strokeRect(60, 92, 200, 210); txt(g, '@' + S.me.h, 160, 324, 20, '#3e2723'); txt(g, tt('Ödül: 5.000 🪙 · Dikkat: çok hızlı koşuyor!', 'Reward: 5,000 🪙 · Careful: runs fast!'), 160, 356, 13, '#4e342e', 'center', 700);
    const p = addPost({ u: 'polis_sft', img: c.toDataURL('image/jpeg', .8), kind: 'card', cap: tt(`⚠️ Bu kişiyi gören karakola haber versin. Korkmayın, sadece çok hızlı. @${S.me.h}`, `⚠️ If you see this person, tell the station. @${S.me.h}`), tags: ['Aranıyor', 'SFTPolis'], likes: RI(2000, 9000), ts: now(), cm: [], tag: true });
    p.gr = { t: 0, dur: 120, from: p.likes, to: Math.round(p.likes * 4 + FAME().v * .05), cr: .4, kind: 'real' }; notif('🚨', tt('@polis_sft seni bir "Aranıyor" afişinde etiketledi', '@polis_sft tagged you in a WANTED poster'), { pid: p.id }); save(); },
};
})(window.__sftG);

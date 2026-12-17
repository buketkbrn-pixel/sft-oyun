/* 🦶 S.F.T · Dev Simülatörü (devsim.js) — admin → 🦶. Dört hikâye, hepsi dev olarak yaşanır; insanlar hep önceden kaçar, kimse ezilmez.
   1) 🌄 Nazik Dev (şehir) · 2) 🏔️ Devler Vadisi (boş arazide devler köyü) · 3) 🌱 Her Gün Büyüyen Dev (şehir → çöl → Miami → Ankara → buzul → şehir)
   4) 👨‍👩‍👧 Dev Ailem (şehirde yetişkin bir devin hayatı: taşınma, dev iş, düğün, bebek, park, şehir devlere uyum, yaşlılık).
   Her bölüm: kısa sinematik giriş (sinema şeritleri + yazı + dönen kamera), haritada parlayan hedef, ok ve mesafe; hedefe varınca küçük sahne ve etki. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => (G.adT ? G.adT(s) : s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI, TAU = PI * 2;
const say = (t, d = 2.4) => { try { G.showMsg(t, d); } catch (e) {} }, snd = (k, o) => { try { G.play(k, o); } catch (e) {} };
const DS = { on: false, s: null, ci: 0, si: 0, ph: 'off', t: 0, g: null, mk: null, props: [], npc: [], cap: null, carry: [], look: new T.Vector3(), cam: false, sv: (() => { try { return JSON.parse(localStorage.getItem('sftDevSim') || '{}'); } catch (e) { return {}; } })(), size0: null };
const save = () => { try { localStorage.setItem('sftDevSim', JSON.stringify(DS.sv)); } catch (e) {} };
/* ---------- 📖 hikâyeler (konumlar bölge merkezine göre, metre) ---------- */
const ST = {
  nazik: { ic: '🌄', ad: 'Nazik Dev', d: 'Bir sabah 40 metre boyunda uyanırsın. Şehre dost olduğunu kanıtla.', ch: [
    { a: 'city', sz: 18, sp: [0, -250], t: 'Uyanış', cap: ['Bir sabah gözlerini açtın…', 'Tavan çok alçaktı. Hayır — sen çok büyüktün!', 'Binadakiler çoktan dışarı kaçmıştı. Kimse yaralanmadı.'], g: [{ at: [35, 35], r: 40, l: '🏛️ Meydana git — herkes seni görsün', fx: 'crowd', done: 'İnsanlar uzaktan bakıyor… korkmuşlar.' }] },
    { a: 'city', sz: 18, sp: [0, 120], t: 'Megafonlu Başkan', cap: ['Belediye başkanı megafonla sesleniyor:', '"Ey dev! Bize zarar verecek misin?"', 'Ona dost olduğunu göstermelisin.'], g: [{ at: [70, -35], r: 36, l: '📣 Başkanın yanına diz çök', fx: 'mayor', done: '"Peki… sana bir şans veriyoruz!" dedi başkan.' }] },
    { a: 'city', sz: 18, sp: [70, -140], t: 'Dev Açlık', cap: ['Karnın gurulduyor. Bütün şehir duydu!', 'Pazarcılar bir kamyon dolusu döner hazırladı.'], g: [{ at: [-140, -35], r: 36, l: '🌯 Döner kamyonuna git ve ye', fx: 'eat', done: 'Kamyon dolusu döner! Şehir alkışlıyor 👏' }] },
    { a: 'city', sz: 18, sp: [280, 60], t: 'Stadyumda Uyku', cap: ['Gece oldu. Hiçbir ev sana yetmez.', 'Stadyumun çimleri yumuşacık görünüyor…'], g: [{ at: [580, 180], r: 50, l: '🏟️ Stadyuma git ve uyu', fx: 'sleep', done: 'Günaydın! Çocuklar stadyumun kenarında sana el sallıyor.' }] },
    { a: 'city', sz: 18, sp: [210, -150], t: 'Sıkışan Otobüs', cap: ['Çöken bir köprünün kenarında otobüs asılı kaldı!', 'Yolcular çoktan inmiş ama otobüs düşmek üzere.'], g: [{ at: [440, -150], r: 36, l: '🚌 Otobüsü güvenli yere kaldır', fx: 'bus', done: 'Otobüs kurtuldu! Şoför sana teşekkür ediyor.' }] },
    { a: 'city', sz: 18, sp: [-300, 60], t: 'Gökdelendeki Kedi', cap: ['Bir kedi gökdelenin tepesinde mahsur kaldı.', 'İtfaiye merdiveni yetişmiyor… ama senin boyun yetişir!'], g: [{ at: [-440, 150], r: 38, l: '🐱 Kediyi kurtar', fx: 'cat', done: 'Kedi sahibine kavuştu. "Miyav!"' }] },
    { a: 'city', sz: 18, sp: [280, -280], t: 'Yangın', cap: ['Bir depoda yangın çıktı!', 'İçeride kimse yok, ama alevler büyüyor.'], g: [{ at: [560, -400], r: 44, l: '🔥 Yangını üfleyerek söndür', fx: 'fire', done: 'Tek nefeste söndü! İtfaiyeciler şapka çıkarıyor.' }] },
    { a: 'city', sz: 18, sp: [0, -200], t: 'Senin Festivalin', cap: ['Şehir senin için bir festival düzenledi!', 'Pankartlarda kocaman yazı: "TEŞEKKÜRLER NAZİK DEV!"'], g: [{ at: [35, 35], r: 45, l: '🎉 Meydandaki festivale katıl', fx: 'party', done: 'Havai fişekler! Bu şehir artık senin de evin.' }] },
    { a: 'city', sz: 18, sp: [-280, 0], env: ['riverW', 'storm'], t: 'Fırtına ve Baraj', cap: ['Kara bulutlar… dev bir fırtına geliyor.', 'Nehir taşarsa mahalleler sular altında kalacak.', 'Üç dev kaya bul ve nehrin ağzına baraj kur!'], g: [{ at: [-380, 330], r: 32, l: '🪨 1. kayayı al', fx: 'rock' }, { at: [-420, -330], r: 32, l: '🪨 2. kayayı al', fx: 'rock' }, { at: [-200, -430], r: 32, l: '🪨 3. kayayı al', fx: 'rock' }, { at: [-560, 0], r: 50, l: '🌊 Kayaları nehrin ağzına koy', fx: 'dam', done: 'Baraj tuttu! Şehir kurtuldu 🌈' }] },
    { a: 'city', sz: 18, sp: [0, -200], t: 'Seçim', cap: ['Bilim insanları bir çare buldu.', '"İstersen seni eski boyuna döndürebiliriz…"', 'Ya da… şehrin nazik devi olarak kalabilirsin.'], g: [{ at: [35, 35], r: 45, l: '🧪 Bilim insanlarının yanına git', fx: 'choice', ch: [['🧍 Normal boyuma dön', 'Eski boyuna döndün. Ama şehir seni hiç unutmayacak 💛'], ['🦶 Nazik dev olarak kal', 'Şehrin nazik devi oldun! Her sabah çocuklar sana el sallayacak 🌄']] }] },
  ] },
  vadi: { ic: '🏔️', ad: 'Devler Vadisi', d: 'Dağların ardındaki devler köyünde genç bir devsin.', ch: [
    { a: 'blank', sz: 12, sp: [0, -150], env: ['valley'], t: 'Köyde Uyanış', cap: ['Dağların ardında, bulutların altında bir vadi…', 'Burası devlerin köyü. Sen de genç bir devsin.', 'Bilge Dede seni çağırıyor.'], g: [{ at: [0, 80], r: 30, l: '👴 Bilge Dede\'nin yanına git', fx: 'elder', done: '"Büyüdün artık. Kendi evini kurma vakti!"' }] },
    { a: 'blank', sz: 12, sp: [0, 40], env: ['valley'], t: 'Kendi Evin', cap: ['Dev evleri dev taşlardan yapılır.', 'Üç kaya taşı ve evin hazır!'], g: [{ at: [-250, 20], r: 26, l: '🪨 1. kayayı al', fx: 'rock' }, { at: [-300, 160], r: 26, l: '🪨 2. kayayı al', fx: 'rock' }, { at: [-160, 300], r: 26, l: '🪨 3. kayayı al', fx: 'rock' }, { at: [120, 140], r: 34, l: '🏠 Ev yerine taşları koy', fx: 'house', done: 'Evin yükseldi! Bacadan dev bir duman çıkıyor 🏠' }] },
    { a: 'blank', sz: 12, sp: [120, 60], env: ['valley'], t: 'Dev Karpuzlar', cap: ['Kış gelmeden tarlayı ekmelisin.', 'Dev karpuzlar dev suya ihtiyaç duyar.'], g: [{ at: [260, -160], r: 26, l: '🍉 1. karpuzu sula', fx: 'melon' }, { at: [320, -110], r: 26, l: '🍉 2. karpuzu sula', fx: 'melon' }, { at: [210, -110], r: 26, l: '🍉 3. karpuzu sula', fx: 'melon', done: 'Karpuzlar ev büyüklüğünde oldu! 🍉' }] },
    { a: 'city', sz: 12, sp: [560, -40], env: ['night'], t: 'İnsanların Şehri', cap: ['Merak sana galip geldi…', 'Gece, parmak uçlarında insanların şehrine indin.', 'Bir çatıda küçük bir ışık yanıp sönüyor: bir mucit!'], g: [{ at: [360, -40], r: 34, l: '💡 Mucidin çatısına git', fx: 'inventor', done: 'Mucit Mira: "Vay! Gerçek bir dev! Korkma, ben de meraklıyım."' }] },
    { a: 'blank', sz: 12, sp: [0, 160], env: ['valley'], dry: true, t: 'Kuruyan Nehir', cap: ['Köye döndüğünde bir şey yanlıştı…', 'Nehir kurumuş! Karpuzlar susuz kalacak.', 'Bilge Dede: "Su dağdaki pınardan gelir. Biri yolu kapatmış olmalı."'], g: [{ at: [0, -40], r: 34, l: '🏞️ Kuru nehir yatağını incele', fx: 'dry', done: 'Yatak çatlamış. Pınara gitmelisin!' }] },
    { a: 'blank', sz: 12, sp: [0, -100], env: ['valley'], dry: true, t: 'Pınara Yolculuk', cap: ['Uzun bir yolculuk… dağların arasından geçiyorsun.', 'Kaya yağmuru, dar geçitler, rüzgâr…'], g: [{ at: [-260, -240], r: 34, l: '⛰️ Dağ geçidine ulaş', fx: 'wind' }, { at: [-80, -400], r: 40, l: '💧 Pınarı tıkayan dev kayayı kaldır', fx: 'spring', done: 'Su fışkırdı! Nehir yeniden akıyor 💧' }] },
    { a: 'blank', sz: 12, sp: [0, 150], env: ['valley'], t: 'İki Dünyanın Köprüsü', cap: ['Mucit Mira vadiye geldi — elinde bir icat!', 'Devlerin karpuzları, insanların icatları…', 'Bir köprü kurmanın vakti.'], g: [{ at: [0, -40], r: 40, l: '🌉 Nehrin üstüne köprüyü kur', fx: 'bridge', done: 'Devler ve insanlar artık dost! Vadi şenlikte 🎉' }] },
  ] },
  buyuyen: { ic: '🌱', ad: 'Her Gün Büyüyen Dev', d: 'Bir taşın laneti: her gün büyüyorsun. Dört taşı bul!', ch: [
    { a: 'city', sz: 3, sp: [0, -10], t: 'Garip Taş', cap: ['Meydanda parlayan garip bir taş buldun.', 'Dokundun… ve parmakların karıncalandı.'], g: [{ at: [35, 35], r: 10, l: '💎 Parlayan taşa dokun', fx: 'curse', done: 'Lanet başladı: her gün büyüyeceksin! Dört element taşını bul.' }] },
    { a: 'desert', sz: 6, sp: [0, 110], t: '2. Gün — Çöl', cap: ['Sabah kapıdan sığmadın!', 'Ateş taşı çölün kalbinde.'], g: [{ at: [60, -40], r: 16, l: '🔥 Ateş taşını al', fx: 'stone', c: 0xff5a1a, done: '🔥 Ateş taşı seninle!' }] },
    { a: 'blank', sz: 14, sp: [-200, -200], env: ['beach'], t: '3. Gün — Sahil', cap: ['Palmiyeler artık diz boyunda.', 'Su taşı dalgaların arasındaki kum adasında parlıyor.'], g: [{ at: [180, 120], r: 30, l: '🌊 Su taşını al', fx: 'stone', c: 0x2ab6ff, done: '🌊 Su taşı seninle!' }] },
    { a: 'blank', sz: 28, sp: [150, -250], env: ['forest'], t: '4. Gün — Dev Orman', cap: ['Ağaçlar artık diz boyunda.', 'Toprak taşı ormanın kalbinde.'], g: [{ at: [-220, 160], r: 50, l: '🌿 Toprak taşını al', fx: 'stone', c: 0x6bd35a, done: '🌿 Toprak taşı seninle!' }] },
    { a: 'blank', sz: 50, sp: [-250, 250], env: ['ice'], t: '5. Gün — Buzul', cap: ['Bulutlar omzuna değiyor.', 'Buz taşı dünyanın en soğuk köşesinde.'], g: [{ at: [300, -260], r: 70, l: '❄️ Buz taşını al', fx: 'stone', c: 0xbff6ff, done: '❄️ Buz taşı seninle! Dört taş tamam.' }] },
    { a: 'city', sz: 85, sp: [0, -500], t: '6. Gün — Sunak', cap: ['Artık bulutların arasında yürüyorsun.', 'Dört taşı meydandaki sunağa koy…'], g: [{ at: [35, 35], r: 120, l: '🔮 Taşları sunağa koy', fx: 'altar', done: 'Lanet bozuldu — artık boyunu SEN seçiyorsun!' }, { at: [35, 35], r: 9999, l: '✨ Boyunu seç', fx: 'choice', ch: [['🧍 Normal boy', 'Normal boyuna döndün. Ama gücün hep seninle ✨'], ['🦶 Dev kal', 'Dev kaldın — boyunu ayarlardan istediğin zaman değiştirebilirsin ✨']] }] },
  ] },
  aile: { ic: '👨‍👩‍👧', ad: 'Dev Ailem', d: 'Yetişkin bir dev olarak şehirde bir hayat kur.', ch: [
    { a: 'city', sz: 10, sp: [-300, 200], t: 'Yeni Şehir', cap: ['Dev boyunla bu şehre taşındın.', 'Şehrin kenarında sana göre kocaman bir ev var.'], g: [{ at: [-480, 345], r: 30, l: '🏡 Dev evine taşın', fx: 'home', done: 'Kapı tam boyuna! Ev sıcacık 🏡' }] },
    { a: 'city', sz: 10, sp: [-320, 0], env: ['home'], t: 'Dev İş', cap: ['İlk işin: şantiyede vinç yerine çalışmak!', 'Üç çelik kirişi binanın tepesine taşı.'], g: [{ at: [-360, -110], r: 28, l: '🏗️ 1. kirişi al', fx: 'beam' }, { at: [-400, -30], r: 28, l: '🏗️ 2. kirişi al', fx: 'beam' }, { at: [-350, 60], r: 28, l: '🏗️ 3. kirişi al', fx: 'beam' }, { at: [-470, -290], r: 40, l: '🏢 Kirişleri binanın tepesine koy', fx: 'build', done: 'Bina bitti! Usta: "Bu işi bir haftada değil bir günde bitirdik!"' }] },
    { a: 'city', sz: 10, sp: [0, -250], t: 'Parkta Tanışma', cap: ['Parkta senin boyunda biri bankta oturuyor…', 'O da bu şehre yeni taşınmış bir dev!'], g: [{ at: [0, -420], r: 34, l: '💬 Yanına git ve tanış', fx: 'meet', done: '"Merhaba! Ben Deniz." İlk kez biri seni yukarıdan değil göz hizasından gördü 💛' }] },
    { a: 'city', sz: 10, sp: [0, -200], t: 'Dev Düğün', cap: ['Bir yıl sonra…', 'Tüm şehir dev düğüne davetli!'], g: [{ at: [35, 35], r: 36, l: '💍 Düğün kemerine git', fx: 'wedding', done: 'Evlendiniz! Havai fişekler şehri aydınlatıyor 🎆' }] },
    { a: 'city', sz: 10, sp: [-300, 250], env: ['home'], t: 'Dev Bebek', cap: ['Evde minik (!) bir dev büyüyor.', 'Bebek uyumuyor… beşiği sallamalısın.'], g: [{ at: [-390, 355], r: 30, l: '👶 Beşiği salla', fx: 'cradle', done: 'Bebek mışıl mışıl uyudu 😴' }] },
    { a: 'city', sz: 10, sp: [0, -250], t: 'Dev Oyun Parkı', cap: ['Çocuğun büyüdü! Ona göre bir park lazım.', 'Şehir sizin için dev bir kaydırak yaptı.'], g: [{ at: [60, -440], r: 44, l: '🛝 Dev parka git', fx: 'play', done: 'Kahkahalar! Şehirdekiler de uzaktan alkışlıyor.' }] },
    { a: 'city', sz: 10, sp: [250, 0], t: 'Şehir Değişiyor', cap: ['Yıllar geçti. Şehir artık devlere de göre:', 'Dev banklar, dev kapılar, dev bir kafe!'], g: [{ at: [440, -10], r: 30, l: '☕ Dev kafede kahve iç', fx: 'cafe', done: '"Her zamankinden mi?" diye sordu kafeci. Artık bu şehrin bir parçasısın.' }] },
    { a: 'city', sz: 10, sp: [-300, 0], t: 'Gün Batımı', cap: ['Saçların ağardı.', 'Ailenle tepede oturup şehri izliyorsunuz.', 'Ne güzel bir dev hayatıydı…'], g: [{ at: [-500, 100], r: 50, l: '🌅 Tepeye çık ve otur', fx: 'sunset', done: 'Son. Teşekkürler, Dev Ailem 💛' }] },
  ] },
};
/* ---------- 🧱 küçük yardımcılar ---------- */
const gB = new T.BoxGeometry(1, 1, 1), gS = new T.SphereGeometry(.5, 16, 12), gC = new T.CylinderGeometry(.5, .5, 1, 16), gK = new T.ConeGeometry(.5, 1, 16), gT = new T.TorusGeometry(.5, .08, 8, 28), gO = new T.OctahedronGeometry(.5);
const MC = {}, mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MC[k] || (MC[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .75 }, o))); };
const glow = (c, op = .5) => { const k = 'g' + c + op; return MC[k] || (MC[k] = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); };
function mk(g, geo, m, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) { const o = new T.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
const bx = (g, w, h, d, c, x, y, z, ry, rx, rz) => mk(g, gB, c, x, y + h / 2, z, w, h, d, ry, rx, rz);
const cyl = (g, r, h, c, x, y, z, rx, rz) => mk(g, gC, c, x, y + h / 2, z, r * 2, h, r * 2, 0, rx, rz);
const ball = (g, r, c, x, y, z) => mk(g, gS, c, x, y, z, r * 2, r * 2, r * 2);
const cone = (g, r, h, c, x, y, z) => mk(g, gK, c, x, y + h / 2, z, r * 2, h, r * 2);
function texC(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function label(txt, bg = '#ffffff', fg = '#222', w = 512) { const t = texC(w, 128, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.font = '800 64px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 4); }); return new T.MeshStandardMaterial({ map: t, roughness: .6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35 }); }
function emojiSp(e, s, op = 1) { const t = texC(128, 128, (x) => { x.font = '96px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70); }); const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, opacity: op, depthWrite: false })); sp.scale.set(s, s, 1); return sp; }
const hillH = (h, q) => q >= 1 ? 0 : h * (.5 + .5 * Math.cos(PI * q));
const AR = () => G.AREAS[DS.ch ? DS.ch.a : 'city'], WX = (x, z) => [AR().cx + x, AR().cz + z];
const gy = (x, z) => { try { return G.groundAt(x, z, 999); } catch (e) { return 0; } };
const PP = () => G.player.position, SZ = () => Math.max(1, G.giantS || 1);
const dXZ = (x, z) => Math.hypot(PP().x - x, PP().z - z);
const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
/* zamanlayıcılar (oyun zamanı) ve canlandırmalar */
const AN = [], later = (s, f) => AN.push({ t: 0, d: s, end: f }), anim = (d, f, end) => AN.push({ t: 0, d, f, end });
/* ---------- 🧍 sahne karakterleri (hep çöp adam) ---------- */
const BODY = [0x1e88e5, 0xe53935, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00, 0x00897b, 0x6d4c41, 0x3949ab, 0xd81b60], SKIN = [0xffe0bd, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac];
function actor(x, z, o = {}) {
  const r = G.createStickman(o.c != null ? o.c : pick(BODY), o.h != null ? o.h : pick(SKIN)), g = new T.Group(); g.add(r.stick); DS.g.add(g);
  const s = o.s || 1; g.scale.setScalar(s); r.stick.traverse(m => { if (m.isMesh) m.castShadow = true; });
  const a = { r, g, pos: g.position, s, h: o.face != null ? o.face : R(0, TAU), t: R(0, 5), mode: o.mode || 'idle', home: { x, z }, bub: null, bubT: 0, sit: !!o.sit, arms: null, spd: 0, tgt: null, nm: o.nm || '' };
  g.position.set(x, gy(x, z), z); g.rotation.y = a.h;
  if (o.hat) { const hm = mk(r.head, o.hat === 'kask' ? gS : gC, o.hatC || 0xffc107, 0, .2, 0, .44, o.hat === 'kask' ? .3 : .3, .44); if (o.hat === 'kask') hm.scale.set(.48, .3, .48); if (o.hat === 'sapka') { mk(r.head, gC, o.hatC || 0x222222, 0, .1, 0, .6, .03, .6); } }
  if (o.hair) { const hr = mk(r.head, gS, o.hair, 0, .1, -.03, .38, .22, .38); a.hairM = hr; }
  if (o.coat) { const cm = mk(r.torso || r.stick, gB, o.coat, 0, -.05, 0, .36, .62, .2); a.coat = cm; }
  if (o.beard) mk(r.head, gK, 0xf5f5f5, 0, -.2, .12, .26, .3, .14, 0, PI);
  if (o.cane) { const c = cyl(r.armR.el || r.armR, .025, 1.1, 0x6d4c41, 0, -1.2, 0); a.cane = c; }
  DS.npc.push(a); return a;
}
function bubble(a, txt, d = 3) {
  if (!a) return; if (!a.bub) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.renderOrder = 9; a.g.add(sp); a.bub = { sp, c, t }; }
  const { c, t, sp } = a.bub, x = c.getContext('2d'); x.clearRect(0, 0, 512, 96); x.font = '700 30px system-ui'; const w = Math.min(500, x.measureText(txt).width + 30);
  x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); if (x.roundRect) x.roundRect((512 - w) / 2, 6, w, 64, 18); else x.rect((512 - w) / 2, 6, w, 64); x.fill(); x.fillStyle = '#222'; x.textAlign = 'center'; x.fillText(txt.length > 32 ? txt.slice(0, 31) + '…' : txt, 256, 48); t.needsUpdate = true;
  a.bubK = Math.max(1, SZ() * .75 / a.s); sp.scale.set(2.6 * a.bubK, .49 * a.bubK, 1); sp.position.y = 2.2 + .25 * a.bubK; sp.visible = true; a.bubT = d;
}
/* kalabalık: hedefin çevresinde, devden saygılı uzaklıkta; dev yaklaşınca geri çekilir (kimse ezilmez) */
function crowd(x, z, n, R0, o = {}) { const L = []; for (let i = 0; i < n; i++) { const an = (o.a0 || 0) + (o.arc || TAU) * (i + R(-.3, .3)) / n, rr = R0 * R(.9, 1.25); const a = actor(x + Math.sin(an) * rr, z + Math.cos(an) * rr, Object.assign({}, o.look || {})); a.mode = o.mode || 'watch'; a.look = 'P'; L.push(a); } return L; }
const SAFE = () => SZ() * 1.6 + 4;
function npcTick(a, dt) {
  a.t += dt; if (a.bubT > 0) { a.bubT -= dt; if (a.bubT <= 0 && a.bub) a.bub.sp.visible = false; }
  const P = PP(), dx = a.pos.x - P.x, dz = a.pos.z - P.z, dp = Math.hypot(dx, dz) || 1; let speed = 0, arms = null, sit = a.sit, down = false, gsit = false;
  const big = a.s > 2.5;
  if (!big && dp < SAFE() && a.mode !== 'fixed') {   // 🏃 güvenli mesafe: kaçar
    const v = 7, st = v * dt; a.pos.x += dx / dp * st; a.pos.z += dz / dp * st; a.h += wrapA(Math.atan2(dx, dz) - a.h) * Math.min(1, dt * 10); speed = v; a.fled = (a.fled || 0) + dt; sit = false;
    if (Math.random() < dt * .6 && !(a.bubT > 0)) bubble(a, pick(['Dikkat!', 'Geri çekilin!', 'Ayaklarına dikkat!', 'Kocaman!']), 1.4);
  } else if (a.tgt) { const tx = a.tgt.x - a.pos.x, tz = a.tgt.z - a.pos.z, d = Math.hypot(tx, tz); if (d < .3 * a.s) a.tgt = null; else { const v = (a.run ? 4.5 : 1.8) * a.s, st = Math.min(d, v * dt); a.pos.x += tx / d * st; a.pos.z += tz / d * st; a.h += wrapA(Math.atan2(tx, tz) - a.h) * Math.min(1, dt * 6); speed = v / a.s; } }
  else {
    const lk = a.look === 'P' || !a.look ? P : a.look; if (a.mode !== 'free' && a.mode !== 'fixed' && a.mode !== 'sleep') a.h += wrapA(Math.atan2(lk.x - a.pos.x, lk.z - a.pos.z) - a.h) * Math.min(1, dt * 3);
    switch (a.mode) {
      case 'watch': if (Math.sin(a.t * 1.3 + a.home.x) > .7) arms = { R: [-2.2, -.3, -.2], L: [0, .15, 0] }; break;
      case 'cheer': arms = { R: [-2.7 + Math.sin(a.t * 9) * .3, -.4, -.2], L: [-2.7 + Math.cos(a.t * 9) * .3, .4, -.2], k: 14 }; if (Math.sin(a.t * 6 + a.home.z) > .9) a.air = .25; break;
      case 'wave': arms = { R: [-2.6, -.5 + Math.sin(a.t * 8) * .5, -.3], L: [0, .1, 0], k: 12 }; break;
      case 'clap': { const c = Math.sin(a.t * 14) * .25; arms = { R: [-1.3, -.2 - c, -.9], L: [-1.3, .2 + c, -.9], k: 16 }; break; }
      case 'mega': arms = { R: [-1.5, -.1, -1.7], L: [-2.3 + Math.sin(a.t * 3) * .5, .5, -.2], k: 10 }; break;
      case 'work': arms = { R: [-1.5 + Math.sin(a.t * 5) * .6, -.2, -.6], L: [-1.2, .2, -.8], k: 10 }; break;
      case 'free': if (!a.tgt && Math.random() < dt * .25) { const an = R(0, TAU), rr = R(2, 9) * a.s; a.tgt = { x: a.home.x + Math.sin(an) * rr, z: a.home.z + Math.cos(an) * rr }; } break;
      case 'sleep': down = true; break;
      case 'sit': sit = true; break;
      case 'gsit': gsit = true; break;
    }
  }
  if (a.armsF) arms = a.armsF(a.t);
  a.air = Math.max(0, (a.air || 0) - dt); const g0 = gy(a.pos.x, a.pos.z); a.pos.y = g0 + (a.air > 0 ? Math.sin(a.air / .25 * PI) * .3 * a.s : 0) + (a.yo || 0);
  a.g.rotation.y = a.h; try { G.animateStick(a.r, dt, { speed, running: speed > 3, airborne: a.air > 0, vy: 0, sit, gsit, down, arms }); } catch (e) {}
}
/* ---------- 🏗️ sahne nesneleri (dünya koordinatı; hepsi DS.g içinde, bölüm bitince silinir) ---------- */
const solid = (x, z, r, h, cone) => DS.solid.push({ x, z, r, h, cone });
function grp(x, z, ry = 0) { const g = new T.Group(); g.position.set(x, gy(x, z), z); g.rotation.y = ry; DS.g.add(g); return g; }
const winTex = texC(128, 256, (x, W, H) => { x.fillStyle = '#5b6b7d'; x.fillRect(0, 0, W, H); for (let j = 0; j < 16; j++) for (let i = 0; i < 4; i++) { x.fillStyle = Math.random() < .3 ? '#ffe9a8' : '#2b3a4c'; x.fillRect(8 + i * 30, 6 + j * 15.5, 22, 10); } });
winTex.wrapS = winTex.wrapT = T.RepeatWrapping;
const PB = {
  truck(x, z, ry) { const g = grp(x, z, ry), k = 1.8; bx(g, 2.6 * k, 2.4 * k, 6 * k, 0xffffff, 0, .6 * k, -.6 * k); bx(g, 2.5 * k, 1.8 * k, 2 * k, 0xe53935, 0, .6 * k, 3.4 * k); bx(g, 2.2 * k, .9 * k, .1 * k, 0x90caf9, 0, 1.6 * k, 4.42 * k);
    const sg = new T.Mesh(new T.PlaneGeometry(5.6 * k, 1.3 * k), label('🌯 DÖNER', '#ffb300', '#4e2600')); sg.position.set(1.31 * k, 2.4 * k, -.6 * k); sg.rotation.y = PI / 2; g.add(sg);
    const sg2 = sg.clone(); sg2.position.x = -1.31 * k; sg2.rotation.y = -PI / 2; g.add(sg2); bx(g, 2.8 * k, .25 * k, 2 * k, 0xffb300, 0, 3 * k, -1 * k);
    for (const [wx, wz] of [[-1.3, -2.6], [1.3, -2.6], [-1.3, 3.4], [1.3, 3.4]]) mk(g, gC, 0x222222, wx * k, .45 * k, wz * k, .9 * k, .35 * k, .9 * k, 0, 0, PI / 2);
    const food = []; for (let i = 0; i < 14; i++) food.push(ball(g, .45 * k, pick([0xc8873a, 0xa0522d, 0xe6b35a]), R(-.8, .8) * k, (3.3 + R(0, .8)) * k, R(-2.4, .6) * k)); g.userData.food = food; return g; },
  stadium(x, z) { const g = grp(x, z), A = 95, B = 70;
    const pitch = mk(g, new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: texC(256, 256, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#3f9b3a' : '#4caf50'; c.fillRect(0, i * H / 8, W, H / 8); } c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H / 2); c.lineTo(W - 10, H / 2); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 30, 0, TAU); c.stroke(); }), roughness: .9 }), 0, .15, 0, A * 1.3, B * 1.3, 1, 0, -PI / 2); pitch.rotation.set(-PI / 2, 0, 0);
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU, ex = Math.sin(a) * A, ez = Math.cos(a) * B, dx = Math.sin(a) * B, dz = Math.cos(a) * A, ry = Math.atan2(dx, dz); for (let r = 0; r < 4; r++) bx(g, 11, 3 + r * 3, 4, r % 2 ? 0x1565c0 : 0x1e88e5, ex * (1 + r * .055), 0, ez * (1 + r * .07), ry); }
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { cyl(g, 1, 40, 0x9e9e9e, sx * A * .95, 0, sz * B * .95); bx(g, 8, 4, 1, 0xffffff, sx * A * .95, 40, sz * B * .95, Math.atan2(-sx, -sz)); }
    for (const s of [1, -1]) { bx(g, .3, 2.4, .3, 0xffffff, s * A * .6, 0, -3.6); bx(g, .3, 2.4, .3, 0xffffff, s * A * .6, 0, 3.6); bx(g, .3, .3, 7.5, 0xffffff, s * A * .6, 2.4, 0); }
    return g; },
  bridge(x, z, ry) { const g = grp(x, z, ry), H = 22; for (let i = 0; i < 6; i++) { if (i < 5) { cyl(g, 1.8, H, 0xbdbdbd, 0, 0, -60 + i * 22); } bx(g, 16, 2, 22, 0x9e9e9e, 0, H, -60 + i * 22 + (i === 5 ? -3 : 0), 0, i === 5 ? .35 : 0); }
    bx(g, 16.4, .9, 110, 0x757575, 0, H + 2, -10); for (let i = 0; i < 10; i++) bx(g, .3, 1.2, .3, 0xffeb3b, 7.8, H + 2.9, -60 + i * 10);
    const bus = new T.Group(); bus.position.set(0, H + 1, 49); bus.rotation.x = .6; g.add(bus); bx(bus, 2.6, 3, 11, 0xffb300, 0, 0, -3); for (let i = 0; i < 5; i++) bx(bus, 2.7, 1, 1.4, 0x90caf9, 0, 1.6, -7.6 + i * 2.1);
    g.userData.bus = bus; return g; },
  tower(x, z, h) { const g = grp(x, z); solid(x, z, 21, h + 4); const m = new T.MeshStandardMaterial({ map: winTex.clone(), roughness: .4, metalness: .3 }); m.map.repeat.set(3, h / 30); m.map.needsUpdate = true; mk(g, gB, m, 0, h / 2, 0, 26, h, 26); bx(g, 28, 3, 28, 0x37474f, 0, h, 0); cyl(g, .4, 18, 0xeeeeee, 6, h + 3, 6);
    const cat = new T.Group(); cat.position.set(-10, h + 3, -10); g.add(cat); const cm = 0xff9800; ball(cat, .5, cm, 0, .5, 0).scale.set(1, .8, 1.4); ball(cat, .38, cm, 0, .95, .55); cone(cat, .13, .3, cm, -.17, 1.2, .55); cone(cat, .13, .3, cm, .17, 1.2, .55); cyl(cat, .07, .9, cm, 0, .4, -.75, -.8);
    const sp = emojiSp('😿', 8); sp.position.set(-10, h + 12, -10); g.add(sp); g.userData.cat = cat; g.userData.sp = sp; g.userData.h = h; return g; },
  depo(x, z, ry) { const g = grp(x, z, ry); solid(x, z, 38, 34); bx(g, 60, 18, 40, 0x8d6e63, 0, 0, 0); mk(g, gC, 0x6d4c41, 0, 18, 0, 40, 60, 40, 0, 0, PI / 2).scale.set(40, 60, 20); bx(g, 14, 10, .5, 0x4e342e, 0, 0, 20.1);
    const fl = []; for (let i = 0; i < 14; i++) { const f = mk(g, gK, glow(pick([0xff6d00, 0xffab00, 0xff3d00]), .85), R(-26, 26), 24 + R(0, 6), R(-16, 16), 5, 12, 5); f.castShadow = false; f.userData.b = f.scale.clone(); f.userData.p = R(0, 9); fl.push(f); }
    g.userData.fire = fl; return g; },
  fest(x, z) { const g = grp(x, z); const ban = new T.Mesh(new T.PlaneGeometry(90, 16), label('TEŞEKKÜRLER NAZİK DEV! 💛', '#ff4081', '#fff', 1024)); ban.position.set(0, 60, -40); g.add(ban); cyl(g, .8, 68, 0x795548, -46, 0, -40); cyl(g, .8, 68, 0x795548, 46, 0, -40);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, sx = Math.sin(a) * 40, sz = Math.cos(a) * 40; bx(g, 8, 4, 5, 0xfafafa, sx, 0, sz, a); cone(g, 6, 3, pick([0xe53935, 0x1e88e5, 0xfdd835, 0x43a047]), sx, 4, sz); }
    const bl = []; for (let i = 0; i < 24; i++) { const b = ball(g, 2.2, pick([0xe53935, 0xffeb3b, 0x42a5f5, 0x66bb6a, 0xab47bc, 0xff7043]), R(-50, 50), R(25, 70), R(-50, 50)); b.userData.p = R(0, 9); bl.push(b); } g.userData.bl = bl; return g; },
  rock(x, z, s, c = 0x8a8f94) { const g = grp(x, z); const m = mk(g, new T.DodecahedronGeometry(.5, 1), c, 0, s * .42, 0, s, s * .8, s * 1.1, R(0, 3)); m.material = mat(c, { flatShading: true }); g.userData.s = s; return g; },
  river(x, z, len, w, ry, c = 0x3fa9f5) { const g = grp(x, z, ry); const wm = new T.MeshStandardMaterial({ color: c, roughness: .15, metalness: .2, transparent: true, opacity: .9 }); const p = mk(g, new T.PlaneGeometry(w, len), wm, 0, .35, 0, 1, 1, 1); p.rotation.set(-PI / 2, 0, 0); p.receiveShadow = true; p.castShadow = false;
    for (const s of [-1, 1]) { const b = bx(g, w * .18, 1.4, len, 0x7a6a4f, s * w * .55, 0, 0); b.castShadow = false; } g.userData.w = p; return g; },
  stage(x, z) { const g = grp(x, z); bx(g, 14, 1.6, 9, 0x8e24aa, 0, 0, 0); bx(g, 1.4, 1.3, .8, 0x5d4037, 0, 1.6, 2.5); const ban = new T.Mesh(new T.PlaneGeometry(12, 2.4), label('BELEDİYE', '#1565c0', '#fff')); ban.position.set(0, 5.2, -4.3); g.add(ban); cyl(g, .15, 6.5, 0x9e9e9e, -6, 0, -4.3); cyl(g, .15, 6.5, 0x9e9e9e, 6, 0, -4.3); return g; },
  lab(x, z) { const g = grp(x, z); cyl(g, 7, 6, 0xeceff1, 0, 0, 0); ball(g, 7, 0xb3e5fc, 0, 6, 0).scale.set(14, 9, 14); cyl(g, .3, 10, 0x90a4ae, 0, 9, 0); const t = ball(g, 1.2, 0x00e5ff, 0, 19.5, 0); t.material = glow(0x00e5ff, .9); g.userData.tip = t; for (let i = 0; i < 3; i++) bx(g, 3, 1.2, 2, 0x455a64, Math.sin(i * 2.1) * 10, 0, Math.cos(i * 2.1) * 10, i * 2.1); return g; },
  altar(x, z, S) { const g = grp(x, z), k = S / 18; cyl(g, 16 * k, 2 * k, 0xd7ccc8, 0, 0, 0); cyl(g, 10 * k, 3.5 * k, 0xbcaaa4, 0, 0, 0); const P = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4, px = Math.sin(a) * 13 * k, pz = Math.cos(a) * 13 * k; cyl(g, 1.2 * k, 12 * k, 0xefebe9, px, 0, pz); P.push(new T.Vector3(px, 13.5 * k, pz)); } g.userData.P = P; g.userData.k = k; return g; },
  pedestal(x, z, s, c) { const g = grp(x, z); cyl(g, s * .6, s * .9, 0x9e9e9e, 0, 0, 0); cyl(g, s * .75, s * .2, 0x757575, 0, 0, 0); const gem = mk(g, gO, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: .2, metalness: .3 }), 0, s * 1.7, 0, s * .7, s * 1, s * .7); gem.castShadow = false; const hl = mk(g, gS, glow(c, .25), 0, s * 1.7, 0, s * 2.2, s * 2.2, s * 2.2); hl.castShadow = false; g.userData.gem = gem; g.userData.hl = hl; return g; },
  hut(x, z, S, c = 0xbcaaa4) { const g = grp(x, z, R(0, TAU)), k = S / 12; solid(x, z, 29 * k, 50 * k); cyl(g, 22 * k, 26 * k, c, 0, 0, 0); cone(g, 27 * k, 22 * k, 0xc9a24d, 0, 26 * k, 0); bx(g, 9 * k, 16 * k, 2 * k, 0x5d4037, 0, 0, 21.5 * k); bx(g, 5 * k, 5 * k, 1 * k, 0xffe082, 13 * k, 12 * k, 17.6 * k, -.6); cyl(g, 2.2 * k, 12 * k, 0x8d6e63, -9 * k, 30 * k, -6 * k); return g; },
  mountain(x, z, r, h, c = 0x7b8b6f) { const g = grp(x, z); solid(x, z, r * .55, h, 1); const m = cone(g, r, h, c, 0, -2, 0); m.material = mat(c, { flatShading: true }); m.geometry = new T.ConeGeometry(.5, 1, 9, 3); const sn = cone(g, r * .32, h * .3, 0xf5f5f5, 0, h * .7 - 2, 0); sn.geometry = new T.ConeGeometry(.5, 1, 9); m.castShadow = sn.castShadow = false; return g; },
  gtree(x, z, k) { const g = grp(x, z, R(0, 3)); cyl(g, 1.2 * k, 9 * k, 0x6d4c41, 0, 0, 0); const c = pick([0x2e7d32, 0x388e3c, 0x43a047]); ball(g, 6 * k, c, 0, 12 * k, 0); ball(g, 4.5 * k, c, 3 * k, 10 * k, 2 * k); ball(g, 4 * k, c, -3 * k, 11 * k, -1 * k); return g; },
  melon(x, z, k) { const g = grp(x, z); const soil = bx(g, 20 * k, .6, 20 * k, 0x6d4c41, 0, 0, 0); soil.castShadow = false; const mm = new T.MeshStandardMaterial({ map: texC(64, 64, (c, W, H) => { c.fillStyle = '#2e7d32'; c.fillRect(0, 0, W, H); c.fillStyle = '#7cb342'; for (let i = 0; i < 8; i++) c.fillRect(i * 8 + 2, 0, 3, H); }), roughness: .5 });
    const m = mk(g, gS, mm, 0, 1, 0, 2 * k, 1.7 * k, 2 * k); m.userData.s0 = 2 * k; g.userData.m = m; g.userData.k = k; for (let i = 0; i < 6; i++) bx(g, .2 * k, .1 * k, 6 * k, 0x558b2f, R(-6, 6) * k, .6, R(-6, 6) * k, R(0, 3)); return g; },
  workshop(x, z, ry) { const g = grp(x, z, ry); solid(x, z, 9, 12); bx(g, 12, 8, 10, 0xffcc80, 0, 0, 0); bx(g, 12.6, .6, 10.6, 0x6d4c41, 0, 8, 0); bx(g, 2.2, 3.2, .3, 0x5d4037, 0, 0, 5.05); for (const s of [-1, 1]) bx(g, 2.2, 1.8, .3, 0x90caf9, s * 3.6, 4.2, 5.05);
    cyl(g, .12, 3, 0x9e9e9e, 4, 8.6, -3); const lamp = ball(g, .6, 0xffeb3b, 4, 11.8, -3); lamp.material = glow(0xffee58, .95); g.userData.lamp = lamp; bx(g, 3, 1, 2, 0x8d6e63, -3, 8.6, -2); bx(g, 1.2, .8, 1.2, 0x455a64, -3, 9.6, -2); return g; },
  boulderCliff(x, z, ry) { const g = grp(x, z, ry); solid(x, z - 30, 85, 95); const c = bx(g, 160, 90, 40, 0x8d8a80, 0, 0, -30); c.material = mat(0x8d8a80, { flatShading: true }); const b = new T.Group(); b.position.set(0, 0, 2); g.add(b); const bm = mk(b, new T.DodecahedronGeometry(.5, 1), mat(0x6e6a62, { flatShading: true }), 0, 13, 0, 30, 26, 26); g.userData.b = b; return g; },
  gHouse(x, z, S, ry, c = 0xffcdd2) { const g = grp(x, z, ry), k = S; solid(x, z, 6.6 * k, 9.5 * k); bx(g, 10 * k, 6 * k, 8 * k, c, 0, 0, 0); for (const sd of [-1, 1]) bx(g, 10.8 * k, .45 * k, 5.6 * k, 0xb71c1c, 0, 7.55 * k, sd * 2.25 * k, 0, sd * .62);
    const gab = new T.Shape(); gab.moveTo(-4 * k, 0); gab.lineTo(4 * k, 0); gab.lineTo(0, 2.9 * k); gab.lineTo(-4 * k, 0); for (const sd of [-1, 1]) { const m = mk(g, new T.ShapeGeometry(gab), mat(c, { side: T.DoubleSide }), sd * 5 * k, 6 * k, 0, 1, 1, 1, PI / 2); }
    const door = bx(g, 1.6 * k, 2.8 * k, .2 * k, 0x6d4c41, 0, 0, 4.05 * k); g.userData.door = door; for (const s of [-1, 1]) { const w = bx(g, 1.8 * k, 1.5 * k, .15 * k, 0xfff59d, s * 3 * k, 2.6 * k, 4.05 * k); w.material = mat(0xfff59d, { emissive: 0xffe082, emissiveIntensity: .6 }); bx(g, 2.1 * k, .2 * k, .3 * k, 0xffffff, s * 3 * k, 2.5 * k, 4.1 * k); }
    bx(g, 1 * k, 3 * k, 1 * k, 0x8d6e63, 3 * k, 7 * k, -1.5 * k); bx(g, 3 * k, .2 * k, 1.4 * k, 0x9e9e9e, 0, 0, 4.9 * k); for (const s of [-1, 1]) { PB.gtree(x + s * 7 * k, z + 2 * k, k * .5); } return g; },
  beam(x, z, S) { const g = grp(x, z, R(0, 3)), k = S / 10; bx(g, 1.2 * k, .2 * k, 14 * k, 0xc62828, 0, 0, 0); bx(g, .25 * k, 1.2 * k, 14 * k, 0xc62828, 0, .2 * k, 0); bx(g, 1.2 * k, .2 * k, 14 * k, 0xc62828, 0, 1.4 * k, 0); return g; },
  site(x, z, S) { const g = grp(x, z), k = S / 10; solid(x, z, 14 * k, 44 * k); for (let f = 0; f < 6; f++) { for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(g, 1.4 * k, 6 * k, 1.4 * k, 0x9e9e9e, cx * 9 * k, f * 6 * k, cz * 9 * k); bx(g, 20 * k, .6 * k, 20 * k, 0xbdbdbd, 0, (f + 1) * 6 * k, 0); }
    const top = new T.Group(); top.position.y = 36 * k; g.add(top); for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(top, 1.4 * k, 6 * k, 1.4 * k, 0xc62828, cx * 9 * k, 0, cz * 9 * k); bx(top, 20 * k, .6 * k, 20 * k, 0xc62828, 0, 6 * k, 0); const fl = new T.Mesh(new T.PlaneGeometry(10 * k, 3 * k), label('🏁 BİTTİ!', '#2e7d32', '#fff')); fl.position.set(0, 9 * k, 10.2 * k); top.add(fl); top.scale.y = .01; top.visible = false; g.userData.top = top;
    cyl(g, .8 * k, 55 * k, 0xffc107, 16 * k, 0, -12 * k); bx(g, 34 * k, 1.4 * k, 1.4 * k, 0xffc107, 4 * k, 55 * k, -12 * k); return g; },
  bench(x, z, S, ry) { const g = grp(x, z, ry), k = S; bx(g, 5 * k, .2 * k, 1.4 * k, 0x8d6e63, 0, .9 * k, 0); bx(g, 5 * k, .9 * k, .2 * k, 0x8d6e63, 0, 1.1 * k, -.7 * k); for (const s of [-1, 1]) bx(g, .2 * k, .9 * k, 1.2 * k, 0x424242, s * 2.2 * k, 0, 0); return g; },
  arch(x, z, S) { const g = grp(x, z), k = S; const t = mk(g, new T.TorusGeometry(4 * k, .35 * k, 10, 40, PI), 0xfafafa, 0, 0, 0, 1, 1, 1); for (let i = 0; i < 22; i++) { const a = i / 21 * PI; ball(g, .55 * k, pick([0xf8bbd0, 0xffffff, 0xf48fb1, 0xfff59d]), Math.cos(a) * 4 * k, Math.sin(a) * 4 * k, .2 * k); } for (let i = 0; i < 14; i++) bx(g, 2 * k, .6 * k, .6 * k, 0xffffff, R(-12, 12) * k, 0, R(5, 18) * k); return g; },
  cradle(x, z, S) { const g = grp(x, z), k = S * .45; const c = new T.Group(); c.position.y = 1.2 * k; g.add(c); mk(c, new T.CylinderGeometry(1, 1, 1, 20, 1, true, 0, PI), mat(0xfff8e1, { side: T.DoubleSide }), 0, 0, 0, 1.3 * k, 3 * k, 1.1 * k, 0, 0, PI / 2).rotation.set(0, 0, PI / 2);
    for (const s of [-1, 1]) bx(g, .2 * k, 1.6 * k, 1.8 * k, 0xd7ccc8, s * 1.6 * k, 0, 0); g.userData.c = c; return g; },
  park(x, z, S) { const g = grp(x, z), k = S; bx(g, 3 * k, .2 * k, 3 * k, 0xffca28, -4 * k, 4 * k, 0); for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, .12 * k, 4 * k, 0x1e88e5, -4 * k + cx * 1.4 * k, 0, cz * 1.4 * k);
    const sl = bx(g, 1.6 * k, .15 * k, 6.5 * k, 0xe53935, -4 * k, 2 * k, 4.2 * k); sl.rotation.x = .62; sl.position.y = 1.95 * k; for (let i = 0; i < 6; i++) bx(g, 1.4 * k, .12 * k, .25 * k, 0x9e9e9e, -4 * k, i * .7 * k, -1.7 * k);
    for (const s of [-1, 1]) cyl(g, .12 * k, 5 * k, 0x43a047, 5 * k + s * 2.5 * k, 0, 0); bx(g, 5.4 * k, .2 * k, .2 * k, 0x43a047, 5 * k, 5 * k, 0); const sw = new T.Group(); sw.position.set(5 * k, 5 * k, 0); g.add(sw); bx(sw, .06 * k, 3.8 * k, .06 * k, 0x616161, -.5 * k, -3.8 * k, 0); bx(sw, .06 * k, 3.8 * k, .06 * k, 0x616161, .5 * k, -3.8 * k, 0); bx(sw, 1.3 * k, .12 * k, .6 * k, 0x6d4c41, 0, -3.85 * k, 0); g.userData.sw = sw; return g; },
  cafe(x, z, S, ry) { const g = grp(x, z, ry), k = S; solid(x, z - 4 * k, 8.6 * k, 8.5 * k); bx(g, 14 * k, 7 * k, 9 * k, 0xfff3e0, 0, 0, -4 * k); const aw = bx(g, 14.4 * k, .3 * k, 3 * k, 0x00897b, 0, 6 * k, 1.5 * k); aw.rotation.x = -.25; const sg = new T.Mesh(new T.PlaneGeometry(8 * k, 1.6 * k), label('☕ DEV KAFE', '#4e342e', '#ffe0b2')); sg.position.set(0, 7.4 * k, .55 * k); g.add(sg);
    cyl(g, 1.8 * k, .15 * k, 0x5d4037, 0, 1 * k, 5 * k); cyl(g, .2 * k, 1 * k, 0x5d4037, 0, 0, 5 * k); const cup = new T.Group(); cup.position.set(.8 * k, 1.15 * k, 5 * k); g.add(cup); cyl(cup, .32 * k, .6 * k, 0xffffff, 0, 0, 0); mk(cup, gT, 0xffffff, .36 * k, .3 * k, 0, .4 * k, .4 * k, .4 * k, PI / 2); g.userData.cup = cup; return g; },
  hill(x, z, S) { const base = gy(x, z), g = grp(x, z), r = 24 * S, h = 7 * S; DS.hills.push({ x, z, r, h }); g.position.y = 0; const pts = []; for (let i = 0; i <= 24; i++) { const d = r * i / 24; pts.push(new T.Vector2(Math.max(.01, d), hillH(h, d / r))); } pts.reverse(); const m = mk(g, new T.LatheGeometry(pts, 40), 0x7cb342, 0, base - .5, 0, 1, 1, 1); m.castShadow = false; m.material = mat(0x6fae3d, { roughness: .95, side: T.DoubleSide });
    PB.gtree(x + 9 * S, z - 6 * S, S * .9); for (let i = 0; i < 18; i++) { const a = R(0, TAU), d = R(.15, .8) * r; ball(g, S * .25, pick([0xfff176, 0xffffff, 0xf48fb1]), Math.sin(a) * d, base + hillH(h, d / r) - .3, Math.cos(a) * d); } return g; },
  blanket(x, z, S) { const g = grp(x, z); const t = texC(64, 64, (c, W, H) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e53935' : '#ffffff'; c.fillRect(i * 8, j * 8, 8, 8); } }); const m = mk(g, new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: t, roughness: .9 }), 0, .08 * S, 0, 6 * S, 5 * S, 1); m.rotation.set(-PI / 2, 0, 0); m.castShadow = false;
    const bk = new T.Group(); bk.position.set(2 * S, 0, -1.5 * S); g.add(bk); cyl(bk, .6 * S, .7 * S, 0xa1887f, 0, 0, 0); mk(bk, gT, 0x8d6e63, 0, .75 * S, 0, 1.1 * S, 1.1 * S, 1.1 * S, PI / 2); ball(bk, .3 * S, 0xe53935, .2 * S, .75 * S, .1 * S); return g; },
  ice(x, z) { const g = grp(x, z); const lake = mk(g, new T.CircleGeometry(1, 40), new T.MeshStandardMaterial({ color: 0xbfe9ff, roughness: .05, metalness: .3 }), 0, .4, 0, 260, 260, 1); lake.rotation.set(-PI / 2, 0, 0); lake.castShadow = false;
    for (let i = 0; i < 26; i++) { const a = R(0, TAU), rr = R(320, 900), s = R(40, 140); const m = cone(g, s * .6, s * R(1, 2.2), pick([0xeaf6ff, 0xd6f0ff, 0xbfe6ff]), Math.sin(a) * rr, -3, Math.cos(a) * rr); m.material = mat(m.material.color.getHex(), { flatShading: true, roughness: .3 }); m.geometry = new T.ConeGeometry(.5, 1, 6); m.castShadow = false; } return g; },
  valley() { const A = G.AREAS.blank, g = grp(A.cx, A.cz); const gr = mk(g, new T.CircleGeometry(1, 64), mat(0x7cb855, { roughness: .95 }), 0, .12, 0, 1140, 1140, 1); gr.rotation.set(-PI / 2, 0, 0); gr.castShadow = false;
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + R(-.08, .08), rr = R(640, 820); PB.mountain(A.cx + Math.sin(a) * rr, A.cz + Math.cos(a) * rr, R(130, 200), R(230, 430), pick([0x7b8b6f, 0x6f7d63, 0x8a8f7a])); }
    for (let i = 0; i < 30; i++) { const a = R(0, TAU), rr = R(150, 520); PB.gtree(A.cx + Math.sin(a) * rr, A.cz + Math.cos(a) * rr, R(1.4, 2.4)); } return g; },
};
/* ✨ parçacıklar */
const PG = new T.SphereGeometry(.5, 6, 4), PRT = [];
function burst(x, y, z, n, c, sp, life = 1.4, s = 1, grav = 9) { for (let i = 0; i < n; i++) { const m = new T.Mesh(PG, glow(Array.isArray(c) ? pick(c) : c, .95)); m.position.set(x, y, z); m.scale.setScalar(s); DS.g.add(m); const a = R(0, TAU), b = R(-1, 1); PRT.push({ m, v: new T.Vector3(Math.cos(a) * Math.sqrt(1 - b * b), Math.abs(b) * .7 + .3, Math.sin(a) * Math.sqrt(1 - b * b)).multiplyScalar(sp * R(.5, 1)), t: 0, l: life * R(.7, 1.2), g: grav, s }); } }
function firework(x, z, h) { const y = gy(x, z) + h, c = pick([[0xff1744, 0xffea00], [0x00e5ff, 0x76ff03], [0xd500f9, 0xffffff], [0xffab00, 0xff4081]]); burst(x, y, z, 40, c, h * .35, 1.8, h * .02, 4); snd('boom', { gain: .35 }); }
function partTick(dt) { for (let i = PRT.length - 1; i >= 0; i--) { const p = PRT[i]; p.t += dt; p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(p.s * Math.max(0, 1 - p.t / p.l)); if (p.t >= p.l) { DS.g.remove(p.m); PRT.splice(i, 1); } } }
/* ---------- 🎬 olay sahneleri: pre = bölüm başında kurulur, run = hedefe varınca oynar (süre döner) ---------- */
const SPLASH = (x, z, c, n = 20) => burst(x, gy(x, z) + SZ() * .3, z, n, c, SZ() * .8, 1, SZ() * .08, 9);
function fly(m, to, d, arc, end) { const fr = m.position.clone(); anim(d, u => { const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; m.position.lerpVectors(fr, to, e); m.position.y += Math.sin(u * PI) * arc; }, end); }
const wpos = (o, v = new T.Vector3()) => o.getWorldPosition(v);
function attachW(o, parent) { parent.attach(o); }
const FX = {
  crowd: { pre(o, x, z) { o.cr = crowd(x, z, 18, 34, { mode: 'watch' }); }, run(o) { for (const a of o.cr) { a.mode = 'watch'; if (Math.random() < .5) bubble(a, pick(['Bu bir dev!', 'Kocaman!', 'Korkuyorum…', 'Bize zarar verecek mi?', 'Annee!', 'Telefonunu çıkar!']), 3); } snd('horn', { gain: .3 }); return 3.2; } },
  mayor: { pre(o, x, z) { PB.stage(x, z); o.m = actor(x, z, { c: 0x263238, hat: 'sapka', hatC: 0x111111, mode: 'mega', face: 0 }); o.m.yo = 1.6; o.m.mode = 'mega'; o.m.armsF = null; const mg = cone(o.m.r.armR.el || o.m.r.armR, .12, .4, 0xfdd835, 0, -.62, .1); mg.rotation.x = PI; o.cr = crowd(x, z, 10, 42, { mode: 'watch' }); },
    run(o) { DS.pose = 'kneel'; bubble(o.m, 'Bize zarar verecek misin?', 3); later(3, () => { DS.pose = 'wave'; bubble(o.m, 'Peki… sana güveniyoruz!', 3); for (const a of o.cr) { a.mode = 'clap'; } snd('ding'); }); return 6.5; } },
  eat: { pre(o, x, z) { o.t = PB.truck(x, z, 0); o.cr = crowd(x, z, 6, 46, { mode: 'clap' }); },
    run(o) { DS.pose = 'eat'; const fd = o.t.userData.food; fd.forEach((f, i) => later(.25 + i * .28, () => { const to = PP().clone(); to.y += SZ() * 1.62; to.x += Math.sin(G.facing) * SZ() * .2; to.z += Math.cos(G.facing) * SZ() * .2; DS.g.attach(f); fly(f, to, .55, SZ() * .4, () => { f.visible = false; snd('pop', { gain: .5 }); }); }));
      later(4.6, () => { DS.pose = 'cheer'; for (const a of o.cr) { a.mode = 'cheer'; bubble(a, pick(['Afiyet olsun!', 'Bravo dev!', '👏👏']), 2.5); } snd('goal'); }); return 6.5; } },
  sleep: { pre(o, x, z) { o.s = PB.stadium(x, z); },
    run(o, x, z) { DS.tint = ['#0b1a4a', .0]; anim(1.2, u => { DS.tint[1] = u * .6; }); later(1.2, () => { DS.frz.x = x; DS.frz.z = z; G.player.position.x = x; G.player.position.z = z; DS.pose = 'sleep'; DS.zzz = true; snd('magic', { gain: .3 }); });
      later(5.2, () => { anim(1.4, u => { DS.tint = ['#ffd27a', .35 * (1 - u)]; }); DS.zzz = false; DS.pose = 'wave'; snd('ding'); }); later(6.7, () => { DS.tint = null; }); return 7.2; } },
  bus: { pre(o, x, z) { o.b = PB.bridge(x, z - 49, 0); o.cr = crowd(x + 50, z - 30, 5, 6, { mode: 'wave' }); bubble(o.cr[0], 'Otobüsüm!', 99); },
    run(o, x, z) { DS.pose = 'lift'; const bus = o.b.userData.bus; DS.g.attach(bus); const p0 = bus.position.clone(), q0 = bus.rotation.x, to = new T.Vector3(x + 38, gy(x + 38, z - 20) + 1.5, z - 20); anim(3.2, u => { const e = u * u * (3 - 2 * u); bus.position.lerpVectors(p0, to, e); bus.position.y += Math.sin(u * PI) * SZ() * .9; bus.rotation.x = q0 * (1 - e); bus.rotation.y = e * PI / 2; }, () => { snd('hit'); SPLASH(to.x, to.z, 0xbcaaa4, 16); });
      later(3.6, () => { DS.pose = 'wave'; o.cr[0].mode = 'cheer'; bubble(o.cr[0], 'Teşekkürler dev!', 3); for (const a of o.cr) a.mode = 'cheer'; snd('goal'); }); return 6; } },
  cat: { pre(o, x, z) { o.t = PB.tower(x, z, 120); o.ow = actor(x + 44, z + 20, { c: 0xec407a, hair: 0x5d4037, mode: 'wave' }); bubble(o.ow, 'Kedim orada kaldı!', 99); },
    run(o, x, z) { DS.pose = 'reach'; const cat = o.t.userData.cat; o.t.userData.sp.visible = false; DS.g.attach(cat); const to = new T.Vector3(o.ow.pos.x - 3, gy(o.ow.pos.x - 3, o.ow.pos.z) + .1, o.ow.pos.z); later(1.2, () => { snd('pop'); fly(cat, PP().clone().add(new T.Vector3(0, SZ() * 1.2, 0)), 1.2, SZ() * .3, () => { DS.pose = 'kneel'; fly(cat, to, 1.6, 6, () => { snd('ding'); bubble(o.ow, 'Miyav! Teşekkürler 💛', 3); o.ow.mode = 'cheer'; const h = emojiSp('😻', 3); h.position.copy(to).y += 4; DS.g.add(h); }); }); }); return 5.6; } },
  fire: { pre(o, x, z) { o.d = PB.depo(x, z, 0); o.ff = crowd(x, z, 4, 52, { mode: 'work', look: { hat: 'kask', hatC: 0xd32f2f, c: 0x37474f } }); o.fire = 1; DS.fires.push(o); },
    run(o, x, z) { DS.pose = 'blow'; let k = 0; anim(3.4, (u, dt) => { o.fire = 1 - u; k += dt; if (k > .06) { k = 0; const P = PP(), hx = P.x + Math.sin(G.facing) * SZ() * .3, hz = P.z + Math.cos(G.facing) * SZ() * .3; burst(hx, P.y + SZ() * 1.55, hz, 3, [0xe1f5fe, 0xffffff], SZ() * .9, .9, SZ() * .05, 0); } }, () => { o.fire = 0; burst(x, gy(x, z) + 22, z, 30, [0x9e9e9e, 0xbdbdbd], 14, 2.5, 3, -2); for (const a of o.ff) { a.mode = 'cheer'; } bubble(o.ff[0], 'Şapka çıkarıyoruz!', 3); snd('goal'); }); snd('magic', { gain: .5 }); return 5.4; } },
  party: { pre(o, x, z) { o.f = PB.fest(x, z); o.cr = crowd(x, z, 26, 58, { mode: 'cheer' }); },
    run(o, x, z) { DS.pose = 'cheer'; for (let i = 0; i < 9; i++) later(i * .55, () => firework(x + R(-70, 70), z + R(-70, 70), R(70, 120))); for (const a of o.cr) if (Math.random() < .4) bubble(a, pick(['Yaşa Nazik Dev!', '💛💛💛', 'Teşekkürler!', 'Hoş geldin!']), 3); snd('goal'); return 6; } },
  rock: { pre(o, x, z) { o.r = PB.rock(x, z, DS.ch.sz * 1.15); },
    run(o) { DS.pose = 'kneel'; later(.9, () => { snd('hit'); DS.carry.push(o.r); DS.pose = null; }); return 1.4; } },
  beam: { pre(o, x, z) { o.r = PB.beam(x, z, DS.ch.sz); }, run(o) { DS.pose = 'kneel'; later(.9, () => { snd('hit'); DS.carry.push(o.r); DS.pose = null; }); return 1.4; } },
  dam: { pre(o, x, z) { o.x = x; o.z = z; },
    run(o, x, z) { DS.pose = 'lift'; const L = DS.carry.splice(0); L.forEach((r, i) => { const to = new T.Vector3(x, gy(x, z) + DS.ch.sz * .35, z + (i - 1) * DS.ch.sz * 1.15); later(.3 + i * .7, () => fly(r, to, 1, DS.ch.sz * .8, () => { snd('boom', { gain: .4 }); SPLASH(to.x, to.z, 0x81d4fa, 24); DS.shake(.4); })); });
      later(3, () => { DS.flood = -1; DS.rain = 0; anim(2.5, u => { if (DS.tint) DS.tint[1] = .5 * (1 - u); }, () => { DS.tint = null; }); DS.pose = 'cheer'; const rb = emojiSp('🌈', DS.ch.sz * 6); rb.position.set(x, gy(x, z) + DS.ch.sz * 6, z); DS.g.add(rb); snd('goal'); }); return 6.2; } },
  choice: { pre(o, x, z) { if (DS.key === 'nazik') { PB.lab(x - 30, z); o.sc = crowd(x - 30, z, 4, 16, { mode: 'watch', look: { coat: 0xffffff, c: 0xeceff1 } }); } },
    run(o, x, z, gl) { DS.pose = 'kneel'; if (o.sc) bubble(o.sc[0], 'Karar senin…', 99); choiceUI(gl.ch); return Infinity; } },
  /* 🏔️ Devler Vadisi */
  elder: { pre(o, x, z) { o.e = actor(x, z, { s: 13, c: 0x6d4c41, h: 0xd7a77a, beard: 1, cane: 1, mode: 'stand', face: PI }); },
    run(o) { DS.pose = 'kneel'; bubble(o.e, 'Hoş geldin genç dev!', 2.6); later(2.8, () => bubble(o.e, 'Kendi evini kurma vakti!', 2.8)); return 5.6; } },
  house: { pre(o, x, z) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; PB.rock(x + Math.sin(a) * 24, z + Math.cos(a) * 24, 3.2); } o.x = x; o.z = z; },
    run(o, x, z) { DS.pose = 'lift'; const L = DS.carry.splice(0); L.forEach((r, i) => { const to = new T.Vector3(x + (i - 1) * 14, gy(x, z) + 6, z); later(.3 + i * .6, () => fly(r, to, .9, 30, () => { snd('hit'); r.visible = false; SPLASH(to.x, to.z, 0xbcaaa4, 14); })); });
      later(2.4, () => { const h = PB.hut(x, z, 12, 0x9e9e9e); h.scale.y = .01; anim(2.2, u => { h.scale.y = Math.max(.01, u * u * (3 - 2 * u)); }, () => { DS.smoke.push({ x: x - 9, y: gy(x, z) + 44, z: z - 6 }); snd('goal'); DS.pose = 'cheer'; }); snd('boom', { gain: .3 }); }); return 6; } },
  melon: { pre(o, x, z) { o.m = PB.melon(x, z, 1.4); },
    run(o, x, z) { DS.pose = 'water'; let k = 0; const m = o.m.userData.m, s0 = m.scale.x; anim(2.6, (u, dt) => { k += dt; if (k > .05) { k = 0; burst(x + R(-8, 8), gy(x, z) + 22, z + R(-8, 8), 3, [0x4fc3f7, 0x81d4fa], 6, .8, .9, 30); } const s = s0 * (1 + u * 5.5); m.scale.set(s, s * .85, s); m.position.y = s * .42; }, () => { snd('pop'); DS.pose = null; }); return 3; } },
  inventor: { pre(o, x, z) { o.w = PB.workshop(x, z, -PI / 2); o.m = actor(x, z + 2, { c: 0x7e57c2, hair: 0xff7043, coat: 0x9575cd, mode: 'wave', face: -PI / 2 }); o.m.yo = 8.6; o.m.nm = 'Mira'; },
    run(o) { DS.pose = 'kneel'; o.m.mode = 'cheer'; bubble(o.m, 'Vay! Gerçek bir dev!', 2.8); later(3, () => { o.m.mode = 'wave'; bubble(o.m, 'Ben Mira. Korkma, ben de meraklıyım!', 3); }); later(6.2, () => { bubble(o.m, 'Bir gün vadine geleceğim!', 2.5); snd('ding'); }); return 8.4; } },
  dry: { pre() {}, run(o, x, z) { DS.pose = 'kneel'; burst(x, gy(x, z) + 2, z, 30, [0xbcaaa4, 0xd7ccc8], 18, 1.6, 2.5, 4); return 3.2; } },
  wind: { pre(o, x, z) { PB.mountain(x - 120, z - 20, 70, 150, 0x8a8f7a); PB.mountain(x + 120, z - 30, 75, 170, 0x7b8b6f); },
    run(o, x, z) { DS.pose = 'blow'; let k = 0; anim(2.6, (u, dt) => { k += dt; if (k > .04) { k = 0; burst(x + R(-40, 40), gy(x, z) + R(10, 40), z + 30, 2, [0xffffff, 0xe0f7fa], 60, .7, 1.2, 0); } }); snd('magic', { gain: .3 }); return 3; } },
  spring: { pre(o, x, z) { o.c = PB.boulderCliff(x, z - 20, 0); },
    run(o, x, z) { DS.pose = 'lift'; const b = o.c.userData.b; DS.g.attach(b); const p0 = b.position.clone(), to = new T.Vector3(x + 70, gy(x + 70, z - 10), z - 10); later(.6, () => anim(2.2, u => { b.position.lerpVectors(p0, to, u); b.position.y += Math.sin(u * PI) * 40; b.rotation.z = u * 2; }, () => { snd('boom'); DS.shake(.6); SPLASH(to.x, to.z, 0x9e9e9e, 30); DS.fount = { x, y: gy(x, z) + 6, z, t: 6 }; snd('goal'); DS.pose = 'cheer'; })); return 6; } },
  bridge: { pre(o, x, z) { o.m = actor(x + 40, z + 60, { c: 0x7e57c2, hair: 0xff7043, coat: 0x9575cd, mode: 'cheer' }); o.h = crowd(x + 40, z + 60, 8, 10, { mode: 'watch' }); },
    run(o, x, z) { DS.pose = 'lift'; const g = grp(x, z); for (let i = 0; i < 16; i++) { const p = bx(g, 40, 2.4, 4.6, 0x8d6e63, 0, 3 + Math.sin(i / 15 * PI) * 8, -37 + i * 5); p.visible = false; later(.2 + i * .14, () => { p.visible = true; snd('hit', { gain: .3, gap: .05 }); SPLASH(x, z - 37 + i * 5, 0xd7ccc8, 4); }); }
      for (const s of [-1, 1]) { const r = bx(g, 1.2, 1.2, 80, 0x5d4037, s * 20, 13, 0); r.visible = false; later(2.6, () => { r.visible = true; }); }
      later(2.8, () => { DS.pose = 'cheer'; bubble(o.m, 'Artık dostuz!', 3); for (const a of o.h) a.mode = 'cheer'; for (const a of DS.npc) if (a.s > 2) a.mode = 'cheer'; for (let i = 0; i < 8; i++) later(i * .5, () => firework(x + R(-120, 120), z + R(-120, 120), R(90, 160))); snd('goal'); }); return 7; } },
  /* 🌱 Her Gün Büyüyen */
  curse: { pre(o, x, z) { o.p = PB.pedestal(x, z, 1.3, 0xb388ff); }, run(o, x, z) { DS.pose = 'reach'; later(1, () => { DS.flash(0xb388ff); snd('magic'); o.p.userData.gem.visible = o.p.userData.hl.visible = false; burst(x, gy(x, z) + 2.2, z, 40, [0xb388ff, 0xe1bee7], 8, 1.6, .5, 2); DS.pose = 'kneel'; }); return 3.4; } },
  stone: { pre(o, x, z, gl) { o.p = PB.pedestal(x, z, DS.ch.sz * .45, gl.c); o.c = gl.c; },
    run(o, x, z) { DS.pose = 'reach'; const gem = o.p.userData.gem; o.p.userData.hl.visible = false; DS.g.attach(gem); fly(gem, PP().clone().add(new T.Vector3(0, SZ() * 1.3, 0)), 1.2, SZ() * .5, () => { gem.visible = false; DS.stones.push(o.c); DS.flash(o.c); snd('magic'); DS.pose = 'cheer'; }); return 3; } },
  altar: { pre(o, x, z) { o.a = PB.altar(x, z, DS.ch.sz); },
    run(o, x, z) { DS.pose = 'lift'; const P = o.a.userData.P, k = o.a.userData.k, cs = [0xff5a1a, 0x2ab6ff, 0x6bd35a, 0xbff6ff]; cs.forEach((c, i) => later(.4 + i * .8, () => { const m = mk(DS.g, gO, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 }), PP().x, PP().y + SZ() * 1.7, PP().z, 4 * k, 6 * k, 4 * k); const to = o.a.localToWorld(P[i].clone()); fly(m, to, 1, 20 * k, () => { snd('magic'); burst(to.x, to.y, to.z, 16, c, 10 * k, 1, 1.2 * k, 0); }); }));
      later(4, () => { const b = mk(DS.g, gC, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), x, gy(x, z) + 600, z, 18 * k, 1200, 18 * k); b.castShadow = false; anim(2.2, u => { b.material.opacity = .8 * Math.sin(u * PI); }, () => DS.g.remove(b)); DS.flash(0xffffff); DS.stones.length = 0; snd('boom'); DS.shake(.8); }); return 6.4; } },
  /* 👨‍👩‍👧 Dev Ailem */
  home: { pre(o, x, z) { o.h = PB.gHouse(x, z - 6.5 * DS.ch.sz * .75, DS.ch.sz * .75, 0); },
    run(o) { DS.pose = 'wave'; const d = o.h.userData.door; anim(1.4, u => { d.rotation.y = -u * 1.4; d.position.x = -u * .45 * DS.ch.sz; }); later(1.6, () => { snd('door'); const k = DS.ch.sz * .75; DS.smoke.push({ x: o.h.position.x + 3 * k, y: o.h.position.y + 10.5 * k, z: o.h.position.z - 1.5 * k }); }); return 3.6; } },
  build: { pre(o, x, z) { o.s = PB.site(x, z, DS.ch.sz); o.w = crowd(x, z, 6, 30 * DS.ch.sz / 10 + 26, { mode: 'work', look: { hat: 'kask', hatC: 0xffc107, c: 0xff6f00 } }); },
    run(o, x, z) { DS.pose = 'lift'; const L = DS.carry.splice(0), top = o.s.userData.top, k = DS.ch.sz / 10; L.forEach((r, i) => later(.3 + i * .7, () => fly(r, new T.Vector3(x + (i - 1) * 6 * k, gy(x, z) + 40 * k, z), 1, 20 * k, () => { r.visible = false; snd('hit'); }))); later(2.6, () => { top.visible = true; anim(1.6, u => { top.scale.y = Math.max(.01, u); }, () => { for (const a of o.w) a.mode = 'cheer'; bubble(o.w[0], 'Bir günde bitti!', 3); snd('goal'); DS.pose = 'cheer'; }); }); return 5.6; } },
  meet: { pre(o, x, z) { const S = DS.ch.sz; PB.blanket(x, z - 2 * S, S); o.d = actor(x - 1.2 * S, z - 2 * S, { s: S, c: 0x26a69a, hair: 0x4e342e, mode: 'gsit', face: PI / 2 }); o.d.nm = 'Deniz'; DS.deniz = o.d; },
    run(o) { DS.pose = 'sit'; DS.frz.x = o.d.pos.x + 2.6 * DS.ch.sz; DS.frz.z = o.d.pos.z; DS.frz.f = -PI / 2; bubble(o.d, 'Merhaba! Ben Deniz.', 2.8); later(3, () => bubble(o.d, 'Sen de mi yenisin? 😊', 2.6)); later(5.2, () => { const h = emojiSp('💛', DS.ch.sz * 2); h.position.set(o.d.pos.x + DS.ch.sz, o.d.pos.y + DS.ch.sz * 3, o.d.pos.z); DS.g.add(h); anim(2.5, u => { h.position.y += .05 * DS.ch.sz; h.material.opacity = 1 - u; }); snd('ding'); }); return 7.4; } },
  wedding: { pre(o, x, z) { const S = DS.ch.sz; PB.arch(x, z, S); o.d = actor(x + 2.2 * S, z, { s: S, c: 0xffffff, hair: 0x4e342e, mode: 'fixed', face: -PI / 2 }); o.cr = crowd(x, z, 30, 7 * S + 30, { mode: 'cheer', arc: PI * 1.2, a0: PI * .4 }); },
    run(o, x, z) { DS.frz.x = x - 2.2 * DS.ch.sz; DS.frz.z = z; DS.frz.f = PI / 2; DS.pose = 'wave'; o.d.mode = 'wave'; later(2, () => { for (let i = 0; i < 10; i++) later(i * .5, () => firework(x + R(-90, 90), z + R(-90, 90), R(80, 140))); burst(x, gy(x, z) + DS.ch.sz * 5, z, 80, [0xffffff, 0xf8bbd0, 0xfff59d], 30, 3, 1.4, 6); snd('goal'); DS.pose = 'cheer'; }); return 7; } },
  cradle: { pre(o, x, z) { const S = DS.ch.sz; o.c = PB.cradle(x, z, S); o.b = actor(x, z, { s: S * .27, c: 0xfff59d, mode: 'sleep', face: PI / 2 }); o.b.yo = .42 * S; },
    run(o) { DS.pose = 'reach'; const c = o.c.userData.c; anim(4.4, u => { c.rotation.z = Math.sin(u * 14) * .22 * (1 - u * .5); o.b.g.rotation.z = c.rotation.z; }); later(1, () => { DS.zzzAt = o.b; }); later(4.6, () => { DS.pose = 'kneel'; snd('ding', { gain: .4 }); }); return 6; } },
  play: { pre(o, x, z) { const S = DS.ch.sz; o.p = PB.park(x, z, S); o.k = actor(x - 4 * S, z - 2 * S, { s: S * .5, c: 0xff7043, hair: 0x4e342e, mode: 'fixed' }); o.d = actor(x + 3 * S, z + 8 * S, { s: S, c: 0x26a69a, hair: 0x4e342e, mode: 'clap' }); },
    run(o, x, z) { DS.pose = 'cheer'; const S = DS.ch.sz, k = o.k; const sw = o.p.userData.sw; anim(6, (u, dt) => { sw.rotation.x = Math.sin(u * 18) * .6; const ph = (u * 3) % 1; if (ph < .45) { k.pos.set(x - 4 * S, gy(x, z) + ph / .45 * 4 * S, z - 1.7 * S - .5 * S); k.h = 0; } else { const q = (ph - .45) / .55; k.pos.set(x - 4 * S, gy(x, z) + 4 * S * (1 - q) + .3 * S, z - .5 * S + q * 7.2 * S); k.h = 0; } }, () => { k.pos.y = gy(k.pos.x, k.pos.z); }); bubble(o.d, 'Haha! Bir daha!', 3); return 6.4; } },
  cafe: { pre(o, x, z) { const S = DS.ch.sz; o.c = PB.cafe(x, z - 5 * S, S, 0); o.b = actor(x + 4 * S, z - 1 * S, { c: 0x4e342e, hat: 'sapka', hatC: 0xffffff, mode: 'wave' }); },
    run(o) { DS.pose = 'sit'; const cup = o.c.userData.cup; bubble(o.b, 'Her zamankinden mi? ☕', 3); later(2, () => { DS.pose = 'drink'; }); for (let i = 0; i < 12; i++) later(i * .3, () => burst(cup.getWorldPosition(new T.Vector3()).x, cup.getWorldPosition(new T.Vector3()).y + DS.ch.sz, cup.getWorldPosition(new T.Vector3()).z, 1, 0xffffff, 2, 1.4, DS.ch.sz * .2, -3)); return 5.6; } },
  sunset: { pre(o, x, z) { const S = DS.ch.sz; o.h = PB.hill(x, z, S * .6); o.d = actor(x, z + 2.4 * S, { s: S, c: 0x26a69a, hair: 0xe0e0e0, mode: 'gsit' }); o.k = actor(x, z + 4.8 * S, { s: S * .95, c: 0xff7043, hair: 0x4e342e, mode: 'gsit' }); for (const a of [o.d, o.k]) a.look = { x: x - 3000, z: z + 1.2 * S }; },
    run(o, x, z) { DS.frz.x = x; DS.frz.z = z; DS.frz.f = -PI / 2; G.player.position.x = x; G.player.position.z = z; DS.pose = 'sit'; DS.tint = ['#ff8a3d', 0]; anim(3, u => { DS.tint[1] = .38 * u; }); later(3.5, () => { const h = emojiSp('💛', DS.ch.sz * 3); h.position.set(x + 2 * DS.ch.sz, gy(x, z) + DS.ch.sz * 4, z); DS.g.add(h); snd('ding'); }); return 8; } },
};
/* ---------- 🌍 bölüm ortamları ---------- */
const VILLAGE = [[-180, 60], [-90, 220], [150, 260], [240, 60], [30, 320], [-60, 150]];
const ENV = {
  valley(ch) { const A = G.AREAS.blank; PB.valley(); const dry = ch.dry; DS.riv = PB.river(A.cx, A.cz - 40, 1500, 46, PI / 2, dry ? 0x8d6e63 : 0x3fa9f5); if (dry) DS.riv.userData.w.material.opacity = .8;
    VILLAGE.forEach(([x, z], i) => PB.hut(A.cx + x, A.cz + z, 12, i === 5 ? 0xd7ccc8 : pick([0xbcaaa4, 0xa1887f, 0xd7ccc8])));
    const prog = (DS.sv.vadi && DS.sv.vadi.ci) || 0; if (prog >= 2 || DS.ci >= 2) PB.hut(A.cx + 120, A.cz + 140, 12, 0x9e9e9e); if (prog >= 3 || DS.ci >= 3) for (const [x, z] of [[260, -160], [320, -110], [210, -110]]) { const m = PB.melon(A.cx + x, A.cz + z, 1.4); const mm = m.userData.m; mm.scale.multiplyScalar(6.5); mm.position.y = mm.scale.x * .42; }
    for (let i = 0; i < 7; i++) { const a = R(0, TAU), rr = R(60, 240), v = actor(A.cx + Math.sin(a) * rr, A.cz + 120 + Math.cos(a) * rr, { s: R(10.5, 13), mode: 'free', hair: Math.random() < .6 ? pick([0x5d4037, 0x212121, 0xff7043, 0xfdd835]) : undefined }); if (Math.random() < .3) bubble(v, pick(['Günaydın!', 'Karpuzlar büyüyor!', 'Ne güzel bir gün!']), 4); } },
  riverW() { const A = G.AREAS.city; DS.riv = PB.river(A.cx - 560, A.cz - 20, 860, 70, 0); DS.flood = 1; },
  storm() { DS.tint = ['#16213e', .42]; DS.rain = 1; },
  night() { DS.tint = ['#0a1240', .5]; },
  beach() { const A = G.AREAS.blank, g = grp(A.cx, A.cz); const sand = mk(g, new T.CircleGeometry(1, 64), mat(0xf3dfa8, { roughness: 1 }), 0, .12, 0, 900, 900, 1); sand.rotation.set(-PI / 2, 0, 0); sand.castShadow = false;
    const sea = mk(g, new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: 0x1e88e5, roughness: .12, metalness: .25, transparent: true, opacity: .88 }), 700, .55, 0, 1100, 2000, 1); sea.rotation.set(-PI / 2, 0, 0); sea.castShadow = false; DS.sea = sea;
    const bar = mk(g, new T.CircleGeometry(1, 32), mat(0xf6e3b0), 180, .75, 120, 60, 60, 1); bar.rotation.set(-PI / 2, 0, 0); bar.castShadow = false;
    for (let i = 0; i < 26; i++) { const x = R(40, 130), z = R(-700, 700), p = grp(A.cx + x, A.cz + z, R(0, TAU)), h = R(12, 20); const tr = cyl(p, .5, h, 0x8d6e63, 0, 0, 0); tr.rotation.z = .15; for (let j = 0; j < 6; j++) { const lf = mk(p, gK, 0x2e7d32, Math.sin(j) * 3, h, Math.cos(j) * 3, 2, 9, .4, j * 1.05, 1.2); } }
    for (let i = 0; i < 16; i++) { const x = R(-80, 30), z = R(-500, 500), u = grp(A.cx + x, A.cz + z); cyl(u, .08, 2.4, 0xeeeeee, 0, 0, 0); cone(u, 1.6, .7, pick([0xe53935, 0xfdd835, 0x1e88e5, 0x43a047]), 0, 2.2, 0); bx(u, 1.8, .1, .8, pick([0xffffff, 0xff8a80]), 1.4, 0, .5); } },
  forest() { const A = G.AREAS.blank, g = grp(A.cx, A.cz); const gr = mk(g, new T.CircleGeometry(1, 64), mat(0x5e9e3f, { roughness: 1 }), 0, .12, 0, 900, 900, 1); gr.rotation.set(-PI / 2, 0, 0); gr.castShadow = false;
    for (let i = 0; i < 70; i++) { const a = R(0, TAU), rr = R(90, 760), x = Math.sin(a) * rr, z = Math.cos(a) * rr; if (Math.hypot(x + 220, z - 160) < 170 || Math.hypot(x - 150, z + 250) < 90) continue; PB.gtree(A.cx + x, A.cz + z, R(2.2, 3.8)); }
    for (let i = 0; i < 12; i++) { const a = R(0, TAU), rr = R(150, 700); PB.rock(A.cx + Math.sin(a) * rr, A.cz + Math.cos(a) * rr, R(12, 30), 0x7d7d73); } },
  ice() { const A = G.AREAS.blank; PB.ice(A.cx, A.cz); DS.snow = 1; },
  home() { const A = G.AREAS.city; PB.gHouse(A.cx - 480, A.cz + 345 - 6.5 * 7.5, 7.5, 0); },
};
/* ---------- 🗺️ hedef işareti ---------- */
function beacon(gl, x, z) { if (DS.mk) { DS.g.remove(DS.mk); DS.mk = null; } const g = new T.Group(), S = DS.ch.sz, y = gy(x, z); g.position.set(x, y, z);
  const p = mk(g, new T.CylinderGeometry(1, 1, 1, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: .22, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false }), 0, 300, 0, gl.r * .35, 600, gl.r * .35); p.castShadow = false;
  const r = mk(g, new T.TorusGeometry(1, .04, 8, 64), new T.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: .8, toneMapped: false }), 0, .8, 0, gl.r, gl.r, gl.r * 3, 0, -PI / 2); r.castShadow = false;
  const e = emojiSp(Array.from(gl.l)[0], Math.max(6, S * 1.6)); e.position.y = S * 3.4; g.add(e); g.userData = { p, r, e }; DS.g.add(g); DS.mk = g; }
/* ---------- 🖥️ arayüz ---------- */
let UI = null;
function ui() { if (UI) return UI; UI = {}; const st = document.createElement('style');
  st.textContent = `body.dsimOn #giant{display:none!important}#dsHud{position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:7;display:none;font:700 13px system-ui;color:#fff;text-align:center;max-width:min(560px,94vw)}#dsHud.on{display:block}
#dsHud .b{background:rgba(52,24,92,.86);border:1px solid #d7b8ff;border-radius:12px;padding:6px 10px;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(0,0,0,.25)}#dsHud .t{opacity:.85;font-size:11px}#dsHud .g{font-size:14px}#dsHud .ar{display:inline-block;width:22px;height:22px;line-height:22px;border-radius:50%;background:#ffd54f;color:#3a1d63;font-size:15px;transition:transform .1s}#dsHud .d{min-width:44px;color:#ffe082}
#dsHud button{font:700 12px system-ui;border:0;border-radius:9px;padding:5px 8px;background:#ffd54f;color:#3a1d63;cursor:pointer}#dsHud .inv{margin-top:4px;font-size:16px;text-shadow:0 1px 3px #000}
#dsBars:before,#dsBars:after{content:'';position:fixed;left:0;right:0;height:0;background:#000;z-index:8;transition:height .6s}#dsBars:before{top:0}#dsBars:after{bottom:0}#dsBars.on:before,#dsBars.on:after{height:11vh}
#dsCap{position:fixed;left:50%;bottom:13vh;transform:translateX(-50%);z-index:9;color:#fff;font:700 clamp(15px,2.6vw,24px) Georgia,serif;text-shadow:0 2px 8px #000;text-align:center;max-width:90vw;opacity:0;transition:opacity .5s;pointer-events:none}#dsCap.on{opacity:1}#dsCap small{display:block;font:800 12px system-ui;letter-spacing:.2em;color:#ffd54f;margin-bottom:6px}
#dsSkip{position:fixed;right:12px;bottom:calc(11vh + 10px);z-index:10;display:none;font:700 13px system-ui;border:0;border-radius:10px;padding:8px 12px;background:rgba(255,255,255,.9);color:#333;cursor:pointer}#dsSkip.on{display:block}
#dsTint{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:background .8s}#dsFlash{position:fixed;inset:0;z-index:11;pointer-events:none;opacity:0}
#dsToast{position:fixed;left:50%;top:30%;transform:translate(-50%,-50%) scale(.9);z-index:12;background:rgba(255,255,255,.96);color:#3a1d63;font:800 clamp(15px,2.4vw,22px) system-ui;padding:12px 18px;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.3);opacity:0;transition:all .35s;pointer-events:none;text-align:center;max-width:88vw}#dsToast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
#dsCard,#dsMenu,#dsCh{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(15,8,30,.55);font:600 14px system-ui;color:#fff}#dsCard.on,#dsMenu.on,#dsCh.on{display:flex}#dsCh{background:transparent;align-items:flex-end;padding-bottom:16vh}
.dsBox{background:linear-gradient(160deg,#3b1f6e,#1d1238);border:1px solid #d7b8ff;border-radius:18px;padding:14px;max-width:min(560px,94vw);max-height:86vh;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.45)}.dsBox h3{margin:0 0 4px;font:900 20px system-ui;color:#ffd54f;display:flex;justify-content:space-between;align-items:center}.dsBox .sub{opacity:.8;font-size:12px;margin-bottom:10px}
.dsBox button{font:800 13px system-ui;border:0;border-radius:10px;padding:8px 12px;background:#ffd54f;color:#3a1d63;cursor:pointer;margin:3px}.dsBox button.g{background:rgba(255,255,255,.14);color:#fff}.dsBox .x{background:rgba(255,255,255,.15);color:#fff;padding:4px 9px}
.dsSt{display:flex;gap:10px;background:rgba(255,255,255,.07);border-radius:14px;padding:10px;margin:8px 0;align-items:flex-start}.dsSt .ic{font-size:34px;line-height:1}.dsSt b{font-size:16px}.dsSt p{margin:2px 0 6px;opacity:.85;font-size:12px}.dsBar{height:6px;background:rgba(255,255,255,.15);border-radius:4px;overflow:hidden;margin:4px 0}.dsBar i{display:block;height:100%;background:#ffd54f}
.dsCps{display:flex;flex-wrap:wrap;gap:3px;margin:4px 0}.dsCps span{font:800 11px system-ui;min-width:22px;padding:3px 5px;border-radius:7px;background:rgba(255,255,255,.12);text-align:center;cursor:pointer}.dsCps span.ok{background:#7e57c2}.dsCps span.nx{background:#ffd54f;color:#3a1d63}.dsCps span.lk{opacity:.35;cursor:default}
#dsCh .dsBox{text-align:center}#dsCh button{display:block;width:100%;font-size:16px;padding:12px}`;
  document.head.appendChild(st);
  const add = (id, html = '') => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
  UI.hud = add('dsHud'); UI.bars = add('dsBars'); UI.cap = add('dsCap'); UI.tint = add('dsTint'); UI.flash = add('dsFlash'); UI.toast = add('dsToast'); UI.card = add('dsCard'); UI.menu = add('dsMenu'); UI.ch = add('dsCh');
  UI.skip = document.createElement('button'); UI.skip.id = 'dsSkip'; UI.skip.textContent = '⏩ ' + adT('Geç'); document.body.appendChild(UI.skip);
  UI.skip.addEventListener('click', e => { e.stopPropagation(); if (DS.ph === 'intro') { DS.capQ.length = 0; DS.capT = 99; } });
  for (const el of [UI.hud, UI.card, UI.menu, UI.ch]) { el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); }
  UI.hud.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.k === 'x') exit(true); if (b.dataset.k === 'm') menu(); });
  return UI; }
function toast(t, d = 2.6) { ui(); UI.toast.innerHTML = t; UI.toast.classList.add('on'); clearTimeout(UI.tT); UI.tT = setTimeout(() => UI.toast.classList.remove('on'), d * 1000); }
function flash(c) { ui(); const f = UI.flash; f.style.transition = 'none'; f.style.background = '#' + new T.Color(c).getHexString(); f.style.opacity = .85; requestAnimationFrame(() => { f.style.transition = 'opacity .9s'; f.style.opacity = 0; }); }
DS.flash = flash; DS.shake = v => { try { G.shake = Math.max(G.shake || 0, v); } catch (e) {} };
function hud() { ui(); const on = DS.on && DS.ph === 'play'; UI.hud.classList.toggle('on', DS.on && (on || DS.ph === 'scene')); if (!DS.on) return;
  const st = ST[DS.key], gl = DS.ch.g[DS.gi], cr = DS.carry.length, stn = DS.stones.map(c => ['🔥', '🌊', '🌿', '❄️'][[0xff5a1a, 0x2ab6ff, 0x6bd35a, 0xbff6ff].indexOf(c)] || '💎').join(' ');
  UI.hud.innerHTML = `<div class="b"><button data-k="m" title="${adT('Hikâyeler')}">📖</button><div><div class="t">${st.ic} ${st.ad} · ${adT('Bölüm')} ${DS.ci + 1}/${st.ch.length} — ${DS.ch.t}</div><div class="g">${gl ? gl.l : '✅'}</div></div>${gl && DS.ph === 'play' ? '<span class="ar" id="dsAr">▲</span><span class="d" id="dsD"></span>' : ''}<button data-k="x" title="${adT('Çık')}">✖</button></div>${cr || stn ? `<div class="inv">${cr ? (DS.carry[0].userData.s ? '🪨' : '🏗️').repeat(cr) : ''} ${stn}</div>` : ''}`; }
function hudTick() { if (!UI || DS.ph !== 'play') return; const gl = DS.ch.g[DS.gi]; if (!gl) return; const [x, z] = WX(gl.at[0], gl.at[1]), P = PP(), d = Math.hypot(x - P.x, z - P.z);
  const dv = G.camera.getWorldDirection(TV), rel = Math.atan2(x - P.x, z - P.z) - Math.atan2(dv.x, dv.z), ar = document.getElementById('dsAr'), dd = document.getElementById('dsD'); if (ar) ar.style.transform = `rotate(${-rel}rad)`; if (dd) dd.textContent = Math.max(0, Math.round(d - gl.r)) + ' m'; }
const TV = new T.Vector3(), TV2 = new T.Vector3();
/* 📖 hikâye menüsü */
function menu() { ui(); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} try { G.$('admin').classList.remove('on'); } catch (e) {}
  const h = [`<div class="dsBox"><h3>🦶 ${adT('DEV SİMÜLATÖRÜ')} <button class="x" data-k="x">✖</button></h3><div class="sub">${adT('Bir dev hayatı yaşa. İnsanlar hep güvendedir: dev yaklaşınca kenara çekilirler, kimse ezilmez.')}</div>`];
  for (const k in ST) { const s = ST[k], sv = DS.sv[k] || {}, ci = Math.min(sv.ci || 0, s.ch.length), n = s.ch.length;
    h.push(`<div class="dsSt"><div class="ic">${s.ic}</div><div style="flex:1"><b>${s.ad}</b>${sv.done ? ' 🏆' : ''}<p>${s.d}</p><div class="dsBar"><i style="width:${Math.round(ci / n * 100)}%"></i></div><div class="dsCps">${s.ch.map((c, i) => `<span class="${i < ci ? 'ok' : i === ci ? 'nx' : 'lk'}" data-s="${k}" data-c="${i}" title="${c.t}">${i < ci ? '✓' : i + 1}</span>`).join('')}</div>
      <button data-s="${k}" data-c="${ci >= n ? 0 : ci}">▶ ${ci === 0 ? adT('Başla') : ci >= n ? adT('Yeniden oyna') : adT('Devam') + ' · ' + (ci + 1)}</button>${ci > 0 && ci < n ? `<button class="g" data-s="${k}" data-c="0">↺ ${adT('Baştan')}</button>` : ''}</div></div>`); }
  if (DS.on) h.push(`<div style="text-align:center"><button class="g" data-k="q">⏹ ${adT('Hikâyeden çık')}</button></div>`);
  h.push('</div>'); UI.menu.innerHTML = h.join(''); UI.menu.classList.add('on'); DS.menuOn = true;
  UI.menu.onclick = e => { const b = e.target.closest('[data-s],[data-k]'); if (e.target === UI.menu || (b && b.dataset.k === 'x')) { UI.menu.classList.remove('on'); DS.menuOn = false; return; } if (b && b.dataset.k === 'q') { UI.menu.classList.remove('on'); DS.menuOn = false; exit(true); return; } if (!b) return; const k = b.dataset.s, c = +b.dataset.c, sv = DS.sv[k] || {}; if (b.classList.contains('lk') && c > (sv.ci || 0)) return; UI.menu.classList.remove('on'); DS.menuOn = false; start(k, c); }; }
function card(html, btns, auto) { ui(); UI.card.innerHTML = `<div class="dsBox" style="text-align:center">${html}<div>${btns.map((b, i) => `<button data-i="${i}" class="${b[2] || ''}">${b[0]}</button>`).join('')}</div>${auto ? '<div class="sub" id="dsAuto" style="margin-top:6px"></div>' : ''}</div>`; UI.card.classList.add('on'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  DS.auto = auto ? { t: auto, f: btns[0][1] } : null; UI.card.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); UI.card.classList.remove('on'); DS.auto = null; btns[+b.dataset.i][1](); }; }
function choiceUI(chs) { ui(); UI.ch.innerHTML = `<div class="dsBox"><h3 style="justify-content:center">${adT('Seçimini yap')}</h3>${chs.map((c, i) => `<button data-i="${i}">${c[0]}</button>`).join('')}</div>`; UI.ch.classList.add('on'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  UI.ch.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); UI.ch.classList.remove('on'); const i = +b.dataset.i; DS.keepGiant = i === 1; toast(chs[i][1], 4); if (i === 0) { G.giant = false; DS.normal = true; snd('grow', { up: false }); } else { snd('grow', { up: true }); flash(0xffd54f); } DS.pose = i === 0 ? 'wave' : 'cheer'; DS.sceneT = Math.min(DS.sceneT, 3.5); }; }
/* ---------- ▶️ akış ---------- */
function cleanup() { AN.length = 0; PRT.length = 0; if (DS.g) { G.scene.remove(DS.g); DS.g.traverse(o => { if (o.isMesh && o.geometry && ![gB, gS, gC, gK, gT, gO, PG].includes(o.geometry)) o.geometry.dispose(); }); } DS.g = null; DS.mk = null; DS.npc.length = 0; DS.solid.length = 0; DS.carry.length = 0; DS.fires.length = 0; DS.smoke.length = 0; DS.hills.length = 0;
  DS.riv = DS.sea = null; DS.fount = null; DS.flood = 0; DS.rain = DS.snow = 0; DS.tint = null; DS.zzz = false; DS.zzzAt = null; DS.pose = null; DS.frz = null; DS.cine = null; DS.gst = []; if (DS.wx) { G.scene.remove(DS.wx); DS.wx = null; } if (UI) { UI.bars.classList.remove('on'); UI.cap.classList.remove('on'); UI.skip.classList.remove('on'); UI.ch.classList.remove('on'); } }
function start(key, ci) {
  const busy = G.admBusy && G.admBusy(); if (busy) { say(busy, 1.8); return; }
  try { G.$('admin').classList.remove('on'); } catch (e) {} try { G.resumeGame(); } catch (e) {} ui(); UI.card.classList.remove('on');
  if (!DS.on) { const P = PP(); DS.back = { key: G.curKey, x: P.x, z: P.z, f: G.facing, giant: G.giant, size: G.giantTarget }; }
  try { if (G.RIDE && G.RIDE.on) G.rideExit(); } catch (e) {}
  DS.on = true; DS.key = key; DS.keepGiant = false; DS.normal = false; DS.stones = []; if (key === 'buyuyen') { const cs = [0xff5a1a, 0x2ab6ff, 0x6bd35a, 0xbff6ff]; for (let i = 1; i < Math.min(ci, 5); i++) DS.stones.push(cs[i - 1]); }
  load(ci || 0);
}
function load(ci) { cleanup(); const st = ST[DS.key]; DS.ci = ci; DS.ch = st.ch[ci]; DS.gi = 0; DS.ph = 'tp'; DS.tpT = 0; hud();
  const A = G.AREAS[DS.ch.a], sp = DS.ch.sp || [0, -200], g0 = DS.ch.g[0].at, face = Math.atan2(g0[0] - sp[0], g0[1] - sp[1]);
  DS.normal = false; DS.face = face;
  const go = () => { G.teleportTo(DS.ch.a, A.cx + sp[0], A.cz + sp[1], face, null, () => { DS.tpOk = true; }); DS.tpOk = false; };
  if (G.sftIdent) G.sftIdent(go); else go(); }
function setup() { const ch = DS.ch; DS.g = new T.Group(); DS.g.name = 'devsim'; G.scene.add(DS.g);
  for (const e of ch.env || []) try { ENV[e](ch); } catch (er) { console.warn('devsim env', e, er); }
  ch.g.forEach((gl, i) => { const o = {}; DS.gst[i] = o; const [x, z] = WX(gl.at[0], gl.at[1]); try { FX[gl.fx].pre(o, x, z, gl); } catch (er) { console.warn('devsim pre', gl.fx, er); } });
  try { G.sitting = null; } catch (e) {} G.giant = true; G.setGiantSize(ch.sz, true);
  if (DS.rain || DS.snow) weather(); const P = PP(); DS.frz = { x: P.x, z: P.z, f: DS.face };
  DS.ph = 'intro'; DS.capQ = [`<small>${ST[DS.key].ic} ${adT('BÖLÜM')} ${DS.ci + 1} · ${ch.t.toUpperCase()}</small>${ch.cap[0]}`, ...ch.cap.slice(1)]; DS.capT = 99; DS.capI = 0;
  DS.cine = { t: 0, a0: DS.face + PI * .8, sp: .16, r: 4.4, h: G.curKey === 'city' ? 2.6 : 1.5, lh: 1.25, c: () => PP() }; DS.camOn = false; UI.bars.classList.add('on'); UI.skip.classList.add('on'); hud();
  DS.sv[DS.key] = DS.sv[DS.key] || {}; save(); snd('magic', { gain: .35 }); }
function play() { DS.ph = 'play'; DS.frz = null; DS.cine = null; DS.pose = null; UI.bars.classList.remove('on'); UI.cap.classList.remove('on'); UI.skip.classList.remove('on'); next(); }
function next() { const gl = DS.ch.g[DS.gi]; if (!gl) return chapterDone(); const [x, z] = WX(gl.at[0], gl.at[1]); beacon(gl, x, z); hud(); say(gl.l, 2.2); }
function scene() { const gl = DS.ch.g[DS.gi], [x, z] = WX(gl.at[0], gl.at[1]), P = PP(), o = DS.gst[DS.gi]; DS.ph = 'scene'; if (DS.mk) { DS.g.remove(DS.mk); DS.mk = null; }
  const f = Math.atan2(x - P.x, z - P.z); DS.frz = { x: P.x, z: P.z, f }; let d = 2; try { d = FX[gl.fx].run(o, x, z, gl); } catch (er) { console.warn('devsim run', gl.fx, er); } DS.sceneT = d;
  const mid = new T.Vector3((x + P.x) / 2, 0, (z + P.z) / 2), side = Math.random() < .5 ? 1 : -1; DS.cine = { t: 0, a0: f + PI + side * .55, sp: side * .07, r: 4.6, h: G.curKey === 'city' ? 3.1 : 2.1, lh: 1.0, c: () => { mid.y = PP().y; return mid; } }; DS.camOn = false; UI.bars.classList.add('on'); hud(); }
function goalDone() { const gl = DS.ch.g[DS.gi]; DS.cine = null; DS.frz = null; if (DS.pose !== 'sleep') DS.pose = null; else DS.pose = null; UI.bars.classList.remove('on'); if (gl.done) toast(gl.done, 3.2); snd('ding'); DS.gi++; DS.ph = 'play'; try { G.progAdd(5, null, gl.l); } catch (e) {} next(); }
function chapterDone() { DS.ph = 'done'; if (DS.mk) { DS.g.remove(DS.mk); DS.mk = null; } const st = ST[DS.key], last = DS.ci + 1 >= st.ch.length, sv = DS.sv[DS.key] = DS.sv[DS.key] || {}; sv.ci = Math.max(sv.ci || 0, DS.ci + 1); if (last) sv.done = true; save(); hud(); snd('goal');
  try { G.progAdd(last ? 120 : 25, null, st.ad); } catch (e) {}
  if (!last) card(`<h3 style="justify-content:center">✅ ${adT('Bölüm')} ${DS.ci + 1} ${adT('tamam')}</h3><div style="font-size:16px;margin:6px 0 4px">${DS.ch.t}</div><div class="sub">${adT('Sıradaki')}: <b>${st.ch[DS.ci + 1].t}</b> · +25 ⭐</div>`, [['▶ ' + adT('Sonraki bölüm'), () => { if (DS.key === 'buyuyen') DS.stones = DS.stones.slice(); load(DS.ci + 1); }], ['📖 ' + adT('Hikâyeler'), () => menu(), 'g'], ['✖ ' + adT('Çık'), () => exit(true), 'g']], 8);
  else card(`<div style="font-size:44px">${st.ic}🏆</div><h3 style="justify-content:center">${st.ad} — ${adT('hikâye bitti!')}</h3><div class="sub">+120 ⭐ · ${adT('Tüm bölümler açıldı; istediğin bölümü yeniden oynayabilirsin.')}</div>`, [['🏡 ' + adT('Çık'), () => exit(true)], ['📖 ' + adT('Hikâyeler'), () => menu(), 'g'], ['🔁 ' + adT('Tekrar'), () => start(DS.key, 0), 'g']]); }
function exit(tp) { if (!DS.on) return; const b = DS.back || {}, keep = DS.keepGiant; cleanup(); DS.on = false; DS.ph = 'off'; ui(); document.body.classList.remove('dsimOn'); UI.hud.classList.remove('on'); UI.card.classList.remove('on'); UI.tint.style.opacity = 0;
  try { G.setGiantSize(b.size || 5, true); G.giant = keep ? true : !!b.giant; } catch (e) {}
  if (tp) { const k = b.key && G.AREAS[b.key] ? b.key : 'hub', A = G.AREAS[k]; try { G.teleportTo(k, k === b.key ? b.x : A.cx, k === b.key ? b.z : A.cz + 7.5, b.f || 0, '🦶 ' + adT('Dev Simülatörü kapandı')); } catch (e) {} } }
/* ---------- 🌧️ yağmur / kar ---------- */
function weather() { const N = 1400, g = new T.BufferGeometry(), p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = R(-1, 1); g.setAttribute('position', new T.BufferAttribute(p, 3)); const snow = !!DS.snow;
  DS.wx = new T.Points(g, new T.PointsMaterial({ color: snow ? 0xffffff : 0xaecbff, size: snow ? .5 : .28, transparent: true, opacity: snow ? .95 : .7, depthWrite: false, sizeAttenuation: true })); DS.wx.frustumCulled = false; DS.wx.userData.snow = snow; G.scene.add(DS.wx); }
function wxTick(dt) { const w = DS.wx; if (!w) return; const S = SZ(), B = 30 * Math.sqrt(S) + 20, c = G.camera.position, p = w.geometry.attributes.position, a = p.array, v = (w.userData.snow ? 6 : 38) * Math.sqrt(S), sn = w.userData.snow, t = G.elapsed || 0;
  w.material.size = (sn ? .5 : .28) * Math.sqrt(S); w.position.copy(c);
  for (let i = 0; i < a.length; i += 3) { a[i + 1] -= v * dt / B; if (sn) a[i] += Math.sin(t + i) * dt * .05; if (a[i + 1] < -1) { a[i + 1] += 2; a[i] = R(-1, 1); a[i + 2] = R(-1, 1); } }
  w.scale.setScalar(B); p.needsUpdate = true; }
/* ---------- 🎭 oyuncu duruşu ---------- */
function ctl() { return DS.on && DS.ph !== 'off' && DS.ph !== 'tp' && (!!DS.pose || (DS.carry.length > 0 && DS.ph === 'play')); }
function pose(rig, dt) { const S = SZ(), v = G.vel, sp = Math.hypot(v.x, v.z) / S, t = G.elapsed || 0; let o = { speed: 0, running: false, airborne: false, vy: 0 };
  if (!DS.pose) o = { speed: sp, running: sp > 4.6, airborne: !G.onGround, vy: G.vy, carry: true };
  else switch (DS.pose) {
    case 'kneel': o.gsit = true; o.arms = { R: [-1, -.2, -.5], L: [-.3, .2, -.2], k: 8 }; break;
    case 'sit': o.gsit = true; break;
    case 'sleep': o.down = true; break;
    case 'eat': o.arms = { R: [-2 - .45 * Math.sin(t * 9), -.3, -2.1], L: [-1.2, .3, -1.6], k: 12 }; break;
    case 'lift': o.arms = { R: [-2.9, -.25, -.15], L: [-2.9, .25, -.15], k: 10 }; break;
    case 'reach': o.arms = { R: [-2.6, -.1, -.1], L: [-.3, .2, -.2], k: 10 }; break;
    case 'blow': o.arms = { R: [.45, -.5, -.3], L: [.45, .5, -.3], torso: .35, k: 8 }; break;
    case 'wave': o.arms = { R: [-2.6, -.5 + Math.sin(t * 8) * .5, -.3], L: [0, .1, 0], k: 12 }; break;
    case 'cheer': o.arms = { R: [-2.7 + Math.sin(t * 9) * .3, -.4, -.2], L: [-2.7 + Math.cos(t * 9) * .3, .4, -.2], k: 14 }; break;
    case 'water': o.arms = { R: [-1.4, -.15, -.3], L: [-1.4, .15, -.3], torso: .3, k: 10 }; break;
    case 'drink': o.gsit = true; o.arms = { R: [-1.9, -.2, -2.2], L: [-.4, .2, -.3], k: 10 }; break;
  }
  G.animateStick(rig, dt, o); }
/* ---------- 🎥 kamera ---------- */
function camFree(p) { for (const s of DS.solid) { const d = Math.hypot(p.x - s.x, p.z - s.z); if (d < s.r && p.y < (s.cone ? s.h * (1 - d / (s.r / .55)) + 10 : s.h)) return false; } return true; }
const look = new T.Vector3(), camP = new T.Vector3(), lookT = new T.Vector3();
function cam(c, dt) { const q = DS.cine; if (!DS.on || !q || DS.ph === 'tp') { DS.camOn = false; return false; }
  const S = SZ(), ctr = q.c(), dist = q.r * S; q.t += dt; let a = q.a0 + q.t * q.sp;
  for (let i = 0; i < 14; i++) { TV2.set(ctr.x + Math.sin(a) * dist, ctr.y + q.h * S, ctr.z + Math.cos(a) * dist); if (camFree(TV2)) break; q.a0 += .3; a += .3; }
  if (G.curKey === 'city') try { for (const k of G.cyBldAt(TV2.x, TV2.z, 5)) TV2.y = Math.max(TV2.y, (G.CITY.bld[k][4] || 0) + 8); } catch (e) {} TV2.y = Math.max(TV2.y, gy(TV2.x, TV2.z) + S * .5); lookT.set(ctr.x, ctr.y + q.lh * S, ctr.z);
  if (!DS.camOn) { camP.copy(c.position); look.copy(lookT); DS.camOn = true; } const k = 1 - Math.exp(-2.2 * dt); camP.lerp(TV2, k); look.lerp(lookT, Math.min(1, k * 1.6));
  c.position.copy(camP); c.lookAt(look); return true; }
/* ---------- ⏱️ her kare ---------- */
let zT = 0;
function tick(dt) {
  if (!DS.on) return; if (DS.auto && UI.card.classList.contains('on')) { DS.auto.t -= dt; const el = document.getElementById('dsAuto'); if (el) el.textContent = adT('Otomatik devam') + ': ' + Math.ceil(DS.auto.t); if (DS.auto.t <= 0) { const f = DS.auto.f; DS.auto = null; UI.card.classList.remove('on'); f(); } }
  if (DS.ph === 'tp') { DS.tpT += dt; if (DS.tpOk && !G.teleporting && G.curKey === DS.ch.a) setup(); else if (DS.tpT > 4 && !G.teleporting) { if (G.curKey === DS.ch.a) setup(); else { DS.tpT = 0; const A = G.AREAS[DS.ch.a], sp = DS.ch.sp || [0, -200]; G.teleportTo(DS.ch.a, A.cx + sp[0], A.cz + sp[1], DS.face, null, () => { DS.tpOk = true; }); } } return; }
  if (G.curKey !== DS.ch.a && !G.teleporting) { const keep = DS.back; DS.back = Object.assign({}, keep, { key: null }); exit(false); say('🦶 ' + adT('Dev hikâyesi duraklatıldı (bölge değişti)'), 2.2); return; }
  if (dt <= 0) return;
  if (!DS.normal && !G.giant) G.giant = true;
  try { if (window.__dev && __dev.EG) { if (__dev.EG.list && __dev.EG.list.length) __dev.stop(false); __dev.EG.coolT = Math.max(__dev.EG.coolT || 0, 90); } } catch (e) {}   // 👹 dev istilası hikâyeyi bölmesin
  if (DS.frz) { const P = PP(); P.x = DS.frz.x; P.z = DS.frz.z; try { G.vel.set(0, 0, 0); G.facing = DS.frz.f; } catch (e) {} }
  for (let i = AN.length - 1; i >= 0; i--) { const a = AN[i]; a.t += dt; const u = Math.min(1, a.t / a.d); if (a.f) try { a.f(u, dt); } catch (e) {} if (u >= 1) { AN.splice(i, 1); if (a.end) try { a.end(); } catch (e) { console.warn(e); } } }
  partTick(dt); wxTick(dt); for (const a of DS.npc) npcTick(a, dt);
  const t = G.elapsed || 0, S = SZ();
  if (DS.mk) { const u = DS.mk.userData; u.e.position.y = S * 3.4 + Math.sin(t * 2.4) * S * .3; u.r.rotation.z = t * .8; u.p.material.opacity = .16 + .08 * Math.sin(t * 3); const gl = DS.ch.g[DS.gi]; if (gl) { const s = gl.r * (1 + .06 * Math.sin(t * 4)); u.r.scale.set(s, s, gl.r * 3); } }
  for (const o of DS.fires) for (const f of o.d.userData.fire) { const k = Math.max(0, o.fire) * (.85 + .25 * Math.sin(t * 12 + f.userData.p)); f.scale.set(f.userData.b.x * k + .001, f.userData.b.y * k + .001, f.userData.b.z * k + .001); f.visible = k > .02; }
  for (const o of DS.fires) if (o.fire > .05 && Math.random() < dt * 6) burst(o.d.position.x + R(-20, 20), o.d.position.y + 30, o.d.position.z + R(-12, 12), 2, [0x616161, 0x9e9e9e], 6, 3, 4, -3);
  for (const s of DS.smoke) if (Math.random() < dt * 3) burst(s.x, s.y, s.z, 1, [0xbdbdbd, 0xeeeeee], 3, 3, S * .35, -2);
  if (DS.fount) { DS.fount.t -= dt; if (Math.random() < dt * 30) burst(DS.fount.x, DS.fount.y, DS.fount.z, 3, [0x4fc3f7, 0xb3e5fc], 30, 1.4, 2.2, 25); if (DS.fount.t <= 0) DS.fount = null; }
  if (DS.riv) { const w = DS.riv.userData.w; w.position.y = DS.flood > 0 ? 2.2 + Math.sin(t * 1.3) * 1.4 : .35 + Math.sin(t) * .1; w.scale.x = DS.flood > 0 ? 1.5 : 1; }
  if (DS.sea) DS.sea.position.y = .55 + Math.sin(t * .9) * .25;
  if (DS.zzz || DS.zzzAt) { zT -= dt; if (zT <= 0) { zT = .7; const src = DS.zzzAt ? DS.zzzAt.g.position : PP(), sc = DS.zzzAt ? DS.zzzAt.s : S, z = emojiSp('💤', sc * 1.1), p0 = src.clone(); p0.y += sc * (DS.zzzAt ? .6 : .5); z.position.copy(p0); DS.g.add(z); anim(2.2, u => { z.position.set(p0.x + Math.sin(u * 6) * sc * .3, p0.y + u * sc * 1.8, p0.z); z.material.opacity = 1 - u; }, () => DS.g.remove(z)); } }
  if (DS.carry.length) { const P = PP(), f = G.facing; DS.carry.forEach((r, i) => { const s = (r.userData.s || 14) / Math.max(1, DS.ch.sz); r.position.set(P.x + Math.sin(f) * S * .55, P.y + S * (1 + i * .5 * s) , P.z + Math.cos(f) * S * .55); r.rotation.y = f; r.scale.setScalar(.55); }); }
  ui(); if (!document.body.classList.contains('dsimOn')) document.body.classList.add('dsimOn'); if (DS.tint) { UI.tint.style.background = DS.tint[0]; UI.tint.style.opacity = DS.tint[1]; } else UI.tint.style.opacity = 0;
  if (DS.ph === 'intro') { DS.capT += dt; if (DS.capT > 3) { if (!DS.capQ.length) { if (DS.capT > 3.3) play(); } else { UI.cap.innerHTML = DS.capQ.shift(); UI.cap.classList.add('on'); DS.capT = 0; snd('ui', { gain: .25 }); } } else if (DS.capT > 2.6 && DS.capQ.length === 0) UI.cap.classList.remove('on'); }
  else if (DS.ph === 'play') { const gl = DS.ch.g[DS.gi]; if (gl) { const [x, z] = WX(gl.at[0], gl.at[1]); if (dXZ(x, z) < gl.r) scene(); } hudTick(); }
  else if (DS.ph === 'scene') { DS.sceneT -= dt; if (DS.sceneT <= 0) goalDone(); }
}
function ground(x, z, y, g) { for (const h of DS.hills) { const d = Math.hypot(x - h.x, z - h.z); if (d < h.r) g = Math.max(g, hillH(h.h, d / h.r)); } return g; }
Object.assign(DS, { solid: [], fires: [], smoke: [], hills: [], stones: [], gst: [], capQ: [] });
window.__dsim = { DS, ST, FX, PB, ENV, menu, start, exit, tick, cam, ctl, pose, ground, gOn: () => DS.on && DS.hills.length > 0, look, lockG: () => { if (!DS.on || DS.ph === 'off') return false; say('🦶 ' + adT('Hikâyede dev kalırsın — çıkmak için ✖'), 1.6); return true; }, gentle: () => DS.on, ui: () => DS.menuOn || (UI && (UI.card.classList.contains('on') || UI.ch.classList.contains('on'))), load, play, scene, goalDone };
})(window.__sftG);

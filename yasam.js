/* 🧬 S.F.T · Hayat Modu (yasam.js) — sehir.js yükler, window.__sx ile bağlanır.
   Telefondan başlatılır: seçtiğin karakterle 6 yaşından 60 yaşına kadar bir hayat yaşarsın. Hikâye uzunluğu (her yaş kaç gün),
   gün uzunluğu (bir gün kaç dakika) ve saat istenince ayarlanır. İlkokul → ortaokul → LGS → lise → YKS → üniversite → iş;
   ödev, sınav, karne, mezuniyet; 18 yaşından sonra aşk hayatı (kimden hoşlandığını seçersin), evlilik, çocuk; market, AVM, poşet taşıma,
   spor, hafta sonu, bayram, yaz tatili (deniz, tekne turu, otel), kışın kar. Hepsi dev uyumlu: devken herkes kaçar, eşin şaşırır,
   kapalı yerde büyürsen bina yıkılır (kimse ezilmez, önce herkes kaçar), uzunsan insanlar laf atar, eşini omzuna alabilirsin. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => (G.adT ? G.adT(s) : s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built, AC = () => G.AREAS.city, KN = () => window.__kent;
const fmt = n => Math.round(n).toLocaleString('tr-TR'), hhmm = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
const msg = (t, d = 2.4) => { try { G.showMsg(t, d); } catch (e) {} }, snd = (k, o) => { try { G.play(k, o || { gain: .5 }); } catch (e) {} };
const KEY = 'sftYasam';
let L = null; try { L = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
const save = () => { try { if (L) localStorage.setItem(KEY, JSON.stringify(L)); else localStorage.removeItem(KEY); } catch (e) {} };
const Y = { tasks: [], modal: false, lastT: null, giantWas: false, tallT: 8, fam: { sp: null, kids: [], mom: null, dad: null }, follow: false, shoulder: false, bags: [], boat: false, snow: null, oldDay: null, sayT: 5, famT: 0, evPending: null };

/* ---------- 📅 takvim: bir okul / iş yılı 16 ana günden oluşur; kısa hikâyede bunların bir kısmı yaşanır ---------- */
const SLOT16 = [['Eylül', 'first'], ['Eylül', 'wkend'], ['Ekim', 'day'], ['Ekim', 'b29'], ['Kasım', 'day'], ['Aralık', 'wkend'], ['Ocak', 'exam'], ['Ocak', 'karne1'], ['Şubat', 'day'], ['Mart', 'wkend'], ['Nisan', 'b23'], ['Mayıs', 'exam'], ['Haziran', 'big'], ['Haziran', 'karne'], ['Temmuz', 'summer'], ['Ağustos', 'summer2']];
const SUB = { 4: [0, 6, 12, 14], 8: [0, 2, 5, 6, 11, 12, 13, 14], 16: [...Array(16).keys()] };
const SEAS = { Aralık: 'kış', Ocak: 'kış', Şubat: 'kış', Mart: 'bahar', Nisan: 'bahar', Mayıs: 'bahar', Haziran: 'yaz', Temmuz: 'yaz', Ağustos: 'yaz', Eylül: 'sonbahar', Ekim: 'sonbahar', Kasım: 'sonbahar' }, SIC = { kış: '❄️', bahar: '🌸', yaz: '☀️', sonbahar: '🍂' };
const slotOf = () => SLOT16[SUB[L.dpy][L.yi]] || SLOT16[0], hasKarne = () => SUB[L.dpy].includes(13);
const DNAME = { okul: 'Okul günü', sinav: 'Sınav günü', lgs: 'LGS günü', yks: 'YKS günü', karne: 'Karne günü', karne1: 'Yarıyıl karnesi', bayram: 'Bayram', haftasonu: 'Hafta sonu', tatil: 'Yaz tatili', kampus: 'Üniversite günü', vize: 'Final sınavı', mezun: 'Mezuniyet', is: 'İş günü', izin: 'Yıllık izin', isara: 'İş arama günü' };

/* ---------- 🎓 eğitim ve meslekler ---------- */
const LISE = [['fen', '🔬', 'Fen Lisesi', 470, 30], ['anadolu', '📘', 'Anadolu Lisesi', 390, 15], ['spor', '🏃', 'Spor Lisesi', 260, 5], ['meslek', '🔧', 'Meslek Lisesi', 0, 0]];
const PROGS = [['tip', '🩺', 'Tıp Fakültesi', 520, 6], ['muh', '💻', 'Bilgisayar Mühendisliği', 470, 4], ['hukuk', '⚖️', 'Hukuk Fakültesi', 450, 4], ['mimar', '📐', 'Mimarlık', 430, 4], ['egitim', '📚', 'Öğretmenlik', 380, 4], ['isletme', '🧮', 'İşletme', 330, 4], ['spor', '🏋️', 'Spor Bilimleri', 290, 4], ['asci', '👨‍🍳', 'Aşçılık (önlisans)', 200, 2]];
const JOBS = { doktor: ['🩺', 'Doktor', 'tip', 95000, 'hospital'], muhendis: ['💻', 'Yazılım Mühendisi', 'muh', 82000, 'jobs'], avukat: ['⚖️', 'Avukat', 'hukuk', 72000, 'jobs'], mimar: ['📐', 'Mimar', 'mimar', 64000, 'jobs'], ogretmen: ['📚', 'Öğretmen', 'egitim', 46000, 'school'],
  muhasebe: ['🧮', 'Muhasebeci', 'isletme', 43000, 'bank'], antrenor: ['🏋️', 'Antrenör', 'spor', 39000, 'gym'], asci: ['👨‍🍳', 'Aşçı', 'asci', 34000, 'rest1'], polis: ['👮', 'Polis', 'lise', 41000, 'police'], kasiyer: ['🛒', 'Kasiyer', '-', 26000, 'market'], kurye: ['🛵', 'Kurye', '-', 27000, 'rest2'], garson: ['🍽️', 'Garson', '-', 25000, 'rest1'] };
const NAMES = { k: ['Elif', 'Zeynep', 'Defne', 'Selin', 'Melis', 'Ceren', 'Duru', 'İrem', 'Ecrin', 'Nehir', 'Asya', 'Ela'], e: ['Emre', 'Can', 'Mert', 'Burak', 'Kerem', 'Arda', 'Kaan', 'Yusuf', 'Efe', 'Alp', 'Ege', 'Deniz'] };
const KIDN = ['Aras', 'Lina', 'Poyraz', 'Masal', 'Atlas', 'Mira', 'Çınar', 'Lal', 'Doruk', 'Ada'];

/* ---------- ❓ soru bankası (Türkiye müfredatı tadında) ---------- */
const QB = {
  ilk: [['7 + 5 = ?', ['11', '12', '13', '14'], 1], ['3 × 4 = ?', ['7', '12', '14', '10'], 1], ['15 − 8 = ?', ['6', '7', '8', '9'], 1], ['Türkiye\'nin başkenti?', ['İstanbul', 'İzmir', 'Ankara', 'Bursa'], 2], ['Bir haftada kaç gün var?', ['5', '6', '7', '8'], 2],
    ['Hangisi sesli harf?', ['b', 'e', 'k', 'm'], 1], ['Güneş hangi yönden doğar?', ['Batı', 'Doğu', 'Kuzey', 'Güney'], 1], ['Hangisi memeli?', ['Balık', 'Kedi', 'Kurbağa', 'Kartal'], 1], ['12 ÷ 3 = ?', ['3', '4', '6', '9'], 1], ['Bir düzine kaç tane?', ['10', '12', '20', '6'], 1],
    ['"Ev" kelimesinin çoğulu?', ['Evli', 'Evler', 'Evde', 'Evci'], 1], ['Bitkiler ne ile beslenir?', ['Işık ve su', 'Taş', 'Plastik', 'Şeker'], 0], ['En büyük rakam?', ['7', '8', '9', '10'], 2], ['Saat 3\'ten 2 saat sonra?', ['4', '5', '6', '1'], 1], ['Kırmızı + sarı = ?', ['Yeşil', 'Mor', 'Turuncu', 'Mavi'], 2]],
  orta: [['1/2 + 1/4 = ?', ['2/6', '3/4', '1/8', '2/4'], 1], ['Üçgenin iç açıları toplamı?', ['90°', '180°', '270°', '360°'], 1], ['2³ = ?', ['6', '8', '9', '12'], 1], ['Cumhuriyet hangi yıl ilan edildi?', ['1919', '1920', '1923', '1938'], 2], ['İstiklal Marşı\'nın şairi?', ['Mehmet Akif Ersoy', 'Yunus Emre', 'Nazım Hikmet', 'Ziya Gökalp'], 0],
    ['|−7| = ?', ['−7', '0', '7', '14'], 2], ['150\'nin %20\'si?', ['20', '25', '30', '35'], 2], ['Hangisi asal sayı?', ['9', '15', '17', '21'], 2], ['Fotosentez nerede olur?', ['Mitokondri', 'Kloroplast', 'Çekirdek', 'Ribozom'], 1], ['"Book" ne demek?', ['Masa', 'Kitap', 'Kalem', 'Defter'], 1],
    ['Suyun kaynama noktası (deniz seviyesi)?', ['50 °C', '90 °C', '100 °C', '120 °C'], 2], ['Atom çekirdeğinde hangisi yoktur?', ['Proton', 'Nötron', 'Elektron', 'Hiçbiri'], 2], ['x + 9 = 15 ise x?', ['5', '6', '7', '24'], 1], ['Türkiye kaç coğrafi bölgeye ayrılır?', ['5', '6', '7', '8'], 2], ['Dünyanın uydusu?', ['Mars', 'Ay', 'Güneş', 'Venüs'], 1]],
  lise: [['2x + 6 = 14 ise x?', ['3', '4', '5', '10'], 1], ['sin 30° = ?', ['0', '1/2', '√2/2', '1'], 1], ['log₁₀ 1000 = ?', ['2', '3', '10', '100'], 1], ['Newton\'un 2. yasası?', ['E = mc²', 'F = m·a', 'V = I·R', 'P = V/t'], 1], ['DNA\'nın yapı birimi?', ['Amino asit', 'Nükleotit', 'Glikoz', 'Yağ asidi'], 1],
    ['Divan şiirinin nazım birimi?', ['Dörtlük', 'Beyit', 'Bent', 'Kıta'], 1], ['Malazgirt Savaşı hangi yıl?', ['1071', '1176', '1299', '1453'], 0], ['pH = 7 olan çözelti?', ['Asit', 'Baz', 'Nötr', 'Tuz'], 2], ['x²\'nin türevi?', ['x', '2x', 'x³/3', '2'], 1], ['Ohm yasası?', ['V = I·R', 'F = m·a', 'P = m·v', 'Q = m·c·ΔT'], 0],
    ['Osmanlı Devleti\'nin kurucusu?', ['Orhan Bey', 'Osman Bey', 'Ertuğrul Gazi', 'Fatih'], 1], ['"Go" fiilinin geçmiş hali?', ['Goed', 'Gone', 'Went', 'Going'], 2], ['Işığın kırılması hangi olaya örnek?', ['Gökkuşağı', 'Yankı', 'Erime', 'Paslanma'], 0], ['Bir zarın 6 gelme olasılığı?', ['1/2', '1/3', '1/6', '1/12'], 2], ['Hücrenin enerji merkezi?', ['Lizozom', 'Golgi', 'Mitokondri', 'Koful'], 2]],
  uni: [['Arz artarsa (talep sabit) fiyat?', ['Artar', 'Düşer', 'Değişmez', 'Sıfırlanır'], 1], ['Kalp kaç odacıklıdır?', ['2', '3', '4', '5'], 2], ['O(n log n) çalışan sıralama?', ['Kabarcık', 'Birleştirme', 'Seçme', 'Ekleme'], 1], ['Anayasaya aykırılığı kim denetler?', ['Danıştay', 'Yargıtay', 'Anayasa Mahkemesi', 'Sayıştay'], 2],
    ['Betonarmede çeliğin görevi?', ['Çekme', 'Basınç', 'Renk', 'Isı'], 0], ['Bilanço eşitliği?', ['Varlık = Kaynak', 'Gelir = Gider', 'Kâr = Zarar', 'Borç = 0'], 0], ['Kas büyümesi için en gerekli?', ['Protein', 'Şeker', 'Tuz', 'Kafein'], 0], ['Ekmek hamuru neyle kabarır?', ['Maya', 'Tuz', 'Su', 'Un'], 0],
    ['Bir öğretim yönteminde "geri bildirim" ne işe yarar?', ['Öğrenmeyi güçlendirir', 'Süreyi uzatır', 'Notu düşürür', 'Hiçbir şey'], 0], ['İnsan vücudundaki en büyük organ?', ['Karaciğer', 'Deri', 'Akciğer', 'Beyin'], 1]] };
const WQ = {   // 💼 iş başında görevler
  doktor: [['Ateş + öksürük + boğaz ağrısı?', ['Grip', 'Kırık', 'Gastrit', 'Migren'], 0], ['Kanamada ilk yapılacak?', ['Bastırmak', 'Yıkamak', 'Isıtmak', 'Beklemek'], 0], ['Normal vücut ısısı?', ['33 °C', '36,5 °C', '39 °C', '41 °C'], 1]],
  muhendis: [['Hata ayıklamada ilk adım?', ['Hatayı yeniden üretmek', 'Bilgisayarı atmak', 'Kodu silmek', 'Uyumak'], 0], ['1 KB kaç bayt (ikili)?', ['1000', '1024', '512', '2048'], 1], ['Sürüm kontrol aracı?', ['Git', 'Paint', 'Excel', 'Zip'], 0]],
  avukat: [['Sanık suçlu kanıtlanana kadar?', ['Suçludur', 'Masumdur', 'Tutukludur', 'Cezalıdır'], 1], ['Dava açma dilekçesi kime verilir?', ['Mahkemeye', 'Bankaya', 'Okula', 'Belediyeye'], 0], ['Sözleşmenin olmazsa olmazı?', ['İrade uyumu', 'Renkli kâğıt', 'Fotoğraf', 'Mühür'], 0]],
  mimar: [['Ölçek 1/100 ise 1 cm kaç m?', ['0,1', '1', '10', '100'], 1], ['Deprem için en önemli?', ['Zemin etüdü', 'Boya rengi', 'Perde', 'Halı'], 0], ['Güney cephe neyi artırır?', ['Güneş ışığı', 'Rüzgâr', 'Gürültü', 'Nem'], 0]],
  ogretmen: [['Derste dikkat dağıldı. Ne yaparsın?', ['Kısa bir oyunla toparlarım', 'Bağırırım', 'Dersi bırakırım', 'Telefona bakarım'], 0], ['Öğrenci yanlış cevap verdi:', ['Teşvik edip ipucu veririm', 'Gülerim', 'Kızarım', 'Geçerim'], 0], ['48 ÷ 6 = ?', ['6', '7', '8', '9'], 2]],
  muhasebe: [['%18 KDV\'li 100 ₺ ürün kaç ₺?', ['108', '118', '180', '100'], 1], ['Bilanço hangi tabloda?', ['Mali tablolar', 'Menü', 'Takvim', 'Harita'], 0], ['Gelir − gider = ?', ['Kâr / zarar', 'Varlık', 'Borç', 'Sermaye'], 0]],
  antrenor: [['Antrenmandan önce?', ['Isınma', 'Ağır yemek', 'Uyku', 'Hiçbir şey'], 0], ['Kas ağrısında?', ['Dinlenme', 'Daha ağır yük', 'Sigara', 'Şeker'], 0], ['Kardiyo neyi güçlendirir?', ['Kalp ve akciğer', 'Saçı', 'Tırnağı', 'Gözü'], 0]],
  asci: [['Makarna suyuna ne konur?', ['Tuz', 'Şeker', 'Sirke', 'Süt'], 0], ['Et hangi sıcaklıkta güvenle pişer?', ['30 °C', '45 °C', '70 °C', '5 °C'], 2], ['Mutfakta önce ne yıkanır?', ['Eller', 'Tava', 'Tabak', 'Masa'], 0]],
  polis: [['Trafik kazasında ilk iş?', ['Bölgeyi güvenli yapmak', 'Fotoğraf çekmek', 'Uzaklaşmak', 'Korna çalmak'], 0], ['Kayıp çocuk bulundu:', ['Ailesine ulaşırım', 'Bırakırım', 'Kızarım', 'Beklerim'], 0], ['Acil çağrı numarası?', ['112', '155', '177', '110'], 0]],
  kasiyer: [['50 ₺ verdi, 37 ₺\'lik alışveriş. Para üstü?', ['11', '13', '17', '23'], 1], ['3 ekmek × 15 ₺ = ?', ['30', '45', '50', '60'], 1], ['Müşteri poşet istedi:', ['Veririm', 'Görmezden gelirim', 'Kızarım', 'Kapatırım'], 0]],
  kurye: [['Paket nasıl taşınır?', ['Dik ve dikkatli', 'Ters', 'Fırlatarak', 'Açıp'], 0], ['Kırmızı ışık yandı:', ['Dururum', 'Geçerim', 'Korna çalarım', 'Hızlanırım'], 0], ['Adres yanlış:', ['Müşteriyi ararım', 'Paketi atarım', 'Eve dönerim', 'Bekleyip giderim'], 0]],
  garson: [['Masaya önce ne gelir?', ['Menü ve su', 'Hesap', 'Tatlı', 'Kahve'], 0], ['Müşteri soğuk yemek dedi:', ['Özür dileyip ısıtırım', 'Tartışırım', 'Gülerim', 'Giderim'], 0], ['4 çay × 10 ₺ = ?', ['30', '40', '44', '14'], 1]] };

/* ---------- 🗺️ yerler ---------- */
function lot(k) { const C = G.CITY, L0 = C && C.lots && C.lots[k]; return L0 && L0.spot ? { x: L0.spot.x, z: L0.spot.z } : L0 ? { x: L0.x, z: L0.z } : null; }
function place(k) { const LI = KN() && KN().LIFE; if (LI && LI[k] && LI[k].door) return LI[k].door; if (k === 'pier') return LI && LI.pier ? { x: LI.pier.x, z: LI.pier.z + 2 } : null; if (k === 'track') return LI && LI.track ? { x: LI.track.x, z: LI.track.z - 30 } : null; if (k === 'beach') { const b = G.CITY && G.CITY.lots && G.CITY.lots.beach; return b ? { x: b.spot.x, z: b.spot.z } : null; } return lot(k); }
const PN = { home: '🏠 Ev', school: '🏫 Okul', uni: '🎓 Kampüs', market: '🛒 Market', avm: '🛍️ AVM', hotel: '🏨 Otel', pier: '🛥️ İskele', beach: '🏖️ Plaj', court: '🏀 Basket sahası', gym: '🏋️ Spor salonu', plaza: '⛲ Meydan', rest1: '☕ Kafe', rest2: '🍕 Pizzacı', hospital: '🏥 Hastane', jobs: '🏢 İş merkezi', bank: '🏦 Banka', police: '👮 Karakol', track: '🏃 Koşu pisti' };
function dist(p) { if (!p) return 1e9; const A = AC(), P = G.player.position; return Math.hypot(A.cx + p.x - P.x, A.cz + p.z - P.z); }

/* ---------- 🧮 hesaplar ---------- */
const stage = () => { if (L.age >= 60) return 'emekli'; if (L.age <= 17) return L.age <= 9 ? 'ilk' : L.age <= 13 ? 'orta' : 'lise'; if (L.uni && L.uniY < L.uni[4]) return 'uni'; return L.job ? 'is' : 'issiz'; };
const grade = () => L.age - 5, stName = () => { const s = stage(); return s === 'ilk' ? `${grade()}. sınıf · İlkokul` : s === 'orta' ? `${grade()}. sınıf · Ortaokul` : s === 'lise' ? `${grade()}. sınıf · ${L.lise ? L.lise[2] : 'Lise'}` : s === 'uni' ? `${L.uni ? L.uni[2] : 'Üniversite'} · ${L.uniY + 1}. sınıf` : s === 'is' ? `${JOBS[L.job][0]} ${JOBS[L.job][1]}${L.sen ? ' (kıdemli)' : ''}` : s === 'issiz' ? 'İş arıyor' : 'Emekli'; };
function kindOf() {
  const [, s] = slotOf(), st = stage(), stud = st === 'ilk' || st === 'orta' || st === 'lise';
  if (s === 'wkend') return 'haftasonu'; if (s === 'b29' || s === 'b23') return 'bayram';
  if (stud) { if (s === 'summer' || s === 'summer2') return 'tatil'; if (s === 'big') return grade() === 8 && !L.lgs ? 'lgs' : grade() === 12 && !L.yks ? 'yks' : 'sinav'; if (s === 'exam') return 'sinav'; if (s === 'karne') return 'karne'; if (s === 'karne1') return 'karne1'; return 'okul'; }
  if (st === 'uni') { if (s === 'summer' || s === 'summer2') return 'tatil'; if (s === 'exam' || s === 'big') return 'vize'; if (s === 'karne') return L.uniY >= L.uni[4] - 1 ? 'mezun' : 'vize'; return 'kampus'; }
  if (st === 'is') return s === 'summer' ? 'izin' : 'is';
  return s === 'summer' ? 'tatil' : 'isara';
}
const daysPerYear = () => SUB[L.dpy].length, workDays = () => SUB[L.dpy].filter(i => !['wkend', 'b29', 'b23', 'summer'].includes(SLOT16[i][1])).length;

/* ---------- 🎒 çanta ---------- */
const ITEMS = { canta: ['🎒', 'Okul çantası', 'Kitapların, kalemlerin içinde.'], kalem: ['✏️', 'Kalem kutusu', 'Ödev için şart.'], lgs: ['🏅', 'LGS sonuç belgesi', ''], liseD: ['📜', 'Lise diploması', ''], yks: ['🎯', 'YKS sonuç belgesi', ''], uniD: ['🎓', 'Üniversite diploması', ''],
  kimlik: ['🪪', 'Kimlik kartı', '18 yaşındasın!'], ehliyet: ['🚗', 'Ehliyet', 'Araba kullanabilirsin.'], maas: ['💳', 'Maaş kartı', 'Maaşın buraya yatar.'], alyans: ['💍', 'Alyans', 'Evlilik teklifi için.'], evAnahtar: ['🔑', 'Ev anahtarı', 'Senin evin.'], arabaAnahtar: ['🔐', 'Araba anahtarı', 'Kullan: arabanı çağır.'],
  mayo: ['🩱', 'Mayo ve havlu', 'Kullan: plaja git.'], tekne: ['🎫', 'Tekne turu bileti', 'İskelede kullan.'], otel: ['🛎️', 'Otel oda kartı', 'Otelde uyuyabilirsin.'], spor: ['🎽', 'Spor çantası', 'Kullan: spor salonuna git.'], poset: ['🛍️', 'Alışveriş poşetleri', 'Eve götür.'], pasta: ['🎂', 'Doğum günü pastası', 'Afiyet olsun!'], karne: ['📘', 'Karneler', ''], kedi: ['🐱', 'Sokak kedisi', 'Seni çok seviyor.'] };
function give(k, note) { if (!L.inv[k]) L.inv[k] = { n: 0, note: '' }; L.inv[k].n++; if (note) L.inv[k].note = note; msg(`🎒 ${ITEMS[k][0]} ${adT(ITEMS[k][1])}${note ? ' · ' + note : ''}`, 2.4); }
function take(k) { if (!L.inv[k]) return false; if (--L.inv[k].n <= 0) delete L.inv[k]; return true; }
function useItem(k) {
  if (k === 'mayo' || k === 'arabaAnahtar' || k === 'spor') { closePanel(); if (k === 'mayo') tp('beach'); else if (k === 'spor') tp('gym'); else { try { G.nvSpawn('sft', true); msg(adT('🚗 Araban geldi!'), 1.8); } catch (e) {} } return; }
  if (k === 'pasta') { take(k); L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); msg(adT('🎂 Afiyet olsun! 😋'), 1.8); save(); refresh(); return; }
  msg(`${ITEMS[k][0]} ${adT(ITEMS[k][2] || ITEMS[k][1])}`, 2);
}
function tp(k) { const p = place(k); if (!p || !inCity()) return; const A = AC(); try { G.teleportTo('city', A.cx + p.x, A.cz + p.z + 2, Math.PI, PN[k] ? adT(PN[k]) : null); } catch (e) {} }

/* ---------- 🖼️ arayüz ---------- */
function css() {
  if ($('yaCss')) return; const s = document.createElement('style'); s.id = 'yaCss';
  s.textContent = `#yaHud{position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top));transform:translateX(-50%);z-index:46;background:rgba(18,22,38,.8);color:#fff;border-radius:14px;padding:4px 10px;font:600 12px system-ui;display:none;max-width:min(440px,58vw);text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35);cursor:pointer;backdrop-filter:blur(6px)}
#yaHud b{color:#ffd166}#yaHud .tk{display:block;font-weight:700;color:#b9f6ca;margin-top:1px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media (max-width:640px){#yaHud{top:calc(96px + env(safe-area-inset-top));max-width:72vw;font-size:11px}#yaHud .tk{font-size:11px}}
#yaPanel,#yaModal{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(5,8,18,.55)}
#yaPanel>div,#yaModal>div{background:#fffdf7;color:#1b1b1b;border-radius:20px;width:min(560px,94vw);max-height:86vh;overflow:auto;padding:14px 16px;font:15px system-ui;box-shadow:0 10px 40px rgba(0,0,0,.4)}
.yaT{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.yaT button{flex:1 0 auto;border:0;border-radius:12px;padding:8px 10px;background:#eee;font:700 13px system-ui}.yaT button.on{background:#1565c0;color:#fff}
.yaB{display:block;width:100%;margin:6px 0;border:0;border-radius:14px;padding:12px;font:700 15px system-ui;background:#e3f2fd;color:#0d47a1;text-align:left}.yaB small{display:block;font-weight:500;color:#455a64;font-size:12px;margin-top:2px}
.yaB.ok{background:#c8e6c9;color:#1b5e20}.yaB.no{background:#ffcdd2;color:#b71c1c}.yaB.go{background:#1565c0;color:#fff;text-align:center}.yaB.dim{opacity:.55}
.yaS{display:grid;grid-template-columns:1fr 1fr;gap:6px}.yaS div{background:#f1f3f5;border-radius:12px;padding:8px}.yaS i{display:block;height:7px;border-radius:5px;background:#ddd;margin-top:5px;overflow:hidden}.yaS i b{display:block;height:100%;background:linear-gradient(90deg,#43a047,#c0ca33)}
.yaH{margin:2px 0 8px;font:800 19px system-ui}.yaQ{font:700 18px system-ui;margin:8px 0 12px}.yaR{display:flex;gap:8px;flex-wrap:wrap}.yaR>*{flex:1}.yaTm{height:6px;background:#e0e0e0;border-radius:4px;overflow:hidden;margin:6px 0}.yaTm b{display:block;height:100%;background:#ff7043}
.yaSel{width:100%;padding:10px;border-radius:12px;border:1px solid #ccc;font:15px system-ui;margin:4px 0 10px}`;
  document.head.appendChild(s);
  for (const id of ['yaHud', 'yaPanel', 'yaModal']) { const d = document.createElement('div'); d.id = id; if (id !== 'yaHud') d.innerHTML = '<div></div>'; document.body.appendChild(d); }
  $('yaHud').addEventListener('click', () => openPanel('bugun'));
  $('yaPanel').addEventListener('click', e => { if (e.target.id === 'yaPanel') closePanel(); });
}
function unlock() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
// 🗨️ seçim penceresi: modal({ title, text, opts: [[etiket, alt, fn, sınıf]] })
function modal(o) {
  css(); unlock(); Y.modal = true; const box = $('yaModal').firstChild;
  box.innerHTML = `<div class="yaH">${o.title || ''}</div>${o.text ? `<div style="margin-bottom:8px;line-height:1.45">${o.text}</div>` : ''}` + (o.html || '') + (o.opts || []).map((q, i) => `<button class="yaB ${q[3] || ''}" data-i="${i}">${q[0]}${q[1] ? `<small>${q[1]}</small>` : ''}</button>`).join('');
  $('yaModal').style.display = 'flex';
  box.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { const q = o.opts[+b.dataset.i]; if (!q[4]) closeModal(); try { q[2] && q[2](); } catch (e) { console.warn('yasam', e); } });
  if (o.after) o.after(box);
}
function relock() { setTimeout(() => { if (!Y.modal && G.started && !G.touchMode && !G.paused) try { G.tryLock(); } catch (e) {} }, 90); }
function closeModal() { Y.modal = false; $('yaModal').style.display = 'none'; if (Y.qTimer) { clearInterval(Y.qTimer); Y.qTimer = null; } relock(); }
// ❓ sınav penceresi: n soru, sonunda cb(doğru, toplam)
function quiz(level, n, title, cb, timed) {
  const bank = (QB[level] || WQ[level] || QB.ilk).slice(), qs = []; while (qs.length < n && bank.length) qs.push(bank.splice((Math.random() * bank.length) | 0, 1)[0]); if (qs.length < n) qs.push(...(QB[level] || QB.ilk).slice(0, n - qs.length));
  let i = 0, ok = 0; const ask = () => {
    if (i >= qs.length) { closeModal(); snd(ok >= qs.length * .6 ? 'coin' : 'pop'); cb(ok, qs.length); return; }
    const [q, opts, c] = qs[i], tl = timed ? 15 : 0;
    modal({ title: `${title} · ${i + 1}/${qs.length}`, html: (tl ? '<div class="yaTm"><b style="width:100%"></b></div>' : '') + `<div class="yaQ">${q}</div>`, opts: opts.map((t, k) => [`${k + 1}) ${t}`, '', () => { if (k === c) { ok++; snd('coin', { gain: .25 }); } else snd('ui'); i++; setTimeout(ask, 60); }]),
      after: box => { if (!tl) return; const bar = box.querySelector('.yaTm b'), t0 = Date.now(); Y.qTimer = setInterval(() => { const f = 1 - (Date.now() - t0) / (tl * 1000); if (bar) bar.style.width = Math.max(0, f * 100) + '%'; if (f <= 0) { clearInterval(Y.qTimer); Y.qTimer = null; i++; ask(); } }, 100); } });
  }; ask();
}
function stBar(k, ic, ad) { const v = Math.round(L.st[k]); return `<div>${ic} ${ad} <b style="float:right">${v}</b><i><b style="width:${v}%"></b></i></div>`; }
function openPanel(tab) {
  css(); if (!L) return setup(); unlock(); Y.modal = true; Y.tab = tab || Y.tab || 'bugun'; const P = $('yaPanel').firstChild, [mon] = slotOf(), seas = SEAS[mon];
  const tabs = [['bugun', '📋 Bugün'], ['durum', '📊 Durum'], ['egitim', stage() === 'is' || stage() === 'issiz' ? '💼 İş' : '🎓 Okul'], ['ask', '💘 Aşk & aile'], ['canta', '🎒 Çanta'], ['ayar', '⚙️ Ayarlar']];
  let body = '';
  if (Y.tab === 'bugun') {
    body = `<div style="margin-bottom:6px">${SIC[seas]} <b>${mon}</b> · ${adT(DNAME[L.kind] || '')} · 🕐 ${hhmm(G.DAY.t)} · 💰 ${fmt(L.para)} ₺</div>` + Y.tasks.map((t, i) => `<button class="yaB ${t.done ? 'ok' : t.opt ? 'dim' : ''}" data-t="${i}">${t.done ? '✅' : t.ic} ${adT(t.t)}${t.opt ? ' <small style="display:inline">(' + adT('isteğe bağlı') + ')</small>' : ''}<small>${t.at ? PN[t.at] + ' · ' + (inCity() ? Math.round(dist(place(t.at))) + ' m · ' + adT('dokun: oraya ışınlan') : '') : adT('dokun: hemen yap')}</small></button>`).join('')
      + `<div class="yaR"><button class="yaB go" data-a="sleep">😴 ${adT('Uyu (günü bitir)')}</button><button class="yaB go" data-a="skip" style="background:#6a1b9a">⏭️ ${adT('Günü hızlı geç')}</button></div>`
      + (L.love && L.love.married ? `<button class="yaB" data-a="fol">${Y.follow ? '🚶 ' + adT('Eşin evde kalsın') : '🤝 ' + adT('Eşini yanına çağır')}</button>` : '') + (G.giant && Y.fam.sp ? `<button class="yaB" data-a="sh">${Y.shoulder ? '⬇️ ' + adT('Eşini omzundan indir') : '🧍 ' + adT('Eşini omzuna al')}</button>` : '') + (Y.bags.length ? `<button class="yaB" data-a="drop">🛍️ ${adT('Poşetleri bırak')}</button>` : '');
  } else if (Y.tab === 'durum') {
    body = `<div class="yaH">${L.name} · ${L.age} ${adT('yaş')}</div><div style="margin-bottom:8px">${adT(stName())} · 💰 ${fmt(L.para)} ₺</div><div class="yaS">` + stBar('ders', '📚', adT('Ders')) + stBar('saglik', '❤️', adT('Sağlık')) + stBar('mutlu', '😊', adT('Mutluluk')) + stBar('kond', '💪', adT('Kondisyon')) + stBar('sosyal', '🤝', adT('Sosyal')) + stBar('kariyer', '💼', adT('Kariyer')) + '</div>'
      + `<div style="margin-top:10px;font-size:13px;color:#555">${(L.log || []).slice(-8).reverse().map(x => '• ' + x).join('<br>')}</div>`;
  } else if (Y.tab === 'egitim') {
    const k = L.karne.slice(-1)[0]; body = `<div class="yaH">${adT(stName())}</div>` + (L.lgs ? `<div>🏅 LGS: <b>${L.lgs}</b> ${adT('puan')}${L.lise ? ' → ' + L.lise[1] + ' ' + adT(L.lise[2]) : ''}</div>` : '') + (L.yks ? `<div>🎯 YKS: <b>${L.yks}</b> ${adT('puan')}${L.uni ? ' → ' + L.uni[1] + ' ' + adT(L.uni[2]) : ''}</div>` : '')
      + (k ? `<div style="margin-top:6px">📘 ${adT('Son karne')} (${k.g}. ${adT('sınıf')}): ${Object.entries(k.n).map(([a, b]) => `${a} <b>${b}</b>`).join(' · ')} · ${adT('ort.')} <b>${k.avg}</b>${k.belge ? ' · ' + k.belge : ''}</div>` : '')
      + (L.job ? `<div style="margin-top:8px">${JOBS[L.job][0]} <b>${adT(JOBS[L.job][1])}</b> · ${adT('maaş')} ${fmt(L.salary)} ₺/${adT('ay')} · ${adT('performans')} ${Math.round(L.perf)}</div>` : '') + (stage() === 'issiz' || stage() === 'is' ? `<button class="yaB" data-a="jobs">💼 ${adT('İş ilanlarına bak')}</button>` : '');
  } else if (Y.tab === 'ask') {
    const lv = L.love; body = L.age < 18 ? `<div class="yaH">👨‍👩‍👧 ${adT('Ailen')}</div><div>${adT('Annen ve baban seninle. Aşk hayatı 18 yaşından sonra başlar.')}</div>`
      : !lv || !lv.g ? `<div class="yaH">💘 ${adT('Aşk hayatı')}</div><button class="yaB" data-a="love">💘 ${adT('Aşk hayatını başlat (kimden hoşlandığını seç)')}</button>`
      : `<div class="yaH">💘 ${lv.name ? lv.name : adT('Henüz kimseyle tanışmadın')}</div>` + (lv.name ? `<div>${lv.married ? '💍 ' + adT('Evlisiniz') : '💑 ' + adT('Sevgilisiniz')} · ❤️ ${Math.round(lv.rel)}/100</div>` : '') + (lv.kids && lv.kids.length ? `<div>👶 ${lv.kids.map(c => c.name + ' (' + c.age + ')').join(', ')}</div>` : '')
        + (lv.name && !lv.married && lv.rel >= 70 && L.age >= 22 ? `<button class="yaB" data-a="propose">💍 ${adT('Evlenme teklif et')}${L.inv.alyans ? '' : ' — ' + adT('önce AVM kuyumcudan alyans al')}</button>` : '');
  } else if (Y.tab === 'canta') {
    const ks = Object.keys(L.inv); body = ks.length ? ks.map(k => `<button class="yaB" data-u="${k}">${ITEMS[k][0]} ${adT(ITEMS[k][1])}${L.inv[k].n > 1 ? ' ×' + L.inv[k].n : ''}<small>${L.inv[k].note || adT(ITEMS[k][2])}</small></button>`).join('') : adT('Çantan boş.');
  } else if (Y.tab === 'ayar') {
    body = `<div>⏱️ ${adT('Bir gün kaç dakika sürsün?')}</div><select class="yaSel" id="yaDL">${[4, 8, 12, 20, 30].map(v => `<option value="${v}" ${L.dayLen === v ? 'selected' : ''}>${v} ${adT('dakika')}</option>`).join('')}</select>`
      + `<div>📏 ${adT('Hikâye uzunluğu (her yaş kaç gün)')}</div><select class="yaSel" id="yaDP">${[4, 8, 16].map(v => `<option value="${v}" ${L.dpy === v ? 'selected' : ''}>${v} ${adT('gün')} — ${({ 4: adT('kısa'), 8: adT('orta'), 16: adT('uzun') })[v]}</option>`).join('')}</select>`
      + `<div>🕐 ${adT('Saat')}: <b>${hhmm(G.DAY.t)}</b></div><div class="yaR"><button class="yaB" data-a="h-1">−1 ${adT('saat')}</button><button class="yaB" data-a="h+1">+1 ${adT('saat')}</button></div><div class="yaR">${[7, 12, 17, 21].map(h => `<button class="yaB" data-h="${h}">${hhmm(h)}</button>`).join('')}</div>`
      + `<div>📏 ${adT('Boyun')} (${adT('uzunsan insanlar laf atar; 2× boyda insanları kaldırabilirsin')})</div><div class="yaR">${[[1, '1×'], [1.3, '1,3×'], [1.6, '1,6×'], [2, '2× 💪']].map(([v, t]) => `<button class="yaB ${G.BODYSZ && Math.abs(G.BODYSZ.v - v) < .01 ? 'ok' : ''}" data-bs="${v}">${t}</button>`).join('')}</div>`
      + `<button class="yaB" data-a="yr">⏩ ${adT('Bu yılı hızlı geç')}</button><button class="yaB no" data-a="stop">⏸️ ${adT('Hayat modundan çık (kaldığın yer kayıtlı)')}</button><button class="yaB no" data-a="reset">🗑️ ${adT('Yeni bir hayata başla')}</button>`;
  }
  P.innerHTML = `<div class="yaH">🧬 ${adT('Hayat Modu')} <button data-a="x" style="float:right;border:0;background:#eee;border-radius:10px;padding:4px 10px">✕</button></div><div class="yaT">${tabs.map(([k, t]) => `<button data-tab="${k}" class="${Y.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>` + body;
  $('yaPanel').style.display = 'flex';
  P.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openPanel(b.dataset.tab));
  P.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = Y.tasks[+b.dataset.t]; if (!t || t.done) return; closePanel(); if (t.at && dist(place(t.at)) > 14) tp(t.at); else run(t); });
  P.querySelectorAll('[data-u]').forEach(b => b.onclick = () => useItem(b.dataset.u));
  P.querySelectorAll('[data-bs]').forEach(b => b.onclick = () => { try { G.setBodySize(+b.dataset.bs); } catch (e) {} Y.tallT = 3; openPanel('ayar'); });
  P.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { G.DAY.t = +b.dataset.h; Y.lastT = G.DAY.t; openPanel('ayar'); });
  P.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a));
  const dl = $('yaDL'), dp = $('yaDP'); if (dl) dl.onchange = () => { L.dayLen = +dl.value; G.DAY.len = L.dayLen; save(); }; if (dp) dp.onchange = () => { const v = +dp.value, f = L.yi / L.dpy; L.dpy = v; L.yi = Math.min(v - 1, Math.floor(f * v)); save(); };
}
function closePanel() { Y.modal = false; const p = $('yaPanel'); if (p) p.style.display = 'none'; relock(); }
function act(a) {
  if (a === 'x') return closePanel(); if (a === 'sleep') { closePanel(); return sleep(true); } if (a === 'skip') { closePanel(); return skipDay(); }
  if (a === 'h-1' || a === 'h+1') { G.DAY.t = (G.DAY.t + (a === 'h+1' ? 1 : 23)) % 24; Y.lastT = G.DAY.t; return openPanel('ayar'); }
  if (a === 'fol') { Y.follow = !Y.follow; return openPanel('bugun'); } if (a === 'sh') { Y.shoulder = !Y.shoulder; if (Y.shoulder && Y.fam.sp) say(Y.fam.sp, pick(['Vay be, şehir ayaklarımın altında! 😍', 'Sıkı tut beni! 😄', 'Buradan her yer görünüyor!'])); closePanel(); return; }
  if (a === 'drop') { dropBags(); return openPanel('bugun'); } if (a === 'jobs') { closePanel(); return jobHunt(); } if (a === 'love') { closePanel(); return loveStart(); } if (a === 'propose') { closePanel(); return propose(); }
  if (a === 'yr') { closePanel(); return skipYear(); } if (a === 'stop') { closePanel(); return stop(); }
  if (a === 'reset') { closePanel(); return modal({ title: '🗑️ ' + adT('Yeni hayat'), text: adT('Bu hayat silinsin mi?'), opts: [[adT('Evet, yeniden başla'), '', () => { stop(); L = null; save(); setup(); }, 'no'], [adT('Vazgeç'), '', null]] }); }
}

/* ---------- 🚀 başlangıç ---------- */
function setup() {
  css(); if (!inCity()) { msg(adT('🧬 Hayat modu şehirde oynanır: önce şehre git'), 2.4); return; }
  let nm = ''; try { nm = (G.MP && G.MP.name) || localStorage.getItem('sftName') || ''; } catch (e) {}
  modal({ title: '🧬 ' + adT('Hayat Modu'), text: adT('Seçtiğin karakterle 6 yaşından 60 yaşına kadar bir hayat yaşa: okul, LGS, YKS, iş, aşk, aile, tatil. Hepsi dev uyumlu!'),
    html: `<div>${adT('Adın')}</div><input id="yaNm" class="yaSel" maxlength="16" value="${(nm || '').replace(/"/g, '')}" placeholder="${adT('Adını yaz')}">`
      + `<div>📏 ${adT('Hikâye uzunluğu (her yaş kaç gün)')}</div><select id="yaDP0" class="yaSel"><option value="4">4 ${adT('gün — kısa')}</option><option value="8" selected>8 ${adT('gün — orta')}</option><option value="16">16 ${adT('gün — uzun')}</option></select>`
      + `<div>⏱️ ${adT('Bir gün kaç dakika sürsün?')}</div><select id="yaDL0" class="yaSel">${[4, 8, 12, 20, 30].map(v => `<option value="${v}" ${v === 8 ? 'selected' : ''}>${v} ${adT('dakika')}</option>`).join('')}</select>`
      + `<div>🕐 ${adT('Güne kaçta başlansın?')}</div><select id="yaH0" class="yaSel">${[6, 7, 8].map(v => `<option value="${v}" ${v === 7 ? 'selected' : ''}>${hhmm(v)}</option>`).join('')}</select>`,
    opts: [['▶️ ' + adT('Hayata başla'), '', () => { const v = id => $(id) && $(id).value; begin({ name: (v('yaNm') || '').trim() || adT('Ben'), dpy: +v('yaDP0') || 8, dayLen: +v('yaDL0') || 8, wake: +v('yaH0') || 7 }); }, 'go'], [adT('Vazgeç'), '', null]] });
}
function begin(o) {
  L = { v: 1, on: true, name: o.name, age: 6, yi: 0, dpy: o.dpy, dayLen: o.dayLen, wake: o.wake, kind: 'okul', st: { ders: 55, saglik: 85, mutlu: 75, kond: 50, sosyal: 50, kariyer: 0 }, para: 200, inv: {}, karne: [], log: [], lgs: null, lise: null, yks: null, uni: null, uniY: 0, job: null, salary: 0, perf: 55, sen: false, love: null, days: 0, flags: {}, dayDone: {} };
  give('canta'); give('kalem'); logp(`🎒 ${L.name} ${adT('ilkokula başladı!')}`); start(); G.DAY.t = L.wake; Y.lastT = G.DAY.t; startDay(true);
  modal({ title: '🎒 ' + adT('İlk okul günün!'), text: `${adT('Merhaba')} ${L.name}! ${adT('6 yaşındasın ve bugün 1. sınıfa başlıyorsun. Annen ve baban kapıda. Yapacakların sağ üstte, ayrıntılar 🧬 panelinde.')}`, opts: [['👍 ' + adT('Hadi başlayalım'), '', null, 'go']] });
}
function start() { css(); L.on = true; if (!Y.oldDay) Y.oldDay = { len: G.DAY.len, auto: G.DAY.auto }; G.DAY.len = L.dayLen; G.DAY.auto = true; Y.lastT = G.DAY.t; save(); refresh(); }
function stop() { if (!L) return; L.on = false; save(); if (Y.oldDay) { G.DAY.len = Y.oldDay.len; G.DAY.auto = Y.oldDay.auto; Y.oldDay = null; } try { G.cyMark(null); } catch (e) {} famClear(); dropBags(); $('yaHud').style.display = 'none'; if (Y.snow) Y.snow.visible = false; msg(adT('⏸️ Hayat modu durdu · telefondan kaldığın yerden devam edersin'), 2.4); }
const logp = t => { L.log.push(t); if (L.log.length > 40) L.log.shift(); };

/* ---------- 🌅 gün ---------- */
function startDay(first) {
  L.kind = kindOf(); L.dayDone = {}; const k = L.kind, TT = [], add = (id, ic, t, at, opt, fn) => TT.push({ id, ic, t, at, opt: !!opt, fn, done: false });
  if (!first) { G.DAY.t = L.wake; Y.lastT = G.DAY.t; }
  const st = stage(), adult = L.age >= 18, wife = L.love && L.love.married;
  if (k === 'okul') { add('okul', '🎒', 'Okula git, derse gir (08:30)', 'school', 0, () => lesson('ilk')); add('odev', '✏️', 'Evde ödevini yap', 'home', 0, homework); add('oyna', '🏀', 'Arkadaşlarınla basket oyna', 'court', 1, playFriends); if (grade() === 8 || grade() === 12) add('kurs', '📚', grade() === 8 ? 'LGS kursuna git (meydandaki dershane)' : 'YKS dershanesine git', 'plaza', 1, kurs); }
  else if (k === 'sinav') { add('sinav', '📝', 'Okulda sınava gir', 'school', 0, () => exam(5, 'Yazılı sınav')); add('odev', '✏️', 'Evde ödevini yap', 'home', 1, homework); }
  else if (k === 'lgs') add('lgs', '🏅', 'LGS\'ye gir (sınav okulda)', 'school', 0, lgsExam);
  else if (k === 'yks') add('yks', '🎯', 'YKS\'ye gir (sınav okulda)', 'school', 0, yksExam);
  else if (k === 'karne' || k === 'karne1') add('karne', '📘', k === 'karne' ? 'Okula git, karneni al' : 'Yarıyıl karneni al', 'school', 0, () => karne(k === 'karne'));
  else if (k === 'kampus') { add('ders', '🎓', 'Kampüse git, derse gir', 'uni', 0, () => lesson('uni')); add('kos', '🏃', 'Koşu pistinde koş', 'track', 1, run3); if (adult && L.love && L.love.g && !wife) add('date', '☕', L.love.name ? `${L.love.name} ile kafede buluş` : 'Kafede yeni biriyle tanış', 'rest1', 1, date); }
  else if (k === 'vize') add('vize', '📝', 'Final sınavına gir', 'uni', 0, () => exam(5, 'Final', 'uni'));
  else if (k === 'mezun') add('mezun', '🎓', 'Mezuniyet törenine git', 'uni', 0, graduate);
  else if (k === 'is') { add('is', JOBS[L.job][0], `İşe git (09:00) · ${JOBS[L.job][1]}`, JOBS[L.job][4], 0, work); add('market', '🛒', 'İşten sonra markete uğra', 'market', 1, () => shop('market')); if (L.love && L.love.g && !wife) add('date', '🌅', L.love.name ? `${L.love.name} ile buluş` : 'Kafede biriyle tanış', 'rest1', 1, date); }
  else if (k === 'isara') { add('ilan', '💼', 'İş ilanlarına bak, mülakata gir', null, 0, jobHunt); add('market', '🛒', 'Markete git', 'market', 1, () => shop('market')); }
  else if (k === 'haftasonu') { add('market', '🛒', wife ? 'Eşinle market alışverişi' : 'Haftalık market alışverişi', 'market', !adult, () => shop('market')); add('avm', '🛍️', wife ? 'Eşinle AVM\'ye git' : 'AVM\'de gez', 'avm', 1, () => shop('avm')); add('spor', '🏋️', 'Spor salonuna git', 'gym', 1, gym); add('park', '🏃', 'Koşu pistinde 3 tur koş', 'track', 1, run3); if (!adult) add('oyna', '🏀', 'Arkadaşlarınla oyna', 'court', 1, playFriends); }
  else if (k === 'bayram') { add('toren', '🇹🇷', slotOf()[1] === 'b29' ? '29 Ekim Cumhuriyet Bayramı törenine katıl' : '23 Nisan Çocuk Bayramı kutlamasına katıl', 'plaza', 0, ceremony); }
  else if (k === 'tatil' || k === 'izin') { add('deniz', '🏊', 'Denize gir', 'beach', 0, swim); add('tekne', '🛥️', 'Tekne turuna çık', 'pier', 1, boatTour); if (adult) add('otel', '🏨', 'Otelde kal (gece burada)', 'hotel', 1, hotel); else add('kamp', '🏕️', 'Yaz kampı: koşu pistinde tur', 'track', 1, run3); }
  add('uyu', '😴', '22:00\'den önce evde uyu', 'home', k === 'tatil' || k === 'izin', () => sleep());
  if (L.age === 18 && !L.flags.kimlik) { L.flags.kimlik = 1; give('kimlik'); give('ehliyet'); }
  Y.tasks = TT; markNext(); save(); refresh();
  const [mon] = slotOf(); msg(`🌅 ${L.age} ${adT('yaş')} · ${mon} · ${adT(DNAME[k] || '')} ${SIC[SEAS[mon]]}`, 3);
  if (!first) setTimeout(morningEvent, 1600);
}
function markNext() { const t = Y.tasks.find(t => !t.done && !t.opt && t.at) || Y.tasks.find(t => !t.done && t.at); try { G.cyMark(t ? place(t.at) : null, t ? `${t.ic} ${adT(t.t)}` : ''); } catch (e) {} }
function done(id, extra) { const t = Y.tasks.find(t => t.id === id); if (t) t.done = true; L.dayDone[id] = 1; if (extra) logp(extra); markNext(); save(); refresh(); }
function run(t) { if (!t || t.done) return; if (t.fn) t.fn(); }
function endDay(why) {
  const D = L.dayDone, k = L.kind, s = L.st, ch = [];
  const d = (key, v, why2) => { if (!v) return; s[key] = clamp(s[key] + v, 0, 100); ch.push(`${{ ders: '📚', saglik: '❤️', mutlu: '😊', kond: '💪', sosyal: '🤝', kariyer: '💼' }[key]} ${v > 0 ? '+' : ''}${Math.round(v)}${why2 ? ' ' + adT(why2) : ''}`); };
  if (k === 'okul' && !D.okul) d('ders', -5, 'devamsızlık'); if ((k === 'okul' || k === 'sinav') && !D.odev && k === 'okul') d('ders', -2, 'ödev yok');
  if (k === 'kampus' && !D.ders) d('ders', -4, 'derse girmedin'); if (k === 'is' && !D.is) { L.perf = clamp(L.perf - 12, 0, 100); ch.push('💼 −12 ' + adT('işe gitmedin')); }
  if (why === 'late') d('saglik', -4, 'geç yattın'); else if (why === 'bed') d('saglik', 2, 'iyi uyku');
  d('kond', D.spor || D.park || D.kos || D.kamp ? 0 : -1); d('mutlu', (k === 'tatil' || k === 'izin' || k === 'bayram' || k === 'haftasonu') ? 4 : -1); if (L.age >= 18 && L.st.sosyal > 70) d('mutlu', 1);
  // 💰 para: çocuken harçlık; çalışınca maaş (aylık maaşın günlük payı), yetişkinken geçim gideri
  let money = 0; if (L.age < 18) money += 60 + L.age * 8; else if (L.uni && stage() === 'uni') money += 900;
  if (k === 'is' && D.is) money += L.salary * 12 / Math.max(1, workDays()); if (L.age >= 18) money -= ((L.love && L.love.married ? 22000 : 15000) + (L.love && L.love.kids ? L.love.kids.length * 6000 : 0)) * 12 / daysPerYear() * (stage() === 'uni' ? .2 : 1);
  L.para = Math.round(L.para + money); if (money) ch.push(`💰 ${money > 0 ? '+' : ''}${fmt(money)} ₺`);
  if (L.para < 0 && L.age >= 18) { d('mutlu', -4, 'borç'); }
  if (L.love && L.love.name) { L.love.rel = clamp(L.love.rel + (D.date || D.avm ? 4 : L.love.married ? (Y.follow ? 1 : -.5) : -1.5), 0, 100); }
  L.days++; dropBags(true);
  L.yi++; const yearEnd = L.yi >= daysPerYear(); if (yearEnd) L.yi = 0;
  save();
  modal({ title: `🌙 ${adT('Gün bitti')} · ${L.age} ${adT('yaş')}`, text: ch.length ? ch.join('<br>') : adT('Sakin bir gündü.'), opts: [['☀️ ' + adT('Yeni güne başla'), '', () => { if (yearEnd) newYear(); else startDay(); }, 'go']] });
}
function sleep(force) {
  if (!force && dist(place('home')) > 20 && !L.dayDone.otel) { msg(adT('😴 Uyumak için eve git'), 2); return; }
  const h = G.DAY.t; if (h > 6 && h < 19 && !force) return modal({ title: '😴 ' + adT('Erken değil mi?'), text: adT('Henüz akşam olmadı. Yine de uyuyup günü bitirelim mi?'), opts: [[adT('Evet, uyu'), '', () => endDay('bed'), 'go'], [adT('Hayır'), '', null]] });
  snd('pop'); done('uyu'); endDay(h >= 1 && h < 6 ? 'late' : 'bed');
}
function skipDay() {   // ⏭️ hızlı geç: zorunlu işler ortalama sonuçla yapılmış sayılır
  for (const t of Y.tasks) if (!t.opt && !t.done) { t.done = true; L.dayDone[t.id] = 1; }
  const k = L.kind; if (k === 'okul' || k === 'kampus') L.st.ders = clamp(L.st.ders + 1, 0, 100); if (k === 'is') L.perf = clamp(L.perf + 1, 0, 100);
  if (k === 'lgs' && !L.lgs) return lgsResult(.5); if (k === 'yks' && !L.yks) return yksResult(.5); if (k === 'karne' || k === 'karne1') { karneCalc(k === 'karne'); }
  if (k === 'mezun') graduateDo(); if (k === 'isara' && !L.job) autoJob();
  endDay('bed');
}
function skipYear() { const n = daysPerYear() - L.yi; let guard = 0; const step = () => { if (guard++ > n + 2) return; skipDay(); }; for (let i = 0; i < n; i++) { for (const t of Y.tasks) if (!t.opt) { t.done = true; L.dayDone[t.id] = 1; } const k = L.kind; if (k === 'lgs' && !L.lgs) { lgsPick(calcLGS(.5), true); } else if (k === 'yks' && !L.yks) { yksPick(calcYKS(.5), true); } else if (k === 'karne' || k === 'karne1') karneCalc(k === 'karne'); else if (k === 'mezun') graduateDo(); else if (k === 'isara' && !L.job) autoJob(); L.days++; L.yi++; if (L.yi >= daysPerYear()) { L.yi = 0; closeModal(); return newYear(); } L.kind = kindOf(); } }
function newYear() {
  L.age++; L.yi = 0; const st = stage();
  if (L.uni && st !== 'uni' && L.uniY < L.uni[4] && L.age > 18) {}
  if (stage() === 'uni' && L.age > 18) L.uniY++;
  if (L.love && L.love.kids) for (const c of L.love.kids) c.age++;
  if (L.job) { L.st.kariyer = clamp(L.st.kariyer + L.perf / 25, 0, 100); if (L.perf > 75 && !L.sen && L.st.kariyer > 30) { L.sen = true; L.salary = Math.round(L.salary * 1.3); logp('📈 ' + adT('Terfi aldın!')); setTimeout(() => modal({ title: '📈 ' + adT('Terfi!'), text: `${adT('Patronun çalışkanlığını fark etti. Artık kıdemlisin, maaşın')} ${fmt(L.salary)} ₺.`, opts: [['🎉 ' + adT('Harika'), '', null, 'go']] }), 2400); } else L.salary = Math.round(L.salary * 1.08); }
  if (L.age >= 60) return ending();
  give('pasta', `${L.age} ${adT('yaş')}`); logp(`🎂 ${L.age} ${adT('yaşına girdin')}`);
  const extra = L.age === 10 ? adT('Artık ortaokuldasın (5. sınıf)!') : L.age === 18 ? adT('18 yaşındasın: kimlik, ehliyet ve özgürlük! Aşk hayatı da başlayabilir 💘') : L.age === 14 ? `${adT('Liseye başladın')}: ${L.lise ? L.lise[2] : ''}` : '';
  modal({ title: `🎂 ${adT('Doğum günün kutlu olsun!')}`, text: `${L.name}, ${adT('artık')} <b>${L.age}</b> ${adT('yaşındasın')}. ${extra}`, opts: [['🎉 ' + adT('Teşekkürler!'), '', () => { startDay(); if (L.age === 18 && !(L.love && L.love.g)) setTimeout(loveStart, 2200); }, 'go']] });
  snd('clap', { gain: .6 }); save();
}
function ending() {
  L.on = false; save(); const lv = L.love, lines = [`🎓 ${L.uni ? adT(L.uni[2]) + ' ' + adT('mezunu') : L.lise ? adT(L.lise[2]) + ' ' + adT('mezunu') : ''}`, L.lgs ? `🏅 LGS ${L.lgs} · 🎯 YKS ${L.yks || '-'}` : '', L.job ? `💼 ${adT(JOBS[L.job][1])}${L.sen ? ' (' + adT('kıdemli') + ')' : ''}` : '', lv && lv.married ? `💍 ${lv.name} ${adT('ile evli')}${lv.kids && lv.kids.length ? ' · 👶 ' + lv.kids.map(c => c.name).join(', ') : ''}` : '', `💰 ${fmt(L.para)} ₺ · 😊 ${Math.round(L.st.mutlu)} · ❤️ ${Math.round(L.st.saglik)}`, `📅 ${L.days} ${adT('gün yaşandı')}`].filter(Boolean);
  modal({ title: '🌅 ' + adT('60 yaşındasın: emekli oldun!'), text: `${L.name}${adT('\'in hayat hikâyesi tamamlandı.')}<br><br>${lines.join('<br>')}`, opts: [['🔄 ' + adT('Yeni bir hayata başla'), '', () => { L = null; save(); setup(); }, 'go'], [adT('Kapat'), '', () => stop()]] });
}

/* ---------- 📚 okul ---------- */
function lesson(lv) {
  const late = G.DAY.t > 9.2 && L.kind !== 'vize', level = lv === 'uni' ? 'uni' : stage() === 'orta' ? 'orta' : stage() === 'lise' ? 'lise' : 'ilk';
  const gnt = G.giant ? adT('Öğretmen: “Bugün dersi bahçede yapıyoruz, sınıfa sığmıyorsun!” 😅') : '';
  if (gnt) msg(gnt, 2.6);
  quiz(level, 3, (lv === 'uni' ? '🎓 ' + adT('Ders') : '📖 ' + adT('Ders')) + (late ? ' · ' + adT('geç kaldın') : ''), (ok, n) => {
    const g = ok * 2.2 - 1.2 - (late ? 2 : 0); L.st.ders = clamp(L.st.ders + g, 0, 100); L.st.sosyal = clamp(L.st.sosyal + 1, 0, 100); if (G.DAY.t < 15) G.DAY.t = lv === 'uni' ? 14 : 15; Y.lastT = G.DAY.t;
    done(lv === 'uni' ? 'ders' : 'okul', `📖 ${adT('Ders')}: ${ok}/${n}`); msg(`🔔 ${adT('Ders bitti')} · ${ok}/${n} ${adT('doğru')} · 📚 ${g >= 0 ? '+' : ''}${g.toFixed(1)}`, 2.6);
  });
}
function homework() { if (dist(place('home')) > 20) return msg(adT('✏️ Ödev evde yapılır'), 1.8); const level = stage() === 'orta' ? 'orta' : stage() === 'lise' ? 'lise' : 'ilk'; quiz(level, 2, '✏️ ' + adT('Ödev'), (ok, n) => { L.st.ders = clamp(L.st.ders + ok * 1.5, 0, 100); done('odev', `✏️ ${adT('Ödev')} ${ok}/${n}`); if (Y.fam.mom && L.age < 18) say(Y.fam.mom, ok === n ? 'Aferin benim çalışkanım! 🥰' : 'Yarın daha iyi olur, canım.'); }); }
function exam(n, title, lv) { const level = lv || (stage() === 'orta' ? 'orta' : stage() === 'lise' ? 'lise' : stage() === 'uni' ? 'uni' : 'ilk'); quiz(level, n, '📝 ' + adT(title), (ok, m) => { const sc = Math.round(ok / m * 100 * .6 + L.st.ders * .4); L.st.ders = clamp(L.st.ders + (sc - 60) / 12, 0, 100); L.exams = (L.exams || []).concat(sc).slice(-6); done(lv === 'uni' ? 'vize' : 'sinav', `📝 ${adT(title)}: ${sc}`); modal({ title: '📝 ' + adT('Sınav sonucu'), text: `${adT('Notun')}: <b>${sc}</b>/100`, opts: [[sc >= 85 ? '🌟 ' + adT('Süper!') : sc >= 50 ? '👍 ' + adT('Geçtin') : '😕 ' + adT('Biraz daha çalışmalısın'), '', null, 'go']] }); }); }
function kurs() { L.st.ders = clamp(L.st.ders + 2.5, 0, 100); L.para -= 150; done('kurs', '📚 ' + adT('Kurs')); msg(adT('📚 Kursta deneme sınavı çözdün · 📚 +2,5 · −150 ₺'), 2.4); if (G.DAY.t < 19) G.DAY.t = 19; Y.lastT = G.DAY.t; }
function playFriends() { L.st.sosyal = clamp(L.st.sosyal + 4, 0, 100); L.st.mutlu = clamp(L.st.mutlu + 3, 0, 100); L.st.kond = clamp(L.st.kond + 2, 0, 100); done('oyna'); msg(adT('🏀 Arkadaşlarınla maç yaptınız: 3 sayılık atış senden! 🤝 +4 😊 +3'), 2.6); snd('clap', { gain: .4 }); }
const calcLGS = f => Math.round(clamp(100 + (L.st.ders * .58 + f * 100 * .42) * 4, 100, 500)), calcYKS = f => Math.round(clamp(100 + (L.st.ders * .55 + f * 100 * .45) * 4.4 + (L.lise ? L.lise[4] : 0), 100, 560));
function lgsExam() { quiz('orta', 10, '🏅 LGS', (ok, n) => lgsResult(ok / n), true); }
function lgsResult(f) { const sc = calcLGS(f); L.lgs = sc; give('lgs', sc + ' ' + adT('puan')); done('lgs', `🏅 LGS: ${sc}`); lgsPick(sc); }
function lgsPick(sc, auto) {
  if (!L.lgs) L.lgs = sc; const ok = LISE.filter(l => sc >= l[3] && (l[0] !== 'spor' || L.st.kond >= 55)); if (auto) { L.lise = ok[0]; logp(`🏫 ${L.lise[2]}`); return; }
  modal({ title: `🏅 LGS ${adT('puanın')}: ${sc}`, text: adT('Tercihini yap! (puanının yettiği liseler)'), opts: ok.map(l => [`${l[1]} ${adT(l[2])}`, `${adT('taban')} ${l[3]}`, () => { L.lise = l; logp(`🏫 ${l[2]}`); save(); msg(`🎉 ${adT(l[2])} ${adT('kazandın!')}`, 2.6); snd('clap'); }]) });
}
function yksExam() { quiz('lise', 10, '🎯 YKS (TYT + AYT)', (ok, n) => yksResult(ok / n), true); }
function yksResult(f) { const sc = calcYKS(f); L.yks = sc; give('yks', sc + ' ' + adT('puan')); done('yks', `🎯 YKS: ${sc}`); yksPick(sc); }
function yksPick(sc, auto) {
  if (!L.yks) L.yks = sc; const ok = PROGS.filter(p => sc >= p[3] && (p[0] !== 'spor' || L.st.kond >= 60)); if (auto) { L.uni = ok[0] || null; L.uniY = 0; give('liseD'); if (!L.uni) autoJob(); return; }
  modal({ title: `🎯 YKS ${adT('puanın')}: ${sc}`, text: adT('Üniversite tercihini yap ya da çalışmaya başla.'), opts: ok.map(p => [`${p[1]} ${adT(p[2])}`, `${adT('taban')} ${p[3]} · ${p[4]} ${adT('yıl')}`, () => { L.uni = p; L.uniY = 0; give('liseD'); logp(`🎓 ${p[2]}`); save(); msg(`🎉 ${adT(p[2])} ${adT('kazandın!')}`, 2.6); snd('clap'); }]).concat([['💼 ' + adT('Okumayacağım, çalışacağım'), adT('liseden sonra iş'), () => { L.uni = null; give('liseD'); save(); }]]) });
}
function karneCalc(year) {
  const g = grade(), d = L.st.ders, sub = L.age <= 9 ? ['Türkçe', 'Matematik', 'Hayat Bilgisi', 'Beden Eğitimi'] : ['Türkçe', 'Matematik', 'Fen', 'Sosyal', 'İngilizce', 'Beden'], n = {};
  for (const s of sub) n[s] = Math.round(clamp(s.startsWith('Beden') ? L.st.kond + R(-6, 10) : d + R(-12, 12), 20, 100)); const avg = Math.round(Object.values(n).reduce((a, b) => a + b, 0) / sub.length * 10) / 10;
  const belge = avg >= 85 ? '🏆 ' + adT('Takdir belgesi') : avg >= 70 ? '🎖️ ' + adT('Teşekkür belgesi') : ''; L.karne.push({ g, n, avg, belge, year }); give('karne', `${g}. ${adT('sınıf')} · ${avg}`); if (year && grade() === 12) give('liseD');
  if (avg >= 85) L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); return { n, avg, belge };
}
function karne(year) { const k = karneCalc(year); done('karne', `📘 ${adT('Karne ort.')} ${k.avg}`); modal({ title: `📘 ${grade()}. ${adT('sınıf karnesi')}`, text: Object.entries(k.n).map(([a, b]) => `${adT(a)}: <b>${b}</b>`).join('<br>') + `<br><br>${adT('Ortalama')}: <b>${k.avg}</b> ${k.belge}`, opts: [[k.belge ? '🎉 ' + adT('Ailen çok gururlu!') : '👍 ' + adT('Tamam'), '', null, 'go']] }); if (k.belge && Y.fam.dad) say(Y.fam.dad, 'Seninle gurur duyuyoruz! 🎉'); snd(k.belge ? 'clap' : 'pop'); }
function graduateDo() { if (L.flags.mezun) return; L.flags.mezun = 1; L.uniY = L.uni ? L.uni[4] : 0; give('uniD', L.uni ? adT(L.uni[2]) : ''); logp('🎓 ' + adT('Mezun oldun!')); }
function graduate() { graduateDo(); done('mezun'); modal({ title: '🎓 ' + adT('Tebrikler, mezun oldun!'), text: adT('Kepini havaya fırlattın! Şimdi iş hayatı başlıyor.'), opts: [['💼 ' + adT('İş ilanlarına bak'), '', jobHunt, 'go'], [adT('Sonra'), '', null]] }); snd('clap', { gain: .7 }); try { const P = G.player.position; for (let i = 0; i < 26; i++) G.spawnDust(P.x + R(-3, 3), P.y + 2 + R(0, 3), P.z + R(-3, 3), .5, 1.6, R(-2, 2), R(-2, 2), pick([0xffd54f, 0x42a5f5, 0xef5350, 0x66bb6a])); } catch (e) {} }

/* ---------- 💼 iş ---------- */
function jobList() { const deg = L.uni && L.uniY >= L.uni[4] ? L.uni[0] : null, hasLise = !!L.inv.liseD || L.age >= 18; return Object.entries(JOBS).filter(([k, j]) => j[2] === '-' || (j[2] === 'lise' && hasLise && L.st.kond >= 50) || j[2] === deg); }
function jobHunt() {
  const list = jobList(); modal({ title: '💼 ' + adT('İş ilanları'), text: adT('Bir ilana başvur: mülakat 3 soru.'), opts: list.map(([k, j]) => [`${j[0]} ${adT(j[1])}`, `${fmt(j[3])} ₺/${adT('ay')} · ${PN[j[4]] || ''}`, () => interview(k)]).concat([[adT('Kapat'), '', null]]) });
}
function interview(k) { const j = JOBS[k]; quiz(k, 3, `🤝 ${adT('Mülakat')}: ${adT(j[1])}`, (ok, n) => { const pass = ok >= 2 || (ok >= 1 && L.st.sosyal > 60); if (pass) { L.job = k; L.salary = j[3]; L.perf = 60; L.sen = false; give('maas'); if (!L.inv.arabaAnahtar) give('arabaAnahtar'); done('ilan', `💼 ${j[1]}`); logp(`💼 ${adT(j[1])} ${adT('olarak işe başladın')}`); modal({ title: '🎉 ' + adT('İşe alındın!'), text: `${j[0]} ${adT(j[1])} · ${fmt(j[3])} ₺/${adT('ay')}. ${adT('İş yerin')}: ${PN[j[4]] || ''}`, opts: [['👍 ' + adT('Harika'), '', null, 'go']] }); snd('clap'); } else modal({ title: '😕 ' + adT('Olumsuz'), text: adT('Bu sefer olmadı. Başka bir ilana bak!'), opts: [[adT('İlanlara dön'), '', jobHunt], [adT('Kapat'), '', null]] }); save(); }); }
function autoJob() { const l = jobList(); const [k, j] = l.sort((a, b) => b[1][3] - a[1][3])[0]; L.job = k; L.salary = j[3]; L.perf = 60; give('maas'); if (!L.inv.arabaAnahtar) give('arabaAnahtar'); logp(`💼 ${j[1]}`); }
function work() {
  const late = G.DAY.t > 9.6, j = JOBS[L.job]; if (G.giant) msg(adT('👔 Patron: “İçeri sığmıyorsun ama raporu bitirebilirsin!” 😅'), 2.6);
  quiz(L.job, 3, `${j[0]} ${adT('Mesai')}${late ? ' · ' + adT('geç kaldın') : ''}`, (ok, n) => { L.perf = clamp(L.perf + ok * 6 - 7 - (late ? 6 : 0), 0, 100); L.st.kariyer = clamp(L.st.kariyer + ok * .6, 0, 100); if (G.DAY.t < 18) G.DAY.t = 18; Y.lastT = G.DAY.t; done('is', `${j[0]} ${adT('Mesai')} ${ok}/${n}`); msg(`🕕 ${adT('Mesai bitti')} · ${adT('performans')} ${Math.round(L.perf)} · 💰 ${adT('maaş günü yatar')}`, 2.8); });
}

/* ---------- 🛒 alışveriş, poşetler ---------- */
const SHOP = { market: [['🍞', 'Ekmek', 15], ['🥛', 'Süt', 45], ['🍅', 'Sebze', 120], ['🍎', 'Meyve', 140], ['🧀', 'Peynir', 210], ['🍗', 'Tavuk', 260], ['🧴', 'Temizlik', 180], ['🍫', 'Çikolata', 40]],
  avm: [['👕', 'Kıyafet', 1200], ['👟', 'Spor ayakkabı', 2600], ['💍', 'Alyans (kuyumcu)', 25000], ['📱', 'Kulaklık', 1900], ['🧸', 'Oyuncak', 450], ['🩱', 'Mayo ve havlu', 700], ['🎽', 'Spor çantası', 900], ['🍿', 'Sinema bileti', 250]] };
function shop(where) {
  const gnt = G.giant ? (where === 'market' ? adT('Kasiyer: “İçeri sığmazsınız, poşetleri dışarı getiriyorum!” 😅') : adT('Güvenlik: “Efendim AVM\'ye sığmıyorsunuz, vitrinden seçin!” 😄')) : '';
  if (G.giant) msg(gnt, 2.6); const list = SHOP[where], sel = new Set();
  const draw = () => modal({ title: where === 'market' ? '🛒 SFT Market' : '🛍️ SFT AVM', text: (L.love && L.love.married && Y.follow && Y.fam.sp ? `${L.love.name}: ${where === 'market' ? '“Domates almayı unutma!”' : '“Şu vitrine bir bakalım mı? 😍”'}<br>` : '') + `💰 ${fmt(L.para)} ₺`,
    opts: list.map(([ic, nm, p], i) => [`${sel.has(i) ? '✅' : ic} ${adT(nm)} · ${fmt(p)} ₺`, '', () => { if (sel.has(i)) sel.delete(i); else sel.add(i); draw(); }, sel.has(i) ? 'ok' : '', true]).concat([['💳 ' + adT('Öde ve çık'), '', () => pay(), 'go', true], [adT('Vazgeç'), '', null]]) });
  const pay = () => { let tot = 0; for (const i of sel) tot += list[i][2]; if (!sel.size) { closeModal(); return; } if (tot > L.para && L.age >= 18) return msg(adT('💸 Paran yetmiyor'), 1.6); if (L.age < 18 && tot > L.para) tot = L.para;
    L.para -= tot; closeModal(); for (const i of sel) { const nm = list[i][1]; if (nm.startsWith('Alyans')) give('alyans'); else if (nm.startsWith('Mayo')) give('mayo'); else if (nm.startsWith('Spor ç')) give('spor'); else if (nm.startsWith('Sinema')) L.st.mutlu = clamp(L.st.mutlu + 5, 0, 100); }
    L.st.mutlu = clamp(L.st.mutlu + Math.min(6, sel.size), 0, 100); if (where === 'avm' && L.love && L.love.married) L.love.rel = clamp(L.love.rel + 4, 0, 100); bagsOn(Math.min(4, sel.size)); give('poset'); done(where, `${where === 'market' ? '🛒' : '🛍️'} −${fmt(tot)} ₺`);
    if (!Y.tasks.find(t => t.id === 'eve')) Y.tasks.splice(Y.tasks.length - 1, 0, { id: 'eve', ic: '🛍️', t: 'Poşetleri eve götür', at: 'home', opt: false, fn: () => { dropBags(); L.st.mutlu = clamp(L.st.mutlu + 2, 0, 100); done('eve'); msg(adT('🏠 Poşetler eve geldi, dolap doldu!'), 2); }, done: false });
    markNext(); refresh(); snd('coin'); msg(adT('🛍️ Poşetler elinde! Eve götür.'), 2.2); };
  draw();
}
function bagsOn(n) { dropBags(true); const R0 = G.playerRig; if (!R0) return; const cols = [0xffffff, 0xffd54f, 0xef5350, 0x66bb6a]; for (let i = 0; i < Math.max(1, n); i++) { const arm = i % 2 ? R0.armL : R0.armR, g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(.3, .36, .16), new T.MeshStandardMaterial({ color: cols[i % 4], roughness: .8 })); m.position.y = -.2; g.add(m); const hd = new T.Mesh(new T.TorusGeometry(.07, .012, 4, 10, Math.PI), new T.MeshStandardMaterial({ color: 0xeeeeee })); hd.position.y = -.01; g.add(hd); g.position.set((i > 1 ? .06 : 0), -.42, (i > 1 ? .06 : 0)); arm.el.add(g); Y.bags.push(g); } }
function dropBags(silent) { for (const b of Y.bags) if (b.parent) b.parent.remove(b); Y.bags.length = 0; if (L && L.inv.poset) delete L.inv.poset; }

/* ---------- 🏃 spor, bayram, tatil ---------- */
function gym() { if (G.giant) msg(adT('🏋️ Halterler sana oyuncak gibi geliyor! 😄'), 2.2); L.st.kond = clamp(L.st.kond + 5, 0, 100); L.st.saglik = clamp(L.st.saglik + 2, 0, 100); done('spor', '🏋️ ' + adT('Spor')); msg(adT('🏋️ Antrenman tamam! 💪 +5 ❤️ +2'), 2.4); if (G.DAY.t < 20) G.DAY.t = Math.max(G.DAY.t, G.DAY.t + 1.5) % 24; }
function run3() { const LI = KN() && KN().LIFE; if (!LI || !LI.track) return; const T0 = LI.track; Y.runCP = [0, 1, 2, 3].map(i => { const a = i / 4 * Math.PI * 2 - Math.PI / 2; return { x: T0.x + Math.cos(a) * 52, z: T0.z + Math.sin(a) * 30 }; }); Y.runI = 0; Y.runLap = 0; Y.runId = L.kind === 'tatil' || L.kind === 'izin' ? 'kamp' : L.kind === 'kampus' ? 'kos' : 'park'; try { G.cyMark(Y.runCP[0], adT('🏃 Pist işareti')); } catch (e) {} msg(adT('🏃 Pistteki işaretlerden geçerek 3 tur koş!'), 2.4); }
function runTick() { if (!Y.runCP) return; const p = Y.runCP[Y.runI]; if (dist(p) < 9 * Math.max(1, G.giantS || 1)) { Y.runI++; snd('coin', { gain: .2 }); if (Y.runI >= 4) { Y.runI = 0; Y.runLap++; msg(`🏃 ${Y.runLap}/3 ${adT('tur')}`, 1.2); } if (Y.runLap >= 3) { Y.runCP = null; L.st.kond = clamp(L.st.kond + 6, 0, 100); L.st.saglik = clamp(L.st.saglik + 3, 0, 100); done(Y.runId, '🏃 3 ' + adT('tur')); msg(adT('🏃 3 tur tamam! 💪 +6 ❤️ +3'), 2.4); return; } try { G.cyMark(Y.runCP[Y.runI], `🏃 ${Y.runLap + 1}/3`); } catch (e) {} } }
function ceremony() { L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); L.st.sosyal = clamp(L.st.sosyal + 3, 0, 100); done('toren', '🇹🇷 ' + adT('Bayram')); msg(slotOf()[1] === 'b29' ? adT('🇹🇷 İstiklal Marşı okundu, havai fişekler patladı! Cumhuriyet Bayramın kutlu olsun!') : adT('🎈 23 Nisan: şiirler okundu, halk oyunları oynandı! Bayramın kutlu olsun!'), 3.2); snd('clap', { gain: .7 });
  try { const P = G.player.position; for (let k = 0; k < 5; k++) setTimeout(() => { for (let i = 0; i < 30; i++) G.spawnDust(P.x + R(-25, 25), 30 + R(0, 15), P.z + R(-25, 25), .6, 1.8, R(-4, 4), R(-4, 4), pick([0xef5350, 0xffffff, 0xffd54f, 0x42a5f5])); snd('boom', { gain: .25 }); }, k * 600); } catch (e) {} }
function swim() { Y.swimT = 0; msg(adT('🏊 Plajdan denize gir ve biraz yüz!'), 2.4); Y.swimWait = true; }
function swimTick(dt) { if (!Y.swimWait) return; const A = AC(), P = G.player.position, d = G.cyLakeDepth ? G.cyLakeDepth(P.x - A.cx, P.z - A.cz) : 0; if (d > .2 || P.y < -.3) { Y.swimT += dt; if (Y.swimT > 6) { Y.swimWait = false; L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); L.st.kond = clamp(L.st.kond + 2, 0, 100); done('deniz', '🏊 ' + adT('Deniz')); msg(adT('🏊 Deniz buz gibi, tam tatil! 😊 +6'), 2.4); } } }
function boatTour() {
  if (G.giant) return msg(adT('🛥️ Kaptan: “Tekneye sığmazsınız, batarız!” 😂 Önce küçül.'), 2.6); const B = KN() && KN().LIFE && KN().LIFE.boat; if (!B) return;
  if (B.state !== 'dock') return msg(adT('🛥️ Tekne turda, iskelede bekle (birazdan döner)'), 2.2); if (L.para < 300 && L.age >= 18) return msg(adT('💸 Bilet 300 ₺'), 1.6);
  if (L.age >= 18) L.para -= 300; give('tekne'); Y.boat = true; B.wait = Math.min(B.wait, 2); msg(adT('🛥️ Tekneye bindin! Koyda tur başlıyor · iskeleye dönünce inersin'), 2.6); snd('pop');
}
function boatTick() { if (!Y.boat) return; const B = KN().LIFE.boat, A = AC(); if (!B) { Y.boat = false; return; } const g = B.g, q = new T.Vector3(0, 1.7, 3.6).applyQuaternion(g.quaternion).add(g.position); G.player.position.set(A.cx + q.x, q.y, A.cz + q.z); try { G.vy = 0; } catch (e) {}
  if (B.state === 'tour') Y.boatTour = true; if (B.state === 'dock' && Y.boatTour) { Y.boat = false; Y.boatTour = false; take('tekne'); L.st.mutlu = clamp(L.st.mutlu + 8, 0, 100); done('tekne', '🛥️ ' + adT('Tekne turu')); G.player.position.set(A.cx + 335, .8, A.cz + 418); msg(adT('🛥️ Harika bir turdu! Martılar, deniz, güneş 😊 +8'), 2.6); } }
function hotel() { if (L.para < 2500) return msg(adT('💸 Bir gece 2.500 ₺'), 1.6); modal({ title: '🏨 SFT Otel', text: G.giant ? adT('Resepsiyon: “Odalarımız size küçük gelir, çatı katını ayarladık!” 😅') : adT('Deniz manzaralı oda, açık büfe kahvaltı, havuz. Bir gece 2.500 ₺.'), opts: [['🛎️ ' + adT('Oda tut ve uyu'), '', () => { L.para -= 2500; give('otel'); L.st.mutlu = clamp(L.st.mutlu + 8, 0, 100); done('otel', '🏨 ' + adT('Otel')); L.dayDone.otel = 1; endDay('bed'); }, 'go'], [adT('Vazgeç'), '', null]] }); }

/* ---------- 💘 aşk (18+), evlilik, çocuk ---------- */
function loveStart() {
  if (L.age < 18) return; modal({ title: '💘 ' + adT('Aşk hayatın başlıyor!'), text: adT('Kimden hoşlanırsın?'), opts: [['👩 ' + adT('Kadınlardan'), '', () => { L.love = { g: 'k', name: null, rel: 0, married: false, kids: [] }; save(); msg(adT('💘 Kafede biriyle tanışabilirsin'), 2.2); startDayKeep(); }], ['👨 ' + adT('Erkeklerden'), '', () => { L.love = { g: 'e', name: null, rel: 0, married: false, kids: [] }; save(); msg(adT('💘 Kafede biriyle tanışabilirsin'), 2.2); startDayKeep(); }], [adT('Şimdilik kimse'), '', null]] });
}
function startDayKeep() { if (!Y.tasks.find(t => t.id === 'date') && L.love && !L.love.married) { Y.tasks.splice(Math.max(0, Y.tasks.length - 1), 0, { id: 'date', ic: '☕', t: L.love.name ? `${L.love.name} ile buluş` : 'Kafede biriyle tanış', at: 'rest1', opt: true, fn: date, done: false }); refresh(); } }
function date() {
  const lv = L.love; if (!lv || !lv.g) return loveStart();
  if (!lv.name) { lv.name = pick(NAMES[lv.g]); lv.rel = 22; famEnsure(); done('date', `💘 ${lv.name}`); return modal({ title: `☕ ${adT('Yeni biriyle tanıştın')}`, text: `${adT('Kafede')} <b>${lv.name}</b> ${adT('ile sohbet ettin. Çok iyi anlaştınız!')}${G.giant ? ' ' + adT('(Devliğine rağmen pipetle çay içtin, çok güldü 😂)') : ''}`, opts: [['💌 ' + adT('Numarasını al'), '', () => { lv.rel += 6; save(); }, 'go']] }); }
  const Q = [[`${lv.name}: "Hafta sonu ne yapalım?"`, [['🎬 Sinemaya gidelim', 7], ['🏖️ Sahilde yürüyelim', 9], ['🎮 Evde oyun oynayalım', 5]]], [`${lv.name}: "Bugün çok yorgunum..."`, [['🤗 Sarılırım, dinlerim', 10], ['😅 Ben de!', 3], ['☕ Sana kahve ısmarlayayım', 8]]], [`${lv.name}: "En sevdiğin yemek ne?"`, [['🍕 Pizza', 5], ['🥘 Annemin dolması', 8], ['🍣 Seninle ne yesem', 10]]]], q = pick(Q);
  modal({ title: `💑 ${lv.name}`, text: q[0], opts: q[1].map(([t, v]) => [t, '', () => { lv.rel = clamp(lv.rel + v, 0, 100); done('date', `💑 ${lv.name} ❤️ ${Math.round(lv.rel)}`); msg(`❤️ ${Math.round(lv.rel)}/100`, 1.6); if (Y.fam.sp) say(Y.fam.sp, pick(['Seninle olmak çok güzel 🥰', 'Bunu tekrar yapalım!', 'Haha, çok tatlısın 😄'])); save(); }]) });
}
function propose() {
  const lv = L.love; if (!L.inv.alyans) return msg(adT('💍 Önce AVM\'deki kuyumcudan alyans al'), 2.2);
  modal({ title: '💍 ' + adT('Evlenme teklifi'), text: `${adT('Diz çöktün, kutuyu açtın...')} ${lv.name}: <b>${adT('“Evet! Evet! Bin kere evet!”')}</b> 😭💕`, opts: [['💒 ' + adT('Düğün yapalım (meydanda)'), '', () => { take('alyans'); lv.married = true; lv.rel = clamp(lv.rel + 10, 0, 100); give('evAnahtar'); logp(`💍 ${lv.name} ${adT('ile evlendin')}`); save(); wedding(); }, 'go']] });
}
function wedding() { tp('plaza'); setTimeout(() => { msg(adT('💒 Düğünün başladı! Halaylar çekildi, pasta kesildi, gelin-damat dansı! 💃🕺'), 3.4); snd('clap', { gain: .8 }); try { const P = G.player.position; for (let k = 0; k < 6; k++) setTimeout(() => { for (let i = 0; i < 34; i++) G.spawnDust(P.x + R(-6, 6), P.y + 3 + R(0, 4), P.z + R(-6, 6), .45, 2, R(-2, 2), R(-2, 2), pick([0xffffff, 0xf8bbd0, 0xffd54f])); }, k * 500); } catch (e) {} L.st.mutlu = clamp(L.st.mutlu + 15, 0, 100); Y.follow = true; famEnsure(); }, 1800); }
function morningEvent() {
  if (!L || !L.on || Y.modal) return; const lv = L.love, ev = [];
  if (L.age < 12) ev.push(['🐱', 'Okul yolunda bir sokak kedisi seni takip ediyor!', [['🏠 Eve götür', () => { give('kedi'); L.st.mutlu += 6; }], ['🥺 Sevip bırak', () => { L.st.mutlu += 2; }]]]);
  ev.push(['🎉', 'Arkadaşın doğum günü partisine çağırdı!', [['🎁 Hediye alıp giderim (−100 ₺)', () => { L.para -= 100; L.st.sosyal += 6; L.st.mutlu += 4; }], ['📚 Ders çalışacağım', () => { L.st.ders += 2; L.st.sosyal -= 2; }]]]);
  ev.push(['🌧️', 'Sabah yağmur yağıyor, şemsiyen yok!', [['🏃 Koşarak giderim', () => { L.st.kond += 1; L.st.saglik -= 2; }], ['🚕 Taksiye binerim (−80 ₺)', () => { L.para -= 80; }]]]);
  if (L.age >= 14) ev.push(['📱', 'Gece geç saate kadar telefonla oynadın, uykun var.', [['☕ Çay içip toparlanırım', () => { L.st.saglik -= 2; }], ['😴 Biraz daha uyurum (geç kalırsın)', () => { G.DAY.t = Math.max(G.DAY.t, 9.5); Y.lastT = G.DAY.t; L.st.saglik += 2; }]]]);
  if (L.job) ev.push(['📊', 'Patron yeni bir proje teklif etti!', [['💪 Kabul et', () => { L.perf += 6; L.st.saglik -= 2; }], ['🙂 Şimdilik hayır', () => { L.st.mutlu += 1; }]]]);
  if (lv && lv.married && L.age >= 25 && lv.kids.length < 2 && Math.random() < .5) ev.push(['👶', `${lv.name}: "Bir bebeğimiz olsun mu?"`, [['💕 Evet!', () => { const c = { name: pick(KIDN), age: 0 }; lv.kids.push(c); give('pasta', c.name); logp(`👶 ${c.name} ${adT('doğdu')}`); L.st.mutlu += 12; famEnsure(); }], ['⏳ Biraz daha bekleyelim', () => {}]]]);
  if (Math.random() < .55) { const e = pick(ev); modal({ title: `${e[0]} ${adT('Günün olayı')}`, text: adT(e[1]), opts: e[2].map(([t, f]) => [adT(t), '', () => { f(); for (const k in L.st) L.st[k] = clamp(L.st[k], 0, 100); save(); refresh(); }]) }); }
}

/* ---------- 👨‍👩‍👧 aile çöp adamları (anne-baba / eş / çocuklar) — konuşurlar, ama tutulmazlar; dev olunca kaçarlar ---------- */
function mkFam(col, female, sc) { const r = G.createStickman(col), h = new T.Group(); h.add(r.stick); r.stick.traverse(o => { if (o.isMesh) o.castShadow = true; }); r.noTalk = true;
  const hair = new T.MeshStandardMaterial({ color: pick([0x3e2723, 0x5d4037, 0x212121, 0x8d6e63, 0xd7a35a]), roughness: .7 });
  try { if (female) { const hs = new T.Mesh(new T.SphereGeometry(.2, 12, 8, 0, 6.283, 0, 1.9), hair); hs.position.set(0, .03, -.02); r.head.add(hs); const tail = new T.Mesh(new T.CylinderGeometry(.09, .05, .38, 8), hair); tail.position.set(0, -.18, -.15); r.head.add(tail); const sk = new T.Mesh(new T.ConeGeometry(.3, .45, 12, 1, true), new T.MeshStandardMaterial({ color: col, side: T.DoubleSide })); sk.position.y = -.12; r.hips.add(sk); }
    else { const hs = new T.Mesh(new T.SphereGeometry(.195, 12, 6, 0, 6.283, 0, 1.15), hair); hs.position.y = .04; r.head.add(hs); } } catch (e) {}
  h.scale.setScalar(sc || 1); G.scene.add(h); const f = { r, h, home: null, sp: 0 }; f.spk = { holder: h, body: h, rig: r, fem: !!female, kid: (sc || 1) < .8 }; return f; }
function famEnsure() {
  if (!L || !L.on || !inCity()) return; const F = Y.fam, A = AC(), hm = place('home') || { x: 0, z: 0 };
  const put = (f, dx) => { f.h.position.set(A.cx + hm.x + dx, 0, A.cz + hm.z + 3); f.home = { x: A.cx + hm.x + dx, z: A.cz + hm.z + 3 }; };
  if (L.age < 18) { if (!F.mom) { F.mom = mkFam(0xe91e63, true); put(F.mom, -1.4); } if (!F.dad) { F.dad = mkFam(0x1e88e5, false); put(F.dad, 1.4); } }
  else { for (const k of ['mom', 'dad']) if (F[k]) { G.scene.remove(F[k].h); F[k] = null; } }
  const lv = L.love; if (lv && lv.name && lv.married && !F.sp) { F.sp = mkFam(lv.g === 'k' ? 0xab47bc : 0x00897b, lv.g === 'k'); put(F.sp, 0); }
  if (lv && lv.kids) { while (F.kids.length < lv.kids.length) { const c = lv.kids[F.kids.length], k = mkFam(pick([0xffca28, 0x66bb6a, 0x29b6f6]), Math.random() < .5, .55); put(k, 2 + F.kids.length); F.kids.push(k); } F.kids.forEach((k, i) => k.h.scale.setScalar(clamp(.45 + (lv.kids[i] ? lv.kids[i].age : 0) * .03, .45, 1))); }
}
function famClear() { const F = Y.fam; for (const k of ['mom', 'dad', 'sp']) if (F[k]) { G.scene.remove(F[k].h); F[k] = null; } for (const k of F.kids) G.scene.remove(k.h); F.kids = []; Y.shoulder = false; }
function say(f, t, d = 2.6) { if (!f) return; try { G.cySay(f.spk, adT(t), d); } catch (e) {} }
function walkTo(f, x, z, sp, dt) { const p = f.h.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > .3) { const m = Math.min(d, sp * dt); p.x += dx / d * m; p.z += dz / d * m; f.h.rotation.y = Math.atan2(dx, dz); } try { G.animateStick(f.r, dt, { speed: d > .3 ? sp : 0, running: sp > 4 }); } catch (e) {} p.y = (() => { try { return G.groundAt(p.x, p.z, p.y + 1.5); } catch (e) { return 0; } })(); return d; }
function famTick(dt) {
  const F = Y.fam, P = G.player.position, S = G.giantS || 1, gi = G.giant;
  if (!L || !L.on || !inCity()) { for (const k of ['mom', 'dad', 'sp']) if (F[k]) F[k].h.visible = false; for (const k of F.kids) k.h.visible = false; return; }
  if ((Y.famT -= dt) <= 0) { Y.famT = 3; famEnsure(); }
  const all = [F.mom, F.dad, F.sp, ...F.kids].filter(Boolean); for (const f of all) f.h.visible = true;
  // 🦖 dev olunca: eş ve çocuklar şaşırır, güvenli mesafeye kaçar; omzuna aldıysan omzunda oturur
  if (gi && !Y.giantWas) { if (F.sp) say(F.sp, pick(['Aşkım?! Ne oluyor, çok büyüdün! 😱', 'Dikkat et, bizi ezme! 😨', 'Vay canına... yine mi dev oldun?'])); if (F.mom) say(F.mom, 'Yavrum?! Ne oldu sana?! 😱'); for (const k of F.kids) say(k, 'Babaa/annee, dev oldun! 😮'); }
  if (!gi && Y.giantWas) { Y.shoulder = false; if (F.sp) say(F.sp, 'Oh, neyse ki normale döndün 😅'); }
  Y.giantWas = gi;
  for (const f of all) {
    if (f === F.sp && Y.shoulder && gi) { const W = new T.Vector3(); try { G.playerRig.armR.sh.getWorldPosition(W); } catch (e) { W.copy(P).setY(P.y + 1.5 * S); } f.h.position.set(W.x, W.y + .05 * S - .62, W.z); f.h.rotation.y = G.facing; try { G.animateStick(f.r, dt, { speed: 0, sit: true }); } catch (e) {} continue; }
    const d0 = Math.hypot(f.h.position.x - P.x, f.h.position.z - P.z);
    if (gi) { const safe = 5 + 4 * S; if (d0 < safe) { const ax = f.h.position.x - P.x, az = f.h.position.z - P.z, n = Math.hypot(ax, az) || 1; walkTo(f, f.h.position.x + ax / n * 6, f.h.position.z + az / n * 6, 6.5, dt); } else walkTo(f, f.h.position.x, f.h.position.z, 0, dt); continue; }
    const followMe = (f === F.sp && Y.follow) || (F.kids.includes(f) && Y.follow);
    if (followMe) { const k = all.indexOf(f), bx = P.x - Math.sin(G.facing) * (2.2 + k * .9) + Math.cos(G.facing) * (k % 2 ? 1 : -1), bz = P.z - Math.cos(G.facing) * (2.2 + k * .9) - Math.sin(G.facing) * (k % 2 ? 1 : -1); if (d0 > 60) { f.h.position.set(bx, 0, bz); } else walkTo(f, bx, bz, d0 > 6 ? 5.5 : 1.8, dt); }
    else if (f.home) { const dh = Math.hypot(f.h.position.x - f.home.x, f.h.position.z - f.home.z); if (dh > 80) f.h.position.set(f.home.x, 0, f.home.z); else walkTo(f, f.home.x, f.home.z, 2.2, dt); if (dh < 1 && d0 < 8) f.h.rotation.y = Math.atan2(P.x - f.h.position.x, P.z - f.h.position.z); }
  }
  // 💬 ara sıra konuşurlar
  if ((Y.sayT -= dt) <= 0) { Y.sayT = R(14, 26); const near = all.filter(f => Math.hypot(f.h.position.x - P.x, f.h.position.z - P.z) < 10 * S);
    if (near.length && !gi) { const f = pick(near), h = G.DAY.t; say(f, f === F.mom || f === F.dad ? (h < 9 ? pick(['İyi dersler canım! 🎒', 'Kahvaltını yaptın mı?', 'Beslenmeni unutma!']) : pick(['Ödevini yaptın mı?', 'Yemek hazır, gel bakalım 🍲', 'Erken yat, yarın okul var!'])) : f === F.sp ? pick(['Seni seviyorum 💕', 'Akşam ne yesek?', 'Hafta sonu tatile mi gitsek? 🏖️', 'Bugün çok yakışıklı/güzel olmuşsun 😊']) : pick(['Bana dondurma alır mısın? 🍦', 'Parka gidelim mi?', 'Oyun oynayalım!'])); } }
}

/* ---------- 📏 uzunsan laf atarlar ---------- */
const TALL = ['Çok uzunsun! 😮', 'Hava nasıl orada yukarıda?', 'Basketbol oynuyor musun?', 'Kapıdan eğilerek mi giriyorsun?', 'Bir ampulü değiştirir misin? 😄', 'Boyun kaç senin?!', 'Vay, devasa birisin!'];
function tallTick(dt) {
  const S = G.giantS || 1; if (S < 1.15 || (G.giant && S > 2.6)) return; if ((Y.tallT -= dt) > 0) return; Y.tallT = R(9, 16);
  const P = G.player.position; let best = null, bd = 9 * S; for (const n of G.npcs || []) { if (!n.holder || !n.holder.visible || n.dead || n.isKid) continue; const d = Math.hypot(n.holder.position.x - P.x, n.holder.position.z - P.z); if (d < bd) { bd = d; best = n; } }
  if (best) try { G.cySay(best, adT(pick(TALL)), 2.6); } catch (e) {}
}

/* ---------- ❄️ mevsim: kışın kar yağar ---------- */
function snowTick(dt) {
  const on = L && L.on && inCity() && SEAS[slotOf()[0]] === 'kış'; if (!on) { if (Y.snow) Y.snow.visible = false; return; }
  if (!Y.snow) { const n = 1600, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = R(-60, 60); p[i * 3 + 1] = R(0, 40); p[i * 3 + 2] = R(-60, 60); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); Y.snow = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .28, transparent: true, opacity: .9, depthWrite: false })); Y.snow.frustumCulled = false; G.scene.add(Y.snow); }
  const S = Y.snow; S.visible = true; const c = G.camera.position; S.position.set(c.x, c.y - 15, c.z); const p = S.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (2.2 + (i % 5) * .3); if (y < 0) y += 40; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(G.elapsed + i) * dt * .3); } p.needsUpdate = true;
}

/* ---------- 🖥️ üst bilgi ---------- */
function refresh() {
  if (!L || !L.on) return; css(); const el = $('yaHud'); if (!el) return; const [mon] = slotOf(), t = Y.tasks.find(t => !t.done && !t.opt) || Y.tasks.find(t => !t.done);
  el.style.display = inCity() ? 'block' : 'none'; el.innerHTML = `🧬 <b>${L.name}</b> · ${L.age} ${adT('yaş')} · ${adT(stName())} · ${SIC[SEAS[mon]]} ${mon} · 💰 ${fmt(L.para)} ₺` + (t ? `<span class="tk">${t.ic} ${adT(t.t)}${t.at && inCity() ? ' · ' + Math.round(dist(place(t.at))) + ' m' : ''}</span>` : `<span class="tk">✅ ${adT('Bugünlük işler bitti · 😴 evde uyu')}</span>`);
}
function prompt() {
  if (!L || !L.on || Y.modal || Y.boat) return null; const S = G.giantS || 1;
  for (const t of Y.tasks) { if (t.done || !t.at) continue; const p = place(t.at); if (!p) continue; if (dist(p) < (t.at === 'uni' || t.at === 'track' ? 14 : 7) * Math.max(1, S * .6)) return [`V — ${t.ic} ${adT(t.t)}`, () => run(t)]; }
  if (dist(place('home')) < 7 * Math.max(1, S * .6) && G.DAY.t >= 19) return [`V — 😴 ${adT('Uyu (günü bitir)')}`, () => sleep()];
  return null;
}
function tick(dt, ic) {
  if (!L || !L.on) { const el = $('yaHud'); if (el && el.style.display !== 'none') el.style.display = 'none'; return; }
  if (!ic) { const el = $('yaHud'); if (el) el.style.display = 'none'; famTick(dt); return; }
  if (Y.oldDay == null) start();   // sayfa yeniden açıldı
  if (G.DAY.len !== L.dayLen) G.DAY.len = L.dayLen;
  const h = G.DAY.t; if (Y.lastT != null && h < Y.lastT - 12 && !Y.modal) { Y.lastT = h; msg(adT('🌙 Gece yarısı oldu, uyuyakaldın...'), 2.4); endDay('late'); return; } Y.lastT = h;
  famTick(dt); tallTick(dt); runTick(); swimTick(dt); boatTick(); snowTick(dt);
  if ((Y.uiT -= dt) <= 0) { Y.uiT = .5; refresh(); if (!Y.tasks.length && !Y.modal) startDay(true); }
}
function menu() {
  if (!L) return [['🧬', adT('Hayat Modu'), adT('6 → 60 yaş: okul, LGS, iş, aşk, aile'), () => { try { G.cyMenuClose(); } catch (e) {} setup(); }]];
  if (!L.on) return [['🧬', adT('Hayat moduna devam et'), `${L.name} · ${L.age} ${adT('yaş')}`, () => { try { G.cyMenuClose(); } catch (e) {} if (!inCity()) return msg(adT('🧬 Önce şehre git'), 2); start(); if (!Y.tasks.length) startDay(true); }]];
  return [['🧬', adT('Hayat paneli'), `${L.age} ${adT('yaş')} · ${adT(DNAME[L.kind] || '')}`, () => { try { G.cyMenuClose(); } catch (e) {} openPanel('bugun'); }], ['⏭️', adT('Günü hızlı geç'), adT('işler ortalama sonuçla biter'), () => { try { G.cyMenuClose(); } catch (e) {} skipDay(); }]];
}
// ⌨️ pencere açıkken 1-4 tuşları cevap seçer, oyun tuşları basılmaz
window.addEventListener('keydown', e => { if (!Y.modal) return; const box = $('yaModal').style.display === 'flex' ? $('yaModal') : $('yaPanel'); if (/^Digit[1-9]$/.test(e.code)) { const b = box.querySelectorAll('button[data-i]')[+e.code.slice(5) - 1]; if (b) b.click(); } if (e.code === 'Escape' && $('yaPanel').style.display === 'flex') closePanel(); e.stopImmediatePropagation(); }, true);
(window.__sx = window.__sx || []).push({ tick, prompt });
window.__yasam = { menu, open: openPanel, setup, get L() { return L; }, Y, startDay, endDay, skipDay, skipYear, quiz };
})(window.__sftG);

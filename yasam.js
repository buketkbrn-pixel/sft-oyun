/* 🧬 S.F.T · Hayat Modu (yasam.js) — sehir.js yükler, window.__sx ile bağlanır.
   Telefondan başlatılır: seçtiğin karakterle 6 yaşından 60 yaşına kadar bir hayat yaşarsın. Hikâye uzunluğu (her yaş kaç gün),
   gün uzunluğu (bir gün kaç dakika) ve saat istenince ayarlanır. İlkokul → ortaokul → LGS → lise → YKS → üniversite → iş;
   ödev, sınav, karne, mezuniyet; 18 yaşından sonra aşk hayatı (kimden hoşlandığını seçersin), evlilik, çocuk; market, AVM, poşet taşıma,
   spor, hafta sonu, bayram, yaz tatili (deniz, tekne turu, otel), kışın kar. Hepsi dev uyumlu: devken herkes kaçar, eşin şaşırır,
   kapalı yerde büyürsen bina yıkılır (kimse ezilmez, önce herkes kaçar), uzunsan insanlar laf atar, eşini omzuna alabilirsin. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => (G.adT ? G.adT(s) : s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const YKM = () => window.__yk, inCity = () => G.curKey === 'yasam' && !!YKM() && YKM().YK.built, AC = () => G.AREAS.yasam, KN = () => window.__yk;
const ykMark = (p, label) => { try { YKM().mark(p, label); } catch (e) {} };
const fmt = n => Math.round(n).toLocaleString('tr-TR'), hhmm = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
const msg = (t, d = 2.4) => { try { G.showMsg(t, d); } catch (e) {} }, snd = (k, o) => { try { G.play(k, o || { gain: .5 }); } catch (e) {} };
const KEY = 'sftYasam';
let L = null; try { L = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
const save = () => { try { if (L) localStorage.setItem(KEY, JSON.stringify(L)); else localStorage.removeItem(KEY); } catch (e) {} };
const Y = { spGrow: true, tasks: [], modal: false, lastT: null, giantWas: false, tallT: 8, fam: { sp: null, kids: [], mom: null, dad: null }, follow: false, shoulder: false, bags: [], boat: false, snow: null, oldDay: null, sayT: 5, famT: 0, evPending: null };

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
function place(k) { const P = YKM() && YKM().YK.P[k]; return P ? P.door : null; }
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
  mayo: ['🩱', 'Mayo ve havlu', 'Kullan: plaja git.'], tekne: ['🎫', 'Tekne turu bileti', 'İskelede kullan.'], otel: ['🛎️', 'Otel oda kartı', 'Otelde uyuyabilirsin.'], spor: ['🎽', 'Spor çantası', 'Kullan: spor salonuna git.'], poset: ['🛍️', 'Alışveriş poşetleri', 'Eve götür.'], pasta: ['🎂', 'Doğum günü pastası', 'Afiyet olsun!'], karne: ['📘', 'Karneler', ''], kedi: ['🐱', 'Sokak kedisi', 'Seni çok seviyor.'], kurdele: ['🥇', 'Bilim fuarı ödülü', 'Projen birinci oldu!'], yiyecek: ['🥪', 'Yiyecek', 'Kullan: ye (🍽️ +15)'], resim: ['🖼️', 'Panoya asılan resmin', ''], baskan: ['🎖️', 'Sınıf başkanı rozeti', ''] };
function give(k, note) { if (!L.inv[k]) L.inv[k] = { n: 0, note: '' }; L.inv[k].n++; if (note) L.inv[k].note = note; msg(`🎒 ${ITEMS[k][0]} ${adT(ITEMS[k][1])}${note ? ' · ' + note : ''}`, 2.4); }
function take(k) { if (!L.inv[k]) return false; if (--L.inv[k].n <= 0) delete L.inv[k]; return true; }
function useItem(k) {
  if (k === 'mayo' || k === 'arabaAnahtar' || k === 'spor') { closePanel(); if (k === 'mayo') tp('beach'); else if (k === 'spor') tp('gym'); else { try { G.nvSpawn('sft', true); msg(adT('🚗 Araban geldi!'), 1.8); } catch (e) {} } return; }
  if (k === 'yiyecek') { take(k); eat(15, '🥪 Afiyet olsun'); closePanel(); return; }
  if (k === 'pasta') { take(k); eat(10); L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); msg(adT('🎂 Afiyet olsun! 😋'), 1.8); save(); refresh(); return; }
  msg(`${ITEMS[k][0]} ${adT(ITEMS[k][2] || ITEMS[k][1])}`, 2);
}
function tp(k) { const p = place(k); if (!p) return; const A = AC(); try { G.teleportTo('yasam', A.cx + p.x, A.cz + p.z + 1, Math.PI, PN[k] ? adT(PN[k]) : null); } catch (e) {} }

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
function relock() { setTimeout(() => { if (!Y.modal && G.started && !G.touchMode && !G.paused && !G.lockFailed) try { G.tryLock(); } catch (e) {} }, 90); }
function closeModal() { Y.modal = false; $('yaModal').style.display = 'none'; if (Y.qTimer) { clearInterval(Y.qTimer); Y.qTimer = null; } relock(); }
// ❓ sınav penceresi: n soru, sonunda cb(doğru, toplam)
function quiz(level, n, title, cb, timed, help) {
  let used = false;
  const bank = (QB[level] || WQ[level] || QB.ilk).slice(), qs = []; while (qs.length < n && bank.length) qs.push(bank.splice((Math.random() * bank.length) | 0, 1)[0]); if (qs.length < n) qs.push(...(QB[level] || QB.ilk).slice(0, n - qs.length));
  let i = 0, ok = 0; const ask = () => {
    if (i >= qs.length) { closeModal(); snd(ok >= qs.length * .6 ? 'coin' : 'pop'); cb(ok, qs.length); return; }
    const [q, opts, c] = qs[i], tl = timed ? 15 : 0, hide = new Set(); const draw = () =>
    modal({ title: `${title} · ${i + 1}/${qs.length}`, html: (tl ? '<div class="yaTm"><b style="width:100%"></b></div>' : '') + `<div class="yaQ">${q}</div>`, opts: opts.map((t, k) => hide.has(k) ? [`<s style="opacity:.45">${k + 1}) ${t}</s>`, '', null, 'dim', true] : [`${k + 1}) ${t}`, '', () => { if (k === c) { ok++; snd('coin', { gain: .25 }); } else snd('ui'); i++; setTimeout(ask, 60); }]).concat(help && !used ? [[`💡 ${adT(help.who)} ${adT('yardım iste')}`, adT('iki yanlış şık elenir'), () => { used = true; [0, 1, 2, 3].filter(x => x !== c && x < opts.length).sort(() => Math.random() - .5).slice(0, 2).forEach(x => hide.add(x)); say(help.f, help.f === Y.fam.mom ? pick(['Bak canım, şu ikisi kesin yanlış 😉', 'Bir düşün bakalım, ben ipucu verdim 🤗']) : pick(['Hımm, ben olsam şu ikisini elerdim 🤓', 'Kolay gelsin şampiyon, ikisini çizdim!'])); draw(); }, 'ok', true]] : []),
      after: box => { if (!tl || Y.qTimer) return; const bar = box.querySelector('.yaTm b'), t0 = Date.now(); Y.qTimer = setInterval(() => { const f = 1 - (Date.now() - t0) / (tl * 1000); if (bar) bar.style.width = Math.max(0, f * 100) + '%'; if (f <= 0) { clearInterval(Y.qTimer); Y.qTimer = null; i++; ask(); } }, 100); } }); draw();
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
      + (L.love && L.love.married ? `<button class="yaB" data-a="fol">${Y.follow ? '🚶 ' + adT('Eşin evde kalsın') : '🤝 ' + adT('Eşini yanına çağır')}</button>` : '') + (L.age < 18 && (Y.fam.mom || Y.fam.dad) ? `<button class="yaB" data-a="call">📞 ${adT('Annemi / babamı ara')}<small>${adT('yol gösterirler, gelip alırlar')}</small></button>` : '') + (inCity() && YKM() ? `<button class="yaB" data-a="cat">📖 ${adT('Hayat Kataloğu')}<small>${adT('bütün yerler, harita, yol göster')}</small></button>` : '') + (L.love && L.love.married ? `<button class="yaB" data-a="gr">${Y.spGrow ? '📏 ' + adT('Eşin seninle büyür: açık') : '📏 ' + adT('Eşin seninle büyür: kapalı')}<small>${adT('dev olunca eşin de boyuna uyum sağlar, yanında yürür')}</small></button>` : '') + (G.giant && Y.fam.sp ? `<button class="yaB" data-a="sh">${Y.shoulder ? '⬇️ ' + adT('Eşini omzundan indir') : '🧍 ' + adT('Eşini omzuna al')}</button>` : '') + (Y.bags.length ? `<button class="yaB" data-a="drop">🛍️ ${adT('Poşetleri bırak')}</button>` : '');
  } else if (Y.tab === 'durum') {
    body = `<div class="yaH">${L.name} · ${L.age} ${adT('yaş')}</div><div style="margin-bottom:8px">${adT(stName())} · 💰 ${fmt(L.para)} ₺</div><div class="yaS">` + stBar('ders', '📚', adT('Ders')) + stBar('saglik', '❤️', adT('Sağlık')) + stBar('mutlu', '😊', adT('Mutluluk')) + stBar('kond', '💪', adT('Kondisyon')) + stBar('sosyal', '🤝', adT('Sosyal')) + stBar('tok', '🍽️', adT('Tokluk')) + stBar('enerji', '⚡', adT('Enerji')) + stBar('kariyer', '💼', adT('Kariyer')) + '</div>'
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
  if (a === 'call') { closePanel(); return callParent(); } if (a === 'cat') { closePanel(); try { YKM().catOpen(); } catch (e) {} return; } if (a === 'fol') { Y.follow = !Y.follow; return openPanel('bugun'); } if (a === 'gr') { Y.spGrow = !Y.spGrow; return openPanel('bugun'); } if (a === 'sh') { Y.shoulder = !Y.shoulder; if (Y.shoulder && Y.fam.sp) say(Y.fam.sp, pick(['Vay be, şehir ayaklarımın altında! 😍', 'Sıkı tut beni! 😄', 'Buradan her yer görünüyor!'])); closePanel(); return; }
  if (a === 'drop') { dropBags(); return openPanel('bugun'); } if (a === 'jobs') { closePanel(); return jobHunt(); } if (a === 'love') { closePanel(); return loveStart(); } if (a === 'propose') { closePanel(); return propose(); }
  if (a === 'yr') { closePanel(); return skipYear(); } if (a === 'stop') { closePanel(); return stop(); }
  if (a === 'reset') { closePanel(); return modal({ title: '🗑️ ' + adT('Yeni hayat'), text: adT('Bu hayat silinsin mi?'), opts: [[adT('Evet, yeniden başla'), '', () => { stop(); L = null; save(); setup(); }, 'no'], [adT('Vazgeç'), '', null]] }); }
}

/* ---------- 🚀 başlangıç ---------- */
function setup() {
  css(); if (!inCity()) { if (YKM()) { msg(adT('🏘️ Hayat Kasabası\'na gidiyorsun...'), 2); YKM().open('home', () => setTimeout(setup, 700)); } return; }
  let nm = ''; try { nm = (G.MP && G.MP.name) || localStorage.getItem('sftName') || ''; } catch (e) {}
  modal({ title: '🧬 ' + adT('Hayat Modu'), text: adT('Seçtiğin karakterle 6 yaşından 60 yaşına kadar bir hayat yaşa: okul, LGS, YKS, iş, aşk, aile, tatil. Hepsi dev uyumlu!'),
    html: `<div>${adT('Adın')}</div><input id="yaNm" class="yaSel" maxlength="16" value="${(nm || '').replace(/"/g, '')}" placeholder="${adT('Adını yaz')}">`
      + `<div>📏 ${adT('Hikâye uzunluğu (her yaş kaç gün)')}</div><select id="yaDP0" class="yaSel"><option value="4">4 ${adT('gün — kısa')}</option><option value="8" selected>8 ${adT('gün — orta')}</option><option value="16">16 ${adT('gün — uzun')}</option></select>`
      + `<div>⏱️ ${adT('Bir gün kaç dakika sürsün?')}</div><select id="yaDL0" class="yaSel">${[4, 8, 12, 20, 30].map(v => `<option value="${v}" ${v === 8 ? 'selected' : ''}>${v} ${adT('dakika')}</option>`).join('')}</select>`
      + `<div>🕐 ${adT('Güne kaçta başlansın?')}</div><select id="yaH0" class="yaSel">${[6, 7, 8].map(v => `<option value="${v}" ${v === 7 ? 'selected' : ''}>${hhmm(v)}</option>`).join('')}</select>`,
    opts: [['▶️ ' + adT('Hayata başla'), '', () => { const v = id => $(id) && $(id).value; begin({ name: (v('yaNm') || '').trim() || adT('Ben'), dpy: +v('yaDP0') || 8, dayLen: +v('yaDL0') || 8, wake: +v('yaH0') || 7 }); }, 'go'], [adT('Vazgeç'), '', null]] });
}
function begin(o) {
  L = { v: 1, on: true, name: o.name, age: 6, yi: 0, dpy: o.dpy, dayLen: o.dayLen, wake: o.wake, kind: 'okul', st: { tok: 80, enerji: 90, ders: 55, saglik: 85, mutlu: 75, kond: 50, sosyal: 50, kariyer: 0 }, para: 200, inv: {}, karne: [], log: [], lgs: null, lise: null, yks: null, uni: null, uniY: 0, job: null, salary: 0, perf: 55, sen: false, love: null, days: 0, flags: {}, dayDone: {} };
  give('canta'); give('kalem'); logp(`🎒 ${L.name} ${adT('ilkokula başladı!')}`); start(); G.DAY.t = L.wake; Y.lastT = G.DAY.t; startDay(true);
  modal({ title: '🎒 ' + adT('İlk okul günün!'), text: `${adT('Merhaba')} ${L.name}! ${adT('6 yaşındasın ve bugün 1. sınıfa başlıyorsun. Annen ve baban kapıda. Yapacakların sağ üstte, ayrıntılar 🧬 panelinde.')}`, opts: [['👍 ' + adT('Hadi başlayalım'), '', null, 'go']] });
}
function start() { css(); L.on = true; if (L.st.tok == null) L.st.tok = 80; if (L.st.enerji == null) L.st.enerji = 90; Y.needT = G.DAY.t; if (!Y.oldDay) Y.oldDay = { len: G.DAY.len, auto: G.DAY.auto }; G.DAY.len = L.dayLen; G.DAY.auto = true; Y.lastT = G.DAY.t; save(); refresh(); }
function stop() { if (!L) return; L.on = false; save(); if (Y.oldDay) { G.DAY.len = Y.oldDay.len; G.DAY.auto = Y.oldDay.auto; Y.oldDay = null; } try { ykMark(null); } catch (e) {} famClear(); dropBags(); copEnd(); if (Y.jail) jailOut(true); if (Y.bully && Y.bully.f) G.scene.remove(Y.bully.f.h); Y.bully = null; Y.drill = null; $('yaHud').style.display = 'none'; if (Y.snow) Y.snow.visible = false; msg(adT('⏸️ Hayat modu durdu · telefondan kaldığın yerden devam edersin'), 2.4); }
const logp = t => { L.log.push(t); if (L.log.length > 40) L.log.shift(); };

/* ---------- 🌅 gün ---------- */
function startDay(first) {
  if (Y.bully && Y.bully.f) G.scene.remove(Y.bully.f.h); Y.bully = null; Y.drill = null;
  L.kind = kindOf(); L.dayDone = {}; const k = L.kind, TT = [], add = (id, ic, t, at, opt, fn) => TT.push({ id, ic, t, at, opt: !!opt, fn, done: false });
  if (!first) { G.DAY.t = L.wake; Y.lastT = G.DAY.t; }
  const st = stage(), adult = L.age >= 18, wife = L.love && L.love.married;
  if (k === 'okul') { add('okul', '🎒', 'Okula git, derse gir (08:30)', 'school', 0, schoolDay); if (L.age >= 8 && L.age <= 15 && Math.random() < .14 && L.days - (L.flags.zorbaD == null ? -99 : L.flags.zorbaD) > 5) { L.flags.zorbaD = L.days; Y.bully = { st: 0 }; } add('odev', '✏️', 'Evde ödevini yap', 'home', 0, homework); add('oyna', '🏀', 'Arkadaşlarınla basket oyna', 'court', 1, playFriends); if (grade() === 8 || grade() === 12) add('kurs', '📚', grade() === 8 ? 'LGS kursuna git (meydandaki dershane)' : 'YKS dershanesine git', 'plaza', 1, kurs); }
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
  if (adult) add('kahvalti', '🍳', 'Evde kahvaltı yap', 'home', 1, () => { if (G.DAY.t > 11) return msg(adT('🍳 Kahvaltı saati geçti, öğle yemeğine bak'), 2); eat(30, '🍳 Kahvaltı'); L.st.enerji = clamp(L.st.enerji + 5, 0, 100); done('kahvalti'); if (Y.fam.sp && L.love && L.love.married) say(Y.fam.sp, 'Günaydın! Çayını koydum ☕'); });
  add('aksam', '🍲', adult ? 'Akşam yemeği (evde, 18:00 sonrası)' : 'Ailenle akşam yemeği (18:00 sonrası)', 'home', 1, () => { if (G.DAY.t < 18) return msg(adT('🍲 Akşam yemeği 18:00\'den sonra'), 2); eat(42, '🍲 Akşam yemeği'); L.st.mutlu = clamp(L.st.mutlu + 2, 0, 100); done('aksam'); const f = Y.fam.mom || Y.fam.sp; if (f) say(f, pick(['Afiyet olsun! 😋', 'Bugün mercimek çorbası ve pilav var 🍲', 'Ellerine sağlık diyecek misin? 😄'])); });
  if (L.st.saglik < 35 || L.flags.hasta) add('doktor', '🏥', 'Hastaneye git, muayene ol', 'hospital', 0, doctor);
  add('uyu', '😴', '22:00\'den önce evde uyu', 'home', k === 'tatil' || k === 'izin', () => sleep());
  if (L.age === 18 && !L.flags.kimlik) { L.flags.kimlik = 1; give('kimlik'); give('ehliyet'); }
  Y.tasks = TT; markNext(); save(); refresh();
  const [mon] = slotOf(); msg(`🌅 ${L.age} ${adT('yaş')} · ${mon} · ${adT(DNAME[k] || '')} ${SIC[SEAS[mon]]}`, 3);
  if (!first) { setTimeout(morningEvent, 4200); setTimeout(parentMorning, 900); } try { YKM().repair(); } catch (e) {}
}
function markNext() { const t = Y.tasks.find(t => !t.done && !t.opt && t.at) || Y.tasks.find(t => !t.done && t.at); try { ykMark(t ? place(t.at) : null, t ? `${t.ic} ${adT(t.t)}` : ''); } catch (e) {} }
function done(id, extra) { const t = Y.tasks.find(t => t.id === id); if (t) t.done = true; if ((id === 'okul' || id === 'is' || id === 'ders') && !L.dayDone.ogle) { L.dayDone.ogle = 1; eat(30, id === 'is' ? '🥗 Öğle yemeği (iş yerinde)' : '🥪 Öğle yemeği (yemekhanede)'); } if (id === 'okul' && L.age <= 10 && Y.fam.dad) setTimeout(() => escortStart('home', 'Okul nasıldı? Hadi eve gidelim, ödevine yardım ederim 😊', 'Geldik! Ödev masan hazır ✏️', true, Y.fam.dad), 2600); L.dayDone[id] = 1; if (extra) logp(extra); markNext(); save(); refresh(); }
function run(t) { if (!t || t.done) return; if (t.fn) t.fn(); }
function endDay(why) {
  const D = L.dayDone, k = L.kind, s = L.st, ch = [];
  const d = (key, v, why2) => { if (!v) return; s[key] = clamp(s[key] + v, 0, 100); ch.push(`${{ ders: '📚', saglik: '❤️', mutlu: '😊', kond: '💪', sosyal: '🤝', kariyer: '💼' }[key]} ${v > 0 ? '+' : ''}${Math.round(v)}${why2 ? ' ' + adT(why2) : ''}`); };
  if (k === 'okul' && !D.okul) d('ders', -5, 'devamsızlık'); if ((k === 'okul' || k === 'sinav') && !D.odev && k === 'okul') d('ders', -2, 'ödev yok');
  if (k === 'kampus' && !D.ders) d('ders', -4, 'derse girmedin'); if (k === 'is' && !D.is) { L.perf = clamp(L.perf - 12, 0, 100); ch.push('💼 −12 ' + adT('işe gitmedin')); }
  if (why === 'late') { d('saglik', -4, 'geç yattın'); L.st.enerji = Math.min(L.st.enerji, 65); } else if (why === 'bed') { d('saglik', 2, 'iyi uyku'); L.st.enerji = 100; } L.st.tok = clamp(L.st.tok - 12, 0, 100);
  d('kond', D.spor || D.park || D.kos || D.kamp ? 0 : -1); d('mutlu', (k === 'tatil' || k === 'izin' || k === 'bayram' || k === 'haftasonu') ? 4 : -1); if (L.age >= 18 && L.st.sosyal > 70) d('mutlu', 1);
  // 💰 para: çocuken harçlık; çalışınca maaş (aylık maaşın günlük payı), yetişkinken geçim gideri
  let money = 0; if (L.age >= 18 && L.uni && stage() === 'uni') money += 900;
  if (k === 'is' && D.is) money += L.salary * 12 / Math.max(1, workDays()); if (L.age >= 18) { const f = 12 / daysPerYear() * (stage() === 'uni' ? .2 : 1), mar = L.love && L.love.married, nk = L.love && L.love.kids ? L.love.kids.length : 0, rows = [['🏠 ' + adT('Kira / aidat'), mar ? 11000 : 7500], ['💡 ' + adT('Elektrik, su, doğalgaz, internet'), mar ? 3500 : 2400], ['🛒 ' + adT('Mutfak'), mar ? 6000 : 4000], ['🚌 ' + adT('Ulaşım'), 1100]]; if (nk) rows.push(['👶 ' + adT('Çocuk masrafı'), nk * 6000]); let tot = 0; for (const [n, v] of rows) { const x = Math.round(v * f); tot += x; ch.push(`${n}: −${fmt(x)} ₺`); } money -= tot; }
  L.para = Math.round(L.para + money); if (money) ch.push(`💰 ${money > 0 ? '+' : ''}${fmt(money)} ₺`);
  if (L.para < 0 && L.age >= 18) { d('mutlu', -4, 'borç'); }
  if (L.love && L.love.name) { L.love.rel = clamp(L.love.rel + (D.date || D.avm ? 4 : L.love.married ? (Y.follow ? 1 : -.5) : -1.5), 0, 100); }
  L.days++; dropBags(true);
  L.yi++; const yearEnd = L.yi >= daysPerYear(); if (yearEnd) L.yi = 0;
  save();
  modal({ title: `🌙 ${adT('Gün bitti')} · ${L.age} ${adT('yaş')}`, text: ch.length ? ch.join('<br>') : adT('Sakin bir gündü.'), opts: [['☀️ ' + adT('Yeni güne başla'), '', () => { if (yearEnd) newYear(); else startDay(); }, 'go']] });
}
function sleep(force) {
  if (!force && dist(place('home')) > 26 && !L.dayDone.otel) { msg(adT('😴 Uyumak için eve git'), 2); return; }
  const h = G.DAY.t; if (h > 6 && h < 19 && !force) return modal({ title: '😴 ' + adT('Erken değil mi?'), text: adT('Henüz akşam olmadı. Yine de uyuyup günü bitirelim mi?'), opts: [[adT('Evet, uyu'), '', () => endDay('bed'), 'go'], [adT('Hayır'), '', null]] });
  snd('pop'); done('uyu'); L.st.enerji = h >= 1 && h < 6 ? 70 : 100; endDay(h >= 1 && h < 6 ? 'late' : 'bed');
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
    const g = (ok * 2.2 - 1.2) * tired() - (late ? 2 : 0); L.st.ders = clamp(L.st.ders + g, 0, 100); if (tired() < 1) msg(adT('🥱 Uykusuzdun, dersi pek anlayamadın'), 2); L.st.sosyal = clamp(L.st.sosyal + 1, 0, 100); if (G.DAY.t < 15) G.DAY.t = lv === 'uni' ? 14 : 15; Y.lastT = G.DAY.t;
    done(lv === 'uni' ? 'ders' : 'okul', `📖 ${adT('Ders')}: ${ok}/${n}`); msg(`🔔 ${adT('Ders bitti')} · ${ok}/${n} ${adT('doğru')} · 📚 ${g >= 0 ? '+' : ''}${g.toFixed(1)}`, 2.6);
  });
}
function parentHelp() { if (!L || L.age >= 14) return null; const P = G.player.position; for (const [f, who] of [[Y.fam.mom, 'Annemden'], [Y.fam.dad, 'Babamdan']]) if (f && Math.hypot(f.h.position.x - P.x, f.h.position.z - P.z) < 28) return { f, who }; return null; }
function homework() { if (dist(place('home')) > 26) return msg(adT('✏️ Ödev evde yapılır'), 1.8); const level = stage() === 'orta' ? 'orta' : stage() === 'lise' ? 'lise' : 'ilk'; quiz(level, 2, '✏️ ' + adT('Ödev'), (ok, n) => { L.st.ders = clamp(L.st.ders + ok * 1.5, 0, 100); done('odev', `✏️ ${adT('Ödev')} ${ok}/${n}`); if (Y.fam.mom && L.age < 18) say(Y.fam.mom, ok === n ? 'Aferin benim çalışkanım! 🥰' : 'Yarın daha iyi olur, canım.'); }, false, parentHelp()); }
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
  const kn = KN(); if (where === 'market' && G.giant && kn && kn.mkRoof && !Y.roofOpen && kn.mkRoof(true)) { Y.roofOpen = true; msg(adT('🏪 Marketin çatısını söküp arkaya yasladın! Müşteriler çoktan kaçtı, raflar ayağının dibinde 😄'), 3.2); setTimeout(() => shopUI(where), 1900); return; }
  shopUI(where);
}
function shopUI(where) {
  const gnt = G.giant ? (where === 'market' ? adT('Kasiyer: “İçeri sığmazsınız, poşetleri dışarı getiriyorum!” 😅') : adT('Güvenlik: “Efendim AVM\'ye sığmıyorsunuz, vitrinden seçin!” 😄')) : '';
  if (G.giant && !(where === 'market' && Y.roofOpen)) msg(gnt, 2.6); const list = SHOP[where], sel = new Set();
  const draw = () => modal({ title: where === 'market' ? '🛒 SFT Market' : '🛍️ SFT AVM', text: (L.love && L.love.married && Y.follow && Y.fam.sp ? `${L.love.name}: ${where === 'market' ? '“Domates almayı unutma!”' : '“Şu vitrine bir bakalım mı? 😍”'}<br>` : '') + `💰 ${fmt(L.para)} ₺`,
    opts: list.map(([ic, nm, p], i) => [`${sel.has(i) ? '✅' : ic} ${adT(nm)} · ${fmt(p)} ₺`, '', () => { if (sel.has(i)) sel.delete(i); else sel.add(i); draw(); }, sel.has(i) ? 'ok' : '', true]).concat([['💳 ' + adT('Öde ve çık'), '', () => pay(), 'go', true], [adT('Vazgeç'), '', null]]) });
  const pay = () => { let tot = 0; for (const i of sel) tot += list[i][2]; if (!sel.size) { closeModal(); return; } const pf = L.age < 14 && (Y.fam.mom || Y.fam.dad); if (pf) tot = 0; if (tot > L.para && L.age >= 18) return msg(adT('💸 Paran yetmiyor'), 1.6); if (L.age < 18 && tot > L.para) tot = L.para;
    L.para -= tot; closeModal(); for (const i of sel) { const nm = list[i][1]; if (where === 'market') give('yiyecek', adT(nm)); if (nm.startsWith('Alyans')) give('alyans'); else if (nm.startsWith('Mayo')) give('mayo'); else if (nm.startsWith('Spor ç')) give('spor'); else if (nm.startsWith('Sinema')) L.st.mutlu = clamp(L.st.mutlu + 5, 0, 100); }
    L.st.mutlu = clamp(L.st.mutlu + Math.min(6, sel.size), 0, 100); if (where === 'avm' && L.love && L.love.married) L.love.rel = clamp(L.love.rel + 4, 0, 100); bagsOn(Math.min(4, sel.size)); give('poset'); showCard(); if (where === 'market' && Y.roofOpen) try { KN().mkTake(sel.size * 8); } catch (e) {} if (Y.fam.sp && Y.follow && L.love && L.love.married) spBag(); if (pf) { spBag(pf); setTimeout(() => say(pf, pick(['Ben ödedim canım, poşetleri birlikte taşıyalım 🛍️', 'Kartla ödedim, sen de şu hafif poşeti al 😊'])), 600); } done(where, `${where === 'market' ? '🛒' : '🛍️'} −${fmt(tot)} ₺`);
    if (!Y.tasks.find(t => t.id === 'eve')) Y.tasks.splice(Y.tasks.length - 1, 0, { id: 'eve', ic: '🛍️', t: 'Poşetleri eve götür', at: 'home', opt: false, fn: () => { dropBags(); L.st.mutlu = clamp(L.st.mutlu + 2, 0, 100); done('eve'); msg(adT('🏠 Poşetler eve geldi, dolap doldu!'), 2); }, done: false });
    markNext(); refresh(); snd('coin'); msg(G.giant ? adT('💳 Minicik kartını kasiyerin POS cihazına dokundurdun · bip! ✅ Poşetler parmaklarının ucunda, eve götür.') : adT('💳 Kartla ödedin · bip! 🛍️ Poşetler elinde, eve götür.'), 2.8); };
  draw();
}
function bagsOn(n) { dropBags(true); const R0 = G.playerRig; if (!R0) return; const cols = [0xffffff, 0xffd54f, 0xef5350, 0x66bb6a]; for (let i = 0; i < Math.max(1, n); i++) { const arm = i % 2 ? R0.armL : R0.armR, g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(.3, .36, .16), new T.MeshStandardMaterial({ color: cols[i % 4], roughness: .8 })); m.position.y = -.2; g.add(m); const hd = new T.Mesh(new T.TorusGeometry(.07, .012, 4, 10, Math.PI), new T.MeshStandardMaterial({ color: 0xeeeeee })); hd.position.y = -.01; g.add(hd); g.position.set((i > 1 ? .06 : 0), -.42, (i > 1 ? .06 : 0)); arm.el.add(g); g.userData.own = G.charHolder; g.userData.k = 1.7; Y.bags.push(g); } }
function dropBags(silent) { for (const b of Y.bags) if (b.parent) b.parent.remove(b); Y.bags.length = 0; if (L && L.inv.poset) delete L.inv.poset; }
function spBag(who) { const f = who || Y.fam.sp; if (!f) return; const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(.3, .36, .16), new T.MeshStandardMaterial({ color: 0xf06292, roughness: .8 })); m.position.y = -.2; g.add(m); g.position.set(0, -.42, 0); f.r.armR.el.add(g); g.userData.own = f.h; g.userData.k = 1.7; Y.bags.push(g); }
function showCard() { const R0 = G.playerRig; if (!R0) return; if (Y.card && Y.card.parent) Y.card.parent.remove(Y.card); const g = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.086, .054, .005), new T.MeshStandardMaterial({ color: 0x1e88e5, metalness: .5, roughness: .3 })), ch = new T.Mesh(new T.BoxGeometry(.014, .011, .006), new T.MeshStandardMaterial({ color: 0xffd54f, metalness: .8, roughness: .3 }));
  ch.position.set(-.025, .006, .001); g.add(c, ch); g.position.set(0, -.45, .05); R0.armR.el.add(g); g.userData.own = G.charHolder; g.userData.k = 2.4; Y.card = g; Y.bags.push(g); snd('ui'); setTimeout(() => { if (g.parent) g.parent.remove(g); const i = Y.bags.indexOf(g); if (i >= 0) Y.bags.splice(i, 1); if (Y.card === g) Y.card = null; }, 2600); }
function bagScale() { for (const b of Y.bags) { const o = b.userData.own, s = o ? o.scale.x : 1; b.scale.setScalar(s > 1.4 ? Math.max(.01, b.userData.k / s) : 1); } }

/* ---------- 🏃 spor, bayram, tatil ---------- */
function gym() { if (G.giant) msg(adT('🏋️ Halterler sana oyuncak gibi geliyor! 😄'), 2.2); L.st.kond = clamp(L.st.kond + 5, 0, 100); L.st.saglik = clamp(L.st.saglik + 2, 0, 100); done('spor', '🏋️ ' + adT('Spor')); msg(adT('🏋️ Antrenman tamam! 💪 +5 ❤️ +2'), 2.4); if (G.DAY.t < 20) G.DAY.t = Math.max(G.DAY.t, G.DAY.t + 1.5) % 24; }
function run3() { const P0 = YKM() && YKM().YK.P.track; if (!P0 || !P0.loop) return; Y.runCP = P0.loop.map(q => ({ x: q.x, z: q.z })); Y.runI = 0; Y.runLap = 0; Y.runLaps = 3; Y.runDone = null; Y.runId = L.kind === 'tatil' || L.kind === 'izin' ? 'kamp' : L.kind === 'kampus' ? 'kos' : 'park'; try { ykMark(Y.runCP[0], adT('🏃 Pist işareti')); } catch (e) {} msg(adT('🏃 Pistteki işaretlerden geçerek 3 tur koş!'), 2.4); }
function runTick() { if (!Y.runCP) return; const p = Y.runCP[Y.runI]; if (dist(p) < 9 * Math.max(1, G.giantS || 1)) { Y.runI++; snd('coin', { gain: .2 }); if (Y.runI >= Y.runCP.length) { Y.runI = 0; Y.runLap++; msg(`🏃 ${Y.runLap}/${Y.runLaps} ${adT('tur')}`, 1.2); } if (Y.runLap >= Y.runLaps && Y.runDone) { Y.runCP = null; Y.runDone(); return; } if (Y.runLap >= Y.runLaps) { Y.runCP = null; L.st.kond = clamp(L.st.kond + 6, 0, 100); L.st.saglik = clamp(L.st.saglik + 3, 0, 100); done(Y.runId, '🏃 3 ' + adT('tur')); msg(adT('🏃 3 tur tamam! 💪 +6 ❤️ +3'), 2.4); return; } try { ykMark(Y.runCP[Y.runI], `🏃 ${Y.runLap + 1}/${Y.runLaps}`); } catch (e) {} } }
function ceremony() { L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); L.st.sosyal = clamp(L.st.sosyal + 3, 0, 100); done('toren', '🇹🇷 ' + adT('Bayram')); msg(slotOf()[1] === 'b29' ? adT('🇹🇷 İstiklal Marşı okundu, havai fişekler patladı! Cumhuriyet Bayramın kutlu olsun!') : adT('🎈 23 Nisan: şiirler okundu, halk oyunları oynandı! Bayramın kutlu olsun!'), 3.2); snd('clap', { gain: .7 });
  try { const P = G.player.position; for (let k = 0; k < 5; k++) setTimeout(() => { for (let i = 0; i < 30; i++) G.spawnDust(P.x + R(-25, 25), 30 + R(0, 15), P.z + R(-25, 25), .6, 1.8, R(-4, 4), R(-4, 4), pick([0xef5350, 0xffffff, 0xffd54f, 0x42a5f5])); snd('boom', { gain: .25 }); }, k * 600); } catch (e) {} }
function swim() { Y.swimT = 0; msg(adT('🏊 Plajdan denize gir ve biraz yüz!'), 2.4); Y.swimWait = true; }
function swimTick(dt) { if (!Y.swimWait) return; const A = AC(), P = G.player.position, d = YKM() ? -YKM().seaY(P.x - A.cx, P.z - A.cz) : 0; if (d > .35 || P.y < -.35) { Y.swimT += dt; if (Y.swimT > 6) { Y.swimWait = false; L.st.mutlu = clamp(L.st.mutlu + 6, 0, 100); L.st.kond = clamp(L.st.kond + 2, 0, 100); done('deniz', '🏊 ' + adT('Deniz')); msg(adT('🏊 Deniz buz gibi, tam tatil! 😊 +6'), 2.4); } } }
function boatTour() {
  if (G.giant) return msg(adT('🛥️ Kaptan: “Tekneye sığmazsınız, batarız!” 😂 Önce küçül.'), 2.6); const B = KN() && KN().YK.boat; if (!B) return;
  if (B.state !== 'dock') return msg(adT('🛥️ Tekne turda, iskelede bekle (birazdan döner)'), 2.2); if (L.para < 300 && L.age >= 18) return msg(adT('💸 Bilet 300 ₺'), 1.6);
  if (L.age >= 18) L.para -= 300; give('tekne'); Y.boat = true; B.wait = Math.min(B.wait, 2); msg(adT('🛥️ Tekneye bindin! Koyda tur başlıyor · iskeleye dönünce inersin'), 2.6); snd('pop');
}
function boatTick() { if (!Y.boat) return; const B = KN() && KN().YK.boat, A = AC(); if (!B) { Y.boat = false; return; } const g = B.g, q = new T.Vector3(0, 1.7, 3.6).applyQuaternion(g.quaternion).add(g.position); G.player.position.set(A.cx + q.x, q.y, A.cz + q.z); try { G.vy = 0; } catch (e) {}
  if (B.state === 'tour') Y.boatTour = true; if (B.state === 'dock' && Y.boatTour) { Y.boat = false; Y.boatTour = false; take('tekne'); L.st.mutlu = clamp(L.st.mutlu + 8, 0, 100); done('tekne', '🛥️ ' + adT('Tekne turu')); { const pq = place('pier'); G.player.position.set(A.cx + pq.x, .5, A.cz + pq.z + 92); } msg(adT('🛥️ Harika bir turdu! Martılar, deniz, güneş 😊 +8'), 2.6); } }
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
  if (L.age >= 14 && L.st.saglik < 60 && SEAS[slotOf()[0]] === 'kış' && Math.random() < .3) ev.push(['🤧', 'Grip olmuşsun gibi hissediyorsun...', [['🏥 Hastaneye gideyim', () => { L.flags.hasta = 1; Y.tasks.splice(Math.max(0, Y.tasks.length - 1), 0, { id: 'doktor', ic: '🏥', t: 'Hastaneye git, muayene ol', at: 'hospital', opt: false, fn: doctor, done: false }); markNext(); }], ['🍵 Evde ıhlamur içip dinlenirim', () => { L.st.saglik += 4; L.st.enerji += 6; }]]]);
  if (L.age < 14 && L.kind === 'okul' && (Y.fam.mom || Y.fam.dad)) ev.push(['🤒', 'Sabah ateşin çıktı!', [['🛌 Evde dinlenirim, annem çorba yapsın', () => { L.st.saglik += 8; L.st.mutlu += 2; const t = Y.tasks.find(t => t.id === 'okul'); if (t) { t.done = true; L.dayDone.okul = 1; } Y.escort = null; if (Y.fam.mom) say(Y.fam.mom, 'Geçmiş olsun yavrum, çorban hazır 🍲 Öğretmenine haber verdim.'); markNext(); }], ['💪 Yine de okula giderim', () => { L.st.saglik -= 3; }]]]);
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
  if (!L || !L.on || !inCity()) return; const F = Y.fam, A = AC(), hp = YKM() && YKM().YK.P.home, hm = hp && hp.inside ? { x: hp.inside.x, z: hp.inside.z - 9 } : (place('home') || { x: 0, z: 0 });
  const put = (f, dx) => { f.h.position.set(A.cx + hm.x + dx, 0, A.cz + hm.z); f.home = { x: A.cx + hm.x + dx, z: A.cz + hm.z }; };
  if (L.age < 18) { if (!F.mom) { F.mom = mkFam(0xe91e63, true); put(F.mom, -1.4); } if (!F.dad) { F.dad = mkFam(0x1e88e5, false); put(F.dad, 1.4); } }
  else { for (const k of ['mom', 'dad']) if (F[k]) { G.scene.remove(F[k].h); F[k] = null; } }
  const lv = L.love; if (lv && lv.name && lv.married && !F.sp) { F.sp = mkFam(lv.g === 'k' ? 0xab47bc : 0x00897b, lv.g === 'k'); put(F.sp, 0); }
  if (lv && lv.kids) { while (F.kids.length < lv.kids.length) { const c = lv.kids[F.kids.length], k = mkFam(pick([0xffca28, 0x66bb6a, 0x29b6f6]), Math.random() < .5, .55); put(k, 2 + F.kids.length); F.kids.push(k); } F.kids.forEach((k, i) => k.h.scale.setScalar(clamp(.45 + (lv.kids[i] ? lv.kids[i].age : 0) * .03, .45, 1))); }
}
/* ---------- 🍽️ gerçekçi ihtiyaçlar: tokluk ve enerji saatle azalır; öğünler, atıştırmalık, kafe; acıkınca ve yorulunca etkisi olur ---------- */
function eat(v, label) { L.st.tok = clamp((L.st.tok || 0) + v, 0, 100); if (label) msg(`${adT(label)} · 🍽️ +${v}`, 2.2); save(); refresh(); }
function needsTick() {
  if (!L || !L.on) return; const h = G.DAY.t; if (Y.needT == null) Y.needT = h; let dh = h - Y.needT; if (dh < 0) dh += 24; if (dh > 3 || dh < .02) { if (dh > 3) Y.needT = h; return; } Y.needT = h;
  L.st.tok = clamp(L.st.tok - 4.2 * dh, 0, 100); L.st.enerji = clamp(L.st.enerji - (G.giant ? 6 : 3.4) * dh, 0, 100);
  if (L.st.tok < 20) { L.st.mutlu = clamp(L.st.mutlu - 1.2 * dh, 0, 100); L.st.saglik = clamp(L.st.saglik - .7 * dh, 0, 100); }
  if (L.st.enerji < 15) { L.st.mutlu = clamp(L.st.mutlu - .8 * dh, 0, 100); }
  const w = L.st.tok < 15 ? 'tok15' : L.st.tok < 30 ? 'tok30' : null; if (w && Y.warnTok !== w) { Y.warnTok = w; msg(w === 'tok15' ? adT('😣 Çok acıktın! Hemen bir şeyler ye (market, kafe, pizzacı ya da evde)') : adT('🍽️ Karnın acıktı'), 2.8); } if (L.st.tok > 40) Y.warnTok = null;
  if (L.st.enerji < 18 && !Y.warnEn) { Y.warnEn = 1; msg(adT('🥱 Çok yorgunsun, eve gidip uyu'), 2.6); } if (L.st.enerji > 30) Y.warnEn = 0;
}
const tired = () => L && L.st.enerji < 18 ? .5 : 1;
const HOURS = { market: [8, 22], avm: [10, 22], bank: [9, 17], rest1: [8, 24], rest2: [11, 24], gym: [7, 23], school: [7.5, 17], uni: [8, 20] };
function closedNow(at) { const H = HOURS[at]; if (!H) return null; const t = G.DAY.t; return t >= H[0] && t < H[1] ? null : H; }
function doctor() {
  const kid = L.age < 18, fee = kid ? 0 : 200; if (!kid && L.para < fee) return msg(adT('💸 Muayene katkı payı 200 ₺'), 1.8);
  modal({ title: '🏥 ' + adT('Muayene'), text: (G.giant ? adT('Doktor bahçeye çıktı, merdivenle sana uzanıp dinledi 😅') + '<br>' : '') + adT('Doktor ateşine baktı, dinledi: “Mevsimsel bir soğuk algınlığı. Bol su, dinlenme ve verdiğim ilacı kutudaki gibi kullan; birkaç günde geçer.”') + (kid ? '<br>' + adT('Annen yanındaydı, eczaneden ilacını aldı.') : `<br>${adT('Katkı payı')}: ${fee} ₺`),
    opts: [['🙏 ' + adT('Teşekkürler doktor bey/hanım'), '', () => { L.para -= fee; L.st.saglik = clamp(L.st.saglik + 25, 0, 100); L.flags.hasta = 0; done('doktor', '🏥 ' + adT('Muayene')); }, 'go']] });
}
/* ---------- 👨‍👩‍👧 küçükken anne-baba yardım eder: okula götürür, okuldan alır, harçlık verir, ödevde ipucu verir, telefonla yol gösterir ---------- */
function escortStart(key, hello, bye, near, who) {
  const F = Y.fam, f = who || (F.mom && Math.random() < .55 ? F.mom : F.dad || F.mom); if (!f || !place(key) || !YKM() || !inCity()) return; const A = AC(), P = G.player.position;
  if (near || Math.hypot(f.h.position.x - P.x, f.h.position.z - P.z) > 45) { f.h.position.set(P.x - Math.sin(G.facing) * 3 + 1.5, 0, P.z - Math.cos(G.facing) * 3); }
  const b = place(key), R0 = YKM().route(f.h.position.x - A.cx, f.h.position.z - A.cz, b.x, b.z).map(q => ({ x: A.cx + q.x, z: A.cz + q.z })); Y.escort = { f, path: R0.slice(1), i: 0, bye, waitT: 3, key }; say(f, hello, 3);
}
function escortStep(f, dt, d0) {
  const E = Y.escort, p = E.path[E.i], P = G.player.position; if (!p || G.giant) { Y.escort = null; return; } const fin = E.path[E.path.length - 1], dP = Math.hypot(P.x - fin.x, P.z - fin.z), dF = Math.hypot(f.h.position.x - fin.x, f.h.position.z - fin.z);
  if (Math.hypot(f.h.position.x - p.x, f.h.position.z - p.z) < 1.3) { E.i++; if (E.i >= E.path.length) { say(f, E.bye, 3); Y.escort = null; } return; }
  if (d0 > 11 && dP > dF) { walkTo(f, f.h.position.x, f.h.position.z, 0, dt); f.h.rotation.y = Math.atan2(P.x - f.h.position.x, P.z - f.h.position.z); if ((E.waitT -= dt) <= 0) { E.waitT = 7; say(f, pick(['Gel canım, bu taraftan! 👋', 'Bekliyorum, hadi gel!', 'Beni takip et, yolu ben biliyorum 😊', 'Elimi tut, karşıdan karşıya birlikte geçelim 🚸'])); } return; }
  if (d0 > 45) f.h.position.set(P.x + 2, 0, P.z + 2); walkTo(f, p.x, p.z, dP < dF ? 5.2 : 2.7, dt);
}
function callParent() {
  const F = Y.fam, f = F.mom || F.dad; if (!f) return; const t = Y.tasks.find(t => !t.done && !t.opt && t.at) || Y.tasks.find(t => !t.done && t.at), who = f === F.mom ? adT('Annem') : adT('Babam');
  modal({ title: `📞 ${who}`, text: adT('“Alo canım? Bir şey mi oldu? 😊”'), opts: [
    ['🗺️ ' + adT('Nereye gitmem gerek?'), adT('yolu gösterir, küçüksen gelip götürür'), () => { if (!t) { ykMark(place('home'), '🏠 ' + adT('Ev')); msg(adT('📞 “Bugünkü işlerin bitti, hadi eve gel! Haritada yolu gösterdim 🏠”'), 3); return; } markNext(); msg(`📞 “${adT('Şimdi sırada')}: ${adT(t.t)}. ${adT('Haritada yolu gösterdim!')}”`, 3.2); if (L.age <= 12) escortStart(t.at, 'Geldim! Hadi beraber gidelim 🤗', 'İşte geldik! Kolay gelsin 👋', true, f); }],
    ['🚗 ' + adT('Gelip beni alır mısın?'), adT('eve dönersin'), () => { msg(adT('🚗 Baban arabayla geldi, eve döndünüz! “Emniyet kemerini tak bakalım” 😄'), 3); bump('mutlu', 2); tp('home'); }],
    ['❤️ ' + adT('Seni seviyorum!'), '', () => { bump('mutlu', 3); msg(`📞 ${who}: “${adT('Ben de seni çok seviyorum canım! ❤️')}”`, 2.6); }], [adT('Kapat'), '', null]] });
}
function parentMorning() {
  if (!L || L.age >= 18 || !inCity()) return; const F = Y.fam, k = L.kind, pocket = 40 + L.age * 6; L.para += pocket; eat(35, '🍳 Annenin hazırladığı kahvaltı'); if (F.mom) setTimeout(() => say(F.mom, pick(['Kahvaltı hazır! Peynir, zeytin, domates 🍳', 'Sütünü iç, büyüyeceksin 🥛', 'Haşlanmış yumurtan masada 🥚'])), 2600); const g = F.dad || F.mom; if (g) say(g, `Al bakalım harçlığın: ${pocket} ₺ 👛`); msg(`👛 ${adT('Harçlık')}: +${pocket} ₺`, 2);
  if (L.age <= 12 && ['okul', 'sinav', 'lgs', 'karne', 'karne1'].includes(k)) setTimeout(() => escortStart('school', 'Hadi canım, okula birlikte gidelim! 🎒', 'İyi dersler! Okul çıkışı görüşürüz 👋', false, F.mom || F.dad), 1600);
  else if (L.age <= 12 && k === 'haftasonu') setTimeout(() => escortStart('market', 'Hadi markete gidelim, poşetleri birlikte taşırız 🛒', 'Geldik! Ne almak istersin? 😊', false, F.mom || F.dad), 1600);
  else if (L.age <= 12 && k === 'bayram') setTimeout(() => escortStart('plaza', 'Bayram törenine gidiyoruz, bayrağını aldın mı? 🇹🇷', 'Tören başlıyor! 🎉', false, F.dad || F.mom), 1600);
}
function famClear() { Y.escort = null; const F = Y.fam; for (const k of ['mom', 'dad', 'sp']) if (F[k]) { G.scene.remove(F[k].h); F[k] = null; } for (const k of F.kids) G.scene.remove(k.h); F.kids = []; Y.shoulder = false; }
function say(f, t, d = 2.6) { if (!f) return; try { G.cySay(f.spk, adT(t), d); } catch (e) {} }
function walkTo(f, x, z, sp, dt) { const p = f.h.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > .3) { const m = Math.min(d, sp * dt); p.x += dx / d * m; p.z += dz / d * m; f.h.rotation.y = Math.atan2(dx, dz); } try { G.animateStick(f.r, dt, { speed: d > .3 ? sp : 0, running: sp > 4 }); } catch (e) {} p.y = (() => { try { return G.groundAt(p.x, p.z, p.y + 1.5); } catch (e) { return 0; } })(); return d; }
function famTick(dt) {
  const F = Y.fam, P = G.player.position, S = G.giantS || 1, gi = G.giant;
  if (!L || !L.on || !inCity()) { for (const k of ['mom', 'dad', 'sp']) if (F[k]) F[k].h.visible = false; for (const k of F.kids) k.h.visible = false; return; }
  if ((Y.famT -= dt) <= 0) { Y.famT = 3; famEnsure(); }
  const all = [F.mom, F.dad, F.sp, ...F.kids].filter(Boolean); for (const f of all) f.h.visible = true;
  // 🦖 dev olunca: eş ve çocuklar şaşırır, güvenli mesafeye kaçar; omzuna aldıysan omzunda oturur
  if (gi && !Y.giantWas) { if (F.sp) say(F.sp, Y.follow && Y.spGrow ? pick(['Bekle beni, ben de büyüyorum! 😄', 'Birlikte devleşelim! 💕', 'Boyuna yetişiyorum, geliyorum!']) : pick(['Aşkım?! Ne oluyor, çok büyüdün! 😱', 'Dikkat et, bizi ezme! 😨', 'Vay canına... yine mi dev oldun?'])); if (F.mom) say(F.mom, 'Yavrum?! Ne oldu sana?! 😱'); for (const k of F.kids) say(k, 'Babaa/annee, dev oldun! 😮'); }
  if (!gi && Y.giantWas) { Y.shoulder = false; if (F.sp) say(F.sp, Y.follow && Y.spGrow ? 'Normal boyumuza döndük, çok eğlenceliydi! 😄' : 'Oh, neyse ki normale döndün 😅'); }
  Y.giantWas = gi;
  for (const f of all) {
    if (f === F.sp && Y.shoulder && gi) { if (f.sc !== 1) { f.sc = 1; f.h.scale.setScalar(1); } const W = new T.Vector3(); try { G.playerRig.armR.sh.getWorldPosition(W); } catch (e) { W.copy(P).setY(P.y + 1.5 * S); } f.h.position.set(W.x, W.y + .05 * S - .62, W.z); f.h.rotation.y = G.facing; try { G.animateStick(f.r, dt, { speed: 0, sit: true }); } catch (e) {} continue; }
    const d0 = Math.hypot(f.h.position.x - P.x, f.h.position.z - P.z), grow = f === F.sp && gi && Y.follow && Y.spGrow; f.sc = f.sc || 1; const tS = grow ? S : 1; if (Math.abs(f.sc - tS) > .002) { f.sc += (tS - f.sc) * (1 - Math.exp(-2.6 * dt)); f.h.scale.setScalar(f.sc); }
    if (gi && !grow) { const safe = 5 + 4 * S; if (d0 < safe) { const ax = f.h.position.x - P.x, az = f.h.position.z - P.z, n = Math.hypot(ax, az) || 1; walkTo(f, f.h.position.x + ax / n * 6, f.h.position.z + az / n * 6, 6.5, dt); } else walkTo(f, f.h.position.x, f.h.position.z, 0, dt); continue; }
    if (Y.escort && Y.escort.f === f) { escortStep(f, dt, d0); continue; }
    const followMe = (f === F.sp && Y.follow) || (F.kids.includes(f) && Y.follow);
    if (followMe) { const k = all.indexOf(f), q = f.sc, bx = P.x - Math.sin(G.facing) * (2.2 + k * .9) * q + Math.cos(G.facing) * (k % 2 ? 1 : -1) * q, bz = P.z - Math.cos(G.facing) * (2.2 + k * .9) * q - Math.sin(G.facing) * (k % 2 ? 1 : -1) * q; if (d0 > 60 * q) { f.h.position.set(bx, 0, bz); } else walkTo(f, bx, bz, (d0 > 6 * q ? 5.5 : 1.8) * q, dt); }
    else if (f.home) { const dh = Math.hypot(f.h.position.x - f.home.x, f.h.position.z - f.home.z); if (dh > 80) f.h.position.set(f.home.x, 0, f.home.z); else walkTo(f, f.home.x, f.home.z, 2.2, dt); if (dh < 1 && d0 < 8) f.h.rotation.y = Math.atan2(P.x - f.h.position.x, P.z - f.h.position.z); }
  }
  // 💬 ara sıra konuşurlar
  if ((Y.sayT -= dt) <= 0) { Y.sayT = R(14, 26); const near = all.filter(f => Math.hypot(f.h.position.x - P.x, f.h.position.z - P.z) < 10 * S);
    if (near.length && !gi) { const f = pick(near), h = G.DAY.t; say(f, f === F.mom || f === F.dad ? (L.age >= 13 ? pick(grade() === 8 ? ['LGS\'ye hazırlık nasıl gidiyor? Sana güveniyoruz 💪', 'Deneme sınavın nasıl geçti?', 'Telefonu biraz bırak da ders çalış 😅'] : grade() === 12 ? ['YKS yaklaşıyor, dershaneni ayarladım 📚', 'Hangi bölümü istiyorsun? Biz hep arkandayız ❤️', 'Uykuna dikkat et, sınav maratonu bu!'] : ['Arkadaşların nasıl, iyi misin? 🙂', 'Akşam yemeğe yetiş, mantı var 🥟', 'Bir derdin olursa hep buradayız.']) : h < 9 ? pick(['İyi dersler canım! 🎒', 'Kahvaltını yaptın mı?', 'Beslenmeni çantana koydum 🥪', 'Dişlerini fırçaladın mı? 🪥']) : pick(['Ödevine yardım edeyim mi? ✏️', 'Yemek hazır, gel bakalım 🍲', 'Erken yat, yarın okul var!', 'Bugün okulda ne öğrendin? 🤗'])) : f === F.sp ? pick(['Seni seviyorum 💕', 'Akşam ne yesek?', 'Hafta sonu tatile mi gitsek? 🏖️', 'Bugün çok yakışıklı/güzel olmuşsun 😊']) : pick(['Bana dondurma alır mısın? 🍦', 'Parka gidelim mi?', 'Oyun oynayalım!'])); } }
}

/* ---------- 🏫 okul günleri: her gün farklı — ders, beden (boy sırası), resim, müzik, tatbikat, kantin, seçim, bilim fuarı, gezi, nöbet ---------- */
function addTask(id, ic, t, at, opt, fn) { if (Y.tasks.find(x => x.id === id && !x.done)) return; Y.tasks.splice(Math.max(0, Y.tasks.length - 1), 0, { id, ic, t, at, opt: !!opt, fn, done: false }); markNext(); refresh(); }
const bump = (k, v) => { L.st[k] = clamp(L.st[k] + v, 0, 100); };
function schoolEnd(log, m, d = 3) { if (G.DAY.t < 15) { G.DAY.t = 15; Y.lastT = 15; } done('okul', log); if (m) msg(m, d); }
function schoolDay() {
  if (G.DAY.t > 9.2) { L.flags.late = (L.flags.late || 0) + 1; if (L.flags.late >= 2) { L.flags.late = 0; addTask('mudur', '🏢', 'Müdür odasına çağrıldın (geç kalma)', 'school', 0, () => principal('late')); } }
  L.flags.schN = (L.flags.schN || 0) + 1; const pool = ['ders', 'ders', 'beden', 'resim', 'muzik', 'tatbikat', 'kantin', 'beden', 'fuar', 'secim', 'gezi', 'nobet', 'ders'];
  let k = 'ders'; if (L.flags.schN > 1) { do { k = pick(pool); } while (k === L.flags.lastSch); } L.flags.lastSch = k;
  ({ ders: () => lesson('ilk'), beden: pe, resim: art, muzik: music, tatbikat: drill, kantin: canteen, secim: election, fuar: fair, gezi: trip, nobet: duty })[k]();
}
function pe() {
  const S = G.giantS || 1, bs = G.BODYSZ ? G.BODYSZ.v : 1;
  const line = G.giant ? `${adT('Sıra senin ayak bileğinde bitiyor')} — ${adT('sınıftan')} ${Math.round(S)} ${adT('kat uzunsun!')} 😄` : bs >= 1.25 ? adT('Boy sırasında en arkadasın: sınıfın en uzunu sensin! 📏') : bs < .95 ? adT('Boy sırasında en öndesin.') : adT('Boy sırasında ortalardasın.');
  modal({ title: '🏃 ' + adT('Beden eğitimi'), text: `${adT('Öğretmen düdüğü çaldı: “Boy sırasına girin!”')}<br>${line}<br><br>${adT('Bugün ne oynayalım?')}`,
    opts: [['🏀 ' + adT('Basketbol'), adT('uzunlar avantajlı'), () => peDo('basket')], ['🏐 ' + adT('Voleybol'), adT('smaç ve blok'), () => peDo('voley')], ['🏃 ' + adT('Koşu yarışı'), adT('okul bahçesinde 2 tur'), () => peDo('kos')], ['🪢 ' + adT('Halat çekme'), adT('takım işi'), () => peDo('halat')]] });
}
function peDo(k) {
  const gi = G.giant, bs = G.BODYSZ ? G.BODYSZ.v : 1, tall = gi ? 3 : bs;
  if (k === 'kos') { const s0 = YKM() && YKM().YK.P.school; if (!s0) return schoolEnd('🏃'); Y.runCP = s0.yard.map(q => ({ x: q.x, z: q.z })); Y.runI = 0; Y.runLap = 0; Y.runLaps = 2; Y.runId = 'okul';
    Y.runDone = () => { bump('kond', 5); bump('mutlu', 3); const place1 = gi || L.st.kond > 60 || Math.random() < .3; schoolEnd('🏃 ' + adT('Koşu yarışı'), place1 ? adT('🥇 Yarışı birinci bitirdin! Beden öğretmeni alkışladı 👏 💪 +5') : adT('🏃 Yarışı bitirdin, nefes nefese ama mutlusun! 💪 +5'), 3); snd('clap', { gain: .5 }); };
    try { ykMark(Y.runCP[0], '🏃 1/2'); } catch (e) {} msg(adT('🏃 Okul bahçesindeki işaretlerden geçerek 2 tur koş!'), 2.4); return; }
  const p = clamp(.35 + (tall - 1) * .45 + L.st.kond / 250 + (k === 'halat' ? L.st.sosyal / 300 : 0), .1, .97), win = gi || Math.random() < p;
  const T0 = { basket: gi ? '🏀 Topu potaya elinle bıraktın, smaç! Pota parmağın kadar kalıyor 😄' : win ? (bs > 1.2 ? '🏀 Boyun sayesinde bütün ribaundları sen aldın, bir de üçlük attın!' : '🏀 Son saniye basketi senden, takımın kazandı!') : '🏀 Top çembere çarpıp döndü... Bir dahakine!',
    voley: gi ? '🏐 Fileyi adım atar gibi geçtin, smacın topu bulutlara gönderdi 😂' : win ? (bs > 1.2 ? '🏐 Uzun boyunla filede duvar ördün, blok üstüne blok!' : '🏐 Servislerin karşıya düştü, maç senin!') : '🏐 Top fileye takıldı ama eğlenceliydi.',
    halat: gi ? '🪢 Tek parmağınla çektin, bütün sınıf bir tarafta sen bir tarafta... yine de kazandın 😄' : win ? '🪢 Takımınla birlikte asıldınız ve kazandınız!' : '🪢 Diğer takım biraz daha güçlüydü, rövanş haftaya!' }[k];
  bump('kond', 4); bump('mutlu', win ? 4 : 1); bump('sosyal', 2); schoolEnd('🏃 ' + adT('Beden dersi'), adT(T0) + ' 💪 +4', 3.4); snd(win ? 'clap' : 'pop', { gain: .5 });
}
function art() { modal({ title: '🎨 ' + adT('Resim dersi'), text: adT('Bugünün konusu serbest. Ne çizeceksin?'), opts: [['🌄 ' + adT('Deniz kenarında gün batımı'), '', null], ['🐱 ' + adT('Sokaktaki kedi'), '', null], ['🚀 ' + adT('Uzay gemisi'), '', null], ['🦖 ' + adT('Dev olmuş kendimi'), '', null]].map(o => [o[0], o[1], () => { bump('mutlu', 3); const pano = Math.random() < .35; if (pano) give('resim', adT('okul panosunda')); schoolEnd('🎨 ' + adT('Resim'), pano ? adT('🖼️ Öğretmen resmini çok beğendi, okul panosuna astı!') : adT('🎨 Rengârenk bir resim yaptın! 😊 +3'), 3); }]) }); }
function music() {
  const tune = { flut: [523, 587, 659, 698, 784, 698, 659, 587], baglama: [440, 494, 523, 494, 440, 392, 440, 523], davul: [130, 130, 196, 130, 130, 196, 165, 196], koro: [392, 440, 494, 523, 494, 440, 392, 523] };
  modal({ title: '🎵 ' + adT('Müzik dersi'), text: adT('Bugün hangi enstrümanı çalacaksın?'), opts: [['🎶 ' + adT('Blok flüt'), 'flut'], ['🪕 ' + adT('Bağlama'), 'baglama'], ['🥁 ' + adT('Davul'), 'davul'], ['🎤 ' + adT('Okul korosu'), 'koro']].map(([t, k]) => [t, '', () => { tune[k].forEach((f, i) => setTimeout(() => snd('note', { f, gain: .45 }), i * 260)); bump('mutlu', 4); bump('sosyal', 1); setTimeout(() => schoolEnd('🎵 ' + adT('Müzik'), G.giant ? adT('🎵 Sesin bütün mahalleden duyuldu, komşular alkışladı 😄') : adT('🎵 Sınıf seni alkışladı! 😊 +4'), 3), 2300); }]) });
}
function drill() {
  const fire = Math.random() < .4, gi = G.giant; snd('whistle', { gain: .7 }); if (!fire) try { G.shake = Math.max(G.shake || 0, .3); } catch (e) {}
  if (gi) { bump('sosyal', 2); return schoolEnd(fire ? '🔥 ' + adT('Yangın tatbikatı') : '🚨 ' + adT('Deprem tatbikatı'), adT('🚨 Tatbikat zili çaldı! Sen zaten bahçede ayaktasın, toplanma alanı ayağının dibinde. Öğretmen: “Herkes devin yanında toplansın!” 😄'), 3.6); }
  const ok = fire ? 'Islak bezle ağzımı kapatıp eğilerek, sırayla çıkarım' : 'Çök - kapan - tutun!', bad = fire ? ['Sırama saklanırım', 'Asansöre binerim', 'Önce eşyalarımı toplarım'] : ['Pencereden atlarım', 'Asansöre koşarım', 'Merdivenlere koşarım'], all = [ok, ...bad].sort(() => Math.random() - .5);
  modal({ title: fire ? '🔥 ' + adT('Yangın tatbikatı!') : '🚨 ' + adT('Deprem tatbikatı!'), text: adT('Alarm çalıyor! İlk ne yapmalısın?'), opts: all.map(t => [adT(t), '', () => {
    const right = t === ok; if (right) { bump('ders', 1); msg(adT('✅ Doğru! Şimdi sakince sınıfınla toplanma alanına git!'), 2.6); } else msg(`❌ ${adT('Yanlış! Doğrusu')}: ${adT(ok)}. ${adT('Şimdi toplanma alanına git!')}`, 3.4);
    const s0 = YKM() && YKM().YK.P.school; if (!s0) return schoolEnd('🚨'); Y.drill = { p: { x: s0.toplanma.x, z: s0.toplanma.z }, t: 50, right }; try { ykMark(Y.drill.p, '🚨 ' + adT('Toplanma alanı')); } catch (e) {} }]) });
}
function drillTick(dt) { const D = Y.drill; if (!D) return; D.t -= dt; if (dist(D.p) < 7 * Math.max(1, G.giantS || 1)) { Y.drill = null; bump('sosyal', 2); schoolEnd('🚨 ' + adT('Tatbikat'), adT('👏 Herkes toplanma alanında! Tatbikat başarıyla bitti, müdür teşekkür etti.'), 3); snd('clap', { gain: .5 }); } else if (D.t <= 0) { Y.drill = null; schoolEnd('🚨 ' + adT('Tatbikat'), adT('⏱️ Toplanma alanına biraz geç kaldın ama olsun, bir dahakine daha hızlı!'), 3); } }
function canteen() {
  modal({ title: '🥪 ' + adT('Teneffüs: kantin'), text: (G.giant ? adT('Kantinci: “Senin için 40 tost yapsam doyar mısın?” 😄') + '<br>' : '') + adT('Zil çaldı, kantine koştun! Ne alırsın?') + ` · 💰 ${fmt(L.para)} ₺`,
    opts: [['🥯 ' + adT('Simit + ayran'), '25 ₺', 25], ['🥪 ' + adT('Kaşarlı tost'), '40 ₺', 40], ['🍎 ' + adT('Meyve'), '15 ₺', 15], ['🤝 ' + adT('Arkadaşımla paylaşırım'), adT('ücretsiz'), 0]].map(([t, sub, c]) => [t, sub, () => { L.para -= Math.min(c, Math.max(0, L.para)); if (!c) bump('sosyal', 4); bump('mutlu', 3); lesson('ilk'); }]) });
}
function election() {
  modal({ title: '🗳️ ' + adT('Sınıf başkanlığı seçimi'), text: adT('Bugün sınıf başkanı seçiliyor. Ne yaparsın?'), opts: [['🎤 ' + adT('Aday olurum, konuşma yaparım'), '', () => {
    modal({ title: '🎤 ' + adT('Seçim konuşman'), text: adT('Sınıfa ne söz vereceksin?'), opts: [['🌳 ' + adT('Sınıfa çiçek ve kitaplık getireceğim'), '', 9], ['🤝 ' + adT('Herkesin sesini dinleyeceğim'), '', 12], ['🍫 ' + adT('Herkese çikolata!'), '', 4]].map(([t, sub, v]) => [t, sub, () => { const win = L.st.sosyal + v + R(0, 40) > 72; if (win) { give('baskan'); L.flags.baskan = 1; bump('mutlu', 8); } else bump('mutlu', -1); bump('sosyal', 3); schoolEnd('🗳️ ' + adT('Seçim'), win ? adT('🎉 Sınıf başkanı seçildin! Arkadaşların seni alkışladı.') : adT('🗳️ Az farkla kaybettin, ama yeni başkana yardım edeceksin. 🤝 +3'), 3); snd(win ? 'clap' : 'pop'); }]) }); }, null, true],
    ['🙋 ' + adT('Arkadaşımı desteklerim'), '', () => { bump('sosyal', 3); schoolEnd('🗳️ ' + adT('Seçim'), adT('🙋 Arkadaşın başkan seçildi, sen de yardımcısı oldun! 🤝 +3'), 3); }]] });
}
function fair() {
  modal({ title: '🔬 ' + adT('Bilim fuarı'), text: adT('Okulda bilim fuarı var! Hangi projeyi sergileyeceksin?'), opts: [['🌋 ' + adT('Karbonatlı yanardağ'), ''], ['☀️ ' + adT('Güneş enerjili araba'), ''], ['🤖 ' + adT('Çizgi izleyen robot'), ''], ['🌱 ' + adT('Işıkta ve karanlıkta bitki'), '']].map(([t]) => [t, '', () => { const sc = L.st.ders + R(-15, 20); if (sc >= 80) give('kurdele'); bump('ders', 2); bump('mutlu', sc >= 80 ? 7 : 2); schoolEnd('🔬 ' + adT('Bilim fuarı'), sc >= 80 ? adT('🥇 Projen birinci oldu! Kurdeleni müdür taktı.') : sc >= 60 ? adT('🥈 Jüri projeni çok beğendi! 📚 +2') : adT('🔬 Projen biraz köpürdü ama herkes güldü 😄 📚 +2'), 3); snd('clap', { gain: .4 }); }]) });
}
function trip() { msg(adT('🚌 Okul gezisi! Okul servisiyle üniversite kampüsüne gidiyorsunuz...'), 2.6); setTimeout(() => { tp('uni'); setTimeout(() => { bump('ders', 2); bump('sosyal', 3); bump('mutlu', 4); schoolEnd('🚌 ' + adT('Okul gezisi'), adT('🎓 Kampüsü gezdiniz: laboratuvarlar, kütüphane, koşu pisti... “Ben de burada okuyacağım!” 📚 +2'), 3.4); }, 2600); }, 1500); }
function duty() { modal({ title: '🛎️ ' + adT('Nöbetçi öğrenci'), text: adT('Bugün nöbetçi öğrencisin: kapıda misafirleri karşılayıp sınıfları dolaşacaksın.'), opts: [['😊 ' + adT('Misafirleri güler yüzle karşılarım'), '', () => { bump('sosyal', 4); schoolEnd('🛎️ ' + adT('Nöbet'), adT('🛎️ Müdür yardımcısı: “Çok kibar bir nöbetçisin!” 🤝 +4'), 3); }], ['📋 ' + adT('Devamsızlık listesini öğretmenlere dağıtırım'), '', () => { bump('ders', 1); bump('sosyal', 2); schoolEnd('🛎️ ' + adT('Nöbet'), adT('📋 Bütün sınıfları dolaştın, öğretmenler teşekkür etti.'), 3); }]] }); }
function principal(why) {
  const gi = G.giant, pre = gi ? adT('Müdür pencereden başını uzattı: ') : adT('Müdür odasındasın. ');
  if (why === 'zorba') return modal({ title: '🏢 ' + adT('Müdür odası'), text: pre + adT('“Bunu bize anlattığın için teşekkürler. Cesur davrandın! O öğrenciyle ve ailesiyle konuşacağız, bir daha olursa hemen gel.”'), opts: [['🙏 ' + adT('Teşekkür ederim'), '', () => { bump('sosyal', 4); bump('mutlu', 4); done('mudur', '🏢 ' + adT('Müdüre anlattın')); }, 'go']] });
  modal({ title: '🏢 ' + adT('Müdür odası'), text: pre + adT('“Son günlerde okula geç kalıyorsun. Ne oluyor?”'), opts: [['🙇 ' + adT('Özür dilerim, artık erken yatacağım'), '', () => { bump('ders', 1); done('mudur', '🏢 ' + adT('Müdür')); msg(adT('🏢 Müdür: “Tamam, sana güveniyorum.” 🙂'), 2.4); }], ['🚌 ' + adT('Servisi kaçırdım, bir daha olmayacak'), '', () => { done('mudur', '🏢 ' + adT('Müdür')); msg(adT('🏢 Müdür: “Ailenle konuşalım, erken çıkın.”'), 2.4); }], ['😴 ' + adT('Gece geç saate kadar oyun oynadım...'), '', () => { bump('saglik', 1); done('mudur', '🏢 ' + adT('Müdür')); msg(adT('🏢 Müdür güldü: “Dürüstlüğün için teşekkürler, ama uyku önemli!” 😄'), 2.6); }]] });
}

/* ---------- 😠 okul zorbası (nadiren): kapıda yolunu keser; doğrusu bir büyüğe anlatmak. Devsen çığlık atıp kaçar ---------- */
function bullyTick(dt) {
  const B = Y.bully; if (!B || !L || stage() === 'is') return; const s0 = YKM() && YKM().YK.P.school; if (!s0 || !inCity()) return; const A = AC(), dp = { x: s0.door.x - 4, z: s0.door.z + 1 };
  if (B.st === 0) { if (dist(dp) > 70) return; const f = mkFam(0xb71c1c, false, .82); try { const cap = new T.Mesh(new T.CylinderGeometry(.21, .21, .1, 12), new T.MeshStandardMaterial({ color: 0x212121 })); cap.position.y = .17; f.r.head.add(cap); const vz = new T.Mesh(new T.BoxGeometry(.24, .03, .16), cap.material); vz.position.set(0, .14, -.2); f.r.head.add(vz); } catch (e) {} f.h.position.set(A.cx + dp.x, 0, A.cz + dp.z); f.spk.kid = true; B.f = f; B.st = 1; return; }
  const f = B.f, P = G.player.position; if (!f) return;
  if (B.st === 1) { f.h.rotation.y = Math.atan2(P.x - f.h.position.x, P.z - f.h.position.z); try { G.animateStick(f.r, dt, { speed: 0 }); } catch (e) {} if (Math.hypot(P.x - f.h.position.x, P.z - f.h.position.z) < 6 * Math.max(1, G.giantS || 1) && !Y.modal) { B.st = 2; bullyTalk(); } return; }
  if (B.st === 3) { B.t = (B.t || 0) + dt; const ax = f.h.position.x - P.x, az = f.h.position.z - P.z, n = Math.hypot(ax, az) || 1; walkTo(f, f.h.position.x + ax / n * 5, f.h.position.z + az / n * 5, B.fast ? 6.5 : 3, dt); if (B.t > 9) { G.scene.remove(f.h); Y.bully = null; } }
}
function bullyTalk() {
  const B = Y.bully, f = B.f, go = fast => { B.st = 3; B.fast = !!fast; };
  if (G.giant) { say(f, 'AAAA! Dev! Özür dilerim, bir daha kimseye zorbalık yapmayacağım! 😱', 3); go(true); bump('mutlu', 4); msg(adT('😠 Okulun zorbası seni görünce çığlık atıp kaçtı 😄'), 2.6); return; }
  say(f, 'Harçlığını ver bakalım!', 3);
  modal({ title: '😠 ' + adT('Okul zorbası'), text: adT('Okul kapısında zorba bir çocuk yolunu kesti: “Harçlığını ver bakalım!”'), opts: [
    ['🙅 ' + adT('“Hayır! Öğretmene söyleyeceğim.”'), adT('en doğrusu: bir büyüğe anlatmak'), () => { say(f, 'Hıh... tamam, gidiyorum.'); go(); bump('sosyal', 2); addTask('mudur', '🏢', 'Müdüre zorbayı anlat', 'school', 0, () => principal('zorba')); }],
    ['🤝 ' + adT('Arkadaşlarımla birlikte yürüyüp geçerim'), '', () => { say(f, 'Tamam tamam, geçin...'); go(); bump('sosyal', 3); }],
    ['😎 ' + adT('Sakin ve kendinden emin: “Bana bulaşma.”'), '', () => { const ok = L.st.kond + L.st.sosyal > 95 || (G.BODYSZ && G.BODYSZ.v >= 1.25); say(f, ok ? 'Peki peki... şaka yapıyordum 😅' : 'Hıh! Bugün şanslı günündesin.'); go(); bump('mutlu', ok ? 4 : -1); }],
    ['💸 ' + adT('Harçlığımı veririm (−50 ₺)'), '', () => { L.para -= Math.min(50, Math.max(0, L.para)); bump('mutlu', -4); go(); msg(adT('😞 Bir dahakine öğretmenine ya da ailene söyle, yalnız değilsin.'), 3); }]] });
}

/* ---------- 🚨 silah çekersen: insanlar kaçar, polis gelir; yakalanırsan nezarethaneye atılırsın, kolayca kaçıp hiçbir şey olmamış gibi devam edersin ---------- */
const WEAP = ['pistol', 'rifle', 'sword', 'bat'];
const armed = () => { const e = G.INV && G.INV.eq; return WEAP.includes(e); };
function onCampus() { const Y0 = YKM() && YKM().YK; if (!Y0) return false; const A = AC(), P = G.player.position, x = P.x - A.cx, z = P.z - A.cz; for (const k of ['school', 'uni']) { const b = Y0.P[k] && Y0.P[k].box; if (b && x > b[0] - 4 && x < b[2] + 4 && z > b[1] - 4 && z < b[3] + 6) return true; } return false; }
function mkCop() { const f = mkFam(0x1a237e, false); try { const hm = new T.MeshStandardMaterial({ color: 0x0d1b4a, roughness: .6 }), cap = new T.Mesh(new T.CylinderGeometry(.2, .22, .14, 14), hm); cap.position.y = .17; f.r.head.add(cap); const vz = new T.Mesh(new T.BoxGeometry(.26, .03, .14), new T.MeshStandardMaterial({ color: 0x111111 })); vz.position.set(0, .11, .17); f.r.head.add(vz); const bd = new T.Mesh(new T.BoxGeometry(.08, .08, .02), new T.MeshStandardMaterial({ color: 0xffd54f, metalness: .8 })); bd.position.set(.08, .1, .1); (f.r.torso || f.r.hips).add(bd); } catch (e) {} return f; }
function copEnd(m) { const C = Y.cop; if (!C) return; for (const c of C.cops) G.scene.remove(c.h); Y.cop = null; if (m) msg(m, 2.6); }
function copTick(dt) {
  if (Y.jail) return jailTick(dt); if (!inCity() || Y.boat) return; const P = G.player.position, S = G.giantS || 1, a = armed();
  if (a && onCampus()) { try { G.equip('fist'); } catch (e) {} msg(adT('🏫 Okulda silah olmaz — çantana kaldırdın.'), 2.4); return; }
  if (a && !Y.cop) { Y.cop = { t: 0, cops: [], lost: 0, megT: 0 }; try { KN().panic(46, 14); } catch (e) {} let w = null, wd = 46; for (const n of (YKM() ? YKM().YK.peds : [])) { if (!n.h.visible) continue; const d = n.h.position.distanceTo(P); if (d < wd) { wd = d; w = n.spk; } } if (w) try { G.cySay(w, adT(pick(['Silah! Kaçın!!', 'Polis! Polis!', 'Herkes uzaklaşsın!'])), 2.4); } catch (e) {}
    msg(adT('🚨 Silah çektin! İnsanlar kaçışıyor, biri polisi aradı!'), 2.6); snd('whistle', { gain: .7 }); try { G.cyNews(adT('Şehirde silah çeken biri ihbar edildi, polis yolda')); } catch (e) {} }
  const C = Y.cop; if (!C) return; C.t += dt; if (a) { try { KN().panic(46, 2); } catch (e) {}  }
  if (C.t > 4 && !C.cops.length) { const pl = place('police'), A = AC(); let dx = pl ? A.cx + pl.x - P.x : 1, dz = pl ? A.cz + pl.z - P.z : 0; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; for (const s of [-1, 1]) { const c = mkCop(); c.h.position.set(P.x + dx * 30 * Math.max(1, S * .6) + dz * s * 2, 0, P.z + dz * 30 * Math.max(1, S * .6) - dx * s * 2); C.cops.push(c); } say(C.cops[0], G.giant ? '📢 Dev vatandaş! Lütfen silahı bırakın!' : 'Polis! Silahını bırak!', 2.6); snd('whistle', { gain: .8 }); }
  let far = true; for (const c of C.cops) { const d = Math.hypot(c.h.position.x - P.x, c.h.position.z - P.z); if (d < 90 * Math.max(1, S * .5)) far = false;
    if (G.giant) { const keep = 14 + 5 * S; if (d < keep) { const ax = c.h.position.x - P.x, az = c.h.position.z - P.z, dd = d || 1; walkTo(c, c.h.position.x + ax / dd * 4, c.h.position.z + az / dd * 4, 6, dt); } else { walkTo(c, c.h.position.x, c.h.position.z, 0, dt); c.h.rotation.y = Math.atan2(P.x - c.h.position.x, P.z - c.h.position.z); } if ((C.megT -= dt) <= 0) { C.megT = 6; say(c, pick(['📢 Lütfen silahı bırakın, dev bey/hanım!', '📢 Küçülün ve teslim olun!', '📢 Sakin olun, kimse zarar görmesin!']), 2.6); } continue; }
    walkTo(c, P.x, P.z, d > 8 ? 7.4 : 5, dt); if (d < 1.9) return arrest(); }
  if (C.cops.length && far) { C.lost += dt; if (C.lost > 5) return copEnd(adT('😮‍💨 Polisi atlattın! Sanki hiçbir şey olmamış gibi...')); } else C.lost = 0;
  if (C.t > 75) copEnd(adT('👮 Polis aramayı bıraktı.'));
}
function arrest() {
  copEnd(); try { G.equip('fist'); } catch (e) {} snd('whistle', { gain: .8 }); msg(adT('👮 Yakalandın! Karakola götürülüyorsun...'), 2.2); logp('👮 ' + adT('Karakola götürüldün')); try { G.cyNews(adT('Silah çeken kişi yakalanıp nezarethaneye konuldu')); } catch (e) {}
  const fd = document.createElement('div'); fd.style.cssText = 'position:fixed;inset:0;background:#000;z-index:55;opacity:0;transition:opacity .45s'; document.body.appendChild(fd); requestAnimationFrame(() => fd.style.opacity = '1');
  setTimeout(() => { jailIn(); fd.style.opacity = '0'; setTimeout(() => fd.remove(), 600); setTimeout(jailMenu, 1400); }, 600);
}
function jailBuild() {
  const pl = place('police') || { x: 0, z: 0 }, A = AC(), cx = A.cx + pl.x, cz = A.cz + pl.z - 20, y0 = 320; if (Y.J && Y.J.cx === cx) return Y.J;
  const g = new T.Group(); g.position.set(cx, y0, cz); G.scene.add(g); const M2 = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85 }, o || {})), conc = M2(0x9e9e9e), wall = M2(0xcfd8dc), iron = M2(0x37474f, { metalness: .7, roughness: .35 });
  const bx = (w, h, d, m, x, y, z, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || g).add(o); return o; };
  const room = new T.Mesh(new T.BoxGeometry(40, 14, 40), M2(0x455a64, { side: T.BackSide })); room.position.y = 6; g.add(room);   // koridor ve dış oda (içten görünür)
  bx(40, .2, 40, conc, 0, -.1, 0);
  const plane = (w, h, x, y, z, ry, m) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m || wall); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; g.add(o); return o; };   // hücre duvarları yalnızca içten görünür (kamera dışarıdan bakabilsin)
  plane(5, 3.2, 0, 1.6, -2.5, 0); plane(5, 3.2, -2.5, 1.6, 0, Math.PI / 2); plane(5, 3.2, 2.5, 1.6, 0, -Math.PI / 2); const ce = new T.Mesh(new T.PlaneGeometry(5, 5), wall); ce.rotation.x = Math.PI / 2; ce.position.y = 3.2; g.add(ce);
  bx(5, .08, 5, M2(0x8d8d8d), 0, .04, 0); bx(1, .45, 2.1, M2(0x5d4037), -1.85, .4, -1.3); bx(.95, .14, 2, M2(0x1565c0), -1.85, .7, -1.3); bx(.6, .1, .4, M2(0xffffff), -1.85, .8, -2.1);   // ranza, battaniye, yastık
  bx(.45, .45, .5, M2(0xeceff1, { metalness: .4 }), 2.05, .23, -2); bx(.5, .1, .35, M2(0xeceff1, { metalness: .4 }), 2.05, .9, -.9);   // klozet, lavabo
  const win = new T.Mesh(new T.PlaneGeometry(.9, .6), new T.MeshBasicMaterial({ color: 0xbfe3ff })); win.position.set(2.48, 2.3, -.5); win.rotation.y = -Math.PI / 2; g.add(win); for (let k = -1; k <= 1; k++) bx(.04, .6, .04, iron, 2.45, 2.3, -.5 + k * .22);
  const bars = [], door = new T.Group(); door.position.set(-.75, 0, 2.5); g.add(door);
  for (let k = 0; k < 13; k++) { const x = -2.4 + k * .4, inDoor = x > -.8 && x < .8, b = new T.Mesh(new T.CylinderGeometry(.03, .03, 3.2, 6), iron); b.castShadow = true; if (inDoor) { b.position.set(x + .75, 1.6, 0); door.add(b); } else { b.position.set(x, 1.6, 2.5); g.add(b); } bars.push(b); }
  for (const yy of [.1, 1.6, 3.1]) { bx(1.7, .06, .06, iron, -1.65, yy, 2.5); bx(1.7, .06, .06, iron, 1.65, yy, 2.5); bx(1.5, .06, .06, iron, .75, yy, 0, door); }
  const sg = document.createElement('canvas'); sg.width = 512; sg.height = 96; const cg = sg.getContext('2d'); cg.fillStyle = '#0d47a1'; cg.fillRect(0, 0, 512, 96); cg.fillStyle = '#fff'; cg.font = 'bold 40px system-ui'; cg.textAlign = 'center'; cg.fillText(adT('SFT KARAKOLU · NEZARETHANE'), 256, 62);
  const st = new T.CanvasTexture(sg); st.colorSpace = T.SRGBColorSpace; const sp = new T.Mesh(new T.PlaneGeometry(5, .95), new T.MeshBasicMaterial({ map: st })); sp.position.set(0, 4.2, 2.4); sp.rotation.y = Math.PI; g.add(sp);
  bx(1.2, .75, .7, M2(0x6d4c41), 3.6, .38, 5.4); bx(.5, .5, .5, M2(0x424242), 4.6, .25, 5.6); const keys = new T.Mesh(new T.TorusGeometry(.08, .015, 6, 12), M2(0xffd54f, { metalness: .9 })); keys.position.set(4.6, .9, 5.2); g.add(keys);
  const guard = mkCop(); guard.h.position.set(cx + 4.6, y0 + .05, cz + 5.9); guard.h.rotation.y = -Math.PI * .8; guard.h.visible = false;
  const bend = [3, 4].map((k, i) => { const sgn = i ? 1 : -1, pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(new T.Vector3(Math.sin(u * Math.PI) * .42 * sgn, u * 3.2, 0)); } const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, .03, 6), iron); tb.position.set(bars[k].position.x, 0, 2.5); tb.visible = false; g.add(tb); return tb; });
  const hole = new T.Mesh(new T.CircleGeometry(.5, 20), new T.MeshBasicMaterial({ color: 0x111111 })); hole.rotation.x = -Math.PI / 2; hole.position.set(.9, .09, -1.5); hole.scale.setScalar(.01); hole.visible = false; g.add(hole);
  const obs = [{ box: true, slab: true, stand: true, x: cx, z: cz, hx: 20, hz: 20, r: 28, h: y0, top: y0, y0: y0 - .5, pass: false }, { box: true, x: cx, z: cz - 2.6, hx: 2.6, hz: .12, r: 2.7, h: y0 + 3.2, top: y0 + 3.2, y0, pass: false }, { box: true, x: cx - 2.6, z: cz, hx: .12, hz: 2.6, r: 2.7, h: y0 + 3.2, top: y0 + 3.2, y0, pass: false }, { box: true, x: cx + 2.6, z: cz, hx: .12, hz: 2.6, r: 2.7, h: y0 + 3.2, top: y0 + 3.2, y0, pass: false }, { box: true, x: cx, z: cz + 2.5, hx: 2.6, hz: .12, r: 2.7, h: y0 + 3.2, top: y0 + 3.2, y0, pass: false }];
  g.visible = false; Y.J = { g, cx, cz, y0, bars, door, guard, hole, obs, bend }; return Y.J;
}
function jailIn() {
  const J = jailBuild(); J.g.visible = true; J.guard.h.visible = true; for (const o of J.obs) { o.pass = false; if (!G.obstacles.includes(o)) G.obstacles.push(o); } J.bars.forEach(b => { b.rotation.set(0, 0, 0); b.visible = true; }); J.bend.forEach(b => { b.visible = false; b.scale.x = .01; }); J.door.rotation.y = 0; J.hole.visible = false; J.hole.scale.setScalar(.01);
  G.player.position.set(J.cx + .4, J.y0 + .05, J.cz - .6); try { G.vy = 0; G.facing = 0; G.yaw = -Math.PI; G.vel.set(0, 0, 0); G.camBase.copy(G.player.position).y += 1.5; if (G.dist > 7) G.dist = 7; } catch (e) {} Y.jail = { t: 0, open: null, k: 0 }; L.st.mutlu = clamp(L.st.mutlu - 2, 0, 100); save();
}
function jailMenu() {
  if (!Y.jail || Y.jail.open) return; const J = Y.J; say(J.guard, 'Zzz... 😴', 3);
  modal({ title: '⛓️ ' + adT('Nezarethanedesin!'), text: adT('Parmaklıkların ardındasın. Gardiyan sandalyesinde horluyor... Nasıl çıkacaksın?'), opts: [
    ['💪 ' + adT('Parmaklıkları bük'), adT('iki demiri iki yana açarsın'), () => jailOpen('bend')], ['🗝️ ' + adT('Uyuyan gardiyanın anahtarını al'), adT('uzanıp kancadan alırsın'), () => jailOpen('key')], ['🥄 ' + adT('Kaşıkla tünel kaz'), adT('klasik!'), () => jailOpen('dig')],
    ['😇 ' + adT('Cezanı çek (gün biter)'), adT('sabah serbest bırakılırsın'), () => { jailOut(true); endDay('bed'); }]] });
}
function jailOpen(k) { const Jx = Y.jail; Jx.open = k; Jx.k = 0; snd(k === 'dig' ? 'squash' : 'roboarm', { gain: .5 }); msg(k === 'bend' ? adT('💪 Demirleri büküyorsun...') : k === 'key' ? adT('🗝️ Parmak uçlarınla anahtarı aldın, kapıyı açıyorsun...') : adT('🥄 Kaşıkla kazıyorsun... kazıyorsun...'), 2); }
function jailTick(dt) {
  const J = Y.J, Jx = Y.jail, P = G.player.position; if (!J) return; Jx.t += dt; try { G.animateStick(J.guard.r, dt, { speed: 0, sit: true }); } catch (e) {}
  if (P.y < J.y0 - 8 || Math.hypot(P.x - J.cx, P.z - J.cz) > 22) { if (Jx.open || G.giant || G.flyingNow) return jailOut(); P.set(J.cx + .4, J.y0 + .05, J.cz - .6); try { G.vy = 0; } catch (e) {} }
  if (G.giant && !Jx.open) { msg(adT('🦖 Dev oldun, nezarethane küçük geldi! Tavanı kaldırıp çıktın 😄'), 2.6); return jailOut(); }
  if (Jx.open) { Jx.k = Math.min(1, Jx.k + dt / 1.3); const e = Jx.k;
    if (Jx.open === 'bend') { J.bars[3].visible = J.bars[4].visible = false; for (const b of J.bend) { b.visible = true; b.scale.x = Math.max(.01, e); } } else if (Jx.open === 'key') J.door.rotation.y = -1.6 * e; else { J.hole.visible = true; J.hole.scale.setScalar(Math.max(.01, e)); if (Math.random() < .3) try { G.spawnDust(J.cx + .9, J.y0 + .2, J.cz - 1.5, .3, .8, 0, 0, 0x6d4c41); } catch (e2) {} }
    if (e >= 1) { J.obs[4].pass = true; if (!Jx.told) { Jx.told = true; msg(Jx.open === 'dig' ? adT('🕳️ Tünel hazır! V: tünele gir') : adT('🚪 Yol açık! Parmaklıklardan çık ya da V: kaç'), 2.6); } if (Jx.open !== 'dig' && P.z > J.cz + 3.2) jailOut(); } }
  else if (Jx.t > 25 && !Y.modal && !Jx.re) { Jx.re = true; jailMenu(); }
}
function jailOut(stay) {
  const J = Y.J; if (!J) return; Y.jail = null; J.g.visible = false; J.guard.h.visible = false; for (const o of J.obs) { o.pass = true; const i = G.obstacles.indexOf(o); if (i >= 0) G.obstacles.splice(i, 1); }
  const pl = place('police'), A = AC(); try { G.teleportTo('yasam', A.cx + (pl ? pl.x + 7 : 0), A.cz + (pl ? pl.z + 6 : 0), 0, stay ? adT('😇 Serbest bırakıldın') : adT('🏃 Kaçtın!')); } catch (e) {}
  if (!stay) { logp('🏃 ' + adT('Nezarethaneden kaçtın')); setTimeout(() => msg(adT('😎 Kimse fark etmedi bile. Hiçbir şey olmamış gibi hayatına devam!'), 3), 2200); } save();
}
/* ---------- 📏 uzunsan laf atarlar ---------- */
const TALL = ['Çok uzunsun! 😮', 'Hava nasıl orada yukarıda?', 'Basketbol oynuyor musun?', 'Kapıdan eğilerek mi giriyorsun?', 'Bir ampulü değiştirir misin? 😄', 'Boyun kaç senin?!', 'Vay, devasa birisin!'];
function tallTick(dt) {
  const S = G.giantS || 1; if (S < 1.15 || (G.giant && S > 2.6)) return; if ((Y.tallT -= dt) > 0) return; Y.tallT = R(9, 16);
  const P = G.player.position; let best = null, bd = 9 * S; for (const n of (YKM() ? YKM().YK.peds : [])) { if (!n.h.visible || n.kid || n.flee) continue; const d = Math.hypot(n.h.position.x - P.x, n.h.position.z - P.z); if (d < bd) { bd = d; best = n.spk; } }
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
  el.style.display = inCity() ? 'block' : 'none'; el.innerHTML = `🧬 <b>${L.name}</b> · ${L.age} ${adT('yaş')} · ${adT(stName())} · ${SIC[SEAS[mon]]} ${mon} · 💰 ${fmt(L.para)} ₺ · <span style="color:${L.st.tok < 25 ? '#ff8a80' : '#fff'}">🍽️${Math.round(L.st.tok)}</span> <span style="color:${L.st.enerji < 20 ? '#ff8a80' : '#fff'}">⚡${Math.round(L.st.enerji)}</span>` + (t ? `<span class="tk">${t.ic} ${adT(t.t)}${t.at && inCity() ? ' · ' + Math.round(dist(place(t.at))) + ' m' : ''}</span>` : `<span class="tk">✅ ${adT('Bugünlük işler bitti · 😴 evde uyu')}</span>`);
}
function prompt() {
  if (!L || !L.on || Y.modal || Y.boat) return null; const S = G.giantS || 1;
  if (Y.jail) return Y.jail.open && Y.jail.k >= 1 ? [`V — ${Y.jail.open === 'dig' ? '🕳️ ' + adT('Tünele gir, kaç!') : '🏃 ' + adT('Kaç!')}`, () => jailOut()] : null;
  for (const t of Y.tasks) { if (t.done || !t.at) continue; const p = place(t.at); if (!p) continue; if (dist(p) < (t.at === 'uni' || t.at === 'track' ? 14 : 7) * Math.max(1, S * .6)) { const H = ['market', 'avm', 'date'].includes(t.id) ? closedNow(t.at) : null; if (H) return [`🔒 ${PN[t.at] || ''} ${adT('kapalı')} · ${hhmm(H[0])}–${hhmm(H[1] % 24)}`, () => msg(`🔒 ${adT('Açılış')}: ${hhmm(H[0])}`, 1.6)]; return [`V — ${t.ic} ${adT(t.t)}`, () => run(t)]; } }
  for (const k of ['rest1', 'rest2']) if (dist(place(k)) < 7 * Math.max(1, S * .6) && L.st.tok < 75) { const H = closedNow(k); if (H) return [`🔒 ${PN[k]} ${adT('kapalı')}`, () => {}]; const c = k === 'rest1' ? 140 : 180; return [`V — ${k === 'rest1' ? '☕' : '🍕'} ${adT('Bir şeyler ye')} (−${c} ₺)`, () => { if (L.para < c && L.age >= 18) return msg(adT('💸 Paran yetmiyor'), 1.4); if (L.age >= 18 || L.para >= c) L.para -= c; eat(k === 'rest1' ? 30 : 40, k === 'rest1' ? '☕ Tost ve çay' : '🍕 Sıcacık pizza'); }]; }
  if (dist(place('home')) < 7 * Math.max(1, S * .6) && G.DAY.t >= 19) return [`V — 😴 ${adT('Uyu (günü bitir)')}`, () => sleep()];
  return null;
}
function tick(dt) {
  const ic = inCity();
  if (!L || !L.on) { const el = $('yaHud'); if (el && el.style.display !== 'none') el.style.display = 'none'; return; }
  if (!ic) { const el = $('yaHud'); if (el) el.style.display = 'none'; famTick(dt); return; }
  if (Y.oldDay == null) start();   // sayfa yeniden açıldı
  if (G.DAY.len !== L.dayLen) G.DAY.len = L.dayLen;
  const h = G.DAY.t; if (Y.lastT != null && h < Y.lastT - 12 && !Y.modal) { Y.lastT = h; msg(adT('🌙 Gece yarısı oldu, uyuyakaldın...'), 2.4); endDay('late'); return; } Y.lastT = h;
  famTick(dt); tallTick(dt); runTick(); swimTick(dt); boatTick(); snowTick(dt); needsTick(); drillTick(dt); bullyTick(dt); copTick(dt); bagScale();
  if (Y.roofOpen && (dist(place('market')) > 34 + 7 * (G.giantS || 1))) { Y.roofOpen = false; try { KN().mkRoof(false); } catch (e) {} msg(adT('🔧 Market çalışanları çatıyı yerine taktı'), 2.2); }
  if ((Y.uiT -= dt) <= 0) { Y.uiT = .5; refresh(); if (!Y.tasks.length && !Y.modal) startDay(true); }
}
function menu() {
  const cl = () => { try { G.cyMenuClose(); } catch (e) {} }, town = ['🏘️', adT('Hayat Kasabası'), adT('yeni harita · 📖 katalog'), () => { cl(); try { YKM().open(); } catch (e) {} }], cat = ['📖', adT('Hayat Kataloğu'), adT('yerler, harita, yol göster'), () => { cl(); try { YKM().catOpen(); } catch (e) {} }];
  if (!L) return [['🧬', adT('Hayat Modu'), adT('6 → 60 yaş: okul, LGS, iş, aşk, aile'), () => { cl(); setup(); }], inCity() ? cat : town];
  if (!L.on) return [['🧬', adT('Hayat moduna devam et'), `${L.name} · ${L.age} ${adT('yaş')}`, () => { cl(); const go = () => { start(); if (!Y.tasks.length) startDay(true); }; if (!inCity()) { try { YKM().open('home', () => setTimeout(go, 700)); } catch (e) {} return; } go(); }], inCity() ? cat : town];
  return [['🧬', adT('Hayat paneli'), `${L.age} ${adT('yaş')} · ${adT(DNAME[L.kind] || '')}`, () => { cl(); openPanel('bugun'); }], inCity() ? cat : town, ['⏭️', adT('Günü hızlı geç'), adT('işler ortalama sonuçla biter'), () => { cl(); skipDay(); }]];
}

// ⌨️ pencere açıkken 1-4 tuşları cevap seçer, oyun tuşları basılmaz
window.addEventListener('keydown', e => { if (!Y.modal) return; const box = $('yaModal').style.display === 'flex' ? $('yaModal') : $('yaPanel'); if (/^Digit[1-9]$/.test(e.code)) { const b = box.querySelectorAll('button[data-i]')[+e.code.slice(5) - 1]; if (b) b.click(); } if (e.code === 'Escape' && $('yaPanel').style.display === 'flex') closePanel(); e.stopImmediatePropagation(); }, true);
(window.__sx = window.__sx || []).push({ tick, prompt });
window.__yasam = { ui: () => Y.modal, prompt, menu, open: openPanel, setup, get L() { return L; }, Y, startDay, endDay, skipDay, skipYear, quiz, T: { shop, schoolDay, pe, peDo, drill, bullyTalk, arrest, jailOpen, jailOut, principal, canteen, music, art, fair, election, duty } };
})(window.__sftG);

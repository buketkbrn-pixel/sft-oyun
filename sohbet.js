/* 💬 S.F.T · Herkes konuşur (sohbet.js) — sehir.js yükler.
   Oyundaki her çöp adam / NPC / bot (park, şehir, AVM, plaj, üniversite, yarış, battle royale…) yakınındayken konuşur:
   yere, saate, havaya, mesleğe göre değişen yüzlerce cümle; yan yana iki kişi karşılıklı sohbet eder;
   yanlarına gelince selam verir, koşup geçince uyarır, dev olunca çığlık atar. Hepsi Türkçe sesle okunur (ses.js). */
(function (G) {
'use strict';
const T = G.THREE, adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const hash = i => { let h = Math.imul((i | 0) + 1, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h >>> 0) / 4294967296; };
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3();

/* ---------- 📚 cümleler ---------- */
const GEN = ['Bugün çok güzel bir gün!', 'Kahve içmeden kendime gelemiyorum ☕', 'Annemi aramayı unuttum, eyvah!', 'Şu bulutlara bak, yağmur yağacak galiba', 'Hafta sonu pikniğe gidelim mi?', 'Yeni bir dizi başladım, çok sarıyor', 'Telefonumun şarjı bitmek üzere 🔋', 'Bugün on bin adım attım! 👟', 'Keşke tatilde olsaydım 🏖️', 'Anahtarlarım nerede ya?', 'Canım dondurma çekti 🍦', 'Spor salonuna yazılmalıyım', 'Akşama misafir gelecek, hazırlık lazım', 'Kedim sabah beni erkenden uyandırdı 🐱', 'Bu şarkıyı çok seviyorum 🎵', 'Yarın sınavım var, çok heyecanlıyım', 'Pazardan taze domates aldım 🍅', 'Bu sokak ne kadar da kalabalık', 'Kitap okumayı çok özledim 📚', 'Bisikletimin lastiği patladı 🚲', 'Bugün kendimi çok enerjik hissediyorum ⚡', 'Biraz yürüyüş iyi gelir', 'Ah, cüzdanımı evde unuttum!', 'Bir çay olsa da içsek 🫖', 'Komşumuz yine yüksek sesle müzik dinliyor', 'Yeni ayakkabılarım ayağımı vurdu 😣', 'Bugün maç var, kaçırmam! ⚽', 'Simit kokusu geliyor bir yerden 🥯', 'Doğum günüm yaklaşıyor 🎂', 'Tatlı bir şeyler yemek istiyorum 🍰', 'Yeni bir hobi edinmeliyim', 'Saat kaç oldu? Geç kalıyorum!', 'Arkadaşım düğüne davet etti 💍', 'Şu ağaçlar ne kadar güzel 🌳', 'Bugün çok şanslı hissediyorum 🍀', 'İnternetim çok yavaş bugün 😩', 'Dün akşam harika bir film izledim 🎬', 'Bulmacayı bir türlü çözemedim 🧩', 'Balkonuma çiçek ekeceğim 🌷', 'Fotoğraf çekmeye bayılırım 📸', 'Bu ay biraz para biriktirmeliyim', 'Gülmekten karnım ağrıdı 😂', 'Uykum geldi, erken yatacağım bu akşam 😴', 'Gitar çalmayı öğreniyorum 🎸', 'Yarın erken kalkmam lazım', 'Bu ceketi yeni aldım, nasıl olmuş?', 'Sanki bir yerden tanıyorum seni', 'Ne güzel bir koku, biri börek mi yapıyor?', 'Bugün hiç acelem yok, keyfime bakıyorum', 'Yolda bir kedi yavrusu gördüm, çok tatlıydı 🐈', 'Yazın kampa gitmek istiyorum ⛺', 'Saçımı kestirmem lazım', 'Bu hafta çok çabuk geçti', 'Şuradaki fırının poğaçaları harika 🥐', 'Çocukluğumda burada top oynardık', 'Yeni telefon almayı düşünüyorum 📱', 'Bir dilek tuttum, bakalım olacak mı ✨', 'Keşke uçabilseydim 🕊️', 'Hiç bitmeyen bir yaz olsa ☀️'];
const TIME = { morning: ['Günaydın! ☀️', 'Kahvaltı yapmadan çıktım, acıktım', 'Sabah sabah trafik başladı yine', 'Erken kalkan yol alır!', 'Simit ve çay, en güzel kahvaltı 🥯', 'Servisi kaçırdım, koşmam lazım!', 'Gözlerim hâlâ açılmadı 😪'], noon: ['Öğle arası nihayet! 🍽️', 'Ne yesek bugün? Dürüm mü, pide mi?', 'Güneş tam tepemizde', 'Öğle yemeğinden sonra uyku bastırıyor 😪', 'Lahmacun yiyelim mi?'],
  evening: ['İyi akşamlar!', 'Eve gidip dinleneceğim', 'Gün batımı çok güzel 🌇', 'Akşam yemeği ne olsa?', 'İş çıkışı yorgunluk başka oluyor', 'Akşam yürüyüşü gibisi yok'], night: ['İyi geceler! 🌙', 'Bu saatte sokaklar ne sessiz', 'Yıldızlar çok parlak bu gece ✨', 'Uykum kaçtı, biraz yürüyeyim dedim', 'Gece yarısı atıştırması şart 🍕', 'Ay ne kadar parlak bu gece 🌕'] };
const WEATHER = { rain: ['Şemsiyemi unuttum! ☔', 'Bu yağmur hiç dinmeyecek mi?', 'Islandım tepeden tırnağa', 'Yağmur kokusu çok güzel', 'Su birikintisine bastım, ayakkabım sırılsıklam!'], storm: ['Şimşek çaktı! ⚡', 'Fırtına çok sert esiyor', 'Hemen eve girelim!'], snow: ['Kar yağıyor! ❄️', 'Kardan adam yapalım mı? ⛄', 'Ellerim dondu!', 'Kayma, dikkat et!', 'Kartopu savaşı! 😆'], fog: ['Sis yüzünden hiçbir şey göremiyorum', 'Sisli havalar çok gizemli'] };
const GREET = ['Merhaba! 👋', 'Selam! Nasılsın?', 'Hoş geldin!', 'Ooo, kimleri görüyorum!', 'İyi günler!', 'Selam komşu!', 'Naber? 😊', 'Seni görmek güzel!', 'Bir şey mi lazım?', 'Yardım edebilir miyim?', 'Merhabalar, hayırlı günler!', 'Hey, nasıl gidiyor?', 'Selam! Bugün çok şıksın 😄'];
const RUN = ['Koşma, düşeceksin!', 'Yavaş ol biraz!', 'Nereye bu acele?', 'Vay, ne hızlı! 💨', 'Maraton mu var?', 'Az kalsın çarpıyordun!'];
const GIANT = ['Dev geldi! Kaçın! 😱', 'Annee! 😭', 'Ezme bizi ne olur!', 'Bu kadar büyük biri olabilir mi?!', 'Herkes evine! 🏃', 'Rüya görüyorum herhalde!', 'Fotoğrafını çekmeliyim! 📸', 'Yer sarsılıyor!'];
const KID = ['Top oynayalım mı? ⚽', 'Dondurma istiyorum! 🍦', 'Saklambaç oynayalım!', 'Annem beni bekliyor', 'Oyun parkına gidelim! 🛝', 'Ben büyüyünce astronot olacağım! 🚀', 'Yaşasın, okul tatil!', 'Bak, uçurtmam uçuyor! 🪁', 'Kovala beni! 😆', 'Benim köpeğim çok tatlı 🐶', 'Sence dinozorlar geri gelir mi? 🦖', 'En sevdiğim renk mavi!', 'Ödevimi bitirdim, oyun zamanı!', 'Bana da şeker verir misin? 🍬'];
const ROLE = {
  office: ['Toplantım var, geç kalıyorum! 💼', 'Raporu bitirmem lazım', 'Bilgisayarım yine dondu 😤', 'Mesai bitse de eve gitsem', 'Patron bugün çok iyi havada', 'E-postalarım birikti 📧', 'Kahve molası şart ☕'],
  police: ['Her şey kontrol altında 👮', 'İyi devriyeler!', 'Trafik kurallarına uyun lütfen', 'Bir şey görürseniz haber verin', 'Bu mahalle güvende', 'Kemerlerinizi takın! 🚓'],
  chef: ['Bugünün çorbası mercimek! 🍲', 'Fırından taze çıktı! 🍞', 'Biraz daha tuz mu koysam?', 'Mutfak çok sıcak bugün 🔥', 'Siparişler yetişmiyor!'],
  waiter: ['Hoş geldiniz, buyurun! 🍽️', 'Siparişinizi alabilir miyim?', 'Hesap hemen geliyor', 'Tatlı ister misiniz? 🍰', 'Afiyet olsun!'],
  worker: ['Dikkat, inşaat alanı! 🚧', 'Şu demiri uzatır mısın?', 'Bu bina üç ayda bitecek', 'Molaya az kaldı', 'Baret takmadan girme! ⛑️'],
  doctor: ['Bol su için, sağlıklı kalın 💧', 'Nöbetten yeni çıktım, çok yorgunum', 'Grip salgını var, dikkat edin', 'Sıradaki hasta lütfen 🩺', 'Düzenli spor kalbe iyi gelir ❤️'],
  sweeper: ['Sokaklar tertemiz olsun! 🧹', 'Çöpleri yere atmayın lütfen', 'Sabahın köründen beri çalışıyorum', 'Yapraklar bitmek bilmiyor 🍂'],
  musician: ['Yeni şarkım hazır! 🎸', 'Bu akşam sahnedeyim 🎤', 'Bir istek parça var mı?', 'Müzik ruhun gıdası 🎵', 'Notalarımı kaybettim!'],
  jogger: ['Nefes nefese kaldım! 🏃', 'Bugün beş kilometre koştum', 'Sağlıklı yaşam, mutlu yaşam!', 'Su şişem nerede?'],
  thug: ['Ne bakıyorsun? 😒', 'Bu sokak bizim', 'Yolumdan çekil', 'Sıkıldım ya…'],
  shop: ['Taze ürünler, buyurun! 🍎', 'Bugün indirim var!', 'Bir alana bir bedava!', 'Hoş geldiniz, ne almıştınız?', 'Kasada sıra yok, buyurun'],
  artist: ['İlham perisi geldi! 🎨', 'Bu manzarayı çizmeliyim', 'Renkler konuşuyor', 'Sergim haftaya açılıyor 🖼️'],
  dancer: ['Müzik başlasın! 💃', 'Yeni bir dans öğrendim', 'Ritmi hisset!', 'Bu akşam kulüpte buluşalım 🕺'],
  banker: ['Faizler yine değişti 📈', 'Birikim yapmak önemli', 'Hesabınızı kontrol ettiniz mi?', 'Bütçe yapmayı unutma!'] };
const POSE = { type: ['Şu sunumu bitireyim…', 'Klavyem takılıyor 😤', 'Bir e-posta daha…', 'Bu tabloyu kim hazırladı?'], game: ['Bu bölümü geçemiyorum! 🎮', 'Bir el daha, son!', 'Rekor kırdım! 🏆'], coffee: ['Bu kahve harika ☕', 'Bir fincan daha lütfen', 'Kahvesiz gün olmaz'], sleep: ['Zzz… 😴', 'Hrrr… zzz…', 'Beş dakika daha…'], meet: ['Gündem maddelerine geçelim', 'Bu fikri çok beğendim!', 'Rakamlar güzel görünüyor 📊'], phone: ['Alo? Evet, yoldayım 📞', 'Alo anne? Evet yedim, merak etme', 'Seni sonra arayayım mı?', 'Mesajını şimdi gördüm'], lazy: ['Bugün hiç çalışasım yok 😪', 'Pazartesi sendromu…', 'Biraz daha oturayım'] };
const AREA = {
  hub: ['Bu park çok huzurlu 🌳', 'Dönme dolaba binelim mi? 🎡', 'Kuş sesleri ne güzel 🐦', 'Lunaparka gidelim! 🎢', 'Çimenler yeni biçilmiş, kokusu harika', 'Şu evlerin bahçeleri çok güzel', 'Piknik sepetini getirdim 🧺', 'Bu köyde herkes birbirini tanır'],
  city: ['Metro çok hızlı, her yere yetişiyorum 🚇', 'SFT Plaza akşamları çok güzel oluyor ✨', 'Otobüs durağı kalabalıkmış 🚌', 'Reklam panoları gece rengârenk', 'Tapır Kahve’nin lattesi bir harika ☕', 'Bu şehirde dev görmek normal artık 😅', 'Market alışverişini bitirdim 🛒', 'Trafik bugün yine sıkışık 🚗'],
  arena: ['Hadi göster kendini! 💪', 'Bu dövüş efsane olacak!', 'Kim kazanır sence?', 'Yumruk değil, strateji önemli!'],
  royale: ['Seni gördüm! 🎯', 'Siper alın!', 'Çember daralıyor!', 'Bu bölge benim!', 'Sandığı ben buldum! 📦', 'Sağlık paketi lazım!', 'Son kalan kazanır!', 'Arkanı kolla!'],
  miami: ['Deniz harika! 🌊', 'Güneş kremi sürdün mü? 🧴', 'Sörf yapalım mı? 🏄', 'Kum çok sıcak!', 'Hindistan cevizi suyu içelim 🥥', 'Bu palmiyeler ne güzel 🌴'],
  desert: ['Su! Biraz su! 🏜️', 'Bu sıcak bitirdi beni', 'Serap mı görüyorum?', 'Develer nerede? 🐪'],
  ice: ['Buz pateni yapalım! ⛸️', 'Çok soğuk! 🥶', 'Dikkat, kaygan!', 'Penguen gördüm sandım 🐧'],
  mall: ['İndirim var! 🛍️', 'Şu mağazaya bakalım', 'Sinemaya gidelim mi? 🎬', 'Yemek katına çıkalım', 'Bütçeyi aştım yine 😅', 'Yürüyen merdiven bozuk!'],
  uni: ['Ders başlıyor, geç kalmayalım!', 'Ödevi bitirdin mi? 📚', 'Kütüphane çok kalabalık', 'Hocamız bugün çok iyi anlattı', 'Final haftası geliyor 😱', 'Kantinde buluşalım ☕'],
  ankara: ['Ankara’nın havası bir başka', 'Anıtkabir’e gittin mi?', 'Kızılay çok kalabalık bugün', 'Ulus’ta eski çarşıyı gezelim', 'Simit-çay keyfi yapalım'],
  house: ['Evde olmak ne güzel 🏠', 'Çay demleyeyim mi? 🫖', 'Akşama ne pişirsek?', 'Televizyonda ne var?'], home: ['Evim evim güzel evim 🏠', 'Biraz toparlanmam lazım', 'Bitkileri sulamayı unuttum 🪴'],
  parkour: ['Atla atla! 🤸', 'Bu çok yüksek!', 'Dikkatli ol!', 'Bir tur daha!'], gallery: ['Bu tablo muhteşem 🖼️', 'Renkler harika!', 'Sanatçısı kim acaba?'], paint: ['Hangi rengi kullansam? 🎨', 'Fırçam nerede?'],
  quest: ['Hazine buralarda bir yerde! 🗺️', 'Macera bizi bekliyor!', 'Ejderha var diyorlar!', 'Şu mağaraya girelim mi?'] };
const CONV = [['Nasılsın?', 'İyiyim, sen nasılsın?', 'Ben de iyiyim, sağ ol! 😊'], ['Bu akşam ne yapıyorsun?', 'Henüz bir planım yok', 'Sinemaya gidelim mi? 🎬', 'Olur, harika fikir!'], ['Maçı izledin mi? ⚽', 'İzledim, son dakika golü inanılmazdı!', 'Aynen, kalbim duracaktı!'], ['Kahve içelim mi? ☕', 'Tapır Kahve’ye gidelim', 'Tamam, bu sefer ben ısmarlıyorum!'],
  ['Yeni işin nasıl gidiyor?', 'Çok iyi, ekip harika', 'Sevindim, başarılar! 💪'], ['Hava bugün çok sıcak', 'Evet, dondurma yiyelim 🍦', 'Çikolatalı olsun!'], ['Kedin nasıl?', 'Çok yaramaz, perdeleri yırttı 😅', 'Hahaha, kediler böyle işte'], ['Hafta sonu ne yaptın?', 'Ailemle pikniğe gittik 🧺', 'Ne güzel, ben de evde dinlendim'],
  ['Şu yeni dizi var ya…', 'Hangisi?', 'Hani o dedektif dizisi', 'Ha, onu ben de izliyorum! Çok güzel'], ['Tatile nereye gidiyorsun?', 'Ege’ye, denize! 🌊', 'Şanslısın, bana da hediye getir 😄'], ['Yardım eder misin? Bu poşetler çok ağır', 'Tabii, ver bakalım', 'Çok teşekkürler, çok naziksin!'], ['Burada yeni misin?', 'Evet, geçen hafta taşındım', 'Hoş geldin komşu! 🏠'],
  ['Saat kaç?', 'Öğleye geliyor galiba', 'Eyvah, geç kaldım! 🏃'], ['Metroyu kullanıyor musun? 🚇', 'Her gün, çok rahat', 'Ben de otobüse alıştım'], ['Dün dev gördün mü? 👹', 'Gördüm! Çok korktum', 'Neyse ki bir kahraman yendi onu'], ['Bugün ne pişirdin?', 'Mercimek çorbası 🍲', 'Afiyet olsun, en sevdiğim!'],
  ['Kitap önerin var mı? 📚', 'Küçük Prens’i okudun mu?', 'Okumadım, hemen alayım'], ['Spora başladım!', 'Vay, hangi spor?', 'Yüzme 🏊', 'Harika, ben de başlamalıyım'], ['Doğum günün kutlu olsun! 🎂', 'Teşekkürler, hatırladın mı?!', 'Tabii ki hatırladım 😊'], ['Bu şehirde en sevdiğin yer neresi?', 'SFT Plaza, özellikle akşamları', 'Bence de, ışıklar harika ✨'],
  ['Telefonunu bulabildin mi?', 'Evet, koltuğun altındaymış 😅', 'Hep öyle olur zaten'], ['Yağmur yağacak gibi', 'Şemsiyem var, paylaşırız ☂️', 'Sen bir tanesin!'], ['Okul nasıl geçiyor?', 'Matematik biraz zor', 'Çalışırsan yaparsın, kolay gelsin!'], ['Bu akşam yemeğe gel!', 'Ne yapıyorsun?', 'Mantı! 🥟', 'Hemen geliyorum!'],
  ['Araban mı bozuldu?', 'Evet, akü bitti', 'Kablom var, hemen takalım 🔋'], ['Bahçene ne ekeceksin?', 'Domates ve biber 🍅', 'Ben de çilek ekeceğim 🍓'], ['Konsere gidecek misin? 🎤', 'Biletim var!', 'Ben de geleyim, beraber gidelim'], ['Sence uzaylılar var mı? 👽', 'Bu şehirde her şey olur', 'Hahaha, haklısın!'],
  ['Nereye gidiyorsun böyle?', 'Markete, süt bitti 🥛', 'Bana da ekmek alır mısın?', 'Tabii, alırım!'], ['Fotoğrafımızı çeker misin? 📸', 'Tabii, gülümseyin!', 'Çok teşekkürler!'], ['Taşınmaya yardım edecek misin?', 'Ne zaman?', 'Cumartesi sabah', 'Olur, pizzaları sen alırsın 🍕'], ['İşler nasıl?', 'Yoğun ama güzel', 'Kolay gelsin o zaman!'],
  ['Bu yıl kar yağar mı sence? ❄️', 'Umarım yağar, kardan adam yaparız ⛄', 'Kartopu savaşı da yaparız!'], ['Annen nasıl?', 'İyi, selamı var', 'Aleyküm selam, benim için öp'], ['Yeni ayakkabı mı aldın? 👟', 'Evet, indirimdeydi', 'Çok yakışmış!'], ['Bugün çok yoruldum', 'Biraz otur dinlen', 'Haklısın, bir çay içeyim 🫖'],
  ['Kayboldum galiba', 'Nereye gidecektin?', 'Hastaneye', 'Düz git, sağa dön, Hat 1 otobüsü de gider 🚌'], ['Dün gece kayan yıldız gördüm 🌠', 'Dilek tuttun mu?', 'Tuttum ama söylemem 😉'], ['Şu köpek senin mi? 🐶', 'Evet, adı Pamuk', 'Çok tatlıymış, sevebilir miyim?', 'Tabii, çok uysaldır'], ['Bugün çok güzel giyinmişsin', 'Teşekkür ederim, düğüne gidiyorum 💍', 'İyi eğlenceler!'],
  ['Bilmece: Ağzı var dili yok, ne?', 'Hmm… mektup mu?', 'Hayır, kapı! 😄', 'Ah, hiç aklıma gelmedi!'], ['Yarın toplantı kaçta?', 'Saat onda', 'Tamam, kahveleri ben getiririm ☕'], ['Hiç dağa tırmandın mı? 🏔️', 'Bir kere, çok zordu', 'Ben de denemek istiyorum'], ['Ne dinliyorsun? 🎧', 'Yeni çıkan bir şarkı', 'Bana da atar mısın?', 'Hemen atıyorum!']];
const NAMES = ['Ayşe', 'Mehmet', 'Zeynep', 'Can', 'Elif', 'Emre', 'Defne', 'Mert', 'Selin', 'Burak', 'Ece', 'Ali'];

/* ---------- 💭 baloncuklar (şehir dışındakiler için; şehir halkı oyunun kendi baloncuğunu kullanır) ---------- */
const BUB = [];
function bubble(anchor, text, dur, h) {
  let b = BUB.find(x => !x.on); if (!b) { if (BUB.length >= 8) b = BUB.reduce((a, c) => a.t < c.t ? a : c); else { const c = document.createElement('canvas'); c.width = 512; c.height = 100; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.renderOrder = 20; s.visible = false; G.scene.add(s); b = { c, s, on: false, t: 0 }; BUB.push(b); } }
  const g = b.c.getContext('2d'); g.clearRect(0, 0, 512, 100); g.font = 'bold 30px system-ui, sans-serif'; const w = Math.min(500, g.measureText(text).width + 40);
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect((512 - w) / 2, 8, w, 64, 24); g.fill(); g.beginPath(); g.moveTo(244, 70); g.lineTo(256, 94); g.lineTo(268, 70); g.fill();
  g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 41, 480); b.s.material.map.needsUpdate = true;
  b.on = true; b.a = anchor; b.t = dur; b.h = h; b.s.visible = true;
}
function bubTick(dt) { for (const b of BUB) { if (!b.on) continue; b.t -= dt; if (b.t <= 0 || !visible(b.a)) { b.on = false; b.s.visible = false; continue; } b.a.getWorldPosition(V1); b.s.position.set(V1.x, V1.y + b.h, V1.z); const sc = Math.max(1, b.h / 2.4); b.s.scale.set(3.6 * sc, .7 * sc, 1); } }

/* ---------- 🧍 konuşmacılar: oyundaki tüm çöp adamlar ---------- */
const SB = { t: 2, rt: 0, recent: [], conv: [], greetT: 0, giantT: 0 };
let kentMap = null, kentN = -1;
function visible(o) { let p = o; while (p) { if (!p.visible) return false; if (p === G.scene) return true; p = p.parent; } return false; }
function speakers() {
  const L = G.STK || [], P = G.player.position, out = []; if (window.__kent && __kent.K && __kent.K.npcs && __kent.K.npcs.length !== kentN) { kentN = __kent.K.npcs.length; kentMap = new Map(__kent.K.npcs.map(n => [n.r, n])); }
  for (const r of L) { if (r.noRtx || r.noTalk || !r.stick) continue; const a = r.stick.parent; if (!a || !visible(a)) continue; let p = a, mine = false; while (p) { if (p === G.player) { mine = true; break; } p = p.parent; } if (mine) continue; if (r.bodyMat && r.bodyMat.transparent) continue;
    a.getWorldPosition(V1); const d = Math.hypot(V1.x - P.x, V1.z - P.z); if (d > 32 || Math.abs(V1.y - P.y) > 12) continue; r.stick.getWorldScale(V2); if (V2.x > 2.5) continue;
    const n = a.userData && a.userData.actor || null; out.push({ r, a, n, d, p: V1.clone(), kid: !!(n && (n.isKid || n.kid)) || V2.x < .85, city: !!(n && n.city), kn: kentMap && kentMap.get(r), h: 2.35 * V2.x }); }
  return out;
}
const busy = sp => (sp.r.talkT || 0) > G.elapsed;
const hourNow = () => (G.DAY && G.DAY.t != null ? G.DAY.t : 12);
function fill(t, sp) { const h = hourNow(); return t.replace('{saat}', String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0')).replace('{ad}', (sp && sp.n && sp.n.name) || pick(NAMES)); }
function fresh(pool) { for (let i = 0; i < 6; i++) { const t = pick(pool); if (!SB.recent.includes(t)) return t; } return pick(pool); }
function lineFor(sp) {
  const pools = [], n = sp.n, key = G.curKey, h = hourNow(), W = G.WX && G.WX.cur, col = sp.r.bodyMat && sp.r.bodyMat.color.getHex();
  if (key === 'royale' && !n) return fresh(AREA.royale);
  if (sp.kn && POSE[sp.kn.pose]) pools.push([POSE[sp.kn.pose], 5]);
  if (sp.kid) pools.push([KID, 6]);
  const role = n && n.role || (col === 0xff6d00 || col === 0xf97316 ? 'sweeper' : col === 0x212121 ? 'waiter' : null); if (role && ROLE[role]) pools.push([ROLE[role], 3]);
  if (AREA[key]) pools.push([AREA[key], 3]);
  pools.push([h >= 5 && h < 11 ? TIME.morning : h < 15 ? TIME.noon : h < 21 ? TIME.evening : TIME.night, 1.2]);
  if (W && WEATHER[W]) pools.push([WEATHER[W], 3]);
  pools.push([GEN, 4]);
  let tot = 0; for (const p of pools) tot += p[1]; let x = Math.random() * tot; for (const p of pools) { x -= p[1]; if (x <= 0) return fresh(p[0]); } return fresh(GEN);
}
function voiceOf(sp) { const k = sp.n || sp.r; if (k.voice) return k.voice; const id = (SB.vid = (SB.vid || 0) + 1), q = hash(id * 7 + 3), fem = k.girl != null ? !!k.girl : hash(id * 13) < .5; k.voice = { pitch: sp.kid ? 1.7 + q * .2 : fem ? 1.25 + q * .3 : .7 + q * .25, rate: sp.kid ? 1.15 : .98 + q * .14 }; return k.voice; }
function say(sp, text, dur = 2.8) {
  if (!text) return; text = adT(fill(text, sp)); SB.recent.push(text); if (SB.recent.length > 40) SB.recent.shift(); sp.r.talkT = G.elapsed + dur + 1.5;
  if (sp.city && sp.n && G.curKey === 'city' && G.CITY && G.CITY.built) { try { G.cySay(sp.n, text, dur); } catch (e) {} return; }   // şehir baloncuğu + ses (oyun kancası)
  bubble(sp.a, text, dur, sp.h);   // 🔇 eskiden baloncuğu olmayanlar sessiz kalır (yalnızca yazı) · 😂 gülünce kahkaha sesi
  if (/ha(ha)+|hah|😂|🤣|😆/i.test(text)) try { G.play('laugh', { gain: Math.max(.12, .5 - (sp.d || 0) / 60), gap: .8 }); } catch (e) {}
}

/* ---------- ⏱️ her kare ---------- */
function tick(dt) {
  if (!G.started || !dt) return; bubTick(dt); const P = G.player.position, vel = G.vel, sp0 = Math.hypot(vel.x, vel.z);
  // karşılıklı sohbetler
  for (let i = SB.conv.length - 1; i >= 0; i--) { const c = SB.conv[i]; c.t -= dt; if (c.t > 0) continue; if (!visible(c.A.a) || !visible(c.B.a) || c.i >= c.L.length) { SB.conv.splice(i, 1); continue; } const s = c.i % 2 ? c.B : c.A; s.d = s.a.getWorldPosition(V1).distanceTo(P); say(s, c.L[c.i], 2.8); c.i++; c.t = 3.1; }
  SB.rt -= dt; if (SB.rt > 0) return; SB.rt = .35; const S = speakers(); if (!S.length) return; S.sort((a, b) => a.d - b.d);
  // 👋 selam / 🏃 koşma uyarısı / 🦖 dev
  const nb = S[0]; SB.greetT -= .35; SB.giantT -= .35;
  if (G.giant && SB.giantT <= 0 && G.curKey !== 'city') { SB.giantT = R(2.5, 4); const c = S.filter(s => !busy(s)); if (c.length) say(pick(c), fresh(GIANT), 2.4); }
  else if (!G.giant && nb.d < (sp0 > 6.5 ? 2.4 : 2.6) && !busy(nb) && SB.greetT <= 0 && (!nb.r.grT || G.elapsed - nb.r.grT > 40)) { nb.r.grT = G.elapsed; SB.greetT = 2.5; say(nb, fresh(sp0 > 6.5 ? RUN : GREET), 2.4); }
  SB.t -= .35; if (SB.t > 0) return; SB.t = R(2.6, 5.5) * (S.length > 12 ? .8 : 1);
  // 💬 iki kişi yan yanaysa sohbet başlasın
  if (SB.conv.length < 2 && Math.random() < .45) { for (let i = 0; i < S.length && i < 20; i++) for (let j = i + 1; j < S.length && j < 20; j++) { const a = S[i], b = S[j]; if (busy(a) || busy(b) || a.d > 22 || a.p.distanceTo(b.p) > 4.2) continue; const L = pick(CONV); SB.conv.push({ A: a, B: b, L, i: 0, t: 0 }); a.r.talkT = b.r.talkT = G.elapsed + L.length * 3.2 + 2; return; } }
  // 🗨️ tek kişi (şehir halkının kendi konuşması var, onlara daha seyrek)
  const C = S.filter(s => !busy(s) && s.d < 24 && (!s.city || Math.random() < .25)); if (C.length) { const s1 = pick(C.slice(0, 8)); say(s1, lineFor(s1), 2.8); }
}
(window.__sx = window.__sx || []).push({ tick: (dt) => { try { tick(dt); } catch (e) { console.warn('sohbet', e); } } });
window.__sohbet = { speakers, tick, line: n => adT(fill(lineFor({ n, r: n.rig || {}, kid: !!n.isKid, city: true }), { n })), role: n => ROLE[n.role] ? adT(fresh(ROLE[n.role])) : null, say, SB, CONV, GEN, POOLS: { GEN, TIME, WEATHER, GREET, RUN, GIANT, KID, ROLE, POSE, AREA, CONV } };
})(window.__sftG);

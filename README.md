# S.F.T

Oyunu oyna: https://buketkbrn-pixel.github.io/sft-oyun/

Telefonda ön kamerayla elle oynama ve 360° VR 3 bu adreste çalışır.

Anime kız "Mita" modeli: "Mita Ashley - Anime girl - 3d stylized tpose" © lawlietrecluze (Sketchfab), CC BY 4.0 — oyun için küçültüldü ve iskelet takıldı.

Harita oluşturucu (durdurma menüsü → 🗺️ Harita oluştur) ayrı dosyadadır: `maker.js`. index.html onu yükler; oyunun içindeki değişkenlere `window.__sftG` tablosu (G) üzerinden erişir.

Harita oluşturma sadece admindir. Yayınlanan haritalar durdurma menüsü → 🏪 Harita Mağazası'nda görünür; açınca ağdan gelir, "🚪 Git" ile girilip oynanır (cihaza indirilmez). Herkese açık mağaza bu deponun `maps` dalında durur: `index.json` (başlık, açıklama, sahip, sürüm) ve `m/<id>.json` (harita). Admin oyunun içinden yayınlar (Mağaza → 📤 Yayınladıklarım → GitHub bağla; sadece bu depoya "Contents: Read and write" izni olan bir anahtar yeter, anahtar sadece o cihazda kalır).

Yarış (maceracı → 🏎️ Yarış, Işınla menüsü ya da admin → 🏎️ Yarış) ayrı dosyadadır: `race.js`. Bütün arabalar aynı hızda; drift, nitro, ✦ güç kutuları ve her arabanın kendi özel gücü var. Çok oyunculu odada herkes aynı yarışta, botları oda sahibi yönetir. Battle royale de odada ortaktır.

Battle royale'de takım: düşen arkadaşını V ile kaldır (4 sn yanında dur), Z ile işaret koy, G ile elindekini bırak (takım görür). Harita oluşturucuda 🧩 Bulmaca: renk = kanal; buton, basınç plakası, zamanlayıcı → kanal kapısı, ışık köprüsü, alev ızgarası, lamba; renkli anahtar → kilitli kapı; itilebilir kutu.

🟦 Blok Salonları (durdurma menüsü → 🟦 Blok Salonları; başka yerden gidilmez) ayrı dosyadadır: `blok.js`. 9×9 odalı (360 m × 360 m), kapalı, renkli bloklu kocaman bir harita: pastel koridorlar, parkur odaları, sütun ormanı, havuz, top havuzu, trambolin salonu, labirent, küp tepeleri, tırmanış duvarları, halka parkuru, iki yüksek kule, iki zeplin salonu ve iki dev meydan. İnsan yok; parkur yapan çöp adam botları takla atar. Girince ağ atıcı takılır.

Ağ atıcı: duvarda yana koşunca tek elle çapraz ve hızlı koşarsın; duvarda Boşluk ile duvardan duvara takla, yana paralel sıçrama, yukarı koşarken takla + yana atlama; kenarlara tutunma (A/D: kay, ileri: tırman); T: 🌪️ ağ fırtınası (ağları saç, takla at, uzuvların ağlara bağlanır, ağ duvarı olursun).

Telefonda ağ atıcı düğmeleri doğrudan ekrandadır: 🪝 Kanca (kendini çek), 🕸️ Tutun (sallan), 🏹 Sapan, 🙃 Asıl, 🧲 Çek, 🌪️ Fırtına, 🦸 BRK. Duvarda W: yukarı, A/D: ekrana göre duvar boyunca. Tekrar izleme durdurma menüsündedir. Açılış müziği yalnızca introda çalar.

🦍 Goril (Ayarlar → 🧸 Karakter → 🦍 Goril) ayrı dosyadadır: `goril.js`. Bacakla değil kollarla hareket edilir: eller yere / duvara değince tutunur, tutunan eli itince gövde ters yöne gider (yere bastırıp geri çek: ileri · iki elle bastır-bırak: zıpla · duvarda aşağı çek: tırman). 📷 Kamerayla oyna: beden izleme (MediaPipe Pose, `models/pose_landmarker_lite.task`; kollar omza göre ölçülür, başını eğerek dönülür, iki kolu birden aşağı vurarak zıplanır), çok yakınsan el izleme (`models/hand_landmarker.task`), o da yoksa hareket algılama; görüntü cihazda kalır. Kamera yoksa W A S D / joystick ile eller kendiliğinden vurup çeker; fare tuşu basılıyken o el fareyle oynar. Görünüş özgün: çöp adam tarzı, uzun kollu goril.

🤝 Kanka sohbeti ayrı dosyadadır: `kanka.js`. Durdurma menüsünden 🤝 Arkadaş ekleyince solda 💬 düğmesi çıkar (bilgisayarda Enter). Kankana yazdığını yapar: gel, takip et, bekle, şuraya git (baktığın yer / ileri / sağ…), dans et, uç, in, koş, takla at, otur, uyu, sarıl, beşlik çak, top oyna, canavarlarla dövüş (yalnızca canavar ve uzaylılar). 30'dan fazla eşya alıp kullanır: kılıç, sopa, fener, şemsiye, balon, top, gitar, davul, trompet, çiçek, oyuncak ayı, dondurma, pizza, simit, çay, kahve, kamera, havai fişek, sihirli değnek, baloncuk, hediye, konfeti, kaykay, uçurtma, kitap, süpürge, şapka, taç, gözlük; "bana ver", "at", "bırak" de. Sandık, kaya, ağaç, çalı ve lamba direğini kaldırıp taşır, topu getirir. Claude içinde açıldığında 🧠 gerçek yapay zekâ ile konuşur; sitede ve indirilen dosyada ⚡ hızlı mod Türkçe / İngilizce anahtar kelimelerle anlar. Okulda ve kampüste kılıç / sopa yoktur.

🦴 Karakter stüdyosu ayrı dosyadadır: `iskelet.js` (Ayarlar → 🧍 Vücut ve gözler). Kemik boyları (üst kol, ön kol, uyluk, baldır, gövde, boyun, omuz ve kalça genişliği), 🩻 iskeleti göster, duruş (kollar, dirsek, diz, eğilme, kafa, bacak açıklığı, omuz), 25 yürüyüş stili (havalı, robot, zıpzıp, sinsi, zombi, asker, podyum, kovboy, ninja, neşeli, yorgun, penguen, dede, kahraman, dansçı, kukla, ayı, uzaylı, ay yürüyüşü, karateci, buz pateni, tavuk, sumocu, yengeç), adım boyu / kol sallama / zıplama / hız / kafa ve kalça sallama, 21 bekleme hareketi (dans, yoga, asker selamı, alkış, kafa kaşıma, esneme, düşünür, hava gitarı, sevinç, uyuklama, utangaç…), 🎭 ekstralar (kedi / tavşan / ayı / fare / elf kulağı, kedi / tilki / şeytan / dinozor / ponpon kuyruk, şeytan boynuzu / tek boynuz / geyik boynuzu / anten / hale, palyaço / uzun / domuz burnu / bıyık, gülen / kızgın / şaşkın / üzgün / gözlüklü / dil çıkaran yüz, göbek) ve 26 hazır karakter. Kankan da aynı iskelet ve stille hareket eder.

🚇 Şehir ekleri ayrı dosyadadır: `kentek.js`. Yol ortasındaki cam köşklerden merdivenle inilen yer altı metrosu (3 istasyon, iki hat, peron kapıları, V ile bin / in), üst köprü yön tabelaları, sokak adı levhaları, hız / dur / yaya / metro levhaları, yerde şerit okları, göbekli kavşaklar, inşaatı süren binalar (beton iskelet, iskele, dönen vinç, çit, mikser), uydurma şirketlerin çatı logoları, her sokakta farklı renkte ağaçlar ve yeni yerler: botanik bahçesi, spor ve oyun parkı, benzinlik ve itfaiye, pazar yeri ve saat kulesi, TV kulesi ve şehir müzesi.

👽 Uzaylılar artık varsayılan olarak gelmez: Ayarlar → 👽 Uzaylılar → "Uzaylılar gelsin" açılınca şehir istilası ve gece UFO'su başlar.

🌐 Kankayı sitede de gerçek yapay zekâyla (ChatGPT) konuşturmak için: `kanka-worker.js` dosyasını Cloudflare Worker olarak kur, OpenAI API anahtarını Worker'a `OPENAI_API_KEY` adlı Secret olarak ekle (anahtar asla koda yazılmaz). Sonra oyunda kanka sohbetindeki ⚙️ düğmesine Worker adresini (…workers.dev/kanka) yapıştırıp 💾 ile kaydet. Sohbet başlığında 🌐 ChatGPT yazar; Worker'a ulaşılamazsa ⚡ hızlı mod devreye girer. Claude içinde açıldığında 🧠 Claude kullanılır.

💻 Cihazda yapay zekâ (anahtarsız, ücretsiz): kanka sohbetinde ⚙️ → 💻 bölümünden bir model seç (⚡ Gemma 3 1B ~0,7 GB · 🧠 Qwen 2.5 1.5B ~1 GB · 🚀 Gemma 4 E2B ~3 GB). Açık model WebLLM ile tarayıcıda, cihazın ekran kartında (WebGPU) çalışır; ilk seferde indirilir, sonra önbellekten açılır ve internetsiz çalışır. Sıra: Claude içinde 🧠 Claude → 💻 cihazdaki model → 🌐 ChatGPT (Worker) → ⚡ hızlı mod.

🚨 Polis, hapis ve ün ayrı dosyadadır: `polis.js` (Ayarlar → 👮 Polis ile kapatılabilir). Şehirde suç işleyince (kavga, araba çalma, dev olup yıkma…) ⭐ aranırsın; yıldız arttıkça daha çok polis, sirenli polis arabası ve projektörlü helikopter gelir. Polis asla vurmaz: yanına gelince yakalanma çubuğu dolar, kaçarsan ve gözden kaybolursan (uzaklaş, metroya in) yıldızlar düşer. Yakalanınca büyük bir tutuklama sahnesi döner (eller yukarı, kelepçe, polis arabası, karakol, sabıka fotoğrafı; Space ile geçilir) ve seçersin: ⛓️ hapis yat (ranzada uyuyarak hızlandırılabilir, bitince temiz sayfa) ya da 🔥 isyan et: kapılar açılır, gardiyanlardan (sadece yakalarlar; yakalarsa hücreye geri, süre artar) ve avludaki projektörden kaçıp batı duvarındaki havalandırmadan sürünerek sokaktaki rögar kapağından çıkarsın — polis yine arar. Karakolun önünde V ile teslim de olabilirsin. Hapishane karakolun altında, yer altındadır. 🌟 Ün: olağandışı şeyler (gökdelenin tepesi, yüksekten atlama, şehrin üstünde uçmak, dev olmak, meka, kozmik küre, ağla sallanmak, canlı yayında kovalamaca, polisi atlatmak, firar…) takipçi kazandırır; 1B, 10B, 100B, 1M ve 10M takipçide unvanın yükselir.

🤖 Mekalar (`meka.js`): Mia ve Meta mekası artık devin güç menüsündeki her şeyi yapar (U ya da 🦖 Güçler): kükreme (T), alkış şoku (J), ateş nefesi (B), deprem (K), dev sıçrama (N), tepinme, yumruk, süper güç, otur / dans / kas göster / gül / bağır, burger-pizza-dondurma ye (1/2/3), büyü / küçül (+/−). İnsanlara ve hayvanlara zarar vermez, insanları tutmaz. Ayrıca Mia ile aynı güçlere sahip karakterler meka olarak eklendi: 🕴️ Çöp adam, 🗿 Sigma, 🎀 Anime kız, 🌙 Luna, 🖤 Mita, 🧢 Çocuk, 🧩 Kendi karakterin.

📱 Telefon ve SFTgram (`sosyal.js`, U tuşu ya da 📱): Şehirde olağanüstü bir şey yapınca (dev, uçmak, meka, kozmik küre, ağla sallanmak, SpiderBRK, ultra mod, gökdelen tepesi, polis kovalamacası, uzaylı savaşı) yakındaki insanlar telefonlarını kaldırıp oyundan gerçek fotoğrafını çeker ve seni etiketleyerek paylaşır; kimse yakında değilse haber helikopteri çeker. Ünlüysen sokakta tanıyıp foto çekerler. İnsanlar kendi şeylerini de paylaşır (yemek, kedi, köpek, gün batımı, caps, spor, sanat, konser, araba, bitki ve şehirden gerçek kareler). Beğen (çift dokunma da olur), yorum yaz, yanıtla, paylaş, kaydet; profillere, #etiketlere, Keşfet'e, Gündem'e ve hikâyelere gir, takip et. Ünlendikçe yorumlarına verilen tepki büyür (sevinç çığlıkları, imza isteyenler, beğeni yağmuru, haberlere çıkmak). 📷 Kamera ile gördüğünü ya da selfie çekip filtreyle paylaşırsın; beğeniler zamanla gelir, takipçin artar. 📰 Olaylar artık ekrana mesaj olarak düşmez; telefonda Haberler'de kategorilere ayrılmış olarak okunur (Ayarlar'dan eski haber şeridi açılabilir). 💬 Mesajlar: hayranlar, reklam teklifleri (kabul edince 🪙), polisten nazik bir davet. Firar edince polis seni "Aranıyor" afişinde etiketler. Hepsi sessizce gelir; telefonda küçük bir rozet görünür. Telefona bakarken karakterin elinde telefonla durur.

🎮 Mekalarda VR modları (M tuşu ya da 🦖 Güçler): 🎮 VR el (kokpitten baktığın / dokunduğun yere el uzanır; araba, kaya, enkaz tutar, tutarken başka yere dokununca oraya bırakır, ✊ yumrukla binaya vurur, zeminden kaya söker, binadan kat parçası koparır; 1/2/3 sol / sağ / iki el, Z yumruk, Q fırlat, F bırak, tekerlek uzanma; uzaksa meka oraya yürür), 🧍 VR 2 tüm vücut (4 / 5 ayak seç, dokunduğun yere basar; 7 / 8 eğil, 9 / 0 gövdeyi döndür), 🥽 VR 3 360° (telefonu çevirerek bak, dokunduğun nesne küçülür, C ortala). İnsanlara uzanmaz, insanları tutmaz.

🦶 Havada kay (Q / 🛝): kısa ileri uçan tekme — atılırken önündekilere vurur; havadayken istediğin kadar art arda (sırayla sağ / sol bacak).

🤖 Mekaya yeni güçler (🦖 Güçler menüsünde de var): 🚀 I füze yağmuru (nişanladığın yer kırmızı halkayla işaretlenir, oradaki herkes kaçar, gökten 8 füze düşer) · 🦾 Z sırttan 8 uzun robot kolu (F / sol tık: kollar uzayıp nişanladığın yere vurur, sağ tık: 8 kolun ucundan lazer) · ⚡ 4 çift güç lazeri (iki avucunu açar, şarj eder, iki avuçtan iki çok güçlü lazer; kamerayla süpürülür).
🤲 Meka seni taşısın (Admin → Mekalar ya da telefonda 🤲 Meka taşı): mekayı (yanındaki ya da yeni çağrılan) ve gideceğin yeri (baktığın yer, şehrin yerleri, bölgenin ortası, uzak rastgele bir yer) seç → ara sahne: meka diz çöküp avucunu yan tutar, avucuna girersin, avucunu yumruk gibi kapatır, diğer elinin parmaklarıyla üstüne kubbe yapar; sonra seni uçarak götürür ve yere bırakır. Yolda düşman (düşman meka, uzaylı, canavar) görürse diğer elinin avucundan güçlü lazerle vurur. Space: sahneyi geç · X: hemen in. Füze ve lazerler insanlara isabet etmez: önce herkes kaçar.

💠 Meta çok daha ayrıntılı: kollarda omuz yüzgeci, perçin yayı, yan havalandırma ızgarası, omuz feneri, tehlike şeridi, "META" seri numarası levhası, pazı panel çizgileri ve sırt kablosu, dirseklerin iki yanında dişli, ön kolda havalandırma ızgarası, LED dizisi, kayan grafikli bilgi ekranı ve kanat, bilek halkası cıvataları, elde altıgen amblem, avuç yayıcı halkası, parmak eklem halkaları ve boğum cıvataları; kol bükülünce uzayıp kısalan hidrolik pistonlar (pazı ve arka kol). Gövdede dönen reaktör halkası, göğüs ızgaraları, yaka cıvataları, sırtta itici paketi (nozullarda nabız gibi parlayan ışık), anten ve omurga kabloları, belde hareketli yan pistonlar ve kemer çantaları; bacaklarda diz ve ayak bileği pistonları, diz dişlileri, kaval sırtları, ızgaralar, LED'ler; kafada anten, kulak modülü ve tepe yüzgeci. Ayrıntılar birleştirilmiş parçalardır, oyunu yavaşlatmaz.
🦾 8 sırt kolu da ayrıntılı: zırh kovanları, yan hidrolik miller, neon halkalar, eklem diskleri, LED noktaları, üç çatallı pençe ve lazer merceği.

⤒ Şarjlı zıplama: zıplamaya dokunursan normal zıplarsın; basılı tutarsan karakterin üstünde yavaş dolan bir bar çıkar, karakter çömelir ve titrer; bar ne kadar dolarsa bırakınca o kadar yükseğe zıplarsın (en fazla normalin 5 katı yükseklik, bar üstünde kaç kat olduğu yazar).
💠 Meta bir kat daha ayrıntılı: zırhta panel dikişleri, perçin noktaları, küçük ızgaralar ve seri yazıları (kabartmalı yüzey), kaslarda karbon örgü dokusu, koltuk altında göğüsten pazıya omuz pistonu, bilek ve baldır iticileri (nabız gibi parlar), topuk itici halkaları, kalça arka iticileri, dirsek altı altıgen cıvatalar, avuç tutma pedi, boğum LED'leri, parmak ucu pedleri, yan soğutma kanatçıkları, boyun hidrolikleri, sırt paketinde "META" yazısı ve vizörde gezen tarama ışığı.

📣 Meka çağırınca sadece o gelir: senin diğer mekaların göğe uçup gider. İnince seni omzuna alır (ara sahne: önüne yürür, diz çöküp avucunu uzatır, avucunda kaldırır, omzuna geçersin · Space ile geçilir). Sürerken omzunda durursun, kamera seni ortalar.
⚔️ Saldır (5 / ⚔️ düğmesi, tüm mekalar): en yakın düşmana (düşman meka, uzaylı, canavar — insanlar asla) saldırır. Düşman yeterince küçükse ayağını üstüne getirip kaldırır ve ezer ("💥 EZİLDİ!"); büyükse yanına gidip yumruklar, ardından çift lazer atar. Araç mekalar hedefe ateş eder.
📏 Meka boy sınırı iki katı: çağırırken 320 m'ye kadar, + güçle 440 m'ye kadar.
💠 Meta çizgileri düzgün: eşit panel ızgarası ve köşe perçinleri, ince düzenli karbon örgü, daha pürüzsüz neon hatlar.

🌟 SÜPER MACERA (S.F.T HISTORY) — sinematik hikâye modu. Köyde ve şehirde 🌟 ışınlanma noktası var: yanına git, V → Baştan başla / Devam et.
  1) Çöldeki taş: karakter çölde gezer, parlayan taşı bulur; Gölge taşı elinden kapar.
  2) Biz yokken: Gölge taşı eski tapınaktaki yuvaya takar; yer yarılır, dev canavar yükselir.
  3) Pusu: yürürken canavar bizi bulur; sinematik dövüş (kaçış, yumruklar, uçan tekme, şok dalgası); karakter bir anda taramalıyı çıkarıp bitirir. Canavar spor saçar → "S.F.T HISTORY" reklam kartı → kontrol bize geçer.
  4) Bozulma: karakter S.F.T boyutları arasında kayar. Sporlar dev ağaca sarılır, Spor Ağacı peşimize düşer. 4 boyutta dövüş (Neon, Ters, Gri, Kızıl): kökler yerden fışkırır, spor topları atar. Neon Koşucu, Gri Şövalye, Kızıl Büyücü yardıma gelir.
  5) Çarpık Boyut: boyut karışımı 6 dost, 6 yardım (piksel küpleri, yankı taşları, spor yumruları, kayıp kedi, fenerler, boyut çatlağı). Uzun zaman geçer, aile oluruz.
  6) Spor taşa bulaşır → devasalar ötesi canavar (~260 m) yükselir, minik canavarlar doğurur, bizi savaş alanına ışınlar; dostlar portaldan gelir. Kızıl Büyücü orijinalleri çağırır: insanlar, canavarlar, İskelet Kral ve iskeletleri, uzaylılar ve UFO; 200 m Meta iner. Yenilmeye başlayınca Meta bizi avucuna alıp canavarın göğsündeki açıklıktan içeri fırlatır.
  7) Canavarın içi: 4 bekçiyle dövüş, taşa git → V → hızlı hızlı bas (Space / E / 💪 ÇEK!) ve taşı söküp çıkar → final. +5000 💰
  Arkada gerilim müziği (WebAudio ile anlık üretilir), ara sahneler Space / Enter / ⏭ Geç ile geçilir. Kaldığın bölüm kaydedilir. İnsanlara saldırı yok: dost insanlar yere düşer, kalkar.
🛡️ Kalkan eski hâline döndü (R basılıyken çömelme ve tam boy kalkan kaldırıldı).

🧙 Süper Macera'da orijinaller: Kızıl Büyücü artık oyuna daha önce eklediklerimizi çağırır — köylüler, Mia, Luna, Mita ve Anime Erkek, arena canavarları ve zombiler, zindandaki İskelet Kral ve iskeletleri, şehirdeki dev uzaylılar (lideriyle) ve ejderha (uçar, ateş püskürür).
🦶 Mekalara "Düşmanları ez" komutu (soldaki meka panelinde): tüm mekalar düşmanlara gider, küçükleri ayakla ezer, büyüklere yumruk + çift lazer. Düşman kalmayınca en yakın insansı meka seni başparmağı ile işaret parmağı arasında tutar, ulaşabileceği en yüksek ve düşmansız yere (çatı, tepe, ev) taşır ve bırakır (Space: geç). Tüm insansı mekalar yapabilir.
🚶 Mekadan inince meka insan gibi gezer: binalara, ağaçlara, eşyalara gider, bakar, bazen eğilip yakından inceler, oturur, dans eder; kendince yumruk / tekmeyle bina yıkar (insanlar önce kaçar, durduğun binaya dokunmaz). Paneldeki "🧱 Kendi yıkımı" ile kapatılabilir.
📏 Meka boyu iki katı: çağırırken 640 m'ye kadar, büyüme gücüyle 880 m'ye kadar (dev mekalar uzaktan kesilmez).
🛠️ Meka Atölyesi (panelde / sürerken 🛠️ / admin): mekanın 17 noktasına (kafa, göğüs, sırt, omuzlar, eller, dizler, ayaklar…) 16 temel şekil tak — küre, küp, silindir, koni, piramit, halka, kapsül, elmas, yıldız, disk, kanat, boynuz, kemer, ışık topu, diken, kalp. Her parçanın konumu, dönüşü, boyutu, en/boy/derinliği, rengi, malzemesi (metal, krom, mat, neon, cam, tel kafes) ve animasyonu (sallanma, dönme, nabız, zıplama, sarkaç, kanat çırpma, yörünge, jöle, yanıp sönme; hız + genlik) ayarlanır. Kopyala, ayna (sağ/sol), sil; hazır parçalar (boynuz, kanat, taç, hale, kuyruk…), rastgele süs. Meka ayarları: füze boyu, füze sayısı, lazer kalınlığı, gövde / neon / göz rengi. Tasarım o meka türünün hepsine uygulanır ve kaydedilir. Kamera mekanın etrafında döner (sürükle, tekerlek / iki parmak).

💠 Meta 3. ayrıntı katı (17.80, örnek görsellerden): omuzluklarda turuncu ışıklı yan diskler, katman halkası, üst kabuk ve yarıklar · yüksek yaka (10 plaka + ışık çizgileri), V açıklıklı ön yaka, boğazda ışık çizgileri · köprücükte ışıklı podlar ve turuncu /// izleri, katmanlı göğüs zırhı (ortası açık, çekirdek görünür), alt kaburga plakaları · kafada kulak kanatları (turuncu uçlu), şakak plakaları · dirseklerde camgöbeği eklem halkaları ve açık miller, eldivenlerde kalkık zırh, turuncu ışık ve şevronlar, ön kol hortumları · kalçada ışıklı yan podlar · uylukta dikey "META-01" yazısı, III izleri, dış uzun plaka, "SFT ◆ MK" etiketi, arka hortum · dizde koruma plakası, turuncu kapak ışıkları, siyah eklem milleri · kavalda bölüm yarıkları ve şevronlar · çizmede bilek manşeti, yan ışık halkası, topuk mahmuzu, burun plakası · sırtta hortumlar.
🗡️ Meta katanası: sol belinde kınlı katana durur. 🦖 Güçler → 🗡️ Katana (ya da 6) ile sağ eliyle çeker / kına koyar; kılıç eldeyken F (👊 Yumruk) yumruk yerine kesik atar (3'lü seri: yukarıdan çapraz, yatay, aşağıdan yükselen) ve camgöbeği bir iz bırakır. Kesik yalnız düşman mekalara, canavarlara ve binalara işler; insanlar önceden kaçar. Mekadan inince kılıç kendiliğinden kınına girer.

🛡️ Zırh setleri (17.90): her insansı mekanın (Meta, Şimşek, Kurt, Kale…) giydirilebilir kendine özgü zırhları var — 🛠️ Atölye → 🛡️ Zırh seti, 🦖 Güçler → 🛡️, sürerken 🛡️ ya da yan paneldeki "🛡️ Zırh değiştir". 💠 Kendi zırhı (Meta'nın varsayılanı: kask sırtı, kaş/yanak koruması, omuz lamları, uyluk etekleri, kol bıçakları, baldır kabuğu, sırt kanatçıkları) · 🏯 Samuray (kabuto + hilal tuğ, şikoro, büyük sode, dō, kusazuri, suneate, sırtta sallanan sancak) · 🛡️ Şövalye (tüylü miğfer, yuvarlak omuzluk, göğüs zırhı, bacaklarla açılan arma örtüsü, dirseklik, dizlik) · 🪖 Ağır muhafız (kutu miğfer, dev omuz kalkanları, sırt füze bölmesi, sol kol kalkanı) · 👼 Melek (dönen hale, çırpan tüylü kanatlar, yaprak plakalar) · 🥷 Gölge ninja (başlık + maske, uçuşan atkı, kol bıçakları, sırtta yıldız) · 🐉 Ejderha (kıvrık boynuzlar, pullar, dikenler, pençeler, sallanan kuyruk) · ⬜ Sade. Seçim o meka türüne kaydedilir; renk ayarları Atölye'den değişmeye devam eder.
🎥 Meka kamera türleri (8 ya da 🎥): normal · 🦅 kuş bakışı · 🔄 360° dönen · 🦶 ayak kamerası · ⬆️ alttan · 👁️ kokpit (içeriden; pano, ekranlar, kollar ve hologram nişangâh görünür).
🎬 Sinematik ezme: ⚔️ Saldır ya da 🦶 Düşmanları ez ile küçük düşman ezilirken kamera kendiliğinden değişir — ayak kalkarken düşmanın yanından alttan yukarı, iniş anında kuş bakışı + ağır çekim, ardından 360° dönüş. 🦖 Güçler → 🎬 ile kapatılabilir. Yalnız düşman mekalar / canavarlar / uzaylılar ezilir; insanlar önceden kaçar.
🐊 Sürünme modu (7 ya da 🐊): meka dirsekleri üstünde yere yatar, kollarını sırayla öne atarak yavaş ve sessiz ilerler (adım sarsıntısı yok, önündeki insanlar kenara çekilir); tekrar basınca ayağa kalkar.
🚪 İçeri gir / omza çık (9 ya da 🚪): omzundayken göğüs kapağı açılır, karakter kokpite girer ve kamera kokpite geçer; tekrar basınca kokpitten çıkıp omza tırmanır.
👥 Dostlar omza (0, 👥 ya da yan panel): kankan ve yakındaki arkadaşların (önce arkadaş grubun, sonra yakındaki yetişkinler — çocuklar değil) mekanın ayağına yürür, ışık asansörüyle omuzlardaki güvenlik barlı koltuklara çıkar ve otururlar; meka uçarken, saldırırken, koşarken ya da sürünürken etraflarında koruyucu kalkan belirir. Tekrar basınca ışık asansörüyle yere inerler; bölge değişince ya da meka gidince güvenle yere bırakılırlar.

🛋️ Gerçek kokpit odası (18.00): insansı mekaya binince (E ile kolundan çıkarak ya da omuzdan 9 / 🚪 ile göğüs kapağından) artık mekanın içinde gezilebilir bir oda var. Pilot koltuğunda oturup ön camdan (mekanın gözünden canlı görüntü) sürersin; 8 / 🎥 ile diğer kamera türlerine geçebilirsin. X ya da 🪑 Kalk: koltuktan kalkarsın, meka içinde kimse yokmuş gibi otomatiğe geçer (gezer, düşmanlarla dövüşür) ve sen odada yürürsün. Odada E ile (telefonda alttaki düğmeye dokun): 🪑 pilot koltuğuna otur (tekrar sür) · 🛋️ ek koltuklar (otur / kalk) · 📺 televizyon (kanallar: mekanın 360° canlı görüntüsü, kuş bakışı, SFT Haber, Gölge Meta kamerası) · 🖥️ sunucu bilgisayarları (yanıp sönen ışıklar, sistem durumu) · 🥤 içecek makinesi (kola, meyve suyu, limonata, buzlu çay, enerji içeceği, maden suyu — kutu düşer, can tazelenir) · 🚪 kapı: mekadan in (ya da X).
🌗 Gölge Meta (yalnız Meta'nın kokpitinde): arkadaki hologram masalı kontrol yerine oturunca gerçek Meta'nın yanında mavi-pembe karışık, parlayan bir hologram kopyası belirir ve onu sen yönetirsin (yürür, uçar, saldırır, katana kullanır; hasar almaz). Gerçek Meta bu sırada otomatikte seni takip eder. X: kontrol yerinden kalkınca gölge yavaşça söner ve sen kokpite dönersin.

✨ Süper Meta birleşmesi (18.10): Meta'yı sürerken ✨ Birleş (ya da 🦖 Güçler → ✨) — yanında mavi-pembe Gölge Meta belirir (kokpitteki 🌗 kontrol yerinden gölgeyi yönetiyorsan doğrudan o katılır). Sinematik sahne: ikisi birbirine döner, ışık kıvılcımları saçarak sarmal çizip havaya yükselir, ortada çarpışıp beyaz bir patlamayla birleşir ve "SÜPER META" ortaya çıkar (Space / dokun: geç). 45 saniye boyunca: %30 daha büyük, cam gibi mavi-pembe ışık kanatları (uçarken çırpar, kıvılcım izi bırakır), mavi (aşağı) → pembe (yukarı) aura kabuğu, dönen ışık halkaları, başında ışık tacı, beyaz parlayan gözler · 1,8× hızlı uçuş · 4 kat dayanıklı · süper mod gücü sürekli açık · lazer 2,4× kalın ve mavi-pembe yanıp söner · katana ışık kılıcına dönüşür (1,6× uzun). 🌟 R / 💥 Süper: Süper Nova — kollarını kavuşturup güç toplar (insanlar o sırada kaçar), sonra kollarını açıp dev mavi-pembe şok küresi ve halkalar saçar; yalnız düşman mekalara / canavarlara / uzaylılara işler (8 sn dolum). Süre bitince ya da tekrar ✨'e basınca Gölge Meta ayrılıp söner, Meta eski haline döner; birleşme 60 sn sonra yeniden hazır. Üstte süre çubuğu görünür.

🏫 SFT Middle School (18.20, okul.js): köydeki 🏫 OKUL ışınlama halkasından ya da ⏸️ menü → 🌀 Işınla → 🏫 Okul ile gidilen ayrıntılı bir Amerikan ortaokulu. Bina: koridor, dolaplar (senin dolabın #107), panolar, su sebilleri; 4 sınıf (matematik, fen laboratuvarı, resim atölyesi, tarih/müzik) — sıralar, defterler, kalemlikler, suluklar, çantalar, tahta (öğretmen yazar), pencereler, harita, bayrak; kafeterya, kütüphane, spor salonu (potalar, tribün), müdür odası, idare (sekreter), öğretmenler odası, lobi (kupa dolabı). Bahçe: dalgalanan bayrak, basketbol sahası, çiçek tarhları, banklar, piknik masaları, okul otobüsleri. Öğrenciler ve öğretmenler 3D insan modelleri (18.21, okul3d.js — Quaternius "Ultimate Animated Character Pack", CC0): 5 farklı öğrenci modeli, her öğrencide farklı tişört, pantolon, ten ve saç rengi; öğretmenler rolüne göre (takım elbise, laboratuvar önlüğü, şapkalı klasik, iş kıyafeti). Yürür, koşar, sıraya oturur, zıplar, partide dans eder; derste parmak kaldırır, uyuklar, resim yapar, yemek yer. ⚙️ Okul ayarları → 🧍 Karakterler: 3D insanlar / çöp adamlar (yüklenemezse çöp adamlar kalır). Zil düzeni: ders → teneffüs → ders → öğle yemeği… Derste öğretmenler farklı şeyler yapar (tahtaya yazar, soru sorar, sınıfta gezer, anlatır, deney yapar); öğrenciler fısıldaşır, parmak kaldırır, uyuklar, resim yapar. Teneffüste top oynar, sohbet eder, dolaplara gider, zıplar, bahçeyle ilgilenirler; dedikodular dolaşır. Sen: V ile sırana otur, ✋ parmak kaldır (soruyu bilirsen +10 ⭐), 💬 fısılda, 📄 kâğıt top at, 🧍 kalk. Yanlış bir şey yapınca (koridorda koşmak, derste kalkmak, öğretmenler odasına girmek, ders kırmak) uyarı alırsın; 3 uyarı → müdür odası. Müdür Harris'le konuşma, ceza süresi; odasında eşyaları devirebilir, kaçmayı deneyebilirsin (müdür bakarsa süre uzar, kaçarsan bir öğretmen seni bulup geri getirir). Kafeteryada yemek, kütüphanede okuma, su içme, basket atma, çiçek sulama. ⚙️ Okul ayarları (sandbox): zil, ders/teneffüs süreleri, öğrenci sayısı, her sınıfın dersi, öğretmen sertliği, cezalar açık/kapalı, yangın tatbikatı, okul partisi, sürpriz sınav, hızlı gitme. Okulda dev olunmaz, silah ve sopa yok.

🦶 Dev Simülatörü (18.20, devsim.js): admin panelindeki eski 🗄️ masa düğmesinin yerinde. Dört hikâye, hepsinde dev olarak yaşarsın; insanlar hep önceden kenara çekilir, nazik dev hiçbir binayı yıkmaz. Her bölüm sinema şeritli bir girişle (⏩ Geç) başlar; üstte hedef, yön oku ve mesafe; haritada parlayan ışık sütunu; hedefe varınca kısa bir sahne oynar. İlerleme kaydedilir, biten bölümler menüden yeniden oynanabilir.
  🌄 Nazik Dev (10 bölüm, şehir): uyanış, megafonlu başkan, döner kamyonu, stadyumda uyku, köprüde sıkışan otobüs, gökdelendeki kedi, depo yangını (üfleyerek), senin festivalin, fırtınada kayalarla baraj, seçim (normal boy / dev kal).
  🏔️ Devler Vadisi (7 bölüm): dağlarla çevrili devler köyü (dev köylüler, kulübeler, nehir) — Bilge Dede, kayalarla kendi evini kurma, dev karpuz sulama, gece insanların şehrine inip Mucit Mira'yla tanışma, kuruyan nehir, dağ geçidi ve pınarı tıkayan kaya, iki dünyanın köprüsü.
  🌱 Her Gün Büyüyen Dev (6 bölüm): 3x → 6x → 14x → 28x → 50x → 85x; şehirde lanetli taş, çölde ateş taşı, sahilde su taşı, dev ormanda toprak taşı, buzulda buz taşı, şehirde sunak ve boy seçimi.
  👨‍👩‍👧 Dev Ailem (8 bölüm, yetişkin bir dev olarak): dev eve taşınma, şantiyede çelik kirişler, parkta Deniz'le tanışma, dev düğün, beşik sallama, dev oyun parkı, dev kafe, tepede gün batımı.
  Hikâye sürerken B ile dev modu kapanmaz (çıkmak için ✖ ya da 📖 → ⏹). Not: okulda boy küçültme/büyütme, öğrencilerin oyuncuyu taşıması, öğrencileri kaldırma ve tuvalet sahneleri eklenmedi.

🌐 Çok oyunculu ağ kodu 2 (18.22): karşıdaki oyuncular artık titremeden hareket eder. Her oyuncu konumunun yanında hızını da gönderir; karşı taraf aradaki zamanı bu hızla tahmin eder (yürürken karakter kendiliğinden ileri gider), küçük farklar yumuşakça kapanır. Zıplama konum akışıyla değil olay olarak gider: karşı tarafta o kişi yerel fizikle zıplar ve yere iner. Yürüme, koşma, oturma, uçma, kayma, kaykay animasyonları karşı tarafta yerel olarak oynatılır (eklem akışı sadece baş ve özel kol hareketleri için kullanılır). Gönderim 15 Hz, zıplama/iniş/dönüşte hemen. NPC'ler de hızla tahmin edilir (sunucu 0.15 sn'de bir gönderir). Arabalar, ejderha ve araçlar artık karşı tarafta da görünür. 🏫 Okul çok oyunculu bölgelere eklendi; zil, ders, yangın tatbikatı ve parti oyuncular arasında eş zamanlı.

👥 Hesapları yönet (18.22): admin → Çok oyunculu panelinin en üstünde. Herkes giriş sırasına göre listelenir; adını yazanlar adıyla, yazmayanlar "İsimsiz #n" olarak. Her satırda: 👑 Admin yap / ❌ Adminliği al, 🎮 Uzaktan kontrol, ⛔ Oyununu kapat (karşıdaki oyun durur, "Yeniden başlat" düğmesi çıkar), 🚫 At, 🎯 Seç.

👁️ Kamera arkası (18.22): her grafik ayarında (🍞 Tost dahil) kameranın arkasındaki ağaçlar, çalılar, palmiyeler, direkler, lambalar, kayalar ve süs eşyaları çizilmez; arkadaki NPC'lerin ve okul öğrencilerinin animasyonu durur (öne gelince kaldığı yerden devam eder); gölge alanı bakılan yöne kaydırılır. Şehirde düşük ayarda çizilen üçgen sayısı ~4.7M → ~1.7M. Tost makinesi modunda her 3 saniyede bir tüm sahneyi tarayıp takılma yapan döngü kaldırıldı (sadece sahne değişince taranır).

🚁 Harita turu (18.28): bir haritadan diğerine geçerken kamera o haritanın üstünde kuş gibi süzülerek bir tur atar (~5 sn), sonra karakterin arkasına iner. Dokununca veya bir tuşa basınca tur geçilir. Köy, şehir, çöl, buz, macera, royale, parkur, maker, yarış, yaşam, blok haritalarında çalışır; iç mekanlarda ve çok oyunculuda çalışmaz.

💥 Çökme ekranı (18.28): oyun çökerse (yüklenemezse, ekran kartı durursa ya da oyun döngüsü sürekli hata verirse) üstte S.F.T jeneriği (karakter + yazı), altta hata yazısı çıkar. Düğmeler: 🔄 Yeniden dene · ♻️ Sıfırla (grafiği güvenli moda alır: düşük kalite, 3D modeller kapalı; ilerleme silinmez) · ▶ Devam et. Tek seferlik küçük hatalar eskisi gibi alttaki küçük kutuda kalır.

🎒 50 özel eşya (18.29): envanterdeki yeni 50 eşya artık `esyalar.js` modülünde; her birinin kendi 3D modeli (elde ve envanter kartında),
kendi tutuşu ve kendi işi var — balta ağaç keser, olta balık tutar, kürek hazine çıkarır, dedektör öter, çekiç blok çakar,
merdivenle çatıya çıkılır, bayrağa ışınlanılır, drone kuş bakışı kamera açar, disko topu herkesi dans ettirir…
Işıklar baştan kurulan 4 ışıklık havuzdan kiralanır (oyun takılmaz). İnsanlara zarar yok; okulda eşya kullanılmaz.

🦾 Kol Fırlatıcı (18.30): iki bilek fırlatıcısı — sarı sol el, mavi sağ el (özgün tasarım). Takınca kamera yakınlaşarak
1. şahısa geçer. Sol tık sol eli, sağ tık sağ eli fırlatır (telefonda SOL / SAĞ / MOD düğmeleri). R ile üç mod:
✋ el (85 m'ye kadar tutun: yukarıdaysa sallan, alçaktaysa oraya çekil; insanı / topu kendine çek),
👊 yumruk (bas: yumruk fırlar · uzun basılı: titrer, alev alır, çok uzağa çok güçlü vurur),
🔫 silah (her elde bir tabanca · bas: tek atış · basılı: taramalı). Vurulan insanlar devrilir ya da uçar, sonra kalkar.
🕴️ Çöp adam karakterinin adı artık Men, 🗿 Sigma'nın adı artık Faruk.

🌐 Çok oyunculuda eşyalar (18.31): arkadaşının elindeki eşya (50 eşyanın hepsi) onun elinde görünür.
Kol Fırlatıcının fırlayan elleri, kabloları, alevli yumrukları ve atış izleri de görünür. Kurulan şeyler (disko topu, blok, duba,
tabela, bayrak, kamp ateşi, çadır, trambolin, dart tahtası, merdiven, çiçek, kardan adam) herkeste çıkar; sonradan gelene de
gönderilir. Arkadaşının merdiveninden tırmanabilir, trambolininde zıplayabilirsin. Kartopu ve su balonu herkeste uçar.
Kol Fırlatıcının el modunda eller havada durur: avuçlar öne dönük, parmaklar açık.

🎮 Mini oyunlar (18.32) — Durdurma menüsü → 🎮 Mini oyunlar (oyunlar.js):
🎨 Boya topu savaşı (2 dk, herkes herkese; yeni 🎨 Boya tabancası; arkadaşlar aynı bölgedeyse onlarla, yoksa 3 botla),
🚩 Bayrak kapmaca (🔵 sen + Can ↔ 🔴 Ece + Mert; 3 sayı), 🗼 Parkur kulesi (köyde 16 katlı kule; Kol Fırlatıcıyla
halkalara tutunup tırmanılır; 3 kontrol noktası, süre, rekor; bitirince arkadaşlara süren gider).
🌄 Gerçekçi görüntü (💎 Ultra / 🚀 RTX, gercek.js): hava pusu, 🎨 canlı filtre (ayarlardan aç/kapa), gerçekçi gökyüzü,
kümeli yapraklar, yumuşak gölge. ⚡ Kasma önleyici (varsayılan açık): ekranda olmayan insanlar yavaşlar, gölge ve çimen
kare hızına göre seyrekleşir, çözünürlük kendiliğinden ayarlanır.

🪨 Doğal zemin ve doğa (18.33): yol ve ev kenarlarında seyrek, düzensiz kenarlı toprak / çakıl / kaya / az kum yamaları;
köyde kayalar (büyüklerin üstüne çıkılır), devrik yosunlu kütükler, dallar, mantarlar, eğrelti otları, ağaç dibinde yaprak döküntüsü.
☀️ Fiziksel güneş parlaması: diyafram yıldızı (6 kol, renk saçılması), alçak güneşte turuncu, soluk altıgen hayaletler, göz uyumu.
📶 Sağ altta küçük FPS ve internet göstergesi. ⚙️ Yeni ayarlar: 🌄 Gerçekçilik (fiziksel güneş, göz uyumu, doğal zemin,
pus seviyesi, gerçekçi yapraklar) · ⚡ Performans (FPS sınırı, gölge, çimen, 🔋 pil tasarrufu, gösterge).

### 18.34
- ⚙️ **Manevra Teçhizatı** (yeni eşya, özgün tasarım): sırtta çift gaz tüpü, belde iki kanca makarası, iki elde kılıç. Takınca 1. şahısa geçer.
  Sol / sağ tık: sol / sağ kanca (menzil sonsuz; basılı tut: tutun) · fare tekerleği: kılıç · havada Shift: gaz (sonsuz, baktığın yöne uzun atılış) ·
  Q: ⚡ hücum (sallanma yok, dümdüz kancanın tuttuğu yere). Yerdeyken / uzaksa önce oraya uçarsın, yaklaşınca sallanmaya geçer; yukarıdan tutununca yavaşça yükselirsin.
  Telefonda SOL / SAĞ / KILIÇ / GAZ / HÜC düğmeleri. Arkadaşlar elindeki kılıçları görür.
- 🦾 **Kol Fırlatıcı**: eller sonsuz uzağa gider (uzaksa daha hızlı), tutunca attığın yöne savrulursun, uzaktaysan önce oraya uçarsın;
  tavana tutununca ağ atıcı gibi yavaşça yükselirsin; Q (telefonda HÜC): hücum modu.
- ⚔️ **Surlu Şehir + Taş Devler** (surkent.js): kare surlu, boşaltılmış şehir, saat kulesi, dev ağaçlı orman, tarlalar.
  Yosunlu kaya golemleri dolaşır; ensedeki parlayan kristali kes → taşlara ve toza dağılır, sonra yerden yenisi çıkar. Bileğini kes → diz çöker.
  Devler zarar vermez, sadece iter. Giriş: Durdurma menüsü → ⚔️ Surlu Şehir ya da 🎮 Mini oyunlar → ⚔️ Dev avı.
- index: fare tekerleği eşyaya gider (wheel kancası), surkent yükleyici + bölge / kare kancaları.

### 18.35
- ⚔️ **Kılıç** yenilendi: şövalye kılıcı yerine özgün kavisli kılıç (tek ağız, parlak ağız şeridi, yuvarlak siper + turuncu halka, sargılı kabza).
  Manevra Teçhizatının kılıçları da kavisli, turuncu el koruyuculu yeni tasarım.
- 🚫 **Çakıl yok**: çakıl taşları (çiçek arası), çakıl patikalar (artık sıkıştırılmış toprak), zemin yamalarındaki çakıl, küçük taşlar (en küçük taş 0,5 m) ve şehir çatılarındaki çakıl kaldırıldı.
- 🔫 **10 yeni silah** (silahlar.js) envanterde silahların hemen yanında: ⚡ Yıldırım Mızrağı, 🌀 Dönen Disk, ⚒️ Yerçekimi Çekici, ❄️ Buz Arbaleti, 🌪️ Hava Topu,
  🕳️ Kara Delik Bombası, 💫 Işınlanma Hançeri, 🪢 Plazma Kırbacı, 🔆 Işın Tüfeği, 🎆 Havai Fişek Atar. Her birinin sol ve sağ tık (R / telefonda mor düğme) işi farklı.
  İnsanlara zarar yok (düşer, donar, sersemler, kalkar); arena canavarları, Taş Dev ve Surlu Şehrin taş devlerine işler. Okulda silah yok. Arkadaşlar silahı ve büyük efektleri görür.
- index: fxAddItem `after` (envanterde yer), FXA: monsters / monAlive / hurtMon / bossInfo / hitBoss. surkent.js: `__devler.hit / near` (dondurma, itme, ense).

### 18.36
- 🦾 **Kol Fırlatıcı**: 3 yeni mod — 🤏 tut (uzaktakini kap, getir, fırlat; ev eşyası / kaya / sandık / top / canavar; insanı nazikçe yanına koyar),
  👏 alkış (iki el oraya uçup çarpışır, şok dalgası; basılı tut: büyür), 🚁 pervane (sol: yüksel, sağ: baktığın yöne uç).
  👊 yumruk: uzun bas alevli, daha uzun bas 💜 **mor yumruk** — vurduğu yerde ev, ağaç, çam, çalı, kaya, sandık, direk, bank, uçak, şehir binaları, Surlu Şehir evleri parçalanır
  (45–50 sn sonra yerine geri gelir), canavarlara ve Taş Deve tek atar.
- ⚡ Hücum artık **C**. **Q**: yan takla — ekran bir tur döner, ileri atılırsın; basılı tut: art arda (3 hak, yavaşça dolar). Manevra Teçhizatında da aynı.
- 🎢 Yukarı atışta ne kadar uzaktan tutunursan ip o kadar uzun, yere yakın alçaktan sallanırsın (iki eşyada da).
- 🐯 **Kol Canavarı (F)**: eller bütün vücuda yayılır — 4 ayaklı kaplan gibi gövde, 2 kol (sarı + mavi, eller onlardan atılır), kuyruk.
  4 ayakla koşar, duvara tırmanır, yükseğe zıplar; boy 0,01× (karınca) – 1000×; C: tepin · Z: çömel (zıplarsan ileri atılırsın) · tekerlek: pençe · + / −: boy · F: çık.
- 🔫 **10 gerçek gibi silah**: 🎯 Keskin Nişancı (dürbün) · 💥 Pompalı (tek kurşun) · 🔫 Hafif Makineli · 🌀 Döner Namlulu · 🤠 Altıpatlar (seken mermi, boşaltma) ·
  💣 Bombaatar (yapışkan) · 🚀 Roketatar (güdümlü, roket zıplaması) · ⚡ Raylı Tüfek (duvar deler) · 🕸️ Ağ Tabancası · 💤 Uyku İğnesi (susturucu).
- index: tekerlek kancası `false` dönerse kamera yakınlaştırma çalışır; FXS.colR / colTop (canavar boyunda çarpışma); ankBlast dışa açıldı; parçalanan şeyler kamera arkası gizleme ile geri açılmaz.

### 18.37
- 🐯 **Kol Canavarı çok ayrıntılı**: göğüs kafesi + bel + kalça (omurga iki parçada eğilir, dönüşte bükülür), karın plakaları, yarım halka kaplan çizgileri,
  yanlarda 8 eklemli el plakası (tırnaklı parmaklar, başparmak), sırtta 11 parmak diken, yan kablolar ve parlayan sarı / mavi damarlar,
  kaslı uyluk / baldır, eklem halkaları, bilek ve tırnaklı pençeler (pençe atınca tırnaklar uzar), göğüs arması, yaka halkası,
  kedi başı: burun-ağız, açılan çene ve dişler, bıyıklar, parlayan gözler (göz kırpar), kaşlar, oynayan kulaklar, parmak tepelik,
  el şeklinde omuz plakaları, kol koruyucular, 10 boğumlu kuyruk ve ucunda açılıp kapanan el.
  Hareket: koşunca gövde esner ve adım uzar, nefes alır, baş ve kollar nişana döner, iniş çöküşü + toz, tepinince kükrer (çene açılır, damarlar parlar).

### 18.38
- 🎒 **50 yeni 3D eşya** (`esyalar2.js`, envanterde Manevra Teçhizatı'ndan sonra), hepsinin işi farklı ve hepsi oyuna özgü tasarım:
  🪂 Paraşüt · 🛼 Paten · 🏮 Gaz lambası · 🫧 Köpük tabancası · 🎺 Trompet · 🎸 Elektro gitar · 🔔 El zili · 💦 Su tabancası · 🌉 Köprü kurucu · 📻 Radyo ·
  🃏 İskambil · 🏀 Basket seti · ✨ Işık kalemi · 🍉 Karpuz · 🎂 Doğum günü pastası · 🎊 Konfeti topu · 🪄 Sihirli değnek · 🔮 Kristal küre · ⛏️ Kazma · 🔧 Tamir anahtarı ·
  🎭 Tiyatro maskesi · 📢 Megafon · 🧗 Vantuz eldiveni · 🏐 Plaj topu · 🧥 Görünmezlik pelerini · ✈️ Kağıt uçak · ⚪ Hamster topu · 👟 Ay ayakkabısı · 🪔 Sihirli lamba · 🎁 Hediye kutusu ·
  🔴 Lazer işaretçi · 🥣 Mama kabı · 🗿 Heykel yapıcı · ☁️ Bulut kavanozu · 🌋 Mini yanardağ deneyi · 🍿 Patlamış mısır makinesi · 🛝 Kaydırak · 🐩 Balon hayvan · 🫖 Çaydanlık · 🏊 Şişme havuz ·
  🏖️ Kum kovası · 🧪 İksir şişeleri · 🪅 Pinyata · 🧞 Uçan halı · 🪃 Bumerang · 🐦 Kuş yemi · 📐 Lazer metre · ⏱️ Kronometre · 🫙 Ateşböceği kavanozu · 🌀 Portal çifti.
  İnsanlara zarar yok (ıslanır, kaçar, zıplar, sevinir, dans eder). Kurulan her şey ve büyük görüntüler arkadaşlarda da görünür.
- 🌐 **Çok oyunculuda her şey görünür**: Kol Canavarı, manevra kancaları ve halatlar, takla, pervane, mermi izleri, patlamalar, yıkılan yapılar,
  yeni eşyaların sürekli görüntüsü (paraşüt, halı, hamster topu, maske, pelerin, lazer noktası, ateşböcekleri, cin, iksir) ve olayları (köpük, nota, akor, konfeti, büyü, şimşek, duyuru…).
- 📶 **Düşük internet modu** (Ayarlar → Performans: Otomatik / Açık / Kapalı): durunca az, koşunca çok gönderir; değişmeyen duruş gönderilmez; köşede KB/s.
- 📱 **Android 15 görünümü** (Material 3): bütün paneller, menüler, düğmeler (basınca köşesi değişir), anahtarlar, kalın kaydırıcılar, seçim kutuları, bildirim;
  tema rengi seçilebilir (Ayarlar). Görünüm düğmesi (duraklat menüsü): Android 15 → Android 12 → Klasik.
- ⌫ **Delete / Backspace ve telefonda geri hareketi = bulunduğun yerden çık**: en üstteki pencere kapanır (✕'e basmaya gerek yok) → duraklat menüsü kapanır →
  başka bölgedeysen iki kez basınca köye dönersin → köyde duraklat menüsü açılır. Harita düzenleyicide Delete silmeye devam eder.
- 🛡️ **Akıllı kasma önleyici** (açılıp kapanabilir): kare hızı uzun süre düşükse ışık hüzmesi + parlama → yumuşak gölge + canlı filtre → gölge çözünürlüğü sırayla kısılır, düzelince geri açılır;
  yeni bölgede gölgelendiriciler önceden hazırlanır (ilk bakışta takılma olmaz).
- ✨ **Daha iyi grafik**: bilgisayarda Yüksek ayarda da canlı renk + keskinlik filtresi ve yumuşak kenarlı gölgeler.

### 18.39
- 🗺️ **10 yeni harita** (`haritalar.js`) — yalnızca **duraklat menüsü → 🌀 Işınla** listesinden gidilir:
  🏔️ Karlı Dağlar (teleferik, donmuş gölde kayma, tüten bacalı dağ evleri, kar yağışı) ·
  🌋 Volkan Adası (kara kumlu sahil, akan lav — değince fırlatır, zarar yok —, tüten krater, arada bir püskürme) ·
  🏜️ Kızıl Kanyon (katmanlı kızıl kayalar, nehir, doğal kemer, kaktüsler, yuvarlanan çalı topları, kartallar) ·
  🌲 Sisli Orman (dev kızılçamlar, eğreltiotları, parlayan mantarlar, dere + şelale, ışık huzmeleri, ateşböcekleri) ·
  🏝️ Tropik Ada (sığ turkuaz lagün, mercanlar ve balıklar, iskele, su üstü bungalovlar, tekne turu, martılar) ·
  🌾 Çiftlik (buğday / ayçiçeği tarlaları, ahır, silo, yel değirmeni, inekler / koyunlar / tavuklar, traktör turu) ·
  🌸 Japon Bahçesi (kiraz çiçekleri, koi havuzu, kırmızı köprü, torii kapıları, pagoda, taş fenerler, tapınak çanı) ·
  🏛️ Antik Harabeler (yıkık tapınak, oturulabilen taş tiyatro, heykeller, zeytinlik, servi, gelincikler, deniz) ·
  🌕 Ay Üssü (düşük yerçekimi, kraterler, gökte Dünya, kubbeler, güneş panelleri, iniş aracı, ay aracı turu) ·
  💎 Kristal Mağara (parlayan dev kristaller — dokununca çınlar —, yer altı gölü, sarkıtlar, maden vagonu turu).
  Gerçek yükseklikli arazi (yüzey dokusu + kabartma), yaprak kartlı ağaçlar, rüzgârda sallanan otlar, su, ortam sesleri; dik yamaçtan yürüyerek çıkılmaz.
- 🚀 **RTX 5000 (en yüksek grafik) çok daha gerçekçi**: film gibi ton eşleme (AgX), her yüzeyde gerçek pürüz (dünya koordinatında kabartma, renk ve parlaklık dalgalanması),
  fotoğraf gibi renk (doğal yeşiller, sıcak ışık / serin gölge, yumuşak kontrast, lens kenar kayması), daha yumuşak gölgeler.
- index: eklenti haritası kancaları (`XMAP`: zemin, giriş / çıkış, her kare, ışınlanma, etkileşim), gökyüzü kubbesi eklenti haritalarında da (`outdoor`).

### 18.40
- 🎬 **Açılış ekranı**: oyun ilk açıldığında S.F.T logosu + el sallayan çöp adam, ışık hüzmeleri ve uçuşan tozlar; **"▶ Başlamak için dokun"** →
  sonra müzikli giriş filmi oynar (✕ ile atlanır; İngilizcede "Tap to start").
- 🌐 **Çok oyunculuda her şey**: elindeki eşyanın çıkardığı her ses, parçacık patlaması ve fırlatılan her şey arkadaşların ekranında da oynar
  (yansıtma sistemi, yankı döngüsü yok, bütçeli; düşük internette tek tek kıvılcımlar gönderilmez). Yuvarlanan toplar (futbol, basket, tenis, bowling…)
  konumlarıyla canlı akar. Yeni sürekli görüntüler: kızak, zıp zıp, drone, uçurtma (+ ip), yoyo (+ ip), olta (+ şamandıra ve misina), dev köpük,
  kronometre (başının üstünde süre), paten / ay ayakkabısı (ayaklarda), vantuz (ellerde), lazer metre ölçüm çizgisi, kazmanın açtığı damarlar.
  Haritalarda: binilen teleferik / tekne / traktör / vagon / ay aracı arkadaşta hareket eder, tapınak çanı ve kristal çınlaması herkese duyulur,
  volkan püskürmeleri herkeste aynı anda olur (saat ile eşlenik).
- 🚀 **RTX 5000'e yeni gerçekçilik**: 👁️ göz uyumu (karanlık mağaraya girince yavaşça alışır, aydınlığa çıkınca kamaşır — ölçüm GPU'da, okuma yok),
  🎥 kamera dönerken hareket bulanıklığı + hızlı giderken kenar bulanıklığı, 🌧️ yağmurda yüzeyler ıslanır ve parlar, düz yerlerde su birikintileri
  (gökyüzünü yansıtır, damla halkaları), duvarlarda su izleri, kamera merceğinde kayan yağmur damlaları, ❄️ kar yağınca zemin, çim ve yapraklar yavaş yavaş
  beyazlar (durunca erir, yakında karda parıltılar), 🔭 çok uzaktaki şeyler göz gibi hafif yumuşar.

### 18.40.1
- 🎯 **Yumrukta sağ tık = hedef kilidi**: kamera en yakın düşmana döner (canavarlar, boss, zindan / uzay / şehir düşmanları, Süper Macera,
  düşman mekalar, Battle Royale botları; PvP açıksa oyuncular). Basılı tuttukça kilitli kalır, düşmanın üstünde kırmızı nişangâh döner,
  yüzün de ona döner; uzaktaysa kamera omzun üstünden bakar. Bırakınca hizalanıp serbest kalır. Yakında düşman yoksa haber verir.

### 18.41
- 🗺️ **10 haritanın görünmez duvarları 4 kat uzakta** ve harita o kadar devam ediyor (iç alan aynı, dışına yeni yerler):
  - 🏔️ Karlı Dağlar: yeni tepeler ve vadiler, 3 yeni donmuş göl (hepsinde kayılır), 2 yeni dağ köyü, karlı çam ormanları; zirveler artık en dışta.
  - 🌋 Volkan Adası: ada 3,5 kat büyük; 4 küçük cüruf konisi (buhar tüter), yeşil ovalar, kıyı palmiyeleri, orman; lav nehri yeni kıyıya kadar akar.
  - 🏜️ Kızıl Kanyon: kanyon ve dere boyunca devam eder; yaylada masa tepeler ve kuru dereler, 3 yeni doğal kemer, daha çok çalı topu ve kartal.
  - 🌲 Sisli Orman: dev ağaçlı orman, dere ve kütükler, parlayan mantarlar, ışık huzmeleri haritanın sonuna kadar.
  - 🏝️ Tropik Ada: sığ lagün 4 kat geniş (yürüyerek gezilir), 8 yeni adacık (palmiye, kulübe, şemsiye), lagün boyunca mercanlar ve balık sürüleri.
  - 🌾 Çiftlik: tarlalar sonuna kadar; 4 yeni çiftlik evi (ahır, silo, ev, inek, koyun, tavuk), 2 yeni yel değirmeni, tarla kenarında ağaç sıraları.
  - 🌸 Japon Bahçesi: 3 yeni koi göleti (fenerli), 3 küçük tapınak (torii + salon), kiraz koruları, bambu ormanı, tepeler.
  - 🏛️ Antik Harabeler: 6 yeni harabe alanı (sütun sıraları, kaideler, kapılar), zeytinlik, servi, gelincik; sahil boyunca uzar.
  - 🌕 Ay Üssü: 170 yeni krater, radyo çanaklı ikinci istasyon, düşmüş eski sonda.
  - 💎 Kristal Mağara: dev mağara; 4 yeni parlayan yer altı gölü, yüzlerce yeni kristal (çınlar), sarkıt, dikit ve sütun.
- 🌊 Kıyılarda derin suya yürünmez (sığ suda yürünür). Uzaktaki çimen / kaya / ağaç öbekleri çizilmez → büyük haritalar da akıcı.

### 18.42
- 🤖 **Botlar** (admin paneli → en üstte): en çok 200 bot, hepsi "Men" çöp adam. Üst çubukta hızlı tuşlar (+1, +10, 🫡 Beni koru, 👣, 🗑️),
  **🤖 Botlar** tuşu Bot Komuta Merkezi'ni açar.
  - 🎨 Renk ve yetenekler bir kez seçilir, bütün botlara uygulanır ve hatırlanır: 🛝 kayma, 🛡️ kalkan, 🦘 zıplama, 🕊️ uçma, 🦖 dev.
  - 📋 Bütün botlar listede görünür (no, emir, eşya, can); dokunarak seçilir, emirler seçilenlere gider (seçili yoksa hepsine).
  - 🎖️ Emirler: ⚔️ Saldır (kime? tüm düşmanlar / çok oyunculudaki oyuncular — oyunculara yalnızca PvP açıkken), 🛡️ Savun (beni / tüm müttefikler / bir oyuncu),
    🫡 Beni koru (sana saldıran her şeye saldırırlar), 👣 Takip et, ✋ Bekle, 🎒 Eşya al (bütün eşyalar; sağ el / sol el / iki el),
    📏 Sıraya gir (arkanda büyük ve eşit aralıklı sıra), 🐍 Kuyruk (4'lü sıralar halinde arkandan), 🏗️ İnşaat (yerini seçersin; Battle Royale tahtalarıyla
    🏠 ev, 🏰 kale, 🧱 sur, 🗼 kule — merdivenleriyle, üstlerine çıkılır), ❤️‍🩹 Dirilt (düşen botları ve seni kaldırırlar, kendiliğinden de yaparlar),
    🦶 Ez (dev botlar ezer; savunurken de ezerler), 📝 Özel görev (nöbet, devriye, dans, selam, kutlama, otur, antrenman, keşif ya da kendin yaz).
  - Her emirde "Başım üstüne abi!" derler (balon + ses). 🗑️ Seçili botu kaldır · 💥 Tüm botları kaldır · 🧹 Yapıları kaldır.
  - 🌐 Çok oyunculuda botlar, konuşmaları ve yapılar herkeste aynı görünür (az veriyle). Uzaktaki botlar hafif çizilir → akıcı.
  - Botlar köylülere / insanlara asla vurmaz; okulda kavga, silah ve dev yok.

### 18.42.1
- 📱 **Botlar artık admin panelinde diğerleri gibi bir bölüm**: en üstte **🤖 Botlar ▸** başlığına dokununca açılır; bütün tuşlar orada
  (ekle +1/+5/+10/+25/+50, kaldır, renk, yetenekler, bot listesi, bütün emirler ve alt seçimler — Kime? / Kimi? / Eşya / İnşaat / Özel görev, ← Geri).
  Ayrı açılan "Bot Komuta Merkezi" penceresi ve üstteki çubuk kaldırıldı (telefonda kapanmıyordu).
- 🏗️ İnşaatta yer seçerken alttaki ✅ / ↻ / ✕ tuşları dokunmatik kumandaların üstünde; ✕ deyince admin paneli geri açılır.
- 🐞 Admin aramasında, modüllerin sonradan eklediği bölümler yüzünden çıkan çökme düzeltildi.

### 18.42.2
- 🤖 **Bot sınırı 200** (Bot ekle'ye **+100** tuşu geldi; çok oyunculuda 200 bot da aynı görünür).
- 🧍 **Garipleşen botlar düzeltildi**: en yüksek grafikte (RTX) yakındaki bazı botlar takım elbiseli / iş kıyafetli gerçekçi insanlara dönüşüyordu;
  o zaman eşyaları görünmüyor, yumruk, uçma ve dans hareketleri kayboluyordu. Botlar artık hep "Men" çöp adam kalıyor.
- 🚶 Uzaktaki botlar artık donuk kaymıyor: hafif kopyaları da adım atıyor, el sallıyor, yere düşüyor. Yakın/uzak geçişinde botlar titremiyor.
- ⚡ 200 bot akıcı çalışsın diye: duran bot zemini yeniden ölçmüyor, uzaktakiler sırayla ölçüyor, uzaktakiler sahneden çıkarılıyor
  (200 botun bilgisayardaki ek yükü kare başına ~10 ms'den ~2–4 ms'ye indi).

### 18.43
- 🎥 **Video kaydı** (yeni `kayit.js`): ⏸ Durdurma menüsü → **🎥 Video kaydet** (oyun devam eder, kayıt başlar) · bilgisayarda **Ctrl'ye kısa bas** = başlat / durdur.
  Videoya yalnızca oyunun görüntüsü ve sesi girer — tuşlar, joystick, admin paneli, menüler ve mesajlar girmez. Üstte **● REC 0:12 ⏹ Durdur** göstergesi (o da kayda girmez).
  Durdurunca video doğrudan kaydedilir (MP4; tarayıcı desteklemiyorsa WebM). Claude içinde açıksa kaydetmeden önce onay sorulur. En uzun: bilgisayarda 10 dk, telefonda 6 dk.
- 📷 **Ekran görüntüsü**: ⏸ menü → **📷 Ekran görüntüsü** · bilgisayarda **Ctrl + S** (yine yalnızca oyun görüntüsü, PNG).
- 📸 **Foto modu**: **🎥 Video çek** (seçtiğin filtre ve 🎞️ sinema bantlarıyla birlikte kaydedilir) ve yeni **Hareket** satırı:
  **🤸 Takla · 🔄 Ters takla · ↪️ Sağa yan takla · ↩️ Sola yan takla** — çöp adam çömelir, zıplar, havada toplanıp (yan taklada kollar-bacaklar açık) tam bir tur döner ve yere iner.
  Art arda basınca sıradaki hareket bitince başlar. Drone ile etrafında dönerken video çekebilirsin.

### 18.43.1
- 🚁 **Drone hareketleri** (foto modu → **🚁 Drone** satırı): **🤸 Takla · 🔄 Ters takla · ↪️ Sağa tur · ↩️ Sola tur**.
  Kameranın kendisi (bizim görüntümüz) takla atar / yana tam tur döner, dönerken biraz yükselip iner — 🎥 videoda ve 📷 ekran görüntüsünde de görünür.
  Karakter hareketleri (**🧍 Karakter** satırı) aynen duruyor; ikisi aynı anda da yapılabilir.

### 18.44
- 🤖 **Bot sınırı 2000** — Bot ekle: **+1 · +10 · +50 · +100 · +500 · +1000**. 60'tan sonrası ayçiçeği gibi sıkı dizilir; kuyruk 160 botu geçince 8'li, 12'li… olur.
  2000 bot için: tam çöp adam yalnızca yakındakilerde (havuzdan), uzaktakiler hareketli hafif kopya; kameranın arkasındakiler çizilmez;
  uzaktakiler her 3 karede bir karar verir, zemini ve engelleri 1–2 m'lik kare önbelleğinden okur. Listede ilk 300 bot görünür (emir için "Hepsini seç" / seçimsiz).
- 💀 **Botlar ölebilir**: yaralanan bot **15 sn** içinde diriltilmezse ölür, kaybolur ve sayı azalır (ör. 1997/2000). Çok oyunculuda arkadaşlarda da kaybolur.
- ⚔️ **Arkadaşlara saldırı**: Saldır → arkadaşın adı her zaman seçilebilir. Botlar arkadaşa **ve onun botlarına** saldırır; onun botları yaralanıp ölebilir
  (vuruşlar sahibine gider). Arkadaşın kendi canı yalnızca odada **PvP açıkken** azalır. PvP açıkken oyuncular da arkadaşlarının botlarına vurabilir.
  Biri senin botlarına vurursa "Savun / Beni koru"daki botlar ona ve botlarına karşılık verir.
- 🌐 Çok oyunculu: 450'den çok bot varsa her mesajda sırayla bir dilim gider, karşı taraf aradaki hareketi tahmin eder (mesaj ~10 KB).

### 18.45
- 🤖 **Bot sınırı 10000** — Bot ekle: **+1 · +10 · +100 · +500 · +1000 · +5000**.
- ⚡ 10000 bot için: uzaktaki botlarda hiç 3B nesne yok (tutucu + çöp adam birlikte havuzdan, yalnızca en yakın ~22 bota);
  45 m'den uzaktakiler tek çizimde binlercesi giden **basit kutu çöp adam**; 64 m'den uzaktakiler 6 karede bir karar verir, 2 karede bir yürür;
  çok botta yakınlık ızgarası iki karede bir kurulur; GPU'ya yalnızca dolu kısım gönderilir; yeni bot sırası hızlı bulunur.
  (Test tarayıcısında 10000 botun ek yükü kare başına ~11–13 ms; telefonda oyun yavaşlayabilir.)
- 🌐 Çok oyunculu: her mesajda 600 botluk dilim (~14 KB), uzun süre haber gelmeyen arkadaş botu 20 sn sonra kaybolur.

### 18.45.1
- 🌐 **Çok oyunculuda botlar görünmüyordu — düzeltildi.** Botların bilgisi oyuncunun durum paketine bir "kanca" ile ekleniyordu; eşyalar modülü
  (internetten geç yüklenince) bu kancayı kendi kancasıyla eziyordu, bot bilgisi hiç gitmiyordu. Artık botlar **kendi mesajıyla**, saniyede ~3 kez gider
  (az internette ~1,5): sen dururken de akar, hiçbir modül ezemez. Son bot da silinince arkadaşlarda da silinir.
- 🔗 Ağ kancaları artık liste (`hook.outs` / `hook.avs`): haritalardaki binek (araç) eşlemesi de aynı ezilmeden kurtuldu.
- 🏗️ Yapılar: 6 sn'de bir yapı özeti gider — sonradan odaya gelen arkadaş da evleri, kaleleri, surları, kuleleri görür; kaçan mesaj tamamlanır,
  silinen yapı onda da silinir. Yapı mesajı artık bölgesini de taşır (başka bölgede kurulan yapı yanlış yerde çıkmaz).
- 🔫🛡️ Arkadaşın silahlı botları ateş edince iz görünür; botun kalkan parlaması da görünür.

### 18.46
- ⚔️ **Botlar arkadaşa saldırınca arkadaş hasar alır** (oda PvP ayarından bağımsız; vuruşlar 0,12 sn'de bir toplu gider). Arkadaşa "🤖 X adlı oyuncunun botları sana saldırıyor!" yazar,
  onun "Savun / Beni koru"daki botları saldırana ve botlarına karşılık verir.
- ❤️‍🩹 **Ölen arkadaşları da diriltirler**: oyuncu öldüğünde durum paketine küçük bir işaret gider; aynı bölgedeki botlar koşup başında çömelir, arkadaş yerinde dirilir.
- ⭐ **Tüm botlar eşit** — ⚙️ Ayarlar → 🖼️ Grafik → 🤖 Botlar: **⚙️ Otomatik** (Yüksek / Ultra / RTX'te açık) · **⭐ Hepsi eşit** · **⚡ Hızlı**.
  Eşitken: uzaktaki botlar da kutu değil aynı çöp adam; adım, yumruk, oturma, çömelme duruşları, **eldeki eşya** ve **gölge**; hepsi her karede düşünür ve yürür;
  en yakın 60 bot (telefonda 30) tam çizilir. Her oyuncu kendi cihazında seçer. (Çok botta oyunu yavaşlatabilir: 2000 botta test tarayıcısında ~14 → ~22 ms.)

### 18.47
- 🐺 **Turan taktiği** (Botlar → emirler → 🐺 Turan taktiği → **kime?**): 👾 En yakın düşman · 👑 En büyük düşman (dev / boss) · 🧑 çok oyunculu arkadaşlar
  (kendisi + botları) — ya da **kime olduğunu yaz** (ör. "Ali", "en büyük", "en yakın") ve 🐺 Başla. Özel görev kutusuna "Ali'ye turan taktiği yap" yazmak da olur.
  1) 🌙 **Hilal düzeni**: botlar hedefin önünde yay olur (çok botta sıra sıra). 2) 😏 **Sahte çekilme**: merkez saldırır gibi yaklaşıp kaçar gibi geri koşar,
  sağ ve sol kanat geniş dolanıp hedefin arkasına geçer. 3) 🐺 **Kurt kapanı**: çember her yönden daralır. 4) ⚔️ **Hücum!** Hedef düşünce "Kapan kapandı abi! 🐺".
  Her aşamada ekranda yazar, botlar bağırır (arkadaşlarda da görünür); arkadaşa yapılınca o da hasar alır. Okulda yapılmaz.

### 18.48
- 🦍 **Goril**:
  - 📷 Kamerayla oynarken kol hareketin oyuna **2 katı** yansır (dinlenme yerinden ne kadar uzaklaşırsan sanal el iki katı gider; beden, el ve hareket algılamada).
  - **Bacak yok** — yalnızca gövde ve kollar. **Kollar daha uzun** (üst kol 0,64 → 0,86, ön kol 0,68 → 0,92; erişim 1,32 → 1,78 m), klavye / joystick adımı da uzadı.
  - 🔄 **Başla dönüş çok daha hızlı**: ölü bölge küçüldü, başını eğdikçe hızlanır, yumuşatıldı. Kamera açıkken üstte **🔄 Normal / Hızlı / Çok hızlı** tuşu
    (eskisine göre ~5 / ~10 / ~15 kat; seçim hatırlanır, ilk açılışta Hızlı).

### 18.49
- 🐵 **Daha tatlı maymun**: büyük yuvarlak kafa, parıltılı iri gözler, yanak pembesi, gülümseme, pembe içli yuvarlak kulaklar, minik burun, perçem.
- 💪 **Kamerada kol çizgisi neyse oyunda o**: beden izlemede omuz→dirsek ve dirsek→bilek yönleri birebir alınır (MediaPipe 3B noktaları varsa onlarla);
  oyundaki dirsek de oradan çizilir (el bir yere tutunmuyorsa). Uzun kollar aynı açılarla durur.
- 🧱 **Duvar**: yavaşça değince seni duvardan itmez / fırlatmaz; yalnızca gövdeyle ya da elle hızlı çarparsan fırlarsın.
- 🧗 **Tırmanma kolay**: duvarda aşağı çekiş daha güçlü; elin göğüs hizasındaki bir kenarın üstündeyse gövde yukarı ve üstüne çekilir.
- ⤒ **Yere ne kadar hızlı vurursan o kadar yükseğe**: elin iniş hızına göre normal zıplamanın **1–10 katı** yükseklik (kamerada iki kolu birden aşağı vurmak da öyle).
  Klavye / joystick ile yürürken eller kendiliğinden vurduğu için zıplatmaz.

### 18.49.1
- 🦍 **Kamerayla goril yürüyüşü düzeltildi.** Kol birebir olunca uzun kol yay çizdiği için el yere ancak dimdik aşağıdayken değiyordu, ileri gidilemiyordu
  (test: 8 sn kürek hareketinde ~0 m). Artık kamerayla oynarken yere değen el **geri çekerken yeri bırakmaz** (yayla biraz kalksa da tutar, gövdeyi yere çekmez, yalnız ileri iter),
  **öne uzatınca hemen bırakır** (geri sürüklemez). Aynı test: ~21–39 m.
- ⤒ Yere vurma zıplaması yürürken kazara olmasın: **iki el birden** (0,25 sn içinde) ya da tek el çok hızlı vurunca; yükseklik yine 1–10 kat.

### 18.49.2
- 🦍 Goril: kamerada kolu omuz hizasında dümdüz öne uzatınca kol direk 6 m'ye kadar uzar, yoldaki ilk şeyi (yer, duvar, eşya) tutar; kolu geri bükünce oraya doğru çekilirsin, yaklaşınca bırakır. Yere doğru kürek çekme (yürüme) etkilenmez.
- 🦍 Goril kolları yeniden görünüyor (çizim satırı yanlışlıkla yorumda kalmıştı).

### 18.50
- 🔐 Giriş kapısı: site açılınca önce “⛔ Erişim engeli” ekranı gelir. 1/2 doğrulama: “Ben robot değilim” kutusuna imleç (telefonda parmak kaydırarak) getirilir; hareket dümdüzse bot sayılır, yamuksa geçer. 2/2 doğrulama: şifre (kodda yalnızca SHA-256 özeti var). Doğrulayan cihaz hatırlanır, bir kere giren hep girer.
- Sitedeki tek HTML artık bu kapı (`index.html`). Oyunun kendisi `oyun.txt` içinde; kapı geçilince indirilip sayfaya eklenir, sayfa kaynağında görünmez. Çevrimdışı tek dosyada oyun kapının içindeki şablonda durur.
- 🌍 Admin → Hesapları yönet → “Tüm oyuncular”: oyunu açan herkes `sftbrk-var-0…39` kanalına kaydolur; admin tuşa basınca hepsine bağlanır. Aynı yönetim: admin yap / adminliği al, oyununu kapat, at (odasından çıkar), uzaktan kontrol ve seç (önce kişiyi senin odana getirir).

### 18.51
- 🔐 Giriş şifresi değişti. Şifre kodda yok: yalnızca PBKDF2 (600 bin tur, tuzlu) anahtarının SHA-256 özeti duruyor; cihazda hatırlanan da bu anahtar. Telefonun akıllı tırnakları (“ ”) düz tırnak sayılır. Eski şifreyle girmiş cihazlar bir kere yeniden doğrular.
- 📴 Oyun yalnızca siteden: çevrimdışı dosya (file://) açılırsa siyah ekranda kalır, oyun yüklenmez.

### 18.52
- 🔐 Admin şifresi değişti ve gizlendi: kodda yalnızca PBKDF2 (600 bin tur, tuzlu) anahtarının SHA-256 özeti var. Büyük/küçük harf fark etmez. Eski şifreyle açılmış adminlik kapandı, yeni şifreyle bir kere açılır.

### 18.53
- 🔐 Şifre alanları (giriş, admin, harita yükleme anahtarı) artık tarayıcının “parola” alanı değil: tarayıcı kaydetmeyi önermez, göz (göster) tuşu yok, yazılan yalnızca ••• görünür, otomatik düzeltme/öneri kapalı.

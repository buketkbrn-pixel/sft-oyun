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

🦴 Karakter stüdyosu ayrı dosyadadır: `iskelet.js` (Ayarlar → 🧍 Vücut ve gözler). Kemik boyları (üst kol, ön kol, uyluk, baldır, gövde, boyun, omuz ve kalça genişliği), 🩻 iskeleti göster, duruş (kollar, dirsek, diz, eğilme, kafa, bacak açıklığı, omuz), 16 yürüyüş stili (havalı, robot, zıpzıp, sinsi, zombi, asker, podyum, kovboy, ninja, neşeli, yorgun, penguen, dede, kahraman, dansçı), adım boyu / kol sallama / zıplama / hız / kafa ve kalça sallama, 10 bekleme hareketi ve hazır karakterler. Kankan da aynı iskelet ve stille hareket eder.

🚇 Şehir ekleri ayrı dosyadadır: `kentek.js`. Yol ortasındaki cam köşklerden merdivenle inilen yer altı metrosu (3 istasyon, iki hat, peron kapıları, V ile bin / in), üst köprü yön tabelaları, sokak adı levhaları, hız / dur / yaya / metro levhaları, yerde şerit okları, göbekli kavşaklar, inşaatı süren binalar (beton iskelet, iskele, dönen vinç, çit, mikser), uydurma şirketlerin çatı logoları, her sokakta farklı renkte ağaçlar ve yeni yerler: botanik bahçesi, spor ve oyun parkı, benzinlik ve itfaiye, pazar yeri ve saat kulesi, TV kulesi ve şehir müzesi.

👽 Uzaylılar artık varsayılan olarak gelmez: Ayarlar → 👽 Uzaylılar → "Uzaylılar gelsin" açılınca şehir istilası ve gece UFO'su başlar.

🌐 Kankayı sitede de gerçek yapay zekâyla (ChatGPT) konuşturmak için: `kanka-worker.js` dosyasını Cloudflare Worker olarak kur, OpenAI API anahtarını Worker'a `OPENAI_API_KEY` adlı Secret olarak ekle (anahtar asla koda yazılmaz). Sonra oyunda kanka sohbetindeki ⚙️ düğmesine Worker adresini (…workers.dev/kanka) yapıştırıp 💾 ile kaydet. Sohbet başlığında 🌐 ChatGPT yazar; Worker'a ulaşılamazsa ⚡ hızlı mod devreye girer. Claude içinde açıldığında 🧠 Claude kullanılır.

💻 Cihazda yapay zekâ (anahtarsız, ücretsiz): kanka sohbetinde ⚙️ → 💻 bölümünden bir model seç (⚡ Gemma 3 1B ~0,7 GB · 🧠 Qwen 2.5 1.5B ~1 GB · 🚀 Gemma 4 E2B ~3 GB). Açık model WebLLM ile tarayıcıda, cihazın ekran kartında (WebGPU) çalışır; ilk seferde indirilir, sonra önbellekten açılır ve internetsiz çalışır. Sıra: Claude içinde 🧠 Claude → 💻 cihazdaki model → 🌐 ChatGPT (Worker) → ⚡ hızlı mod.


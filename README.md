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

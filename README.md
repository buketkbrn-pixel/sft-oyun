# S.F.T

Oyunu oyna: https://buketkbrn-pixel.github.io/sft-oyun/

Telefonda ön kamerayla elle oynama ve 360° VR 3 bu adreste çalışır.

Anime kız "Mita" modeli: "Mita Ashley - Anime girl - 3d stylized tpose" © lawlietrecluze (Sketchfab), CC BY 4.0 — oyun için küçültüldü ve iskelet takıldı.

Harita oluşturucu (durdurma menüsü → 🗺️ Harita oluştur) ayrı dosyadadır: `maker.js`. index.html onu yükler; oyunun içindeki değişkenlere `window.__sftG` tablosu (G) üzerinden erişir.

Harita oluşturma sadece admindir. Yayınlanan haritalar durdurma menüsü → 🏪 Harita Mağazası'nda görünür; açınca ağdan gelir, "🚪 Git" ile girilip oynanır (cihaza indirilmez). Herkese açık mağaza bu deponun `maps` dalında durur: `index.json` (başlık, açıklama, sahip, sürüm) ve `m/<id>.json` (harita). Admin oyunun içinden yayınlar (Mağaza → 📤 Yayınladıklarım → GitHub bağla; sadece bu depoya "Contents: Read and write" izni olan bir anahtar yeter, anahtar sadece o cihazda kalır).

Yarış (maceracı → 🏎️ Yarış, Işınla menüsü ya da admin → 🏎️ Yarış) ayrı dosyadadır: `race.js`. Bütün arabalar aynı hızda; drift, nitro, ✦ güç kutuları ve her arabanın kendi özel gücü var. Çok oyunculu odada herkes aynı yarışta, botları oda sahibi yönetir. Battle royale de odada ortaktır.

Battle royale'de takım: düşen arkadaşını V ile kaldır (4 sn yanında dur), Z ile işaret koy, G ile elindekini bırak (takım görür). Harita oluşturucuda 🧩 Bulmaca: renk = kanal; buton, basınç plakası, zamanlayıcı → kanal kapısı, ışık köprüsü, alev ızgarası, lamba; renkli anahtar → kilitli kapı; itilebilir kutu.

🟦 Blok Salonları (durdurma menüsü → 🟦 Blok Salonları; başka yerden gidilmez) ayrı dosyadadır: `blok.js`. 7×7 odalı, kapalı, renkli bloklu kocaman bir harita: pastel koridorlar, parkur odaları, sütun ormanı, havuz, top havuzu, trambolin salonu, labirent, küp tepeleri, yüksek kule ve zeplinli iki büyük salon. İnsan yok; parkur yapan çöp adam botları takla atar. Girince ağ atıcı takılır.

Ağ atıcı: duvarda yana koşunca tek elle çapraz ve hızlı koşarsın; duvarda Boşluk ile duvardan duvara takla, yana paralel sıçrama, yukarı koşarken takla + yana atlama; kenarlara tutunma (A/D: kay, ileri: tırman); T: 🌪️ ağ fırtınası (ağları saç, takla at, uzuvların ağlara bağlanır, ağ duvarı olursun).

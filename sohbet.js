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
const GEN = ['Of, bu sıcak adamı eritir yahu', 'Çay demlenmiştir şimdi, eve bir varayım ☕', 'Annem üç kere aradı, kesin bir şey oldu', 'Ay sonu geldi, cüzdan tamtakır 😅', 'Şu kira da her yıl artıyor ya', 'Akşama mercimek çorbası var, oh mis', 'Kombi yine arıza verdi, ustayı aramam lazım', 'Telefonun şarjı yüzde beş, eyvah 🔋', 'Bugün işler yolunda, nazar değmesin 🧿', 'Simitçi nereye kayboldu bugün?',
  'Komşunun oğlan yine top oynuyor, camlar gidecek', 'Bayrama az kaldı, harçlıkları hazırlamam lazım', 'Pazardan domatesi ucuza kaptım 🍅', 'Hay aksi, anahtarları evde unuttum', 'Şu dolmuş gelmeyecek mi artık?', 'Kargo bugün gelecekti, hâlâ ortada yok', 'Bir tavla atsak şimdi ne güzel olurdu 🎲', 'Maç akşam sekizde, kaçırmam', 'Dişçi randevum vardı, unutmuşum!', 'Valla bu şehirde trafik bitmez',
  'Ehliyete üçüncü kez gireceğim, inşallah bu sefer olur', 'Kaynanam akşam yemeğe geliyor 😬', 'Şu kumpirci yeni açılmış, bir deneyeyim', 'Su faturası yine kabarık gelmiş', 'Bu ayakkabı vurdu, ayağım su topladı', 'Kahvaltıda menemen yedim, hâlâ tokum', 'Kedi yine kapının önünde, mama vereyim bari 🐱', 'Akşam balkonda çekirdek çitlerim, keyfim yerinde', 'Ufff, yine pazartesi', 'Bu sıcakta ayran gibisi yok',
  'Benzine yine zam gelmiş diyorlar ⛽', 'Çölün ortasında koca şehir, inanılır gibi değil 🏜️', 'Otobanda yine kaza olmuş, yollar kilit', 'Benzinlikte bir çay içip dinleneyim', 'Akşam serinliği bir gelse…', 'Torunlar hafta sonu gelecek, börek açacağım', 'Amma uzun sürdü bu kuyruk', 'Dur bir dakika, ocağı açık mı bıraktım?', 'Hadi bakalım, hayırlısı', 'Ne günlere kaldık be',
  'Lahmacunun yanına ayran şart', 'Bizim fırının ekmeği sıcacık, mis gibi 🍞', 'Dizinin son bölümü ne biçimdi öyle!', 'Aman canım, boş ver, dert etme', 'Şu karşıdaki teyze kimdi, çıkaramadım', 'Okullar açılıyor, kırtasiye masrafı başlıyor', 'Çamaşırları asmıştım, rüzgâr uçurmasın', 'Bu akşam erken yatacağım, söz', 'Gözüm seğiriyor, biri beni çekiştiriyor 😄', 'Kahve falıma baktırdım, yolculuk çıktı ☕',
  'Market poşetleri elimi kesti', 'Neyse ki hava biraz serinledi', 'Rüzgâr çıktı, her yer kum oldu', 'Şu palmiyeler şehre ayrı bir hava katmış 🌴', 'Akşam halı saha maçı var, gelen var mı?', 'Kuzenimin düğünü var, ne giysem acaba?'];
const TIME = { morning: ['Günaydın! ☀️', 'Hayırlı sabahlar', 'Simit, çay, peynir; tamamdır', 'Servisi yine kaçırdım, koşmam lazım!', 'Gözlerim açılmıyor, çay lazım bana 😪', 'Erken kalkan yol alır derler ama…', 'Fırından sıcak poğaça aldım', 'Sabahın köründe bu ne kalabalık', 'Kahvaltı etmeden çıkmışım, midem guruldadı'],
  noon: ['Öğle arası nihayet! 🍽️', 'Ne yesek? Döner mi, pide mi?', 'Esnaf lokantasına gidelim, kuru fasulye pilav', 'Güneş tam tepede, kafam yandı', 'Yemekten sonra uyku bastırıyor 😪', 'Lahmacun söyleyelim mi?', 'Bir tavuk dürüm, bol acılı olsun'],
  evening: ['İyi akşamlar!', 'Eve gidip ayaklarımı uzatacağım', 'Gün batımı çölde bir başka güzel 🌇', 'Akşama ne pişirsem acaba?', 'İş çıkışı trafik çekilmiyor', 'Akşam çayı balkonda içilir', 'Dizinin yeni bölümü bu akşam!', 'Mangal yakalım mı bu akşam?'],
  night: ['İyi geceler! 🌙', 'Bu saatte sokaklar bomboş', 'Çölde yıldızlar ne parlak ✨', 'Uykum kaçtı, biraz yürüyeyim dedim', 'Gece gece canım kokoreç çekti', 'Yarın erken kalkacağım, yatmam lazım', 'Hayırlı geceler komşu'] };
const WEATHER = { rain: ['Şemsiyeyi evde unuttum, tam benlik ☔', 'Yağmur mu bu, sel mi?', 'Sırılsıklam oldum', 'Toprak kokusu geldi, mis gibi', 'Çölde yağmur, bereket bu!'], storm: ['Şimşek çaktı! ⚡', 'Kum fırtınası gibi esiyor', 'Hemen içeri girelim!', 'Elektrikler gidecek şimdi'], snow: ['Kar yağıyor! ❄️', 'Kardan adam yapalım mı? ⛄', 'Ellerim dondu', 'Aman kayma, dikkat!', 'Çölde kar, kıyamet mi koptu? 😄'], fog: ['Göz gözü görmüyor', 'Bu sisle araba sürülmez'] };
const GREET = ['Merhaba! 👋', 'Selamünaleyküm', 'Selam, naber?', 'Hoş geldin!', 'Ooo, kimleri görüyorum!', 'Hayırlı günler!', 'Selam komşu!', 'Nasılsın, iyi misin?', 'Kolay gelsin!', 'Hayırdır, nereye böyle?', 'Abi selam!', 'Abla merhaba!', 'Hocam selam!', 'Kanka naber? 😎', 'Aaa, sen buralarda mısın?', 'Ne var ne yok?', 'Uzun zaman oldu, özlettin kendini!', 'Buyrun, yardımcı olayım', 'Günaydın efendim', 'İyi akşamlar efendim'];
const RUN = ['Yavaş be, düşeceksin!', 'Nereye bu acele?', 'Yangından mal mı kaçırıyorsun?', 'Oha, ne hızlı! 💨', 'Dikkat et, çarpıyordun!', 'Maratona mı hazırlanıyorsun?', 'Gözünü seveyim, yavaş!'];
const GIANT = ['Dev geldi! Kaçın! 😱', 'Anneciğim! 😭', 'Ezme bizi, ne olursun!', 'Bu ne biçim boy böyle?!', 'Herkes içeri!', 'Rüya mı bu, kâbus mu?', 'Videoya alın, kimse inanmayacak! 📸', 'Yer sallanıyor!', 'Ben bu şehre niye taşındım ya!', 'Kaçın, binayı yıkacak!', 'Abi bu ne ya?!'];
const KID = ['Top oynayalım mı? ⚽', 'Dondurma istiyorum! 🍦', 'Saklambaç! Sen ebesin!', 'Annem çağırıyor, gitmem lazım', 'Salıncağa ben bineceğim!', 'Büyüyünce astronot olacağım 🚀', 'Yaşasın, karne tatili!', 'Uçurtmam uçuyor, baksana 🪁', 'Yakalarsan seninim! 😆', 'Bizim köpeğin adı Karabaş 🐶', 'Dinozorlar geri gelir mi sence? 🦖', 'Ödevimi bitirdim, oyun vakti!', 'Bana da şeker ver! 🍬', 'Babam bana bisiklet alacak', 'Teyze, topumuz bahçenize kaçtı', 'Harçlığımla cips alacağım', 'Kumdan kale yaptım, bak! 🏰'];
const ROLE = {
  office: ['Toplantı yine uzadı, öğle arası gitti', 'Rapor yetişmezse müdür beni yer', 'Bilgisayar yine dondu 😤', 'Mesai bitsin de eve gideyim', 'Müdür bugün keyifli, hayırdır?', 'Mail kutum patladı 📧', 'Bir kahve molası şart ☕', 'Cuma gelse de hafta bitse'],
  police: ['Her şey kontrol altında 👮', 'Ehliyet, ruhsat lütfen', 'Kemerinizi takın beyefendi', 'Bir şey görürseniz haber verin', 'Bu mahalle güvende, rahat olun', 'Hız sınırı elli, yavaş!'],
  chef: ['Bugünün çorbası mercimek! 🍲', 'Tandırdan sıcak ekmek çıktı! 🍞', 'Tuzu az mı oldu bunun?', 'Mutfak cehennem gibi sıcak 🔥', 'Siparişler yetişmiyor!', 'Mantıyı elde açıyoruz, makine yok'],
  waiter: ['Hoş geldiniz, buyurun! 🍽️', 'Ne alırdınız?', 'Hesap hemen geliyor efendim', 'Tatlı olarak künefe var 🍰', 'Afiyet olsun!', 'Çaylar benden, ikram'],
  worker: ['Dikkat, inşaat var! 🚧', 'Usta, şu demiri uzatsana', 'Bu bina bayrama yetişmez', 'Çay molası ne zaman?', 'Baretsiz girme kardeşim! ⛑️', 'Betonu dökelim, hava sıcak'],
  doctor: ['Bol su için, bu sıcak çarpar 💧', 'Nöbetten yeni çıktım, ayakta uyuyorum', 'Grip salgını var, dikkat edin', 'Sıradaki hasta, buyurun 🩺', 'Geçmiş olsun, ilacınızı aksatmayın', 'Tuzu azaltın, tansiyon şaka değil'],
  sweeper: ['Sokaklar pırıl pırıl olsun! 🧹', 'Çöpü yere atma kardeşim', 'Sabahın beşinden beri çalışıyorum', 'Bu kum da nereden geliyor, süpür süpür bitmiyor', 'Rüzgâr çıktı, yine her yer kum'],
  musician: ['Yeni bir türkü çalışıyorum 🎸', 'Bu akşam sahnedeyiz 🎤', 'İstek parça var mı?', 'Bağlama mı gitar mı, karar veremedim', 'Müzik ruhun gıdası 🎵'],
  jogger: ['Nefes nefese kaldım! 🏃', 'Beş kilometre koştum bugün', 'Bu sıcakta koşulur mu? Koşuluyor işte', 'Suyum bitti, çeşme nerede?'],
  thug: ['Ne bakıyorsun? 😒', 'Bu sokak bizim, haberin olsun', 'Yolumdan çekil', 'Canım sıkkın, bulaşma'],
  shop: ['Taze taze, buyurun! 🍎', 'Bugün indirim var abla!', 'Bir alana bir bedava!', 'Hoş geldiniz, ne vereyim?', 'Kasada sıra yok, buyurun', 'Veresiye defteri doldu, nakit lütfen 😅'],
  artist: ['İlham geldi, durun! 🎨', 'Bu çöl manzarası resimlik', 'Renkler konuşuyor', 'Sergim haftaya açılıyor 🖼️'],
  dancer: ['Müziği aç, halay çekelim! 💃', 'Yeni bir figür öğrendim', 'Ritmi hisset!', 'Akşam düğün var, oynamaya gidiyoruz 🕺'],
  banker: ['Faizler yine değişti 📈', 'Kenara biraz para koymak lazım', 'Kartınızın şifresini kimseyle paylaşmayın', 'Kredi çekmeden önce iyi düşünün'] };
const POSE = { type: ['Şu sunumu bir bitireyim…', 'Klavye yine takılıyor 😤', 'Bir mail daha, sonra çay', 'Bu tabloyu kim hazırladı ya?'], game: ['Bu bölüm geçilmiyor! 🎮', 'Son bir el, söz!', 'Rekor kırdım! 🏆', 'Okey atsak mı?'], coffee: ['Türk kahvesi gibisi yok ☕', 'Bir çay daha, demli olsun', 'Kahvesiz gün başlamaz'], sleep: ['Zzz… 😴', 'Hrrr… zzz…', 'Beş dakika daha anne…'], meet: ['Gündeme geçelim', 'Bu fikir güzel, devam!', 'Rakamlar fena değil 📊'], phone: ['Alo? Evet yoldayım, geliyorum 📞', 'Alo anne? Yedim, yedim, merak etme', 'Seni sonra arayayım mı canım?', 'Ses gelmiyor, burası çekmiyor', 'Abi, akşam maça geliyor musun?'], lazy: ['Bugün hiç çalışasım yok 😪', 'Pazartesi sendromu işte', 'Biraz daha oturayım, sonra kalkarım'] };
const AREA = {
  hub: ['Bu park çok huzurlu 🌳', 'Dönme dolaba binelim mi? 🎡', 'Kuş sesleri ne güzel 🐦', 'Lunaparka gidelim! 🎢', 'Piknik sepetini getirdim, köfteler hazır 🧺', 'Bu köyde herkes birbirini tanır', 'Bahçedeki erikler olmuş'],
  city: ['Metro olmasa bu şehirde yaşanmaz 🚇', 'SFT Plaza akşamları ışıl ışıl ✨', 'Otobüs durağı tıklım tıklım 🚌', 'Tapır Kahve’nin kahvesi bir harika ☕', 'Bu şehirde dev görmek artık normal 😅', 'Otobana çıkınca çöl başlıyor 🏜️', 'Benzinlikte simit de satıyorlar', 'Bu trafik ne zaman açılacak? 🚗', 'Kavşakta yine kaza var', 'Parkta biraz oturalım mı?'],
  arena: ['Hadi göster kendini! 💪', 'Bu maç efsane olacak!', 'Kim kazanır sence?', 'Yumruk değil, akıl önemli!'],
  royale: ['Seni gördüm! 🎯', 'Siper alın!', 'Çember daralıyor!', 'Bu bölge benim!', 'Sandığı ben buldum! 📦', 'Sağlık paketi lazım!', 'Son kalan kazanır!', 'Arkanı kolla!'],
  miami: ['Deniz buz gibi, gir hadi! 🌊', 'Güneş kremi sürdün mü? 🧴', 'Sörfe gidelim mi? 🏄', 'Kum ayağımı yaktı!', 'Bir mısır alalım mı? 🌽', 'Şu palmiyenin altında uyuyakalırım 🌴'],
  desert: ['Su! Bir yudum su! 🏜️', 'Bu sıcak beni bitirdi', 'Serap mı görüyorum?', 'Develer nerede? 🐪'],
  ice: ['Buz pateni yapalım! ⛸️', 'Ayaz vurdu, buz kestim 🥶', 'Dikkat, kaygan!', 'Penguen mi o? 🐧'],
  mall: ['İndirim var, koş! 🛍️', 'Şu mağazaya bir bakalım', 'Sinemaya gidelim mi? 🎬', 'Yemek katında köfteci var', 'Kartın limiti doldu yine 😅', 'Yürüyen merdiven yine bozuk!'],
  uni: ['Ders başlıyor, yetişelim!', 'Ödevi yaptın mı? 📚', 'Kütüphanede yer yok', 'Hoca bugün çok iyi anlattı', 'Vizeler geliyor 😱', 'Kantinde buluşalım, tost ayran ☕'],
  ankara: ['Ankara’nın havası bir başka', 'Anıtkabir’e gittin mi?', 'Kızılay çok kalabalık bugün', 'Ulus’ta eski çarşıyı gezelim', 'Simit çay keyfi yapalım'],
  house: ['Evde olmak ne güzel 🏠', 'Çay demleyeyim mi? 🫖', 'Akşama ne pişirsek?', 'Televizyonda ne var bu akşam?'], home: ['Evim evim güzel evim 🏠', 'Biraz ortalığı toplayayım', 'Saksıları sulamayı unuttum 🪴'],
  parkour: ['Atla atla! 🤸', 'Bu çok yüksek!', 'Dikkatli ol!', 'Bir tur daha!'], gallery: ['Bu tablo muhteşem 🖼️', 'Renkler harika!', 'Ressamı kim acaba?'], paint: ['Hangi rengi kullansam? 🎨', 'Fırçam nerede?'],
  quest: ['Hazine buralarda bir yerde! 🗺️', 'Macera bizi bekliyor!', 'Ejderha var diyorlar!', 'Şu mağaraya girelim mi?'] };
const CONV = [['Nasılsın?', 'İyiyim, sen nasılsın?', 'Şükür, idare ediyoruz işte'], ['Akşam ne yapıyorsun?', 'Bir planım yok valla', 'Gel bize, çay demleriz', 'Olur, gelirim!'], ['Dün akşam maçı izledin mi? ⚽', 'İzlemez miyim, son dakika golü vardı!', 'Kalbim duracaktı abi'], ['Bir çay içelim mi?', 'Olur, ama bu sefer hesap benden', 'Yok öyle şey, ben davet ettim!'],
  ['Yeni iş nasıl gidiyor?', 'Fena değil, ekip iyi', 'Sevindim, hayırlı olsun!'], ['Of, bu sıcak bitirdi beni', 'Dondurma yiyelim mi? 🍦', 'Sade olsun, bol fıstıklı'], ['Kedin nasıl?', 'Perdeleri parçaladı yine 😅', 'Hahaha, kedi işte, ne yaparsın'], ['Hafta sonu ne yaptın?', 'Ailecek mangala gittik', 'Oh ne güzel, ben evde yattım'],
  ['O dizinin son bölümünü izledin mi?', 'Hangisi?', 'Hani şu aile dizisi', 'Aaa izledim! Kaynana yine ortalığı karıştırdı'], ['Tatile nereye gidiyorsun?', 'Bodrum’a, denize! 🌊', 'Şanslısın, bana da lokum getir'], ['Yardım eder misin, poşetler çok ağır', 'Tabii teyzeciğim, ver bakalım', 'Sağ ol yavrum, Allah razı olsun'], ['Yeni mi taşındınız?', 'Evet, geçen hafta geldik', 'Hoş geldiniz komşu, bir ihtiyacınız olursa kapımız açık'],
  ['Saat kaç acaba?', 'Öğleye geliyor galiba', 'Eyvah, geç kaldım! 🏃'], ['Metroya mı biniyorsun?', 'Her gün, çok rahat', 'Ben dolmuşa alıştım valla'], ['Dün devi gördün mü?', 'Gördüm, ödüm koptu!', 'Ben balkondan videoya çektim'], ['Bugün ne pişirdin?', 'Karnıyarık yaptım', 'Ellerine sağlık, en sevdiğim!'],
  ['Kitap önerir misin? 📚', 'Saatleri Ayarlama Enstitüsü’nü okudun mu?', 'Okumadım, hemen alayım'], ['Spora başladım!', 'Hayırdır, hangi spor?', 'Yüzme 🏊', 'Helal olsun, ben de başlamalıyım'], ['İyi ki doğdun! 🎂', 'Aaa, hatırladın mı?', 'Unutur muyum hiç!'], ['Bu şehirde en sevdiğin yer neresi?', 'SFT Plaza, akşamları', 'Bence de, ışıklar harika ✨'],
  ['Telefonunu bulabildin mi?', 'Koltuğun altından çıktı 😅', 'Her zaman orada çıkar zaten'], ['Yağmur yağacak gibi', 'Şemsiyem var, beraber yürürüz ☂️', 'Sen bir tanesin!'], ['Okul nasıl gidiyor?', 'Matematik biraz zorluyor', 'Çalışırsan yaparsın, kolay gelsin!'], ['Bu akşam yemeğe gel!', 'Ne var?', 'Mantı! 🥟', 'Tamam, yoğurdu ben getiririm!'],
  ['Araban mı bozuldu?', 'Akü bitti galiba', 'Kablom var, takalım hemen 🔋'], ['Bahçeye ne ekeceksin?', 'Domates, biber, bir de maydanoz 🍅', 'Bana da fide ayır, olur mu?'], ['Konsere gidiyor musun? 🎤', 'Biletim var!', 'Beni de götür, beraber gidelim'], ['Sence uzaylılar var mı? 👽', 'Bu şehirde her şey olur', 'Hahaha, orası öyle!'],
  ['Nereye böyle?', 'Bakkala, ekmek bitti 🍞', 'Bana da bir süt alır mısın?', 'Alırım tabii'], ['Fotoğrafımızı çeker misin? 📸', 'Tabii, peyniir deyin bakalım!', 'Çok teşekkürler!'], ['Taşınmaya yardım eder misin?', 'Ne zaman?', 'Cumartesi sabah', 'Olur, lahmacunlar senden 🍕'], ['İşler nasıl?', 'Yoğun ama şükür', 'Kolay gelsin o zaman'],
  ['Bu kış kar yağar mı sence? ❄️', 'Çölde mi? Hiç sanmam', 'Hahaha, haklısın'], ['Annen nasıl?', 'İyi, selamı var', 'Aleykümselam, ellerinden öperim'], ['Yeni ayakkabı mı aldın? 👟', 'Evet, indirimdeydi', 'Güle güle giy, çok yakışmış!'], ['Çok yoruldum bugün', 'Otur biraz, dinlen', 'Haklısın, bir çay içeyim 🫖'],
  ['Pardon, hastane ne tarafta?', 'Düz gidin, ikinci sokaktan sağa', 'Hat 1 otobüsü de gidiyor 🚌', 'Çok sağ olun!'], ['Dün gece kayan yıldız gördüm 🌠', 'Dilek tuttun mu?', 'Tuttum ama söylemem 😉'], ['Bu köpek sizin mi? 🐶', 'Evet, adı Paşa', 'Çok tatlıymış, sevebilir miyim?', 'Tabii, çok uysaldır'], ['Bugün çok şıksın', 'Sağ ol, düğüne gidiyorum 💍', 'Gözün aydın, iyi eğlenceler!'],
  ['Bilmece: Ağzı var dili yok, nedir?', 'Mektup mu?', 'Yok, kapı! 😄', 'Hiç aklıma gelmedi!'], ['Yarınki toplantı kaçta?', 'Onda', 'Tamam, simitleri ben getiririm'], ['Benzine yine zam gelmiş ⛽', 'Duydum, arabayı satıp bisiklet alacağım', 'Hahaha, kumda bisiklet mi?'], ['Otobanda kaza varmış', 'Yine mi? Ben kavşaktan dolanırım', 'İyi düşündün'],
  ['Çölde arabayla gezmeye gidelim mi?', 'Bu sıcakta mı?', 'Akşamüstü gideriz, gün batımı süper olur'], ['Kahve falıma bakar mısın? ☕', 'Bak, yolda bir kısmet görünüyor', 'Aman, hayırlısı olsun!'], ['Tavla atalım mı? 🎲', 'Atalım, ama yenilince küsmek yok', 'Asıl sen küsme!'], ['Abi, bu dolmuş Plaza’ya gider mi?', 'Gider, son durak orası', 'Eyvallah abi'],
  ['Çocuklar karnelerini aldı mı?', 'Aldı, takdir getirdi bizimki', 'Maşallah, nazar değmesin 🧿'], ['Bu akşam mangal var, gelsene', 'Ne getireyim?', 'Kendini getir yeter', 'Olmaz öyle, bir karpuz alırım 🍉'], ['Askerden ne zaman dönüyor oğlun?', 'Ay sonunda inşallah', 'Allah kavuştursun'], ['İşe girebildin mi?', 'Daha değil, mülakat bekliyorum', 'İnşallah olur, gözüm kulağım sende'],
  ['Bu kum fırtınası ne zaman dinecek?', 'Akşama diner dediler', 'Camları kapatmayı unutma'], ['Sen Ayşe’nin kardeşi değil misin?', 'Evet, nereden tanıyorsunuz?', 'Aynı okuldaydık, selam söyle!'], ['Şu benzinlikteki çay çok güzel', 'Demli mi?', 'Tavşan kanı! ☕'], ['Kombi bozuldu, usta gelmedi', 'Benim tanıdığım bir usta var', 'Numarasını atar mısın?', 'Hemen atıyorum'],
  ['Şu palmiyeleri kim dikti acaba?', 'Belediye, yeni otobanla beraber', 'Şehir bambaşka oldu 🌴'], ['Duydun mu, binayı dev devirmiş!', 'Hayırdır? Kimse yaralanmamış ya?', 'Yok, herkes zamanında kaçmış'], ['Parkta yürüyüşe çıkalım mı?', 'Olur, çimenlerde biraz otururuz', 'Çekirdeği de alalım 🌻']];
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
  const L = G.STK || [], P = G.player.position, out = []; const cl = document.body.classList; if (cl.contains('cine') || cl.contains('shCine') || (G.curKey !== 'city' && G.curKey !== 'hub')) return out;   // 🎬 ara sahnede ve başka bölgelerde kimse kendiliğinden konuşmaz
  if (window.__kent && __kent.K && __kent.K.npcs && __kent.K.npcs.length !== kentN) { kentN = __kent.K.npcs.length; kentMap = new Map(__kent.K.npcs.map(n => [n.r, n])); }
  for (const r of L) { if (r.noRtx || r.noTalk || !r.stick || !r.stick.visible) continue; const a = r.stick.parent; if (!a || !visible(a)) continue; const n0 = a.userData && a.userData.actor; if (!n0 || n0.noTalk || n0.silent || n0.dead) continue;   // 🔇 yalnızca eskiden de konuşan halk (sahne kalabalığı, başkan, gölgeler, pencere arkasındakiler, köy işçileri konuşmaz)
    const bm = r.bodyMat; if (bm && (bm.visible === false || bm.colorWrite === false || bm.opacity < .95)) continue; let p = a, mine = false; while (p) { if (p === G.player) { mine = true; break; } p = p.parent; } if (mine) continue; if (r.bodyMat && r.bodyMat.transparent) continue;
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

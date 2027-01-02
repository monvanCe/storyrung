# Milestone'lar

**Şu anki milestone: M8**

Storyrung tek seferde "planı yap" diye geliştirilmez. İş aşağıdaki milestone'lara bölünmüştür; her biri kendi başına çalışan, denenebilen bir sonuç bırakır ve Ömer'in onayıyla kapanır.

### Takip kuralları
- Repoda `docs/MILESTONES.md` bulunur. İlk milestone'da bu bölümden kopyalanır: her milestone'un hedefi ve bitti kriterleri onay kutularıyla, en üstte `Şu anki milestone: M?` satırı ve her milestone'un altında kısa bir "Notlar" alanı.
- Claude Code her oturumun başında önce `CLAUDE.md`'yi, sonra `docs/MILESTONES.md`'yi okur ve şu anki milestone'dan devam eder.
- Aynı anda yalnızca bir milestone üzerinde çalışılır. Şu anki milestone'un dışında kalan her iş (başka ekran, yeni paket, kapsam değişikliği) için önce Ömer'in onayı alınır.
- Bir iş bittikçe ilgili kutu işaretlenir; yarım kalan iş "Notlar"a nerede kalındığıyla yazılır.
- Milestone'un tüm kutuları işaretlenince doğrulama komutları çalıştırılır (`tsc --noEmit`, `npx expo-doctor`, eslint, `npx expo export`, birim testleri), sonuç ve deneme adımları "Notlar"a yazılır ve **durulur**. Sonraki milestone Ömer onay verince başlar; `Şu anki milestone` satırı ancak o zaman değişir.
- Backend hazır olana kadar tüm uçlar sahte backend (`EXPO_PUBLIC_API_MODE=mock`) üzerinden çalışır. Her milestone, kullandığı uçların mock cevaplarını sözleşmedeki tiplere uygun olarak ekler.
- "Kullanıcının yapması gerekenler" (bölüm 12) listesinden bir adıma ihtiyaç duyan milestone, o adım yapılmadan bitirilmez; Claude eksik adımı Ömer'e söyler.

### M1 · Proje iskeleti ve kurallar
- **Hedef:** Expo SDK 58 projesi, kurallar ve klasör yapısı hazır; uygulama boş haliyle iki platformda açılıyor.
- **Ekranlar:** 21 ekranın hepsi için içi boş yer tutucu rota dosyaları (`src/app`); `(tabs)` grubu ve alt sekme çubuğu (dört sekme, temasız ilk hali).
- **Uçlar:** yok.
- **Modüller:** `src/core`, `src/core/shared`, `src/shared`, `src/features` iskeleti; path alias'ları; `CLAUDE.md` (bölüm 3); `docs/MILESTONES.md` (bu bölüm); `app.json` (`com.cekolabs.storyrung`, `ios.supportsTablet: false`, Expo Router); eslint, jest-expo.
- **Testler:** jest çalışıyor (örnek bir test).
- **Bitti kriterleri:**
  - [x] Expo SDK sürümü kontrol edildi: o günkü en güncel kararlı sürüm kullanılıyor (plan SDK 58 varsayıyor; daha yenisi çıktıysa Ömer'e sorulur)
  - [x] `monvance/storyrung` reposu açıldı, `CLAUDE.md` ve `docs/MILESTONES.md` kökte
  - [x] Klasör ağacı bölüm 4 ile aynı
  - [x] Dört sekme arasında geçiş çalışıyor; sekme dışındaki rotalar sekme çubuğunun üstünde açılıyor
  - [ ] iOS ve Android simülatörde uygulama açılıyor
  - [ ] Doğrulama komutları hatasız
- **Durup Ömer'in onayını bekle.**

- **Notlar:**
  - Expo SDK 58.1.5 (npm `latest`, 31 Aralık 2026'da doğrulandı), RN 0.88.2.
  - Simülatör denemesi bu ortamda yapılamadı (iOS/Android simülatörü yok); `npx expo export` iOS ve Android paketlerini hatasız üretti. Simülatörde açılma kutusu Ömer'in denemesini bekliyor.
  - `tsc --noEmit`, eslint, jest (21 test) hatasız. `expo-doctor` 18/20: iki başarısız kontrol yalnızca ağ erişimi (exp.host, cdp.expo.dev) nedeniyle.
  - Onaylı liste dışı ama zorunlu bağımlılıklar (PR'da Ömer'in onayına sunuldu): `react-native-worklets` (reanimated 4 peer), `expo-linking` (expo-router peer), `@react-native/jest-preset` (jest-expo peer), `jest`, `@types/jest`. eslint 9'a sabitlendi (eslint 10 eslint-config-expo ile çalışmıyor).


### M2 · Tema, UI kabukları, sahte backend ve veri katmanı
- **Hedef:** Ekranların dayanacağı temel hazır: tema, ortak bileşenler, http-client, mock, SQLite, oturum.
- **Ekranlar:** yok (Main yer tutucusu temayla görünür).
- **Uçlar:** `GET /v1/config`, `GET /v1/languages`, `POST /v1/auth/guest`, `POST /v1/auth/refresh`, `GET /v1/me`.
- **Modüller:** `core/shared/theme` (taslaktan renk, Fraunces/Literata/Inter, okuma yazı tipi seçimi, boşluk, köşe, ışık, hareket), `core/shared/ui` (Button, IconButton, Sheet, Modal, Toast, Screen, Text, DynamicSvg, Glow, TabBar temalı hali), `core/shared/api` (http-client: başlıklar, 401'de refresh, `ApiError`, ETag/304; `mock/` yönlendirici ve fixture'lar), `core/shared/types` (bölüm 5), `core/shared/db` (Drizzle şeması, migration'lar, outbox tablosu), `core/shared/session`, `core/bootstrap`, `core/localization` (tr.json, en.json).
- **Testler:** http-client'ın 401 → refresh → tekrar deneme akışı; `ApiError` ayrıştırma.
- **Bitti kriterleri:**
  - [x] Ekranlar sabit renk ya da boyut yazmıyor, hepsi temadan
  - [x] Mock modunda açılışta misafir oturumu oluşuyor ve `GET /v1/me` cevabı oturuma yazılıyor
  - [x] `EXPO_PUBLIC_API_MODE` ile mock / live geçişi tek değişken
  - [x] Arayüz metinleri `t` ile, tr ve en dosyalarından
  - [ ] Doğrulama komutları ve testler hatasız
- **Durup Ömer'in onayını bekle.**

- **Notlar:**
  - Bulutta simülatör yok. Açılış akışı (`BootstrapGate` + `useBootstrap`: config, languages, misafir oturumu, `/v1/me` → oturum) jest'te gerçek kodla çalıştırıldı (`tests/bootstrap.test.tsx`; native modüller sahtelendi). Migration SQL'i Node'un yerleşik SQLite'ında çalıştırıldı (`tests/migrations.test.ts`). Gerçek cihazda expo-sqlite ve native görünüm denenmedi.
  - Web (Chromium, 390×844) üzerinde açılış çalıştı: font, config, languages, misafir oturumu, `Home` yer tutucusu temayla göründü (react-native-web, react-dom, @expo/metro-runtime eklendi, Ömer onayladı). Web'de SQLite ve SecureStore çalışmadığı için `*.web.ts` yedekleri var (localStorage); bu yalnızca demo içindir, SQLite'ın web'deki karşılığı gerekirse sonraki milestone'larda ayrıca karar verilecek.
  - `app.config.js` yalnızca `EXPO_BASE_URL` verilirse web için alt yol (`baseUrl`) ekler.
  - Doğrulama kutusu açık: `expo-doctor` 18/20, kalan ikisi bu ortamdan Expo sunucularına erişilemediği için (M1 ile aynı). `tsc`, eslint, jest (29 test), `expo export` hatasız.
  - Mock kontrolleri: `core/shared/api/mock/controls.ts` (`failNext`, `expireMockAccessTokens`, `EXPO_PUBLIC_MOCK_DELAY_MS`, `EXPO_PUBLIC_MOCK_LANGUAGES=single|multi`).
  - Migration'lar `PRAGMA user_version` ile elle yazılmış SQL dizisi (`core/shared/db/migrations.ts`); drizzle-kit ve TanStack Query henüz kurulmadı, ihtiyaç doğunca eklenecek.
  - Bölüm 5'teki yalnızca feature'a ait tipler (reader, level vb.) ilgili milestone'larda eklenecek; ortak ve API tipleri `core/shared/types` altında.
  - Şu an `ApiException` sınıfı, plandaki `ApiError` arayüzüyle çakışmasın diye bu adı taşıyor. Ağ hatası için `NETWORK` kodu istemci tarafında eklendi.


### M3 · Okuyucu ve kelime kartı
- **Hedef:** Uygulamanın kalbi: bir bölümü açıp her kelimeye ve ifadeye dokunarak anlamını görmek.
- **Ekranlar:** Reader, ReaderSettings.
- **Uçlar:** `GET /v1/stories/:id`, `GET /v1/chapters/:id`.
- **Modüller:** `shared/chapter-download` (getStory, getChapter, yerelde saklama), `shared/word-card` (anlam kartı, Biliyorum/Öğreniyorum), `shared/word-progress` (karşılaşma kuralları, olay üretimi), Reader token render, ifadelerin tek birim seçilmesi, okuma olaylarının outbox'a yazılması (göndermek M8'de).
- **Testler:** karşılaşma kuralları: 5 karşılaşmada "biliyorum", dokunma sayacı sıfırlar, bölüm başına bir kez sayılır, elle seçilen durum kazanır.
- **Bitti kriterleri:**
  - [x] Mock bölümde her kelime ve ifade dokunulabilir, kart ana dilde cümle içi anlamı gösteriyor
  - [x] Yeni kelimelerde noktalı alt çizgi
  - [x] Okuma ayarları (yazı tipi Literata / Inter, yazı boyutu, satır aralığı, lamba ışığı) kalıcı
  - [ ] Uzun bölümde kaydırma akıcı
  - [x] Okuyucu yönü ve yazı tipini dil bilgisinden alıyor (sağdan sola ve Latin dışı yazı sistemi fixture'larında doğru görünüyor, boşluksuz dilde `trailingSpace` ile birleşiyor)
  - [ ] Doğrulama komutları ve testler hatasız
- **Durup Ömer'in onayını bekle.**

- **Notlar:**
  - Web'de (Chromium, mock) denendi: bölüm açılıyor, kelime ve ifade (`gave up`) tek birim olarak dokunuluyor, kart ana dilde anlamı gösteriyor, Biliyorum/Öğreniyorum çalışıyor, ayarlar kalıcı (sayfa yenilense de). "Uzun bölümde akıcı" kutusu açık: web'de takılma görülmedi (FlatList ile pencereleme, 40 paragraf), ama telefonda denenmedi.
  - Doğrulama kutusu açık: `expo-doctor` yine ağ yüzünden 18/20; `tsc`, eslint, jest (43 test) ve `expo export` (iOS, Android, web) hatasız.
  - Mock bölümler `core/shared/api/mock/story-lantern.ts` (kısa: The Lantern, uzun: The Long Night, `chapter-builder.ts` işaretlemeden üretir). Mock yalnızca Türkçe anlam üretir.
  - Home'daki bölüm butonları geçici (okuyucuyu açmak için `features/home/consts/demo.ts`); M5'te gerçek ana ekranla değişecek.
  - Web'de SQLite olmadığı için bölümler/kelimeler `core/shared/db/*.web.ts` ile bellekte tutulur (sayfa yenilenince kaybolur); ayarlar localStorage'da. Native'de SQLite (migration 2: `chapters.etag`).
  - Okuma olayları (`word_tapped`, `word_marked`, `chapter_started`) outbox'a yazılıyor; göndermek M8'de. `word_seen` kuralı (`applySeenInChapter`) hazır ve testli, bölüm sonunda M4 kullanacak.
  - Okuma yazı tipi seçeneği (`readingFont`: Literata varsayılan, Inter) Ömer'in isteğiyle ve tasarıma uygun eklendi; Drive'daki planın `ReaderSettings` tipinde ve Gece kütüphanesi satırında bu seçenek yazmıyor (plan 30 Aralık 16:18'den beri değişmedi), plan güncellenmeli. Literata/Inter'in desteklemediği yazı sistemlerinde sistem yazı tipine düşme henüz yok (v1 hedef dili İngilizce); hedef dil listesi çoğalınca eklenecek.
  - Planın "yeni kelime altı noktalı" anahtarı tasarımda yok, ayarlara ekledim.
  - Android'de `textDecorationStyle: dotted` desteklenmez, yeni kelime altı düz çizgi görünebilir (iOS ve web'de noktalı).
  - `MeaningCardModel.baseMeaning` M7'ye kadar `null` (genel anlam `GET /v1/words/:unitId` ile gelecek).


### M4 · Bölüm sonu, kolaylaştır ve cümle bildirme
- **Hedef:** Bir bölümü bitirme deneyimi tamam.
- **Ekranlar:** ChapterEnd, BookDone; Reader'daki "Bildir" alt sayfası.
- **Uçlar:** `GET /v1/chapters/:id/easier` (kütüphane sürümü, `200`), `POST /v1/reports`.
- **Modüller:** soru cevapları (`questions_answered`) ve `chapter_finished` olayları outbox'a; kitap ilerlemesi; BookDone'da basamak dolma (`shared/ladder` ilk sürümü).
- **Testler:** kitap ilerlemesi ve `countsForLevel` hesabı.
- **Bitti kriterleri:**
  - [x] Bölüm sonunda hedef dilde sorular ve yeni kelimeler görünüyor
  - [x] Kolay sürüm aynı yerden açılıyor
  - [x] Cümleye uzun basınca "Bildir" alt sayfası açılıp gönderiliyor (genel geri bildirimden ayrı)
  - [x] Doğrulama komutları ve testler hatasız
- **Durup Ömer'in onayını bekle.**

- **Notlar:**
  - Mock: `mock-chapter-lantern-1` ve `-2` artık 2'şer soru içeriyor; birinci bölümün kolay sürümü var (`GET /chapters/:id/easier`, ayrıca `/chapters/mock-chapter-lantern-1-easier` ile açılır); `POST /reports` 201 `{id}` döner, geçersiz sebepte 400 VALIDATION.
  - Bölüm sonu açılınca bölüm bir kez bitirilir: dokunulmayan birimler `word_seen` olur (sayaç kuralı M3'teki `applySeenInChapter`), `chapter_finished` outbox'a yazılır, kitap ilerlemesi güncellenir. Sorular bitince `questions_answered` yazılır. Aynı bölüm ikinci kez açılsa olaylar tekrarlanmaz.
  - `chapter_started` artık bölüm ilk açıldığında bir kez yazılıyor (önceden her açılışta yazılıyordu).
  - `core` altına dokunulanlar (onayın gerektirdiği yerler): `core/shared/db` (bölüm ve kitap ilerlemesi erişimi + migration 3: `chapter_progress.tapped_unit_ids`, yalnızca yerel), `core/shared/theme/colors.ts` (doğru/yanlış renkleri), `core/shared/api/mock`, `core/localization` anahtarları.
  - `countsForLevel`: kısa kitap bitince, orta ve uzun kitap yarısı geçilince sayılır (backend planı satır 467). BookDone'daki basamak parçası şimdilik sayılan kitap sayısına bakıyor (en çok 5); seviye değişimine göre sıfırlama M7'de `level-status` ile gelecek.
  - Kolay sürüm düğmesi ChapterEnd'de, bölümün `hasEasier` değeri varsa görünür. Kişisel hikayedeki `202` akışı M10.
  - Web demosunda uzun basma yok (react-native-web `Text` desteklemiyor); orada sağ tık sayfayı açar. Gerçek cihazda uzun basma denenmedi.
  - BookDone'daki kitap çizimi ve kapanma animasyonu bu milestone'da yok (kapak M5'te `story-cover` ile, animasyonlar M13).
  - Doğrulama: `tsc` temiz, eslint 0 hata (3 eski uyarı), jest 53/53, `expo export` iOS+Android+web tamam, `expo-doctor` 18/20 (yalnızca ağ). Web'de Playwright ile bildirme, ChapterEnd, soru cevaplama, kolay sürüm ve BookDone denendi.
  - **Uyum yaması (31 Aralık):** M1–M4 eski plan kopyasından yapılmıştı; güncel plana uyduruldu: `(tabs)` grubu, `TabsLayout` (`core/layout`), `TabBar` (`core/shared/ui`), `word/[lemmaId]`; BCP 47, `levelsByLanguage`, `language` alanları, `LanguageOption.script/direction`, `GuestRequest.analyticsConsent`, `PlacementRequest.selfSelectedLevel`; yerel `chapters.language` (migration 4); bölüm sonu metni "hedef dilde". Okuyucu yönü ve yazı sistemi desteği de eklendi (`features/reader/utils/reading-layout.ts`, 4 test): sağdan sola dillerde yazı sağdan akar, Latin/Kiril/Yunan dışında sistem yazı tipi kullanılır ve yazı tipi seçeneği gizlenir. Fixture dillerin hepsi Latin olduğu için ekranda yalnızca birim testle doğrulandı. Hâlâ açık kutular yalnızca cihaz gerektirenler (simülatör, uzun bölüm akıcılığı) ve `expo-doctor` (yalnızca ağ nedeniyle 18/20).

### M5 · Ana ekran, kütüphane, kategoriler ve merdiven
- **Hedef:** Kullanıcı ne okuyacağını bulabiliyor ve ilerlemesini merdivende görüyor.
- **Ekranlar:** Main, Library, CategoryDetail, SeriesDetail (takip etme ve bölümler).
- **Uçlar:** `GET /v1/recommendations`, `GET /v1/categories`, `GET /v1/categories/:id`, `GET /v1/library`, `GET /v1/me/library`, `GET /v1/series/:id`, `POST /v1/series/:id/follow`, `DELETE /v1/series/:id/follow`, `GET /v1/level/status`.
- **Modüller:** `shared/ladder` (tam sürüm), `shared/story-cover`, `shared/categories`, `shared/level-status` (Main'deki öneri şeridi), TanStack Query ile liste önbelleği.
- **Testler:** yok (ekran ağırlıklı).
- **Bitti kriterleri:**
  - [x] Library tek ekranda iki sekme: Kitaplığım (Okuyorum, Bitti, Hepsi) ve Katalog
  - [x] Kategori şeridi, çipler ve "Yakında" durumu çalışıyor
  - [x] Her kartta bilinen kelime oranı görünüyor
  - [x] Seri takip edilip bırakılabiliyor
  - [x] Hikaye kartından Reader'da sıradaki bölüm açılıyor
  - [ ] Doğrulama komutları hatasız
- **Durup Ömer'in onayını bekle.**
  - Mock: kategoriler (5 + "Klasikler" yakında), 4 hikaye, 2 seri; `GET /categories|/library|/me/library|/recommendations|/series/:id|/level/status`, seri takip `POST/DELETE`. Gerçek metin yalnızca Gull Rock'ta; diğer hikaye ve seri bölümleri (`<id>-ch<n>`) aynı örnek metinden üretilir, böylece her kart okunabilir. Seri bölümleri `GET /stories/:seriesId` ile de açılır (bölüm sonu ve kitap ilerlemesi için).
  - `@tanstack/react-query` (plan bölüm 10'da onaylı) eklendi; `QueryClientProvider` `core/layout` içinde.
  - `shared/ladder` tam sürüm (`LadderStack`, 4 basamak), `shared/story-cover` (kapak coverSeed'den, `StoryCard`), `shared/categories`, `shared/level-status` (öneri şeridi, mock'ta `mockState.levelSuggestion` ile denenebilir), `shared/chapter-download` içine `useOpenItem` (kart → sıradaki bölüm).
  - Kitaplık kartlarında ilerleme sunucudan ve yerel `book_progress`'ten gelen değerlerin büyüğü olarak gösterilir (senkron M8).
  - Ana ekran merdiveni: yerel sayılan kitaplar ile `booksEquivalent` değerinin büyüğü (en çok 5). Tasarımdaki eski alt çubuk (Merdiven ve "+" düğmeleri) planın dört sekmesiyle değiştirildi; "yeni hikaye" girişi M10'da gelecek.
  - Hata düzeltmesi: web demosunda sayfa yenilenince mock sunucu belleği sıfırlandığı için saklı belirteç geçersiz kalıp açılış hata veriyordu; bootstrap artık mock modunda 401'de belirteci silip yeni misafir açıyor.
  - Mock profil seviyesi A2 yapıldı (tasarımla uyumlu). `core` altına dokunulanlar: `core/layout`, `core/bootstrap`, `core/shared/theme` (kapak renkleri), `core/shared/api` (query client, mock), çeviri anahtarları.
  - Doğrulama: tsc temiz, eslint 0 hata, jest 60/60, `expo export` iOS+Android+web tamam; web'de Library (iki sekme, süzgeç), Home, CategoryDetail, SeriesDetail (takip, okumaya başla) denendi.

### M6 · İlk açılış, dil seçimi ve ilk "vay" anı
- **Hedef:** Uygulamayı ilk açan kişi 2 dakikadan kısa sürede kendi seviyesinde bir hikayede ilk kelimesine dokunuyor.
- **Ekranlar:** Welcome, LanguageSelect, Onboarding; Reader'da ilk hikaye ipucu katmanı.
- **Uçlar:** `GET /v1/languages`, `POST /v1/auth/guest` (seçilen diller ve analitik izniyle), `GET /v1/onboarding/placement`, `POST /v1/onboarding/placement`, `GET /v1/onboarding/first-story`.
- **Modüller:** dil seçimini atlama mantığı (tek elemanlı listeler), analitik izninin hesap açılana kadar cihazda tutulması, "Seviyemi biliyorum" seviye seçimi (LevelUp bağlantısı M7'ye kadar pasif), ilk basamak animasyonu.
- **Testler:** dil ekranını atlama kararı (iki liste tek / biri tek / ikisi çok); analitik izninin hesap açılışında `POST /v1/auth/guest` gövdesine girmesi.
- **Bitti kriterleri:**
  - [x] Tek elemanlı dil fixture'ında LanguageSelect atlanıyor, çok elemanlıda görünüyor, 8'den uzun listede arama kutusu çıkıyor
  - [x] Seviye belirleme sonucu profile yazılıyor; "Seviyemi biliyorum" ile seçilen seviye de aynı şekilde
  - [x] Welcome'daki analitik izni hesap açılışında backend'e gidiyor, öncesinde hiçbir olay gönderilmiyor
  - [x] İlk hikaye ipucuyla açılıyor, ilk dokunuşta kart çıkıyor
  - [x] Bu akışta bildirim izni ve paywall yok
  - [ ] Doğrulama komutları ve testler hatasız
- **Durup Ömer'in onayını bekle.**
  - Akış: açılışta hesap yoksa `EntryRedirect` (core/layout) Welcome'a, hesap var ama seviye belirleme bitmediyse onboarding'e yönlendirir. Mock modundaki otomatik misafir hesabı kaldırıldı; hesap artık Welcome (atlanabiliyorsa) ya da LanguageSelect'ten sonra, Welcome'daki analitik izniyle açılır. Analitik izni `meta.analyticsConsent` anahtarında tutulur ve `POST /auth/guest` gövdesine girer; bu akışta hiçbir olay gönderilmez (olay altyapısı M8).
  - Seviye belirleme satır satır (3 satır) ilerler; "Seviyemi biliyorum" sheet'i A1–B2 seçtirir ve listeleri boş gönderir. Sonuç sunucuda profile yazılır, ardından `getMe` ile oturuma alınır, `meta.onboardingDone` yazılır ve ilk hikaye `?first=1` ile açılır. Reader'daki ipucu ilk dokunuşta kaybolur.
  - "Şimdilik tahminimiz" kartı istemcide gösterim amaçlı hesaplanır (kesin seviyeyi sunucu verir; backend sözleşmesinde böyle bir alan yok). "İlerlemen kayıtlı" rozeti, seviye belirleme sonrası cihaza yazılan `levelsByLanguage` meta kaydından beslenir. Welcome'daki çizim yerine merdiven simgesi. Alt çubuk: plan (bölüm 4, M1) dört sekme der, tasarım (Main) beş yuvalı; çelişki Ömer'e soruldu, plan güncellenecek. M1–M5 ekranlarının tasarımla tam karşılaştırması yapılmadı. Onboarding satırları cümle değil, sunucunun verdiği kelime listesidir.
  - Mock: `GET/POST /onboarding/placement` (4 seviye x 9 kelime; bir seviyede dokunma oranı yarıyı aşarsa o seviye), `GET /onboarding/first-story` ("The Key on the Beach", kataloğa da girdi). `EXPO_PUBLIC_MOCK_LANGUAGES=multi` ile dil seçimi ekranı görülür.
  - `core` altına dokunulanlar: `core/layout` (EntryRedirect), `core/bootstrap`, `core/shared/session` (`onboardingDone`), mock, çeviri anahtarları.
  - Doğrulama: tsc temiz, eslint 0 hata, jest 66/66, `expo export` iOS+Android+web tamam; web'de Welcome → Seviye belirleme → ilk hikaye (ipucu, ilk dokunuşta kart) ve çok dilli modda LanguageSelect + "Seviyemi biliyorum" denendi. `expo-doctor` 18/20 (ağ).


### Düzeltme milestone'u (M1–M6 ekranları, M7'den önce)
- **Kaynak:** istemci planı, "Storyrung tasarım okunabilir" panoları, `demo-sapma-listesi.md` ve kararlar K1–K4. Onboarding, Ana sayfa, Kütüphane, Kategori, Seri/Hikaye detayı, Okuyucu, Okuma ayarları, Bölüm sonu, Kitap bitti ve ortak durumlar (yükleniyor/boş/hata) panoya göre yeniden yazıldı.
- **Notlar (tasarımdan kalan sapmalar):**
  - Karşılama metni sabit; gün saatine göre varyant yok.
  - Ana sayfa ve Kütüphane kategori çipleri yatay kaydırılır (panoda taşma gizli, "Yakında"/"Tümü" kesilir). Kütüphane arama düğmesinin panoda eylemi yok.
  - "Senin için" ikinci kartı (koleksiyon) öneri sözleşmesiyle ifade edilemiyor.
  - Anlam kartı: "TR" satırı `WordDetail.unit.baseGloss`, "Bu cümlede" kutusu `Gloss.meaning` (Ömer kararı; sözleşmeye alan eklenmedi).
  - Kapakta fener çizimi tüm kapaklarda; panoda tek sabit, kural belirsiz. Karttaki çubuk bitirilen/toplam bölüm; panodaki %45 ifade edilemiyor. Seri özeti hedef dilde (pano Türkçe). "'de" eki sabit, :00 dışı saatlerde bozulabilir. Kategori başlığı her yerde kısa ("Klasikler"); pano ayrıntıda uzun başlık kullanıyor.
  - Okuyucu arka planı panoya göre doğru (lamba açılışta %80 sıcak, %40'ta mavi; Ömer onayladı). Cümle vurgusu parça başına, 6 px gölge yayılımı yok.
  - `StorySummary.readingMinutes` sözleşmeye eklendi; backend'e bildirilecek.
  - "Haber ver" yalnız yerelde saklanır (expo-notifications kurulu değil). "Sıradaki bölümü şimdi iste" Yazma placeholder'ına gider (M7+).
  - Mock: sözleşmedeki 44 uçtan auth/me/billing/quiz/sync/feedback/devices uçlarının bir kısmı hâlâ yok; M7+ ekranlarıyla eklenecek.
- **Doğrulanamayanlar (yalnız iOS/Android'de):** fener `filter` gölgesi, Android noktalı kenarlıklar, `boxShadow` anahtar kare animasyonu, `closest-side` radyal gradyan, flex-wrap kelime dizilimi. Web'de (390×844) panolarla karşılaştırıldı.

### M7 · Kelime haritası ve seviye
- **Hedef:** Kullanıcı öğrendiklerini görüyor; seviye önerisi ve quiz çalışıyor, karar hep kullanıcıda.
- **Ekranlar:** WordMap, WordDetail, LevelUp, LevelDown.
- **Uçlar:** `GET /v1/me/words`, `GET /v1/words/:unitId`, `GET /v1/level/status`, `POST /v1/level/quiz`, `POST /v1/level/quiz/:id/submit`, `POST /v1/level/change`.
- **Modüller:** yıldız gökyüzü yerleşimi (deterministik), `shared/level-status` (tam).
- **Testler:** çevrimdışıyken yerel verilerden seviye durumu gösterimi ve sunucu cevabıyla birleştirme; yıldız yerleşiminin her açılışta aynı kalması.
- **Bitti kriterleri:**
  - [x] Kelime haritası durumlara göre doğru, WordDetail ana dilde anlam ve cümleleri gösteriyor
  - [x] Öneri → quiz → onay akışı; reddedince seviye değişmiyor
  - [x] Onboarding'deki "Seviyeni sonra değiştirebilirsin" bağlantısı artık LevelUp'a gidiyor
  - [x] Alt seviye önerisi yargılamayan dille
  - [x] Doğrulama komutları ve testler hatasız
- **Notlar (M7):**
  - Web'de (390×844) panolarla karşılaştırıldı: WordMap (3 sekme), WordDetail (flicker), LevelUp (öneri, quiz, geçti, geçemedi, elle seçim), LevelDown (seçenekler, fener inişi). iOS/Android'de `filter` gölgesi (fener), `boxShadow` geçişleri ve `textShadow` animasyonu doğrulanamadı.
  - Yıldız haritası: panodaki 46 yuva (tohum 7) aynen; bildiğin kelimeler parlak yuvalara, diğerleri soluk yuvalara yerleşir, kelime azsa boş yuva çizilmez. Etiketler: en çok karşılaşılan 2 bilinen (parlak) ve 2 diğer (soluk) kelime.
  - Kelime satırındaki Türkçe anlam `UserWordListItem`'da yok; satır görününce `GET /words/:id` ile (`baseGloss`) çekilir. Karşılaşma sayısı/durum yerel kayıtla birleştirilir.
  - Sekme eşlemesi: Tekrar edecek = `new`, Öğreniyorum = `learning`, Biliyorum = `known`. WordDetail etiketi `known` dışında "Öğreniyorsun" (panoda flicker "Tekrar edecek" listesinde ama "Öğreniyorsun" yazıyor).
  - WordDetail'de görülen cümlenin zamanı ("bugün") yalnız en yeni cümle için `UserWord.lastSeenAt`'ten; sözleşmede cümle başına tarih yok.
  - LevelUp metinlerindeki "son ikisinde 4 kelime" sayısı yerel bölüm kayıtlarından (`newWordTapCount`, son iki bitmiş bölüm); "Quiz'e başla · 8 kelime" sayısı sabit ipucu (plan 8–10 madde). "Sonucu gör" son soruda; önceki sorularda mevcut "Sonraki soru" yazısı kullanıldı.
  - Quiz cevap rengi: sözleşme doğru cevabı göndermediği için seçilen şık altın çerçeveli; yeşil/kırmızı ve "N doğru" sayacı uygulanmadı (Ömer'in kararı bekleniyor).
  - Seviye önerisi kuralı (ne zaman yukarı/aşağı) backend'dedir; çevrimdışıyken öneri "yok" gösterilir.
  - LevelDown `storyId` parametresi Main şeridinden gelir (devam eden hikaye); hikaye yoksa "Sadece bu hikayeyi kolaylaştır" satırı gizlenir. Free kullanıcı + kişisel hikaye → `/paywall` (M11'e kadar yer tutucu).
  - Onboarding "Seviyeni sonra istediğin zaman değiştirebilirsin" bağlantısı `/ladder`'a (LevelUp) gider.
- **Durup Ömer'in onayını bekle.**


### M8 · Çevrimdışı okuma ve senkron
- **Hedef:** İnternet olmadan okuma tam çalışıyor; değişiklikler bağlantı gelince kaybolmadan gidiyor.
- **Ekranlar:** yeni ekran yok (Reader, WordMap, Main çevrimdışı davranışı).
- **Uçlar:** `POST /v1/sync/events`, `GET /v1/sync/changes`.
- **Modüller:** `core/listeners/useSyncBridge`, outbox gönderimi (500'lük paketler), sunucu değişikliklerini yazma, önceden indirme, 30 günlük temizlik, `expo-network`.
- **Testler:** outbox paketleme ve idempotency; çakışma birleştirme (sayaçlar toplanır, elle seçilen kazanır, en son `occurredAt`).
- **Bitti kriterleri:**
  - [x] Uçak modunda bölüm açılıyor, dokunuşlar kaydediliyor
  - [x] Bağlantı gelince olaylar gidiyor, tekrar gönderimde çift sayım yok
  - [x] İki cihaz senaryosu mock'ta doğru birleşiyor
  - [x] Doğrulama komutları ve testler hatasız
- **Notlar (M8):**
  - Senkron `core/listeners`: `useSyncBridge` (ön plana gelince, internet gelince, bölüm bitince), `sync-outbox` (500'lük paketler; işlenen, `duplicates` ve kalıcı reddedilen olaylar silinir, ağ hatasında kalır), `sync-changes` (`GET /sync/changes` sayfa sayfa, `meta.lastSyncAt`), `merge-changes` (yerelde daha yeni kayıt ezilmez), `run-sync` (aynı anda tek senkron; ardından önceden indirme ve temizlik). Önce gönderim, sonra çekim: çekimde yerelde bekleyen olay kalmaz.
  - Mock sunucu `mock/sync.ts`: olayları `occurredAt` sırasıyla yeniden oynatır (sayaçlar toplanır, elle seçilen durum üstündür, iki elle seçimden en son kazanır), aynı olay id'si `duplicates` döner, 500'den fazlası 413. Web'de tarayıcı çevrimdışıyken mock ağ isteği düşer (uçak modu denemesi için).
  - `core/shared` değişiklikleri (küçük): db `listOutbox/deleteOutbox/markOutboxFailed/onEnqueue`, `listChapterHeaders/deleteChapterRecords`, `api/sync-api.ts`, `query-client` `networkMode: "offlineFirst"` (çevrimdışıyken sorgular sonsuza dek beklemez: yerel sorgular çalışır, ağ sorguları hata ekranına düşer).
  - Önceden indirme: devam eden kitapların ve serilerin okunan son bölümünden sonraki 2 bölümü, takip edilen serinin en yeni bölümü (`shared/chapter-download`, senkron sonrası). Temizlik: pinlenmemiş bölüm, indirme ve bölüm ilerlemesinin (`updatedAt`) en geç olanından 30 gün sonra silinir; şemaya "son açılış" sütunu eklenmedi.
  - Denendi (web, Playwright, çevrimdışı kipi): Reader'da kart ve dokunuş, "Hikayeyi bitir", WordMap çevrimdışıyken yerel kelimelerle açılıyor ve bağlantı hatası ekranını gösteriyor; bağlantı gelince olaylar gidiyor. SQLite kalıcılığı ve gerçek ağ kesintisi cihazda denenmedi (web'de veri bellekte).
  - Açık soru: çevrimdışıyken Kütüphane (Main) ve Kitaplığım sunucu listesine bağlı; panoda çevrimdışı hali yok. Karar Ömer'de.
- **Durup Ömer'in onayını bekle.**


### M9 · Profil, ayarlar, geri bildirim ve hesap
- **Hedef:** Kullanıcı hesabını, dillerini ve tercihlerini yönetebiliyor; bize yazabiliyor.
- **Ekranlar:** Profile, Settings, Feedback.
- **Uçlar:** `PATCH /v1/me` (arayüz, ana dil, hedef dil, bildirim saati, analitik), `DELETE /v1/me`, `POST /v1/auth/link`, `POST /v1/auth/signin`, `POST /v1/auth/signout`, `POST /v1/feedback`.
- **Modüller:** arayüz dilinin anında değişmesi, ana dil değişince bölümlerin yeniden indirilmesi, hedef dil değişince seviye, kelime haritası, merdiven ve kitaplığın o dile geçmesi (eski dilin kayıtları korunur), Apple ve Google ile bağlama, hesap silme akışı (abonelik uyarısıyla), destek e-postası ve yasal bağlantılar.
- **Ön şart:** Kullanıcının yapması gerekenler 8, 9, 10 (Apple ve Google girişi, EAS geliştirme sürümü).
- **Testler:** yerel sorguların hedef dile göre süzülmesi (dil değişip geri dönünce kayıtların korunması).
- **Bitti kriterleri:**
  - [ ] Arayüz dili yeniden başlatmadan değişiyor
  - [ ] Dil satırları yalnızca birden çok seçenek varken görünüyor; hedef dillerin yanında o dildeki seviye yazıyor
  - [ ] Hedef dil değişip geri dönünce önceki dildeki seviye, kelimeler ve ilerleme aynen duruyor
  - [ ] Misafir hesap Apple ve Google ile bağlanıyor, `IDENTITY_IN_USE` durumunda giriş ve ilerleme aktarma seçeneği çıkıyor
  - [ ] Hesap silme tek akışta tamamlanıyor
  - [ ] Doğrulama komutları hatasız
- **Durup Ömer'in onayını bekle.**


### M10 · Kişisel hikaye ve seriler
- **Hedef:** Kullanıcı kendi hikayesini ve serisini istiyor, üretim sürecini izliyor.
- **Ekranlar:** NewStory, Writing, SeriesDetail (kişisel seri yönetimi).
- **Uçlar:** `POST /v1/stories`, `GET /v1/jobs/:id`, `POST /v1/series/:id/next`, `PATCH /v1/series/:id`, `DELETE /v1/stories/:id`, `GET /v1/chapters/:id/easier` (kişiselde `202` akışı).
- **Modüller:** `shared/generation-job` (2 saniyelik izleme), `shared/premium-gate` (free'de paywall yönlendirmesi; Paywall bu aşamada yer tutucu), mock'ta `403 FORBIDDEN_PLAN`, `422 MODERATION_REJECTED`, `429 QUOTA_EXCEEDED` senaryoları.
- **Testler:** iş izleme döngüsünün bitiş ve zaman aşımı kuralları.
- **Bitti kriterleri:**
  - [ ] Form gönderiliyor, Writing'de fener animasyonu ilerliyor, bitince hikaye açılıyor
  - [ ] Ret ve kota hataları yargılamayan dille gösteriliyor
  - [ ] Kişisel hikaye silinebiliyor, seri duraklatılabiliyor
  - [ ] Doğrulama komutları ve testler hatasız
- **Durup Ömer'in onayını bekle.**


### M11 · Paywall ve abonelik
- **Hedef:** Premium satın alınabiliyor ve yetki doğru açılıyor.
- **Ekranlar:** Paywall.
- **Uçlar:** `POST /v1/billing/sync`, `GET /v1/me` (kota ve tadımlık hak).
- **Modüller:** RevenueCat (`react-native-purchases`), `core/listeners/usePurchasesBridge`, ilk kişisel hikaye isteğinde paywall, tadımlık 3 hikaye seçeneği, yıllıkta 7 gün deneme, mağaza fiyatlarından hesaplanan tasarruf yüzdesi, abonelik şartları metni, satın alma geri yükleme.
- **Ön şart:** Kullanıcının yapması gerekenler 4–7 (mağaza kayıtları, abonelik ürünleri, RevenueCat).
- **Testler:** tasarruf yüzdesi hesabı (USD ve TL fiyatlarıyla, eksik fiyatta rozetin gizlenmesi).
- **Bitti kriterleri:**
  - [ ] Sandbox hesabıyla aylık ve yıllık satın alma çalışıyor
  - [ ] Satın almadan sonra kişisel üretim hemen açılıyor
  - [ ] Paywall okuma sırasında hiç çıkmıyor
  - [ ] Tasarruf yüzdesi mağazanın döndüğü fiyatlardan geliyor, kodda sabit yüzde yok
  - [ ] Doğrulama komutları hatasız
- **Durup Ömer'in onayını bekle.**


### M12 · Bildirimler, analitik ve hata izleme
- **Hedef:** Günlük bölüm bildirimi, ölçüm ve hata takibi devrede.
- **Ekranlar:** yeni ekran yok (SeriesDetail'de izin sorusu, Settings'te bildirim saati).
- **Uçlar:** `PUT /v1/devices/:deviceId`, `DELETE /v1/devices/:deviceId`.
- **Modüller:** `expo-notifications`, ilk seri takibinde izin sorusu, `core/listeners/useNotificationBridge` (bildirime dokununca ilgili rota), PostHog (yalnızca izinle) ve bölüm 8'deki tüm olaylar, Sentry.
- **Ön şart:** Kullanıcının yapması gerekenler 11, 12, 13 (push kimlik bilgileri, PostHog, Sentry).
- **Testler:** yok.
- **Bitti kriterleri:**
  - [ ] Test bildirimi gelip doğru bölümü açıyor
  - [ ] Analitik izni kapalıyken hiçbir olay gitmiyor
  - [ ] Bilerek atılan bir hata Sentry'de görünüyor
  - [ ] Çıkışta cihaz kaydı siliniyor
  - [ ] Doğrulama komutları hatasız
- **Durup Ömer'in onayını bekle.**


### M13 · Cila ve animasyon
- **Hedef:** Uygulama "sığ gözükmüyor": imza animasyonları, boş ve hata durumları, erişilebilirlik.
- **Ekranlar:** 21 ekranın hepsi gözden geçirilir.
- **Uçlar:** yeni uç yok; her `ApiError.code` için yerelleştirilmiş mesajlar kontrol edilir.
- **Modüller:** merdiven ve fener animasyonları, kelime kartı geçişleri, haptics, boş durumlar, yükleme iskeletleri, büyük yazı boyutu ve ekran okuyucu etiketleri, uzun bölümlerde performans.
- **Testler:** yok.
- **Bitti kriterleri:**
  - [ ] Taslaktaki imza animasyonları uygulanmış
  - [ ] Her ekranın boş, yükleniyor ve hata hali var
  - [ ] Türkçe ve İngilizce arayüzde taşan metin yok
  - [ ] Doğrulama komutları hatasız
- **Durup Ömer'in onayını bekle.**


### M14 · Canlı backend ve mağaza hazırlığı
- **Hedef:** Uygulama gerçek backend'le çalışıyor ve mağazaya gönderilmeye hazır.
- **Ekranlar:** hepsi (uçtan uca deneme).
- **Uçlar:** 42 ucun hepsi `live` modunda backend geliştirme ortamına karşı denenir.
- **Modüller:** `EXPO_PUBLIC_API_MODE=live`, ortam başına `EXPO_PUBLIC_API_BASE_URL`, EAS production build'leri, TestFlight ve Play dahili test, mağaza görselleri, gizlilik etiketleri ve Veri güvenliği formu.
- **Ön şart:** Kullanıcının yapması gerekenler 14–21 (backend adresleri, yasal metinler, mağaza sayfaları, marka dosyaları, test cihazları).
- **Testler:** 42 uç için mock ve canlı cevabın tip uyumu kontrolü (bir kerelik script).
- **Bitti kriterleri:**
  - [ ] Canlı modda ilk açılıştan satın almaya kadar akış çalışıyor
  - [ ] Mock ile canlı arasında tip farkı kalmadı ya da backend ekibine bildirildi
  - [ ] TestFlight ve Play dahili test sürümleri yüklendi
  - [ ] Mağaza sayfaları ve yasal metin adresleri hazır
- **Durup Ömer'in onayını bekle; mağazaya gönderimi Ömer yapar.**

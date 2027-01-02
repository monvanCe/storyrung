# Storyrung kuralları

Her oturumun başında önce bu dosyayı, sonra `docs/MILESTONES.md`'yi oku ve şu anki milestone'dan devam et. Kaynak plan: Drive claude/Storyrung/storyrung-client-plani.md.

# architecture-structure
---
description: |
  Bu kurallar pazarlığa açık değildir, her görevde uygula. Kod src/ altında beş net alandan oluşur: app (yalnızca rotalar), core, core/shared, shared/<shared-adi> ve features/<feature-adi>.
  - app: Expo Router rota klasörüdür. Yalnızca _layout dosyaları ve ince rota dosyaları bulunur; her rota dosyası ekranı ilgili feature'ın index'inden re-export eder. Rota dosyasında mantık, stil veya state olmaz.
  - core: İskelettir; uygulama genelinde aktif çalışan yapıları barındırır (bootstrap: font, splash, veritabanı migration, oturum geri yükleme; listeners/bridge'ler: auth oturumu, senkron, bildirim, satın alma; localization; core/utils). Redux kullanılmaz. Kendi iskeleti vardır ve korunur. "Feature mimarisine uymuyor", "kullanılmıyor gibi", "gereksiz" silmek için sebep değildir; core altında değişiklik gerekiyorsa önce dur ve bana sor.
  - core/shared: shared ve features modüllerinin ortaklaşa kullandığı genel altyapıdır; ui (button, icon-button, sheet, modal, toast, screen, text, dynamic-svg vb.), theme (Gece kütüphanesi renk, font, boşluk, hareket sabitleri), api (http-client ve iskeletin kullandığı servisler: auth, me, billing, config, sync, devices), utils (tarih, stil birleştirici, analytics track), db (SQLite bağlantısı, migration'lar, tablo tanımları), session (oturum ve plan erişimi: useSession, usePlan, isPremium), assets (fontlar, ikonlar, sesler) ve ortak temel types barındırır.
  - shared/<shared-adi>: core veya features tarafından kullanılan, iskelette tek başına aktif çalışmayan izole ortak modüllerdir (örneğin shared/word-card, shared/word-progress, shared/premium-gate, shared/story-cover, shared/ladder, shared/chapter-download, shared/level-status, shared/generation-job, shared/categories). src/shared kök dizini doğrudan components, hooks, services gibi ortak havuz klasörlerine bölünmez; her ortak birim shared/<shared-adi> altında izole edilir.
  - features/<feature-adi>: Bir ekranı ya da ekran grubunu oluşturan, rotalardan mount edilen izole feature modülleridir.
globs:
alwaysApply: true
---

# import-rules
---
description: |
  Katman bağımlılık yönleri kesin olarak şu şekildedir:
  0. app (rotalar) yalnızca features/<feature-adi> index'lerini ve core'un layout için açtığı index'i import edebilir. core; core/shared/*, shared/<shared-adi> ve features/<feature-adi> modüllerini kendi index sınırları üzerinden import edebilir.
  1. Feature modülleri; shared/<shared-adi> modüllerini (index alias ile) ve core/shared/* altyapısını (ui, theme, utils, db, session, assets) import edebilir.
  2. Shared/<shared-adi> modülleri; core/shared/* ve gerekli harici paketleri import edebilir, ancak hiçbir feature modülünü import edemez.
  3. Feature modülleri birbirini ASLA import edemez. Feature'lar arası geçiş yalnızca rota yolu (string) ile yapılır.
  4. Shared/<shared-adi> modülleri birbirini ASLA import edemez.
  5. Modül içi dosyalar yalnızca kendi modülleri içindeki diğer dosyaları doğrudan relative path ile import edebilir; katmanlar arası tüm import'lar index veya alias üzerinden yapılır.
  6. http-client (core/shared/api), veritabanı erişimi, oturum/plan erişimi, analytics track ve modal/sheet UI kabukları her zaman core/shared/* altından alınır; feature veya shared modüllerinde kopyalarını oluşturma.

  Sınır İzolasyonu ve Adaptasyon (Index Boundary):
  Modül içindeki kodun dış dünyadaki isimlendirmelerden izole kalması için modül içinde sabit ve genel isimler kullanılır. Dış katmanlardan alınan veya üst katmanlara (core, app) sunulan tüm bağımlılık eşleştirmeleri, yalnızca modülün kökündeki index.ts veya index.tsx dosyası üzerinden re-export ve alias yöntemiyle (örneğin: export { externalName as internalModuleName } from "...") gerçekleştirilir. Alt klasörlerdeki (hooks, utils, components, services vb.) hiçbir dosyadan doğrudan üst katmanlara veya dış modüllere dağıtım/adaptasyon yapma; tüm dış sınır geçişlerini index dosyasında merkezileştir.
globs:
alwaysApply: true
---

# public-api
---
description: Bir feature veya shared/<shared-adi> modülü dışarıya sadece kendi index.ts veya index.tsx dosyası üzerinden açılır. Dışarıdan iç dosyalara derin import yapma; modül içindeki dosyalar ise kendi aralarında doğrudan import edebilir.
globs:
alwaysApply: true
---

# types
---
description: |
  Tüm type dosyaları .d.ts uzantılıdır ve type import/export kullanılmaz.
  Bulunduğu klasörün, modülün veya feature'ın adını taşıyan .d.ts dosyası açma (örneğin reader/types/reader.d.ts, word-card/types/word-card.d.ts gibi isimler yasaktır). Bunun yerine tipleri temsil ettikleri konuya/işe göre ayrı .d.ts dosyalarına böl (örneğin token-render.d.ts, meaning-card.d.ts, outbox.d.ts, level-suggestion.d.ts).
  Ortak/genel tipler core/shared/types altında, uygulama iskeleti tipleri core/types altında, modül veya feature'a ait tipler ise ilgili modül veya feature'ın types/ klasöründe yer alır.
globs:
alwaysApply: true
---

# allowed-folders
---
description: Her bir shared/<shared-adi> ve features/<feature-adi> modülü içinde SADECE şu klasörler açılabilir: types, hooks, services, utils, assets, localization, components, store, consts. Bu liste dışında klasör açma. İzinli klasörlerin içinde alt klasör (iç içe klasör) açma; dosyalar doğrudan bu klasörlerin içinde yer alır. İlgili modül içinde hiçbir dosya bu klasörlerin dışında kök dizinde duramaz; bu klasörlerin dışında yalnızca index.ts veya index.tsx bulunabilir. Dosya adı içeriği anlatmak zorunda değildir (utils.ts, consts.ts gibi adlar serbesttir); neyin utils'i olduğunu bulunduğu feature veya shared/<shared-adi> modülü söyler. Sabitler (consts) ait olduğu modülün consts klasörüne konur; core/consts açılmaz. Bu klasör kısıtı core ve core/shared için geçerli değildir; onlar kendi iskelet yapısını korur.
globs:
alwaysApply: true
---

# placement-decision-tree
---
description: |
  Bir şey nereye konur?
  0) Sadece bir rota tanımı mı? -> app (ince dosya, feature index'inden re-export).
  1) Uygulama iskeletinde doğrudan yer alan ve aktif çalışan bir yapı mı (bootstrap, auth/senkron/bildirim/satın alma bridge'leri, localization store)? -> core.
  2) shared ve features modüllerinin ortak kullandığı domain-bağımsız genel altyapı mı (UI kabukları, tema, http-client ve iskelet servisleri, veritabanı, oturum/plan erişimi, analytics, ortak asset/type)? -> core/shared.
  3) Sadece tek bir feature mı kullanıyor veya feature iskeletinin parçası mı? -> o feature'ın içine koy (features/<feature-adi>).
  4) core veya features tarafından kullanılan, iskelette tek başına aktif olmayan izole bir ortak modül mü (word-card, word-progress, premium-gate, story-cover, ladder, chapter-download, level-status, generation-job, categories gibi)? -> ilgili ortak modülün içine koy (shared/<shared-adi>).
  Tek yerde kullanılan şey kullanıldığı yere aittir. MVC'den kalma "hepsi bir klasörde toplansın" düzeni yasak: src/shared kökünde doğrudan shared/components, shared/hooks veya shared/utils havuzları açma; core/consts açma.
globs:
alwaysApply: true
---

# localization
---
description: Tüm modüller merkezi core i18n store'u ve t fonksiyonunu kullanır; dil dosyaları core/localization altında düz json'dur (tr.json, en.json) ve LANGUAGE sabitleri core/localization/index.ts'tedir. Arayüz dili çalışırken değişebilir; metinler her zaman t ile okunur, sabit metin yazılmaz. Ana dil ve hedef dil listeleri koda yazılmaz, backend'den gelir. Modül içi locale listener veya kopya LANGUAGE sabiti açma. Kelime anlamları (gloss) arayüz metni değildir, veriden gelir ve localization dosyalarına konmaz.
globs:
alwaysApply: true
---

# scope
---
description: Ömer'in onayı olmadan yeni npm paketi ekleme; onaylı paketler bu planın Dependency'ler bölümündekilerdir. Mevcut isimlendirmeyi korumak zorunda değilsin, bu kurallara uyan isimleri kullan. Yapısal değişikliklerden sonra tsc --noEmit, npx expo-doctor, eslint ve npx expo export ile doğrulama yap.
globs:
alwaysApply: true
---

# simplicity
---
description: En sade çözümü seç. İhtiyaç olmadan soyutlama, wrapper, ek katman, genel amaçlı yardımcı veya "ileride lazım olur" kodu ekleme. Görevin gerektirdiğinden fazla değişiklik yapma. Bir şey tek yerde kullanılıyorsa onu genelleştirme. Aynı işi yapan iki yol varsa birini bırak. Dev-tools minimal kalır.
globs:
alwaysApply: true
---

# solid-isolation
---
description: Her dosya ve fonksiyon tek bir sorumluluğa sahip olsun. Modülün index.ts veya index.tsx dosyası üst seviye orkestratör ve dış re-export/alias noktasıdır; detaylar utils, hooks, services gibi izinli klasörlere ayrılır. Davranışı değiştirmek için mevcut kodu düzenlemek yerine genişletilebilir yapı kur. Bir feature'ı silip geri koyduğunda (rota dosyası hariç) geri kalan uygulama derlenmeye devam etmeli: izolasyonu bununla ölç.
globs:
alwaysApply: true
---

# script-execution
---
description: |
  Context tüketimini azaltmak ve toplu okuma/analiz/düzenleme işlerini hızlandırmak için görev sırasında tek seferlik yardımcı script (Node veya shell) yazabilir ve çalıştırabilirsin. Harici npm paketi kurma; mevcut standart araçları ve proje bağımlılıklarını kullan. Scriptleri repoda kalmayacak şekilde geçici bir yerde tut. Görev bittiğinde yazdığın geçici scriptlerin tamamını temizle.
globs:
alwaysApply: true
---

# ready-commands
---
description: |
  Hazır talimatlar. Komut adı verildiğinde ilgili görevi uygula; örnekleme yapma. Önce dosya ağacını çıkar, src/app, src/core, src/core/shared/*, src/shared/* ve src/features/* altındaki tüm dizinleri ve dosyaları sırayla tara (node_modules, ios/, android/, .expo, build çıktıları hariç), bir modülü tamamlamadan diğerine geçme. Bağlam sınırı dolarsa kaldığın yeri belirtip devam için onay iste; işlem sonunda taranan ve atlanan dizinleri raporla. Yalnızca gerçek ve gerekli bulgular varsa aksiyon al; müdahale gerektiren bir durum yoksa bunu açıkça belirtip işlemi sonlandır.
  - check-structure: Tüm mimari, klasör, boundary ve kod kurallarına aykırı durumları tespit et ve düzelt; core altında değişiklik yapmadan önce onay iste.
  - audit-imports: Katmanlar arası import yönlerini ve index boundary kuralını denetle; derin import'ları, feature-feature veya shared-shared çapraz import'larını, core/shared'da zaten var olan util/UI/i18n kopyalarını tespit et ve düzelt; core altında değişiklik gerekiyorsa onay iste.
  - audit-types: Type yerleşim ve isimlendirme kurallarını denetle; aykırı, ölü veya tekrarlayan tipleri raporla; onay sonrası düzelt.
  - logic-optimization: Mantıksal akışı incele, davranışı değiştirmeden sadeleştirilebilecek noktaları tek tek sun; onay verildikten sonra uygula.
  - clear: Boş, kullanılmayan veya atıl dosya, klasör, sabit ve eski artıkları temizle; core altında silme veya değişiklik yapmadan önce onay iste.
  - dependencies: Mevcut paketlerin güncelliğini kontrol et (npx expo install --check), yeni paket ekleme; gereksiz cache ve build kalıntılarını temizleyip doğrulama (tsc --noEmit, npx expo-doctor) yap; değişiklikleri raporla.
  - verify: tsc --noEmit, npx expo-doctor, eslint ve npx expo export çalıştır, hataları dosya/satır bazında raporla; kapsam dışı değişiklik yapma.
globs:
alwaysApply: true
---

# design-fidelity
---
description: Tasarımı birebir uygula (ölçü, renk, font, tüm animasyon ve efektler). Tasarımda olmayan öğe icat etme; plan ve tasarım dosyalarına dokunma. Bir efekt birebir uygulanamıyorsa dur ve Ömer'e sor. Çelişkiyi sessizce çözme.
globs:
alwaysApply: true
---

# MEB EBA SCORM 1.2 Proje Kuralları & Standartları

Bu projede üretilen tüm SCORM paketleri ve SCORM oluşturucu jeneratör modülleri aşağıdaki MEB EBA ve SCORM 1.2 standartlarına strictly uymalıdır:

1. **Paket Yapısı:** ZIP açıldığında `imsmanifest.xml` ve `index.html` doğrudan kök dizinde yer alır. Üst klasör sarmalaması yapılmaz.
2. **SCORM 1.2 API Entegrasyonu:** `LMSInitialize("")`, `LMSFinish("")`, `LMSCommit("")` çağrıları tekil yönetilir. `cmi.core.lesson_status` (`incomplete`, `completed`, `passed`, `failed`), `cmi.core.score.raw` (0-100), `cmi.core.session_time` (`HH:MM:SS`) alanları eksiksiz güncellenir.
3. **Çevrimdışı / Tam Bağımsızlık:** CDN, Google Fonts, YouTube iframe veya harici URL kullanılmaz. Tüm asset'ler bağıl yollarla (`assets/...`) sunulur.
4. **Dosya Adlandırma:** Küçük harf ve kısa çizgi (`-`) kullanılır. Türkçe karakter ve boşluk kullanılmaz.
5. **Erişilebilirlik (WCAG 2.1 AA):** Tüm butonlar ve şıklar klavye ile erişilebilir, yüksek kontrastlı ve min 44x44px dokunma alanına sahiptir.

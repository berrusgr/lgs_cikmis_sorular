---
name: eba-scorm-12
description: Türkiye Cumhuriyeti MEB EBA platformu ile %100 uyumlu, çevrim içi/dışı çalışan SCORM 1.2 paket üretimi, imsmanifest.xml yapısı, scorm-api.js entegrasyonu, WCAG 2.1 AA erişilebilirlik ve harici bağımlılıksız (offline) içerik mimarisi standartları.
---

# T.C. MEB EBA SCORM 1.2 Paket Oluşturma Standartları

Bu beceri (skill), MEB EBA (Eğitim Bilişim Ağı) platformuna sorunsuz yüklenebilen ve doğrudan çalıştırılabilen SCORM 1.2 dijital içerik paketlerinin mimarisini, teknik kurallarını ve dosya hiyerarşisini tanımlar.

## 1. Dosya Hiyerarşisi & ZIP Yapısı (Çok Kritik)
- Paket kökünde **doğrudan** `imsmanifest.xml` ve `index.html` yer almalıdır.
- ZIP paketi içinde **asla kapsayıcı üst klasör (kök klasör)** oluşturulmamalıdır.
- Yanlış: `eba-scorm-paketi.zip/eba-scorm-paketi/imsmanifest.xml`
- Doğru: `eba-scorm-paketi.zip/imsmanifest.xml`

```text
eba-scorm-paketi.zip
├── imsmanifest.xml
├── index.html
├── css/
│   └── app.css
├── js/
│   ├── scorm-api.js
│   ├── app.js
│   └── accessibility.js
├── assets/
│   ├── images/
│   ├── audio/
│   ├── video/
│   ├── captions/
│   └── fonts/
└── documentation/
    ├── README.txt
    ├── TEST-RAPORU.txt
    └── DOSYA-LISTESI.txt
```

## 2. SCORM 1.2 Manifest (`imsmanifest.xml`) Kuralları
- Sadece **SCORM 1.2** şeması kullanılmalıdır (SCORM 2004, xAPI kullanma).
- XML encoding `UTF-8` olmalıdır.
- Türkçe karakter, boşluk veya özel sembol içeren ID ve dosya yolları kullanılmamalıdır.
- Dosya yollarında ters eğik çizgi (`\`) değil ileri eğik çizgi (`/`) kullanılmalıdır.
- Standart Manifest Yapısı:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-EBA-01" version="1.0"
          xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
          xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p1p2"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p1p2 adlcp_rootv1p1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-1">
    <organization identifier="ORG-1">
      <title>[ICERIK_ADI]</title>
      <item identifier="ITEM-1" identifierref="RES-1">
        <title>[ICERIK_ADI]</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
      <!-- Tüm bağımlı assets/css/js dosyaları buraya eklenir -->
    </resource>
  </resources>
</manifest>
```

## 3. SCORM API Entegrasyonu (`js/scorm-api.js`)
1. **API Arama:** `window.parent`, `window.opener` ve üst pencereler güvenli sayaç döngüsüyle (max 10-20 adım) aranır.
2. **Başlatma:** `LMSInitialize("")` tek bir kez çağrılır.
3. **Varsayılan Durum:** İçerik ilk açıldığında `cmi.core.lesson_status` -> `incomplete` yapılır.
4. **Tamamlama/Başarı:**
   - Tamamlandı ve değerlendirme yoksa: `completed`
   - Başarı eşiği geçildiyse: `passed`
   - Tüm haklar bitti ve baraj geçilemediyse: `failed`
5. **Puanlama:** `cmi.core.score.min` = 0, `cmi.core.score.max` = 100, `cmi.core.score.raw` = hesaplanan puan.
6. **Oturum Süresi:** `HH:MM:SS` formatında `cmi.core.session_time` alanına aktarılır.
7. **Çıkış Durumu:** Bitmediyse `cmi.core.exit` = `suspend`, bittiyse `cmi.core.exit` = `""`.
8. **Kapanış:** `LMSFinish("")` yalnızca tek bir kez çağrılır. `pagehide`, `visibilitychange` ve `beforeunload` olayları güvenli ele alınır.
9. **Offline/Standalone Modu:** LMS API bulunamadığında uygulama çökmez, konsola bilgi yazarak bağımsız modda çalışmaya devam eder.

## 4. Sıfır Harici Bağımlılık (Offline / Standalone Garantisi)
- **Kesinlikle Yasak:** CDN (Bootstrap, Tailwind CDN, FontAwesome, Google Fonts, YouTube iframe, harici API/Analiz kodları).
- **Zorunluluk:** Tüm fontlar, CSS, JS, görseller (WebP/PNG), sesler (MP3) ve videolar (MP4) paket içerisindeki `assets/` klasöründe lokal olarak yer almalıdır.

## 5. Dosya Adlandırma Kuralları
- Küçük harf ve kısa çizgi (`-`) kullanılır: `soru-01.webp`, `dogru-cevap.mp3`.
- Türkçe karakter (`ç, ğ, ı, ö, ş, ü`), boşluk, `%20`, parantez veya özel simgeler **kesinlikle kullanılmaz**.

## 6. Erişilebilirlik (WCAG 2.1 AA) & Mobil/Dokunmatik Uyum
- Tüm butonlar ve şıklar klavye (`Tab`, `Enter`, `Space`) ile tam erişilebilirdir.
- `:focus-visible` stili belirgin ve yüksek kontrastlıdır.
- Dokunmatik ekranlarda dokunma hedefleri minimum `44x44 CSS px` büyüklüğündedir.
- Sayfa dili `<html lang="tr">` ve kodlaması UTF-8'dir.
- `dvh` (Dynamic Viewport Height) ve `clamp()` ile iframe içerisinde taşma/scroll oluşması engellenir.

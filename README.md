# Saha Kütüphanesi (Field Library)

İnsani yardım standartları için bağımsız, gayriresmî, çevrimdışı Android okuyucusu.
Sphere, Humanitarian Standards Partnership (HSP) veya standartları yayımlayan kuruluşlarla bağı yoktur.

## Ne yapar

- 11 standardın kataloğu (Sphere, CHS, CPMS, INEE, HIS, MSCM, LEGS, MERS, MISMA, SEADS, ULS) + kendi PDF'leriniz
- Yayıncının resmî sayfası uygulama içinde açılır; oradaki PDF bağlantısına dokununca dosya kütüphaneye kaydedilir
- Çevrimdışı PDF okuyucu: içindekiler, belgede arama, sayfaya git, yakınlaştırma, kaldığın yerden devam
- Cihazdaki tüm belgelerde arama (Türkçe ve Arapça harf duyarsız), yer imleri ve notlar
- Arayüz: Türkçe, İngilizce, Arapça (sağdan sola)

Uygulamanın içinde hiçbir el kitabı metni yoktur; telif hakları yayıncılarına aittir.

## Yapı

- `app/src/main/java/.../MainActivity.java` — ince Android kabuğu (bağımlılık yok)
- `app/src/main/assets/www/` — arayüz (HTML/JS), `vendor/pdfjs` = PDF.js 6.5.438 legacy build (Apache 2.0)
- `.github/workflows/build.yml` — her `main` push'unda debug APK derler; APK'yı artifact olarak ve `apk` dalına koyar

## Derleme

    ./gradlew assembleDebug

Çıktı: `app/build/outputs/apk/debug/app-debug.apk` (JDK 17, Android SDK 35 gerekir).

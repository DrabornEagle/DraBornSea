# DraBornSea · geliştirici rehberi

## Kaynak kod ve derleme

Node.js 24 ile proje kökünde çalıştır.

```sh
npm ci
npm test
npm run build
npm start
```

`src/` altındaki Preact bileşenleri ve Supabase istemcisi esbuild ile `web/app.js` dosyasına derlenir. Stil ve görseller `web/` altında bulunur. Ortak kodu değiştirdikten sonra kökte `npm run build` çalıştır ve önizlemeyi yenile. Hazır arayüzü denemek için kökte npm kurulumu gerekmez. Web yayını için sadece `web/` içeriği [ana deponun DraBornSea dizinine](https://github.com/DrabornEagle/DrabornEagle_Web/tree/main/DraBornSea) kopyalanır.

## Android

- Paket adı `com.draborneagle.drabornsea`, versionName `0.2`, versionCode `2`. Başlangıç API 26, hedef API 36.
- Sistem WebView yalnızca uygulama içindeki dosyaları güvenilir yerel HTTPS kökeninde açar. Harici bağlantılar uygun uygulamaya yönlendirilir. Fotoğraf seçimi sistem belge seçicisiyle çalışır.
- **Actions → DraBornSea Android → Run workflow** ile test APK’sı üret. Test imzası geçicidir. Telefonundaki kalıcı imzalı sürümü güncellemek için release APK kullan.
- Yeni kalıcı imzalı çıktıları GitHub'da derlemek için güvenilir ana dalda iki Actions secret gerekir. `SEA_KEYSTORE_BASE64` tek girişli PKCS12 dosyasına ait Base64 verisidir. `SEA_STORE_PASSWORD` bu dosyanın parolasıdır. Özel anahtarları, parolaları veya Base64 verisini hiçbir zaman kaynak koda koyma. Tanımlandıktan sonra ana dalda **sign** seçeneğiyle derle.
- Yerel release için JDK 21 ve Android SDK platform 36, Build Tools 36.0.0 ile `SEA_KEYSTORE` ve `SEA_PASS_FILE` ortam değişkenlerini özel dosyaların mutlak yollarına ayarlayıp `bash android/build.sh` çalıştır.
- `releases/` dizininde imzalı sürüm ve güncel SHA256SUMS dosyası birlikte yayımlandığında **Verified APK release** paketi, imzayı, sürüm bilgisini ve web varlıklarını karşılaştırır. Kontroller geçerse GitHub Releases üzerinden dağıtır.

## İşletme ve rezervasyon

1. Üye **Profilim → İşletme başvurusu** altında işletme adı, telefon, bölge ve tanıtım ile başvurur. Yönetici işletme bilgilerini bağımsız olarak kontrol edip durumu Onaylı yapar.
2. İşletme görsel, buluşma noktası, etkinlik, süre ve en az bir gelecek seans ekler. Seanslar Türkiye saatiyle kaydedilir. Tek girişte en fazla 120 seans eklenebilir.
3. Müşteri talepte bulununca sunucu satırı kilitler, fiyatı hesaplar ve yeri ayırır. Kullanıcının aynı seansta tek bir aktif kaydı olabilir. İşletmenin kendi seansına rezervasyon yapması kapalıdır.
4. İptal ve ret kontenjanı iade eder. Seyahat bittikten sonra işletme kaydı tamamlayabilir. Üye yalnızca bu durumda değerlendirme girebilir.
5. İşletme tekne konumunu sadece kullanıcının izniyle ve ön planda paylaşır. Veritabanında tek güncel konum tutulur. Durdurma konumu kaldırır. İstemci koparsa 150 saniyeden eski konum katalogda gösterilmez.

## Supabase ve doğrulama

Yeni kurulumda önce [temel şemayı](../backend/schema.sql), ardından [v0.2 geçişini](../backend/v02.sql) bir kez uygula. v0.1 üzerinde yalnızca ikinci dosya gerekir. Proje sahibi kontrol ettiği Auth hesabının UUID değerini özel `dsea_private.admins` tablosuna ekler. `src/config.mjs` yalnızca genel URL ve yayınlanabilir anahtar içerir.

Tablolar özel şemadadır. İstemciye doğrudan tablo yetkisi verilmez. Genel katalog ve oturum gerektiren işlemler iki RPC üzerinden yürür. Realtime bildirimi yalnızca verinin yenilenmesi gerektiğini iletir. Açık uygulama 20 saniyede bir ve görünür olduğunda yeniden sorgular. Fotoğraflar herkese açık JPEG olarak saklanır.

`node scripts/test-db.mjs` tek bir SQL testi üretir. İzole bir deneme şeması kullanır, Auth kullanıcısı oluşturmaz ve işlemi geri alır. Canlı müşteri verisiyle test yapılmamalıdır. Ödeme alma, poliçe kesme, harici otel envanteri ve arka planda konum takibi v0.2 kapsamına dahil değildir.

## Raporlama ve özel mesajlar

- Hizmet başlangıcı Europe/Istanbul takvimine çevrilir. Hafta pazartesi başlar. Tamamlanan kayıtların müşteri sayısı, cirosu ve komisyonu işletmeye ve güne göre toplanır. Kişi sayısı tekrar eden müşterileri ayrı katılımlar olarak sayar.
- VIP araç ve otelde birim sayısından ayrı kişi sayısı kaydedilir. Eski kayıtlarda birim sayısı kullanılır. Kişi başı komisyon toplam fiyatı aşamaz. Yüzdelik oran 0–100 arasında ayarlanır. Komisyon rezervasyon oluşturulurken sabitlenir. Raporlar tahsilat takibi yapmaz.
- Her üyenin yöneticiyle bir destek konuşması vardır. Açık konuşma 4,5 saniyede bir, yönetici kutusu 5 saniyede bir yenilenir. İstemci 60 mesajlık sayfalar alır. Mesaj içeriği genel yayın kanalına gönderilmez.
- `tests/browser.mjs` Playwright ile örnek oturumlarda mobil ve masaüstü akışlarını doğrular. `tests/postgres.sql` yalnızca boş, tek kullanımlık PostgreSQL test sunucusunda gerekli servis arayüzlerini taklit eder. Canlı veritabanına uygulanmaz.

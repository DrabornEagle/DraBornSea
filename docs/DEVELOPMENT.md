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

- Paket adı `com.draborneagle.drabornsea`, versionName `0.4`, versionCode `1`. Başlangıç API 26, hedef API 36.
- Sistem WebView yalnızca uygulama içindeki dosyaları güvenilir yerel HTTPS kökeninde açar. Harici bağlantılar uygun uygulamaya yönlendirilir. Fotoğraf seçimi sistem belge seçicisiyle çalışır.
- **Actions → DraBornSea Android → Run workflow** ile test APK’sı üret. Test imzası geçicidir. Telefonundaki kalıcı imzalı sürümü güncellemek için release APK kullan.
- Yeni kalıcı imzalı çıktıları GitHub'da derlemek için güvenilir ana dalda iki Actions secret gerekir. `SEA_KEYSTORE_BASE64` tek girişli PKCS12 dosyasına ait Base64 verisidir. `SEA_STORE_PASSWORD` bu dosyanın parolasıdır. Özel anahtarları, parolaları veya Base64 verisini hiçbir zaman kaynak koda koyma. Tanımlandıktan sonra ana dalda **sign** seçeneğiyle derle.
- Yerel release için JDK 21 ve Android SDK platform 36, Build Tools 36.0.0 ile `SEA_KEYSTORE` ve `SEA_PASS_FILE` ortam değişkenlerini özel dosyaların mutlak yollarına ayarlayıp `bash android/build.sh` çalıştır.
- `releases/` dizininde imzalı sürüm ve güncel SHA256SUMS dosyası birlikte yayımlandığında **Verified APK release** paketi, imzayı, sürüm bilgisini ve web varlıklarını karşılaştırır. Kontroller geçerse GitHub Releases üzerinden dağıtır.

### Android App Bundle

İmzalı APK derlemesinden sonra aynı ortamda `BUNDLETOOL_JAR` değişkenini bundletool-all 1.18.2 dosyasının mutlak yoluna ayarla. `bash android/bundle.sh` komutu kaynakları protokol arabelleği biçiminde derler, temel modülü oluşturur, AAB dosyasını aynı kimlikle imzalar ve doğrular. Çıktı `android/out/DraBornSea.aab` konumundadır. AAB ve imzalama dosyaları bu depoya eklenmez.

v0.4 için sürüm kodu 1 olarak ayarlandı. Bu sürüm, kodu 2 veya 3 olan APK’ların üzerine kurulamaz. Gelecekteki güncellemelerde dağıtılmış en yüksek sürüm kodunun üzerine çık.

## İlan ve rezervasyon

1. Üye **Profilim → İlan Başvurusu** altında ad veya marka, telefon, bölge ve tanıtım ile başvurur. Yönetici başvuruyu bağımsız olarak kontrol edip durumu Onaylı yapar.
2. İlan sahibi görsel, buluşma noktası, etkinlik, süre ve en az bir gelecek seans ekler. Seanslar Türkiye saatiyle kaydedilir. Tek girişte en fazla 120 seans eklenebilir.
3. Müşteri talepte bulununca sunucu satırı kilitler, fiyatı hesaplar ve yeri ayırır. Kullanıcının aynı seansta tek bir aktif kaydı olabilir. İlan sahibinin kendi seansına rezervasyon yapması kapalıdır.
4. İptal ve ret kontenjanı iade eder. Seyahat bittikten sonra ilan sahibi kaydı tamamlayabilir. Üye yalnızca bu durumda değerlendirme girebilir.
5. İlan sahibi tekne konumunu sadece kullanıcının izniyle ve ön planda paylaşır. Veritabanında tek güncel konum tutulur. Durdurma konumu kaldırır. İstemci koparsa 150 saniyeden eski konum katalogda gösterilmez.

## Supabase ve doğrulama

Yeni kurulumda sırasıyla [temel şema](../backend/schema.sql), [v0.2](../backend/v02.sql), [v0.3](../backend/v03.sql) ve [harita ayarını](../backend/map_client.sql) birer kez uygula. v0.2 kuruluysa son iki geçiş yeterlidir. Proje sahibi kontrol ettiği Auth hesabının UUID değerini özel `dsea_private.admins` tablosuna ekler. `src/config.mjs` yalnızca genel URL ve yayınlanabilir anahtar içerir.

Kişisel veriler özel şemadadır. İstemci bunlara yalnızca yetki denetimli işlevlerle erişir. Genel katalog ve oturum gerektiren işlemler iki RPC üzerinden yürür. Realtime bildirimi yalnızca verinin yenilenmesi gerektiğini iletir. Açık uygulama 20 saniyede bir ve görünür olduğunda yeniden sorgular. Fotoğraflar herkese açık JPEG olarak saklanır.

`node scripts/test-db.mjs` tek bir SQL testi üretir. İzole bir deneme şeması kullanır, Auth kullanıcısı oluşturmaz ve işlemi geri alır. Canlı müşteri verisiyle test yapılmamalıdır. Ödeme alma, poliçe kesme, harici otel envanteri ve arka planda konum takibi v0.4 kapsamına dahil değildir.

## Harita ve ilan düzenleme

- Harita açıldığında `dsea_map_style` işlevi yalnızca herkese açık Mapbox istemci anahtarını verir. Kurulumda `dsea_private.map_client` tablosundaki tek satırın `public_token` sütununa Mapbox Styles API için yayınlanabilir bir anahtar tanımla. İstemci bu ayarı değiştiremez. Gizli anahtar kullanma. İstemci anahtarının kullanım kapsamını ve kotasını Mapbox hesabından izle.
- Harita ve uydu görünümü 512 piksel boyutlu kareler için iki kat çözünürlük ister. Harita katmanları önceden indirilmez. İlan oluştururken konum izni vermeden elle nokta seçilebilir.
- İlan düzenleme yalnızca aktif sahibine açıktır. Bekleyen veya onaylı rezervasyon bulunurken ilan ayrıntıları korunur. İlanı düzenlemek kategorisini veya mevcut seanslarını değiştirmez. Seanslar ayrı yönetilir.
- Giriş ve üyelik formunda en az altı karakter gerekir. Ortak kimlik hizmetinin sunucu kuralları ayrıca uygulanır.
- İletişim, hesap silme talepleri ve yayıma hazırlık için [Google Play kontrol listesini](PLAY.md) incele.

## Raporlama ve özel mesajlar

- Hizmet başlangıcı Europe/Istanbul takvimine çevrilir. Hafta pazartesi başlar. Tamamlanan kayıtların müşteri sayısı, cirosu ve komisyonu ilan sahibine ve güne göre toplanır. Kişi sayısı tekrar eden müşterileri ayrı katılımlar olarak sayar.
- VIP araç ve otelde birim sayısından ayrı kişi sayısı kaydedilir. Eski kayıtlarda birim sayısı kullanılır. Kişi başı komisyon toplam fiyatı aşamaz. Yüzdelik oran 0–100 arasında ayarlanır. Komisyon rezervasyon oluşturulurken sabitlenir. Raporlar tahsilat takibi yapmaz.
- Her üyenin yöneticiyle bir destek konuşması vardır. Açık konuşma 4,5 saniyede bir, yönetici kutusu 5 saniyede bir yenilenir. İstemci 60 mesajlık sayfalar alır. Mesaj içeriği genel yayın kanalına gönderilmez.
- `tests/browser.mjs` Playwright ile örnek oturumlarda mobil ve masaüstü akışlarını doğrular. `tests/postgres.sql` yalnızca boş, tek kullanımlık PostgreSQL test sunucusunda gerekli servis arayüzlerini taklit eder. Canlı veritabanına uygulanmaz.

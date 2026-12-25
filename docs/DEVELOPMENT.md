# DraBornSea · geliştirici rehberi

## Telefonda Expo Go 59

Aşağıdaki komutlar aynı telefonda Termux ve Expo Go ile çalışır. Arşiv, yeni bir klasöre açılır. Önceki çalışma dizinine dokunmaz.

```sh
pkg install -y nodejs-lts curl unzip
mkdir -p "$HOME/Projects"
cd "$HOME/Projects"
curl -fL https://github.com/DrabornEagle/DraBornSea/archive/refs/heads/main.zip -o DraBornSea.zip
unzip -oq DraBornSea.zip -d DraBornSea-v01
cd DraBornSea-v01/DraBornSea-main/expo
npm ci
npm start
```

Expo Go'da **Home → Enter URL manually** alanına `exp://127.0.0.1:8081` yaz. Termux açık kalsın. Tekrar başlatmak için `cd "$HOME/Projects/DraBornSea-v01/DraBornSea-main/expo" && npm start` yeterli.

Başlatıcı hazır web dosyalarını 8088, Metro'yu 8081 numaralı yerel portta açar. Aynı telefonda [tarayıcı önizlemesi](http://127.0.0.1:8088/) de çalışır. Metro cihazda başlamazsa proje kökünde `node scripts/serve.mjs` ile sadece web önizlemesini çalıştırabilirsin. Aynı anda iki sunucuyu 8088 portunda açma. Expo önizlemesi SDK 59 ve WebView kullanır. Kurulu APK internet olmadan da arayüzü ve denemeleri açar. Hesap, harita ve işletme verisi için bağlantı gerekir.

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

- Paket adı `com.draborneagle.drabornsea`, versionName `0.1`, versionCode `1`. Başlangıç API 26, hedef API 36.
- Sistem WebView yalnızca uygulama içindeki dosyaları güvenilir yerel HTTPS kökeninde açar. Harici bağlantılar uygun uygulamaya yönlendirilir. Fotoğraf seçimi sistem belge seçicisiyle çalışır.
- **Actions → DraBornSea Android → Run workflow** ile test APK’sı üret. Test imzası geçicidir. Telefonundaki kalıcı imzalı sürümü güncellemek için release APK kullan.
- Yeni kalıcı imzalı çıktıları GitHub'da derlemek için güvenilir ana dalda iki Actions secret gerekir. `SEA_KEYSTORE_BASE64` tek girişli PKCS12 dosyasına ait Base64 verisidir. `SEA_STORE_PASSWORD` bu dosyanın parolasıdır. Özel anahtarları, parolaları veya Base64 verisini hiçbir zaman kaynak koda koyma. Tanımlandıktan sonra ana dalda **sign** seçeneğiyle derle.
- Yerel release için JDK 21 ve Android SDK platform 36, Build Tools 36.0.0 ile `SEA_KEYSTORE` ve `SEA_PASS_FILE` ortam değişkenlerini özel dosyaların mutlak yollarına ayarlayıp `bash android/build.sh` çalıştır.
- `releases/` dizininde imzalı sürüm ve güncel SHA256SUMS dosyası birlikte yayımlandığında **Verified APK release** paketi, imzayı, sürüm bilgisini ve web varlıklarını karşılaştırır. Kontroller geçerse GitHub Releases üzerinden dağıtır.

## İşletme ve rezervasyon

1. Üye **Profilim → İşletme paneli** altında işletme adı ve telefonla başvurur. Yönetici işletme bilgilerini bağımsız olarak kontrol edip durumu Onaylı yapar.
2. İşletme görsel, buluşma noktası, etkinlik, süre ve en az bir gelecek seans ekler. Seanslar Türkiye saatiyle kaydedilir. Tek girişte en fazla 120 seans eklenebilir.
3. Müşteri talepte bulununca sunucu satırı kilitler, fiyatı hesaplar ve yeri ayırır. Kullanıcının aynı seansta tek bir aktif kaydı olabilir. İşletmenin kendi seansına rezervasyon yapması kapalıdır.
4. İptal ve ret kontenjanı iade eder. Seyahat bittikten sonra işletme kaydı tamamlayabilir. Üye yalnızca bu durumda değerlendirme girebilir.
5. İşletme tekne konumunu sadece kullanıcının izniyle ve ön planda paylaşır. Veritabanında tek güncel konum tutulur. Durdurma konumu kaldırır. İstemci koparsa 150 saniyeden eski konum katalogda gösterilmez.

## Supabase ve doğrulama

Canlı kurulumda yeni SQL çalıştırmaya gerek yoktur. Yeni ve boş bir Supabase projesi için [şemayı](../backend/schema.sql) bir kez uygula. Proje sahibi kontrol ettiği Auth hesabının UUID değerini özel `dsea_private.admins` tablosuna ekler. `src/config.mjs` yalnızca genel URL ve yayınlanabilir anahtar içerir.

Tablolar özel şemadadır. İstemciye doğrudan tablo yetkisi verilmez. Genel katalog ve oturum gerektiren işlemler iki RPC üzerinden yürür. Realtime bildirimi yalnızca verinin yenilenmesi gerektiğini iletir. Açık uygulama 20 saniyede bir ve görünür olduğunda yeniden sorgular. Fotoğraflar herkese açık JPEG olarak saklanır.

`node scripts/test-db.mjs` tek bir SQL testi üretir. İzole bir deneme şeması kullanır, Auth kullanıcısı oluşturmaz ve işlemi geri alır. Canlı müşteri verisiyle test yapılmamalıdır. Ödeme alma, poliçe kesme, harici otel envanteri ve arka planda konum takibi v0.1 kapsamına dahil değildir.

<div align="center">
  <img src="web/icon.png" alt="" width="80">
  <h1>DraBornSea</h1>
  <p><b>Antalya’da bugün nereye gitmek istersin?</b></p>
  <p>Tekne turları, dalış, doğa, konaklama ve ulaşım için ortak bir tatil planı.</p>
  <a href="https://github.com/DrabornEagle/DraBornSea/releases/download/v0.1/DraBornSea-v0.1.apk"><img height="38" alt="İmzalı Android APK" src="https://img.shields.io/badge/Android_APK-v0.1-0754D3?style=for-the-badge&amp;logo=android&amp;logoColor=white&amp;labelColor=092747"></a>
  &nbsp;
  <a href="https://www.draborneagle.com/DraBornSea/"><img height="38" alt="Web'de keşfet" src="https://img.shields.io/badge/Web'de_keşfet-00766F?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=white"></a>
  &nbsp;
  <a href="https://github.com/DrabornEagle/DraBornSea/actions/workflows/android.yml"><img height="38" alt="GitHub Actions" src="https://img.shields.io/badge/Android_derle-092747?style=for-the-badge&amp;logo=githubactions&amp;logoColor=white"></a>
  <br><br>
  <img src="docs/city.jpg" width="100%" alt="DraBornSea şehir seçimi, Antalya açıklarında bir gulet ve kilitli Muğla seçeneği">
  <p><a href="#keşif">Keşif</a> · <a href="#rezervasyon">Rezervasyon</a> · <a href="#işletmeler">İşletmeler</a> · <a href="docs/DEVELOPMENT.md">Termux ve Expo Go 59</a> · <a href="releases/NOTES.md">Sürüm notları</a></p>
</div>

> **Antalya açık, Muğla yakında.** “Örnek” etiketi taşıyan 14 deneyim, uygulamayı denemek içindir. Örnek saatler, fiyatlar, puanlar ve koltuklar gerçek işletme verisi değildir. Filtrelerden örnekleri gizleyebilirsin.

## Keşif

<table>
<tr>
<td width="33%"><img src="docs/discover.jpg" alt="Antalya keşfet ekranı"></td>
<td width="33%"><img src="docs/map.jpg" alt="Antalya sahil şeridi ve haritadaki fiyatlar"></td>
<td width="33%"><img src="docs/trip.jpg" alt="Suluada tur programı ve müsaitlik"></td>
</tr>
<tr><th>Bir rota seç</th><th>Haritada karşılaştır</th><th>Yerini planla</th></tr>
</table>

| Aradığın deneyim | Nasıl bulursun? |
| --- | --- |
| Bugün saat 09.00’da kalkacak tekneler | Tekne turları → Bugün → 09.00 |
| Çocuklarla Suluada | Suluada → Aile dostu → kişi sayısı |
| Uygun fiyatlı bir gün | Tarih ve bölge seç → En ucuz |
| Dalış, yüzme veya köpük partisi | Filtrele → Özellikler |
| Yolculuğu tamamlayacak hizmetler | Havalimanı transferi, şoförlü VIP araç ve otel |
| Dağda veya denizde macera | ATV ve Jeep safari, balık avı, kamp, dalış ve yamaç paraşütü |

Haritada fiyat etiketine dokunarak turu açabilirsin. Mavi ve beyaz işaretler buluşma noktasıdır. Yeşil işaretler işletmelerin paylaştığı güncel konumu gösterir. Konum yenilenmezse 150 saniye sonra gizlenir.

## Rezervasyon

1. Misafir olarak keşfet veya e-posta hesabınla oturum aç. Mevcut DraBornDubai hesabını da kullanabilirsin.
2. Tarihi ve saati seç. Katılımcı sayısı ile varsa otel transferini ekle. Planların çakışırsa uyarı görürsün.
3. Gerçek bir ilanda iletişim bilgilerini girip toplam tutarı onayla. İşletme onayını **Seyahatlerim** ekranında kontrol et.
4. Onaylanan planı takvimine ekle, buluşma noktasına yol tarifi al veya başlangıç saatinden önce iptal et. Tamamlanan geziyi bir kez değerlendirebilirsin.

Gerçek rezervasyonlar ve hesap favorileri aynı hesapla Android ve web’de görünür. Misafir favorileri ve denemeler cihazda kalır. Ödeme işletmeye yapılır. Uygulama kart bilgisi istemez.

![DraBornSea masaüstü görünümü](docs/desktop.jpg)

## İşletmeler

**Profilim → İşletme paneli** üzerinden başvur. Onaydan sonra fotoğraflarını yükle, buluşma noktasını haritada seç, birden çok saat ve gün için seans oluştur. Fiyat ve kapasiteyi her seans için güncelleyebilir, ilanını gizleyebilir ve talepleri yönetebilirsin.

| Özellik | v0.1 |
| --- | --- |
| Koltuk yönetimi | Talep gönderildiğinde müsaitlik düşer. İptal veya ret kontenjanı geri açar. |
| Komisyon | İşletme bazında %5–10, başlangıçta %7,5. Tamamlanan satışlar panelde raporlanır. |
| Tanıtım | Süreli Premium, öne çıkan ilan ve reklam alanları yönetici tarafından etkinleştirilir. |
| Ek hizmetler | Otel transferi seçimi ve sigorta teklifi talebi. Otomatik tahsilat veya poliçe düzenleme yoktur. |

## Geliştirme

[Android](android/) · [Ortak arayüz](src/) · [Web derlemesi](web/) · [Expo önizleme](expo/) · [Supabase](backend/) · [Testler](tests/)

[![Android](https://github.com/DrabornEagle/DraBornSea/actions/workflows/android.yml/badge.svg)](https://github.com/DrabornEagle/DraBornSea/actions/workflows/android.yml)
[![Release](https://github.com/DrabornEagle/DraBornSea/actions/workflows/release.yml/badge.svg)](https://github.com/DrabornEagle/DraBornSea/actions/workflows/release.yml)

[İmzalı APK’nın depodaki kopyası](https://github.com/DrabornEagle/DraBornSea/raw/refs/heads/main/releases/DraBornSea-v0.1.apk) · [SHA-256](releases/SHA256SUMS) · [Geliştirici rehberi](docs/DEVELOPMENT.md) · [Kaynaklar](docs/CREDITS.md)

<div align="center"><b>DraBornSea</b> · <a href="https://www.draborneagle.com/">DrabornEagle</a> · <a href="mailto:support@draborneagle.com">Destek</a></div>

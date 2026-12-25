# DraBornSea · Google Play yayınına hazırlık

## Bağlantılar

| Alan | Adres |
| --- | --- |
| Gizlilik Politikası | https://www.draborneagle.com/DraBornSea/privacy/ |
| Hesap ve veri silme | https://www.draborneagle.com/DraBornSea/account-deletion/ |
| Uygulama | https://www.draborneagle.com/DraBornSea/ |

## Yayın öncesi kontroller

- [ ] Play Console’daki geliştirici adı ve destek e-postası ile metindeki DrabornEagle ve iletişim adresini karşılaştır. Veri sorumlusunun kimliği, saklama süreleri ve hizmet sağlayıcılarla yapılan sözleşmeleri doğrula.
- [ ] Gizlilik adresini Play Console’a, hesap silme adresini Veri Güvenliği formunun ilgili alanına kaydet. İki adresi de giriş yapmadan ve farklı ağlardan dene.
- [ ] Veri Güvenliği formunu dağıtılan Android paketi, sunucu, iş ortakları ve güncel sağlayıcı uygulamalarına göre doldur. Her veri türü için amaç, zorunluluk, paylaşım ve saklama kapsamını doğrula.
- [ ] E-posta ve hesap kimliği, ad, telefon, rezervasyon geçmişi, transfer adresi, notlar, destek mesajları, ilan görselleri, yorumlar, puanlar, favoriler, konum ve teknik bağlantı verilerini incele. Ücret hesaplanır. Uygulama banka kartı bilgisi istemez.
- [ ] Konumu reddederek gezinti ve ilan oluşturmayı, izinle konum seçimini ve canlı paylaşımı gerçek cihazda dene. Paylaşımı durdurduktan sonra ikinci bir cihazdan koordinatların kaldırıldığını kontrol et.
- [ ] İlan ve yorumlar için yayımdan önce kullanıcı kuralları, şikâyet, moderasyon ve gerektiğinde engelleme akışlarını kontrol et. Gerekli inceleme hesaplarını ve erişim açıklamalarını Play Console’da özel alandan ilet.
- [ ] Mağaza sürümünün paketini, imzasını, hedef Android sürümünü ve uygulama içeriği beyanlarını gönderim anındaki koşullara göre doğrula. GitHub’daki APK telefon testleri içindir.

## Hesap silme işlemi

1. Destek kutusundaki açık silme isteklerini ve politikadaki e-posta adresini izle. Kayıtlı adresi veya giriş yapılmış hesabı doğrula. Kullanıcıdan şifre isteme.
2. DraBornSea kapsamını belirle. Açık rezervasyonları ve zorunlu saklanacak asgari kayıtları incele. Ortak kimlik başka hizmetlerde kullanılıyorsa kullanıcıyla kapsamı doğrula.
3. İlan yayımlamayı ve canlı paylaşımı durdur. İlgili herkese açık dosyaları Supabase Storage üzerinden kaldır. Önce dosya listesini ve doğru hesap kimliğini kontrol et.
4. İlgili yorum, iletişim, destek, favori, konum, rezervasyon ve ilan verilerini yetkili yöneticiyle sil veya gerekli durumlarda anonimleştir. Başka hesapların bağlı kayıtlarına etkisini incele. Zorunlu kayıtları sınırlı erişimle ayır, saklama gerekçesini ve bitişini kaydet.
5. İlgili hesap erişimini kaldır. Ortak kimlikte diğer hizmetlerin verilerini ve oturumlarını izinsiz silme. Katalogda, açık dosya adreslerinde ve hesapla ilişkili tablolarda sonucu denetle. Kullanıcıya işlemin sonucunu ve saklanması gereken kayıtların nedenini bildir.

Silme isteği, doğrulama ve uygulama adımlarını gerektirir. Destek talebini kapatmak hesabı silmez.

[Google Play kullanıcı verileri](https://support.google.com/googleplay/android-developer/answer/10144311) · [Hesap silme gereklilikleri](https://support.google.com/googleplay/android-developer/answer/13327111) · [Veri Güvenliği](https://support.google.com/googleplay/android-developer/answer/10787469)

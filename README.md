# Bilgisayar Programcılığı Ders Notları ve Örnek Sorular

BAYRAM DIGITAL · Nuri BAYRAM

Mobil uyumlu ders kataloğu GitHub Pages üzerinde yayımlanır. Dersler ve testler `catalog.json` içinden yönetilir; PDF ve HTML dosyaları depoda tutulur. Site için ek sunucu gerekmez.

## Yayınlama

Depo kök dizininde `index.html`, `admin.js`, `styles.css`, `catalog.json` ve görsel dosyaları bulunsun. PDF ve HTML testlerini `ders_notlari/` ve `interaktif_testler/` klasörlerine yükle. `catalog.json` içindeki dosya yolları depo köküne göreli olmalıdır. Ayrı bir `admin.html` sayfası yoktur.

GitHub deposunda **Settings → Pages** bölümünden `main` dalının kök klasörünü yayımlamayı seç. Site adresi `https://nuriibyrm.github.io/bilProg/` olarak kalır.

## Yönetim paneli

Yönetim paneli ana sayfanın parçasıdır. Site adresinin sonuna `?admin=1` ekleyerek aç: `https://nuriibyrm.github.io/bilProg/?admin=1`. Panelde GA4 raporlarına kısayol, ders/yarıyıl düzenleme, JSON içe aktarma ve dışa aktarma bulunur.

**Erişim ve yayınlama sınırı:** `?admin=1` bir parola veya güvenlik önlemi değildir; herkes paneli açabilir. GitHub Pages'te katalog değişiklikleri yalnızca bu tarayıcıda taslak olarak saklanır. Güncel `catalog.json` dosyasını indirip depoya yüklemeden canlı site değişmez. Gerçek yönetici erişim kontrolü ve sunucudan yayınlama için kimlik doğrulamalı bir backend gerekir.

## Ziyaret istatistikleri

Site, Google Analytics 4 için `G-DJ2PEE7QQP` ölçüm kimliğini kullanır ve etiketi ziyaretçi izni sormadan yükler. İstatistikler Google Analytics hesabında görülür; yönetim panelindeki kısayol GA4 raporlarını açar, rapor grafikleri bu siteye gömmez.

Materyal tıklamaları `select_content` olayı olarak gönderilir. Kaynak başlığı, yarıyıl, tür ve sorgu/fragment içermeyen bağlantı yolu da olay parametreleridir. Bu alanları raporlarda kırılımlı görmek için Google Analytics **Yönetici → Veri görüntüleme → Özel tanımlar** bölümünde olay kapsamlı `resource_title`, `course_name`, `resource_type` ve `resource_path` özel boyutlarını oluştur. GA4 yeni özel boyutları raporlara yansıtmak için zaman alabilir.

Google Analytics'in veri toplaması ve saklaması Google'ın koşullarına ve mülk ayarlarına tabidir. Yayımdan önce gizlilik metnini ve geçerli izin yükümlülüklerini değerlendir. Google Analytics hesabına erişmek için Google hesabında mülkü yapılandırıp ilgili Measurement ID'yi kullan.

## Katalog içeriği ekleme

1. PDF veya HTML testini GitHub deposuna yükle.
2. `?admin=1` panelinde yarıyılı, görünen adı, türü ve dosya yolunu ekle.
3. **Kataloğu indir** düğmesiyle dosyayı dışa aktar.
4. İndirilen `catalog.json` dosyasını `notlar/catalog.json` ile değiştir, ardından güncel site dosyalarını GitHub'a yükle.

Katalogda şu anda 3 yarıyıl, 14 PDF notu ve 4 örnek test bulunmaktadır. Kaynaklar **Ders Notları** ve **Örnek Test Soruları** sekmelerinde listelenir.

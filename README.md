# CENK ERPOLAT — Resmi web sitesi ve yönetim platformu

**Next.js 15 · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage)**

Halka açık site İngilizce (varsayılan) ve Türkçe. Yönetim paneli tamamen Türkçe.
Logolar, görseller, videolar, renkler, yazı tipleri, metinler, menü ve ana sayfa bölümleri
veritabanından gelir. Rutin değişiklikler için geliştirici gerekmez.

---

## İçindekiler
1. [Neler var?](#1-neler-var)
2. [Kurulum (yerel)](#2-kurulum-yerel)
3. [Supabase ayarları](#3-supabase-ayarları)
4. [İlk yönetici hesabı](#4-ilk-yönetici-hesabı)
5. [Yayına alma (Vercel)](#5-yayına-alma-vercel)
6. [Günlük kullanım](#6-günlük-kullanım)
7. [Roller ve yetkiler](#7-roller-ve-yetkiler)
8. [Test listesi](#8-test-listesi)
9. [Teknik notlar](#9-teknik-notlar)

---

## 1. Neler var?

### Halka açık site (`/en`, `/tr`)
| Sayfa | İçerik |
|---|---|
| Ana sayfa | Tam ekran hero (görsel veya video), sanatçı adı, slogan, LISTEN NOW, son mix kartı; sırası ve görünürlüğü panelden değişen bölümler: Şimdi çalıyor, Müzik serileri, Video, Hakkında, Etkinlikler, Booking |
| Müzik | Deep Frequency, Afro Journey ve Turkish Reimagined serileri, filtre ve mix detay sayfaları |
| Mix detay | Birleşik dinleme arayüzü: resmi gömülü oynatıcı (SoundCloud, Mixcloud, Spotify, Apple Music, YouTube) ve platform bağlantıları |
| Video | Performans, stüdyo, tanıtım, klip ve dikey kısa videolar |
| Hakkında | Düzenlenebilir biyografi (EN/TR), görsel ve galeri |
| Etkinlikler | Yaklaşan ve geçmiş etkinlikler. Kayıt yoksa dürüst bir boş durum mesajı gösterilir |
| Booking | Spam korumalı talep formu |
| İletişim | E-postalar, konum, sosyal hesaplar |

Şunlar da var: şeffaf menü (kaydırınca belirginleşir), mobile özel tam ekran menü, dil seçici, SEO metadata, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD.
Animasyonlar `prefers-reduced-motion` tercihine uyar; bu durumda video gösterilmez, yerine görsel gelir.

**Dürüstlük kuralları:** Geçerli bağlantısı olmayan bir platform sitede asla "yayında" gibi gösterilmez. Etkinlik, başarı ya da istatistik uydurulmaz. Sitede demo ya da örnek içerik yoktur: içerik eklenmemiş bölümler (öne çıkan mix, video) kendiliğinden gizlenir.

### Yönetim paneli (`/admin`)
- **Genel bakış:** ziyaret, tekil ziyaretçi, platform tıklamaları, popüler müzik, son booking talepleri, son değişiklikler
- **Görsel site düzenleyici:** hero görseli (masaüstü ve mobil), hero videosu veya YouTube, metinler (EN/TR), butonlar, öne çıkan mix. Bölümleri sıralama, gizleme, başlık, arka plan ve buton ayarları. Canlı önizleme ve gerçek sitede **taslak önizleme**
- **Marka ve logolar:** ana logo, alternatif logo, CE monogramı, mobil logo, favicon, avatar, video filigranı; logo boyutu ve konumu; masaüstü/mobil önizleme
- **Renk ve yazı tipleri:** 7 marka rengi, 3 yazı tipi, boyut, kalınlık, hizalama; anlık önizleme
- **Menü, alt bilgi ve SEO:** menü bağlantıları, sosyal hesaplar, footer, iletişim, SEO
- **Biyografi:** EN/TR metinler, görsel ve galeri
- **Medya kütüphanesi:** çoklu yükleme, yükleme öncesi önizleme, otomatik WebP dönüşümü ve boyutlandırma, odak noktası (kırpma), alternatif metin, kategoriler, "kullanılmayanlar" filtresi, onaylı silme
- **Müzik:** mix ekleme ve düzenleme, kapak yükleme, 6 platform bağlantısı (alan adı doğrulamalı), yayınlama ve yayından kaldırma, öne çıkarma, seri düzenleme
- **Videolar, Etkinlikler, Booking talepleri:** booking için durum takibi ve dahili notlar

### Yönetim merkezi
- **İçerik takvimi:** pano ve aylık takvim görünümü. Durumlar: Fikir, Yapımda, Hazır, Yayınlandı. Paylaşım metni, sorumlu kişi atama
- **Yayın planlayıcı:** başlık, tür, kapak, tarih, platform bağlantıları, durum
- **Kariyer hedefleri:** ilerleme yüzdesi, kilometre taşları, tamamlananlar arşivi
- **Aylık raporlar:** site ziyaretleri, platform trafiği, içerik performansı, ziyaretçi kaynakları, önceki aya göre değişim, elle girilen sosyal medya sayıları

---

## 2. Kurulum (yerel)

Gereksinimler: **Node.js 20+** ve bir **Supabase** projesi (ücretsiz plan yeterli).

```bash
npm install
cp .env.example .env.local      # değerleri doldurun (aşağıya bakın)
npm run dev                     # http://localhost:3000
```

`.env.local` içeriği:

| Değişken | Nereden alınır |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Aynı sayfa → `anon` `public` anahtarı |
| `SUPABASE_SERVICE_ROLE_KEY` | Aynı sayfa → `service_role` anahtarı. **Gizli.** Yalnızca sunucuda, yalnızca kullanıcı daveti ve silme için kullanılır |
| `NEXT_PUBLIC_SITE_URL` | Sitenin adresi, ör. `https://cenkerpolat.com` (yerelde `http://localhost:3000`) |
| `ANALYTICS_SALT` | Uzun, rastgele bir metin (ziyaretçi kimliğini anonimleştirir) |

Kontrol komutları:
```bash
npm run typecheck   # TypeScript
npm run lint
npm run build
```

---

## 3. Supabase ayarları

### 3.1 Veritabanı
Supabase → **SQL Editor**'de sırayla çalıştırın:
1. `supabase/migrations/0001_init.sql`: tablolar, RLS güvenlik politikaları, roller, `media` depolama alanı, istatistik fonksiyonları
2. `supabase/migrations/0002_defaults.sql`: varsayılan marka ayarları ve üç müzik serisi

Supabase CLI kullanıyorsanız bunun yerine: `supabase link` ve `supabase db push`.

### 3.2 Kimlik doğrulama (Authentication)
- **Authentication → Providers → Email:** açık. **"Allow new users to sign up" kapalı olmalı.** Hesaplar yalnızca panelden davetle açılır.
- **Authentication → URL Configuration:**
  - Site URL: `NEXT_PUBLIC_SITE_URL` ile aynı
  - Redirect URLs: `https://ALAN-ADINIZ/admin/auth/callback` ve yerelde `http://localhost:3000/admin/auth/callback`
- **Authentication → Email Templates.** Davet ve şifre sıfırlama bağlantıları sunucuda doğrulandığı için iki şablonu güncelleyin:
  - **Invite user:**
    ```html
    <h2>Cenk Erpolat yönetim paneline davet edildiniz</h2>
    <p><a href="{{ .SiteURL }}/admin/auth/callback?token_hash={{ .TokenHash }}&type=invite">Daveti kabul et ve şifre belirle</a></p>
    ```
  - **Reset password:**
    ```html
    <p><a href="{{ .SiteURL }}/admin/auth/callback?token_hash={{ .TokenHash }}&type=recovery">Şifreyi sıfırla</a></p>
    ```
- Canlıda kendi alan adınızdan e-posta göndermek için **Project Settings → Auth → SMTP** ayarlayın (önerilir).

### 3.3 Depolama
`0001_init.sql` gerekli her şeyi kurar: herkese açık okunan `media` alanı, en fazla 200 MB dosya, yalnızca görsel, video ve PDF. Ek bir ayar gerekmez.

---

## 4. İlk yönetici hesabı

1. Supabase → **Authentication → Users → Add user → Create new user**
   (e-posta + şifre, "Auto Confirm User" işaretli)
2. **Sistemdeki ilk kullanıcı otomatik olarak Kariyer Yöneticisi olur.**
3. `/admin/login` adresinden giriş yapın.
4. Sanatçıyı **Kullanıcılar ve yetkiler → Davet gönder** ile davet edin. Rol: *Sanatçı*.

Bundan sonra eklenen her hesap, yönetici bir rol atayana kadar erişimsiz ("onay bekliyor") kalır.

---

## 5. Yayına alma (Vercel)

1. Kodu bir GitHub deposuna yükleyin.
2. [vercel.com](https://vercel.com) → **Add New → Project** → depoyu seçin (Framework: Next.js).
3. **Environment Variables:** `.env.example` içindeki 5 değişkeni ekleyin.
   `NEXT_PUBLIC_SITE_URL` canlı alan adı olmalı.
4. **Deploy.**
5. **Settings → Domains:** alan adınızı bağlayın (ör. `cenkerpolat.com`) ve DNS kayıtlarını Vercel'in gösterdiği gibi girin.
6. Supabase **URL Configuration** ayarlarına canlı alan adını ekleyin (bkz. 3.2).

Başka bir Node barındırma da olur: `npm run build && npm start`.

**Önbellek:** Halka açık sayfalar 60 saniyelik ISR ile sunulur. Panelden yayınlanan değişiklikler ilgili sayfaları hemen yeniler.

---

## 6. Günlük kullanım

**Ana sayfayı değiştirmek:** Panel → *Görsel site düzenleyici* → düzenleyin → **Taslağı kaydet** → **Önizle** (taslak gerçek sitede açılır) → **Yayınla**. Vazgeçmek için **Geri al**.

**Yeni mix:** *Müzik → + Yeni mix* → başlık (EN/TR), seri, süre (`62:14`), kapak ve platform bağlantıları → **Kaydet ve yayınla**.
- Sistem bağlantının gerçekten o platforma ait olduğunu kontrol eder.
- Boş bırakılan platform sitede soluk "henüz yok" olarak görünür.
- İleri tarihli bir yayın, o gün gelene kadar sitede görünmez.

**Logo değiştirmek:** *Marka ve logolar* → ilgili logo → **Değiştir** → önizlemeye bakın → **Yükle ve kullan** → **Yayınla**. SVG ya da şeffaf PNG önerilir.

**Fotoğraf yüklemek:** *Medya kütüphanesi* → sürükle-bırak → önizleme → kategori → yükle. Görsele tıklayıp **odak noktasını** seçin; site her ekran boyutunda bu noktayı merkezde tutar.

**Hero videosu:** Başlangıçta yüklü olan video `public/media/hero-cenk.mp4` dosyasıdır. Gönderilen dikey çekimden hazırlandı: alttaki gömülü "DJ CENK ERPOLAT" yazısı kırpıldı, ses kaldırıldı, sonu başına yumuşakça bağlanarak kesintisiz döngü yapıldı (4,5 sn, ~550 KB). Afiş karesi `hero-cenk-poster.webp` da hareketi azaltma tercihinde gösterilir. Yerleşim ayarı "Dikey panel": masaüstünde sağda dikey bir panel, mobilde tam ekran. Panelden istediğiniz zaman değiştirilebilir.

Yeni hero videosu için öneriler: 10–30 saniye, sessiz, 1080p, 15 MB altı MP4 önerilir. Mobilde ve "hareketi azalt" tercihinde video yerine hero görseli gösterilir; bu yüzden **mutlaka bir hero görseli de yükleyin**.

---

## 7. Roller ve yetkiler

| Yetki | Kariyer Yöneticisi | Sanatçı (varsayılan) |
|---|:-:|:-:|
| Müzik ekleme ve açıklama düzenleme (`music`) | ✓ | ✓ |
| Yayınlama ve öne çıkarma (`publish`) | ✓ | ✗ (yöneticinin onayı) |
| Biyografi taslağı (`profile`) | ✓ | ✓ |
| Temel istatistikler ve hedefler (`stats`) | ✓ | ✓ |
| Kendine atanan içerikler (`calendar`) | ✓ | ✓ |
| Medya kütüphanesi (`media`) | ✓ | ✗ |
| Videolar, etkinlikler, booking, site düzenleyici | ✓ | ✗ |
| Kullanıcılar, yayın planlayıcı, sosyal istatistik girişi | ✓ | — |

Yönetici, sanatçının yetkilerini **Kullanıcılar ve yetkiler** ekranında tek tek açıp kapatabilir.

Yetkiler yalnızca arayüzde değil, **veritabanında (Row Level Security ve tetikleyiciler)** da uygulanır. Örneğin `publish` yetkisi olmayan bir hesap API'yi doğrudan çağırsa bile bir mixi yayınlayamaz. Son yönetici hesabı silinemez ya da rolü düşürülemez.

---

## 8. Test listesi

Yayına almadan önce bu listeyi bir kez baştan sona uygulayın:

- [ ] **Giriş:** yanlış şifre reddediliyor; `/admin` girişsiz açılmıyor ve giriş sayfasına yönlendiriyor
- [ ] **Logo değiştirme:** monogramı değiştir → yayınla → menüde, alt bilgide ve favicon'da yeni logo görünüyor
- [ ] **Görsel değiştirme:** hero görselini değiştir, odak noktasını taşı → önizlemede kadraj değişiyor
- [ ] **Hero videosu:** MP4 yükle → masaüstünde oynuyor, mobilde görsel görünüyor; işletim sisteminde "hareketi azalt" açıkken video gizleniyor
- [ ] **Ana sayfa düzenleme:** bir bölümü gizle, iki bölümün yerini değiştir, başlığı değiştir → Önizle → Yayınla
- [ ] **Müzik oluşturma:** yeni mix, kapak yükle, SoundCloud bağlantısı ekle → detay sayfasında oynatıcı çıkıyor
- [ ] **Platform bağlantıları:** Spotify alanına YouTube bağlantısı girince hata veriyor; boş platform soluk görünüyor
- [ ] **Yayın akışı:** taslak mix sitede görünmüyor, "Yayınla" sonrası görünüyor, "Yayından kaldır" sonrası kayboluyor
- [ ] **Sanatçı yetkileri:** sanatçı hesabıyla mix kaydediliyor ama yayınlanamıyor; Medya ve Site düzenleyici menüde yok; `/admin/site` adresi reddediliyor
- [ ] **Booking:** formu gönder → panelde "Yeni" olarak görünüyor, not eklenebiliyor
- [ ] **Veritabanı güvenliği:** tarayıcı konsolunda anon anahtarla `bookings` okumayı ve `mixes` yazmayı dene → ikisi de RLS tarafından reddedilmeli
- [ ] **Mobil:** 375 px genişlikte menü, hero, müzik kaydırması ve form taşma yapmıyor
- [ ] **Dil:** EN/TR geçişi aynı sayfada kalıyor; Türkçe alanı boş metinler İngilizceye düşüyor

---

## 9. Teknik notlar

```
src/
  app/[locale]/        halka açık site (EN/TR)
  app/admin/           Türkçe panel (login, (panel)/…)
  app/api/track        anonim sayfa görüntüleme ve tıklama kaydı
  app/api/preview      taslak önizleme (Next.js draftMode)
  components/site/     site bileşenleri
  components/admin/    panel UI kiti, MediaPicker, SettingsEditor
  lib/                 settings, data, auth, i18n, theme, platforms
supabase/migrations/   şema, RLS, depolama, varsayılan ayarlar
public/brand/          varsayılan logo dosyaları (panelden değiştirilebilir)
```

- **Marka ayarları:** `site_settings` (canlı) ve `site_settings_draft` (taslak) tabloları. `publish_settings()` taslağı canlıya kopyalar.
- **Analitik:** çerez kullanılmaz. Ziyaretçi kimliği, IP ve tarayıcı bilgisinin günlük değişen tuzlu bir özetidir; ham IP saklanmaz. Botlar sayılmaz. Tüm sayılar yalnızca gerçek kayıtlardan hesaplanır.
- **Görseller:** yüklemede en fazla 2560 px WebP'ye çevrilir. Next.js her ekrana AVIF/WebP olarak uygun boyutta sunar.
- **Booking spam koruması:** gizli bal küpü alanı, 3 saniyeden hızlı gönderim kontrolü, IP başına 10 dakikada 5 talep sınırı ve veritabanı düzeyinde alan kontrolleri.
- **Varsayılan logolar** `public/brand/` klasöründedir. Bunlar yalnızca başlangıç değeridir; aktif logo her zaman veritabanından gelir.

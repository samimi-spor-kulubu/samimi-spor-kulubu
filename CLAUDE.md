@AGENTS.md

# Samimi Spor Kulübü — Proje Bilgileri

## Salon Bilgileri
- **Ad:** Samimi Spor Kulübü
- **Adres:** Sami Efendi Caddesi No:31/9, Yenimahalle (Demet), Ankara
- **Telefon / WhatsApp:** 0533 559 47 97
- **Instagram:** [@samimi_sportsclub](https://instagram.com/samimi_sportsclub)
- **Çalışma Saatleri:** 12:00 – 23:00
- **Üye Sayısı:** 28

## Branşlar

| # | Branş | Günler | Saat |
|---|-------|--------|------|
| 1 | Tekvando | Pzt / Çrş / Cum | 18:00 – 19:30 |
| 2 | Boks & Kick Boks | Pzt / Çrş / Cum | 19:30 – 21:00 |
| 3 | Geleneksel Okçuluk | Pzt / Çrş | 17:00 – 18:00 |
| 4 | Çocuk Jimnastiği | Cmt 13:00 – 13:45 / Paz 12:00 – 12:45 | 45 dk |
| 5 | Kort Tenisi | Cmt / Paz | (saat sonra eklenecek) |
| 6 | Reformer Pilates (Bayanlara özel) | Sal / Per / Cmt / Paz | 12:00 – 23:00 |

> Reformer Pilates 8 seanslık paket olarak satılır.

## Reformer Pilates Fiyatları (Kampanyalı)

| Paket | Kampanya | Normal |
|-------|----------|--------|
| 4 kişilik grup | **4.200 TL** | 5.000 TL |
| 3 kişilik grup | **5.200 TL** | 5.750 TL |
| 2 kişilik grup | **6.500 TL** | 6.750 TL |
| Bireysel | **9.000 TL** | 10.500 TL |

## Eğitmenler
- **Beyza Erdaş** — Reformer Pilates (Fizyoterapist, DEÜ mezunu)
- **Esat Mahmut Akın** — Tekvando

## Teknoloji Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Stil:** Tailwind CSS v4
- **UI Kit:** shadcn/ui (Radix / Nova)
- **i18n:** next-intl — TR varsayılan, EN `/en/` altında
- **Veritabanı / Auth:** Supabase
- **Deploy:** Vercel

> ⚠️ Bu Next.js sürümünde breaking change'ler var. Kod yazmadan önce `node_modules/next/dist/docs/` içindeki ilgili rehberi oku (bkz. AGENTS.md).

## Tema
- **Sarı:** `#FACC15`
- **Siyah:** `#0f0f0f`
- **Arka plan:** Beyaz
- Tipografi vurgusu sarı + siyah; geri kalan tasarım temiz/minimal beyaz.

## Sayfa Yapısı
- Ana Sayfa
- Branşlar (hub + 5 detay sayfası)
- Eğitmenler (hub + 2 detay sayfası)
- Galeri
- Blog
- Hakkımızda
- İletişim
- SSS
- Tesis Turu

## Kullanıcıyla İletişim Tarzı
Proje sahibinin teknik bilgisi az. Bu yüzden:
- **Tek adım, tek komut** ver.
- Jargondan kaçın; gerekiyorsa kısa Türkçe açıklama ekle.
- Birden fazla seçenek sunma — en iyi olanı öner ve uygula.
- Komutları kopyala-yapıştır şeklinde hazır ver.

## Video Özelliği (YouTube linki) — Durum: 2026-11-08

**Durum: CANLIYA ALINDI (kullanıcı onayıyla, `main`'e birleştirildi), ama gerçek videoyla HİÇ DENENMEDİ.** Video eklenmediği sürece sitede görünür bir değişiklik yok. Kullanıcı kararı: kendi videomuzu ekleyip deneriz, hata çıkarsa o zaman düzeltiriz.

- **Dal:** `video-galeri` → `main`.
- **Veritabanı:** `supabase/migrations/0011_gallery_youtube_video.sql` Samimi Supabase projesinde (`ddkxfkmliytnufgnwxdo`) ÇALIŞTIRILDI ve doğrulandı (`gallery_items.youtube_id` sütunu canlıda var, mevcut fotoğraflarda boş). Dikkat: ProMath projesi (`bsehxlcfyzcfdilbofma`) ayrı; SQL'i yanlış projeye yapıştırma.
- **Nasıl çalışır:** Admin > Galeri > "+ Yeni Fotoğraf / Video" formunda YouTube linki yapıştırılır (watch?v=, youtu.be, shorts, embed kabul; geçersiz link reddedilir). Video satırında `src` boş, `youtube_id` dolu. Küçük resim `i.ytimg.com`, oynatıcı `youtube-nocookie.com` (CSP `frame-src` `next.config.ts`'de genişletildi).
- **Görünüm:** Galeri ızgarasında ▶ simgeli kutu, tıklayınca pencerede oynar. Tesis Turu sayfasında "tesis" kategorisindeki ilk aktif video üstteki video alanında oynar; yoksa eski görünüm.
- **Ana dosyalar:** `src/lib/youtube.ts` (link ayrıştırma), `src/app/admin/galeri/*` (form/aksiyonlar), `src/components/gallery/GalleryClient.tsx`, `src/lib/services/gallery.ts`, `src/app/[locale]/galeri/page.tsx`, `src/app/[locale]/tesis-turu/page.tsx`.
- **Test edilenler:** `tsc` temiz, eslint 0 hata, `npm run build` başarılı, link ayrıştırıcı 17 durumla test edildi. **Test EDİLMEYENLER:** gerçek bir videoyla admin'den ekleme, galeri/Tesis Turu'nda oynatma, CSP'nin gerçek tarayıcıda YouTube'u engellemediği.

### Sıradaki adımlar (sırayla)
1. (Yapıldı) Commit + `main`'e birleştirme + push.
3. Canlıda admin > Galeri'den kendi YouTube linkimizi ekle; galeride ve (tesis kategorisiyse) Tesis Turu'nda göründüğünü ve oynadığını kontrol et. Tarayıcı konsolunda CSP hatası var mı bak.
4. Hata çıkarsa canlıda düzelt. Geri alma: videoyu admin'den sil/pasif yap; kod geri alınacaksa dalı geri al, sütunun kalması zararsızdır.

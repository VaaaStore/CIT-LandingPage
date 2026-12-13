# Analisis Fitur Landing Page

## 1. Ringkasan project

`doomsday-promo` adalah landing page promosi fan-made untuk **Avengers: Doomsday**. Aplikasi berupa single-page React 19 dengan Vite, Tailwind CSS, dan OGL/WebGL. Entry point berada di `src/main.jsx`, halaman utama di `src/App.jsx`, sedangkan seluruh teks bilingual berada di `src/translations.js`.

Catatan legal yang sudah dicantumkan: project tidak resmi dan tidak berafiliasi dengan Marvel atau Disney.

## 2. Alur pengguna

1. Pengguna melihat intro logo MARVEL berupa kotak merah, wipe, animasi huruf, lalu zoom menuju hero.
2. Hero menampilkan judul `DOOMSDAY`, narasi promosi, countdown rilis, dan artwork awal.
3. Artwork dapat diarahkan kursor untuk efek halftone lokal. Klik artwork menjalankan gelombang titik dan mengganti tampilan Iron Man/Doctor Doom.
4. Scroll hero mengubah fokus artwork: foto membesar, background menjadi gelap, elemen teks keluar dari layar.
5. Pengguna berpindah section melalui navbar desktop, menu hamburger mobile, CTA, atau anchor link.
6. Konten dapat diganti antara bahasa Inggris dan Indonesia melalui toggle `EN/ID`.

## 3. Daftar fitur

### 3.1 Intro dan branding

- Implementasi: `src/components/MarvelIntro.jsx`.
- Kotak merah menyapu dari kiri.
- Huruf MARVEL muncul satu per satu.
- Kotak melakukan zoom besar sampai transisi ke hero selesai.
- Durasi terpusat di `INTRO_TIMINGS`.
- Mendukung `prefers-reduced-motion`; intro dilewati jika pengguna meminta pengurangan gerak.
- Prop `logoSrc` tersedia untuk mengganti teks dengan file logo lokal.

### 3.2 Hero interaktif

- Implementasi utama: `src/App.jsx`; efek foto: `src/components/HalftoneReveal.jsx`.
- Dua aset: `public/hero-before.webp` dan `public/hero-after.webp`.
- Klik pada artwork mengganti foto dengan animasi halftone berbasis Canvas.
- Klik berikutnya mengembalikan foto awal.
- Narasi, teks vertikal, warna aksen, dan hint klik ikut berubah.
- Posisi kursor menghasilkan spotlight halftone.
- Interaksi dapat dilakukan dengan `Enter` atau `Space` karena elemen memiliki `role="button"` dan `tabIndex`.
- Saat scroll, hero memakai sticky viewport selama `200vh`, lalu artwork melakukan zoom/focus.

### 3.3 Countdown rilis

- Komponen `Countdown` di `src/App.jsx` memperbarui waktu setiap detik.
- Satuan: hari, jam, menit, detik.
- Sumber tanggal: `RELEASE.date` di `src/translations.js`.
- Saat waktu habis, label berubah menjadi status tayang di bioskop.
- Tanggal saat ini di project: `2026-12-18T00:00:00`.

### 3.4 Navigasi

- Navbar fixed muncul setelah intro selesai.
- Desktop memakai `GooeyNav`: pill aktif, transisi cair, dan partikel.
- Section aktif dipantau dengan `IntersectionObserver`.
- Mobile memakai tombol hamburger dan panel menu.
- CTA navbar mengarah ke section `How to Watch`/`Cara Nonton`.
- Link kembali ke hero berfungsi sebagai back-to-top.

### 3.5 Toggle bahasa

- Implementasi: `src/components/LanguageToggle.jsx`.
- Bahasa tersedia: English dan Bahasa Indonesia.
- Toggle mengubah seluruh konten navigasi, hero, about, watch, comics, gallery, story, footer, serta label CTA.
- Data terpisah di `TRANSLATIONS.en` dan `TRANSLATIONS.id`.
- Bahasa tidak disimpan ke local storage; reload kembali ke English.

### 3.6 Section About

- Menjelaskan identitas Doctor Doom, latar komik, dan konteks casting.
- Menampilkan informasi ringkas dalam definition list: nama, debut, pencipta, wilayah, dan pemeran film.
- CTA menuju komik dan cara menonton.
- Background gelap dengan pola titik, glow hijau, dan glow merah.

### 3.7 Section How to Watch

- Menampilkan 8 kartu pilihan:
  - Cinema XXI
  - CGV Cinemas
  - Cinépolis
  - TIX ID
  - Disney+
  - Netflix
  - Apple TV / Google Play / Prime Video
  - Marvel Unlimited
- Setiap kartu berisi badge, kategori, catatan, tiga langkah, dan link eksternal.
- Cincin SVG menggambar progress saat kartu masuk viewport.
- Kartu memiliki reveal animation, hover lift, shadow, dan radial glow.
- Link eksternal memakai `target="_blank"` dan `rel="noopener noreferrer"`.

### 3.8 Section Comics

- Menampilkan enam rekomendasi komik Doctor Doom berdasarkan tahun publikasi.
- Cover dibuat dari CSS: gradient, pola halftone, tahun besar, dan label kreator.
- Setiap item menyediakan link pencarian ke Marvel.com, Marvel Unlimited, Kindle/Amazon, dan Google Play Books.
- Item dapat memakai `links` khusus jika diperlukan.
- Data judul, kreator, tahun, deskripsi, dan query berada di `src/translations.js`.

### 3.9 Gallery

- Implementasi: `src/components/FlexCarousel.jsx` dan `FlexCarousel.css`.
- Rendering carousel menggunakan OGL/WebGL.
- Delapan aset lokal berada di `public/gallery/`.
- Preset visual yang digunakan: `liquid`.
- Fitur yang diaktifkan: intro rise, focus-on-click, caption, autoplay setiap 4 detik, drag/touch interaction.
- Caption menampilkan judul dan subtitle.
- Mendukung focus-visible dan `prefers-reduced-motion`.

### 3.10 Story / Chronicle

- Menampilkan tujuh titik kronologi komik dari 1962 sampai 2016.
- Timeline vertikal terisi mengikuti posisi scroll.
- Item yang telah dilewati menjadi aktif: opacity penuh, titik hijau, dan glow.
- Setiap item berisi tahun, peran/peristiwa, sumber cerita, deskripsi, dan tag.
- Implementasi berada di `StoryTimeline` pada `src/App.jsx`.

### 3.11 Footer dan CTA akhir

- CTA utama mengarahkan pengguna kembali ke section cara menonton.
- Menampilkan link menu, link resmi Marvel/Disney/Marvel Unlimited, informasi film, status countdown, dan disclaimer fan project.
- Menampilkan wordmark besar `DOOMSDAY` yang ukurannya menyesuaikan lebar viewport.

### 3.12 Efek visual global

- `GlowCursor` memakai shader WebGL untuk aura/cairan interaktif mengikuti pointer.
- Aura merah digunakan pada tampilan awal; aura hijau pada tampilan Doom.
- Tema cursor berubah antara section terang dan gelap.
- Cursor WebGL dimatikan pada touch/coarse pointer dan viewport kecil.
- Tombol CTA menggunakan `SpecularButton` dengan highlight mengikuti pointer dan sweep diagonal.
- Reveal section memakai `IntersectionObserver`.

## 4. Responsif dan aksesibilitas

- Grid watch: 1 kolom kecil, 2 kolom tablet, 4 kolom desktop.
- Navbar desktop disembunyikan pada layar kecil dan diganti menu hamburger.
- Ukuran heading dan spacing memakai breakpoint Tailwind.
- Efek berat dikurangi atau dimatikan untuk coarse pointer dan reduced motion.
- Tersedia `alt` pada aset gallery, `aria-label` pada kontrol penting, semantic `section`, `nav`, `footer`, dan `focus-visible` pada carousel.
- Hero mendukung keyboard activation.

## 5. Struktur teknis

```text
index.html
src/
  main.jsx
  App.jsx
  index.css
  translations.js
  components/
    FlexCarousel.jsx / .css
    GlowCursor.jsx / .css
    GooeyNav.jsx
    HalftoneReveal.jsx
    LanguageToggle.jsx
    MarvelIntro.jsx
    SpecularButton.jsx
public/
  hero-before.webp
  hero-after.webp
  gallery/g1.webp ... g8.webp
```

Dependency utama: React, React DOM, OGL, Vite, Tailwind CSS, dan Oxlint.

## 6. Risiko dan catatan publikasi

1. Efek Canvas/WebGL dapat lebih berat pada GPU lemah atau browser lama. Fallback visual sederhana belum tersedia untuk semua kegagalan WebGL.
2. URL platform bioskop, streaming, dan toko dapat berubah. Validasi sebelum deployment.
3. Tanggal rilis dan detail film merupakan konten yang harus diverifikasi ulang.
4. Aset bawaan adalah placeholder/ilustrasi. Pastikan hak penggunaan aset final.
5. `lang` dokumen HTML tetap `en`; saat toggle ID, bahasa visual berubah tetapi atribut `<html lang>` tidak ikut berubah.
6. Bahasa hanya disimpan di state React. Reload mengembalikan English.
7. Belum ada test automated untuk interaksi hero, countdown, carousel, atau timeline.

## 7. Hasil pemeriksaan

- Struktur file, konfigurasi, source, komponen, dan aset: diperiksa.
- `npm run build`: dijalankan, tetapi runner mengembalikan output parsial tanpa status exit final.
- `npm run lint`: dijalankan, tetapi runner mengembalikan output parsial tanpa status exit final.
- Browser visual test: belum dijalankan.

## 8. Saran prioritas

1. Jalankan build dan lint langsung di terminal project sampai status exit terlihat jelas.
2. Tambahkan fallback jika WebGL tidak tersedia.
3. Sinkronkan `document.documentElement.lang` dengan toggle bahasa.
4. Simpan pilihan bahasa jika pengalaman lintas reload diperlukan.
5. Tambahkan smoke test untuk toggle bahasa, hero toggle, countdown, dan seluruh anchor navigation.

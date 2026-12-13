# Avengers: Doomsday — Fan Promo Page

Template web promosi film satu halaman: React 19 + Vite + Tailwind CSS 3, dengan intro logo, kursor beraura (WebGL), carousel galeri WebGL (OGL), dan toggle bahasa EN/ID.
Struktur project sama dengan template portfolio sebelumnya, hanya konsepnya yang diganti.

> Proyek penggemar tidak resmi. Tidak berafiliasi dengan Marvel atau Disney.

## Menjalankan

```bash
npm install
npm run dev      # development
npm run build    # hasil build di folder dist/
npm run preview  # cek hasil build
```

Butuh Node.js 18 atau lebih baru.

## Yang terjadi di halaman

| Bagian | Isi |
| --- | --- |
| Intro | Kotak merah + tulisan MARVEL, zoom, lalu masuk ke hero (`MarvelIntro.jsx`) |
| Home | Foto Iron Man (awal). Klik = berganti jadi Dr. Doom lewat efek halftone. Teks, teks vertikal, dan cahaya latar ikut berubah. Ada hitung mundur rilis |
| Aura kursor | Merah saat foto Iron Man, hijau saat foto Doom (`AURA` di `App.jsx`) |
| About | Siapa Doctor Doom + info singkat |
| How to Watch | Bioskop, Disney+, Netflix, sewa/beli digital, Marvel Unlimited, lengkap dengan langkah dan tautan |
| Comics | Komik Doom + tautan tempat membaca (`COMIC_SOURCES` di `App.jsx`) |
| Gallery | Carousel WebGL |
| Story | Kronik Doom di komik, berurutan menurut tahun terbit |

## Cara mengganti konten

- **Foto hero (WAJIB diganti kalau mau pakai Iron Man/Doom asli):** `public/hero-before.webp` (awal) dan `public/hero-after.webp` (setelah klik). Pakai PNG/WebP transparan, rasio 1024x1178, bagian bawah dipotong seperti dada. File bawaan hanya ilustrasi placeholder.
- **Logo Marvel:** intro memakai teks "MARVEL" di kotak merah. Untuk logo resmi, taruh `public/marvel-logo.svg` lalu ubah di `App.jsx`: `<MarvelIntro logoSrc="/marvel-logo.svg" ... />`.
- **Tanggal rilis / hitung mundur:** `RELEASE.date` di `src/translations.js`.
- **Semua teks (EN & ID):** `src/translations.js`.
- **Daftar cara nonton:** `watch.items` di `src/translations.js` (nama, catatan, langkah, url).
- **Daftar komik:** `comics.items`. Tautan baca dibuat otomatis dari `COMIC_SOURCES` di `App.jsx`. Untuk tautan langsung ke satu komik, tambahkan `links: [{ label: 'Marvel', url: 'https://...' }]` pada item komik tersebut.
- **Galeri:** `gallery.items` di `src/translations.js`. Gambar bawaan di `public/gallery/` hanyalah ilustrasi placeholder. Cara termudah memakai foto dari internet: unduh dulu ke `public/gallery/` lalu isi `src: '/gallery/nama.webp'`. Memakai URL langsung dari situs lain hanya jalan kalau situs itu mengizinkan CORS (carousel memakai WebGL), dan pastikan kamu punya hak memakainya.
- **Warna:** `tailwind.config.js` (`doom`, `marvel`) dan konstanta `AURA`, `ACCENT` di `App.jsx`.
- **Font:** Anton (judul), Plus Jakarta Sans (isi), JetBrains Mono (label), diatur di `index.html`.

## Catatan

- Tanggal rilis global 18 Desember 2026 (sebagian wilayah 17 Desember). Cek jadwal bioskop lokal.
- Tanggal streaming (Disney+) belum diumumkan saat project ini dibuat.
- Tautan situs bioskop/toko bisa berubah, cek sebelum dipublikasikan.

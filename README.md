# savoir✦ website

Website komunitas Discord **Savoir** → https://savoircommunity.pages.dev

## Struktur folder

```
savoirweb/
├── public/                  ← isi website (yang di-deploy)
│   ├── index.html           halaman utama
│   ├── admin.html           moderasi review member (butuh kunci admin)
│   ├── css/style.css        semua styling
│   ├── js/
│   │   ├── main.js          semua interaksi & animasi
│   │   ├── data.js          KONTEN: event, staff, rules, FAQ, dll (edit di sini)
│   │   ├── hall.js          leaderboard (dibuat otomatis, jangan diedit)
│   │   └── staff-profiles.js foto/banner staff (dibuat otomatis)
│   └── assets/              logo, poster event, foto staff
├── functions/api/           backend Cloudflare Pages Functions
│   ├── reviews.js           GET review yang tampil, POST kirim review
│   └── admin/reviews.js     setujui / tolak / hapus review
├── tools/
│   ├── export-hall.mjs      ambil leaderboard dari database bot → public/js/hall.js
│   └── fetch-discord.mjs    ambil foto/banner/deco staff → public/assets/staff
├── worker/discord-proxy.js  (opsional) proxy profil Discord
├── .github/workflows/       update leaderboard + deploy otomatis tiap jam
└── wrangler.toml            konfigurasi Cloudflare Pages + KV review
```

## Edit konten

Hampir semua isi website ada di **`public/js/data.js`**: link invite, event + poster, staff, rules, FAQ.

## Review member

- Member kirim review (bintang + teks) dari section **Review**. Review masuk antrean dulu.
- Staff buka **`/admin.html`**, masukkan kunci admin, lalu **Setujui** / **Tolak**. Yang disetujui langsung tampil.
- Disimpan di Cloudflare KV (`REVIEWS`). Kunci admin disimpan sebagai secret `ADMIN_KEY` di Cloudflare Pages.
- Opsional: isi secret `REVIEW_WEBHOOK` (URL webhook Discord) supaya staff dapat notifikasi tiap ada review baru.

## Deploy

```bash
npx wrangler pages deploy --branch main
```

Kalau secret GitHub sudah lengkap, setiap push ke `main` dan setiap jam pada menit ke-17 workflow akan ambil leaderboard terbaru lalu deploy otomatis.

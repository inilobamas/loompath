# LOOMPATH — loompath.id

Landing page publik untuk komunitas **LOOMPATH** · *Different Threads, One Journey.*

Stack: Next.js (App Router) · TypeScript · Tailwind CSS v4 · Lucide icons. Backend member: Go + PostgreSQL (folder `backend/`).

## Jalankan lokal

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # cek build produksi
```

## Deploy ke Vercel

1. Upload folder ini ke GitHub (atau jalankan `npx vercel` dari folder ini).
2. Di Vercel: **Add New → Project → Import** repo tersebut. Framework otomatis terdeteksi sebagai Next.js; tidak perlu setting build.
3. Isi **Environment Variables** (opsional, lihat di bawah), lalu **Deploy**.
4. Sambungkan domain: **Settings → Domains → loompath.id**.

## Yang perlu kamu isi

### 1. Link Instagram / WhatsApp / Kontak
Salin `.env.example` ke `.env.local` (lokal) atau isi di Vercel → Settings → Environment Variables:

| Variable | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_WHATSAPP_URL` | Tombol "Gabung LOOMPATH", "Jadi Bagian dari Kami", "Kenali Kami Lebih Dekat" |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Tombol "Follow Our Journey" + footer |
| `NEXT_PUBLIC_CONTACT_URL` | Link "Kontak" di footer (default: WhatsApp) |

Selama belum diisi, tombol terkait tampil **nonaktif** (garis putus-putus), bukan link rusak. Setelah mengubah env var di Vercel, lakukan **Redeploy**.

### 2. Foto komunitas
Semua foto diatur di `src/lib/photos.ts`. Saat ini berupa placeholder yang jelas bisa diganti.
Taruh foto di `public/photos/`, lalu isi `src` (mis. `"/photos/run-01.jpg"`) dan `alt`. Foto otomatis dibuat hitam-putih + grain agar konsisten (set `mono={false}` di `Photo` jika ingin berwarna).

### 3. Logo
File resmi ada di `public/brand/`:
- `loompath-logo-light.png` — huruf putih, untuk background gelap
- `loompath-logo-dark.png` — huruf hitam, untuk background terang
- `loompath-eyes.png` — ikon mata (dipakai juga untuk favicon & placeholder)

## Struktur

```
src/
  app/
    layout.tsx            metadata, Open Graph, JSON-LD
    globals.css           design tokens (warna, font, motion)
    (public)/             ← SITUS PUBLIK (layout + halaman landing)
    (member)/             ← DICADANGKAN untuk member portal (kosong, lihat README di dalamnya)
  components/
    layout/               Navbar, Footer
    sections/             Hero, About, Activities, Community, Values, Join
    ui/                   Photo, Logo, LinkButton, Reveal, Parallax, SectionLabel
  lib/
    site.ts               konfigurasi situs, navigasi, link eksternal, rute member (future)
    photos.ts             daftar slot foto
```

## Design system

- Warna: ink `#171717`, putih `#FFFFFF`, orange `#F15A32` (diambil dari logo), abu netral.
- Font (self-hosted via `@fontsource-variable`, tanpa request ke Google): Archivo (headline, lebar condensed), DM Sans (body), Space Grotesk (label).
- Motion: reveal on scroll, parallax kecil, marquee. Semua dimatikan otomatis jika pengguna memilih *reduced motion*.

## Menuju member portal

Landing publik dan portal member dipisah lewat route group `(public)` dan `(member)` dengan layout masing-masing. Rute yang direncanakan ada di `MEMBER_ROUTES` (`src/lib/site.ts`). Belum ada fitur member yang diimplementasikan.


## Member registration + KYC + kartu member

Alur: daftar -> verifikasi email -> lengkapi profil + foto -> ajukan -> admin menyetujui -> kartu member (nomor `LP-YY-NNNNNN` + QR).

```bash
createdb loompath
cd backend && cp .env.example .env   # isi DATABASE_URL & JWT_SECRET, lalu export variabelnya
go run ./cmd/seed-admin admin@loompath.id '<password-min-12-karakter>'
go run ./cmd/api                      # :8080, migrasi otomatis
# terminal lain
npm run dev                           # /api/* di-proxy ke Go (API_URL, default http://localhost:8080)
```

Halaman: `/member/daftar`, `/member/masuk`, `/member`, `/member/profil`, `/member/kartu`, `/member/admin/kyc` (admin). Tanpa `SMTP_HOST`, tautan verifikasi email dicetak di log API. Test: `cd backend && go test ./...`.

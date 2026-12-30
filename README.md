# 0191_API_OperKos

**Backend OperKos: Aplikasi Preloved Barang Kos Bekas**

REST API untuk aplikasi Android OperKos.
Project Akhir Pengembangan Aplikasi Mobile (PAM) 2026.

## 1. Identitas

| | |
|---|---|
| Nama | Miftahul Jannah |
| NIM | 20240140191 |
| Kelas | C |

## 2. Repository

- Android: https://github.com/miftahuljannahhh/0191_OperKos
- Backend: https://github.com/miftahuljannahhh/0191_API_OperKos

Progres mingguan dan tangkapan layar aplikasi ada di README repository Android.

## 3. Teknologi

Express.js di atas Node.js, PostgreSQL (Neon), JWT (access dan refresh token), bcrypt, dan Multer untuk unggah foto.

## 4. Cara Menjalankan

Kebutuhan: Node.js (versi LTS) dan database PostgreSQL (Neon).

1. Unduh dan pasang dependency:

   ~~~
   git clone https://github.com/miftahuljannahhh/0191_API_OperKos.git
   cd 0191_API_OperKos
   npm install
   ~~~

2. Jalankan isi file `database/schema.sql` pada database (misalnya lewat SQL Editor Neon).
3. Buat file `.env` di folder backend:

   ~~~
   PORT=3000
   DATABASE_URL=<connection string PostgreSQL>
   JWT_ACCESS_SECRET=<teks acak yang panjang>
   JWT_REFRESH_SECRET=<teks acak lain yang panjang>
   ADMIN_EMAIL=<email Admin pertama>
   ADMIN_PASSWORD=<password Admin pertama>
   ~~~

4. Buat akun Admin: `node scripts/seedAdmin.js`
5. Jalankan server: `npm run dev` (alamat `http://localhost:3000`)

Setelah server berjalan, jalankan aplikasi Android di emulator.

## 5. Akun Demo

| Peran | Email | Password |
|---|---|---|
| Admin | admin@operkos.com | Admin123! |
| Client (penjual) | client1@gmail.com | rahasia123 |
| Client (pembeli) | pembeli@gmail.com | rahasia123 |

Akun Admin dibuat oleh `seedAdmin.js`. Pada database baru, akun Client didaftarkan lewat halaman Register.

## 6. Daftar Endpoint

| Bagian | Endpoint | Akses |
|---|---|---|
| Autentikasi | `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `GET /api/auth/me` | Umum (`me` perlu login) |
| Profil | `GET`, `PUT /api/profil` | Admin dan Client |
| Kategori | `GET /api/kategori` | Admin dan Client |
| Kategori | `POST /api/kategori`, `PUT` dan `DELETE /api/kategori/:id` | Admin |
| Barang | `GET`, `POST /api/barang`, `GET`, `PUT`, `DELETE /api/barang/:id` | Client |
| Pesanan | `GET`, `POST /api/pesanan`, `GET`, `DELETE /api/pesanan/:id`, `PATCH /api/pesanan/:id/status` | Client |
| Favorit | `GET`, `POST /api/favorit`, `PUT`, `DELETE /api/favorit/:id` | Client |
| Pengguna | `GET`, `POST /api/users`, `PUT`, `DELETE /api/users/:id` | Admin |

-- Skema database OperKos (PostgreSQL / Neon), sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  no_hp         VARCHAR(20),
  password_hash TEXT NOT NULL,
  role          VARCHAR(20) NOT NULL DEFAULT 'CLIENT' CHECK (role IN ('ADMIN','CLIENT')),
  aktif         BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS kategori (
  id   SERIAL PRIMARY KEY,
  nama VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS barang (
  id          SERIAL PRIMARY KEY,
  penjual_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
  judul       VARCHAR(150) NOT NULL,
  harga       NUMERIC(12,2) NOT NULL CHECK (harga >= 0),
  kondisi     VARCHAR(30) NOT NULL,
  deskripsi   TEXT,
  foto_url    TEXT,
  status      VARCHAR(30) NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia','Terjual')),
  dibuat      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pesanan (
  id         SERIAL PRIMARY KEY,
  pembeli_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  barang_id  INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  tanggal    TIMESTAMP NOT NULL DEFAULT NOW(),
  status     VARCHAR(30) NOT NULL DEFAULT 'Diajukan'
             CHECK (status IN ('Diajukan','Disetujui','Selesai','Dibatalkan')),
  catatan    TEXT
);
-- satu pesanan aktif per pembeli per barang
CREATE UNIQUE INDEX IF NOT EXISTS uq_pesanan_aktif
  ON pesanan (barang_id, pembeli_id) WHERE status IN ('Diajukan','Disetujui');

CREATE TABLE IF NOT EXISTS favorit (
  id        SERIAL PRIMARY KEY,
  user_id   INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  barang_id INT NOT NULL REFERENCES barang(id) ON DELETE CASCADE,
  catatan   TEXT,
  UNIQUE (user_id, barang_id)
);

CREATE TABLE IF NOT EXISTS refresh_token (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL,
  kedaluwarsa TIMESTAMP NOT NULL,
  dicabut     BOOLEAN NOT NULL DEFAULT FALSE
);

-- Data awal kategori (REQ-KAT-05)
INSERT INTO kategori (nama) VALUES
  ('Perabot'), ('Elektronik'), ('Peralatan Dapur dan Kebersihan'), ('Lainnya')
ON CONFLICT (nama) DO NOTHING;
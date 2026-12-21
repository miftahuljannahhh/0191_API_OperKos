-- Menyesuaikan tabel dengan RAT pada SRS OperKos v1.1 (Lampiran B.2)
BEGIN;

ALTER TABLE users    ALTER COLUMN email         TYPE VARCHAR(120);
ALTER TABLE users    ALTER COLUMN password_hash TYPE TEXT;
ALTER TABLE users    ALTER COLUMN role          TYPE VARCHAR(20);

ALTER TABLE kategori ALTER COLUMN nama          TYPE VARCHAR(80);

ALTER TABLE barang   ALTER COLUMN harga         TYPE NUMERIC(12,2);
ALTER TABLE barang   ALTER COLUMN foto_url      TYPE TEXT;
ALTER TABLE barang   ALTER COLUMN status        TYPE VARCHAR(30);

ALTER TABLE pesanan  ALTER COLUMN status        TYPE VARCHAR(30);

ALTER TABLE refresh_token RENAME COLUMN expires_at TO kedaluwarsa;
ALTER TABLE refresh_token ALTER COLUMN token_hash  TYPE TEXT;
ALTER TABLE refresh_token ADD COLUMN dicabut BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE refresh_token DROP COLUMN dibuat;

COMMIT;
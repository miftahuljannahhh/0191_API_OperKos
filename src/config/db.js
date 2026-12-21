require('dotenv').config();
// UBAH 1: ambil juga "types" dari pg
const { Pool, types } = require('pg');

// TAMBAHAN 1: NUMERIC (kode tipe 1700, misalnya harga) dikirim sebagai angka, bukan teks
types.setTypeParser(1700, (nilai) => (nilai === null ? null : parseFloat(nilai)));

const url = process.env.DATABASE_URL || '';
const pool = new Pool({
  connectionString: url,
  ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
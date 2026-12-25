// UBAH 1: paket bcrypt sesuai SRS 4.3
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const v = require('../utils/validasi');
// TAMBAHAN 1: pembatasan login gagal (SRS 5.3)
const batasLogin = require('../utils/batasLogin');

const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');

function buatToken(user) {
  const payload = { id: user.id, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ ...payload, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

async function simpanRefresh(userId, refreshToken) {
  // UBAH 2: kolom kedaluwarsa sesuai RAT
  await db.query(
    `INSERT INTO refresh_token (user_id, token_hash, kedaluwarsa)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [userId, hash(refreshToken)]
  );
}

const dataUser = (u) => ({ id: u.id, nama: u.nama, email: u.email, no_hp: u.no_hp, role: u.role });

exports.register = async (req, res) => {
  try {
    const { nama, email, no_hp, password } = req.body;
    const err = v.akun(req.body);
    if (!v.kosong(err)) return v.kirim(res, err);

    const ada = await db.query('SELECT 1 FROM users WHERE email = $1', [email.toLowerCase()]);
    if (ada.rowCount) return res.status(409).json({ pesan: 'Email sudah terdaftar', errors: { email: 'Email sudah terdaftar' } });

    const passwordHash = await bcrypt.hash(password, 10);
    const r = await db.query(
      `INSERT INTO users (nama, email, no_hp, password_hash, role)
       VALUES ($1, $2, $3, $4, 'CLIENT') RETURNING *`,
      [nama.trim(), email.toLowerCase(), no_hp, passwordHash]
    );
    res.status(201).json({ pesan: 'Registrasi berhasil', user: dataUser(r.rows[0]) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ pesan: 'Terjadi kesalahan server' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ pesan: 'Email dan password wajib diisi' });

    // TAMBAHAN 2: tolak bila akun ini sudah 5 kali gagal login dalam 15 menit
    const kunci = String(email).trim().toLowerCase();
    const sisaMenit = batasLogin.sisaMenitTerkunci(kunci);
    if (sisaMenit > 0) {
      return res.status(429).json({ pesan: `Terlalu banyak percobaan login. Coba lagi dalam ${sisaMenit} menit` });
    }

    const r = await db.query('SELECT * FROM users WHERE email = $1', [kunci]);
    const user = r.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      batasLogin.catatGagal(kunci); // TAMBAHAN 3
      return res.status(401).json({ pesan: 'Email atau password salah' });
    }
    batasLogin.hapus(kunci); // TAMBAHAN 4: hitungan direset setelah login berhasil
    if (!user.aktif) return res.status(403).json({ pesan: 'Akun dinonaktifkan' });

    const token = buatToken(user);
    await simpanRefresh(user.id, token.refreshToken);
    res.json({ ...token, user: dataUser(user) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ pesan: 'Terjadi kesalahan server' });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ pesan: 'refreshToken wajib diisi' });

    let payload;
    try { payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET); }
    catch { return res.status(401).json({ pesan: 'Refresh token tidak valid' }); }

    // UBAH 3: token yang dicabut atau kedaluwarsa ditolak
    const tersimpan = await db.query(
      `SELECT id FROM refresh_token
       WHERE token_hash = $1 AND dicabut = FALSE AND kedaluwarsa > NOW()`, [hash(refreshToken)]);
    if (!tersimpan.rowCount) return res.status(401).json({ pesan: 'Refresh token sudah tidak berlaku' });

    const u = await db.query('SELECT * FROM users WHERE id = $1', [payload.id]);
    const user = u.rows[0];
    if (!user || !user.aktif) return res.status(401).json({ pesan: 'Akun tidak aktif' });

    // UBAH 4: putar token, token lama ditandai dicabut lalu keluarkan token baru
    await db.query('UPDATE refresh_token SET dicabut = TRUE WHERE token_hash = $1', [hash(refreshToken)]);
    const token = buatToken(user);
    await simpanRefresh(user.id, token.refreshToken);
    res.json(token);
  } catch (e) {
    console.error(e);
    res.status(500).json({ pesan: 'Terjadi kesalahan server' });
  }
};

exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    // UBAH 5: REQ-AUTH-06, refresh token dicabut di server
    if (refreshToken) await db.query('UPDATE refresh_token SET dicabut = TRUE WHERE token_hash = $1', [hash(refreshToken)]);
    res.json({ pesan: 'Berhasil keluar' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ pesan: 'Terjadi kesalahan server' });
  }
};

exports.me = async (req, res) => {
  const r = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  if (!r.rowCount) return res.status(404).json({ pesan: 'Pengguna tidak ditemukan' });
  res.json(dataUser(r.rows[0]));
};
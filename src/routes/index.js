const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const upload = require('../middleware/upload');
const kategori = require('../controllers/kategoriController');
const barang = require('../controllers/barangController');
const pesanan = require('../controllers/pesananController');
const favorit = require('../controllers/favoritController');
const user = require('../controllers/userController');

const w = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const client = role('CLIENT');
const admin = role('ADMIN');

// TAMBAHAN 1: ID pada alamat harus angka, misalnya /barang/abc dibalas 404 (bukan error server)
router.param('id', (req, res, next, id) => {
  // UBAH 2: paling banyak 9 angka, supaya tidak melewati batas tipe INT
  if (!/^\d{1,9}$/.test(id)) return res.status(404).json({ pesan: 'Data tidak ditemukan' });
  next();
});

router.use('/auth', require('./auth'));

// Kategori: baca = semua peran, ubah = Admin
router.get('/kategori', auth, w(kategori.list));
router.post('/kategori', auth, admin, w(kategori.create));
router.put('/kategori/:id', auth, admin, w(kategori.update));
router.delete('/kategori/:id', auth, admin, w(kategori.remove));

// Barang: Client
// UBAH 1: rute /barang/saya dihapus, diganti GET /barang?tipe=saya
router.get('/barang', auth, client, w(barang.list));
router.get('/barang/:id', auth, client, w(barang.detail));
router.post('/barang', auth, client, upload.single('foto'), w(barang.create));
router.put('/barang/:id', auth, client, upload.single('foto'), w(barang.update));
router.delete('/barang/:id', auth, client, w(barang.remove));

// Pesanan: Client
router.get('/pesanan', auth, client, w(pesanan.list));
router.post('/pesanan', auth, client, w(pesanan.create));
router.get('/pesanan/:id', auth, client, w(pesanan.detail));
router.patch('/pesanan/:id/status', auth, client, w(pesanan.ubahStatus));
router.delete('/pesanan/:id', auth, client, w(pesanan.remove));

// Favorit: Client
router.get('/favorit', auth, client, w(favorit.list));
router.post('/favorit', auth, client, w(favorit.create));
router.put('/favorit/:id', auth, client, w(favorit.update));
router.delete('/favorit/:id', auth, client, w(favorit.remove));

// Kelola pengguna: Admin
router.get('/users', auth, admin, w(user.list));
router.post('/users', auth, admin, w(user.create));
router.put('/users/:id', auth, admin, w(user.update));
router.delete('/users/:id', auth, admin, w(user.remove));

// Profil: semua peran
router.get('/profil', auth, w(user.profil));
router.put('/profil', auth, w(user.profilUbah));

module.exports = router;
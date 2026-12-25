// SRS 5.3: login gagal dibatasi 5 kali dalam 15 menit untuk setiap akun.
// Data disimpan di memori server, cukup untuk backend yang berjalan di satu laptop saat demo.
const BATAS = 5;
const JENDELA_MS = 15 * 60 * 1000;
const percobaan = new Map(); // email -> { jumlah, mulai }

function ambil(email) {
  const data = percobaan.get(email);
  if (data && Date.now() - data.mulai > JENDELA_MS) {
    percobaan.delete(email);
    return null;
  }
  return data || null;
}

// Mengembalikan sisa menit terkunci, atau 0 bila akun boleh mencoba login
function sisaMenitTerkunci(email) {
  const data = ambil(email);
  if (!data || data.jumlah < BATAS) return 0;
  return Math.ceil((data.mulai + JENDELA_MS - Date.now()) / 60000);
}

function catatGagal(email) {
  const data = ambil(email);
  if (data) data.jumlah += 1;
  else percobaan.set(email, { jumlah: 1, mulai: Date.now() });
}

function hapus(email) {
  percobaan.delete(email);
}

module.exports = { sisaMenitTerkunci, catatGagal, hapus };
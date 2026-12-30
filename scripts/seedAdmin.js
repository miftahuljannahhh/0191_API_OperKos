require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../src/config/db');

(async () => {
  // Email dan password Admin pertama diambil dari .env
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi di .env');
  const hash = await bcrypt.hash(password, 10);
  await db.query(
    `INSERT INTO users (nama, email, password_hash, role)
     VALUES ('Admin OperKos', $1, $2, 'ADMIN') ON CONFLICT (email) DO NOTHING`,
    [email, hash]
  );
  console.log('Admin siap ->', email);
  await db.end();
})().catch((e) => { console.error(e); process.exit(1); });
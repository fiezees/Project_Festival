const pool = require('../db');
const { verifyToken, sesiCocok, sidikSandi } = require('../utils/auth');

const ALLOWED_ADMIN_ROLES = new Set(['admin', 'superadmin']);

async function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Akses ditolak: Token autentikasi tidak ditemukan' });
  }

  const token = authHeader.split(' ')[1];
  const admin = verifyToken(token);

  if (!admin) {
    return res.status(401).json({ error: 'Akses ditolak: Token tidak valid atau sudah kedaluwarsa' });
  }

  if (!ALLOWED_ADMIN_ROLES.has(admin.role) || !Number.isInteger(Number(admin.id)) || Number(admin.id) <= 0) {
    return res.status(403).json({ error: 'Akses ditolak: Hak akses administrator diperlukan' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, username, role, password_hash FROM admin_users WHERE id = ? LIMIT 1',
      [Number(admin.id)]
    );
    if (rows.length === 0 || !ALLOWED_ADMIN_ROLES.has(rows[0].role)) {
      return res.status(403).json({ error: 'Akses ditolak: Akun administrator tidak aktif atau tidak ditemukan' });
    }
    if (!sesiCocok(admin, rows[0].password_hash)) {
      return res.status(401).json({ error: 'Kata sandi admin sudah diganti. Silakan masuk lagi.' });
    }
    req.admin = { ...admin, id: rows[0].id, role: rows[0].role, sv: sidikSandi(rows[0].password_hash) };
    return next();
  } catch (err) {
    console.error('requireAdminAuth DB check failed:', err);
    return res.status(500).json({ error: 'Gagal memverifikasi sesi administrator' });
  }
}

module.exports = { requireAdminAuth };

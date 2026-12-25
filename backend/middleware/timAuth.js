const pool = require('../db');
const { verifyToken, sesiCocok, sidikSandi } = require('../utils/auth');

async function requireTimAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Akses ditolak. Token otentikasi tim tidak ditemukan.' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'tim' || !Number.isInteger(Number(decoded.id)) || Number(decoded.id) <= 0) {
    return res.status(403).json({ error: 'Akses ditolak. Token bukan milik akun tim peserta yang valid.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, nama_tim, is_active, password_hash FROM tim_users WHERE id = ? LIMIT 1',
      [Number(decoded.id)]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Akun tim tidak ditemukan.' });
    }
    if (!sesiCocok(decoded, rows[0].password_hash)) {
      return res.status(401).json({ error: 'Kata sandi akun ini sudah diganti panitia. Silakan masuk lagi.' });
    }
    if (!rows[0].is_active) {
      return res.status(403).json({ error: 'Akun tim Anda sedang dinonaktifkan oleh panitia.' });
    }
    req.tim = { ...decoded, id: rows[0].id, nama_tim: rows[0].nama_tim, sv: sidikSandi(rows[0].password_hash) };
    return next();
  } catch (error) {
    console.error('requireTimAuth DB check failed:', error);
    return res.status(500).json({ error: 'Gagal memverifikasi sesi login tim.' });
  }
}

module.exports = { requireTimAuth };

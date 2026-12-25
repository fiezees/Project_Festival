const express = require('express');
const pool = require('../db');
const { verifyPassword, generateToken, sidikSandi, SESI_TTL_SECONDS } = require('../utils/auth');
const { requireAdminAuth } = require('../middleware/auth');
const { loginRateLimiter } = require('../middleware/rateLimiters');
const { loginSchema } = require('../utils/validation');
const { performDatabaseBackup, listBackups } = require('../utils/backupService');
const { isDbUnavailable, DB_UNAVAILABLE_MESSAGE } = require('../utils/dbErrors');

const router = express.Router();

// POST /api/admin/login
router.post('/login', loginRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Username dan kata sandi wajib diisi' });
  }

  const { username, password } = parsed.data;

  try {
    const [rows] = await pool.query(
      'SELECT id, username, password_hash, salt, nama_lengkap, role FROM admin_users WHERE username = ? LIMIT 1',
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Username atau kata sandi tidak cocok' });
    }

    const admin = rows[0];
    const isMatch = verifyPassword(password, admin.salt, admin.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Username atau kata sandi tidak cocok' });
    }

    // Update last_login
    await pool.query('UPDATE admin_users SET last_login = NOW() WHERE id = ?', [admin.id]);

    // Sesi panjang: admin tetap masuk di perangkat ini sampai menekan Keluar.
    const token = generateToken({
      id: admin.id,
      username: admin.username,
      nama_lengkap: admin.nama_lengkap,
      role: admin.role,
      sv: sidikSandi(admin.password_hash),
    }, SESI_TTL_SECONDS);

    return res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: admin.id,
        username: admin.username,
        nama_lengkap: admin.nama_lengkap,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error('POST /api/admin/login failed:', error);
    if (isDbUnavailable(error)) {
      return res.status(503).json({ error: DB_UNAVAILABLE_MESSAGE });
    }
    return res.status(500).json({ error: 'Terjadi kesalahan saat memproses login admin' });
  }
});

// GET /api/admin/me
router.get('/me', requireAdminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, nama_lengkap, role, last_login, created_at FROM admin_users WHERE id = ? LIMIT 1',
      [req.admin.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Akun admin tidak ditemukan' });
    }

    const u = rows[0];
    res.json({
      user: u,
      // Perpanjangan sesi setiap kali panel admin dibuka.
      token_baru: generateToken({
        id: u.id,
        username: u.username,
        nama_lengkap: u.nama_lengkap,
        role: u.role,
        sv: req.admin.sv,
      }, SESI_TTL_SECONDS),
    });
  } catch (error) {
    console.error('GET /api/admin/me failed:', error);
    res.status(500).json({ error: 'Gagal mengambil data profil admin' });
  }
});

// POST /api/admin/backup - Trigger manual database backup
router.post('/backup', requireAdminAuth, async (req, res) => {
  try {
    const result = await performDatabaseBackup();
    res.json({
      message: 'Backup database berhasil dibuat',
      backup: {
        filename: result.filename,
        sizeBytes: result.sizeBytes,
        rowCounts: result.rowCounts,
        timestamp: result.timestamp,
      },
    });
  } catch (error) {
    console.error('Database backup failed:', error);
    res.status(500).json({ error: 'Gagal membuat backup database.' });
  }
});

// GET /api/admin/backup/download - Download instant database backup as .sql
router.get('/backup/download', requireAdminAuth, async (req, res) => {
  try {
    const result = await performDatabaseBackup();
    res.download(result.sqlPath, result.filename, (err) => {
      if (err) {
        console.error('Error sending backup file:', err);
      }
    });
  } catch (error) {
    console.error('Database backup download failed:', error);
    res.status(500).json({ error: 'Gagal mengunduh backup database.' });
  }
});

// GET /api/admin/backups - List all available backups
router.get('/backups', requireAdminAuth, (req, res) => {
  try {
    const backups = listBackups();
    res.json({ backups });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil riwayat backup' });
  }
});

module.exports = router;

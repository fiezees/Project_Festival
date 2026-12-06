const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../db');
const { requireAdminAuth } = require('../middleware/auth');
const { proposalRateLimiter } = require('../middleware/rateLimiters');
const { getProposalsUploadDir, ensureDir, resolveSafeFile } = require('../utils/storagePaths');
const { validateDocumentFile, safeUnlink } = require('../utils/fileSecurity');
const {
  proposalCreateSchema,
  proposalStatusSchema,
  proposalBulkStatusSchema,
  parsePositiveInt,
  sanitizePlainText,
} = require('../utils/validation');

const router = express.Router();

const uploadDir = ensureDir(getProposalsUploadDir());

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const sanitizedBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, `${sanitizedBase || 'proposal'}_${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExts = new Set(['.pdf', '.doc', '.docx']);
  const allowedMimesByExt = {
    '.pdf': new Set(['application/pdf']),
    '.doc': new Set(['application/msword', 'application/octet-stream']),
    '.docx': new Set([
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/zip',
      'application/octet-stream',
    ]),
  };

  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (allowedExts.has(ext) && (!mime || allowedMimesByExt[ext].has(mime))) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Harap unggah dokumen asli berformat PDF, DOC, atau DOCX.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

async function generateUniqueRegistrationId() {
  for (let i = 0; i < 10; i++) {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const regId = `FTH2026-REG-${randomCode}`;
    const [existing] = await pool.query(
      'SELECT id FROM pendaftaran_proposal WHERE nomor_registrasi = ? LIMIT 1',
      [regId]
    );
    if (existing.length === 0) return regId;
  }
  return `FTH2026-REG-${Date.now().toString().slice(-6)}`;
}

// -------------------------------------------------------------
// PUBLIC: POST /api/proposals - Pendaftaran & Unggah Proposal
// -------------------------------------------------------------
router.post('/', proposalRateLimiter, (req, res) => {
  upload.single('proposalFile')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Ukuran file melebihi batas maksimal 10MB.' });
      }
      return res.status(400).json({ error: `Gagal mengunggah file: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }

    try {
      if (req.file) {
        validateDocumentFile(req.file.path, req.file.originalname);
      }

      const normalizedInput = {
        nama_tim: req.body.nama_tim || req.body.teamName || '',
        nama_ketua: req.body.nama_ketua || req.body.leaderName || '',
        email: req.body.email || '',
        telepon: req.body.telepon || req.body.phone || '',
        catatan: req.body.catatan || req.body.notes || '',
      };

      const parsed = proposalCreateSchema.safeParse(normalizedInput);
      if (!parsed.success) {
        safeUnlink(req.file?.path);
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Nama tim, nama ketua, email, dan nomor telepon wajib diisi dengan benar.',
        });
      }

      const { nama_tim, nama_ketua, email, telepon, catatan } = parsed.data;
      const regId = await generateUniqueRegistrationId();
      const nama_file = req.file ? sanitizePlainText(req.file.originalname, 255) : null;
      const file_path = req.file ? req.file.filename : null;
      const file_size = req.file ? req.file.size : null;

      const [result] = await pool.query(`
        INSERT INTO pendaftaran_proposal 
        (nomor_registrasi, nama_tim, nama_ketua, email, telepon, nama_file, file_path, file_size, catatan, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Menunggu')
      `, [regId, nama_tim, nama_ketua, email, telepon, nama_file, file_path, file_size, catatan]);

      const [newRow] = await pool.query(
        'SELECT id, nomor_registrasi, nama_tim, nama_ketua, email, telepon, nama_file, file_size, catatan, status, created_at FROM pendaftaran_proposal WHERE id = ?',
        [result.insertId]
      );

      return res.status(201).json({
        message: 'Proposal Anda berhasil dikirim dan terdaftar!',
        data: newRow[0],
      });
    } catch (error) {
      safeUnlink(req.file?.path);
      if (error.message && error.message.includes('Isi berkas dokumen')) {
        return res.status(400).json({ error: error.message });
      }
      console.error('POST /api/proposals error:', error);
      return res.status(500).json({ error: 'Terjadi kesalahan sistem saat menyimpan data pendaftaran.' });
    }
  });
});

// -------------------------------------------------------------
// ADMIN: GET /api/proposals - Daftar Pendaftar dengan Filter & Search
// -------------------------------------------------------------
router.get('/', requireAdminAuth, async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const validStatuses = ['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak'];

    const whereClauses = [];
    const params = [];

    if (status && status !== 'Semua') {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Filter status tidak valid.' });
      }
      whereClauses.push('status = ?');
      params.push(status);
    }

    if (q.trim()) {
      const searchTerm = `%${q.trim().slice(0, 100)}%`;
      whereClauses.push('(nama_tim LIKE ? OR nama_ketua LIKE ? OR email LIKE ? OR telepon LIKE ? OR nomor_registrasi LIKE ?)');
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [rows] = await pool.query(`
      SELECT id, nomor_registrasi, nama_tim, nama_ketua, email, telepon, 
             nama_file, file_path, file_size, catatan, catatan_admin, status, created_at, updated_at
      FROM pendaftaran_proposal
      ${whereSQL}
      ORDER BY created_at DESC
    `, params);

    const [statsRows] = await pool.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) AS menunggu,
        SUM(CASE WHEN status = 'Ditinjau' THEN 1 ELSE 0 END) AS ditinjau,
        SUM(CASE WHEN status = 'Diterima' THEN 1 ELSE 0 END) AS diterima,
        SUM(CASE WHEN status = 'Ditolak' THEN 1 ELSE 0 END) AS ditolak
      FROM pendaftaran_proposal
    `);

    res.json({
      data: rows,
      stats: {
        total: Number(statsRows[0].total || 0),
        menunggu: Number(statsRows[0].menunggu || 0),
        ditinjau: Number(statsRows[0].ditinjau || 0),
        diterima: Number(statsRows[0].diterima || 0),
        ditolak: Number(statsRows[0].ditolak || 0),
      },
    });
  } catch (error) {
    console.error('GET /api/proposals failed:', error);
    res.status(500).json({ error: 'Gagal mengambil daftar pendaftar proposal.' });
  }
});

// -------------------------------------------------------------
// PUBLIC: GET /api/proposals/track/:regId - Lacak Status Pendaftaran Mandiri
// -------------------------------------------------------------
router.get('/track/:regId', async (req, res) => {
  const regId = sanitizePlainText(req.params.regId, 50).toUpperCase();
  if (!regId || !/^[A-Z0-9-]+$/.test(regId)) {
    return res.status(400).json({ error: 'Format nomor registrasi tidak valid.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT nomor_registrasi, nama_tim, nama_ketua, status, catatan_admin, created_at, updated_at
       FROM pendaftaran_proposal 
       WHERE UPPER(nomor_registrasi) = ? 
       LIMIT 1`,
      [regId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        error: 'Nomor registrasi tidak ditemukan. Pastikan kode yang Anda masukkan sesuai (contoh: FTH2026-REG-XXXX).' 
      });
    }

    res.json({
      message: 'Status pendaftaran berhasil ditemukan.',
      data: rows[0],
    });
  } catch (error) {
    console.error('Track proposal failed:', error);
    res.status(500).json({ error: 'Terjadi kesalahan sistem saat mencari status registrasi.' });
  }
});

// -------------------------------------------------------------
// ADMIN: PATCH /api/proposals/bulk-status - Ubah Status Massal
// -------------------------------------------------------------
router.patch('/bulk-status', requireAdminAuth, async (req, res) => {
  const parsed = proposalBulkStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Input ubah status massal tidak valid.' });
  }

  const { ids, status } = parsed.data;

  try {
    await pool.query(
      'UPDATE pendaftaran_proposal SET status = ?, updated_at = NOW() WHERE id IN (?)',
      [status, ids]
    );

    res.json({
      message: `Berhasil mengubah status ${ids.length} proposal terpilih menjadi "${status}".`,
      count: ids.length,
      status,
    });
  } catch (error) {
    console.error('Bulk update status failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui status secara massal.' });
  }
});

// -------------------------------------------------------------
// ADMIN: GET /api/proposals/:id - Detail Pendaftar
// -------------------------------------------------------------
router.get('/:id', requireAdminAuth, async (req, res) => {
  const proposalId = parsePositiveInt(req.params.id);
  if (!proposalId) {
    return res.status(400).json({ error: 'ID pendaftaran tidak valid.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM pendaftaran_proposal WHERE id = ? LIMIT 1',
      [proposalId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
    }

    res.json({ data: rows[0] });
  } catch (error) {
    console.error('GET /api/proposals/:id failed:', error);
    res.status(500).json({ error: 'Gagal mengambil detail pendaftaran.' });
  }
});

// -------------------------------------------------------------
// ADMIN: PATCH /api/proposals/:id/status - Update Status & Catatan Admin
// -------------------------------------------------------------
router.patch('/:id/status', requireAdminAuth, async (req, res) => {
  const proposalId = parsePositiveInt(req.params.id);
  if (!proposalId) {
    return res.status(400).json({ error: 'ID pendaftaran tidak valid.' });
  }

  const parsed = proposalStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Status tidak valid.' });
  }

  const { status, catatan_admin } = parsed.data;

  try {
    const [check] = await pool.query('SELECT id FROM pendaftaran_proposal WHERE id = ? LIMIT 1', [proposalId]);
    if (check.length === 0) {
      return res.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
    }

    if (catatan_admin !== undefined) {
      await pool.query(
        'UPDATE pendaftaran_proposal SET status = ?, catatan_admin = ?, updated_at = NOW() WHERE id = ?',
        [status, catatan_admin, proposalId]
      );
    } else {
      await pool.query(
        'UPDATE pendaftaran_proposal SET status = ?, updated_at = NOW() WHERE id = ?',
        [status, proposalId]
      );
    }

    const [updated] = await pool.query('SELECT * FROM pendaftaran_proposal WHERE id = ? LIMIT 1', [proposalId]);

    res.json({
      message: `Status pendaftaran berhasil diubah menjadi "${status}".`,
      data: updated[0],
    });
  } catch (error) {
    console.error('PATCH /api/proposals/:id/status failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui status pendaftaran.' });
  }
});

// -------------------------------------------------------------
// ADMIN: PATCH /api/proposals/:id/notes - Update Catatan Reviewer/Admin
// -------------------------------------------------------------
router.patch('/:id/notes', requireAdminAuth, async (req, res) => {
  const proposalId = parsePositiveInt(req.params.id);
  if (!proposalId) {
    return res.status(400).json({ error: 'ID pendaftaran tidak valid.' });
  }

  const catatanAdmin = req.body.catatan_admin !== undefined && req.body.catatan_admin !== null
    ? sanitizePlainText(req.body.catatan_admin, 2000)
    : null;

  try {
    const [check] = await pool.query('SELECT id FROM pendaftaran_proposal WHERE id = ? LIMIT 1', [proposalId]);
    if (check.length === 0) {
      return res.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
    }

    await pool.query(
      'UPDATE pendaftaran_proposal SET catatan_admin = ?, updated_at = NOW() WHERE id = ?',
      [catatanAdmin, proposalId]
    );

    const [updated] = await pool.query('SELECT * FROM pendaftaran_proposal WHERE id = ? LIMIT 1', [proposalId]);

    res.json({
      message: 'Catatan internal admin/reviewer berhasil disimpan.',
      data: updated[0],
    });
  } catch (error) {
    console.error('PATCH /api/proposals/:id/notes failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui catatan admin.' });
  }
});

// -------------------------------------------------------------
// ADMIN: DELETE /api/proposals/:id - Hapus Data Pendaftar
// -------------------------------------------------------------
router.delete('/:id', requireAdminAuth, async (req, res) => {
  const proposalId = parsePositiveInt(req.params.id);
  if (!proposalId) {
    return res.status(400).json({ error: 'ID pendaftaran tidak valid.' });
  }

  try {
    const [rows] = await pool.query('SELECT id, file_path FROM pendaftaran_proposal WHERE id = ? LIMIT 1', [proposalId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
    }

    const item = rows[0];
    if (item.file_path) {
      const fullFilePath = resolveSafeFile(uploadDir, item.file_path);
      safeUnlink(fullFilePath);
    }

    await pool.query('DELETE FROM pendaftaran_proposal WHERE id = ?', [proposalId]);
    res.json({ message: 'Data pendaftaran berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/proposals/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus data pendaftaran.' });
  }
});

// -------------------------------------------------------------
// ADMIN: GET /api/proposals/:id/preview - Preview Berkas (Protected)
// -------------------------------------------------------------
router.get('/:id/preview', requireAdminAuth, async (req, res) => {
  const proposalId = parsePositiveInt(req.params.id);
  if (!proposalId) {
    return res.status(400).send('ID proposal tidak valid.');
  }

  try {
    const [rows] = await pool.query(
      'SELECT nama_file, file_path FROM pendaftaran_proposal WHERE id = ? LIMIT 1',
      [proposalId]
    );

    if (rows.length === 0 || !rows[0].file_path) {
      return res.status(404).send('Berkas proposal tidak ditemukan.');
    }

    const { nama_file, file_path: fileName } = rows[0];
    const fullFilePath = resolveSafeFile(uploadDir, fileName);

    if (!fullFilePath || !fs.existsSync(fullFilePath)) {
      return res.status(404).send('File fisik tidak ditemukan di server.');
    }

    const ext = path.extname(fileName).toLowerCase();
    let contentType = 'application/octet-stream';
    if (ext === '.pdf') {
      contentType = 'application/pdf';
    } else if (ext === '.doc') {
      contentType = 'application/msword';
    } else if (ext === '.docx') {
      contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(nama_file || fileName)}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.sendFile(fullFilePath);
  } catch (error) {
    console.error('Preview proposal failed:', error);
    res.status(500).send('Terjadi kesalahan saat memuat berkas preview.');
  }
});

// -------------------------------------------------------------
// ADMIN: GET /api/proposals/:id/download - Unduh Berkas (Protected)
// -------------------------------------------------------------
router.get('/:id/download', requireAdminAuth, async (req, res) => {
  const proposalId = parsePositiveInt(req.params.id);
  if (!proposalId) {
    return res.status(400).send('ID proposal tidak valid.');
  }

  try {
    const [rows] = await pool.query(
      'SELECT nama_file, file_path FROM pendaftaran_proposal WHERE id = ? LIMIT 1',
      [proposalId]
    );

    if (rows.length === 0 || !rows[0].file_path) {
      return res.status(404).send('Berkas proposal tidak ditemukan.');
    }

    const { nama_file, file_path: fileName } = rows[0];
    const fullFilePath = resolveSafeFile(uploadDir, fileName);

    if (!fullFilePath || !fs.existsSync(fullFilePath)) {
      return res.status(404).send('File fisik tidak ditemukan di server.');
    }

    res.download(fullFilePath, nama_file || fileName);
  } catch (error) {
    console.error('Download proposal failed:', error);
    res.status(500).send('Terjadi kesalahan saat mengunduh file.');
  }
});

module.exports = router;

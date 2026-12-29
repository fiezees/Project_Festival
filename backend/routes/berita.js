const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const pool = require('../db');
const { requireAdminAuth } = require('../middleware/auth');
const { uploadRateLimiter, komentarRateLimiter } = require('../middleware/rateLimiters');
const { getBeritaUploadDir, ensureDir } = require('../utils/storagePaths');
const { sanitizeUploadedImage, safeUnlink } = require('../utils/fileSecurity');
const { bacaHalamanBerita, unduhGambar, GagalTautan } = require('../utils/pratinjauTautan');
const {
  beritaCreateSchema,
  beritaUpdateSchema,
  parsePositiveInt,
  sanitizePlainText,
  sanitizeArticleContent,
  komentarSchema,
} = require('../utils/validation');

const router = express.Router();

const newsUploadDir = ensureDir(getBeritaUploadDir());
const ALLOWED_NEWS_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const newsStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDir(newsUploadDir);
    cb(null, newsUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const cleanBase = path.basename(file.originalname || 'berita', ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, `berita_${cleanBase || 'img'}_${uniqueSuffix}${ext}`);
  },
});

const newsFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (ALLOWED_NEWS_IMAGE_EXTS.has(ext) && mime.startsWith('image/') && ext !== '.svg' && mime !== 'image/svg+xml') {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Harap unggah gambar berekstensi JPG, PNG, WEBP, atau GIF.'));
  }
};

const uploadNewsImage = multer({
  storage: newsStorage,
  fileFilter: newsFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

function handleNewsImageUpload(req, res, next) {
  uploadNewsImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Gagal memproses file gambar berita.' });
    }
    return next();
  });
}

function createSlug(title) {
  const base = String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'berita'}-${Date.now().toString(36)}`;
}

// Jumlah komentar per berita, untuk dipakai di SELECT daftar berita.
const JUMLAH_KOMENTAR = '(SELECT COUNT(*) FROM komentar_berita k WHERE k.berita_id = berita.id) AS jumlah_komentar';

/**
 * Berita terbit yang boleh dikomentari: hanya tulisan sendiri (tanpa sumber_url).
 * Mengembalikan { id } atau null.
 */
async function beritaBolehKomentar(slugOrId) {
  const kunci = sanitizePlainText(slugOrId, 255);
  if (!kunci) return null;
  const kolom = /^\d+$/.test(kunci) ? 'id' : 'slug';
  const [rows] = await pool.query(
    `SELECT id FROM berita
     WHERE ${kolom} = ? AND status = 'published' AND (sumber_url IS NULL OR sumber_url = '')
     LIMIT 1`,
    [kunci]
  );
  return rows[0] || null;
}

// IP tidak disimpan mentah; cukup sidiknya untuk menahan komentar ganda.
function sidikIp(req) {
  const garam = process.env.KOMENTAR_SALT || 'komentar-festival-tanam-hulu';
  return crypto.createHash('sha256').update(`${garam}:${req.ip || ''}`).digest('hex');
}

function estimateReadingTime(content) {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} menit`;
}

// ============================================================================
// PUBLIC ROUTES
// ============================================================================

// 1. GET /api/berita - Daftar Berita Publik Terpublikasi
router.get('/', async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const kategori = typeof req.query.kategori === 'string' ? req.query.kategori : 'Semua';
    const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 12));
    const offset = (pageNum - 1) * limitNum;

    const conditions = ["status = 'published'"];
    const params = [];

    if (kategori && kategori !== 'Semua') {
      conditions.push('kategori = ?');
      params.push(sanitizePlainText(kategori, 100));
    }

    if (search.trim()) {
      const q = `%${search.trim().slice(0, 100)}%`;
      conditions.push('(judul LIKE ? OR ringkasan LIKE ? OR konten LIKE ? OR penulis LIKE ?)');
      params.push(q, q, q, q);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) as total FROM berita ${whereClause}`,
      params
    );
    const total = countRows[0]?.total || 0;

    const [rows] = await pool.query(
      `SELECT id, slug, judul, ringkasan, gambar_url, sumber_url, sumber_nama, kategori, penulis, waktu_baca, is_featured, views_count, published_at, created_at,
         ${JUMLAH_KOMENTAR}
       FROM berita
       ${whereClause}
       ORDER BY is_featured DESC, published_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    res.json({
      success: true,
      data: rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    console.error('Error fetching public news:', error);
    res.status(500).json({ error: 'Gagal memuat berita.' });
  }
});

// 2. GET /api/berita/kategori - Daftar Kategori Berita Aktif
router.get('/kategori', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, nama, slug, deskripsi, warna_badge 
       FROM kategori_berita 
       WHERE is_active = 1 
       ORDER BY id ASC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching news categories:', error);
    res.status(500).json({ error: 'Gagal memuat kategori berita.' });
  }
});

// 3. GET /api/berita/headline - Berita Utama / Featured
router.get('/headline', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, slug, judul, ringkasan, konten, gambar_url, sumber_url, sumber_nama, kategori, penulis, waktu_baca, is_featured, views_count, published_at, created_at
       FROM berita
       WHERE status = 'published'
       ORDER BY is_featured DESC, published_at DESC, id DESC
       LIMIT 1`
    );

    res.json({
      success: true,
      data: rows[0] || null,
    });
  } catch (error) {
    console.error('Error fetching headline news:', error);
    res.status(500).json({ error: 'Gagal memuat berita utama.' });
  }
});

// 3b. GET /api/berita/:slugOrId/komentar - Komentar pembaca (berita tulisan sendiri)
router.get('/:slugOrId/komentar', async (req, res) => {
  try {
    const berita = await beritaBolehKomentar(req.params.slugOrId);
    if (!berita) {
      return res.status(404).json({ error: 'Kolom komentar tidak tersedia untuk berita ini.' });
    }
    const [rows] = await pool.query(
      `SELECT id, nama, isi, created_at FROM komentar_berita
       WHERE berita_id = ? ORDER BY created_at DESC, id DESC LIMIT 200`,
      [berita.id]
    );
    res.json({ success: true, data: rows, total: rows.length });
  } catch (error) {
    console.error('Error fetching news comments:', error);
    res.status(500).json({ error: 'Gagal memuat komentar.' });
  }
});

// 3c. POST /api/berita/:slugOrId/komentar - Kirim komentar (langsung tayang, admin dapat menghapus)
router.post('/:slugOrId/komentar', komentarRateLimiter, async (req, res) => {
  const parsed = komentarSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Komentar tidak valid.' });
  }
  // Jebakan bot terisi: pura-pura berhasil tanpa menyimpan apa pun.
  if (parsed.data.situs) {
    return res.status(201).json({ success: true, data: null });
  }

  try {
    const berita = await beritaBolehKomentar(req.params.slugOrId);
    if (!berita) {
      return res.status(404).json({ error: 'Kolom komentar tidak tersedia untuk berita ini.' });
    }

    // Komentar berupa teks biasa: tag HTML dibuang (tampilan juga selalu meloloskannya sebagai teks).
    const tanpaTag = (teks) => String(teks).replace(/<[^>]*>/g, '');
    const nama = sanitizePlainText(tanpaTag(parsed.data.nama), 60);
    const isi = sanitizePlainText(tanpaTag(parsed.data.isi), 1000);
    if (nama.length < 2 || isi.length < 3) {
      return res.status(400).json({ error: 'Nama atau komentar terlalu pendek.' });
    }
    const sidik = sidikIp(req);

    const [ganda] = await pool.query(
      `SELECT id FROM komentar_berita
       WHERE berita_id = ? AND ip_hash = ? AND isi = ? AND created_at > NOW() - INTERVAL 1 DAY
       LIMIT 1`,
      [berita.id, sidik, isi]
    );
    if (ganda.length > 0) {
      return res.status(409).json({ error: 'Komentar yang sama sudah terkirim.' });
    }

    const [hasil] = await pool.query(
      'INSERT INTO komentar_berita (berita_id, nama, isi, ip_hash) VALUES (?, ?, ?, ?)',
      [berita.id, nama, isi, sidik]
    );
    const [baru] = await pool.query('SELECT id, nama, isi, created_at FROM komentar_berita WHERE id = ?', [hasil.insertId]);

    res.status(201).json({ success: true, message: 'Komentar terkirim. Terima kasih!', data: baru[0] });
  } catch (error) {
    console.error('Error creating news comment:', error);
    res.status(500).json({ error: 'Gagal mengirim komentar.' });
  }
});

// ============================================================================
// ADMIN ROUTES (Placed BEFORE /:slugOrId so /admin/* never collides)
// ============================================================================

// 4. GET /api/berita/admin/list - Daftar Semua Berita (termasuk draf & arsip) + Statistik
router.get('/admin/list', requireAdminAuth, async (req, res) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    const kategori = typeof req.query.kategori === 'string' ? req.query.kategori : 'Semua';
    const search = typeof req.query.search === 'string' ? req.query.search : '';

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      if (!['published', 'draft', 'archived'].includes(status)) {
        return res.status(400).json({ error: 'Filter status berita tidak valid.' });
      }
      conditions.push('status = ?');
      params.push(status);
    }

    if (kategori && kategori !== 'Semua') {
      conditions.push('kategori = ?');
      params.push(sanitizePlainText(kategori, 100));
    }

    if (search.trim()) {
      const q = `%${search.trim().slice(0, 100)}%`;
      conditions.push('(judul LIKE ? OR ringkasan LIKE ? OR penulis LIKE ?)');
      params.push(q, q, q);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT id, slug, judul, ringkasan, konten, gambar_url, sumber_url, sumber_nama, kategori, penulis, waktu_baca, status, is_featured, views_count, published_at, created_at, updated_at,
         ${JUMLAH_KOMENTAR}
       FROM berita
       ${whereClause}
       ORDER BY is_featured DESC, updated_at DESC, id DESC`,
      params
    );

    const [statRows] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) as archived,
        COALESCE(SUM(views_count), 0) as totalViews
      FROM berita
    `);

    res.json({
      success: true,
      data: rows,
      stats: statRows[0] || { total: 0, published: 0, draft: 0, archived: 0, totalViews: 0 },
    });
  } catch (error) {
    console.error('Error fetching admin news list:', error);
    res.status(500).json({ error: 'Gagal memuat data berita admin.' });
  }
});

// 4b. GET /api/berita/admin/:id/komentar - Semua komentar satu berita (moderasi)
router.get('/admin/:id/komentar', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID artikel berita tidak valid.' });
  }
  try {
    const [rows] = await pool.query(
      `SELECT id, nama, isi, created_at FROM komentar_berita
       WHERE berita_id = ? ORDER BY created_at DESC, id DESC`,
      [id]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching admin news comments:', error);
    res.status(500).json({ error: 'Gagal memuat komentar.' });
  }
});

// 4c. DELETE /api/berita/admin/komentar/:komentarId - Hapus komentar
router.delete('/admin/komentar/:komentarId', requireAdminAuth, async (req, res) => {
  const komentarId = parsePositiveInt(req.params.komentarId);
  if (!komentarId) {
    return res.status(400).json({ error: 'ID komentar tidak valid.' });
  }
  try {
    const [hasil] = await pool.query('DELETE FROM komentar_berita WHERE id = ?', [komentarId]);
    if (hasil.affectedRows === 0) {
      return res.status(404).json({ error: 'Komentar tidak ditemukan.' });
    }
    res.json({ success: true, message: 'Komentar dihapus.' });
  } catch (error) {
    console.error('Error deleting news comment:', error);
    res.status(500).json({ error: 'Gagal menghapus komentar.' });
  }
});

// 5. GET /api/berita/:slugOrId - Detail Berita Terpublikasi & Increment Views
router.get('/:slugOrId', async (req, res) => {
  try {
    const slugOrId = sanitizePlainText(req.params.slugOrId, 255);
    if (!slugOrId) {
      return res.status(400).json({ error: 'Parameter berita tidak valid.' });
    }

    const isNumeric = /^\d+$/.test(slugOrId);
    const condition = isNumeric ? "id = ? AND status = 'published'" : "slug = ? AND status = 'published'";
    const [rows] = await pool.query(
      `SELECT id, slug, judul, ringkasan, konten, gambar_url, sumber_url, sumber_nama, kategori, penulis, waktu_baca, status, is_featured, views_count, published_at, created_at, updated_at
       FROM berita
       WHERE ${condition}
       LIMIT 1`,
      [slugOrId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Artikel berita tidak ditemukan.' });
    }

    const article = rows[0];
    pool.query('UPDATE berita SET views_count = views_count + 1 WHERE id = ?', [article.id]).catch(() => {});

    res.json({
      success: true,
      data: {
        ...article,
        views_count: article.views_count + 1,
      },
    });
  } catch (error) {
    console.error('Error fetching news detail:', error);
    res.status(500).json({ error: 'Gagal memuat artikel berita.' });
  }
});

// 6. POST /api/berita/admin - Tambah Berita Baru
router.post('/admin', requireAdminAuth, async (req, res) => {
  const parsed = beritaCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Input artikel berita tidak valid.' });
  }

  try {
    const data = parsed.data;
    const cleanJudul = sanitizePlainText(data.judul, 255);
    const cleanKonten = sanitizeArticleContent(data.konten, 100000);
    const cleanRingkasan = sanitizePlainText(data.ringkasan || cleanKonten.substring(0, 180), 1000);
    const cleanSlug = createSlug(cleanJudul);
    const calculatedReadTime = data.waktu_baca ? sanitizePlainText(data.waktu_baca, 50) : estimateReadingTime(cleanKonten);
    // Tanggal terbit asli (berita dari media lain) tetap disimpan walau artikel masih draf.
    const publishedAt = data.tanggal_terbit || (data.status === 'published' ? new Date() : null);
    const gambarUrl = data.gambar_url ? sanitizePlainText(data.gambar_url, 500) : null;
    const sumberUrl = data.sumber_url || null;
    const sumberNama = sumberUrl && data.sumber_nama ? sanitizePlainText(data.sumber_nama, 150) : null;

    const [result] = await pool.query(
      `INSERT INTO berita 
       (slug, judul, ringkasan, konten, gambar_url, sumber_url, sumber_nama, kategori, penulis, waktu_baca, status, is_featured, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanSlug,
        cleanJudul,
        cleanRingkasan,
        cleanKonten,
        gambarUrl,
        sumberUrl,
        sumberNama,
        sanitizePlainText(data.kategori, 100),
        sanitizePlainText(data.penulis, 150),
        calculatedReadTime,
        data.status,
        data.is_featured === true || data.is_featured === 1 || data.is_featured === '1' ? 1 : 0,
        publishedAt,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Artikel berita berhasil diterbitkan!',
      data: {
        id: result.insertId,
        slug: cleanSlug,
        judul: cleanJudul,
        status: data.status,
      },
    });
  } catch (error) {
    console.error('Error creating news article:', error);
    res.status(500).json({ error: 'Gagal menyimpan artikel berita baru.' });
  }
});

// 7. PUT /api/berita/admin/:id - Edit / Perbarui Berita
router.put('/admin/:id', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID artikel berita tidak valid.' });
  }

  const parsed = beritaUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Input pembaruan berita tidak valid.' });
  }

  try {
    const [existingRows] = await pool.query('SELECT * FROM berita WHERE id = ? LIMIT 1', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Artikel berita tidak ditemukan.' });
    }

    const existing = existingRows[0];
    const data = parsed.data;
    const newJudul = data.judul ? sanitizePlainText(data.judul, 255) : existing.judul;
    const newKonten = data.konten ? sanitizeArticleContent(data.konten, 100000) : existing.konten;
    const newRingkasan = data.ringkasan ? sanitizePlainText(data.ringkasan, 1000) : existing.ringkasan;
    const newReadTime = data.waktu_baca ? sanitizePlainText(data.waktu_baca, 50) : estimateReadingTime(newKonten);
    const newStatus = data.status || existing.status;
    const newFeatured =
      typeof data.is_featured !== 'undefined'
        ? data.is_featured === true || data.is_featured === 1 || data.is_featured === '1'
          ? 1
          : 0
        : existing.is_featured;

    let publishedAt = data.tanggal_terbit || existing.published_at;
    if (newStatus === 'published' && !publishedAt) {
      publishedAt = new Date();
    }
    const sumberUrl = data.sumber_url !== undefined ? data.sumber_url || null : existing.sumber_url;
    const sumberNama = !sumberUrl
      ? null
      : data.sumber_nama !== undefined
        ? (data.sumber_nama ? sanitizePlainText(data.sumber_nama, 150) : null)
        : existing.sumber_nama;

    await pool.query(
      `UPDATE berita SET 
         judul = ?,
         ringkasan = ?,
         konten = ?,
         gambar_url = ?,
         sumber_url = ?,
         sumber_nama = ?,
         kategori = ?,
         penulis = ?,
         waktu_baca = ?,
         status = ?,
         is_featured = ?,
         published_at = ?
       WHERE id = ?`,
      [
        newJudul,
        newRingkasan,
        newKonten,
        data.gambar_url !== undefined ? (data.gambar_url ? sanitizePlainText(data.gambar_url, 500) : null) : existing.gambar_url,
        sumberUrl,
        sumberNama,
        data.kategori ? sanitizePlainText(data.kategori, 100) : existing.kategori,
        data.penulis ? sanitizePlainText(data.penulis, 150) : existing.penulis,
        newReadTime,
        newStatus,
        newFeatured,
        publishedAt,
        id,
      ]
    );

    res.json({
      success: true,
      message: 'Artikel berita berhasil diperbarui!',
    });
  } catch (error) {
    console.error('Error updating news article:', error);
    res.status(500).json({ error: 'Gagal memperbarui artikel berita.' });
  }
});

// 8. PATCH /api/berita/admin/:id/status - Toggle Status
router.patch('/admin/:id/status', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID artikel berita tidak valid.' });
  }

  try {
    const { status } = req.body;
    if (!['published', 'draft', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'Status tidak valid.' });
    }

    const [rows] = await pool.query('SELECT published_at FROM berita WHERE id = ? LIMIT 1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Artikel berita tidak ditemukan.' });
    }

    let publishedAt = rows[0].published_at;
    if (status === 'published' && !publishedAt) {
      publishedAt = new Date();
    }

    await pool.query('UPDATE berita SET status = ?, published_at = ? WHERE id = ?', [
      status,
      publishedAt,
      id,
    ]);

    res.json({
      success: true,
      message: `Status berita berhasil diubah menjadi "${status}".`,
      data: { id, status },
    });
  } catch (error) {
    console.error('Error toggling news status:', error);
    res.status(500).json({ error: 'Gagal mengubah status berita.' });
  }
});

// 9. PATCH /api/berita/admin/:id/feature - Pin / Unpin Headline
router.patch('/admin/:id/feature', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID artikel berita tidak valid.' });
  }

  try {
    const { is_featured } = req.body;
    await pool.query('UPDATE berita SET is_featured = ? WHERE id = ?', [is_featured ? 1 : 0, id]);

    res.json({
      success: true,
      message: is_featured
        ? 'Berita berhasil disematkan sebagai Berita Utama (Headline)!'
        : 'Status Berita Utama berhasil dilepas.',
      data: { id, is_featured: is_featured ? 1 : 0 },
    });
  } catch (error) {
    console.error('Error toggling news feature status:', error);
    res.status(500).json({ error: 'Gagal mengubah status headline.' });
  }
});

// 10. DELETE /api/berita/admin/:id - Hapus atau Arsipkan Berita
router.delete('/admin/:id', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID artikel berita tidak valid.' });
  }

  try {
    const { force = 'false' } = req.query;

    if (force === 'true') {
      await pool.query('DELETE FROM berita WHERE id = ?', [id]);
      return res.json({
        success: true,
        message: 'Artikel berita berhasil dihapus permanen dari sistem.',
      });
    }

    await pool.query("UPDATE berita SET status = 'archived' WHERE id = ?", [id]);
    res.json({
      success: true,
      message: 'Artikel berita berhasil dipindahkan ke Arsip.',
    });
  } catch (error) {
    console.error('Error deleting news article:', error);
    res.status(500).json({ error: 'Gagal menghapus artikel berita.' });
  }
});

// 11. POST /api/berita/admin/upload-image - Unggah Thumbnail Berita (Magic bytes + sharp)
router.post('/admin/upload-image', requireAdminAuth, uploadRateLimiter, handleNewsImageUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada file gambar yang diunggah.' });
    }

    const sanitized = await sanitizeUploadedImage(req.file.path, { maxDimension: 1600, quality: 85 });
    const publicUrl = `/uploads/berita/${sanitized.filename}`;

    res.json({
      success: true,
      message: 'Gambar thumbnail berita berhasil diunggah.',
      url: publicUrl,
      filename: sanitized.filename,
      size: sanitized.size,
    });
  } catch (error) {
    safeUnlink(req.file?.path);
    console.error('Error uploading news image:', error);
    res.status(400).json({ error: error.message || 'Gagal mengunggah gambar berita.' });
  }
});

// 11b. POST /api/berita/admin/pratinjau-tautan - Isi otomatis kartu berita dari link media lain.
// Foto sampul diunduh ke server supaya tidak bergantung pada situs asal (link CDN bisa kedaluwarsa).
router.post('/admin/pratinjau-tautan', requireAdminAuth, uploadRateLimiter, async (req, res) => {
  const link = sanitizePlainText(req.body?.url, 500);
  if (!/^https?:\/\//i.test(link)) {
    return res.status(400).json({ error: 'Masukkan link lengkap yang diawali http:// atau https://.' });
  }

  let data;
  try {
    data = await bacaHalamanBerita(link);
  } catch (error) {
    if (error instanceof GagalTautan) {
      return res.status(422).json({ error: `${error.message} Isi data secara manual.` });
    }
    console.error('Error reading news link preview:', error);
    return res.status(500).json({ error: 'Gagal membaca link berita. Isi data secara manual.' });
  }

  let gambarUrl = data.gambar || '';
  let gambarTersimpan = false;
  if (data.gambar) {
    const sementara = path.join(ensureDir(newsUploadDir), `berita_tautan_${Date.now()}_${Math.round(Math.random() * 1e6)}.img`);
    try {
      fs.writeFileSync(sementara, await unduhGambar(data.gambar));
      const hasil = await sanitizeUploadedImage(sementara, { maxDimension: 1600, quality: 85 });
      if (hasil.filePath !== sementara) safeUnlink(sementara);
      gambarUrl = `/uploads/berita/${hasil.filename}`;
      gambarTersimpan = true;
    } catch {
      safeUnlink(sementara);
      // Gagal diunduh: tetap kirim alamat aslinya; admin dapat menggantinya.
    }
  }

  res.json({
    success: true,
    data: {
      judul: data.judul,
      ringkasan: data.ringkasan,
      gambar_url: gambarUrl,
      gambar_tersimpan: gambarTersimpan,
      sumber_nama: data.sumber_nama,
      tanggal_terbit: data.tanggal_terbit,
      penulis: data.penulis,
    },
  });
});

// 12. CRUD Kategori Berita (Admin)
router.post('/admin/kategori', requireAdminAuth, async (req, res) => {
  try {
    const nama = sanitizePlainText(req.body.nama, 100);
    const deskripsi = req.body.deskripsi ? sanitizePlainText(req.body.deskripsi, 1000) : null;
    const warna_badge = sanitizePlainText(req.body.warna_badge || '#2E8068', 30);

    if (!nama) {
      return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
    }

    const slug = nama.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');

    const [result] = await pool.query(
      'INSERT INTO kategori_berita (nama, slug, deskripsi, warna_badge) VALUES (?, ?, ?, ?)',
      [nama, slug, deskripsi, warna_badge]
    );

    res.status(201).json({
      success: true,
      message: `Kategori "${nama}" berhasil ditambahkan!`,
      data: { id: result.insertId, nama, slug, warna_badge },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Kategori dengan nama tersebut sudah ada.' });
    }
    console.error('Error creating news category:', error);
    res.status(500).json({ error: 'Gagal menambah kategori berita.' });
  }
});

router.put('/admin/kategori/:id', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID kategori tidak valid.' });
  }

  try {
    const nama = sanitizePlainText(req.body.nama, 100);
    if (!nama) {
      return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
    }
    const deskripsi = req.body.deskripsi ? sanitizePlainText(req.body.deskripsi, 1000) : null;
    const warna_badge = sanitizePlainText(req.body.warna_badge || '#2E8068', 30);

    await pool.query(
      'UPDATE kategori_berita SET nama = ?, deskripsi = ?, warna_badge = ? WHERE id = ?',
      [nama, deskripsi, warna_badge, id]
    );

    res.json({ success: true, message: 'Kategori berhasil diperbarui.' });
  } catch (error) {
    console.error('Error updating news category:', error);
    res.status(500).json({ error: 'Gagal memperbarui kategori.' });
  }
});

router.delete('/admin/kategori/:id', requireAdminAuth, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID kategori tidak valid.' });
  }

  try {
    await pool.query('DELETE FROM kategori_berita WHERE id = ?', [id]);
    res.json({ success: true, message: 'Kategori berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleting news category:', error);
    res.status(500).json({ error: 'Gagal menghapus kategori.' });
  }
});

module.exports = router;

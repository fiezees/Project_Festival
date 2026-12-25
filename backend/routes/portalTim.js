const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db');
const { verifyPassword, generateToken, sidikSandi, SESI_TTL_SECONDS } = require('../utils/auth');
const { requireTimAuth } = require('../middleware/timAuth');
const { loginRateLimiter, timUploadRateLimiter } = require('../middleware/rateLimiters');
const { checkGeofence } = require('../utils/geofence');
const { getTanamUploadDir, ensureDir, resolveSafeFile } = require('../utils/storagePaths');
const { sanitizeUploadedImage, safeUnlink } = require('../utils/fileSecurity');
const { loginSchema, plantingPointSchema, parsePositiveInt, sanitizePlainText } = require('../utils/validation');

const { isDbUnavailable, DB_UNAVAILABLE_MESSAGE } = require('../utils/dbErrors');
const router = express.Router();

const UPLOAD_DIR = ensureDir(getTanamUploadDir());
const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.bmp', '.gif', '.tiff']);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDir(UPLOAD_DIR);
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanField = file.fieldname === 'foto_before' ? 'before' : 'after';
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, `tanam_${cleanField}_${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // Max 15MB per photo
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (ALLOWED_IMAGE_EXTS.has(ext) && mime.startsWith('image/') && ext !== '.svg' && mime !== 'image/svg+xml') {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas foto valid (JPG, JPEG, PNG, WEBP, HEIC, GIF, TIFF) yang diperbolehkan.'));
    }
  },
});

const uploadPointPhotos = upload.fields([
  { name: 'foto_before', maxCount: 1 },
  { name: 'foto_after', maxCount: 1 },
]);

function handlePointPhotoUpload(req, res, next) {
  uploadPointPhotos(req, res, (err) => {
    if (err) {
      const salahBerkas = err instanceof multer.MulterError || !err.code;
      if (!salahBerkas) console.error('Upload foto titik gagal:', err);
      return res
        .status(salahBerkas ? 400 : 500)
        .json({ error: salahBerkas ? err.message || 'Gagal memproses berkas foto.' : 'Server gagal menyimpan foto. Coba lagi sebentar.' });
    }
    return next();
  });
}

const MISSING_PHOTO_MESSAGE = 'Unggah minimal satu foto: foto Before (saat ditanam) atau foto After (setelah 6 bulan).';

/**
 * Bedakan isian yang salah (400, harus diperbaiki tim) dari gangguan server atau database (5xx).
 * Portal Tim mencoba lagi otomatis untuk 5xx, jadi gangguan sesaat tidak boleh dijawab 400.
 */
function sendPointError(res, error, fallback) {
  if (isDbUnavailable(error)) return res.status(503).json({ error: DB_UNAVAILABLE_MESSAGE });
  if (error.code) return res.status(500).json({ error: fallback });
  return res.status(400).json({ error: error.message || fallback });
}

const POINT_COLUMNS = `
  id, tim_id, nama_peserta, lokasi_id, lokasi_nama, jenis_pohon,
  umur_tanam_bulan, jangka_hidup_tahun, foto_before_url, foto_after_url,
  status_verifikasi, catatan_verifikasi, created_at, updated_at,
  client_uuid, dicatat_pada, akurasi_gps_m, kode_pohon,
  ST_X(geom) AS longitude,
  ST_Y(geom) AS latitude
`;

async function findPointByUuid(timId, clientUuid) {
  if (!clientUuid) return null;
  const [rows] = await pool.query(
    `SELECT ${POINT_COLUMNS} FROM titik_tanam WHERE tim_id = ? AND client_uuid = ? LIMIT 1`,
    [timId, clientUuid]
  );
  return rows[0] || null;
}

const pesanKodeDipakai = (kode) =>
  `ID pohon ${kode} sudah dipakai titik lain. Periksa lagi ID di kartu laminasi pohon ini.`;

/** true bila ID pohon sudah dipakai titik lain (kecuali titik yang sedang diubah). */
async function kodeSudahDipakai(kode, kecualiId = null) {
  if (!kode) return false;
  const [rows] = await pool.query(
    'SELECT id FROM titik_tanam WHERE kode_pohon = ? AND id <> ? LIMIT 1',
    [kode, kecualiId || 0]
  );
  return rows.length > 0;
}

const bentrokKode = (error) =>
  error.code === 'ER_DUP_ENTRY' && String(error.sqlMessage || error.message).includes('uq_titik_tanam_kode');

function sendDuplicate(res, point) {
  return res.json({ message: 'Titik ini sudah diterima sebelumnya.', id: point.id, duplicate: true, point });
}

function isTruthyFlag(value) {
  return value === true || value === 'true';
}

function removeLocalTanamFile(assetUrl) {
  if (!assetUrl || !String(assetUrl).startsWith('/uploads/tanam/')) return;
  const targetPath = resolveSafeFile(UPLOAD_DIR, String(assetUrl));
  if (targetPath) {
    safeUnlink(targetPath);
  }
}

function cleanupUploadedFiles(files) {
  if (!files) return;
  for (const fieldFiles of Object.values(files)) {
    for (const file of fieldFiles || []) {
      safeUnlink(file?.path);
    }
  }
}

function parseAndValidatePointInput(body) {
  const result = plantingPointSchema.safeParse(body);
  if (!result.success) {
    return { error: result.error.issues[0]?.message || 'Format input titik penanaman tidak valid.' };
  }

  const data = result.data;
  const locId = sanitizePlainText(data.lokasi_id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-') || 'batu-busuak';
  const locName = sanitizePlainText(data.lokasi_nama, 120) || 'Batu Busuak, Lambung Bukit';
  const treeSpecies = sanitizePlainText(data.jenis_pohon, 80) || 'Trembesi';
  const umurBulan = data.umur_tanam_bulan;
  const jangkaTahun = data.jangka_hidup_tahun;

  const geofence = checkGeofence(data.latitude, data.longitude, locId);
  const initialCatatan = geofence.isOutOfZone
    ? `🚨 [GEOFENCE ALERT]: Posisi terdeteksi berjarak ${geofence.distFormatted} di luar zona resmi ${geofence.zoneName}!`
    : null;

  return {
    lat: data.latitude,
    lng: data.longitude,
    locId,
    locName,
    treeSpecies,
    umurBulan,
    jangkaTahun,
    pointWkt: `POINT(${data.longitude} ${data.latitude})`,
    initialCatatan,
    clientUuid: data.client_uuid || null,
    dicatatPada: data.dicatat_pada || null,
    akurasiGps: data.akurasi_gps == null ? null : Math.round(data.akurasi_gps),
    kodePohon: data.kode_pohon || null,
    // Versi lama portal tidak mengirim kolom ini; saat itu ID pohon yang tersimpan dibiarkan.
    kodeDikirim: Object.prototype.hasOwnProperty.call(body || {}, 'kode_pohon'),
  };
}

// =========================================================================
// 1. POST /api/tim/login
// =========================================================================
router.post('/login', loginRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Username dan kata sandi tim wajib diisi.' });
  }

  const { username, password } = parsed.data;

  try {
    const [rows] = await pool.query(
      'SELECT id, username, password_hash, salt, nama_tim, lokasi, nama_ketua, telepon, target_pohon, is_active FROM tim_users WHERE username = ? LIMIT 1',
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Username atau kata sandi tim tidak ditemukan.' });
    }

    const team = rows[0];
    if (!team.is_active) {
      return res.status(403).json({ error: 'Akun tim Anda sedang dinonaktifkan oleh panitia.' });
    }

    const isMatch = verifyPassword(password, team.salt, team.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Username atau kata sandi tim salah.' });
    }

    await pool.query('UPDATE tim_users SET last_login = NOW() WHERE id = ?', [team.id]);

    // Sesi panjang: tim tetap masuk di perangkat ini sampai menekan Keluar.
    const token = generateToken({
      id: team.id,
      username: team.username,
      nama_tim: team.nama_tim,
      role: 'tim',
      sv: sidikSandi(team.password_hash),
    }, SESI_TTL_SECONDS);

    res.json({
      message: 'Login tim berhasil',
      token,
      team: {
        id: team.id,
        username: team.username,
        nama_tim: team.nama_tim,
        lokasi: team.lokasi,
        nama_ketua: team.nama_ketua,
        telepon: team.telepon,
        target_pohon: team.target_pohon,
      },
    });
  } catch (error) {
    console.error('POST /api/tim/login error:', error);
    if (isDbUnavailable(error)) {
      return res.status(503).json({ error: DB_UNAVAILABLE_MESSAGE });
    }
    res.status(500).json({ error: 'Terjadi kesalahan sistem saat memproses login tim.' });
  }
});

// =========================================================================
// 2. GET /api/tim/me - Profil & Progres Penanaman Tim
// =========================================================================
router.get('/me', requireTimAuth, async (req, res) => {
  try {
    const [teamRows] = await pool.query(
      'SELECT id, username, nama_tim, lokasi, nama_ketua, telepon, target_pohon, last_login FROM tim_users WHERE id = ? LIMIT 1',
      [req.tim.id]
    );

    if (teamRows.length === 0) {
      return res.status(404).json({ error: 'Profil tim tidak ditemukan.' });
    }

    const team = teamRows[0];
    const [memberRows] = await pool.query(
      'SELECT nama FROM tim_anggota WHERE tim_id = ? ORDER BY urutan, id',
      [req.tim.id]
    );
    team.anggota = memberRows.map((m) => m.nama);

    const [statRows] = await pool.query(`
      SELECT COUNT(*) AS total_submitted
      FROM titik_tanam
      WHERE tim_id = ?
    `, [req.tim.id]);

    const stats = statRows[0] || { total_submitted: 0 };

    res.json({
      team,
      stats: {
        target_pohon: team.target_pohon,
        total_submitted: Number(stats.total_submitted) || 0,
      },
      // Perpanjangan sesi: setiap kali halaman User dibuka, masa berlaku login dimulai lagi.
      token_baru: generateToken({
        id: team.id,
        username: team.username,
        nama_tim: team.nama_tim,
        role: 'tim',
        sv: req.tim.sv,
      }, SESI_TTL_SECONDS),
    });
  } catch (error) {
    console.error('GET /api/tim/me error:', error);
    res.status(500).json({ error: 'Gagal memuat profil tim.' });
  }
});

// =========================================================================
// 3. GET /api/tim/titik-tanam - Daftar Titik yang Diinput oleh Tim
// =========================================================================
router.get('/titik-tanam', requireTimAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT ${POINT_COLUMNS}
      FROM titik_tanam
      WHERE tim_id = ?
      ORDER BY id DESC
    `, [req.tim.id]);

    res.json({ data: rows });
  } catch (error) {
    console.error('GET /api/tim/titik-tanam error:', error);
    res.status(500).json({ error: 'Gagal mengambil data titik tanam tim.' });
  }
});

// =========================================================================
// 4. POST /api/tim/titik-tanam - Tambah Titik Tanam Baru oleh Tim
// =========================================================================
router.post(
  '/titik-tanam',
  requireTimAuth,
  timUploadRateLimiter,
  handlePointPhotoUpload,
  async (req, res) => {
    let savedBeforePath = null;
    let savedAfterPath = null;
    let clientUuid = null;
    try {
      const parsed = parseAndValidatePointInput(req.body);
      if (parsed.error) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({ error: parsed.error });
      }

      // Sinyal bisa putus setelah titik tersimpan tetapi sebelum ponsel menerima jawaban.
      // Kiriman ulang dengan penanda yang sama tidak membuat titik kedua.
      clientUuid = parsed.clientUuid;
      const sudahAda = await findPointByUuid(req.tim.id, clientUuid);
      if (sudahAda) {
        cleanupUploadedFiles(req.files);
        return sendDuplicate(res, sudahAda);
      }

      if (await kodeSudahDipakai(parsed.kodePohon)) {
        cleanupUploadedFiles(req.files);
        return res.status(409).json({ error: pesanKodeDipakai(parsed.kodePohon) });
      }

      const beforeFile = req.files && req.files.foto_before ? req.files.foto_before[0] : null;
      const afterFile = req.files && req.files.foto_after ? req.files.foto_after[0] : null;

      if (!beforeFile && !afterFile) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({ error: MISSING_PHOTO_MESSAGE });
      }

      let foto_before_url = null;
      if (beforeFile) {
        const sanitizedBefore = await sanitizeUploadedImage(beforeFile.path, { maxDimension: 1600, quality: 85 });
        savedBeforePath = sanitizedBefore.filePath;
        foto_before_url = `/uploads/tanam/${sanitizedBefore.filename}`;
      }

      let foto_after_url = null;
      if (afterFile) {
        const sanitizedAfter = await sanitizeUploadedImage(afterFile.path, { maxDimension: 1600, quality: 85 });
        savedAfterPath = sanitizedAfter.filePath;
        foto_after_url = `/uploads/tanam/${sanitizedAfter.filename}`;
      }

      const [insertResult] = await pool.query(`
        INSERT INTO titik_tanam (
          tim_id, nama_peserta, lokasi_id, lokasi_nama, jenis_pohon,
          umur_tanam_bulan, jangka_hidup_tahun, foto_before_url, foto_after_url,
          status_verifikasi, catatan_verifikasi, geom,
          client_uuid, dicatat_pada, akurasi_gps_m, kode_pohon
        ) VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          'approved', ?, ST_GeomFromText(?),
          ?, ?, ?, ?
        )
      `, [
        req.tim.id,
        req.tim.nama_tim,
        parsed.locId,
        parsed.locName,
        parsed.treeSpecies,
        parsed.umurBulan,
        parsed.jangkaTahun,
        foto_before_url,
        foto_after_url,
        parsed.initialCatatan,
        parsed.pointWkt,
        clientUuid,
        parsed.dicatatPada,
        parsed.akurasiGps,
        parsed.kodePohon,
      ]);

      res.status(201).json({
        message: 'Titik penanaman tersimpan dan sudah tayang di peta.',
        id: insertResult.insertId,
        point: {
          id: insertResult.insertId,
          tim_id: req.tim.id,
          nama_peserta: req.tim.nama_tim,
          lokasi_id: parsed.locId,
          lokasi_nama: parsed.locName,
          jenis_pohon: parsed.treeSpecies,
          umur_tanam_bulan: parsed.umurBulan,
          jangka_hidup_tahun: parsed.jangkaTahun,
          latitude: parsed.lat,
          longitude: parsed.lng,
          foto_before_url,
          foto_after_url,
          status_verifikasi: 'approved',
          catatan_verifikasi: parsed.initialCatatan,
          created_at: new Date(),
          updated_at: null,
          client_uuid: clientUuid,
          dicatat_pada: parsed.dicatatPada,
          akurasi_gps_m: parsed.akurasiGps,
          kode_pohon: parsed.kodePohon,
        },
      });
    } catch (error) {
      cleanupUploadedFiles(req.files);
      safeUnlink(savedBeforePath);
      safeUnlink(savedAfterPath);

      // Dua kiriman yang sama tiba bersamaan: yang kalah cepat memakai titik yang sudah masuk.
      if (error.code === 'ER_DUP_ENTRY' && clientUuid) {
        const point = await findPointByUuid(req.tim.id, clientUuid).catch(() => null);
        if (point) return sendDuplicate(res, point);
      }
      // ID pohon yang sama dikirim dua tim hampir bersamaan.
      if (bentrokKode(error)) {
        return res.status(409).json({ error: pesanKodeDipakai(String(req.body?.kode_pohon || '').trim().toUpperCase()) });
      }

      console.error('POST /api/tim/titik-tanam error:', error);
      return sendPointError(res, error, 'Server gagal menyimpan titik penanaman. Coba lagi sebentar.');
    }
  }
);

// =========================================================================
// 5. PUT /api/tim/titik-tanam/:id - Edit / Update Titik Tanam
// =========================================================================
router.put(
  '/titik-tanam/:id',
  requireTimAuth,
  timUploadRateLimiter,
  handlePointPhotoUpload,
  async (req, res) => {
    const pointId = parsePositiveInt(req.params.id);
    if (!pointId) {
      cleanupUploadedFiles(req.files);
      return res.status(400).json({ error: 'ID titik penanaman tidak valid.' });
    }

    let savedBeforePath = null;
    let savedAfterPath = null;

    try {
      const [rows] = await pool.query(
        'SELECT id, tim_id, foto_before_url, foto_after_url, akurasi_gps_m, kode_pohon, ST_X(geom) AS longitude, ST_Y(geom) AS latitude FROM titik_tanam WHERE id = ? LIMIT 1',
        [pointId]
      );

      if (rows.length === 0) {
        cleanupUploadedFiles(req.files);
        return res.status(404).json({ error: 'Titik penanaman tidak ditemukan.' });
      }

      const existing = rows[0];
      if (existing.tim_id !== req.tim.id) {
        cleanupUploadedFiles(req.files);
        return res.status(403).json({ error: 'Anda hanya dapat memperbarui titik penanaman milik tim Anda.' });
      }

      const parsed = parseAndValidatePointInput(req.body);
      if (parsed.error) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({ error: parsed.error });
      }

      const kodePohon = parsed.kodeDikirim ? parsed.kodePohon : existing.kode_pohon;
      if (kodePohon !== existing.kode_pohon && (await kodeSudahDipakai(kodePohon, existing.id))) {
        cleanupUploadedFiles(req.files);
        return res.status(409).json({ error: pesanKodeDipakai(kodePohon) });
      }

      const beforeFile = req.files && req.files.foto_before ? req.files.foto_before[0] : null;
      const afterFile = req.files && req.files.foto_after ? req.files.foto_after[0] : null;
      const clearBefore = isTruthyFlag(req.body.clear_foto_before);
      const clearAfter = isTruthyFlag(req.body.clear_foto_after);

      const keepsBefore = Boolean(beforeFile) || (!clearBefore && Boolean(existing.foto_before_url));
      const keepsAfter = Boolean(afterFile) || (!clearAfter && Boolean(existing.foto_after_url));
      if (!keepsBefore && !keepsAfter) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({ error: MISSING_PHOTO_MESSAGE });
      }

      let nextBeforeUrl = clearBefore ? null : existing.foto_before_url;
      if (beforeFile) {
        const sanitizedBefore = await sanitizeUploadedImage(beforeFile.path, { maxDimension: 1600, quality: 85 });
        savedBeforePath = sanitizedBefore.filePath;
        nextBeforeUrl = `/uploads/tanam/${sanitizedBefore.filename}`;
      }

      let nextAfterUrl = clearAfter ? null : existing.foto_after_url;
      if (afterFile) {
        const sanitizedAfter = await sanitizeUploadedImage(afterFile.path, { maxDimension: 1600, quality: 85 });
        savedAfterPath = sanitizedAfter.filePath;
        nextAfterUrl = `/uploads/tanam/${sanitizedAfter.filename}`;
      }

      // Akurasi lama hanya berlaku selama koordinatnya tidak berubah.
      const koordinatTetap =
        Math.abs(existing.latitude - parsed.lat) < 1e-7 && Math.abs(existing.longitude - parsed.lng) < 1e-7;
      const akurasiGps = parsed.akurasiGps ?? (koordinatTetap ? existing.akurasi_gps_m : null);

      await pool.query(`
        UPDATE titik_tanam
        SET lokasi_id = ?,
            lokasi_nama = ?,
            jenis_pohon = ?,
            umur_tanam_bulan = ?,
            jangka_hidup_tahun = ?,
            foto_before_url = ?,
            foto_after_url = ?,
            catatan_verifikasi = ?,
            geom = ST_GeomFromText(?),
            akurasi_gps_m = ?,
            kode_pohon = ?,
            updated_at = NOW()
        WHERE id = ? AND tim_id = ?
      `, [
        parsed.locId,
        parsed.locName,
        parsed.treeSpecies,
        parsed.umurBulan,
        parsed.jangkaTahun,
        nextBeforeUrl,
        nextAfterUrl,
        parsed.initialCatatan,
        parsed.pointWkt,
        akurasiGps,
        kodePohon,
        pointId,
        req.tim.id,
      ]);

      if ((beforeFile || clearBefore) && existing.foto_before_url && existing.foto_before_url !== nextBeforeUrl) {
        removeLocalTanamFile(existing.foto_before_url);
      }
      if ((afterFile || clearAfter) && existing.foto_after_url && existing.foto_after_url !== nextAfterUrl) {
        removeLocalTanamFile(existing.foto_after_url);
      }

      res.json({
        message: 'Titik penanaman diperbarui dan langsung tampil di peta.',
        id: existing.id,
        point: {
          id: existing.id,
          tim_id: req.tim.id,
          nama_peserta: req.tim.nama_tim,
          lokasi_id: parsed.locId,
          lokasi_nama: parsed.locName,
          jenis_pohon: parsed.treeSpecies,
          umur_tanam_bulan: parsed.umurBulan,
          jangka_hidup_tahun: parsed.jangkaTahun,
          latitude: parsed.lat,
          longitude: parsed.lng,
          foto_before_url: nextBeforeUrl,
          foto_after_url: nextAfterUrl,
          status_verifikasi: 'approved',
          kode_pohon: kodePohon,
        },
      });
    } catch (error) {
      cleanupUploadedFiles(req.files);
      safeUnlink(savedBeforePath);
      safeUnlink(savedAfterPath);
      if (bentrokKode(error)) {
        return res.status(409).json({ error: pesanKodeDipakai(String(req.body?.kode_pohon || '').trim().toUpperCase()) });
      }
      console.error('PUT /api/tim/titik-tanam/:id error:', error);
      return sendPointError(res, error, 'Server gagal memperbarui titik penanaman. Coba lagi sebentar.');
    }
  }
);

// =========================================================================
// 6. DELETE /api/tim/titik-tanam/:id - Hapus Titik Tanam milik tim sendiri
// =========================================================================
router.delete('/titik-tanam/:id', requireTimAuth, async (req, res) => {
  const pointId = parsePositiveInt(req.params.id);
  if (!pointId) {
    return res.status(400).json({ error: 'ID titik penanaman tidak valid.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, tim_id, status_verifikasi, foto_before_url, foto_after_url FROM titik_tanam WHERE id = ? LIMIT 1',
      [pointId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Titik penanaman tidak ditemukan.' });
    }

    const pt = rows[0];
    if (pt.tim_id !== req.tim.id) {
      return res.status(403).json({ error: 'Anda hanya dapat menghapus titik penanaman milik tim Anda.' });
    }

    await pool.query('DELETE FROM titik_tanam WHERE id = ? AND tim_id = ?', [pointId, req.tim.id]);
    removeLocalTanamFile(pt.foto_before_url);
    removeLocalTanamFile(pt.foto_after_url);

    res.json({ message: 'Titik penanaman berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/tim/titik-tanam/:id error:', error);
    res.status(500).json({ error: 'Gagal menghapus titik penanaman.' });
  }
});

module.exports = router;

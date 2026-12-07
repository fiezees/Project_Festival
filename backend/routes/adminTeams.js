const crypto = require('crypto');
const express = require('express');
const pool = require('../db');
const { hashPassword } = require('../utils/auth');
const { requireAdminAuth } = require('../middleware/auth');
const {
  teamCreateSchema,
  teamUpdateSchema,
  teamBulkCreateSchema,
  teamResetPasswordSchema,
  verifyPointSchema,
  parsePositiveInt,
  sanitizePlainText,
} = require('../utils/validation');

const router = express.Router();

/*
 * Kelompok/tim peserta Festival Tanam Hulu didaftarkan langsung oleh admin
 * (tidak ada lagi pendaftaran lewat proposal). Setiap kelompok otomatis
 * mendapat akun Portal Tim; kata sandi hanya ditampilkan sekali saat dibuat
 * atau di-reset, karena yang tersimpan di database hanyalah hash-nya.
 */

// Akun otomatis berpola sederhana agar mudah dibagikan ke peserta:
// username FTH1, FTH2, … dengan kata sandi pasangannya TANAM1, TANAM2, …
const USERNAME_PREFIX = 'FTH';
const PASSWORD_PREFIX = 'TANAM';
const SEQ_USERNAME_RE = new RegExp(`^${USERNAME_PREFIX}([0-9]+)$`, 'i');

function sequenceOf(username) {
  const match = SEQ_USERNAME_RE.exec(String(username || ''));
  return match ? Number(match[1]) : null;
}

function passwordForSequence(n) {
  return `${PASSWORD_PREFIX}${n}`;
}

/** Next free FTH<n> (after the highest number in the DB and in this batch). */
async function pickNextSequence(conn, reserved) {
  const [rows] = await conn.query(
    'SELECT username FROM tim_users WHERE username REGEXP ?',
    [`^${USERNAME_PREFIX}[0-9]+$`]
  );
  let max = 0;
  for (const name of [...rows.map((r) => r.username), ...reserved]) {
    const n = sequenceOf(name);
    if (n !== null && n > max) max = n;
  }
  return max + 1;
}

// Cadangan acak untuk reset kata sandi akun lama yang bukan FTH<n>
// (huruf/angka yang tidak mudah tertukar: tanpa 0/O, 1/I/L).
const PASSWORD_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function generateRandomPassword() {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += PASSWORD_ALPHABET[crypto.randomInt(PASSWORD_ALPHABET.length)];
  }
  return `${PASSWORD_PREFIX}-${code}`;
}

function defaultPasswordFor(username) {
  const n = sequenceOf(username);
  return n !== null ? passwordForSequence(n) : generateRandomPassword();
}

function normalizePhoneForWa(phone) {
  let cleaned = String(phone || '').replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) cleaned = `62${cleaned.slice(1)}`;
  else if (cleaned.startsWith('8')) cleaned = `62${cleaned}`;
  return cleaned;
}

function getPortalUrl(req) {
  let origin = req.headers.origin;
  if (!origin && req.headers.referer) {
    try {
      origin = new URL(req.headers.referer).origin;
    } catch {
      origin = '';
    }
  }
  return origin ? `${origin}/portal-tim` : 'Website Festival Tanam Hulu → menu "Portal Tim"';
}

function buildCredentials(req, team, username, password) {
  const portalUrl = getPortalUrl(req);
  const sapaan = team.nama_ketua ? `Kak *${team.nama_ketua}* & kawan-kawan` : 'kawan-kawan';
  const lokasiLine = team.lokasi ? ` (${team.lokasi})` : '';

  const waMessage =
    `*AKUN PORTAL TIM — FESTIVAL TANAM HULU 2026* 🌿\n` +
    `*Yayasan & Perkumpulan Galapagos*\n\n` +
    `Halo ${sapaan} dari *${team.nama_tim}*${lokasiLine}! 👋\n\n` +
    `Kelompok kalian sudah terdaftar sebagai peserta aksi penanaman di hulu DAS Batang Kuranji. ` +
    `Berikut akun untuk mencatat setiap pohon yang ditanam di *Portal Tim WebGIS*:\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `🌱 *AKUN PORTAL TIM*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• *Link Portal :* ${portalUrl}\n` +
    `• *Username   :* *${username}*\n` +
    `• *Kata Sandi :* *${password}*\n` +
    `• *Target     :* *${team.target_pohon} pohon*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n\n` +
    `📲 *Cara mencatat pohon di lapangan:*\n` +
    `1. Buka link portal di atas lewat browser HP.\n` +
    `2. Masuk dengan username & kata sandi kelompok.\n` +
    `3. Di titik tanam, tekan *'Ambil Lokasi Saya'* agar GPS terkunci.\n` +
    `4. Ambil foto *Before* saat bibit ditanam. Foto *After* (±6 bulan kemudian) bisa disusulkan lewat fitur *Edit*.\n` +
    `5. Tekan *Kirim* — titik pohon masuk antrean verifikasi panitia.\n\n` +
    `Mohon simpan pesan ini dan jangan bagikan kata sandi ke luar kelompok. ` +
    `Kalau ada kendala, panitia siap membantu di lapangan.\n\n` +
    `Salam lestari! 💚\n` +
    `*Panitia Festival Tanam Hulu 2026*`;

  const phone = normalizePhoneForWa(team.telepon);
  const waLink = `https://wa.me/${phone}?text=${encodeURIComponent(waMessage)}`;

  return { username, password, portalUrl, waMessage, waLink };
}

function toBool(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

/** Loads teams (all, or the given ids) with members and planting progress. */
async function loadTeams(conn, ids = null) {
  const where = ids ? 'WHERE u.id IN (?)' : '';
  const [teams] = await conn.query(
    `
    SELECT
      u.id, u.username, u.nama_tim, u.lokasi, u.nama_ketua, u.telepon,
      u.target_pohon, u.catatan, u.is_active, u.last_login, u.created_at, u.updated_at,
      COALESCE(t.total_planted, 0) AS total_planted,
      COALESCE(t.total_approved, 0) AS total_approved,
      COALESCE(t.total_pending, 0) AS total_pending,
      COALESCE(t.total_rejected, 0) AS total_rejected
    FROM tim_users u
    LEFT JOIN (
      SELECT tim_id,
        COUNT(*) AS total_planted,
        SUM(status_verifikasi = 'approved') AS total_approved,
        SUM(status_verifikasi = 'pending') AS total_pending,
        SUM(status_verifikasi = 'rejected') AS total_rejected
      FROM titik_tanam
      WHERE tim_id IS NOT NULL
      GROUP BY tim_id
    ) t ON t.tim_id = u.id
    ${where}
    ORDER BY u.created_at DESC, u.id DESC
    `,
    ids ? [ids] : []
  );

  if (teams.length === 0) return [];

  const [members] = await conn.query(
    'SELECT tim_id, nama FROM tim_anggota WHERE tim_id IN (?) ORDER BY tim_id, urutan, id',
    [teams.map((t) => t.id)]
  );
  const byTeam = new Map();
  for (const m of members) {
    if (!byTeam.has(m.tim_id)) byTeam.set(m.tim_id, []);
    byTeam.get(m.tim_id).push(m.nama);
  }

  return teams.map((t) => ({
    ...t,
    is_active: Boolean(t.is_active),
    total_planted: Number(t.total_planted),
    total_approved: Number(t.total_approved),
    total_pending: Number(t.total_pending),
    total_rejected: Number(t.total_rejected),
    anggota: byTeam.get(t.id) || [],
  }));
}

async function replaceMembers(conn, teamId, anggota) {
  await conn.query('DELETE FROM tim_anggota WHERE tim_id = ?', [teamId]);
  const names = anggota.map((n) => sanitizePlainText(n, 120)).filter(Boolean);
  if (names.length === 0) return;
  await conn.query(
    'INSERT INTO tim_anggota (tim_id, nama, urutan) VALUES ?',
    [names.map((nama, idx) => [teamId, nama, idx + 1])]
  );
}

/** Inserts one team + members inside an open transaction; returns credentials. */
async function insertTeam(conn, req, data, reservedUsernames) {
  let username;
  if (data.username) {
    const [taken] = await conn.query('SELECT id FROM tim_users WHERE username = ? LIMIT 1', [data.username]);
    const takenInBatch = [...reservedUsernames].some((u) => u.toLowerCase() === data.username.toLowerCase());
    if (taken.length > 0 || takenInBatch) {
      const err = new Error(`Username "${data.username}" sudah dipakai kelompok lain.`);
      err.status = 409;
      throw err;
    }
    // Username manual berpola fth<n> disimpan seragam sebagai FTH<n>.
    username = sequenceOf(data.username) !== null ? data.username.toUpperCase() : data.username;
  } else {
    username = `${USERNAME_PREFIX}${await pickNextSequence(conn, reservedUsernames)}`;
  }
  reservedUsernames.add(username);

  const password = data.password || defaultPasswordFor(username);
  const { salt, hash } = hashPassword(password);

  const team = {
    nama_tim: sanitizePlainText(data.nama_tim, 150),
    lokasi: data.lokasi ? sanitizePlainText(data.lokasi, 150) : null,
    nama_ketua: data.nama_ketua ? sanitizePlainText(data.nama_ketua, 150) : null,
    telepon: data.telepon || null,
    target_pohon: data.target_pohon,
    catatan: data.catatan ? sanitizePlainText(data.catatan, 2000) : null,
  };

  const [res] = await conn.query(
    `INSERT INTO tim_users
      (username, password_hash, salt, nama_tim, lokasi, nama_ketua, telepon, target_pohon, catatan)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [username, hash, salt, team.nama_tim, team.lokasi, team.nama_ketua, team.telepon, team.target_pohon, team.catatan]
  );
  await replaceMembers(conn, res.insertId, data.anggota || []);

  return { id: res.insertId, credentials: buildCredentials(req, team, username, password) };
}

async function withTransaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

function firstIssue(parsed, fallback) {
  const issue = parsed.error?.issues?.[0];
  if (!issue) return fallback;
  const where = issue.path?.length ? `${issue.path.join('.')}: ` : '';
  return `${where}${issue.message}`;
}

// =========================================================================
// 1. GET /api/admin/teams — Daftar kelompok, anggota & progres penanaman
// =========================================================================
router.get('/teams', requireAdminAuth, async (req, res) => {
  try {
    const data = await loadTeams(pool);
    res.json({ data });
  } catch (error) {
    console.error('GET /api/admin/teams error:', error);
    res.status(500).json({ error: 'Gagal mengambil daftar kelompok peserta.' });
  }
});

// =========================================================================
// 2. POST /api/admin/teams — Daftarkan satu kelompok + buat akun
// =========================================================================
router.post('/teams', requireAdminAuth, async (req, res) => {
  const parsed = teamCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: firstIssue(parsed, 'Data kelompok tidak valid.') });
  }

  try {
    const created = await withTransaction((conn) => insertTeam(conn, req, parsed.data, new Set()));
    const [team] = await loadTeams(pool, [created.id]);
    res.status(201).json({
      message: `Kelompok "${team.nama_tim}" berhasil didaftarkan.`,
      team,
      credentials: created.credentials,
    });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error('POST /api/admin/teams error:', error);
    res.status(500).json({ error: 'Gagal mendaftarkan kelompok.' });
  }
});

// =========================================================================
// 3. POST /api/admin/teams/bulk — Daftarkan banyak kelompok sekaligus
//    (mis. hasil tempel daftar dari WhatsApp). Semua atau tidak sama sekali.
// =========================================================================
router.post('/teams/bulk', requireAdminAuth, async (req, res) => {
  const parsed = teamBulkCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: firstIssue(parsed, 'Data kelompok tidak valid.') });
  }

  try {
    const created = await withTransaction(async (conn) => {
      const reserved = new Set();
      const results = [];
      for (const teamData of parsed.data.teams) {
        results.push(await insertTeam(conn, req, teamData, reserved));
      }
      return results;
    });

    const teams = await loadTeams(pool, created.map((c) => c.id));
    const byId = new Map(teams.map((t) => [t.id, t]));
    res.status(201).json({
      message: `${created.length} kelompok berhasil didaftarkan.`,
      results: created.map((c) => ({ team: byId.get(c.id), credentials: c.credentials })),
    });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error('POST /api/admin/teams/bulk error:', error);
    res.status(500).json({ error: 'Gagal mendaftarkan kelompok. Tidak ada data yang disimpan.' });
  }
});

// =========================================================================
// 4. PUT /api/admin/teams/:id — Ubah data kelompok / anggota / status aktif
// =========================================================================
router.put('/teams/:id', requireAdminAuth, async (req, res) => {
  const teamId = parsePositiveInt(req.params.id);
  if (!teamId) return res.status(400).json({ error: 'ID kelompok tidak valid.' });

  const parsed = teamUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: firstIssue(parsed, 'Data kelompok tidak valid.') });
  }
  const data = parsed.data;

  try {
    const found = await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT id FROM tim_users WHERE id = ? LIMIT 1 FOR UPDATE', [teamId]);
      if (rows.length === 0) return false;

      const sets = [];
      const params = [];
      const textFields = { nama_tim: 150, lokasi: 150, nama_ketua: 150, catatan: 2000 };
      for (const [field, max] of Object.entries(textFields)) {
        if (data[field] !== undefined) {
          sets.push(`${field} = ?`);
          params.push(data[field] ? sanitizePlainText(data[field], max) : null);
        }
      }
      if (data.telepon !== undefined) {
        sets.push('telepon = ?');
        params.push(data.telepon || null);
      }
      if (data.target_pohon !== undefined) {
        sets.push('target_pohon = ?');
        params.push(data.target_pohon);
      }
      if (data.is_active !== undefined) {
        sets.push('is_active = ?');
        params.push(toBool(data.is_active) ? 1 : 0);
      }
      if (sets.length > 0) {
        await conn.query(`UPDATE tim_users SET ${sets.join(', ')} WHERE id = ?`, [...params, teamId]);
      }
      if (data.anggota !== undefined) {
        await replaceMembers(conn, teamId, data.anggota);
      }
      return true;
    });

    if (!found) return res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
    const [team] = await loadTeams(pool, [teamId]);
    res.json({ message: `Data kelompok "${team.nama_tim}" diperbarui.`, team });
  } catch (error) {
    console.error('PUT /api/admin/teams/:id error:', error);
    res.status(500).json({ error: 'Gagal memperbarui data kelompok.' });
  }
});

// =========================================================================
// 5. POST /api/admin/teams/:id/reset-password — Buat kata sandi baru
// =========================================================================
router.post('/teams/:id/reset-password', requireAdminAuth, async (req, res) => {
  const teamId = parsePositiveInt(req.params.id);
  if (!teamId) return res.status(400).json({ error: 'ID kelompok tidak valid.' });

  const parsed = teamResetPasswordSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: firstIssue(parsed, 'Kata sandi tidak valid.') });
  }

  try {
    const result = await withTransaction(async (conn) => {
      const [rows] = await conn.query(
        'SELECT id, username, nama_tim, lokasi, nama_ketua, telepon, target_pohon FROM tim_users WHERE id = ? LIMIT 1 FOR UPDATE',
        [teamId]
      );
      if (rows.length === 0) return null;

      const team = rows[0];
      // Akun lama (mis. "fth2026reg8182") ikut dipindah ke pola FTH<n> agar
      // username & sandinya sama sederhananya dengan akun baru.
      const username = sequenceOf(team.username) !== null
        ? team.username
        : `${USERNAME_PREFIX}${await pickNextSequence(conn, new Set())}`;
      const password = parsed.data.password || defaultPasswordFor(username);
      const { salt, hash } = hashPassword(password);
      await conn.query(
        'UPDATE tim_users SET username = ?, password_hash = ?, salt = ? WHERE id = ?',
        [username, hash, salt, teamId]
      );
      return { team, username, password };
    });
    if (!result) return res.status(404).json({ error: 'Kelompok tidak ditemukan.' });

    const { team, username, password } = result;
    const [updated] = await loadTeams(pool, [teamId]);
    res.json({
      message: `Kata sandi baru untuk "${team.nama_tim}" berhasil dibuat.`,
      team: updated,
      credentials: buildCredentials(req, team, username, password),
    });
  } catch (error) {
    console.error('POST /api/admin/teams/:id/reset-password error:', error);
    res.status(500).json({ error: 'Gagal membuat kata sandi baru.' });
  }
});

// =========================================================================
// 6. DELETE /api/admin/teams/:id — Hapus kelompok (hanya jika belum menanam)
// =========================================================================
router.delete('/teams/:id', requireAdminAuth, async (req, res) => {
  const teamId = parsePositiveInt(req.params.id);
  if (!teamId) return res.status(400).json({ error: 'ID kelompok tidak valid.' });

  try {
    const [[usage]] = await pool.query('SELECT COUNT(*) AS n FROM titik_tanam WHERE tim_id = ?', [teamId]);
    if (Number(usage.n) > 0) {
      return res.status(409).json({
        error: `Kelompok ini sudah mencatat ${usage.n} titik tanam, jadi tidak bisa dihapus. Nonaktifkan akunnya saja.`,
      });
    }

    const [result] = await pool.query('DELETE FROM tim_users WHERE id = ?', [teamId]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
    res.json({ message: 'Kelompok berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/admin/teams/:id error:', error);
    res.status(500).json({ error: 'Gagal menghapus kelompok.' });
  }
});

// =========================================================================
// 7. GET /api/admin/titik-tanam - Daftar Titik Tanam & Kurasi Panitia
// =========================================================================
router.get('/titik-tanam', requireAdminAuth, async (req, res) => {
  const status = req.query.status; // 'pending' | 'approved' | 'rejected' | all
  try {
    let whereClause = '';
    const params = [];
    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      whereClause = 'WHERE t.status_verifikasi = ?';
      params.push(status);
    }

    const [rows] = await pool.query(`
      SELECT 
        t.id, t.tim_id, t.nama_peserta, t.lokasi_id, t.lokasi_nama, t.jenis_pohon,
        t.umur_tanam_bulan, t.jangka_hidup_tahun, t.foto_before_url, t.foto_after_url,
        t.status_verifikasi, t.catatan_verifikasi, t.created_at, t.updated_at,
        ST_X(t.geom) AS longitude,
        ST_Y(t.geom) AS latitude,
        u.nama_tim, u.telepon, u.nama_ketua
      FROM titik_tanam t
      LEFT JOIN tim_users u ON t.tim_id = u.id
      ${whereClause}
      ORDER BY COALESCE(t.updated_at, t.created_at) DESC, t.id DESC
    `, params);

    res.json({ data: rows });
  } catch (error) {
    console.error('GET /api/admin/titik-tanam error:', error);
    res.status(500).json({ error: 'Gagal memuat titik penanaman.' });
  }
});

// =========================================================================
// 8. PATCH /api/admin/titik-tanam/:id/verify - Verifikasi Titik Tanam
// =========================================================================
router.patch('/titik-tanam/:id/verify', requireAdminAuth, async (req, res) => {
  const pointId = parsePositiveInt(req.params.id);
  if (!pointId) {
    return res.status(400).json({ error: 'ID titik penanaman tidak valid.' });
  }

  const parsed = verifyPointSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Status verifikasi harus "approved", "rejected", atau "pending".' });
  }

  const { status_verifikasi } = parsed.data;
  const catatan_verifikasi = parsed.data.catatan_verifikasi
    ? sanitizePlainText(parsed.data.catatan_verifikasi, 2000)
    : null;

  try {
    const [pointCheck] = await pool.query(
      'SELECT id, tim_id, nama_peserta FROM titik_tanam WHERE id = ? LIMIT 1',
      [pointId]
    );

    if (pointCheck.length === 0) {
      return res.status(404).json({ error: 'Titik penanaman tidak ditemukan.' });
    }

    await pool.query(`
      UPDATE titik_tanam 
      SET status_verifikasi = ?, catatan_verifikasi = ?
      WHERE id = ?
    `, [status_verifikasi, catatan_verifikasi, pointId]);

    res.json({
      message: `Titik penanaman berhasil diubah menjadi "${status_verifikasi}".`,
      id: pointId,
      status_verifikasi,
      catatan_verifikasi,
    });
  } catch (error) {
    console.error('PATCH /api/admin/titik-tanam/:id/verify error:', error);
    res.status(500).json({ error: 'Gagal memperbarui status verifikasi titik tanam.' });
  }
});

module.exports = router;

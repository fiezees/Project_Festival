const fs = require('fs');
const path = require('path');
const pool = require('./db');
const { hashPassword } = require('./utils/auth');
const { getProposalsUploadDir } = require('./utils/storagePaths');
const { performDatabaseBackup } = require('./utils/backupService');
const { KATEGORI_BERITA, KATEGORI_LAMA, SLUG_CONTOH, BERITA_AWAL, BERITA_INSTAGRAM, BERITA_MEDIA_TAMBAHAN, BERITA_PEDOMAN, BERITA_REDAKSI } = require('./data/beritaAwal');

const LEGACY_PROPOSAL_TABLES = ['pendaftaran_proposal', 'proposals'];

/** Menjalankan perubahan data satu kali saja; tercatat di tabel migrasi_data. */
// Tanggal terbit di data awal ditulis dalam WIB ('YYYY-MM-DD HH:MM:SS'). Diubah ke Date dengan
// zona +07:00 supaya mysql2 menyimpannya benar, apa pun zona waktu server (Railway memakai UTC).
const waktuWib = (teks) => new Date(`${teks.replace(' ', 'T')}+07:00`);

async function masukkanBerita(daftar) {
  for (const a of daftar) {
    await pool.query(
      `INSERT IGNORE INTO berita
         (slug, judul, ringkasan, konten, gambar_url, sumber_url, sumber_nama, kategori, penulis, waktu_baca, status, is_featured, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`,
      [a.slug, a.judul, a.ringkasan, a.konten, a.gambar_url, a.sumber_url, a.sumber_nama, a.kategori, a.penulis, a.waktu_baca, a.is_featured, waktuWib(a.published_at)]
    );
  }
}

async function jalankanSekali(nama, kerja) {
  const [sudah] = await pool.query('SELECT nama FROM migrasi_data WHERE nama = ? LIMIT 1', [nama]);
  if (sudah.length > 0) return;
  await kerja();
  await pool.query('INSERT INTO migrasi_data (nama) VALUES (?)', [nama]);
}

/**
 * Removes the old proposal-registration tables and uploaded proposal files.
 * A full database backup is written first whenever a legacy table still has
 * rows; if that backup fails, the tables are kept so no data is lost silently.
 */
async function removeLegacyProposalData() {
  const existing = [];
  for (const table of LEGACY_PROPOSAL_TABLES) {
    const [rows] = await pool.query('SHOW TABLES LIKE ?', [table]);
    if (rows.length > 0) existing.push(table);
  }

  if (existing.length > 0) {
    let totalRows = 0;
    for (const table of existing) {
      const [[{ n }]] = await pool.query(`SELECT COUNT(*) AS n FROM \`${table}\``);
      totalRows += Number(n) || 0;
    }

    if (totalRows > 0) {
      try {
        const backup = await performDatabaseBackup();
        console.log(`[DB] Backup sebelum menghapus tabel proposal: ${backup.filename}`);
      } catch (err) {
        console.warn('[DB] Backup gagal, tabel proposal TIDAK dihapus:', err.message);
        return;
      }
    }

    for (const table of existing) {
      await pool.query(`DROP TABLE IF EXISTS \`${table}\``);
      console.log(`[DB] Tabel lama ${table} dihapus.`);
    }
  }

  const proposalsDir = getProposalsUploadDir();
  if (fs.existsSync(proposalsDir)) {
    fs.rmSync(proposalsDir, { recursive: true, force: true });
    console.log('[DB] Folder berkas proposal lama dihapus.');
  }
}

// Batas kecamatan resmi (BPS, via OCHA COD-AB). Lihat backend/data/README.md.
const KECAMATAN_GEOJSON_PATH = path.join(__dirname, 'data', 'batas_kecamatan.geojson');

// Kotak placeholder lama yang dulu di-seed; diganti otomatis dengan batas kecamatan
const LEGACY_BOX_NAMES = ['Batu Busuak', 'Lambung Bukit', 'Gunung Nago', 'Gunung Sarik'];

function ringToWkt(ring) {
  return `(${ring.map(([lng, lat]) => `${lng} ${lat}`).join(', ')})`;
}

function geometryToWkt(geometry) {
  if (geometry.type === 'Polygon') {
    return `POLYGON(${geometry.coordinates.map(ringToWkt).join(', ')})`;
  }
  if (geometry.type === 'MultiPolygon') {
    return `MULTIPOLYGON(${geometry.coordinates
      .map((polygon) => `(${polygon.map(ringToWkt).join(', ')})`)
      .join(', ')})`;
  }
  throw new Error(`Tipe geometri ${geometry.type} tidak didukung untuk batas_wilayah`);
}

async function seedBatasKecamatan() {
  const [[{ total, legacy }]] = await pool.query(
    `SELECT COUNT(*) AS total,
       COALESCE(SUM(nama_wilayah IN (?) AND ST_NumPoints(ST_ExteriorRing(geom)) = 5), 0) AS legacy
     FROM batas_wilayah`,
    [LEGACY_BOX_NAMES]
  );

  const isEmpty = Number(total) === 0;
  const onlyLegacyBoxes = Number(total) > 0 && Number(total) === Number(legacy);
  if (!isEmpty && !onlyLegacyBoxes) return;

  if (!fs.existsSync(KECAMATAN_GEOJSON_PATH)) {
    console.warn('[DB] File batas_kecamatan.geojson tidak ditemukan, batas wilayah tidak di-seed.');
    return;
  }

  const collection = JSON.parse(fs.readFileSync(KECAMATAN_GEOJSON_PATH, 'utf8'));
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (onlyLegacyBoxes) {
      await conn.query('DELETE FROM batas_wilayah');
    }
    for (const feature of collection.features) {
      const p = feature.properties;
      await conn.query(
        'INSERT INTO batas_wilayah (nama_wilayah, kecamatan, luas_ha, geom) VALUES (?, ?, ?, ST_GeomFromText(?))',
        [p.nama_wilayah, p.kecamatan, p.luas_ha, geometryToWkt(feature.geometry)]
      );
    }
    await conn.commit();
    console.log(
      onlyLegacyBoxes
        ? `[DB] Kotak wilayah lama diganti dengan ${collection.features.length} batas kecamatan.`
        : `[DB] ${collection.features.length} batas kecamatan berhasil di-seed.`
    );
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function initDatabase() {
  try {
    // 1. Akun kelompok/tim peserta (didaftarkan langsung oleh admin)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tim_users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        username VARCHAR(60) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        salt VARCHAR(64) NOT NULL,
        nama_tim VARCHAR(150) NOT NULL,
        lokasi VARCHAR(150) NULL,
        nama_ketua VARCHAR(150) NULL,
        telepon VARCHAR(50) NULL,
        target_pohon SMALLINT UNSIGNED NOT NULL DEFAULT 10,
        catatan TEXT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        last_login DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_tim_username (username)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Migrasi database lama: akun tim dulu wajib terhubung ke proposal.
    const [legacyProposalCol] = await pool.query("SHOW COLUMNS FROM tim_users LIKE 'proposal_id'");
    if (legacyProposalCol.length > 0) {
      await pool.query('ALTER TABLE tim_users DROP COLUMN proposal_id');
      console.log('[DB] Kolom tim_users.proposal_id dihapus (akun tim kini mandiri).');
    }
    const timUserMigrations = [
      'ALTER TABLE tim_users ADD COLUMN lokasi VARCHAR(150) NULL AFTER nama_tim',
      'ALTER TABLE tim_users ADD COLUMN catatan TEXT NULL AFTER target_pohon',
      'ALTER TABLE tim_users MODIFY COLUMN nama_ketua VARCHAR(150) NULL',
      'ALTER TABLE tim_users MODIFY COLUMN telepon VARCHAR(50) NULL',
    ];
    for (const q of timUserMigrations) {
      try {
        await pool.query(q);
      } catch (err) {
        // Kolom sudah ada / sudah sesuai
      }
    }
    console.log('[DB] Tabel tim_users siap.');

    // 2. Daftar anggota tiap kelompok
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tim_anggota (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        tim_id INT UNSIGNED NOT NULL,
        nama VARCHAR(120) NOT NULL,
        urutan SMALLINT UNSIGNED NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_tim_anggota_tim (tim_id, urutan),
        CONSTRAINT fk_tim_anggota_tim FOREIGN KEY (tim_id) REFERENCES tim_users (id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('[DB] Tabel tim_anggota siap.');

    // 3. Pendaftaran lewat proposal sudah ditiadakan: buang tabel & berkasnya.
    await removeLegacyProposalData();

    // 2b. Create spatial tables (batas_wilayah & titik_tanam) on a fresh database
    await pool.query(`
      CREATE TABLE IF NOT EXISTS batas_wilayah (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        nama_wilayah VARCHAR(120) NOT NULL,
        kecamatan VARCHAR(80) NOT NULL,
        luas_ha DECIMAL(10, 2) NOT NULL,
        geom GEOMETRY NOT NULL,
        PRIMARY KEY (id),
        SPATIAL INDEX idx_batas_wilayah_geom (geom)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Batas kecamatan bisa berupa MULTIPOLYGON, jadi kolom POLYGON lama diperluas ke GEOMETRY
    try {
      await pool.query('ALTER TABLE batas_wilayah MODIFY COLUMN geom GEOMETRY NOT NULL');
    } catch (alterErr) {
      console.warn('[DB] Gagal mengubah kolom batas_wilayah.geom ke GEOMETRY:', alterErr.message);
    }

    await seedBatasKecamatan();
    console.log('[DB] Tabel batas_wilayah siap.');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS titik_tanam (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        tim_id INT UNSIGNED NULL,
        nama_peserta VARCHAR(120) NOT NULL,
        lokasi_id VARCHAR(40) NOT NULL,
        lokasi_nama VARCHAR(120) NOT NULL,
        jenis_pohon VARCHAR(80) NOT NULL,
        umur_tanam_bulan SMALLINT UNSIGNED NOT NULL,
        jangka_hidup_tahun SMALLINT UNSIGNED NOT NULL,
        foto_before_url VARCHAR(500) NULL,
        foto_after_url VARCHAR(500) NULL,
        status_verifikasi ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
        catatan_verifikasi TEXT NULL,
        geom POINT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NULL DEFAULT NULL,
        client_uuid CHAR(36) NULL,
        dicatat_pada DATETIME NULL,
        akurasi_gps_m INT UNSIGNED NULL,
        kode_pohon VARCHAR(40) NULL,
        PRIMARY KEY (id),
        UNIQUE KEY uq_titik_tanam_client (tim_id, client_uuid),
        UNIQUE KEY uq_titik_tanam_kode (kode_pohon),
        SPATIAL INDEX idx_titik_tanam_geom (geom),
        INDEX idx_titik_tanam_jenis (jenis_pohon),
        INDEX idx_titik_tanam_lokasi (lokasi_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('[DB] Tabel titik_tanam siap.');

    // 3. Ensure columns on titik_tanam for team associations and verification (older databases)
    const alterTitikQueries = [
      'ALTER TABLE titik_tanam ADD COLUMN tim_id INT UNSIGNED NULL AFTER id',
      'ALTER TABLE titik_tanam MODIFY COLUMN foto_after_url VARCHAR(500) NULL',
      // Foto Before kini opsional (minimal salah satu foto Before/After wajib ada)
      'ALTER TABLE titik_tanam MODIFY COLUMN foto_before_url VARCHAR(500) NULL',
      // Portal Tim menyimpan nama spesies (mis. "Trembesi (Albizia saman)"), bukan hanya kelas A/B/C
      'ALTER TABLE titik_tanam MODIFY COLUMN jenis_pohon VARCHAR(80) NOT NULL',
      "ALTER TABLE titik_tanam ADD COLUMN status_verifikasi ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved' AFTER foto_after_url",
      'ALTER TABLE titik_tanam ADD COLUMN catatan_verifikasi TEXT NULL AFTER status_verifikasi',
      'ALTER TABLE titik_tanam ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER geom',
      'ALTER TABLE titik_tanam ADD COLUMN updated_at DATETIME NULL DEFAULT NULL AFTER created_at',
      // Titik yang dicatat tanpa sinyal: penanda unik dari ponsel (agar kiriman ulang tidak dobel),
      // waktu pencatatan di lapangan, dan akurasi GPS saat itu.
      'ALTER TABLE titik_tanam ADD COLUMN client_uuid CHAR(36) NULL',
      'ALTER TABLE titik_tanam ADD COLUMN dicatat_pada DATETIME NULL',
      'ALTER TABLE titik_tanam ADD COLUMN akurasi_gps_m INT UNSIGNED NULL',
      'ALTER TABLE titik_tanam ADD UNIQUE KEY uq_titik_tanam_client (tim_id, client_uuid)',
      // ID pohon dari kartu laminasi yang dipasang peserta di pohon. Diisi manual di Portal User,
      // unik di seluruh festival supaya bisa dicari di peta dan dipakai saat unggah foto After.
      'ALTER TABLE titik_tanam ADD COLUMN kode_pohon VARCHAR(40) NULL',
      'ALTER TABLE titik_tanam ADD UNIQUE KEY uq_titik_tanam_kode (kode_pohon)',
    ];

    for (const q of alterTitikQueries) {
      try {
        await pool.query(q);
      } catch (err) {
        // Ignore column already exists
      }
    }
    console.log('[DB] Kolom verifikasi & tim pada titik_tanam dipastikan.');

    // 4. Create table admin_users
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        username VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        salt VARCHAR(64) NOT NULL,
        nama_lengkap VARCHAR(100) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'admin',
        last_login DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('[DB] Tabel admin_users siap.');

    // 5. Create table kategori_berita
    await pool.query(`
      CREATE TABLE IF NOT EXISTS kategori_berita (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        nama VARCHAR(100) NOT NULL UNIQUE,
        slug VARCHAR(120) NOT NULL UNIQUE,
        deskripsi TEXT NULL,
        warna_badge VARCHAR(30) NOT NULL DEFAULT '#2E8068',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_kat_slug (slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('[DB] Tabel kategori_berita siap.');

    // Kategori mengikuti tahapan timeline (lihat data/beritaAwal.js). Ditambahkan bila belum ada.
    for (const [nama, slug, deskripsi, warna] of KATEGORI_BERITA) {
      await pool.query(
        'INSERT INTO kategori_berita (nama, slug, deskripsi, warna_badge) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE nama = nama',
        [nama, slug, deskripsi, warna]
      );
    }

    // 6. Create table berita
    await pool.query(`
      CREATE TABLE IF NOT EXISTS berita (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        slug VARCHAR(255) NOT NULL UNIQUE,
        judul VARCHAR(255) NOT NULL,
        ringkasan TEXT NOT NULL,
        konten LONGTEXT NOT NULL,
        gambar_url VARCHAR(500) NULL,
        kategori VARCHAR(100) NOT NULL DEFAULT 'Umum',
        penulis VARCHAR(150) NOT NULL DEFAULT 'Tim Redaksi Festival',
        waktu_baca VARCHAR(50) NOT NULL DEFAULT '3 menit',
        status ENUM('published', 'draft', 'archived') NOT NULL DEFAULT 'published',
        is_featured TINYINT(1) NOT NULL DEFAULT 0,
        views_count INT UNSIGNED NOT NULL DEFAULT 0,
        published_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_berita_status (status),
        INDEX idx_berita_kategori (kategori),
        INDEX idx_berita_featured (is_featured),
        INDEX idx_berita_slug (slug),
        INDEX idx_berita_published (published_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('[DB] Tabel berita siap.');

    // Berita dari media lain: kartunya membuka tautan artikel aslinya.
    for (const q of [
      'ALTER TABLE berita ADD COLUMN sumber_url VARCHAR(500) NULL AFTER gambar_url',
      'ALTER TABLE berita ADD COLUMN sumber_nama VARCHAR(150) NULL AFTER sumber_url',
    ]) {
      try {
        await pool.query(q);
      } catch {
        // Kolom sudah ada.
      }
    }

    // Komentar pembaca, hanya untuk berita tulisan sendiri (sumber_url kosong). Ikut terhapus
    // bersama beritanya. ip_hash = sidik IP yang di-hash, untuk menahan komentar ganda.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS komentar_berita (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        berita_id INT UNSIGNED NOT NULL,
        nama VARCHAR(60) NOT NULL,
        isi TEXT NOT NULL,
        ip_hash CHAR(64) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_komentar_berita (berita_id, created_at),
        CONSTRAINT fk_komentar_berita FOREIGN KEY (berita_id) REFERENCES berita (id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('[DB] Tabel komentar_berita siap.');

    // Perubahan data yang hanya boleh berjalan sekali, supaya yang sudah diubah admin
    // (mis. berita yang sengaja dihapus) tidak muncul lagi setiap server dinyalakan.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS migrasi_data (
        nama VARCHAR(100) NOT NULL,
        dijalankan_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (nama)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await jalankanSekali('berita-kategori-timeline-2026-12', async () => {
      // Artikel contoh dari awal pembuatan situs diganti berita asli dari media.
      await pool.query(
        `DELETE FROM berita WHERE slug IN (${SLUG_CONTOH.map(() => '?').join(', ')}) AND penulis IN ('Dr. Hafiz Faqih', 'Dr. Fachri')`,
        SLUG_CONTOH
      );
      await masukkanBerita(BERITA_AWAL);
      // Kategori generik lama dibuang bila sudah tidak dipakai berita mana pun.
      await pool.query(
        `DELETE k FROM kategori_berita k
          WHERE k.nama IN (${KATEGORI_LAMA.map(() => '?').join(', ')})
            AND NOT EXISTS (SELECT 1 FROM berita b WHERE b.kategori = k.nama)`,
        KATEGORI_LAMA
      );
      console.log('[DB] Berita contoh diganti berita asli; kategori kini mengikuti tahapan timeline.');
    });

    await jalankanSekali('berita-feed-instagram-2026-12', async () => {
      await masukkanBerita(BERITA_INSTAGRAM);
      console.log(`[DB] ${BERITA_INSTAGRAM.length} unggahan Instagram ditambahkan ke kategori Feed Instagram.`);
    });

    await jalankanSekali('berita-media-tambahan-2026-12', async () => {
      await masukkanBerita(BERITA_MEDIA_TAMBAHAN);
      console.log(`[DB] ${BERITA_MEDIA_TAMBAHAN.length} liputan media tambahan dimasukkan.`);
    });

    // Liputan dari Pedoman Tampilan Timeline. Tautan yang sudah ada di tabel berita dilewati supaya
    // tidak dobel, meski ditambahkan admin lewat panel dengan slug lain.
    // Berita tulisan redaksi pertama, sekaligus memperlihatkan kolom komentar.
    await jalankanSekali('berita-redaksi-aksi-tanam-2026-12', async () => {
      await masukkanBerita(BERITA_REDAKSI);
      console.log(`[DB] ${BERITA_REDAKSI.length} berita tulisan redaksi ditambahkan.`);
    });

    await jalankanSekali('berita-pedoman-timeline-2026-12', async () => {
      const [ada] = await pool.query('SELECT sumber_url FROM berita WHERE sumber_url IS NOT NULL');
      const sudah = new Set(ada.map((r) => r.sumber_url));
      const baru = BERITA_PEDOMAN.filter((a) => !sudah.has(a.sumber_url));
      await masukkanBerita(baru);
      console.log(`[DB] ${baru.length} liputan dari pedoman timeline dimasukkan.`);
    });

    // Pembekalan peminat berlangsung Sabtu, 28 November 2026 (Laporan MSR-4), bukan tanggal 26.
    await jalankanSekali('kategori-pembekalan-28-november', async () => {
      const kat = KATEGORI_BERITA.find(([, slug]) => slug === 'pembekalan-peminat');
      await pool.query('UPDATE kategori_berita SET deskripsi = ? WHERE slug = ?', [kat[2], kat[1]]);
    });

    // Data awal sebelumnya tersimpan 7 jam terlalu maju (WIB terbaca sebagai UTC); betulkan sekali.
    await jalankanSekali('berita-awal-zona-waktu-2026-12', async () => {
      for (const a of [...BERITA_AWAL, ...BERITA_INSTAGRAM, ...BERITA_MEDIA_TAMBAHAN]) {
        await pool.query('UPDATE berita SET published_at = ? WHERE slug = ?', [waktuWib(a.published_at), a.slug]);
      }
    });

    // Verifikasi titik oleh admin ditiadakan: setiap titik langsung tayang di peta.
    await pool.query("UPDATE titik_tanam SET status_verifikasi = 'approved' WHERE status_verifikasi <> 'approved'");

    await pool.query(
      "UPDATE berita SET status = 'archived' WHERE slug = ?",
      ['total-hadiah-100-juta-siap-diperebutkan-komunitas-hijau-sekolah']
    );

    // 3. Seed default admin if table is empty
    const [existingAdmins] = await pool.query('SELECT id, username FROM admin_users LIMIT 1');
    if (existingAdmins.length === 0) {
      const defaultUsername = 'admin';
      const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'adminfestival2026';
      const { salt, hash } = hashPassword(defaultPassword);

      await pool.query(`
        INSERT INTO admin_users (username, password_hash, salt, nama_lengkap, role)
        VALUES (?, ?, ?, ?, ?)
      `, [defaultUsername, hash, salt, 'Admin Festival Tanam Hulu', 'admin']);

      const passwordSource = process.env.ADMIN_DEFAULT_PASSWORD ? 'ADMIN_DEFAULT_PASSWORD' : 'password bawaan (segera ganti!)';
      console.log(`[DB] Akun admin awal berhasil dibuat! Username: "${defaultUsername}", password dari ${passwordSource}.`);
    } else {
      console.log('[DB] Akun admin sudah tersedia.');
    }

    return true;
  } catch (error) {
    console.error('[DB] Gagal menginisialisasi database:', error);
    throw error;
  }
}

module.exports = initDatabase;

if (require.main === module) {
  initDatabase().then(() => {
    console.log('[DB] Inisialisasi database selesai.');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

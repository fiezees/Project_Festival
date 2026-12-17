const fs = require('fs');
const path = require('path');
const pool = require('./db');
const { hashPassword } = require('./utils/auth');
const { getProposalsUploadDir } = require('./utils/storagePaths');
const { performDatabaseBackup } = require('./utils/backupService');

const LEGACY_PROPOSAL_TABLES = ['pendaftaran_proposal', 'proposals'];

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
        PRIMARY KEY (id),
        UNIQUE KEY uq_titik_tanam_client (tim_id, client_uuid),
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

    // Seed default categories if empty
    const [existingCategories] = await pool.query('SELECT id FROM kategori_berita LIMIT 1');
    if (existingCategories.length === 0) {
      const defaultCategories = [
        ['Persiapan', 'persiapan', 'Persiapan teknis & koordinasi lapangan penanaman', '#063F35'],
        ['Edukasi', 'edukasi', 'Wawasan ekologi hulu sungai, DAS, dan botani pohon', '#2E8068'],
        ['Pengumuman', 'pengumuman', 'Kabar resmi dan jadwal kegiatan', '#F4B91F'],
        ['Konservasi', 'konservasi', 'Aksi restorasi lereng kritis dan resapan air', '#10b981'],
        ['Inovasi', 'inovasi', 'Pemanfaatan WebGIS dan pemantauan vegetasi', '#3b82f6'],
        ['Komunitas', 'komunitas', 'Kolaborasi pemuda, pegiat lingkungan, dan warga', '#8b5cf6'],
      ];

      for (const [nama, slug, deskripsi, warna] of defaultCategories) {
        await pool.query(
          'INSERT INTO kategori_berita (nama, slug, deskripsi, warna_badge) VALUES (?, ?, ?, ?)',
          [nama, slug, deskripsi, warna]
        );
      }
      console.log('[DB] 6 Kategori berita awal berhasil di-seed.');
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

    // Seed default articles if empty
    const [existingArticles] = await pool.query('SELECT id FROM berita LIMIT 1');
    if (existingArticles.length === 0) {
      const defaultArticles = [
        {
          slug: 'persiapan-pemetaan-60000-titik-tanam-batu-busuak-pauh-padang',
          judul: 'Persiapan Pemetaan 60.000 Titik Tanam di Pauh & Kuranji Resmi Dimulai',
          ringkasan: 'Panitia Festival Tanam Hulu mematangkan persiapan pemetaan 60.000 titik penggalian di dua kawasan: Guo (Kuranji) dan Batu Busuak (Pauh).',
          konten: `KOTA PADANG — Menjelang pembukaan Festival Tanam Hulu 2026 pada Oktober mendatang, panitia pelaksana bekerja sama dengan Dinas Lingkungan Hidup dan komunitas pemuda lokal telah memulai tahap awal validasi titik tanam.\n\nSebanyak 60.000 titik lubang tanam ditargetkan tersebar di dua kawasan aksi tanam hulu, yaitu Guo di Kelurahan Kuranji, Kecamatan Kuranji, dan Batu Busuak di Kelurahan Lambung Bukit, Kecamatan Pauh.\n\nPenyiapan titik ini memanfaatkan teknologi geospasial WebGIS untuk memastikan penanaman tidak hanya sekadar formalitas, namun memperhatikan topografi, kesuburan tanah, serta keamanan lereng dari potensi tanah longsor.\n\n"Kami ingin memastikan setiap bibit yang ditanam memiliki koordinat yang tercatat dan umur tanam yang dapat dipantau secara berkala melalui sistem GIS," ungkap ketua pelaksana dalam rapat kooperatif.`,
          gambar_url: '/foto/berita-fth-lereng-guo.jpg',
          kategori: 'Persiapan',
          penulis: 'Dr. Hafiz Faqih',
          waktu_baca: '4 menit',
          status: 'published',
          is_featured: 1,
          views_count: 342,
          published_at: '2026-09-20 10:00:00',
        },
        {
          slug: 'kerapuhan-hulu-sungai-padang-mengapa-batu-busuak-jadi-fokus',
          judul: 'Kerapuhan Hulu Sungai Padang: Mengapa Guo dan Batu Busuak Jadi Fokus?',
          ringkasan: 'Ulasan mendalam mengenai pentingnya tutupan vegetasi kayu keras di Daerah Aliran Sungai (DAS) Pauh untuk mencegah banjir bandang Kota Padang.',
          konten: `Daerah Aliran Sungai (DAS) Pauh dan Kuranji merupakan dua benteng resapan air terpenting bagi Kota Padang. Namun, maraknya pembukaan lahan dan alih fungsi hutan di kawasan hulu seperti Guo dan Batu Busuak menuntut perhatian ekstra.\n\nPohon-pohon spesifik seperti Surian, Mahoni, Kayu Manis, dan Bambu Betung memiliki sistem perakaran serabut dan tunggang yang sanggup mencengkeram tanah hingga kedalaman puluhan meter.\n\nDengan penanaman 60.000 bibit ini, diperkirakan tingkat retensi air hujan akan meningkat hingga 35%, mengurangi risiko debit limpasan ekstrem saat curah hujan tinggi di puncak musim penghujan.`,
          gambar_url: '/foto/berita-bendung-batu-busuk.jpg',
          kategori: 'Edukasi',
          penulis: 'Dr. Fachri',
          waktu_baca: '6 menit',
          status: 'published',
          is_featured: 0,
          views_count: 215,
          published_at: '2026-09-15 08:30:00',
        },
        {
          slug: 'kolaborasi-pemuda-kuranji-dan-pauh-siapkan-pembibitan-pohon-endemik',
          judul: 'Kolaborasi Pemuda Kuranji dan Pauh Siapkan Pembibitan Pohon Endemik',
          ringkasan: 'Ratusan pemuda dari Kuranji dan Pauh bahu membahu menyiapkan rumah bibit swadaya untuk menyuplai bibit unggul berkualitas.',
          konten: `Semangat gotong royong tampak menggelora di Kecamatan Pauh dan Kuranji. Pemuda karang taruna setempat telah mendirikan 4 titik persemaian bibit swadaya yang menampung jenis tanaman produktif dan kayu hutan.\n\nBibit buah seperti Durian Unggul, Alpukat, Manggis, dan Matoa dipilih agar selain berfungsi menjaga daya serap air, juga memberikan manfaat ekonomi berjangka bagi warga di masa mendatang.`,
          gambar_url: '/foto/berita-penanaman-batang-kuranji.jpg',
          kategori: 'Konservasi',
          penulis: 'Dr. Fachri',
          waktu_baca: '5 menit',
          status: 'published',
          is_featured: 0,
          views_count: 178,
          published_at: '2026-09-02 09:00:00',
        },
      ];

      for (const a of defaultArticles) {
        await pool.query(`
          INSERT INTO berita (slug, judul, ringkasan, konten, gambar_url, kategori, penulis, waktu_baca, status, is_featured, views_count, published_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          a.slug, a.judul, a.ringkasan, a.konten, a.gambar_url,
          a.kategori, a.penulis, a.waktu_baca, a.status, a.is_featured,
          a.views_count, a.published_at,
        ]);
      }
      console.log('[DB] 3 Artikel berita awal berhasil di-seed.');
    }

    // Kawasan tanam kini dua: Guo (Kuranji) dan Batu Busuak (Pauh). Artikel bawaan yang teksnya
    // belum diubah admin ikut diperbarui; artikel yang sudah disunting admin tidak disentuh.
    const SEED_TEXT_UPDATES = [
      {
        slug: "persiapan-pemetaan-60000-titik-tanam-batu-busuak-pauh-padang",
        lama: { judul: "Persiapan Pemetaan 60.000 Titik Tanam di Pauh & Kuranji Resmi Dimulai", ringkasan: "Panitia Festival Tanam Hulu mematangkan persiapan pemetaan 60.000 titik penggalian di kawasan Batu Busuak, Lambung Bukit, Gunung Nago, dan Gunung Sarik.", konten: "KOTA PADANG — Menjelang pembukaan Festival Tanam Hulu 2026 pada Oktober mendatang, panitia pelaksana bekerja sama dengan Dinas Lingkungan Hidup dan komunitas pemuda lokal telah memulai tahap awal validasi titik tanam.\n\nSebanyak 60.000 titik lubang tanam ditargetkan tersebar di 4 objek lokasi strategis, yaitu Batu Busuak (18.000 titik), Lambung Bukit (15.000 titik), Gunung Nago (14.000 titik), dan Gunung Sarik (13.000 titik).\n\nPenyiapan titik ini memanfaatkan teknologi geospasial WebGIS untuk memastikan penanaman tidak hanya sekadar formalitas, namun memperhatikan topografi, kesuburan tanah, serta keamanan lereng dari potensi tanah longsor.\n\n\"Kami ingin memastikan setiap bibit yang ditanam memiliki koordinat yang tercatat dan umur tanam yang dapat dipantau secara berkala melalui sistem GIS,\" ungkap ketua pelaksana dalam rapat kooperatif." },
        baru: { judul: "Persiapan Pemetaan 60.000 Titik Tanam di Pauh & Kuranji Resmi Dimulai", ringkasan: "Panitia Festival Tanam Hulu mematangkan persiapan pemetaan 60.000 titik penggalian di dua kawasan: Guo (Kuranji) dan Batu Busuak (Pauh).", konten: "KOTA PADANG — Menjelang pembukaan Festival Tanam Hulu 2026 pada Oktober mendatang, panitia pelaksana bekerja sama dengan Dinas Lingkungan Hidup dan komunitas pemuda lokal telah memulai tahap awal validasi titik tanam.\n\nSebanyak 60.000 titik lubang tanam ditargetkan tersebar di dua kawasan aksi tanam hulu, yaitu Guo di Kelurahan Kuranji, Kecamatan Kuranji, dan Batu Busuak di Kelurahan Lambung Bukit, Kecamatan Pauh.\n\nPenyiapan titik ini memanfaatkan teknologi geospasial WebGIS untuk memastikan penanaman tidak hanya sekadar formalitas, namun memperhatikan topografi, kesuburan tanah, serta keamanan lereng dari potensi tanah longsor.\n\n\"Kami ingin memastikan setiap bibit yang ditanam memiliki koordinat yang tercatat dan umur tanam yang dapat dipantau secara berkala melalui sistem GIS,\" ungkap ketua pelaksana dalam rapat kooperatif." },
      },
      {
        slug: "kerapuhan-hulu-sungai-padang-mengapa-batu-busuak-jadi-fokus",
        lama: { judul: "Kerapuhan Hulu Sungai Padang: Mengapa Batu Busuak dan Lambung Bukit Jadi Fokus?", ringkasan: "Ulasan mendalam mengenai pentingnya tutupan vegetasi kayu keras di Daerah Aliran Sungai (DAS) Pauh untuk mencegah banjir bandang Kota Padang.", konten: "Daerah Aliran Sungai (DAS) Pauh dan Kuranji merupakan dua benteng resapan air terpenting bagi Kota Padang. Namun, maraknya pembukaan lahan dan alih fungsi hutan di kawasan hulu seperti Batu Busuak dan Lambung Bukit menuntut perhatian ekstra.\n\nPohon-pohon spesifik seperti Surian, Mahoni, Kayu Manis, dan Bambu Betung memiliki sistem perakaran serabut dan tunggang yang sanggup mencengkeram tanah hingga kedalaman puluhan meter.\n\nDengan penanaman 60.000 bibit ini, diperkirakan tingkat retensi air hujan akan meningkat hingga 35%, mengurangi risiko debit limpasan ekstrem saat curah hujan tinggi di puncak musim penghujan." },
        baru: { judul: "Kerapuhan Hulu Sungai Padang: Mengapa Guo dan Batu Busuak Jadi Fokus?", ringkasan: "Ulasan mendalam mengenai pentingnya tutupan vegetasi kayu keras di Daerah Aliran Sungai (DAS) Pauh untuk mencegah banjir bandang Kota Padang.", konten: "Daerah Aliran Sungai (DAS) Pauh dan Kuranji merupakan dua benteng resapan air terpenting bagi Kota Padang. Namun, maraknya pembukaan lahan dan alih fungsi hutan di kawasan hulu seperti Guo dan Batu Busuak menuntut perhatian ekstra.\n\nPohon-pohon spesifik seperti Surian, Mahoni, Kayu Manis, dan Bambu Betung memiliki sistem perakaran serabut dan tunggang yang sanggup mencengkeram tanah hingga kedalaman puluhan meter.\n\nDengan penanaman 60.000 bibit ini, diperkirakan tingkat retensi air hujan akan meningkat hingga 35%, mengurangi risiko debit limpasan ekstrem saat curah hujan tinggi di puncak musim penghujan." },
      },
      {
        slug: "kolaborasi-pemuda-kuranji-dan-pauh-siapkan-pembibitan-pohon-endemik",
        lama: { judul: "Kolaborasi Pemuda Kuranji dan Pauh Siapkan Pembibitan Pohon Endemik", ringkasan: "Ratusan pemuda dari Gunung Nago dan Gunung Sarik bahu membahu menyiapkan rumah bibit swadaya untuk menyuplai bibit unggul berkualitas.", konten: "Semangat gotong royong tampak menggelora di Kecamatan Pauh dan Kuranji. Pemuda karang taruna setempat telah mendirikan 4 titik persemaian bibit swadaya yang menampung jenis tanaman produktif dan kayu hutan.\n\nBibit buah seperti Durian Unggul, Alpukat, Manggis, dan Matoa dipilih agar selain berfungsi menjaga daya serap air, juga memberikan manfaat ekonomi berjangka bagi warga di masa mendatang." },
        baru: { judul: "Kolaborasi Pemuda Kuranji dan Pauh Siapkan Pembibitan Pohon Endemik", ringkasan: "Ratusan pemuda dari Kuranji dan Pauh bahu membahu menyiapkan rumah bibit swadaya untuk menyuplai bibit unggul berkualitas.", konten: "Semangat gotong royong tampak menggelora di Kecamatan Pauh dan Kuranji. Pemuda karang taruna setempat telah mendirikan 4 titik persemaian bibit swadaya yang menampung jenis tanaman produktif dan kayu hutan.\n\nBibit buah seperti Durian Unggul, Alpukat, Manggis, dan Matoa dipilih agar selain berfungsi menjaga daya serap air, juga memberikan manfaat ekonomi berjangka bagi warga di masa mendatang." },
      },
    ];
    for (const { slug, lama, baru } of SEED_TEXT_UPDATES) {
      await pool.query(
        'UPDATE berita SET judul = ?, ringkasan = ?, konten = ? WHERE slug = ? AND judul = ? AND ringkasan = ? AND konten = ?',
        [baru.judul, baru.ringkasan, baru.konten, slug, lama.judul, lama.ringkasan, lama.konten]
      );
    }

    // Ganti foto stok lama artikel bawaan dengan foto lokasi asli. Hanya baris
    // yang masih memakai URL Unsplash bawaan yang diubah, jadi gambar yang sudah
    // diganti admin tetap aman.
    const SEED_IMAGE_UPDATES = [
      ['persiapan-pemetaan-60000-titik-tanam-batu-busuak-pauh-padang', '/foto/berita-fth-lereng-guo.jpg'],
      ['kerapuhan-hulu-sungai-padang-mengapa-batu-busuak-jadi-fokus', '/foto/berita-bendung-batu-busuk.jpg'],
      ['kolaborasi-pemuda-kuranji-dan-pauh-siapkan-pembibitan-pohon-endemik', '/foto/berita-penanaman-batang-kuranji.jpg'],
    ];
    for (const [slug, gambarUrl] of SEED_IMAGE_UPDATES) {
      await pool.query(
        "UPDATE berita SET gambar_url = ? WHERE slug = ? AND gambar_url LIKE 'https://images.unsplash.com/%'",
        [gambarUrl, slug]
      );
    }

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

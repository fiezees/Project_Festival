const express = require('express');
const pool = require('../db');

const router = express.Router();

// Ringkasan untuk beranda dan peta: jumlah titik tanam yang sudah terdata, per kawasan.
// Guo 1 dan Guo 2 dihitung sebagai satu kawasan Guo.
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM titik_tanam) AS total,
        (SELECT COUNT(*) FROM titik_tanam WHERE lokasi_id = 'guo' OR lokasi_id LIKE 'guo-%') AS guo,
        (SELECT COUNT(*) FROM titik_tanam WHERE lokasi_id = 'batu-busuak' OR lokasi_id LIKE 'batu-busuak-%') AS batu_busuak,
        (SELECT COUNT(DISTINCT jenis_pohon) FROM titik_tanam) AS jumlah_jenis,
        (SELECT COUNT(DISTINCT tim_id) FROM titik_tanam WHERE tim_id IS NOT NULL) AS jumlah_tim,
        (SELECT COALESCE(SUM(luas_ha), 0) FROM batas_wilayah) AS luas_ha
    `);

    const row = rows[0];
    res.json({
      total: Number(row.total),
      per_kawasan: { guo: Number(row.guo), 'batu-busuak': Number(row.batu_busuak) },
      jumlah_jenis: Number(row.jumlah_jenis),
      jumlah_tim: Number(row.jumlah_tim),
      luas_ha: Number(row.luas_ha),
    });
  } catch (error) {
    console.error('GET /api/stats failed:', error);
    res.status(500).json({ error: 'Gagal mengambil statistik' });
  }
});

module.exports = router;

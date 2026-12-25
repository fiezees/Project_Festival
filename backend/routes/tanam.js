const express = require('express');
const pool = require('../db');

const router = express.Router();

// Peta publik: semua titik yang dicatat tim langsung tayang (tanpa verifikasi admin).
router.get('/', async (req, res) => {
  const species = typeof req.query.jenis === 'string' ? req.query.jenis.trim().slice(0, 80) : '';

  try {
    const [rows] = await pool.query(`
      SELECT id, nama_peserta, lokasi_id, lokasi_nama, jenis_pohon,
        umur_tanam_bulan, jangka_hidup_tahun, foto_before_url,
        foto_after_url, akurasi_gps_m, dicatat_pada, created_at, kode_pohon,
        ST_AsGeoJSON(geom) AS geom_json
      FROM titik_tanam
      ${species ? 'WHERE jenis_pohon = ?' : ''}
      ORDER BY id
    `, species ? [species] : []);

    const features = rows.map((row) => ({
      type: 'Feature',
      geometry: typeof row.geom_json === 'string' ? JSON.parse(row.geom_json) : row.geom_json,
      properties: {
        id: row.id,
        // ID pohon dari kartu laminasi di lapangan (null untuk titik lama).
        kode_pohon: row.kode_pohon || null,
        nama_peserta: row.nama_peserta,
        lokasi_id: row.lokasi_id,
        lokasi_nama: row.lokasi_nama,
        jenis_pohon: row.jenis_pohon,
        umur_tanam_bulan: row.umur_tanam_bulan,
        jangka_hidup_tahun: row.jangka_hidup_tahun,
        foto_before_url: row.foto_before_url,
        foto_after_url: row.foto_after_url,
        // Ketelitian GPS saat titik dicatat (meter). null = koordinat diisi manual.
        akurasi_gps_m: row.akurasi_gps_m == null ? null : Number(row.akurasi_gps_m),
        dicatat_pada: row.dicatat_pada || row.created_at,
      },
    }));

    res.json({ type: 'FeatureCollection', features });
  } catch (error) {
    console.error('GET /api/tanam failed:', error);
    res.status(500).json({ error: 'Gagal mengambil data titik tanam' });
  }
});

module.exports = { router };

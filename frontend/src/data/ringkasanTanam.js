import { useEffect, useState } from 'react';
import { getStats, getTanam } from '../services/api';

// Beranda memakai statistik dan titik tanam di dua bagian sekaligus; satu permintaan cukup.
let janjiStats = null;
let janjiTitik = null;

function ambilStats() {
  if (!janjiStats) {
    janjiStats = getStats().catch(() => {
      janjiStats = null;
      return null;
    });
  }
  return janjiStats;
}

function ambilTitik() {
  if (!janjiTitik) {
    janjiTitik = getTanam()
      .then((res) =>
        (res?.features || [])
          .filter((f) => f?.geometry?.type === 'Point')
          .map((f) => ({
            id: f.properties.id,
            lat: f.geometry.coordinates[1],
            lng: f.geometry.coordinates[0],
            lokasiId: String(f.properties.lokasi_id || ''),
            jenis: f.properties.jenis_pohon,
          }))
      )
      .catch(() => {
        janjiTitik = null;
        return [];
      });
  }
  return janjiTitik;
}

/** { stats, titik, siap }. stats null bila API tidak terjangkau. */
export function useRingkasanTanam({ denganTitik = false } = {}) {
  const [data, setData] = useState({ stats: null, titik: [], siap: false });

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilStats(), denganTitik ? ambilTitik() : Promise.resolve([])]).then(([stats, titik]) => {
      if (aktif) setData({ stats, titik, siap: true });
    });
    return () => {
      aktif = false;
    };
  }, [denganTitik]);

  return data;
}

export const formatAngka = (n) => Number(n || 0).toLocaleString('id-ID');

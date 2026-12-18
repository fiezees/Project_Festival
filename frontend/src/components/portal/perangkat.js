// Pembungkus untuk public/perangkat.js. Skrip itu ditulis terpisah (ES5) supaya halaman Cek HP
// dan browser lama ikut memakainya, jadi isi panduannya hanya ada di satu tempat.

const skrip = () => (typeof window !== 'undefined' ? window.FTHPerangkat : null);

export const infoPerangkat = () => skrip()?.kenali() ?? null;

export function panduanLokasi(kode, opsi) {
  const s = skrip();
  if (s) return s.panduan(kode, opsi);
  return {
    judul: 'Lokasi tidak bisa dibaca',
    isi: 'Buka galapagos.id/cek-hp untuk memeriksa HP ini.',
    langkah: [],
    tombol: [],
  };
}

export function salinTeks(teks) {
  const s = skrip();
  if (s) return new Promise((resolve) => s.salin(teks, resolve));
  return navigator.clipboard?.writeText(teks).then(() => true, () => false) ?? Promise.resolve(false);
}

/** Izin lokasi situs: 'granted' | 'prompt' | 'denied', atau null bila browser tidak memberi tahu. */
export async function statusIzinLokasi() {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state;
  } catch {
    return null;
  }
}

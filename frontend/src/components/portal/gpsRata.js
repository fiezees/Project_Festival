/**
 * Rata-rata beberapa bacaan GPS saat tim berdiri diam di samping pohon.
 * Setiap bacaan melompat-lompat beberapa meter secara acak; rata-ratanya lebih dekat ke titik asli.
 *
 * Hanya bacaan yang hampir setara dengan bacaan terbaik yang dipakai, jadi bacaan awal yang masih
 * kasar (±30 m, dsb.) otomatis tersingkir begitu GPS menangkap lebih banyak satelit.
 * Bobotnya 1/akurasi², sehingga bacaan yang lebih teliti lebih menentukan.
 */
export const BATAS_SAMPEL = 60;

export function rataRataBacaan(sampel) {
  if (sampel.length === 0) return null;
  const terbaik = Math.min(...sampel.map((s) => s.akurasi));
  const batas = terbaik * 1.5 + 2;
  const dipakai = sampel.filter((s) => s.akurasi <= batas);

  let bobot = 0;
  let lat = 0;
  let lng = 0;
  for (const s of dipakai) {
    const w = 1 / Math.max(s.akurasi, 1) ** 2;
    bobot += w;
    lat += s.latitude * w;
    lng += s.longitude * w;
  }
  return { latitude: lat / bobot, longitude: lng / bobot, terbaik, jumlah: dipakai.length };
}

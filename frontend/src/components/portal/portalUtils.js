export const formatPointCode = (id) => `TP-${String(id).padStart(3, '0')}`;

const jam = (value) =>
  new Date(value).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

/** Kode resmi baru ada setelah titik sampai di server; sebelum itu titik dikenali dari jam pencatatannya. */
export const pointLabel = (pt) => (pt.lokal ? `pukul ${jam(pt.dicatat_pada)}` : formatPointCode(pt.id));

/**
 * Kawasan tanam di Portal Tim. Guo dibagi dua blok hanya untuk pencatatan titik;
 * di situs publik keduanya tampil sebagai satu kawasan Guo.
 */
export const LOKASI_OPTIONS = [
  { id: 'guo-1', nama: 'Guo 1, Kuranji' },
  { id: 'guo-2', nama: 'Guo 2, Kuranji' },
  { id: 'batu-busuak', nama: 'Batu Busuak, Lambung Bukit' },
];

/**
 * Jenis tanaman Festival Tanam Hulu dan perkiraan umur hidupnya (tahun), dipakai untuk mengisi
 * "Estimasi hidup" otomatis. Angkanya perkiraan dari sumber terbuka, bukan batas pasti:
 *  - Alpukat 80: UF/IFAS mencatat pohon alpukat berumur sedikitnya 80 tahun.
 *  - Durian 100: umurnya disebut mencapai puluhan hingga ratusan tahun.
 *  - Matoa 50: tidak ada angka umur terbit; pohon 30 tahun baru setinggi ±23 m dari tinggi maksimal 40–50 m.
 *  - Jengkol 30: masih dipanen hingga pohon berumur 30 tahun atau lebih (RRI).
 *  - Bayur 50: tidak ada angka umur terbit; pohon hutan cepat tumbuh hingga 45 m (PROSEA).
 *  - Petai 25: tetap produktif 20–25 tahun (seminar UNS).
 *  - Vetiver 40: rumpun tercatat bertahan lebih dari 40 tahun (Truong & Creighton 1994).
 *  - Bambu 50: rumpun umumnya bertahan 50 tahun atau lebih sampai berbunga massal.
 */
export const JENIS_TANAMAN = [
  { nama: 'Alpukat (Persea americana)', hidup: 80, dasar: 'Pohon alpukat tercatat hidup sedikitnya 80 tahun.' },
  { nama: 'Durian (Durio zibethinus)', hidup: 100, dasar: 'Pohon durian bisa hidup puluhan hingga ratusan tahun.' },
  { nama: 'Matoa (Pometia pinnata)', hidup: 50, dasar: 'Perkiraan. Belum ada angka umur matoa yang diterbitkan.' },
  { nama: 'Jengkol (Archidendron pauciflorum)', hidup: 30, dasar: 'Jengkol masih dipanen hingga umur 30 tahun atau lebih.' },
  { nama: 'Bayur (Pterospermum javanicum)', hidup: 50, dasar: 'Perkiraan. Belum ada angka umur bayur yang diterbitkan.' },
  { nama: 'Petai (Parkia speciosa)', hidup: 25, dasar: 'Petai tetap berbuah sekitar 20–25 tahun.' },
  { nama: 'Vetiver (Chrysopogon zizanioides)', hidup: 40, dasar: 'Rumpun vetiver tercatat bertahan lebih dari 40 tahun.' },
  { nama: 'Bambu (Bambusoideae)', hidup: 50, dasar: 'Rumpun bambu umumnya bertahan 50 tahun atau lebih.' },
];

export const POHON_OPTIONS = JENIS_TANAMAN.map((j) => j.nama);

export const jenisTanaman = (nama) => JENIS_TANAMAN.find((j) => j.nama === nama) || null;

/** Label status yang dilihat tim. Status lain dari server dianggap menunggu. */
export const STATUS_LABELS = {
  approved: 'Tayang di peta',
  pending: 'Menunggu verifikasi',
  rejected: 'Perlu revisi',
};

export const statusOf = (pt) => pt.lokal ? 'lokal' : (STATUS_LABELS[pt.status_verifikasi] ? pt.status_verifikasi : 'pending');

/** Titik yang pernah diperbarui dan sedang menunggu dicek ulang panitia. */
export const isReverification = (pt) => statusOf(pt) === 'pending' && Boolean(pt.updated_at);

/** "Durian (Durio zibethinus)" → { nama: 'Durian', latin: 'Durio zibethinus' } */
export function splitSpecies(jenis = '') {
  const match = jenis.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  return match ? { nama: match[1], latin: match[2] } : { nama: jenis || 'Tanpa nama', latin: '' };
}

export function formatDateTime(value) {
  const tanggal = formatDate(value);
  return tanggal && `${tanggal}, ${jam(value)}`;
}

export function formatDate(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

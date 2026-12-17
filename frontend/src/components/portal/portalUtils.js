export const formatPointCode = (id) => `TP-${String(id).padStart(3, '0')}`;

const jam = (value) =>
  new Date(value).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

/** Kode resmi baru ada setelah titik sampai di server; sebelum itu titik dikenali dari jam pencatatannya. */
export const pointLabel = (pt) => (pt.lokal ? `pukul ${jam(pt.dicatat_pada)}` : formatPointCode(pt.id));

export const LOKASI_OPTIONS = [
  { id: 'batu-busuak', nama: 'Batu Busuak, Pauh' },
  { id: 'lambung-bukit', nama: 'Lambung Bukit, Pauh' },
  { id: 'gunung-nago', nama: 'Gunung Nago, Pauh' },
  { id: 'gunung-sarik', nama: 'Gunung Sarik, Kuranji' },
];

export const POHON_OPTIONS = [
  'Trembesi (Albizia saman)',
  'Mahoni (Swietenia mahagoni)',
  'Beringin (Ficus benjamina)',
  'Gaharu (Aquilaria malaccensis)',
  'Ketapang Kencana (Terminalia mantaly)',
  'Pohon Asli DAS Lokal',
];

/** Label status yang dilihat tim. Status lain dari server dianggap menunggu. */
export const STATUS_LABELS = {
  approved: 'Tayang di peta',
  pending: 'Menunggu verifikasi',
  rejected: 'Perlu revisi',
};

export const statusOf = (pt) => pt.lokal ? 'lokal' : (STATUS_LABELS[pt.status_verifikasi] ? pt.status_verifikasi : 'pending');

/** Titik yang pernah diperbarui dan sedang menunggu dicek ulang panitia. */
export const isReverification = (pt) => statusOf(pt) === 'pending' && Boolean(pt.updated_at);

/** "Trembesi (Albizia saman)" → { nama: 'Trembesi', latin: 'Albizia saman' } */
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

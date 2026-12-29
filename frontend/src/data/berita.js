import { getAssetUrl } from '../services/api';

// Kategori Berita & Kabar mengikuti tahapan timeline, ditambah unggahan Instagram.
// Urutan di sini = urutan tampil. Samakan dengan backend/data/beritaAwal.js.
export const KATEGORI_BERITA = [
  { nama: 'Peluncuran Festival', tahap: 1, warna: '#063F35' },
  { nama: 'Koordinasi & Audiensi', tahap: 2, warna: '#0B5D4B' },
  { nama: 'Workshop Teknis', tahap: 3, warna: '#2E8068' },
  { nama: 'Sosialisasi & Pendaftaran', tahap: 4, warna: '#3F7D5C' },
  { nama: 'Pembekalan Peminat', tahap: 5, warna: '#5B7F2A' },
  { nama: 'Aksi Tanam', tahap: 6, warna: '#A8650F' },
  { nama: 'Perawatan & Pemantauan', tahap: 7, warna: '#2C5F7C' },
  { nama: 'Insentif Tanaman', tahap: 8, warna: '#7A4E00' },
  { nama: 'Feed Instagram', tahap: null, warna: '#B4305E' },
];

const URUTAN = new Map(KATEGORI_BERITA.map((k, i) => [k.nama, i]));

export function warnaKategori(nama) {
  return KATEGORI_BERITA.find((k) => k.nama === nama)?.warna || '#063F35';
}

export function labelKategori(nama) {
  const k = KATEGORI_BERITA.find((x) => x.nama === nama);
  return k?.tahap ? `Tahap ${k.tahap} · ${k.nama}` : nama;
}

// Urutkan nama kategori dari API mengikuti urutan timeline; kategori lain di belakang.
export function urutkanKategori(namaList) {
  return [...new Set(namaList)].sort((a, b) => (URUTAN.get(a) ?? 99) - (URUTAN.get(b) ?? 99));
}

export const FOTO_CADANGAN =
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80';

function tanggal(nilai) {
  if (!nilai) return '';
  const d = new Date(String(nilai).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Ubah baris berita dari API menjadi bentuk yang dipakai tampilan.
export function formatBerita(item, gambarCadangan) {
  const sumberUrl = item.sumber_url || '';
  return {
    id: item.id,
    slug: item.slug,
    title: item.judul,
    category: item.kategori,
    date: tanggal(item.published_at) || tanggal(item.created_at),
    author: item.penulis,
    summary: item.ringkasan,
    content: item.konten || item.ringkasan,
    image: getAssetUrl(item.gambar_url) || gambarCadangan || FOTO_CADANGAN,
    readTime: item.waktu_baca || '3 menit',
    viewsCount: item.views_count || 0,
    isFeatured: Boolean(item.is_featured),
    sumberUrl,
    sumberNama: item.sumber_nama || (sumberUrl ? namaDomain(sumberUrl) : ''),
    eksternal: Boolean(sumberUrl),
    jumlahKomentar: Number(item.jumlah_komentar) || 0,
  };
}

export function namaDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// onError untuk <img>: ganti ke foto cadangan sekali saja.
export function fotoGagal(e) {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FOTO_CADANGAN;
}

// Berita yang sumbernya unggahan Instagram.
export const dariInstagram = (article) => /instagram\.com\//i.test(article?.sumberUrl || '');

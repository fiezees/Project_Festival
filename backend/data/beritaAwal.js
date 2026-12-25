// Kategori Berita & Kabar mengikuti tahapan timeline Festival Tanam Hulu, ditambah satu kategori
// untuk unggahan dari Instagram. Urutan di sini = urutan tampil di situs.
// Ubah juga frontend/src/data/berita.js bila nama kategori diganti.
const KATEGORI_BERITA = [
  ['Peluncuran Festival', 'peluncuran-festival', 'Tahap 1 · 9 September 2026', '#063F35'],
  ['Koordinasi & Audiensi', 'koordinasi-audiensi', 'Tahap 2 · 9–23 September 2026', '#0B5D4B'],
  ['Workshop Teknis', 'workshop-teknis', 'Tahap 3 · 5 Oktober 2026', '#2E8068'],
  ['Sosialisasi & Pendaftaran', 'sosialisasi-pendaftaran', 'Tahap 4 · 10–24 Oktober 2026', '#3F7D5C'],
  ['Pembekalan Peminat', 'pembekalan-peminat', 'Tahap 5 · 26 November 2026', '#5B7F2A'],
  ['Aksi Tanam', 'aksi-tanam', 'Tahap 6 · 14–31 Desember 2026', '#A8650F'],
  ['Perawatan & Pemantauan', 'perawatan-pemantauan', 'Tahap 7 · 1 Januari – 31 Maret 2027', '#2C5F7C'],
  ['Insentif Tanaman', 'insentif-tanaman', 'Tahap 8 · April 2027', '#7A4E00'],
  ['Feed Instagram', 'feed-instagram', 'Unggahan dari akun Instagram Galapagos dan Festival Tanam Hulu', '#B4305E'],
];

// Kategori lama yang generik. Dihapus bila tidak ada lagi berita yang memakainya.
const KATEGORI_LAMA = ['Persiapan', 'Edukasi', 'Pengumuman', 'Konservasi', 'Inovasi', 'Komunitas', 'Umum'];

// Artikel contoh dari awal pembuatan situs. Diganti dengan berita asli dari media.
const SLUG_CONTOH = [
  'persiapan-pemetaan-60000-titik-tanam-batu-busuak-pauh-padang',
  'kerapuhan-hulu-sungai-padang-mengapa-batu-busuak-jadi-fokus',
  'kolaborasi-pemuda-kuranji-dan-pauh-siapkan-pembibitan-pohon-endemik',
];

// Berita asli yang sudah terbit di media. Kartunya membuka artikel aslinya (sumber_url);
// ringkasan dan isi di sini ditulis ulang singkat, bukan salinan artikel.
const BERITA_AWAL = [
  {
    slug: 'pemko-padang-penanaman-perdana-festival-tanam-hulu-guo',
    judul: 'Tekan Risiko Bencana, Fadly Amran Dorong Penguatan Green Infrastructure Melalui Festival Tanam Hulu',
    ringkasan:
      'Wali Kota Padang Fadly Amran menghadiri penanaman perdana Festival Tanam Hulu di Guo, Kelurahan Kuranji, dan menekankan pentingnya infrastruktur hijau untuk menekan risiko banjir di hilir.',
    konten:
      'Penanaman perdana Festival Tanam Hulu digelar Rabu, 9 September 2026, di kawasan Guo, Kelurahan Kuranji. Wali Kota Padang Fadly Amran menilai pemulihan tutupan hutan di hulu DAS Batang Kuranji penting untuk menekan banjir dan banjir bandang di hilir, dengan Guo dan Lambung Bukit sebagai titik rawan.\n\nAcara ditutup dengan penandatanganan Kesepakatan Bersama antara Pemerintah Kota Padang dan Yayasan Galapagos Indonesia Lestari, serta Perjanjian Kerja Sama dengan Dinas Pertanian Kota Padang tentang pemanfaatan kawasan Tahura Dr. Mohammad Hatta.',
    gambar_url: '/foto/berita-pemko-penanaman-perdana-guo.jpg',
    sumber_url: 'https://padang.go.id/berita/tekan-risiko-bencana-fadly-amran-dorong-penguatan-green-infrastructure-melalui-festival-tanam-hulu',
    sumber_nama: 'Pemerintah Kota Padang',
    kategori: 'Peluncuran Festival',
    penulis: 'IKP Diskominfo Kota Padang',
    waktu_baca: '3 menit',
    is_featured: 0,
    published_at: '2026-09-10 08:00:00',
  },
  {
    slug: 'gemamedianet-fgd-festival-tanam-hulu-pedoman-restorasi',
    judul: 'Yayasan Galapagos Lestari Indonesia Gelar FGD Festival Tanam Hulu, Rumuskan Pedoman Restorasi DAS Batang Kuranji Selamatkan Kota Padang',
    ringkasan:
      'FGD pada 5 Oktober 2026 di Padang merumuskan pedoman edukasi dan kompetisi, peta kawasan tanam yang disepakati, serta rekomendasi teknis restorasi DAS Batang Kuranji.',
    konten:
      'Yayasan Galapagos Lestari Indonesia menggelar diskusi kelompok terarah (FGD) pada Senin, 5 Oktober 2026, di Padang. Pertemuan ini menyusun pedoman pelaksanaan klaster edukasi dan kompetisi Festival Tanam Hulu, peta kawasan tanam yang disepakati bersama, rekomendasi teknis restorasi, serta sistem penilaian.\n\nPesertanya berasal dari pemerintah daerah, BUMN, akademisi, Forum DAS, tokoh masyarakat, Walhi Sumbar, WRI Indonesia, KKI Warsi, KPA Bias, dan kelompok tani.',
    gambar_url: '/foto/berita-fgd-workshop-teknis.jpg',
    sumber_url: 'https://www.gemamedianet.com/2026/10/yayasan-galapagos-lestari-indonesia.html',
    sumber_nama: 'GemaMedianet',
    kategori: 'Workshop Teknis',
    penulis: 'Marzuki RH',
    waktu_baca: '4 menit',
    is_featured: 0,
    published_at: '2026-10-06 08:00:00',
  },
  {
    slug: 'antara-festival-tanam-hulu-insentif-pohon-hidup',
    judul: 'Pulihkan DAS Batang Kuranji, Festival Tanam Hulu Terapkan Insentif Pohon Hidup',
    ringkasan:
      'Insentif Festival Tanam Hulu diberikan berdasarkan jumlah pohon yang terverifikasi hidup. Pada pembekalan 28 November 2026 di Aula Kantor Camat Pauh, 19 peserta dari Kuranji dan Pauh menyelesaikan dokumen Usulan Minat.',
    konten:
      'Festival Tanam Hulu 2026 memberi insentif kepada kelompok berdasarkan jumlah pohon yang terverifikasi hidup di akhir kegiatan, bukan lewat kompetisi memilih kelompok terbaik. Lebih dari separuh DAS Batang Kuranji tercatat berstatus lahan agak kritis.\n\nDalam pembekalan Sabtu, 28 November 2026, di Aula Kantor Camat Pauh, 19 peserta dari kelompok masyarakat Kuranji dan Pauh menyelesaikan dokumen Usulan Minat: sketsa lahan beserta kemiringannya dan daftar tanaman. Verifikasi pohon hidup dijadwalkan April 2027, dan penyerahan insentif pada 26 April 2027.',
    gambar_url: '/foto/berita-antara-pembekalan-pauh.jpg',
    sumber_url: 'https://sumbar.antaranews.com/berita/792895/pulihkan-das-batang-kuranji-festival-tanam-hulu-terapkan-insentif-pohon-hidup',
    sumber_nama: 'ANTARA Sumbar',
    kategori: 'Pembekalan Peminat',
    penulis: 'ANTARA Sumbar',
    waktu_baca: '4 menit',
    is_featured: 1,
    published_at: '2026-11-30 19:29:00',
  },
  {
    slug: 'sumbarbisnis-warga-hulu-batang-kuranji-insentif-pohon-tumbuh',
    judul: 'Warga Hulu Batang Kuranji Terima Insentif, Fokus pada Pohon yang Tumbuh',
    ringkasan:
      'Kelompok perempuan dari Batu Busuk ikut menyusun Usulan Minat. Panitia menegaskan insentif diberikan per pohon yang bertahan hidup, dengan penyerahan pada Alek Nagari 26 April 2027.',
    konten:
      'Sembilan perempuan dari kelompok Perempuan Batu Busuk Bangkit dan Pokdakan Bioflok Berkah Mandiri menyelesaikan Usulan Minat pada pembekalan 28 November 2026. Ketua Umum Yayasan Galapagos Indonesia Lestari, Hendra Amriz, menegaskan festival ini bukan seremonial: insentif dihitung per pohon yang bertahan hidup.\n\nKelompok Batu Busuk mengusulkan bibit dari masyarakat setempat agar hasilnya berkelanjutan. Pohon yang ditanam diverifikasi setelah empat bulan perawatan, dan insentif diserahkan pada Alek Nagari, 26 April 2027.',
    gambar_url: '/foto/berita-sumbarbisnis-usulan-minat.jpg',
    sumber_url: 'https://sumbarbisnis.com/warga-hulu-batang-kuranji-terima-insentif-fokus-pada-pohon-yang-tumbuh/',
    sumber_nama: 'Sumbarbisnis.com',
    kategori: 'Pembekalan Peminat',
    penulis: 'Giska Marshanda',
    waktu_baca: '3 menit',
    is_featured: 0,
    published_at: '2026-12-01 17:09:00',
  },
];

module.exports = { KATEGORI_BERITA, KATEGORI_LAMA, SLUG_CONTOH, BERITA_AWAL };

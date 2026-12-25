import { FOTO } from './fotoSementara';

export const FESTIVAL_INFO = {
  title: "Festival Tanam Hulu",
  subtitle: "Gerakan Konservasi Hulu Sungai & Penghijauan Berkelanjutan Padang 2026",
  tagline: "Menanam Masa Depan, Menjaga Air Mata Kita di Hulu",
  startDate: "9 September 2026",
  locationOverview: "Kecamatan Pauh & Kecamatan Kuranji, Kota Padang, Sumatera Barat"
};

// Dua kawasan aksi tanam hulu. Guo dibagi lagi menjadi Guo 1 dan Guo 2 hanya di Portal Tim
// (saat tim mencatat titik); di situs publik keduanya satu kawasan "Guo".
export const LOCATIONS_DATA = [
  {
    id: "guo",
    name: "Guo",
    kelurahan: "Kuranji",
    kecamatan: "Kuranji",
    city: "Kota Padang",
    // Perkiraan: Jalan Guo, Kuranji. Ganti dengan titik tengah lahan tanam bila sudah dipetakan.
    coordinates: [-0.87936, 100.42284],
    description: "Kampung di Kelurahan Kuranji, Kecamatan Kuranji, di hulu DAS Batang Kuranji. Lokasi penanaman perdana Festival Tanam Hulu pada 9 September 2026.",
    disaster2025: {
      summary: "Banjir bandang Kamis malam, 27 November 2025, merusak sekitar 17 rumah warga di Kampung Guo, Kelurahan Kuranji.",
      sourceLabel: "tirto.id, November 2025",
      sourceUrl: "https://tirto.id/masjid-taqwa-guo-tetap-kokoh-meski-diterjang-banjir-di-padang-hnEm"
    },
    image: FOTO.guo.src,
    imageAlt: FOTO.guo.alt,
    imageCredit: FOTO.guo.credit,
    // Pusatkan potongan ke hutan hulu di latar depan, bukan ke kota di kejauhan.
    imagePosition: "center 72%",
    badgeColor: "teal"
  },
  {
    id: "batu-busuak",
    name: "Batu Busuak",
    kelurahan: "Lambung Bukit",
    kecamatan: "Pauh",
    city: "Kota Padang",
    coordinates: [-0.9085, 100.4532],
    description: "Kampung di Kelurahan Lambung Bukit, Kecamatan Pauh, di kaki Bukit Barisan. Sungainya berhulu di hutan perbukitan dan kerap dilanda banjir bandang.",
    disaster2025: {
      summary: "Data khusus banjir Batu Busuak (Pauh), 25 November 2025: 327 jiwa (110 KK) terdampak; 172 jiwa (77 KK) mengungsi; dua rumah hanyut.",
      sourceLabel: "ANTARA Sumbar, 26 Nov 2025",
      sourceUrl: "https://sumbar.antaranews.com/berita/729125/setelah-relawan-pt-semen-padang-kirim-bantuan-untuk-dapur-umum-korban-banjir-batu-busuak"
    },
    image: FOTO.batuBusuak.src,
    imageAlt: FOTO.batuBusuak.alt,
    imageCredit: FOTO.batuBusuak.credit,
    badgeColor: "emerald"
  }
];

// Delapan tahap Festival Tanam Hulu. Status (selesai / berlangsung / mendatang) dihitung
// dari tanggal hari ini, jadi tidak perlu diubah manual. `kategori` = kategori Berita & Kabar
// tempat dokumentasi tahap itu dikumpulkan; `laporan` = kode laporan kegiatan (MSR).
export const TIMELINE_DATA = [
  {
    step: 1,
    title: "Peluncuran Festival Tanam Hulu",
    date: "9 September 2026",
    mulai: "2026-09-09",
    selesai: "2026-09-09",
    laporan: "MSR-1",
    kategori: "Peluncuran Festival",
    description: "Pembukaan festival sekaligus penanaman perdana di Guo, Kuranji, bersama Pemerintah Kota Padang dan para mitra.",
    icon: "Flag"
  },
  {
    step: 2,
    title: "Koordinasi dan Audiensi Multi Pihak",
    date: "9 – 23 September 2026",
    mulai: "2026-09-09",
    selesai: "2026-09-23",
    laporan: "MSR-2",
    kategori: "Koordinasi & Audiensi",
    description: "Bertemu pemerintah, kelurahan, tokoh masyarakat, dan mitra untuk menyamakan rencana, izin lahan, dan pembagian peran.",
    icon: "Users"
  },
  {
    step: 3,
    title: "Workshop Persiapan Teknis",
    date: "5 Oktober 2026",
    mulai: "2026-10-05",
    selesai: "2026-10-05",
    laporan: "MSR-3",
    kategori: "Workshop Teknis",
    description: "Diskusi bersama pakar dan para pihak untuk menyusun pedoman, peta kawasan tanam, dan cara penilaian tanaman.",
    icon: "ClipboardList"
  },
  {
    step: 4,
    title: "Sosialisasi Aksi Tanam dan Pendaftaran Peminat",
    date: "10 – 24 Oktober 2026",
    mulai: "2026-10-10",
    selesai: "2026-10-24",
    laporan: null,
    kategori: "Sosialisasi & Pendaftaran",
    description: "Mengenalkan aksi tanam ke warga dan kelompok di Kuranji dan Pauh, lalu membuka pendaftaran bagi yang berminat ikut menanam.",
    icon: "Megaphone"
  },
  {
    step: 5,
    title: "Pembekalan Peminat Aksi Tanam",
    date: "26 November 2026",
    mulai: "2026-11-26",
    selesai: "2026-11-26",
    laporan: "MSR-4",
    kategori: "Pembekalan Peminat",
    description: "Peserta dibekali cara menanam, menyusun Usulan Minat (sketsa lahan dan daftar tanaman), serta mencatat titik tanam lewat ponsel.",
    icon: "GraduationCap"
  },
  {
    step: 6,
    title: "Aksi Tanam Hulu DAS Batang Kuranji",
    date: "14 – 31 Desember 2026",
    mulai: "2026-12-14",
    selesai: "2026-12-31",
    laporan: null,
    kategori: "Aksi Tanam",
    description: "Kelompok menanam di Guo dan Batu Busuak. Setiap pohon dicatat koordinat dan fotonya, lalu langsung tampil di peta.",
    icon: "Sprout"
  },
  {
    step: 7,
    title: "Perawatan dan Pemantauan Tanaman",
    date: "1 Januari – 31 Maret 2027",
    mulai: "2027-01-01",
    selesai: "2027-03-31",
    laporan: null,
    kategori: "Perawatan & Pemantauan",
    description: "Kelompok merawat tanaman selama tiga bulan. Kondisi tanaman dipantau berkala lewat titik yang tercatat di peta.",
    icon: "MapPin"
  },
  {
    step: 8,
    title: "Pemberian Insentif Tanaman Berpotensi Tumbuh",
    date: "April 2027",
    mulai: "2027-04-01",
    selesai: "2027-04-30",
    laporan: null,
    kategori: "Insentif Tanaman",
    description: "Tanaman diverifikasi, lalu insentif diberikan kepada kelompok sesuai jumlah pohon yang hidup dan berpotensi tumbuh.",
    icon: "Award"
  }
];

// "selesai" | "berlangsung" | "mendatang", berdasarkan tanggal hari ini (waktu setempat).
export function statusTahap(tahap, hariIni = new Date()) {
  const y = hariIni.getFullYear();
  const m = String(hariIni.getMonth() + 1).padStart(2, "0");
  const d = String(hariIni.getDate()).padStart(2, "0");
  const kini = `${y}-${m}-${d}`;
  if (kini > tahap.selesai) return "selesai";
  if (kini >= tahap.mulai) return "berlangsung";
  return "mendatang";
}

// Cadangan bila API berita tidak bisa dihubungi. Isinya sama dengan backend/data/beritaAwal.js.
export const NEWS_DATA = [
  {
    id: "antara-festival-tanam-hulu-insentif-pohon-hidup",
    slug: "antara-festival-tanam-hulu-insentif-pohon-hidup",
    title: "Pulihkan DAS Batang Kuranji, Festival Tanam Hulu Terapkan Insentif Pohon Hidup",
    category: "Pembekalan Peminat",
    date: "30 November 2026",
    author: "ANTARA Sumbar",
    summary: "Insentif Festival Tanam Hulu diberikan berdasarkan jumlah pohon yang terverifikasi hidup. Pada pembekalan 28 November 2026 di Aula Kantor Camat Pauh, 19 peserta dari Kuranji dan Pauh menyelesaikan dokumen Usulan Minat.",
    content: "",
    image: "/foto/berita-antara-pembekalan-pauh.jpg",
    readTime: "4 menit",
    isFeatured: true,
    sumberUrl: "https://sumbar.antaranews.com/berita/792895/pulihkan-das-batang-kuranji-festival-tanam-hulu-terapkan-insentif-pohon-hidup",
    sumberNama: "ANTARA Sumbar",
    eksternal: true
  },
  {
    id: "sumbarbisnis-warga-hulu-batang-kuranji-insentif-pohon-tumbuh",
    slug: "sumbarbisnis-warga-hulu-batang-kuranji-insentif-pohon-tumbuh",
    title: "Warga Hulu Batang Kuranji Terima Insentif, Fokus pada Pohon yang Tumbuh",
    category: "Pembekalan Peminat",
    date: "1 Desember 2026",
    author: "Giska Marshanda",
    summary: "Kelompok perempuan dari Batu Busuk ikut menyusun Usulan Minat. Panitia menegaskan insentif diberikan per pohon yang bertahan hidup, dengan penyerahan pada Alek Nagari 26 April 2027.",
    content: "",
    image: "/foto/berita-sumbarbisnis-usulan-minat.jpg",
    readTime: "3 menit",
    isFeatured: false,
    sumberUrl: "https://sumbarbisnis.com/warga-hulu-batang-kuranji-terima-insentif-fokus-pada-pohon-yang-tumbuh/",
    sumberNama: "Sumbarbisnis.com",
    eksternal: true
  },
  {
    id: "gemamedianet-fgd-festival-tanam-hulu-pedoman-restorasi",
    slug: "gemamedianet-fgd-festival-tanam-hulu-pedoman-restorasi",
    title: "Yayasan Galapagos Lestari Indonesia Gelar FGD Festival Tanam Hulu, Rumuskan Pedoman Restorasi DAS Batang Kuranji Selamatkan Kota Padang",
    category: "Workshop Teknis",
    date: "6 Oktober 2026",
    author: "Marzuki RH",
    summary: "FGD pada 5 Oktober 2026 di Padang merumuskan pedoman edukasi dan kompetisi, peta kawasan tanam yang disepakati, serta rekomendasi teknis restorasi DAS Batang Kuranji.",
    content: "",
    image: "/foto/berita-fgd-workshop-teknis.jpg",
    readTime: "4 menit",
    isFeatured: false,
    sumberUrl: "https://www.gemamedianet.com/2026/10/yayasan-galapagos-lestari-indonesia.html",
    sumberNama: "GemaMedianet",
    eksternal: true
  },
  {
    id: "pemko-padang-penanaman-perdana-festival-tanam-hulu-guo",
    slug: "pemko-padang-penanaman-perdana-festival-tanam-hulu-guo",
    title: "Tekan Risiko Bencana, Fadly Amran Dorong Penguatan Green Infrastructure Melalui Festival Tanam Hulu",
    category: "Peluncuran Festival",
    date: "10 September 2026",
    author: "IKP Diskominfo Kota Padang",
    summary: "Wali Kota Padang Fadly Amran menghadiri penanaman perdana Festival Tanam Hulu di Guo, Kelurahan Kuranji, dan menekankan pentingnya infrastruktur hijau untuk menekan risiko banjir di hilir.",
    content: "",
    image: "/foto/berita-pemko-penanaman-perdana-guo.jpg",
    readTime: "3 menit",
    isFeatured: false,
    sumberUrl: "https://padang.go.id/berita/tekan-risiko-bencana-fadly-amran-dorong-penguatan-green-infrastructure-melalui-festival-tanam-hulu",
    sumberNama: "Pemerintah Kota Padang",
    eksternal: true
  }
];

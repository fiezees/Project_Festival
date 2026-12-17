import { FOTO } from './fotoSementara';

export const FESTIVAL_INFO = {
  title: "Festival Tanam Hulu",
  subtitle: "Gerakan Konservasi Hulu Sungai & Penghijauan Berkelanjutan Padang 2026",
  tagline: "Menanam Masa Depan, Menjaga Air Mata Kita di Hulu",
  targetLubangTanam: 60000,
  startDate: "10 Oktober 2026",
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
    image: FOTO.fthPenanaman.src,
    imageAlt: FOTO.fthPenanaman.alt,
    imageCredit: FOTO.fthPenanaman.credit,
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

export const TIMELINE_DATA = [
  {
    step: 1,
    title: "Focus Group Discussion (FGD)",
    date: "10 Oktober 2026",
    status: "Mendatang",
    description: "Pertemuan mendalam antara pakar tata lingkungan, tokoh adat Pauh & Kuranji, akademisi Unand/UNP, serta pemangku kebijakan untuk finalisasi zonasi dan metodologi tanam.",
    icon: "Users"
  },
  {
    step: 2,
    title: "Sosialisasi Festival Tanam Hulu",
    date: "18 Oktober 2026",
    status: "Mendatang",
    description: "Kampanye kesadaran publik di kampus, sekolah, dan balai desa. Penjelasan teknis mengenai kriteria keikutsertaan dan distribusi bibit tanaman.",
    icon: "Megaphone"
  },
  {
    step: 3,
    title: "Festival Aksi Tanam Serentak",
    date: "25 - 27 Nov 2026",
    status: "Acara Utama",
    description: "Puncak aksi gotong royong penanaman 60.000 bibit di dua kawasan, Guo (Kuranji) dan Batu Busuak (Pauh), secara berseri selama 3 hari.",
    icon: "Sprout"
  },
  {
    step: 4,
    title: "Pemantauan Kelangsungan Hidup Tanaman",
    date: "01 - 10 Des 2026",
    status: "Mendatang",
    description: "Pemantauan lapangan menggunakan geotagging WebGIS untuk mencatat kondisi dan kelangsungan hidup tanaman.",
    icon: "MapPin"
  },
  {
    step: 5,
    title: "Publikasi Hasil Pemantauan",
    date: "15 Desember 2026",
    status: "Mendatang",
    description: "Publikasi hasil pemantauan, tingkat keberhasilan, dan tindak lanjut aksi penanaman.",
    icon: "CheckCircle2"
  }
];

export const NEWS_DATA = [
  {
    id: "berita-1",
    title: "60.000 Lubang Tanam Siap Disiapkan untuk Festival Tanam Hulu 2026",
    category: "Persiapan",
    date: "20 September 2026",
    author: "Dr. Hafiz",
    summary: "Panitia Festival Tanam Hulu mematangkan persiapan pemetaan 60.000 titik penggalian di dua kawasan: Guo (Kuranji) dan Batu Busuak (Pauh).",
    content: `KOTA PADANG — Menjelang pembukaan Festival Tanam Hulu 2026 pada Oktober mendatang, panitia pelaksana bekerja sama dengan Dinas Lingkungan Hidup dan komunitas pemuda lokal telah memulai tahap awal validasi titik tanam.

    Sebanyak 60.000 titik lubang tanam ditargetkan tersebar di dua kawasan aksi tanam hulu, yaitu Guo di Kelurahan Kuranji, Kecamatan Kuranji, dan Batu Busuak di Kelurahan Lambung Bukit, Kecamatan Pauh. 

    Penyiapan titik ini memanfaatkan teknologi geospasial WebGIS untuk memastikan penanaman tidak hanya sekadar formalitas, namun memperhatikan topografi, kesuburan tanah, serta keamanan lereng dari potensi tanah longsor.

    "Kami ingin memastikan setiap bibit yang ditanam memiliki koordinat yang tercatat dan umur tanam yang dapat dipantau secara berkala melalui sistem GIS," ungkap ketua pelaksana dalam rapat kooperatif.`,
    image: FOTO.beritaLerengGuo.src,
    readTime: "4 menit"
  },
  {
    id: "berita-2",
    title: "Kerapuhan Hulu Sungai Padang: Mengapa Guo dan Batu Busuak Jadi Fokus?",
    category: "Edukasi",
    date: "15 September 2026",
    author: "Dr. Fachri",
    summary: "Ulasan mendalam mengenai pentingnya tutupan vegetasi kayu keras di Daerah Aliran Sungai (DAS) Pauh untuk mencegah banjir bandang Kota Padang.",
    content: `Daerah Aliran Sungai (DAS) Pauh dan Kuranji merupakan dua benteng resapan air terpenting bagi Kota Padang. Namun, maraknya pembukaan lahan dan alih fungsi hutan di kawasan hulu seperti Guo dan Batu Busuak menuntut perhatian ekstra.

    Pohon-pohon spesifik seperti Surian, Mahoni, Kayu Manis, dan Bambu Betung memiliki sistem perakaran serabut dan tunggang yang sanggup mencengkeram tanah hingga kedalaman puluhan meter.

    Dengan penanaman 60.000 bibit ini, diperkirakan tingkat retensi air hujan akan meningkat hingga 35%, mengurangi risiko debit limpasan ekstrem saat curah hujan tinggi di puncak musim penghujan.`,
    image: FOTO.beritaBendungBatuBusuk.src,
    readTime: "6 menit"
  },
  {
    id: "berita-4",
    title: "Kolaborasi Pemuda Kuranji dan Pauh Siapkan Pembibitan Pohon Endemik",
    category: "Konservasi",
    date: "02 September 2026",
    author: "Dr. Fachri",
    summary: "Ratusan pemuda dari Kuranji dan Pauh bahu membahu menyiapkan rumah bibit swadaya untuk menyuplai bibit unggul berkualitas.",
    content: `Semangat gotong royong tampak menggelora di Kecamatan Pauh dan Kuranji. Pemuda karang taruna setempat telah mendirikan 4 titik persemaian bibit swadaya yang menampung jenis tanaman produktif dan kayu hutan.

    Bibit buah seperti Durian Unggul, Alpukat, Manggis, dan Matoa dipilih agar selain berfungsi menjaga daya serap air, juga memberikan manfaat ekonomi berjangka bagi warga di masa mendatang.`,
    image: FOTO.beritaPenanamanKuranji.src,
    readTime: "5 menit"
  }
];

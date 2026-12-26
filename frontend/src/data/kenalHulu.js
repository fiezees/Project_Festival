// Isi bagian "Mengenal Hulu" di beranda. Sumbernya Laporan MSR-4 (Sosialisasi dan Pembekalan
// Peminat, 28 November 2026): paparan Forum DAS Sumatera Barat dan PT Perhutani, serta materi
// pendukung tentang strata vegetasi lereng.

export const LAPORAN_SUMBER = {
  kode: 'MSR-4',
  judul: 'Laporan Sosialisasi dan Pembekalan Peminat',
  url: '/dokumen/msr-4-pembekalan-peminat.pdf',
};

export const FAKTA_DAS = [
  { nilai: '21.328', satuan: 'ha', label: 'Luas DAS', ket: 'Dari puncak Bukit Barisan sampai pesisir Padang.' },
  { nilai: '55,09%', label: 'Lahan agak kritis', ket: 'Lebih dari separuh DAS berstatus agak kritis.' },
  { nilai: '32,4', satuan: 'km', label: 'Sungai utama', ket: 'Ditambah jaringan anak sungai sepanjang 274,7 km.' },
  { nilai: '3.500–4.000', satuan: 'mm', label: 'Curah hujan setahun', ket: 'Data 2003–2024. Di stasiun Gunung Nago naik ±69 mm per tahun.' },
  { nilai: '> 40%', label: 'Kemiringan lereng hulu', ket: 'Lereng curam yang mudah longsor saat tanah jenuh air.' },
];

// Porsi luas DAS per kecamatan (persen).
export const WILAYAH_DAS = [
  { nama: 'Pauh', persen: 50.35 },
  { nama: 'Kuranji', persen: 27.11 },
  { nama: 'Koto Tangah', persen: 14.44 },
  { nama: 'Nanggalo', persen: 4.84 },
  { nama: 'Padang Utara', persen: 3.26 },
];

export const RANTAI_GALODO = [
  { judul: 'Tanah jenuh air', isi: 'Hujan ekstrem yang berlangsung lama membuat tanah di lereng jenuh air.' },
  { judul: 'Tebing longsor', isi: 'Longsoran tebing menutup alur sungai dengan tanah, batu, dan kayu.' },
  { judul: 'Bendungan alami', isi: 'Material longsoran membentuk bendungan yang menahan air di hulu.' },
  { judul: 'Jebol mendadak', isi: 'Bendungan jebol dan melepaskan batu, lumpur, dan air ke permukiman di hilir.' },
];

export const PILAR_WARGA = [
  'Agroforestri di lereng dengan pohon berakar kuat',
  'Sempadan sungai bebas dari bangunan',
  'Lubang resapan biopori di pekarangan',
];

// Tiga strata tanaman menurut kedalaman akarnya.
export const STRATA = [
  {
    nama: 'Atas',
    akar: 'Akar lebih dari 1 m',
    dalam: 100,
    contoh: 'Surian, puspa, kayu hutan lokal, durian lokal, kemiri, alpukat',
    peran: 'Menjangkar lapisan tanah dalam dan mengatur tata air.',
  },
  {
    nama: 'Menengah',
    akar: 'Akar 30–100 cm',
    dalam: 62,
    contoh: 'Bambu rumpun, kaliandra, lamtoro',
    peran: 'Meredam aliran air dan memperkuat lapisan tanah tengah.',
  },
  {
    nama: 'Bawah',
    akar: 'Akar 0–30 cm',
    dalam: 26,
    contoh: 'Vetiver, kacang penutup tanah, rumput pakan berumpun',
    peran: 'Menahan percikan hujan, erosi permukaan, dan sedimen.',
  },
];

export const LANGKAH_TANAM = [
  'Tentukan titik tanam, lalu bersihkan hanya di sekitar titik itu.',
  'Buat lubang sekitar 30 × 30 × 30 cm dan pisahkan tanah atasnya.',
  'Campurkan bahan organik yang sudah matang bila perlu.',
  'Tanam bibit tegak, pangkal batang jangan terlalu dalam.',
  'Padatkan tanah secara ringan di sekeliling bibit.',
  'Buat piringan kecil di sekitar batang, lalu beri mulsa.',
];

export const JENIS_PER_KELURAHAN = [
  {
    kelurahan: 'Limau Manis',
    kecamatan: 'Pauh',
    lahan: 'Latosol/Andosol, lereng sedang–curam',
    jenis: 'Surian, aren, meranti lokal, pulai, Ficus spp.; durian dan petai di zona budidaya',
  },
  {
    kelurahan: 'Lambung Bukit',
    kecamatan: 'Pauh',
    lahan: 'Latosol/Andosol, lereng sedang–curam',
    jenis: 'Aren, surian, meranti lokal, pulai, Ficus spp.; durian dan petai di zona yang diperbolehkan',
  },
  {
    kelurahan: 'Kuranji',
    kecamatan: 'Kuranji',
    lahan: 'Aluvial/Latosol, landai–sedang, setempat lebih curam',
    jenis: 'Pulai, surian, aren, Ficus spp., waru; durian dan petai',
  },
  {
    kelurahan: 'Gunung Sarik',
    kecamatan: 'Kuranji',
    lahan: 'Latosol/Aluvial, lereng sedang–curam',
    jenis: 'Surian, aren, pulai, Ficus spp., meranti lokal',
  },
];

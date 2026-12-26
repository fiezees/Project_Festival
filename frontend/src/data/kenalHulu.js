// Isi bagian "Mengenal Hulu" di beranda. Sumbernya Laporan MSR-4 (Sosialisasi dan Pembekalan
// Peminat, 28 November 2026): paparan Forum DAS Sumatera Barat dan PT Perhutani, serta materi
// pendukung tentang strata vegetasi lereng.

export const LAPORAN_SUMBER = {
  kode: 'MSR-4',
  judul: 'Laporan Sosialisasi dan Pembekalan Peminat',
  url: '/dokumen/msr-4-pembekalan-peminat.pdf',
};

export const LAHAN_AGAK_KRITIS = 55.09;

// Porsi luas DAS per kecamatan (persen). "fokus" = kecamatan kawasan aksi tanam: dua langkah satu
// hijau (lolos cek ramp ordinal); sisanya abu-abu sebagai konteks.
export const WILAYAH_DAS = [
  { nama: 'Pauh', persen: 50.35, fokus: true, warna: '#1F5E48' },
  { nama: 'Kuranji', persen: 27.11, fokus: true, warna: '#5E9F7F' },
  { nama: 'Koto Tangah', persen: 14.44, warna: '#A9B1AC' },
  { nama: 'Nanggalo', persen: 4.84, warna: '#C3C8C4' },
  { nama: 'Padang Utara', persen: 3.26, warna: '#D9DCD9' },
];

export const FAKTA_DAS = [
  { nilai: '32,4', satuan: 'km', label: 'Sungai utama', ket: '274,7 km jaringan anak sungai' },
  { nilai: '3.500–4.000', satuan: 'mm/tahun', label: 'Curah hujan (2003–2024)', ket: 'Di stasiun Gunung Nago naik ±69 mm per tahun' },
  { nilai: '> 40%', label: 'Kemiringan lereng hulu', ket: 'Lereng curam rentan longsor saat tanah jenuh air' },
];

export const RANTAI_GALODO = [
  { judul: 'Tanah jenuh air', isi: 'Hujan berkepanjangan meresap ke lereng.' },
  { judul: 'Tebing longsor', isi: 'Tanah, batu, dan kayu menutup alur sungai.' },
  { judul: 'Bendungan alami', isi: 'Material longsoran menahan air di hulu.' },
  { judul: 'Jebol mendadak', isi: 'Air, batu, dan lumpur mengalir ke hilir.' },
];

export const PILAR_WARGA = [
  'Agroforestri berakar kuat',
  'Sempadan sungai bebas bangunan',
  'Biopori di pekarangan',
];

// Tiga strata tanaman menurut kedalaman akarnya.
export const STRATA = [
  {
    nama: 'Strata atas',
    ikon: '🌳',
    ringkas: 'Menjangkar tanah lebih dalam',
    akar: '>1 m',
    contoh: 'Surian, puspa, kayu hutan lokal, durian lokal, kemiri, alpukat.',
    peran: 'Membantu menjangkar tanah lebih dalam dan mengatur tata air.',
  },
  {
    nama: 'Strata menengah',
    ikon: '🌿',
    ringkas: 'Meredam aliran permukaan',
    akar: '30–100 cm',
    contoh: 'Bambu rumpun, kaliandra, lamtoro.',
    peran: 'Membantu memperlambat limpasan dan memperkuat lapisan tanah tengah.',
  },
  {
    nama: 'Strata bawah',
    ikon: '🌱',
    ringkas: 'Menekan erosi dan sedimen',
    akar: '0–30 cm',
    contoh: 'Vetiver, kacang penutup tanah, rumput pakan berumpun.',
    peran: 'Melindungi permukaan tanah dari percikan hujan dan menahan sedimen.',
  },
];

export const LANGKAH_TANAM = [
  'Tentukan titik tanam; bersihkan hanya area di sekitarnya.',
  'Buat lubang sekitar 30 × 30 × 30 cm dan pisahkan tanah atas.',
  'Tambahkan bahan organik matang bila perlu.',
  'Tanam bibit tegak; jangan benamkan pangkal batang terlalu dalam.',
  'Padatkan tanah secara ringan.',
  'Buat piringan kecil dan beri mulsa.',
];

export const JENIS_PER_KELURAHAN = [
  {
    id: 'limau-manis',
    kelurahan: 'Limau Manis',
    kecamatan: 'Pauh',
    lahan: 'Latosol/Andosol · lereng sedang–curam',
    jenis: 'Surian, aren, meranti lokal, pulai, Ficus spp.; durian dan petai di zona budidaya.',
  },
  {
    id: 'lambung-bukit',
    kelurahan: 'Lambung Bukit',
    kecamatan: 'Pauh',
    lahan: 'Latosol/Andosol · lereng sedang–curam',
    jenis: 'Aren, surian, meranti lokal, pulai, Ficus spp.; durian dan petai di zona yang diperbolehkan.',
  },
  {
    id: 'kuranji',
    kelurahan: 'Kuranji',
    kecamatan: 'Kuranji',
    lahan: 'Aluvial/Latosol · landai–sedang, setempat lebih curam',
    jenis: 'Pulai, surian, aren, Ficus spp., waru; durian dan petai.',
  },
  {
    id: 'gunung-sarik',
    kelurahan: 'Gunung Sarik',
    kecamatan: 'Kuranji',
    lahan: 'Latosol/Aluvial · lereng sedang–curam',
    jenis: 'Surian, aren, pulai, Ficus spp., meranti lokal.',
  },
];

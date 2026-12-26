// Logo sponsor/pendukung Festival Tanam Hulu (urutan mengikuti materi publikasi resmi).
// `h` = kelas tinggi Tailwind agar logo emblem & wordmark tampak seimbang.
// `reverse` = varian logo terang resmi dari situs instansi, khusus untuk di atas foto
//   hero yang gelap (margin transparan dipangkas, warna tidak diubah). `hReverse`
//   menggantikan `h` untuk varian itu karena tata letak lockup-nya bisa berbeda.
// `latar` = instansi tanpa varian reverse resmi: logo asli diberi pelat netral di hero.

export const GLOBAL_SPONSORS = [
  { name: 'Kementerian BUMN Republik Indonesia', src: '/sponsors/bumn.png', h: 'h-9 sm:h-11', latar: true },
  { name: 'Danantara Indonesia', src: '/sponsors/danantara.png', h: 'h-7 sm:h-9', reverse: '/sponsors/danantara-reverse.png' },
];

export const LOCAL_SPONSORS = [
  { name: 'Festival Tanam Hulu', src: '/logo-festival.png', h: 'h-10 sm:h-12' },
  { name: 'Pemerintah Provinsi Sumatera Barat', src: '/sponsors/sumbar.png', h: 'h-10 sm:h-12' },
  { name: 'Pemerintah Kota Padang', src: '/sponsors/padang.png', h: 'h-10 sm:h-12' },
  { name: 'Pegadaian', src: '/sponsors/pegadaian.png', h: 'h-8 sm:h-10', reverse: '/sponsors/pegadaian-reverse.png', hReverse: 'h-5 sm:h-6' },
  { name: 'Perhutani', src: '/sponsors/perhutani.png', h: 'h-6 sm:h-7', reverse: '/sponsors/perhutani-reverse.png' },
  { name: 'Pertamina', src: '/sponsors/pertamina.png', h: 'h-5 sm:h-6', reverse: '/sponsors/pertamina-reverse.svg' },
  { name: 'Galapagos SMA 1 Padang', src: '/logo-galapagos.png', h: 'h-10 sm:h-12' },
];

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

// Unggahan akun Instagram resmi @galapagos.indonesia (kategori Feed Instagram).
// Isi = keterangan asli unggahan tanpa tagar; kartunya membuka unggahan di Instagram.
const BERITA_INSTAGRAM = [
  {
    "slug": "instagram-dgl3lu3q",
    "judul": "Kenal Hulu: Kenapa Lereng Gundul Gampang Longsor?",
    "ringkasan": "Video seri Kenal Hulu tentang tanah di lereng hulu Batang Kuranji yang mudah berpindah dan longsor ketika lerengnya gundul.",
    "konten": "Kenapa lereng gundul gampang longsor?",
    "gambar_url": "/foto/ig-dg_l_3lu3_q.jpg",
    "sumber_url": "https://www.instagram.com/reel/Dg_l_3lu3_Q/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "Video",
    "is_featured": 0,
    "published_at": "2026-12-16 10:06:00"
  },
  {
    "slug": "instagram-dguu1p6dl0b",
    "judul": "Fasilitator Tanam Hulu Memverifikasi Lokasi Tanam",
    "ringkasan": "Fasilitator Galapagos mengunjungi dan memverifikasi calon lokasi tanam untuk ribuan bibit, mengikuti kriteria lahan yang disepakati dalam workshop.",
    "konten": "Saat ini, fasilitator tanam hulu Galapagos, giat mencari dan memverifikasi lokasi tanam bagi ribuan bibit pohon yang akan segera ditanam. Beberapa tempat, telah dikunjungi oleh tim untuk melihat kelayakannya.\n\nBerdasarkan kesimpulan workshop yang dilaksanakan beberapa waktu lalu, seluruh peserta dan pemangku kebijakan sepakat untuk menanam di tempat tempat yang memenuhi berbagai persyaratan, seperti, tanahnya mampu menopang akar pohon, memiliki drainase dan aerasi yang baik, serta memiliki tingkat kesuburan atau potensi perbaikan tanah yang sesuai dengan jenis tanaman yang dipilih.\n\nSecara umum, kriterianya meliputi:\n- Mengandung unsur hara dan bahan organik yang \n  cukup, atau berpotensi diperbaiki lewat seresah\n  daun dan tanaman pelindung. Tanah kritis atau \n  miskin hara tetap bisa ditanami asalkan jenis \n  pohonnya tahan kondisi minim hara.\n- Air tidak menggenang terlalu lama agar akar \n  tidak busuk, tetapi tanah tetap mampu \n  menyimpan kelembapan untuk musim kering.\n- Struktur tanah cukup gembur dan dalam agar \n  sistem perakaran dapat menembus dan mengikat \n  tanah dengan kuat (penting untuk mencegah \n  erosi atau longsor).\n\nSyarat Lahan & Penunjang Lapangan\n1.\tUmumnya menyasar lahan gundul, terdegradasi, atau lahan kritis di dalam maupun di luar kawasan hutan (seperti kawasan Daerah Aliran Sungai/DAS).\n2.\tKesesuaian Iklim & Ketinggian: Selaras dengan curah hujan, suhu, radiasi matahari, dan ketinggian tempat (altitude) di lokasi tanam.\n3.\tLokasi mudah dijangkau untuk distribusi bibit (idealnya tidak terlalu jauh dari persemaian agar bibit tidak stres) serta memungkinkan pemeliharaan rutin dan perlindungan dari kebakaran atau hama.\n4.\tMemiliki atau berada di kemiringan >15%, atau\n5.\tMemiliki potensi sebagai sumber bencana berikutnya",
    "gambar_url": "/foto/ig-dguu1p6dl0b.jpg",
    "sumber_url": "https://www.instagram.com/p/Dguu1P6Dl0B/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "2 menit",
    "is_featured": 0,
    "published_at": "2026-12-09 20:53:00"
  },
  {
    "slug": "instagram-dgtlyusyfzb",
    "judul": "Cara Tanam: Memindahkan Bibit dari Polybag",
    "ringkasan": "Video cara memindahkan bibit dari polybag ke lubang tanam supaya akarnya tetap utuh.",
    "konten": "Pindah bibit jangan asal, akarnya bisa rusak. 🌱\n\nYuk, simak cara memindahkan bibit dari polybag ke lubang tanam supaya akarnya tetap utuh. Kirim ke keluarga yang mau menanam!",
    "gambar_url": "/foto/ig-dgtlyusyfzb.jpg",
    "sumber_url": "https://www.instagram.com/reel/DgtlyUSyfZb/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "Video",
    "is_featured": 0,
    "published_at": "2026-12-09 10:15:00"
  },
  {
    "slug": "instagram-dgj2yyrss7d",
    "judul": "Cara Tanam: 5 Langkah Membuat Lubang Tanam",
    "ringkasan": "Video lima langkah membuat lubang tanam yang benar supaya akar bibit cepat tumbuh.",
    "konten": "Bibit sering mati? Bisa jadi lubang tanamnya kurang pas. \n\nYuk, simak 5 langkah membuat lubang tanam yang benar supaya akar cepat tumbuh. Simpan videonya sebelum menanam!",
    "gambar_url": "/foto/ig-dgj2yyrss7d.jpg",
    "sumber_url": "https://www.instagram.com/reel/Dgj2yyRSS7D/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "Video",
    "is_featured": 0,
    "published_at": "2026-12-05 15:31:00"
  },
  {
    "slug": "instagram-dgbkhyoyi",
    "judul": "Kenal Hulu: Hutan di Hulu Bekerja seperti Spons",
    "ringkasan": "Video seri Kenal Hulu: daun, seresah, akar, dan tanah hutan menahan air hujan lalu melepasnya pelan-pelan ke sungai.",
    "konten": "Hutan di hulu itu kerjanya mirip spons di dapurmu 🌳💧\n\nSaat hujan, daun menahan sebagian air. Sisanya diserap lapisan daun kering, akar, dan tanah, lalu disimpan di dalam tanah. Pelan-pelan, air itu keluar lewat mata air dan mengalir ke sungai, bahkan sampai musim kemarau.\n\nDi lereng gundul, tidak ada yang menahan. Air hujan langsung meluncur, membawa tanah, dan sungai di kota cepat meluap.\n\nJaga hulunya, selamatkan kotanya.\n\nSimpan video ini dan ikuti seri Kenal Hulu berikutnya!",
    "gambar_url": "/foto/ig-dgbkhyoy__i.jpg",
    "sumber_url": "https://www.instagram.com/reel/DgbkhYoy__i/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "Video",
    "is_featured": 0,
    "published_at": "2026-12-02 11:53:00"
  },
  {
    "slug": "instagram-dgxftntccdy",
    "judul": "Pembekalan Peserta: Penyebab Banjir Bandang Batang Kuranji",
    "ringkasan": "Dalam pembekalan peserta, geolog dan pegiat PRB Ade Edward menjelaskan bahwa banjir bandang setahun lalu dipicu cuaca ekstrem dan kondisi lereng, bukan pembalakan liar.",
    "konten": "Banjir bandang yang terjadi di batang kuranji dan batang air dingin setahun lalu, tidak disebabkan oleh pembalakan liar, tapi murni oleh cuaca ekstrem yang melanda padang, dan ditandai dengan curah hujan yang mencapai 300 mm, naik 2 kali lipat dari curah hujan rata rata per tahun. Hal ini terungkap dalam kegiatan pembekalan peserta festival tanam hulu, yang digagas oleh Galapagos\n\nAde edward, geolog yang juga pakar PRB (pengurangan resiko bencana) menuturkan, tak ada batang kayu berdiameter besar yang tumbuh di hulu batang kuranji dan hulu batang air dingin, kalaupun ada, jumlahnyapun tak banyak. Kondisinya tak menguntungkan secara ekonomi, sehingga tak dilirik oleh pengusaha HPH. Bahwa ada batang kayu yang ditebang, ade edward tak bisa menampiknya, tapi penebangan itu dilakukan oleh warga yang ingin berladang. Luas hutan yang ditebang juga tak terlalu besar, karena warga melakukannya untuk bertani dan bertahan hidup\n\nPohon yang ditebang warga itu, sebagian besar dimanfaatkan di Lokasi, dijadikan bahan untuk membangun pondok. Kayu yang tak terpakai, dibiarkan teronggok di pinggir ladang, dan kerap dianggap sebagai batas\n\nBanjir bandang itu disebabkan oleh curah hujan yang tinggi, serta didukung oleh konsistensi tanah yang menurun. Daya rekat tanah itu turun karena pengaruh gempa yang kerap terjadi di padang. Dengan konsistensi tanah yang turun dan diguyur hujan deras berhari hari, seolah olah melengkapi syarat untuk terjadinya banjir bandang\n\nSelain itu, lereng yg terjal ini disusun oleh batuan yang bersifat lepas dan tidak terkompaksi secara baik, dikarenakan banyaknya patahan-patahan minor,  retakan kekar batuan  sehingga stabilitas lerengnya rendah dan rawan longsor bila ada getaran gempa ataupun hujan ekstrem\n\nFakta yang disampaikan pemateri dalam pembekalan itu, dipahami oleh peserta yang tinggal dan berdomisili di sepanjang DAS batang kuranji. Bagi mereka, informasi pembalakan liar bukan penyebab banjir bandang, merupakan informasi yang sangat berharga, karena selama ini mereka merasa tertuduh telah membiarkan pembalakan liar terjadi",
    "gambar_url": "/foto/ig-dgxftntccdy.jpg",
    "sumber_url": "https://www.instagram.com/p/DgXfTnTCcDY/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "2 menit",
    "is_featured": 0,
    "published_at": "2026-11-30 20:15:00"
  },
  {
    "slug": "instagram-dgxun7jkjnr",
    "judul": "Recap Pembekalan Peserta di Aula Kantor Camat Pauh",
    "ringkasan": "Warga Limau Manis, Batu Busuk, dan Guo belajar mengenal hulu DAS Batang Kuranji, lalu memetakan lahan yang akan ditanami per kelompok.",
    "konten": "Sebelum turun ke hulu, peserta dibekali dulu.\nDi Aula Kantor Camat Pauh, Sabtu (28/11), warga Kelurahan Limau Manis, Batu Busuk, dan Guo belajar mengenal kondisi hulu DAS Batang Kuranji. Peserta juga belajar kenapa hulu perlu dijaga bersama.\n\nSetelah sesi materi, peserta dibagi ke dalam kelompok untuk memetakan lahan yang akan ditanami. Hasil pemetaan itu lalu dipresentasikan oleh perwakilan tiap kelompok.\nTerima kasih kepada Lurah Limau Manis, Forum DAS Sumbar, PT Perhutani, para pegiat, dan fasilitator yang sudah mendampingi peserta sepanjang kegiatan.\n\nGeser untuk melihat suasananya.\nJaga hulunya, selamatkan kotanya.",
    "gambar_url": "/foto/ig-dgxun7jkjnr.jpg",
    "sumber_url": "https://www.instagram.com/p/DgXUN7jkjnr/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "2 menit",
    "is_featured": 0,
    "published_at": "2026-11-30 19:00:00"
  },
  {
    "slug": "instagram-dgwu7rmutwj",
    "judul": "Pembekalan Peserta di Hari Menanam Pohon Indonesia",
    "ringkasan": "Pembekalan peserta Festival Tanam Hulu pada 28 November 2026 diikuti warga tiga kelurahan, bersama narasumber dari kelurahan, Forum DAS Sumbar, PRB, dan PT Perhutani.",
    "konten": "Bertepatan dengan peringatan Hari Menanam Pohon Indonesia, pada Sabtu, 28 November 2026, telah dilaksanakan kegiatan Pembekalan Peserta Festival Tanam Hulu.\n\nKegiatan ini diikuti oleh peserta dari tiga kelurahan, yaitu Kelurahan Limau Manis, Kelurahan Batu Busuk, dan Kelurahan Guo.\n\nTerima kasih kepada narasumber dan pemateri yang sudah berbagi ilmu:\n• Barma Heri, Lurah Limau Manis\n• Aldes Fitriadi, Manager Program\n• Tri Handoyo, Forum DAS Sumbar\n• Ade Edward, Pegiat PRB\n• Eka Sujatnika, PT Perhutani\n• Ariq, Fasilitator",
    "gambar_url": "/foto/ig-dgwu7rmutwj.jpg",
    "sumber_url": "https://www.instagram.com/reel/DgWu7RmutWj/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "Video",
    "is_featured": 0,
    "published_at": "2026-11-29 19:00:00"
  },
  {
    "slug": "instagram-dgngwpfszxo",
    "judul": "Kenal Hulu: Apa Itu DAS?",
    "ringkasan": "Video seri Kenal Hulu tentang Daerah Aliran Sungai dan kenapa yang terjadi di hulu Batang Kuranji sampai ke Kota Padang.",
    "konten": "Kenal Hulu: Apa itu DAS?\n\nDAS (Daerah Aliran Sungai) adalah seluruh wilayah yang mengalirkan air hujan ke satu sungai. Batasnya adalah punggung bukit.\n\nAlirannya melewati hulu, tengah, dan hilir. Sebagian Kota Padang berada di DAS Batang Kuranji, jadi apa yang terjadi di hulu akan sampai ke kota.\n\nJaga hulunya, selamatkan kotanya.\n\nIkuti seri Kenal Hulu berikutnya.",
    "gambar_url": "/foto/ig-dgngwpfszxo.jpg",
    "sumber_url": "https://www.instagram.com/reel/DgNGWpfSZXO/",
    "sumber_nama": "Instagram @galapagos.indonesia",
    "kategori": "Feed Instagram",
    "penulis": "Galapagos Indonesia",
    "waktu_baca": "Video",
    "is_featured": 0,
    "published_at": "2026-11-26 20:35:00"
  }
];

module.exports = { KATEGORI_BERITA, KATEGORI_LAMA, SLUG_CONTOH, BERITA_AWAL, BERITA_INSTAGRAM };

// Kategori Berita & Kabar mengikuti tahapan timeline Festival Tanam Hulu, ditambah satu kategori
// untuk unggahan dari Instagram. Urutan di sini = urutan tampil di situs.
// Ubah juga frontend/src/data/berita.js bila nama kategori diganti.
const KATEGORI_BERITA = [
  ['Peluncuran Festival', 'peluncuran-festival', 'Tahap 1 · 9 September 2026', '#063F35'],
  ['Koordinasi & Audiensi', 'koordinasi-audiensi', 'Tahap 2 · 9–23 September 2026', '#0B5D4B'],
  ['Workshop Teknis', 'workshop-teknis', 'Tahap 3 · 5 Oktober 2026', '#2E8068'],
  ['Sosialisasi & Pendaftaran', 'sosialisasi-pendaftaran', 'Tahap 4 · 10–24 Oktober 2026', '#3F7D5C'],
  ['Pembekalan Peminat', 'pembekalan-peminat', 'Tahap 5 · 28 November 2026', '#5B7F2A'],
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

// Liputan media lain tentang Festival Tanam Hulu (ditambahkan Desember 2026).
// Ringkasan dan isi ditulis ulang singkat; kartu membuka artikel aslinya.
const BERITA_MEDIA_TAMBAHAN = [
  {
    "slug": "media-padangkita",
    "judul": "Wali Kota Padang Fadly Amran Perkuat Infrastruktur Hijau, Restorasi DAS Batang Kuranji Dimulai",
    "ringkasan": "Saat meresmikan penanaman perdana Festival Tanam Hulu di Guo, Kuranji, Wali Kota Padang Fadly Amran menekankan infrastruktur hijau sebagai langkah jangka panjang menekan banjir di hilir.",
    "konten": "Fadly Amran menilai penanganan bencana tidak cukup dengan pembangunan fisik, tetapi perlu pemulihan kawasan hulu secara berkelanjutan, terutama di titik rawan seperti Guo dan Lambung Bukit.\n\nKegiatan yang diinisiasi Perkumpulan Galapagos Lestari Indonesia ini menjadi awal restorasi hulu DAS Batang Kuranji lewat penanaman pohon dan penguatan kapasitas masyarakat.",
    "gambar_url": "/foto/berita-padangkita.jpg",
    "sumber_url": "https://padangkita.com/wali-kota-padang-fadly-amran-perkuat-infrastruktur-hijau-restorasi-das-batang-kuranji-dimulai/",
    "sumber_nama": "Padangkita.com",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Padangkita",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 10:12:00"
  },
  {
    "slug": "media-klikpositif",
    "judul": "Festival Tanam Hulu Dimulai, Wako Padang Fadly Amran Harapkan Penguatan Infrastruktur Hijau Tekan Risiko Banjir",
    "ringkasan": "Pemko Padang mendorong infrastruktur hijau sebagai bagian strategi mitigasi banjir dan banjir bandang, seiring dimulainya Festival Tanam Hulu.",
    "konten": "Menurut Wali Kota Fadly Amran, penanggulangan bencana tidak bisa hanya bertumpu pada normalisasi sungai, drainase, dan bangunan pengendali banjir. Perlindungan kawasan hulu melalui penghijauan dan pemulihan ekosistem menjadi bagian yang tidak terpisahkan.",
    "gambar_url": "/foto/berita-klikpositif.jpg",
    "sumber_url": "https://klikpositif.com/festival-tanam-hulu-dimulai-wako-padang-fadly-amran-harapkan-penguatan-infrastruktur-hijau-tekan-risiko-banjir/",
    "sumber_nama": "KlikPositif",
    "kategori": "Peluncuran Festival",
    "penulis": "Muhammad Haikal",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 12:44:00"
  },
  {
    "slug": "media-metrokini",
    "judul": "Fadly Amran Dorong Penguatan Green Infrastructure Lewat Festival Tanam Hulu",
    "ringkasan": "Wali Kota Padang Fadly Amran menghadiri penanaman perdana Festival Tanam Hulu di Guo dan menegaskan pentingnya pemulihan hulu DAS Batang Kuranji.",
    "konten": "Penanaman perdana pada Rabu, 9 September 2026, diinisiasi Perkumpulan Galapagos Lestari Indonesia sebagai bagian dari restorasi kawasan hulu melalui penanaman pohon dan penguatan kapasitas lingkungan.",
    "gambar_url": "/foto/berita-metrokini.jpg",
    "sumber_url": "https://www.metrokini.com/2026/09/10/fadly-amran-dorong-penguatan-green-infrastructure-lewat-festival-tanam-hulu/",
    "sumber_nama": "Metrokini",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Metrokini",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 14:49:00"
  },
  {
    "slug": "media-infopublik",
    "judul": "Padang Perkuat Infrastruktur Hijau untuk Tekan Risiko Banjir",
    "ringkasan": "Pemerintah Kota Padang memperkuat mitigasi banjir dengan memulihkan hulu DAS Batang Kuranji lewat Festival Tanam Hulu yang berjalan tujuh bulan di Kuranji dan Pauh.",
    "konten": "Penanaman perdana dipusatkan di Guo, Kelurahan Kuranji. Wali Kota Fadly Amran menyebut pendekatan berbasis ekosistem sebagai bagian penting mitigasi bencana jangka panjang, karena vegetasi di hulu membantu menjaga tata air dan mengurangi tekanan aliran ke hilir.",
    "gambar_url": "/foto/berita-infopublik.jpg",
    "sumber_url": "https://infopublik.id/kategori/nusantara/988328/padang-perkuat-infrastruktur-hijau-untuk-tekan-risiko-banjir",
    "sumber_nama": "InfoPublik",
    "kategori": "Peluncuran Festival",
    "penulis": "MC Kota Padang",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 16:23:00"
  },
  {
    "slug": "media-rakyatterkini",
    "judul": "Fadly Amran Dorong Penguatan Infrastruktur Hijau",
    "ringkasan": "Liputan penanaman perdana Festival Tanam Hulu di Guo, Kuranji, saat Wali Kota Padang Fadly Amran mendorong penguatan infrastruktur hijau untuk menekan risiko banjir.",
    "konten": "Liputan penanaman perdana Festival Tanam Hulu di Guo, Kuranji, saat Wali Kota Padang Fadly Amran mendorong penguatan infrastruktur hijau untuk menekan risiko banjir.",
    "gambar_url": "/foto/berita-rakyatterkini.jpg",
    "sumber_url": "https://www.rakyatterkini.com/2026/09/fadly-amran-dorong-penguatan-infrastruktur-hijau.html",
    "sumber_nama": "Rakyat Terkini",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Rakyat Terkini",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 17:54:00"
  },
  {
    "slug": "media-nusatime",
    "judul": "Perkuat Infrastruktur Hijau Cegah Banjir, Pemko Padang Gelar Penanaman Perdana Festival Tanam Hulu",
    "ringkasan": "Pemerintah Kota Padang menegaskan komitmen memperkuat infrastruktur hijau sebagai langkah konkret mencegah banjir, ditandai penanaman perdana Festival Tanam Hulu.",
    "konten": "Penanaman perdana di kawasan Guo, Kuranji, menjadi awal pemulihan hulu DAS Batang Kuranji bersama Perkumpulan Galapagos Lestari Indonesia dan para mitra.",
    "gambar_url": "/foto/berita-nusatime.jpg",
    "sumber_url": "https://nusatime.id/perkuat-infrastruktur-hijau-cegah-banjir-pemko-padang-gelar-penanaman-perdana-festival-tanam-hulu/",
    "sumber_nama": "nusatime.id",
    "kategori": "Peluncuran Festival",
    "penulis": "Faisal",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 20:51:00"
  },
  {
    "slug": "media-matatinta",
    "judul": "Festival Tanam Hulu, Aksi Galapagos Kurangi Bencana",
    "ringkasan": "Pengurangan risiko bencana harus dilakukan di semua lini. Galapagos memilih menanam di hulu Batang Kuranji, di Lambung Bukik, Gunung Nago, Gunung Sarik, dan Batu Busuk.",
    "konten": "Ketua Perkumpulan Galapagos Lestari Indonesia, Hendra Amriz, menyebut Festival Tanam Hulu sebagai program menyeluruh untuk pengurangan risiko bencana. Kegiatannya berjalan dalam tiga klaster yang saling terkait: konsolidasi pemangku kepentingan, edukasi, dan kompetisi.",
    "gambar_url": "/foto/berita-matatinta.jpg",
    "sumber_url": "https://www.matatintanusantara.com/2026/09/festival-tanam-hulu-aksi-galapagos.html",
    "sumber_nama": "Mata Tinta Nusantara",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Mata Tinta Nusantara",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 23:42:00"
  },
  {
    "slug": "media-minangkabaunews",
    "judul": "Festival Tanam Hulu, Aksi Galapagos Kurangi Risiko Bencana",
    "ringkasan": "Perkumpulan Galapagos Lestari Indonesia memulihkan kawasan hulu Sungai Batang Kuranji melalui gerakan penanaman bibit pohon, menyusul bencana hidrometeorologi di Kota Padang.",
    "konten": "Menurut liputan ini, pengurangan risiko bencana tidak cukup dilakukan saat bencana terjadi. Festival Tanam Hulu dirancang sebagai gerakan bertahap untuk memulihkan tutupan lahan di hulu Kuranji dan Pauh.",
    "gambar_url": "/foto/berita-minangkabaunews.jpg",
    "sumber_url": "https://minangkabaunews.com/festival-tanam-hulu-aksi-galapagos-kurangi-risiko-bencana/",
    "sumber_nama": "Minangkabaunews",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Minangkabaunews",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-11 00:03:00"
  },
  {
    "slug": "media-suaraindonesia",
    "judul": "Tekan Risiko Bencana, Fadly Amran Dorong Penguatan Infrastruktur Hijau Lewat Festival Tanam Hulu",
    "ringkasan": "Wali Kota Padang Fadly Amran menegaskan penanganan risiko banjir dan banjir bandang tidak bisa hanya mengandalkan bangunan fisik.",
    "konten": "Disampaikan dalam penanaman perdana Festival Tanam Hulu di Guo, Kuranji. Pemulihan kawasan hulu DAS Batang Kuranji dipandang sebagai bagian dari infrastruktur hijau untuk melindungi kawasan hilir Kota Padang.",
    "gambar_url": "/foto/berita-suaraindonesia.jpg",
    "sumber_url": "https://suaraindonesia.co.id/news/advertorial/6aa2cd2f9ffbb/Tekan-Risiko-Bencana-Fadly-Amran-Dorong-Penguatan-Infrastruktur-Hijau-Lewat-Festival-Tanam-Hulu",
    "sumber_nama": "Suara Indonesia",
    "kategori": "Peluncuran Festival",
    "penulis": "Anggun Fitria",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-11 10:00:00"
  },
  {
    "slug": "media-mediawawasan",
    "judul": "Fadly Amran Dorong Pemulihan Hulu Batang Kuranji untuk Tekan Risiko Bencana",
    "ringkasan": "Upaya mengurangi risiko bencana di Padang tidak hanya dilakukan ketika sungai meluap. Wali Kota Fadly Amran mendorong pemulihan hulu Batang Kuranji lewat Festival Tanam Hulu.",
    "konten": "Liputan penanaman perdana Festival Tanam Hulu pada 9 September 2026 di Guo, Kuranji, dan dorongan pemerintah kota untuk memulihkan kawasan hulu sebagai bagian dari mitigasi bencana.",
    "gambar_url": "/foto/berita-mediawawasan.jpg",
    "sumber_url": "https://www.mediawawasan.com/2026/09/fadly-amran-dorong-pemulihan-hulu.html",
    "sumber_nama": "Media Wawasan",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Media Wawasan",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-17 09:27:00"
  },
  {
    "slug": "media-singgalang-restorasi-hulu",
    "judul": "Selamatkan Hulu Batang Kuranji, Warga Padang Siapkan Restorasi 21.328 Hektare",
    "ringkasan": "Lebih dari separuh DAS Batang Kuranji seluas 21.328 hektare berstatus lahan agak kritis. Warga Kuranji dan Pauh menyiapkan restorasi lewat pembekalan peserta Festival Tanam Hulu.",
    "konten": "Dalam pembekalan di Aula Kantor Camat Pauh, kelompok masyarakat menyusun Usulan Minat berisi sketsa lahan dan rencana tanaman sebagai langkah awal sebelum aksi tanam.",
    "gambar_url": "/foto/berita-singgalang-restorasi-hulu.jpg",
    "sumber_url": "https://www.hariansinggalang.co.id/berita/254024/selamatkan-hulu-batang-kuranji-warga-padang-siapkan-restorasi-21328-hektare",
    "sumber_nama": "Harian Singgalang",
    "kategori": "Pembekalan Peminat",
    "penulis": "Bambang Sulistyo",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-11-30 21:57:00"
  }
];

// Liputan media yang dicantumkan di "Pedoman Tampilan Timeline" dari panitia, dikelompokkan per tahap.
// Tautan yang sudah ada di daftar lain (mis. Harian Singgalang 254024) tidak dimasukkan lagi.
const BERITA_PEDOMAN = [
  {
    "slug": "media-fixsumbar-peluncuran",
    "judul": "Galapagos Luncurkan Festival Tanam Hulu di Padang, Targetkan Penanaman 60 Ribu Pohon",
    "ringkasan": "Penanaman perdana di Guo, Kelurahan Kuranji, menandai dimulainya Festival Tanam Hulu sebagai langkah pelestarian lingkungan dan pengurangan risiko bencana di hulu DAS Batang Kuranji.",
    "konten": "Acara dirangkai dengan penandatanganan MoU dan PKS kolaborasi pengelolaan Tahura Dr. Mohammad Hatta. Ketua Perkumpulan Galapagos Lestari Indonesia, Hendra Amriz, menyebut festival ini kegiatan multi-event sekitar 30 minggu yang ditopang klaster konsolidasi, edukasi, dan aksi tanam, dengan geotagging pada setiap pohon yang ditanam.",
    "gambar_url": "/foto/berita-fixsumbar.jpg",
    "sumber_url": "https://www.fixsumbar.com/berita/43070/galapagos-luncurkan-festival-tanam-hulu-di-padang-targetkan-penanaman-60-ribu-pohon",
    "sumber_nama": "FixSumbar.com",
    "kategori": "Peluncuran Festival",
    "penulis": "Fardianto",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-09 19:30:00"
  },
  {
    "slug": "media-sumbarnet-mitigasi-penghijauan",
    "judul": "Mitigasi Bencana Lewat Penghijauan, Galapagos Mulai Festival Tanam Hulu di Kota Padang",
    "ringkasan": "Sumbarnet melaporkan penanaman perdana Festival Tanam Hulu di Guo, Kuranji, yang dihadiri Wakil Ketua Komisi VI DPR RI Andre Rosiade dan Wali Kota Padang Fadly Amran.",
    "konten": "Festival difokuskan di hulu DAS Batang Kuranji yang mencakup Kecamatan Kuranji dan Pauh, dengan melibatkan pemerintah, akademisi, perguruan tinggi, NGO, dan masyarakat setempat.",
    "gambar_url": "/foto/berita-sumbarnet-mitigasi.jpg",
    "sumber_url": "https://www.sumbarnet.id/2026/09/mitigasi-bencana-lewat-penghijauan_0129776935.html",
    "sumber_nama": "Sumbarnet",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Sumbarnet",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-09 19:45:00"
  },
  {
    "slug": "media-andalastime-mitigasi-penghijauan",
    "judul": "Mitigasi Bencana Lewat Penghijauan, Galapagos Mulai Festival Tanam Hulu di Kota Padang",
    "ringkasan": "Andalas Time mencatat penanaman perdana Festival Tanam Hulu di kawasan Guo sebagai langkah awal penguatan kawasan hulu DAS Batang Kuranji.",
    "konten": "Kegiatan dirangkai dengan penandatanganan nota kesepahaman dan perjanjian kerja sama pengelolaan Tahura Dr. Mohammad Hatta, disaksikan unsur DPR RI, Pemerintah Kota Padang, DPRD, kepolisian, dan BUMN.",
    "gambar_url": "/foto/berita-andalastime.jpg",
    "sumber_url": "https://andalastime.com/2026/09/09/mitigasi-bencana-lewat-penghijauan-galapagos-mulai-festival-tanam-hulu-di-kota-padang/",
    "sumber_nama": "Andalas Time",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Andalas Time",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-09 21:40:00"
  },
  {
    "slug": "media-92news-mitigasi-penghijauan",
    "judul": "Mitigasi Bencana Lewat Penghijauan, Galapagos Mulai Festival Tanam Hulu di Kota Padang",
    "ringkasan": "92news.id meliput penanaman perdana Festival Tanam Hulu di Guo, Kuranji, yang menjadi awal program pelestarian lingkungan dan pengurangan risiko bencana di hulu DAS Batang Kuranji.",
    "konten": "Panitia mendukung kebutuhan peserta mulai dari penyiapan lahan, pengangkutan bibit, penanaman, hingga perawatan. Setiap pohon dan rumpun bambu yang ditanam dicatat dengan geotagging agar pemantauannya terukur.",
    "gambar_url": "/foto/berita-92news.jpg",
    "sumber_url": "https://92news.id/mitigasi-bencana-lewat-penghijauan-galapagos-mulai-festival-tanam-hulu-di-kota-padang/",
    "sumber_nama": "92news.id",
    "kategori": "Peluncuran Festival",
    "penulis": "Ade Suharmansyah",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-09 23:18:00"
  },
  {
    "slug": "media-mimbarsumbar-danantara-bumn",
    "judul": "Didukung Danantara dan BUMN, Festival Tanam Hulu Targetkan 60 Ribu Bibit di Padang",
    "ringkasan": "Mimbarsumbar.id menyoroti dukungan Danantara dan BUMN dalam peluncuran Festival Tanam Hulu di kawasan Guo, Kelurahan Kuranji.",
    "konten": "Penanaman perdana dirangkai dengan penandatanganan MoU dan PKS pengelolaan Tahura Dr. Mohammad Hatta. Festival melibatkan pemerintah, akademisi, NGO, dan masyarakat di Kecamatan Kuranji dan Pauh.",
    "gambar_url": "/foto/berita-mimbarsumbar-danantara.jpg",
    "sumber_url": "https://mimbarsumbar.id/didukung-danantara-dan-bumn-festival-tanam-hulu-targetkan-60-ribu-bibit-di-padang/",
    "sumber_nama": "Mimbarsumbar.id",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Mimbarsumbar",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 03:01:00"
  },
  {
    "slug": "media-andalaspos-pulihkan-hulu",
    "judul": "Walikota Fadly Amran Gandeng Andre Rosiade dan Galapagos Pulihkan Hulu Batang Kuranji",
    "ringkasan": "Wali Kota Padang Fadly Amran menegaskan bahwa pengurangan risiko banjir tidak cukup bertumpu pada beton dan normalisasi sungai, tetapi juga perlu pemulihan hulu lewat penghijauan.",
    "konten": "Fadly menyebut kawasan seperti Guo dan Lambung Bukit perlu dihijaukan kembali secara konsisten. Ia mengapresiasi kolaborasi dengan masyarakat, dunia usaha, lembaga sosial, dan TNI-Polri dalam Festival Tanam Hulu.",
    "gambar_url": "/foto/berita-andalaspos.jpg",
    "sumber_url": "https://andalaspos.com/walikota-fadly-amran-gandeng-andre-rosiade-dan-galapagos-pulihkan-hulu-batang-kuranji/",
    "sumber_nama": "Andalas Pos",
    "kategori": "Peluncuran Festival",
    "penulis": "Redaksi Andalas Pos",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-10 18:09:00"
  },
  {
    "slug": "media-detik-andre-rosiade",
    "judul": "Andre Rosiade, Pemko Padang-Galapagos Tanam 60 Ribu Bibit Pohon",
    "ringkasan": "detikNews memberitakan dorongan Wakil Ketua Komisi VI DPR RI Andre Rosiade untuk memperkuat kawasan hulu DAS Batang Kuranji melalui gerakan penanaman pohon bersama Pemko Padang dan Galapagos.",
    "konten": "Dorongan itu disampaikan saat Festival Tanam Hulu bertajuk \"Menyemai Lereng, Selamatkan Padang\", sekaligus penandatanganan MoU dan PKS antara Pemko Padang dan Yayasan Galapagos.",
    "gambar_url": "/foto/berita-detik.jpg",
    "sumber_url": "https://news.detik.com/berita/d-8656141/andre-rosiade-pemko-padang-galapagos-tanam-60-ribu-bibit-pohon",
    "sumber_nama": "detikNews",
    "kategori": "Peluncuran Festival",
    "penulis": "Mega Putra Ratya",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-09-09 21:39:00"
  },
  {
    "slug": "media-taranews-fgd-workshop",
    "judul": "Yayasan Galapagos Lestari Indonesia Melaksanakan Focus Group Discussion (FGD) Festival Tanam Hulu, Menyemai Lereng Selamatkan Padang",
    "ringkasan": "FGD Festival Tanam Hulu di Padang pada 5 Oktober 2026 menghasilkan pedoman pelaksanaan kegiatan edukasi dan aksi tanam di hulu DAS Batang Kuranji.",
    "konten": "Tujuannya menyepakati peta kawasan tanam hulu, teknik restorasi yang direkomendasikan, aturan peserta, cara penilaian, dan pembekalan peminat. Peserta berasal dari pemerintah, BUMN, akademisi, Forum DAS, tokoh masyarakat, Walhi Sumbar, WRI Indonesia, KKI Warsi, KPA Bias, dan kelompok tani.",
    "gambar_url": "/foto/berita-taranews.jpg",
    "sumber_url": "https://taranews.id/daerah/4508/yayasan-galapagos-lestari-indonesia-melaksanakan-fokus-group-discusion-fgd-festival-tanam-hulu-menyemai-selamatkan-padang/",
    "sumber_nama": "taranews.id",
    "kategori": "Workshop Teknis",
    "penulis": "Redaksi taranews.id",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-10-05 13:00:00"
  },
  {
    "slug": "media-mimbarsumbar-insentif-pohon-hidup",
    "judul": "Bukan Sekadar Menanam: Warga Hulu Batang Kuranji Bakal Terima Insentif per Pohon yang Hidup",
    "ringkasan": "Pada pembekalan di Aula Kantor Camat Pauh, kelompok Perempuan Batu Busuk Bangkit dan Pokdakan Bioflok Berkah Mandiri dari Kuranji merampungkan Usulan Minat untuk Aksi Tanam Hulu.",
    "konten": "Ketua Umum Galapagos Hendra Amriz menegaskan festival ini bukan lomba seremonial: kelompok menerima insentif untuk setiap pohon yang bertahan hidup di akhir festival, karena pohon yang tumbuhlah yang menahan air dan melindungi Padang.",
    "gambar_url": "/foto/berita-mimbarsumbar-insentif.jpg",
    "sumber_url": "https://mimbarsumbar.id/bukan-sekadar-menanam-warga-hulu-batang-kuranji-bakal-terima-insentif-per-pohon-yang-hidup/",
    "sumber_nama": "Mimbarsumbar.id",
    "kategori": "Pembekalan Peminat",
    "penulis": "Redaksi Mimbarsumbar",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-11-30 18:47:00"
  },
  {
    "slug": "media-sumbarnet-das-kritis",
    "judul": "Lebih Separuh DAS Batang Kuranji Kritis, Restorasi Berbasis Pohon Hidup Dimulai",
    "ringkasan": "Lebih dari separuh DAS Batang Kuranji seluas 21.328 hektare berstatus lahan agak kritis. Festival Tanam Hulu menjawabnya dengan insentif berdasarkan jumlah pohon yang terverifikasi hidup.",
    "konten": "Sebanyak 19 peserta dari kelompok masyarakat Kuranji dan Pauh merampungkan dokumen Usulan Minat dalam pembekalan di Aula Kantor Camat Pauh. Project Manager Festival Tanam Hulu, Aldes Fitriadi, menyebut pembekalan membekali peserta dengan teknik restorasi lahan dan tutupan vegetasi di hulu DAS.",
    "gambar_url": "/foto/berita-sumbarnet-kritis.jpg",
    "sumber_url": "https://www.sumbarnet.id/2026/11/lebih-separuh-das-batang-kuranji-kritis.html",
    "sumber_nama": "Sumbarnet",
    "kategori": "Pembekalan Peminat",
    "penulis": "Redaksi Sumbarnet",
    "waktu_baca": "3 menit",
    "is_featured": 0,
    "published_at": "2026-11-30 19:26:00"
  }
];

// Berita tulisan redaksi sendiri (tanpa sumber_url): dibuka di situs dan punya kolom komentar.
// Isinya disusun dari data festival yang sudah tampil di situs (timeline dan kawasan).
const BERITA_REDAKSI = [
  {
    slug: 'aksi-tanam-hulu-das-batang-kuranji-guo-batu-busuak',
    judul: 'Aksi Tanam Hulu DAS Batang Kuranji Berlangsung di Guo dan Batu Busuak',
    ringkasan:
      'Tahap puncak Festival Tanam Hulu berjalan 14–31 Desember 2026 di dua kawasan hulu DAS Batang Kuranji: Guo di Kuranji dan Batu Busuak di Pauh. Pohon yang ditanam dicatat koordinatnya dan dapat dipantau di Peta WebGIS.',
    konten: [
      'Aksi Tanam Hulu DAS Batang Kuranji, tahap keenam sekaligus kegiatan puncak Festival Tanam Hulu, berlangsung pada 14–31 Desember 2026. Penanaman dipusatkan di dua kawasan hulu: Kampung Guo di Kelurahan Kuranji, Kecamatan Kuranji, dan Kampung Batu Busuak di Kelurahan Lambung Bukit, Kecamatan Pauh.',
      'Kedua kawasan ini terdampak langsung bencana hidrometeorologi November 2025. Banjir bandang 27 November 2025 merusak sekitar 17 rumah warga di Kampung Guo (tirto.id), sementara banjir 25 November 2025 di Batu Busuak berdampak pada 327 jiwa dan membuat 172 jiwa mengungsi (ANTARA Sumbar).',
      'Peminat yang Usulan Minatnya lolos seleksi difasilitasi panitia untuk memulihkan atau memperkaya vegetasi di lahannya. Dukungan yang diberikan berupa bibit, biaya penanaman, biaya perawatan, serta insentif untuk setiap pohon yang berpotensi tumbuh.',
      'Setelah bibit ditanam, fasilitator pendamping di setiap kawasan memberi geo-tag pada tiap pohon melalui Portal Tim. Koordinat lubang tanam itu tersimpan dan dapat dilihat publik di halaman Peta WebGIS.',
      'Selepas aksi tanam, peserta merawat tanamannya pada 1 Januari – 31 Maret 2027 dengan dukungan teknis fasilitator. Pohon yang dinilai berpotensi tumbuh pada akhir festival akan mendapat insentif pada April 2027.',
      'Punya pertanyaan, pengalaman, atau masukan tentang Aksi Tanam? Tuliskan di kolom komentar di bawah artikel ini.',
    ].join('\n\n'),
    gambar_url: '/foto/fth-penanaman-guo.jpg',
    sumber_url: null,
    sumber_nama: null,
    kategori: 'Aksi Tanam',
    penulis: 'Tim Redaksi Festival Tanam Hulu',
    waktu_baca: '2 menit',
    is_featured: 0,
    published_at: '2026-12-29 09:00:00',
  },
];

module.exports = { KATEGORI_BERITA, KATEGORI_LAMA, SLUG_CONTOH, BERITA_AWAL, BERITA_INSTAGRAM, BERITA_MEDIA_TAMBAHAN, BERITA_PEDOMAN, BERITA_REDAKSI };

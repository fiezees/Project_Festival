/**
 * Profil tiga tingkatan Galapagos.
 * Semua fakta diambil dari pemberitaan & arsip publik (lihat `sources` tiap profil).
 * Susunan pengurus hanya memuat nama yang sudah disebut di sumber publik.
 */
import {
  Sprout, Handshake, Users, Landmark, LifeBuoy, Droplets, HeartHandshake,
  Mountain, Tent, Flag, Building2, Trees,
} from 'lucide-react';

export const ORGANISASI_PROFILES = {
  yayasan: {
    id: 'yayasan',
    label: 'Yayasan',
    tier: 'Tingkat 1',
    fullName: 'Yayasan Galapagos Lestari Indonesia',
    eyebrow: 'Payung hukum keluarga besar Galapagos',
    sinceLabel: 'Berdiri',
    since: '20 November 2010',
    sinceYear: '2010',
    tagline: 'Menyemai lereng, selamatkan Padang.',
    accent: '#E5A93C',
    summary: 'Payung hukum yang menaungi program konservasi berskala kota.',
    lead:
      'Yayasan Galapagos didirikan pada 20 November 2010 sebagai wadah berbadan hukum yang lebih luas bagi keluarga besar Galapagos. Dari sinilah lahir program konservasi berskala kota, salah satunya Festival Tanam Hulu untuk memulihkan hulu DAS Batang Kuranji.',
    facts: [
      ['Berdiri', '20 Nov 2010'],
      ['Ketua Yayasan', 'Romelson Candra'],
      ['Fokus', 'Restorasi hulu DAS'],
      ['Wilayah', 'Kota Padang, Sumbar'],
    ],
    aboutTitle: 'Mengapa yayasan turun ke hulu?',
    about: [
      'Banjir bandang dan longsor yang melanda kawasan hulu DAS Batang Kuranji pada November 2025 menjadi pengingat keras bahwa nasib Kota Padang ditentukan oleh kesehatan lereng di atasnya. Yayasan menjawabnya dengan gerakan menanam yang terukur, bukan sekadar seremoni.',
      'Bersama Perkumpulan Galapagos Lestari Indonesia, yayasan merancang Festival Tanam Hulu: gerakan sekitar 30 minggu yang menggabungkan konsolidasi para pihak, edukasi warga, dan kompetisi restorasi antar tim penanam.',
    ],
    highlightsTitle: 'Program unggulan',
    highlights: [
      {
        Icon: Sprout,
        stat: '60.000',
        statLabel: 'bibit ditargetkan',
        title: 'Festival Tanam Hulu',
        desc: 'Penanaman pohon hutan, agroforestri, bambu, dan vegetasi pengikat tanah di hulu DAS Batang Kuranji (Kecamatan Kuranji & Pauh). Setiap pohon dan rumpun bambu diberi geotag agar bisa dipantau.',
        cta: 'festival',
      },
      {
        Icon: Trees,
        stat: '3',
        statLabel: 'klaster gerakan',
        title: 'Konsolidasi · Edukasi · Kompetisi',
        desc: 'Desain festival yang disusun tim peneliti Galapagos Lestari Indonesia: menyatukan para pihak, mengedukasi warga, lalu menantang tim penanam lewat kompetisi restorasi.',
      },
      {
        Icon: Handshake,
        stat: 'MoU',
        statLabel: '9 September 2026',
        title: 'Kolaborasi dengan Pemerintah Kota',
        desc: 'Kesepakatan Bersama dengan Pemerintah Kota Padang serta Perjanjian Kerja Sama pengelolaan Tahura Dr. Mohammad Hatta, ditandatangani saat penanaman perdana di Guo, Kuranji.',
      },
      {
        Icon: Landmark,
        stat: 'FGD',
        statLabel: '5 Oktober 2026',
        title: 'Forum Para Pihak',
        desc: 'Menghimpun pemerintah, BUMN, kampus, Forum DAS, WALHI Sumbar, WRI Indonesia, KKI Warsi, KPA Bias, dan kelompok tani untuk merumuskan peta area tanam, rekomendasi teknis restorasi, aturan kompetisi, serta sistem penilaian.',
      },
    ],
    timeline: [
      { date: '20 Nov 2010', title: 'Yayasan Galapagos berdiri', desc: 'Keluarga besar Galapagos mendapat wadah berbadan hukum yang lebih luas.' },
      { date: 'Nov 2025', title: 'Bencana di hulu Batang Kuranji', desc: 'Banjir bandang dan longsor memicu gagasan restorasi hulu secara besar-besaran.' },
      { date: '9 Sep 2026', title: 'Penanaman perdana', desc: 'Festival Tanam Hulu dibuka di Guo, Kuranji, disertai penandatanganan MoU dan PKS Tahura.' },
      { date: '5 Okt 2026', title: 'FGD “Menyemai Selamatkan Padang”', desc: 'Pedoman restorasi DAS Batang Kuranji dirumuskan bersama para pihak.' },
    ],
    people: [
      { role: 'Ketua Yayasan', name: 'Romelson Candra' },
      { role: 'Peneliti · Perancang Festival Tanam Hulu', name: 'Aldes Firiandi' },
    ],
    sources: [
      { label: 'Relasi Publik — Galapagos luncurkan Festival Tanam Hulu (9 Sep 2026)', url: 'https://relasipublik.com/galapagos-luncurkan-festival-tanam-hulu-di-padang-targetkan-penanaman-60-ribu-pohon/' },
      { label: 'GemaMedianet — FGD Festival Tanam Hulu (6 Okt 2026)', url: 'https://www.gemamedianet.com/2026/10/yayasan-galapagos-lestari-indonesia.html' },
      { label: 'Pemerintah Kota Padang — Green infrastructure lewat Festival Tanam Hulu', url: 'https://padang.go.id/berita/tekan-risiko-bencana-fadly-amran-dorong-penguatan-green-infrastructure-melalui-festival-tanam-hulu' },
      { label: 'Arsip Sispala Galapagos — History Galapagos', url: 'http://sispala-galapagos.blogspot.com/2013/02/history-galapagos.html' },
    ],
  },

  perkumpulan: {
    id: 'perkumpulan',
    label: 'Perkumpulan',
    tier: 'Tingkat 2',
    fullName: 'Perkumpulan Galapagos Lestari Indonesia',
    eyebrow: 'Rumah alumni pecinta alam SMAN 1 Padang',
    sinceLabel: 'Berakar sejak',
    since: '31 Agustus 1986',
    sinceYear: '1986',
    tagline: 'Sekali Galapagos, tetap keluarga.',
    accent: '#5C7457',
    summary: 'Wadah alumni yang tetap bergerak setelah lulus sekolah.',
    lead:
      'Lulus dari sekolah tidak membuat mereka berhenti. Para alumni SISPALA Galapagos membentuk KPA Galapagos pada 31 Agustus 1986, yang kemudian tumbuh menjadi perkumpulan berbadan hukum dengan ratusan hingga seribuan anggota tercatat.',
    facts: [
      ['Berakar sejak', '31 Agu 1986'],
      ['Ketua Perkumpulan', 'Hendra Amriz'],
      ['Anggota tercatat', '500 – 1.000+'],
      ['Per angkatan', '± 35 orang'],
    ],
    aboutTitle: 'Dari kelompok pendaki ke gerakan sosial',
    about: [
      'Perkumpulan Galapagos beranggotakan alumni SMA Negeri 1 Padang yang semasa sekolah ditempa di Siswa Pecinta Alam Galapagos. Setelah tamat, mereka tetap memegang nama Galapagos dan mengarahkannya pada konservasi alam.',
      'Hari ini perkumpulan bergerak di tiga medan: tanggap darurat bencana lewat G-ERT, pendampingan adik-adik SISPALA di sekolah, dan aksi lingkungan bersama Pemerintah Kota Padang, termasuk penyelenggaraan Festival Tanam Hulu.',
    ],
    highlightsTitle: 'Jejak aksi',
    highlights: [
      {
        Icon: LifeBuoy,
        stat: '16 hari',
        statLabel: 'di zona bencana Palu',
        title: 'G-ERT: Galapagos Emergency & Response Team',
        desc: 'Setelah gempa, tsunami, dan likuefaksi Sulawesi Tengah 2018, tim G-ERT bertahan 16 hari di Palu untuk kaji kebutuhan, menyalurkan rendang, dan membagikan 48 filter air rumah tangga.',
      },
      {
        Icon: Droplets,
        stat: '10.000 L',
        statLabel: 'air siap minum',
        title: 'Air bersih untuk Talise',
        desc: 'G-ERT membangun instalasi air siap minum berkapasitas 10.000 liter di Talise, Palu, dalam sekitar satu pekan, cukup untuk kebutuhan minum sekitar 300 kepala keluarga.',
      },
      {
        Icon: Users,
        stat: 'Mubes',
        statLabel: '26 April 2025',
        title: 'Musyawarah Besar Galapagos',
        desc: 'Dibuka Wali Kota Padang Fadly Amran, yang mengajak pengurus baru memimpin pendidikan lingkungan berbasis alam, inovasi konservasi, dan kolaborasi lintas sektor, termasuk lewat program “Padang Rancak” dan “Jelajah Padang”.',
      },
      {
        Icon: HeartHandshake,
        stat: 'Puluhan juta',
        statLabel: 'rupiah dalam < 2 pekan',
        title: 'Mengasuh adik-adik SISPALA',
        desc: 'Alumni lintas angkatan, termasuk yang merantau, menggalang donasi untuk Pendidikan Dasar Galapagos ke-37 dan siap mendampingi pembinaan siswa di sekretariat baru.',
      },
    ],
    timeline: [
      { date: '31 Agu 1986', title: 'KPA Galapagos dibentuk', desc: 'Alumni SISPALA membentuk kelompok pecinta alam yang berorientasi konservasi.' },
      { date: '1988', title: 'Mengenang Iwan Siswadi & Yahya', desc: 'Dua anggota hilang saat mendaki Gunung Singgalang. Tugu peringatan berdiri di gunung itu.' },
      { date: 'Okt 2018', title: 'G-ERT di Palu', desc: 'Tanggap darurat dan instalasi air bersih untuk warga Talise.' },
      { date: '26 Apr 2025', title: 'Musyawarah Besar', desc: 'Kepengurusan baru dan ajakan kolaborasi dari Pemerintah Kota Padang.' },
      { date: '9 Sep 2026', title: 'Festival Tanam Hulu dimulai', desc: 'Perkumpulan menggelar penanaman perdana di Guo, Kuranji.' },
    ],
    people: [
      { role: 'Ketua Perkumpulan', name: 'Hendra Amriz' },
    ],
    sources: [
      { label: 'Tribun Sumbar — Galapagos bangun air bersih siap diminum di Talise (2018)', url: 'https://www.tribunsumbar.com/berita/2863/galapagos-bangun-air-bersih-siap-diminum-di-talise' },
      { label: 'Benteng Sumbar — Wako Padang ajak Perkumpulan Galapagos (Apr 2025)', url: 'https://www.bentengsumbar.com/2025/04/wako-padang-ajak-perkumpulan-galapagos.html' },
      { label: 'Kabarsumbar — Galapagos serukan pesan perdamaian (2018)', url: 'https://www.kabarsumbar.com/berita/galapagos-serukan-pesan-perdamaian/' },
      { label: 'Sakato — PDG ke-37 di Hutan Biologi Unand (Mei 2026)', url: 'https://sakato.co.id/mengintip-kawah-candradimuka-sispala-galapagos-sman-1-padang-14-siswa-digembleng-di-hutan-biologi-unand/' },
      { label: 'Arsip Sispala Galapagos — History Galapagos', url: 'http://sispala-galapagos.blogspot.com/2013/02/history-galapagos.html' },
    ],
  },

  sispala: {
    id: 'sispala',
    label: 'SISPALA',
    tier: 'Tingkat 3',
    fullName: 'SISPALA Galapagos SMAN 1 Padang',
    eyebrow: 'Siswa Pecinta Alam · Ekstrakurikuler SMA Negeri 1 Padang',
    sinceLabel: 'Berdiri',
    since: '29 Januari 1984',
    sinceYear: '1984',
    tagline: 'Kami ditempa bukan untuk berani mati.',
    accent: '#B86B43',
    summary: 'Tempat semuanya dimulai: kaderisasi pecinta alam di sekolah.',
    lead:
      'Di sinilah semuanya dimulai. Pada 29 Januari 1984, enam siswa SMA Negeri 1 Padang mendirikan Siswa Pecinta Alam Galapagos, tempat belajar mendaki, bertahan di alam, dan mencintai bumi. Hingga 2026, Pendidikan Dasarnya sudah digelar 37 kali.',
    facts: [
      ['Berdiri', '29 Jan 1984'],
      ['Pendiri', '6 siswa perintis'],
      ['Pendidikan Dasar', 'Ke-37 (2026)'],
      ['Markas', 'SMAN 1 Padang'],
    ],
    aboutTitle: 'Kenapa namanya “Galapagos”?',
    about: [
      'Nama ini diambil dari Kepulauan Galapagos, gugusan pulau gunung api aktif di Samudra Pasifik, sekitar 1.000 km dari pantai barat Amerika Selatan. Kepulauan itu kaya akan spesies endemik dan menjadi tempat Charles Darwin meneliti seleksi alam.',
      'Seperti asal namanya, SISPALA Galapagos menjadi tempat tumbuh dan beradaptasi. Ekskul ini sempat dibekukan pihak sekolah pada 2003, tetapi semangatnya tetap hidup. Kini sekolah menyebutnya salah satu ekstrakurikuler paling menonjol di SMAN 1 Padang.',
    ],
    founders: ['Budi Heru Subagyo', 'Aldian', 'Teddy Februardi', 'Cipta Panca Laksana', 'Benny Taslim', 'M. Dinul Akbar'],
    highlightsTitle: 'Kegiatan & tradisi',
    highlights: [
      {
        Icon: Tent,
        stat: 'PDG',
        statLabel: 'Pendidikan Dasar Galapagos',
        title: '“Kawah candradimuka” anggota baru',
        desc: 'PDG ke-37 digelar 15–17 Mei 2026 di Hutan Biologi Universitas Andalas: 14 siswa dilatih mendaki gunung, hiking, dan simulasi bertahan hidup bersama instruktur Mapala Unand.',
      },
      {
        Icon: Mountain,
        stat: 'Ekspedisi',
        statLabel: 'menjelajah alam Sumbar',
        title: 'Ekspedisi & pendakian',
        desc: 'Perjalanan ke gunung dan hutan menjadi ruang belajar navigasi, kerja tim, dan rasa hormat pada alam, dengan prinsip keselamatan sebagai yang utama.',
      },
      {
        Icon: Flag,
        stat: 'Lintas',
        statLabel: 'angkatan',
        title: 'Pelantikan & buka bersama',
        desc: 'Tradisi pelantikan anggota baru dan buka bersama mempertemukan siswa dengan para senior. Di PDG ke-37, seluruh angkatan, dari perintis hingga termuda, ikut terlibat.',
      },
      {
        Icon: Building2,
        stat: 'Sekretariat',
        statLabel: 'baru · 2026',
        title: 'Markas baru tahan gempa',
        desc: 'Peletakan batu pertama sekretariat SISPALA Galapagos di SMAN 1 Padang pada Februari 2026. Bangunannya memakai bata interlock Semen Padang yang tahan gempa dan api.',
      },
    ],
    timeline: [
      { date: '29 Jan 1984', title: 'Enam siswa perintis', desc: 'SISPALA Galapagos berdiri di SMA Negeri 1 Padang.' },
      { date: '31 Agu 1986', title: 'Alumni membentuk KPA Galapagos', desc: 'Cikal bakal Perkumpulan Galapagos hari ini.' },
      { date: '2003', title: 'Sempat dibekukan', desc: 'Status ekskul dibekukan sekolah, namun semangat Galapagos tetap bertahan.' },
      { date: 'Feb 2026', title: 'Batu pertama sekretariat', desc: 'Markas baru dibangun dengan dukungan alumni dan para pihak.' },
      { date: '15–17 Mei 2026', title: 'PDG ke-37', desc: '14 siswa ditempa di Hutan Biologi Unand.' },
    ],
    people: [
      { role: 'Kepala Pendidikan Dasar ke-37', name: 'Irawati Meuraksa' },
      { role: 'Steering Committee PDG ke-37', name: 'Wahyu Hidayat' },
    ],
    sources: [
      { label: 'Sakato — Mengintip “kawah candradimuka” Sispala Galapagos (Mei 2026)', url: 'https://sakato.co.id/mengintip-kawah-candradimuka-sispala-galapagos-sman-1-padang-14-siswa-digembleng-di-hutan-biologi-unand/' },
      { label: 'detikNews — Batu pertama sekretariat Galapagos SMAN 1 Padang (Feb 2026)', url: 'https://news.detik.com/berita/d-8347444/andre-rosiade-letakkan-batu-pertama-sekretariat-galapagos-sman-1-padang' },
      { label: 'Hantaran — Siswa SMAN 1 Padang ikuti Pendidikan Dasar Galapagos', url: 'https://hantaran.co/baca/70488/siswa-9/' },
      { label: 'Arsip Sispala Galapagos — History Galapagos', url: 'http://sispala-galapagos.blogspot.com/2013/02/history-galapagos.html' },
    ],
  },
};

export const ORGANISASI_ORDER = ['yayasan', 'perkumpulan', 'sispala'];

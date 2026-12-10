/**
 * FOTO — situs profil Galapagos.
 *
 * Dua jenis foto:
 *  1. Foto kegiatan asli Galapagos, diambil dari pemberitaan (Pemkot Padang,
 *     Relasi Publik, Sakato, detikNews, GemaMedianet). Hak ciptanya milik
 *     sumber masing-masing; sebelum publish, mintalah berkas asli/izin dari
 *     sekretariat Galapagos atau sumbernya.
 *  2. Foto lanskap berlisensi bebas dari Wikimedia Commons untuk slot yang
 *     belum punya dokumentasi asli. `caption` menyebut isi foto sebenarnya.
 *
 * Semua kredit tampil di footer ("Kredit foto"). Untuk mengganti foto: taruh
 * berkasnya di /public/foto, lalu ubah `src`, `alt`, `caption`, dan `credit`.
 * `need` mencatat foto asli yang sebaiknya menggantikan slot itu.
 */
const cc = (artist, license, url) => ({ artist, license, url, via: 'Wikimedia Commons' });
const press = (artist, via, url) => ({ artist, license: 'hak cipta sumber', url, via });

const PEMKOT = 'https://padang.go.id/berita/tekan-risiko-bencana-fadly-amran-dorong-penguatan-green-infrastructure-melalui-festival-tanam-hulu';

export const FOTO = {
  padangGadoGado: {
    src: '/foto/padang-bukit-gado-gado.jpg',
    alt: 'Teluk dan perbukitan Kota Padang dilihat dari Bukit Gado-Gado pada sore hari',
    caption: 'Kota Padang dari Bukit Gado-Gado',
    need: 'Foto kegiatan Galapagos di lapangan, horizontal',
    credit: cc('Dave Is Killa', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:An_afternoon_view_from_Gado-Gado_Hill,_Padang_City,_West_Sumatra,_Indonesia.jpg'),
  },
  singgalangTandikat: {
    src: '/foto/singgalang-tandikat.jpg',
    alt: 'Gunung Singgalang dan Tandikat di bawah langit berawan, dilihat dari Gunung Marapi',
    caption: 'Singgalang dan Tandikat dari puncak Marapi',
    need: 'Foto pendakian atau ekspedisi anggota Galapagos',
    credit: cc('Rang Djambak', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Pemandangan_gunung_Singgalang_dan_Tandikat_dari_gunung_Marapi_2021.jpg'),
  },
  senjaMarapiSinggalang: {
    src: '/foto/senja-marapi-singgalang.jpg',
    alt: 'Senja di atas sawah dengan Gunung Marapi dan Singgalang di kejauhan',
    caption: 'Senja di antara Marapi dan Singgalang',
    need: 'Foto arsip angkatan awal Galapagos (1984–1986)',
    credit: cc('Dody.bukittinggi', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Senja_merona_di_antara_dua_gunung_Marapi_dan_Singgalang.jpg'),
  },
  singgalangKaki: {
    src: '/foto/singgalang-kaki-gunung.jpg',
    alt: 'Gunung Singgalang menjulang di balik ladang dan rumah warga di kakinya',
    caption: 'Gunung Singgalang dari ladang di kakinya',
    need: 'Foto pendakian pertama KPA Galapagos, 1986',
    credit: cc('Adri45an', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:G.singgalang.jpg'),
  },
  gempaEvakuasi: {
    src: '/foto/gempa-padang-2009-evakuasi.jpg',
    alt: 'Dua penolong berhelm memotong beton reruntuhan bangunan untuk menjangkau korban gempa',
    caption: 'Evakuasi korban di reruntuhan gempa Padang, 2009',
    need: 'Foto tim Galapagos saat tanggap bencana',
    credit: cc('AusAID / Department of Foreign Affairs and Trade', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Padang_earthquake_rescue_effort._Indonesia_2009._Photo-_AusAID_(10712174864).jpg'),
  },
  gempaPadangReruntuhan: {
    src: '/foto/gempa-padang-2009-reruntuhan.jpg',
    alt: 'Reruntuhan bangunan di tepi jalan setelah gempa Padang 2009',
    caption: 'Reruntuhan setelah gempa Padang, 2009',
    need: 'Foto G-ERT di Palu, 2018',
    credit: cc('D.W. Fisher-Freberg', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:2009_earthquake_damage_in_Padang_(6).JPG'),
  },
  sungaiGamaran: {
    src: '/foto/sungai-hutan-gamaran.jpg',
    alt: 'Sungai berbatu mengalir deras di tengah hutan Gamaran',
    caption: 'Sungai di hutan Gamaran, Padang Pariaman',
    need: 'Foto hulu DAS Batang Kuranji yang telah ditanami',
    credit: cc('Jumita rahmi', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Rivers_in_gamaran_salibutan_forest.jpg'),
  },
  hutanGamaran: {
    src: '/foto/hutan-gamaran.jpg',
    alt: 'Hutan tropis lebat di tepi sungai berbatu di hutan Gamaran',
    caption: 'Hutan Gamaran, Padang Pariaman',
    need: 'Lanskap lapangan hulu DAS Batang Kuranji (Kuranji/Pauh)',
    credit: cc('Jumita rahmi', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Ditengah_hutan_gamaran_salibutan.jpg'),
  },
  batangKuranji: {
    src: '/foto/batang-kuranji-pascabanjir.jpg',
    alt: 'Aliran Batang Kuranji yang keruh dan dasar sungai berkerikil setelah banjir bandang',
    caption: 'Batang Kuranji setelah banjir bandang, Pasar Ambacang',
    need: 'Lereng hulu Batang Kuranji pascabanjir bandang & longsor November 2025',
    credit: cc('Undeka 11', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Batang_Kuranji_River_After_Flash_Flood,_Pasar_Ambacang,_Kuranji,_Padang.jpg'),
  },
  // ── Dokumentasi kegiatan asli ───────────────────────────────────────────
  fthFotoBersama: {
    src: '/foto/fth-foto-bersama.jpg',
    alt: 'Peserta, pengurus, dan undangan berfoto bersama di lokasi penanaman Festival Tanam Hulu di Guo, Kuranji',
    caption: 'Penanaman perdana Festival Tanam Hulu, Guo, Kuranji — 9 September 2026',
    credit: press('Relasi Publik', 'relasipublik.com', 'https://relasipublik.com/galapagos-luncurkan-festival-tanam-hulu-di-padang-targetkan-penanaman-60-ribu-pohon/'),
  },
  fthPenanaman: {
    src: '/foto/fth-penanaman-guo.jpg',
    alt: 'Rombongan berdiri di lereng hulu yang baru ditanami, dengan spanduk Festival Tanam Hulu di belakang',
    caption: 'Lereng hulu Batang Kuranji saat penanaman perdana, 9 September 2026',
    credit: press('Pemerintah Kota Padang', 'padang.go.id', PEMKOT),
  },
  fthPembukaan: {
    src: '/foto/fth-tenda-pembukaan.jpg',
    alt: 'Deretan tenda dan tamu undangan di lereng berbukit saat pembukaan Festival Tanam Hulu',
    caption: 'Pembukaan Festival Tanam Hulu di Guo, Kuranji — 9 September 2026',
    credit: press('Pemerintah Kota Padang', 'padang.go.id', PEMKOT),
  },
  pdg37: {
    src: '/foto/pdg-37-sispala.jpg',
    alt: 'Kolase Pendidikan Dasar Galapagos ke-37: siswa berseragam kuning berfoto dengan spanduk Galapagos dan berlatih di hutan',
    caption: 'Pendidikan Dasar Galapagos ke-37, Hutan Biologi Unand — Mei 2026',
    credit: press('dok. Humas Galapagos', 'sakato.co.id', 'https://sakato.co.id/mengintip-kawah-candradimuka-sispala-galapagos-sman-1-padang-14-siswa-digembleng-di-hutan-biologi-unand/'),
  },
  sekretariat: {
    src: '/foto/sekretariat-galapagos-2026.jpg',
    alt: 'Siswa SISPALA, alumni, dan undangan berfoto dengan spanduk Galapagos pada peletakan batu pertama sekretariat',
    caption: 'Peletakan batu pertama sekretariat Galapagos, SMAN 1 Padang — Februari 2026',
    credit: press('Andre Rosiade', 'detikNews', 'https://news.detik.com/berita/d-8347444/andre-rosiade-letakkan-batu-pertama-sekretariat-galapagos-sman-1-padang'),
  },
  fgd: {
    src: '/foto/fgd-fth-2026.jpg',
    alt: 'Seorang pemateri berbicara di depan peserta FGD Festival Tanam Hulu di ruang pertemuan',
    caption: 'FGD Festival Tanam Hulu — Oktober 2026',
    credit: press('GemaMedianet', 'gemamedianet.com', 'https://www.gemamedianet.com/2026/10/yayasan-galapagos-lestari-indonesia.html'),
  },
  sman1Padang: {
    src: '/foto/sman-1-padang.jpg',
    alt: 'Gedung utama SMA Negeri 1 Padang dengan tiang bendera di halaman depan',
    caption: 'SMA Negeri 1 Padang',
    need: 'Foto kegiatan SISPALA Galapagos di sekolah atau saat PDG',
    credit: cc('Merekayangpeduli', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:SMA_Negeri_1_Padang.jpg'),
  },
  // ── Empat kawasan aksi tanam hulu (kartu "Empat Kawasan") ──────────────
  batuBusuak: {
    src: '/foto/batu-busuak-jembatan-tua.jpg',
    alt: 'Jembatan gantung tua di Batu Busuak dengan sungai berbatu dan hutan lebat di latarnya',
    caption: 'Jembatan tua Batu Busuak, Lambung Bukit, Pauh',
    need: 'Foto lereng hulu Batu Busuak yang akan ditanami',
    credit: press('Pasbana', 'Good News From Indonesia', 'https://www.goodnewsfromindonesia.id/2025/04/24/jembatan-tua-batu-busuk-sepotong-sejarah-kolonial-di-tengah-surga-alam-padang'),
  },
  lambungBukit: {
    src: '/foto/lambung-bukit-irigasi.jpg',
    alt: 'Bendung irigasi Lambuang Bukit dengan air mengalir deras dan perbukitan hijau di belakangnya',
    caption: 'Bendung irigasi Lambuang Bukit, Pauh (2017)',
    need: 'Foto lereng bukit kritis di Lambung Bukit',
    credit: cc('Kementerian PUPR', 'Domain publik', 'https://commons.wikimedia.org/wiki/File:Irigasi_Lambuang_Bukit.jpg'),
  },
  gunungNago: {
    src: '/foto/gunung-nago-bendung-pascabanjir.jpg',
    alt: 'Bendungan Gunung Nago yang porak-poranda, tertimbun lumpur dan kayu setelah banjir bandang',
    caption: 'Bendungan Gunung Nago setelah banjir bandang, akhir November 2025',
    need: 'Foto kawasan tangkapan air Gunung Nago terkini',
    credit: press('dok. Diskominfo Padang', 'sakato.co.id', 'https://sakato.co.id/akibat-banjir-bandang-ribuan-hektare-sawah-di-kota-padang-terancam-kekeringan/'),
  },
  gunungSarik: {
    src: '/foto/gunung-sarik-perbukitan.jpg',
    alt: 'Hamparan padang rumput dengan perbukitan Gunung Sarik berselimut awan di kejauhan',
    caption: 'Perbukitan di kawasan Gunung Sarik, Kuranji',
    need: null,
    credit: cc('Faridah Meiutia', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Perbukitan_di_daerah_Gunung_Sarik_Padang.jpg'),
  },
  // ── Foto berita (seksi "Kabar Terbaru") ─────────────────────────────────
  beritaLerengGuo: {
    src: '/foto/berita-fth-lereng-guo.jpg',
    alt: 'Wali Kota Padang berbincang dengan rombongan di lereng hulu, di depan spanduk Festival Tanam Hulu',
    caption: 'Peninjauan lokasi tanam Festival Tanam Hulu di Guo, Kuranji — 9 September 2026',
    credit: press('InfoPublik', 'infopublik.id', 'https://infopublik.id/kategori/nusantara/988328/padang-perkuat-infrastruktur-hijau-untuk-tekan-risiko-banjir'),
  },
  beritaBendungBatuBusuk: {
    src: '/foto/berita-bendung-batu-busuk.jpg',
    alt: 'Ekskavator membersihkan dasar sungai penuh batu di Bendung Batu Busuk dengan perbukitan hijau di latar',
    caption: 'Pemulihan Bendung Batu Busuk–Sungkai 1, Pauh — Agustus 2026',
    credit: press('InfoPublik', 'infopublik.id', 'https://infopublik.id/kategori/nusantara/983079/pemulihan-bendung-batu-busuk-dipercepat-aliran-air-untuk-warga-jadi-prioritas'),
  },
  beritaPenanamanKuranji: {
    src: '/foto/berita-penanaman-batang-kuranji.jpg',
    alt: 'Gubernur Sumatera Barat menanam bibit pohon dari polybag di sempadan Sungai Batang Kuranji',
    caption: 'Penanaman bibit di Hutan Kota Malvinas, sempadan Batang Kuranji',
    credit: press('RRI Padang', 'rri.co.id', 'https://rri.co.id/padang/regional/2489958/gubernur-sumbar-mahyeldi-serukan-aksi-nyata-cegah-banjir-dan-krisis-iklim'),
  },
  galapagosIslands: {
    src: '/foto/galapagos-bukit.jpg',
    alt: 'Perbukitan hijau di Kepulauan Galápagos, Ekuador',
    caption: 'Kepulauan Galápagos, Ekuador',
    need: null,
    credit: cc('Gary M. Stolz, U.S. Fish and Wildlife Service', 'Domain publik', 'https://commons.wikimedia.org/wiki/File:Bright_green_hills_on_Galapagos_islands.jpg'),
  },
};

/** Cari entri FOTO dari `src`-nya (mis. gambar berita dari database). */
export function fotoBySrc(src) {
  if (!src) return null;
  return Object.values(FOTO).find((f) => src.endsWith(f.src)) || null;
}

/** Foto per tingkatan organisasi: hero, bagian "tentang", dan program utama. */
export const ORGANISASI_FOTO = {
  yayasan: { hero: FOTO.hutanGamaran, about: FOTO.batangKuranji, feature: FOTO.fthFotoBersama },
  perkumpulan: { hero: FOTO.singgalangTandikat, about: FOTO.senjaMarapiSinggalang, feature: FOTO.gempaPadangReruntuhan },
  sispala: { hero: FOTO.sman1Padang, about: FOTO.galapagosIslands, feature: FOTO.pdg37 },
};

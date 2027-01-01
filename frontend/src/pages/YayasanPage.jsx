import React, { useRef } from 'react';
import festivalLogo from '../assets/LogoFestival.png';
import {
  ProfileRoot, SiteHeader, SiteFooter, Hero, Photo, SectionHead,
} from '../components/profile/ProfileShell';
import { scrollToAnchor, useConsumePendingAnchor, useReveal } from '../components/profile/profileNav';
import { FOTO } from '../data/fotoSementara';
import { GLOBAL_SPONSORS, LOCAL_SPONSORS } from '../data/sponsors';
import { DATA_ASLI, isUrl, linkRelawan } from '../data/dataAsli';

/**
 * Beranda Galapagos (/home) — gaya editorial.
 * Seluruh teks dipertahankan dari versi sebelumnya; foto memakai FOTO sementara.
 */

// Angka & teks Festival Tanam Hulu diambil dari profil Yayasan (organisasiProfiles).
const FTH_FIGURES = [
  { value: '2', desc: 'Kawasan aksi tanam: Guo (Kuranji) dan Batu Busuak (Pauh)' },
  { value: '±30', desc: 'Minggu gerakan menanam yang terukur' },
  { value: '3', desc: 'Klaster gerakan: konsolidasi, edukasi, kompetisi' },
  { value: '9 Sep', desc: 'Penanaman perdana di Guo, Kuranji, 2026' },
];

// Tinggi logo pendukung (px) agar emblem dan wordmark tampak seimbang.
const PARTNER_H = {
  'Kementerian BUMN Republik Indonesia': 40,
  'Danantara Indonesia': 32,
  'Pemerintah Provinsi Sumatera Barat': 56,
  'Pemerintah Kota Padang': 56,
  Pegadaian: 36,
  Perhutani: 26,
  Pertamina: 24,
};
const PARTNERS = [...GLOBAL_SPONSORS, ...LOCAL_SPONSORS].filter((s) => PARTNER_H[s.name]);

// Ringkas: tiap bab menyimpan fakta pokoknya (tanggal, pelaku, kegiatan).
const MILESTONES = [
  {
    year: '1986', phase: 'Langkah Pertama di Kaki Gunung', foto: FOTO.singgalangKaki,
    desc: 'Siswa pecinta alam (Sispala) SMA 1 Padang mendirikan KPA Galapagos pada 31 Agustus 1986 — nama dari kepulauan purba yang kaya keanekaragaman hayati.',
  },
  {
    year: '2000-an', phase: 'Hadir Saat Bencana Menyapa', foto: FOTO.gempaEvakuasi,
    desc: 'Saat bencana melanda Sumatera Barat, Galapagos turun ke lapangan: evakuasi, pemulihan, dan edukasi mitigasi bencana bagi warga.',
  },
  {
    year: 'Kini', phase: 'Menjaga Hulu & Masa Depan', foto: FOTO.fthPenanaman,
    desc: 'Bersama masyarakat, pemerintah, dan kaum muda: rehabilitasi hutan, pembinaan Siswa Tanggap Bencana, dan pelestarian DAS Batang Kuranji.',
  },
];

const STATS = [
  { value: '40', unit: 'Tahun', desc: 'Mengabdi & Menjaga Alam (Sejak 1986)' },
  { value: '500+', unit: 'Orang', desc: 'Kawan Relawan & Siswa Tanggap Bencana' },
  // Tampil hanya bila jumlah nagari asli sudah diisi di data/dataAsli.js.
  DATA_ASLI.jumlahNagari && { value: DATA_ASLI.jumlahNagari, unit: 'Nagari', desc: 'Komunitas Lokal Diberdayakan' },
].filter(Boolean);

// Tiga pilar kegiatan Perkumpulan Galapagos (docs: Tawaran Struktur Organisasi).
const PILLARS = [
  { title: 'Menjelajah', unit: 'G-Core',
    desc: 'Layanan anggota dan fasilitasi kegiatan alam bebas: pendidikan anggota Sispala, standar kompetensi, serta jejaring antar anggota.' },
  { title: 'Menjaga', unit: 'G-Earth', webgis: true,
    desc: 'Konservasi dan lingkungan hidup: rehabilitasi hulu DAS Batang Kuranji, studi biodiversitas, dan pendidikan lingkungan bagi publik dan komunitas.' },
  { title: 'Mengabdi', unit: 'G-ERT',
    desc: 'Tanggap darurat dan pengurangan risiko bencana: pelatihan dan drill, misi pencarian dan pertolongan (SAR), serta respons darurat bencana alam.' },
];

const ARTICLES = [
  { category: 'Catatan Lapangan', date: '5 November 2026',
    title: 'Menanam Harapan di Hulu Batang Kuranji: Kisah Satu Hari Bersama Warga Matur',
    excerpt: 'Pagi itu, kabut masih menggantung di lereng bukit ketika puluhan relawan Galapagos tiba di Nagari Matur bersama bibit pohon yang siap ditanam...' },
  { category: 'Edukasi', date: '28 Oktober 2026',
    title: 'Generasi Tanggap: Melatih 80 Pelajar SMA Padang Jadi Relawan Siaga Bencana',
    excerpt: 'Program Siswa Tanggap Bencana kami kini telah menjangkau delapan sekolah di Kota Padang. Yuk simak cerita seru dari balik pelatihannya...' },
  { category: 'Aksi Lestari', date: '12 Oktober 2026',
    title: 'Festival Tanam Hulu 2026: Bergerak Bersama Menjaga Alam Ranah Minang',
    excerpt: 'Festival Tanam Hulu mengajak relawan dan masyarakat bergerak bersama menjaga ekosistem hulu sungai dan sumber air di Sumatera Barat...' },
];

const PAGE_PHOTOS = [
  FOTO.padangGadoGado, FOTO.fthPembukaan,
  ...MILESTONES.map((m) => m.foto),
];

export default function YayasanPage({ onNavigateTo }) {
  useConsumePendingAnchor();
  const mainRef = useRef(null);
  useReveal(mainRef, true, 'beranda');

  return (
    <ProfileRoot>
      <SiteHeader current="beranda" onNavigateTo={onNavigateTo} />

      <main ref={mainRef} className="gp-motion">
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <Hero
          foto={FOTO.padangGadoGado}
          label="Dari Ranah Minang untuk Bumi Sejak 1986"
          title={['Halo! Kami', 'Galapagos.']}
          tagline="Menjelajah · Menjaga · Mengabdi"
          line="Berawal dari sekumpulan kawan pecinta alam di Padang yang hobi mendaki gunung, kini kami bergerak bersama warga menjaga hutan hulu sungai, merawat lingkungan, dan bersiaga menghadapi bencana."
        >
          <button type="button" className="gp-btn gp-btn--solid" onClick={() => scrollToAnchor('cerita')}>
            Kenali Cerita Kami <span aria-hidden="true">↓</span>
          </button>
        </Hero>

        {/* ── Festival Tanam Hulu: agenda utama ─────────────────────────── */}
        <section id="festival" className="gp-fth gp-dark" aria-labelledby="fth-title">
          <div className="gp-wrap">
            <div className="gp-fth__top">
              <p className="gp-label gp-label--strong">Agenda utama Galapagos</p>
              <p className="gp-label">Program Yayasan Galapagos · Sejak 9 September 2026</p>
            </div>

            <div className="gp-fth__head">
              <img className="gp-fth__logo" src={festivalLogo} alt="Logo Festival Tanam Hulu" width="96" height="96" loading="lazy" />
              <div>
                <h2 id="fth-title" className="gp-h2">Festival Tanam Hulu</h2>
                <p className="gp-fth__tagline">Menyemai lereng, selamatkan Padang.</p>
              </div>
            </div>

            <Photo foto={FOTO.fthPembukaan} ratio="wide" className="gp-fth__photo" />

            <div className="gp-fth__intro">
              <div className="gp-fth__text">
                <p className="gp-body">
                  Bersama Perkumpulan Galapagos Lestari Indonesia, yayasan merancang Festival Tanam Hulu: gerakan sekitar 30 minggu yang menggabungkan konsolidasi para pihak, edukasi warga, dan kompetisi restorasi antar tim penanam.
                </p>
                <p className="gp-body">
                  Penanaman pohon hutan, agroforestri, bambu, dan vegetasi pengikat tanah di hulu DAS Batang Kuranji (Kecamatan Kuranji &amp; Pauh). Setiap pohon dan rumpun bambu diberi geotag agar bisa dipantau.
                </p>
              </div>
              <div className="gp-actions">
                <button type="button" className="gp-btn gp-btn--primary" onClick={() => onNavigateTo('home')}>
                  Masuk ke Situs Festival <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="gp-btn gp-btn--line" onClick={() => onNavigateTo('peta')}>
                  Peta Titik Tanam <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="gp-btn gp-btn--line" onClick={() => onNavigateTo('berita')}>
                  Berita Festival <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            <ul className="gp-fth__figures">
              {FTH_FIGURES.map((f) => (
                <li key={f.value}>
                  <p className="gp-fth__num">{f.value}</p>
                  <p className="gp-body">{f.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="gp-partners" aria-labelledby="mitra-title">
          <div className="gp-wrap gp-partners__inner">
            <h2 id="mitra-title" className="gp-label">Festival didukung oleh</h2>
            <ul>
              {PARTNERS.map((p) => (
                <li key={p.name}>
                  <img src={p.src} alt={p.name} style={{ height: PARTNER_H[p.name] }} loading="lazy" decoding="async" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Cerita ───────────────────────────────────────────────────── */}
        <section id="cerita" className="gp-section" aria-labelledby="cerita-title">
          <div className="gp-wrap">
            <SectionHead
              id="cerita-title"
              label="Jurnal Perjalanan"
              title={<><span>Dari Gunung ke Desa,</span> <span>Cerita Kami Panjang.</span></>}
            />
            <ol className="gp-journal">
              {MILESTONES.map((m) => (
                <li key={m.year}>
                  <Photo foto={m.foto} ratio="landscape" />
                  <p className="gp-journal__year">{m.year}</p>
                  <h3 className="gp-journal__title">{m.phase}</h3>
                  <p className="gp-body">{m.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Dampak ───────────────────────────────────────────────────── */}
        <section id="dampak" className="gp-section gp-dark" aria-labelledby="dampak-title">
          <div className="gp-wrap">
            <SectionHead
              id="dampak-title"
              label="Jejak Langkah Kami"
              title={<><span>Angka-Angka yang</span> <span>Bercerita Nyata.</span></>}
            />
            <ul className="gp-stats">
              {STATS.map((s) => (
                <li key={s.unit}>
                  <p className="gp-stats__value">{s.value}</p>
                  <p className="gp-stats__unit">{s.unit}</p>
                  <p className="gp-body">{s.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Ruang gerak ──────────────────────────────────────────────── */}
        <section id="ruang-gerak" className="gp-section" aria-labelledby="gerak-title">
          <div className="gp-wrap">
            <SectionHead
              id="gerak-title"
              label="Ruang Gerak"
              title="Di Mana Kami Bergerak?"
            />
            <ol className="gp-pillars">
              {PILLARS.map((p, i) => (
                <li key={p.title}>
                  <p className="gp-pillars__num">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="gp-pillars__title">{p.title}</h3>
                  <p className="gp-label">{p.unit}</p>
                  <p className="gp-body">{p.desc}</p>
                  {p.webgis && (
                    <button type="button" className="gp-link" onClick={() => onNavigateTo('peta')}>
                      Lihat di Peta WebGIS <span aria-hidden="true">→</span>
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="gp-section" aria-labelledby="gabung-title">
          <div className="gp-wrap">
            <div className="gp-cta">
              <div>
                <p className="gp-label">Mari Bergabung!</p>
                <h2 id="gabung-title" className="gp-h3">Punya semangat yang sama untuk menjaga alam?</h2>
                <p className="gp-body">
                  Pintu sekretariat kami selalu terbuka untuk kawan baru! Bergabunglah dengan ratusan relawan yang bergerak bersama menjaga alam Sumatera Barat.
                </p>
              </div>
              {(linkRelawan() || DATA_ASLI.caraMendukung) && (
                <div className="gp-actions">
                  {linkRelawan() && (
                    <a className="gp-btn gp-btn--solid" href={linkRelawan()} target="_blank" rel="noopener noreferrer">
                      Gabung Jadi Kawan Relawan <span aria-hidden="true">→</span>
                    </a>
                  )}
                  {DATA_ASLI.caraMendukung && (isUrl(DATA_ASLI.caraMendukung) ? (
                    <a className="gp-btn gp-btn--line" href={DATA_ASLI.caraMendukung} target="_blank" rel="noopener noreferrer">
                      Dukung Gerakan Kami <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <button type="button" className="gp-btn gp-btn--line" onClick={() => scrollToAnchor('dukung')}>
                      Dukung Gerakan Kami <span aria-hidden="true">↓</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {DATA_ASLI.caraMendukung && !isUrl(DATA_ASLI.caraMendukung) && (
              <div id="dukung" className="gp-support">
                <p className="gp-label">Cara mendukung</p>
                <p className="gp-body">{DATA_ASLI.caraMendukung}</p>
              </div>
            )}
          </div>
        </section>

        {/* ── Kabar ────────────────────────────────────────────────────── */}
        <section id="kabar" className="gp-section gp-pb" aria-labelledby="kabar-title">
          <div className="gp-wrap">
            <SectionHead
              id="kabar-title"
              label="Kabar dari Alam"
              title={<><span>Cerita Terbaru</span> <span>dari Lapangan.</span></>}
              aside={(
                <button type="button" className="gp-link" onClick={() => onNavigateTo('berita')}>
                  Semua Kabar <span aria-hidden="true">→</span>
                </button>
              )}
            />
            <ol className="gp-news">
              {ARTICLES.map((a) => (
                <li key={a.title}>
                  <div className="gp-news__meta">
                    <p className="gp-label">{a.category}</p>
                    <p className="gp-label">{a.date}</p>
                  </div>
                  <div>
                    <h3 className="gp-news__title">{a.title}</h3>
                    <p className="gp-body">{a.excerpt}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <SiteFooter current="beranda" onNavigateTo={onNavigateTo} photos={PAGE_PHOTOS} />
    </ProfileRoot>
  );
}

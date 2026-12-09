import React, { useCallback, useEffect, useRef, useState } from 'react';
import festivalLogo from '../assets/LogoFestival.png';
import {
  ProfileRoot, SiteHeader, SiteFooter, Hero, Photo, SectionHead,
} from '../components/profile/ProfileShell';
import { scrollToAnchor, useConsumePendingAnchor } from '../components/profile/profileNav';
import { FOTO } from '../data/fotoSementara';
import { GLOBAL_SPONSORS, LOCAL_SPONSORS } from '../data/sponsors';

/**
 * Beranda Galapagos (/home) — gaya editorial.
 * Seluruh teks dipertahankan dari versi sebelumnya; foto memakai FOTO sementara.
 */

// Angka & teks Festival Tanam Hulu diambil dari profil Yayasan (organisasiProfiles).
const FTH_FIGURES = [
  { value: '60.000', desc: 'Bibit ditargetkan untuk hulu DAS Batang Kuranji' },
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

const MILESTONES = [
  {
    year: '1986', phase: 'Langkah Pertama di Kaki Gunung', foto: FOTO.singgalangKaki,
    desc: 'Lahir dari semangat persaudaraan dan cinta alam para siswa pecinta alam (Sispala) di SMA 1 Padang. Pada 31 Agustus 1986, KPA Galapagos resmi berdiri — nama yang terinspirasi dari kepulauan purba yang penuh keanekaragaman hayati.',
  },
  {
    year: '2000-an', phase: 'Hadir Saat Bencana Menyapa', foto: FOTO.gempaEvakuasi,
    desc: 'Sumatera Barat dilanda berbagai bencana. Galapagos tak hanya mendaki gunung — mereka turun ke lapangan untuk evakuasi, pemulihan, dan edukasi mitigasi bencana bagi masyarakat yang membutuhkan.',
  },
  {
    year: 'Kini', phase: 'Menjaga Hulu & Masa Depan', foto: FOTO.fthPenanaman,
    desc: 'Perkumpulan Galapagos kini bersinergi dengan masyarakat, pemerintah, dan kaum muda dalam rehabilitasi hutan, pembinaan Siswa Tanggap Bencana, dan pelestarian DAS Batang Kuranji.',
  },
];

const STATS = [
  { value: '40', unit: 'Tahun', desc: 'Mengabdi & Menjaga Alam (Sejak 1986)' },
  { value: '500+', unit: 'Orang', desc: 'Kawan Relawan & Siswa Tanggap Bencana' },
  { value: 'Puluhan', unit: 'Nagari', desc: 'Komunitas Lokal Diberdayakan' },
];

const PILLARS = [
  { tag: 'Pilar 01', title: 'Konservasi & Rehabilitasi Hutan', webgis: true,
    desc: 'Pemulihan ekosistem hulu sungai seperti DAS Batang Kuranji, penghijauan lahan kritis, dan pemantauan pohon berkelanjutan bersama masyarakat lokal.' },
  { tag: 'Pilar 02', title: 'Mitigasi & Tanggap Darurat Bencana',
    desc: 'Pelatihan kesiapsiagaan bencana, tim reaksi cepat kemanusiaan, dan pemetaan kawasan rawan bencana di Sumatera Barat untuk masyarakat yang lebih tangguh.' },
  { tag: 'Pilar 03', title: 'Edukasi & Siswa Tanggap Bencana',
    desc: 'Membina generasi muda dan pelajar di Kota Padang agar mencintai alam sekaligus memiliki keterampilan tanggap bencana sejak dini.' },
];

// `foto`: dokumentasi kegiatan yang relevan (keterangannya menyebut acaranya).
// Tanpa foto asli yang cocok → kotak logo "Potret menyusul".
const MEMBERS = [
  { name: 'Romelson Candra', role: 'Ketua Yayasan', quote: 'Menjaga alam adalah bentuk syukur kita atas karunia Tuhan yang paling nyata.' },
  { name: 'Tim Tanggap Bencana', role: 'Koordinator Lapangan', quote: 'Siap sedia sebelum bencana datang — itulah prinsip kami di setiap latihan.' },
  { name: 'Petani Hutan Kuranji', role: 'Mitra Hulu DAS', quote: 'Bersama Galapagos, lahan kritis di hulu kami kini mulai menghijau kembali.', foto: FOTO.fthPenanaman },
  { name: 'Relawan Sispala', role: 'Pelajar Pecinta Alam', quote: 'Di sini kami belajar bahwa mendaki gunung berarti mencintai bumi lebih dalam.', foto: FOTO.pdg37 },
  { name: 'Tim Pemetaan WebGIS', role: 'Teknologi Konservasi', quote: 'Data pohon yang kami petakan adalah bukti nyata setiap tetes keringat di lapangan.', foto: FOTO.fgd },
  { name: 'Warga Nagari Matur', role: 'Mitra Komunitas Lokal', quote: 'Dulu kami tak tahu cara merawat hutan. Kini kami jadi penjaganya bersama.' },
  { name: 'Fasilitator Edukasi', role: 'Pembina Siswa Tanggap Bencana', quote: 'Anak yang belajar mencintai alam hari ini adalah penjaga bumi di masa depan.', foto: FOTO.sekretariat },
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

// Kartu berfoto tampil lebih dulu; kotak logo menyusul di belakang.
const GALLERY = [...MEMBERS.filter((m) => m.foto), ...MEMBERS.filter((m) => !m.foto)];

const PAGE_PHOTOS = [
  FOTO.padangGadoGado, FOTO.fthPembukaan,
  ...MILESTONES.map((m) => m.foto), FOTO.hutanGamaran,
  ...MEMBERS.map((m) => m.foto).filter(Boolean),
];

const pad2 = (n) => String(n).padStart(2, '0');

/** Galeri Kawan Galapagos: slider foto persegi bergaya halaman member. */
function KawanGallery({ members }) {
  const trackRef = useRef(null);
  const [pos, setPos] = useState({ start: 0, end: 0, atStart: true, atEnd: false });

  const measure = useCallback(() => {
    const t = trackRef.current;
    const card = t?.firstElementChild;
    if (!t || !card) return null;
    const cs = getComputedStyle(t);
    return { t, step: card.offsetWidth + (parseFloat(cs.columnGap) || 0), padL: parseFloat(cs.paddingLeft) || 0 };
  }, []);

  const update = useCallback(() => {
    const m = measure();
    if (!m) return;
    const { t, step, padL } = m;
    const n = members.length;
    const atEnd = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
    const visible = Math.max(1, Math.floor((t.clientWidth - padL + 8) / step));
    const start = atEnd ? Math.max(0, n - visible) : Math.min(n - 1, Math.round(t.scrollLeft / step));
    setPos({ start, end: Math.min(n - 1, start + visible - 1), atStart: t.scrollLeft <= 4, atEnd });
  }, [measure, members.length]);

  // Ukur setelah tata letak selesai (lebar kartu bergantung pada viewport).
  useEffect(() => {
    const frame = requestAnimationFrame(update);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const move = (dir) => {
    const m = measure();
    if (!m) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    m.t.scrollBy({ left: dir * m.step, behavior: reduce ? 'auto' : 'smooth' });
  };

  const range = pos.start === pos.end ? pad2(pos.start + 1) : `${pad2(pos.start + 1)}–${pad2(pos.end + 1)}`;

  return (
    <>
      <div className="gp-wrap">
        <SectionHead
          id="kawan-title"
          label="Kawan Galapagos"
          title="Keluarga Galapagos"
          text="Berawal dari SISPALA, lalu melangkah bersama di Perkumpulan hingga Yayasan sebagai satu keluarga besar."
          aside={(
            <div className="gp-gallery__bar">
              <p className="gp-gallery__count" aria-live="polite">{range} / {pad2(members.length)}</p>
              <button type="button" className="gp-gallery__btn" onClick={() => move(-1)} disabled={pos.atStart} aria-label="Sebelumnya">
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" className="gp-gallery__btn" onClick={() => move(1)} disabled={pos.atEnd} aria-label="Berikutnya">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        />
      </div>
      <ul ref={trackRef} className="gp-gallery__track" onScroll={update} tabIndex={0} aria-label="Galeri Kawan Galapagos, geser ke samping">
        {members.map((m) => (
          <li key={m.name} className="gp-gallery__card">
            {m.foto ? (
              <div className="gp-gallery__photo">
                <img src={m.foto.src} alt={m.foto.alt} loading="lazy" decoding="async" />
              </div>
            ) : (
              <div className="gp-gallery__photo gp-gallery__photo--logo">
                <img src="/logo-galapagos.png" alt="" loading="lazy" decoding="async" />
                <span className="gp-gallery__soon">Potret menyusul</span>
              </div>
            )}
            <p className="gp-gallery__name">{m.name}</p>
            <p className="gp-label">{m.role}</p>
            <p className="gp-gallery__quote">“{m.quote}”</p>
            {m.foto && <p className="gp-gallery__credit">Foto: {m.foto.caption}. Sumber: {m.foto.credit.via}.</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function YayasanPage({ onNavigateTo }) {
  useConsumePendingAnchor();

  return (
    <ProfileRoot>
      <SiteHeader current="beranda" onNavigateTo={onNavigateTo} />

      <main>
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <Hero
          foto={FOTO.padangGadoGado}
          strip={(
            <div className="gp-fthbar">
              <div className="gp-wrap gp-fthbar__inner">
                <img className="gp-fthbar__logo" src={festivalLogo} alt="Logo Festival Tanam Hulu" width="64" height="64" />
                <div>
                  <p className="gp-label">Agenda utama Galapagos · 2026</p>
                  <p className="gp-fthbar__title">
                    Festival Tanam Hulu <span>— 60.000 bibit untuk hulu DAS Batang Kuranji.</span>
                  </p>
                </div>
                <button type="button" className="gp-btn gp-btn--primary" onClick={() => onNavigateTo('home')}>
                  Kunjungi Festival <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          )}
          label="Dari Ranah Minang untuk Bumi Sejak 1986"
          title={['Halo! Kami', 'Galapagos.']}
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
              text="Bukan sekadar organisasi. Ini adalah keluarga besar yang tumbuh bersama alam Sumatera Barat selama lebih dari tiga dekade."
            />
            <ol className="gp-chapters">
              {MILESTONES.map((m) => (
                <li key={m.year}>
                  <div>
                    <p className="gp-chapters__year">{m.year}</p>
                    <h3>{m.phase}</h3>
                    <p className="gp-body">{m.desc}</p>
                  </div>
                  <Photo foto={m.foto} ratio="landscape" />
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
              text="Tiga pilar utama yang menopang setiap langkah Perkumpulan Galapagos di lapangan."
            />
            <Photo foto={FOTO.hutanGamaran} ratio="wide" />
            <ol className="gp-list gp-list--spaced">
              {PILLARS.map((p, i) => (
                <li key={p.tag}>
                  <span className="gp-list__num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="gp-list__title">{p.title}</h3>
                    <p className="gp-label">{p.tag}</p>
                  </div>
                  <div className="gp-list__desc">
                    <p className="gp-body">{p.desc}</p>
                    {p.webgis && (
                      <button type="button" className="gp-link" onClick={() => onNavigateTo('peta')}>
                        Lihat di Peta WebGIS <span aria-hidden="true">→</span>
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Komunitas ────────────────────────────────────────────────── */}
        <section id="komunitas" className="gp-section gp-pb gp-gallery" aria-labelledby="kawan-title">
          <KawanGallery members={GALLERY} />
        </section>

        <section className="gp-section gp-dark gp-quote" aria-label="Kutipan Ketua Yayasan">
          <div className="gp-wrap">
            <figure>
              <blockquote>
                “Menjaga alam Sumatera Barat bukan perkara besar yang hanya bisa dilakukan orang-orang tertentu.
                Ini urusan kita semua — mulai dari hal kecil, bersama-sama, dengan hati yang tulus.”
              </blockquote>
              <figcaption className="gp-quote__by">
                <p className="gp-quote__name">Romelson Candra</p>
                <p className="gp-label gp-label--strong">Ketua Yayasan Galapagos Lestari Indonesia</p>
              </figcaption>
            </figure>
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
              <div className="gp-actions">
                <button type="button" className="gp-btn gp-btn--solid" onClick={() => scrollToAnchor('kontak')}>
                  Gabung Jadi Kawan Relawan <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="gp-btn gp-btn--line" onClick={() => scrollToAnchor('kontak')}>
                  Dukung Gerakan Kami <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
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

import React from 'react';
import { GLOBAL_SPONSORS, LOCAL_SPONSORS } from '../data/sponsors';

const FOTO_HERO = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=2000&q=85';

// Tinggi dasar logo diambil dari kelas `sm:h-N` di data sponsor (N × 4 px), lalu
// diperkecil lewat CSS agar proporsi emblem dan wordmark tetap seimbang.
// Di atas foto: pakai varian reverse resmi bila ada; tanpa itu, logo asli diberi
// pelat netral (`latar`). Logo lain tampil apa adanya.
function LogoMitra({ name, src, h, reverse, hReverse, latar }) {
  const kelas = reverse ? hReverse || h : h;
  const n = Number((/sm:h-(\d+)/.exec(kelas) || /h-(\d+)/.exec(kelas) || [])[1]) || 10;
  const logo = (
    <img src={reverse || src} alt={name} title={name} decoding="async" style={{ '--tinggi': n * 4 }} />
  );
  return latar ? <span className="ft-mitra__pelat">{logo}</span> : logo;
}

export default function Hero({ onNavigateToMap, onScrollToTimeline }) {
  return (
    <section className="gp-hero ft-hero" aria-labelledby="ft-hero-title">
      <img className="gp-hero__img" src={FOTO_HERO} alt="" fetchpriority="high" decoding="async" />
      <div className="gp-hero__scrim" aria-hidden="true" />
      <div className="gp-wrap gp-hero__content">
        <p className="gp-label gp-label--strong">Hulu DAS Batang Kuranji · Kota Padang</p>
        <h1 id="ft-hero-title" className="gp-h1">
          <span>Menyemai Lereng,</span>
          <span>Selamatkan Padang</span>
        </h1>
        <p className="gp-hero__line">
          Program restorasi ekosistem yang difokuskan pada satu kawasan prioritas: hulu Daerah Aliran Sungai (DAS)
          Batang Kuranji, mencakup Kecamatan Pauh dan Kuranji.
        </p>
        <div className="gp-actions">
          <button type="button" className="gp-btn gp-btn--primary" onClick={onScrollToTimeline}>
            Jelajahi Program <span aria-hidden="true">↓</span>
          </button>
          <button type="button" className="gp-btn gp-btn--line" onClick={onNavigateToMap}>
            Lihat WebGIS <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="gp-label ft-hero__meta">
          Aksi Tanam 14–31 Desember 2026 · Guo &amp; Batu Busuak · Hulu DAS Batang Kuranji
        </p>
      </div>

      {/* Logo pendukung di sudut kanan foto: BUMN & Danantara di atas, mitra lain di bawah. */}
      <div className="ft-mitra ft-mitra--atas" role="group" aria-label="Didukung oleh">
        <p className="ft-mitra__label">Didukung oleh</p>
        <div className="ft-mitra__logo">
          {GLOBAL_SPONSORS.map((s) => <LogoMitra key={s.name} {...s} />)}
        </div>
      </div>
      <div className="ft-mitra ft-mitra--bawah" role="group" aria-label="Mitra dan pendukung">
        <p className="ft-mitra__label">Mitra &amp; pendukung</p>
        <div className="ft-mitra__logo">
          {LOCAL_SPONSORS.map((s) => <LogoMitra key={s.name} {...s} />)}
        </div>
      </div>
    </section>
  );
}

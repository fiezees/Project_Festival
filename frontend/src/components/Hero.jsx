import React from 'react';
import { GLOBAL_SPONSORS, LOCAL_SPONSORS } from '../data/sponsors';

const FOTO_HERO = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=2000&q=85';

function LogoMitra({ name, src, h }) {
  return <img src={src} alt={name} title={name} loading="lazy" decoding="async" className={h} />;
}

export default function Hero({ onNavigateToMap, onScrollToTimeline }) {
  return (
    <>
      <section className="gp-hero" aria-labelledby="ft-hero-title">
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
      </section>

      <section className="ft-mitra" aria-label="Pendukung Festival Tanam Hulu">
        <div className="gp-wrap">
          <div className="ft-mitra__baris ft-reveal">
            <h2 className="gp-label gp-label--strong">Didukung oleh</h2>
            <div className="ft-mitra__logo">
              {GLOBAL_SPONSORS.map((s) => <LogoMitra key={s.name} {...s} />)}
            </div>
          </div>
          <div className="ft-mitra__baris ft-reveal">
            <h2 className="gp-label gp-label--strong">Mitra &amp; pendukung</h2>
            <div className="ft-mitra__logo">
              {LOCAL_SPONSORS.map((s) => <LogoMitra key={s.name} {...s} />)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

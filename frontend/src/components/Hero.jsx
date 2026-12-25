import React from 'react';
import { GLOBAL_SPONSORS, LOCAL_SPONSORS } from '../data/sponsors';

function SponsorLogo({ name, src, h }) {
  return (
    <img
      src={src}
      alt={name}
      title={name}
      loading="lazy"
      decoding="async"
      className={`${h} w-auto object-contain shrink-0`}
    />
  );
}

export default function Hero({ onNavigateToMap, onScrollToTimeline }) {
  const bgImageUrl = "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=2000&q=85";

  return (
    <section className="relative min-h-[85vh] flex flex-col justify-center bg-[#063F35] overflow-hidden">
      
      {/* Background Image with Dark Gradient Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${bgImageUrl}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#063F35]/90 via-[#063F35]/60 to-[#063F35]/80" />

      {/* Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full py-16 lg:py-12">
        <div className="max-w-2xl space-y-8">

          {/* Sponsor nasional */}
          <div
            aria-label="Didukung oleh"
            className="inline-flex items-center gap-5 sm:gap-7 bg-white/95 rounded-full px-5 sm:px-7 py-2.5 shadow-lg shadow-black/20"
          >
            {GLOBAL_SPONSORS.map((s) => (
              <SponsorLogo key={s.name} {...s} />
            ))}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Menyemai Lereng,<br />Selamatkan Padang
          </h1>

          <p className="text-lg text-white/80 max-w-xl leading-relaxed">
            Program restorasi ekosistem yang difokuskan pada satu kawasan prioritas: hulu Daerah Aliran Sungai (DAS) Batang Kuranji, mencakup Kecamatan Pauh dan Kuranji.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button
              onClick={onScrollToTimeline}
              className="bg-[#F4B91F] hover:bg-[#e3a918] text-[#063F35] font-semibold px-6 py-3 rounded-lg transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-yellow/30 active:scale-95 cursor-pointer"
            >
              Jelajahi Program
            </button>

            <button
              onClick={onNavigateToMap}
              className="border border-white/40 hover:bg-white/10 text-white font-medium px-6 py-3 rounded-lg transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg active:scale-95 cursor-pointer"
            >
              Lihat WebGIS
            </button>
          </div>

          <div className="pt-8 border-t border-white/20 mt-8">
            <p className="text-sm text-white/70">
              Aksi Tanam 14–31 Desember 2026 · Guo &amp; Batu Busuak · Hulu DAS Batang Kuranji
            </p>
          </div>

        </div>

        {/* Mitra & pendukung daerah */}
        <div className="mt-12 lg:mt-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
            Mitra &amp; Pendukung
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-6 gap-y-4 sm:gap-x-8 bg-white/95 rounded-2xl lg:rounded-full px-5 sm:px-8 py-3 shadow-lg shadow-black/20">
            {LOCAL_SPONSORS.map((s) => (
              <SponsorLogo key={s.name} {...s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

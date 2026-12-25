import React from 'react';
import { ExternalLink, ChevronRight } from 'lucide-react';
import { warnaKategori, fotoGagal, dariInstagram } from '../data/berita';

/**
 * Pembungkus kartu berita. Berita dari media lain (punya sumberUrl) dibuka langsung di
 * situs aslinya pada tab baru; berita tulisan sendiri dibuka lewat onOpen.
 */
export function TautanBerita({ article, onOpen, className, children }) {
  if (article.eksternal) {
    return (
      <a
        href={article.sumberUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={`${article.title} (buka di ${article.sumberNama}, tab baru)`}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onOpen?.(article)} className={`text-left w-full ${className}`}>
      {children}
    </button>
  );
}

export function LencanaKategori({ nama, kecil = false }) {
  return (
    <span
      className={`inline-block text-white font-bold uppercase tracking-wide rounded ${
        kecil ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-2.5 py-1'
      }`}
      style={{ backgroundColor: warnaKategori(nama) }}
    >
      {nama}
    </span>
  );
}

/** Baris bawah kartu: "Baca di ANTARA Sumbar ↗" atau "Baca artikel ›". */
export function AjakanBaca({ article }) {
  if (article.eksternal) {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-[#2E8068] group-hover:text-[#063F35]">
        {dariInstagram(article) ? 'Lihat di Instagram' : `Baca di ${article.sumberNama}`}
        <ExternalLink className="w-3.5 h-3.5" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-[#2E8068] group-hover:text-[#063F35]">
      Baca artikel
      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
    </span>
  );
}

/** Label sumber di atas foto, mis. "ANTARA Sumbar". */
export function LencanaSumber({ article }) {
  if (!article.eksternal) return null;
  return (
    <span className="inline-flex items-center gap-1 bg-white/95 text-[#063F35] text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
      <ExternalLink className="w-3 h-3" />
      {article.sumberNama}
    </span>
  );
}


/**
 * Foto kartu berita. Gambar Instagram (sering potret 9:16 dengan judul di atas) ditampilkan
 * utuh di atas latar buram dari gambar yang sama, supaya tulisannya tidak terpotong.
 */
export function FotoBerita({ article, className = '' }) {
  if (dariInstagram(article)) {
    return (
      <div className={`relative overflow-hidden bg-[#063F35] ${className}`}>
        <img src={article.image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60" />
        <img
          src={article.image}
          alt=""
          loading="lazy"
          onError={fotoGagal}
          className="absolute inset-0 w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500"
        />
      </div>
    );
  }
  return (
    <div className={`overflow-hidden bg-gray-100 ${className}`}>
      <img
        src={article.image}
        alt=""
        loading="lazy"
        onError={fotoGagal}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    </div>
  );
}

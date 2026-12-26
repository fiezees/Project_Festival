import React from 'react';
import { warnaKategori, fotoGagal, dariInstagram } from '../data/berita';

/**
 * Pembungkus kartu berita. Berita dari media lain (punya sumberUrl) dibuka langsung di
 * situs aslinya pada tab baru; berita tulisan sendiri dibuka lewat onOpen.
 */
export function TautanBerita({ article, onOpen, className = '', children }) {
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

/** Nama tahap/kategori: label huruf kapital dengan kotak warna kategori di depannya. */
export function LencanaKategori({ nama, kecil = false }) {
  return (
    <span className="ft-kat" style={kecil ? { fontSize: 10 } : undefined}>
      <i aria-hidden="true" style={{ backgroundColor: warnaKategori(nama) }} />
      {nama}
    </span>
  );
}

/** Ajakan di kartu: "Baca di ANTARA Sumbar ↗" atau "Baca artikel →". */
export function AjakanBaca({ article }) {
  if (article.eksternal) {
    return (
      <span className="ft-ajak">
        {dariInstagram(article) ? 'Lihat di Instagram' : `Baca di ${article.sumberNama}`}
        <span aria-hidden="true">↗</span>
      </span>
    );
  }
  return (
    <span className="ft-ajak">
      Baca artikel <span aria-hidden="true">→</span>
    </span>
  );
}

/** Label sumber di atas foto, mis. "ANTARA Sumbar". */
export function LencanaSumber({ article }) {
  if (!article.eksternal) return null;
  return (
    <span className="ft-sumber">
      {article.sumberNama} <span aria-hidden="true">↗</span>
    </span>
  );
}

/**
 * Foto kartu berita. Gambar Instagram (sering potret 9:16 dengan judul di atas) ditampilkan
 * utuh di atas latar buram dari gambar yang sama, supaya tulisannya tidak terpotong.
 * `children` ditaruh di atas foto (mis. label sumber).
 */
export function FotoBerita({ article, className = '', children }) {
  if (dariInstagram(article)) {
    return (
      <div className={`ft-foto ft-foto--ig ${className}`}>
        <img src={article.image} alt="" aria-hidden="true" className="ft-foto__latar" />
        <img src={article.image} alt="" loading="lazy" onError={fotoGagal} className="ft-foto__isi" />
        {children}
      </div>
    );
  }
  return (
    <div className={`ft-foto ${className}`}>
      <img src={article.image} alt="" loading="lazy" onError={fotoGagal} />
      {children}
    </div>
  );
}

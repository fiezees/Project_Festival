import React, { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import PointPhoto from './PointPhoto';
import PointStatus from './PointStatus';
import { formatDateTime, kunciCari, pointLabel, splitSpecies, statusOf } from './portalUtils';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'lokal', label: 'Belum terkirim' },
  { id: 'tayang', label: 'Tayang di peta' },
];

function Slot({ url, kind, point, onEdit }) {
  if (url) {
    return (
      <div className="pt-slot">
        <PointPhoto url={url} alt={kind === 'After' ? 'Foto After, setelah 6 bulan' : 'Foto Before, saat ditanam'} />
      </div>
    );
  }
  return (
    <button
      type="button"
      className="pt-slot pt-slot--empty"
      onClick={() => onEdit(point)}
      aria-label={`Tambah foto ${kind} untuk ${pointLabel(point)}`}
      disabled={point.kirim === 'mengirim'}
    >
      <Plus aria-hidden="true" />
      <span>{kind}</span>
    </button>
  );
}

function PointCard({ point, onOpen, onEdit }) {
  const { nama, latin } = splitSpecies(point.jenis_pohon);
  return (
    <li className="pt-card">
      <div className="pt-diptych">
        <Slot url={point.foto_before_url} kind="Before" point={point} onEdit={onEdit} />
        <Slot url={point.foto_after_url} kind="After" point={point} onEdit={onEdit} />
      </div>
      <h3>
        <button type="button" className="pt-card__open" onClick={() => onOpen(point.id)}>
          {nama}
        </button>
        <span className="pt-code">{pointLabel(point)}</span>
      </h3>
      {latin && <p className="pt-card__latin">{latin}</p>}
      <p className="pt-card__place">{point.lokasi_nama}</p>
      <PointStatus point={point} />
    </li>
  );
}

/** Kotak pencarian ID pohon: untuk menemukan pohon yang sama saat mengunggah foto After. */
function CariPohon({ value, onChange, jumlah }) {
  return (
    <div className="pt-search" role="search">
      <label htmlFor="pt-cari" className="pt-field__label">Cari ID pohon</label>
      <div className="pt-search__box">
        <Search aria-hidden="true" />
        <input
          id="pt-cari"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Ketik ID dari kartu laminasi"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button type="button" className="pt-iconbtn" onClick={() => onChange('')} aria-label="Hapus pencarian"><X /></button>
        )}
      </div>
      {value.trim() && (
        <p className="pt-hint" aria-live="polite">
          {jumlah ? `${jumlah} titik cocok.` : 'Tidak ada titik dengan ID ini.'}
        </p>
      )}
    </div>
  );
}

/** Cocok dengan ID pohon (tanda hubung dan spasi diabaikan), kode titik lama, atau jenis tanaman. */
function cocok(point, kunci) {
  return [point.kode_pohon, pointLabel(point), point.jenis_pohon].some((v) => kunciCari(v).includes(kunci));
}

export default function PlantingGallery({ points, loading, error, dataPada, filter, onFilter, onRetry, onOpen, onEdit }) {
  const [cari, setCari] = useState('');
  const kunci = kunciCari(cari);
  const countOf = (id) => (id === 'all' ? points.length : points.filter((p) => statusOf(p) === id).length);
  // Saat mencari, semua titik ikut dicari apa pun saringan statusnya.
  const visible = kunci
    ? points.filter((p) => cocok(p, kunci))
    : filter === 'all' ? points : points.filter((p) => statusOf(p) === filter);

  return (
    <section className="pt-wrap pt-gallery" aria-labelledby="pt-gallery-title" aria-busy={loading}>
      <div className="pt-gallery__head">
        <div>
          <h2 id="pt-gallery-title">Riwayat titik tanam</h2>
          {points.length > 0 && (
            <p>Terbaru di depan. Kiri foto saat ditanam, kanan foto setelah 6 bulan.</p>
          )}
          {dataPada && <p>Data server terakhir diperbarui {formatDateTime(dataPada)}.</p>}
        </div>
        {points.length > 0 && !kunci && (
          <div className="pt-filters" role="group" aria-label="Saring menurut status">
            {FILTERS.filter(({ id }) => id === 'all' || id === filter || countOf(id) > 0).map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)}>
                {label} <span>{countOf(id)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {points.length > 0 && <CariPohon value={cari} onChange={setCari} jumlah={kunci ? visible.length : 0} />}

      {error && (
        <div className="pt-banner" role="alert">
          <p>{error}</p>
          <button type="button" className="pt-textbtn" onClick={onRetry}>Coba lagi</button>
        </div>
      )}

      {visible.length > 0 ? (
        <ul className="pt-grid">
          {visible.map((point) => (
            <PointCard key={point.id} point={point} onOpen={onOpen} onEdit={onEdit} />
          ))}
        </ul>
      ) : loading ? (
        <ul className="pt-grid" aria-label="Memuat riwayat">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="pt-card pt-card--loading"><div className="pt-diptych" /></li>
          ))}
        </ul>
      ) : kunci ? (
        <p className="pt-empty">
          <strong>ID “{cari.trim()}” tidak ditemukan.</strong>
          Periksa lagi tulisan di kartu laminasi. Titik yang dicatat dari ponsel lain muncul setelah halaman disegarkan.
        </p>
      ) : points.length > 0 ? (
        <p className="pt-empty">Tidak ada titik dengan status ini.</p>
      ) : !error && (
        <p className="pt-empty">
          <strong>Belum ada titik tanam.</strong>
          Saat menanam di lapangan, tekan “Catat titik tanam” untuk merekam koordinat dan foto pohon pertama.
        </p>
      )}
    </section>
  );
}

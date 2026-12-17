import React from 'react';
import { Plus } from 'lucide-react';
import PointPhoto from './PointPhoto';
import PointStatus from './PointStatus';
import { formatDateTime, pointLabel, splitSpecies, statusOf } from './portalUtils';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'lokal', label: 'Belum terkirim' },
  { id: 'approved', label: 'Tayang' },
  { id: 'pending', label: 'Menunggu' },
  { id: 'rejected', label: 'Perlu revisi' },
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

export default function PlantingGallery({ points, loading, error, dataPada, filter, onFilter, onRetry, onOpen, onEdit }) {
  const countOf = (id) => (id === 'all' ? points.length : points.filter((p) => statusOf(p) === id).length);
  const visible = filter === 'all' ? points : points.filter((p) => statusOf(p) === filter);
  const rejected = countOf('rejected');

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
        {points.length > 0 && (
          <div className="pt-filters" role="group" aria-label="Saring menurut status">
            {FILTERS.filter(({ id }) => id === 'all' || id === filter || countOf(id) > 0).map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)}>
                {label} <span>{countOf(id)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="pt-banner" role="alert">
          <p>{error}</p>
          <button type="button" className="pt-textbtn" onClick={onRetry}>Coba lagi</button>
        </div>
      )}

      {rejected > 0 && filter !== 'rejected' && (
        <div className="pt-banner">
          <p>{rejected} titik perlu diperbaiki sebelum bisa tayang di peta.</p>
          <button type="button" className="pt-textbtn" onClick={() => onFilter('rejected')}>Lihat titiknya</button>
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

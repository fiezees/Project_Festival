import React, { useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import PortalDialog from './PortalDialog';
import PointPhoto from './PointPhoto';
import PointStatus from './PointStatus';
import { formatDate, formatPointCode, splitSpecies, statusOf } from './portalUtils';

function DetailPhoto({ url, title, note, onView, onAdd }) {
  return (
    <figure>
      {url ? (
        <button type="button" className="pt-slot" onClick={onView} aria-label={`Perbesar foto ${title}`}>
          <PointPhoto url={url} alt={`Foto ${title}, ${note}`} lazy={false} />
        </button>
      ) : (
        <button type="button" className="pt-slot pt-slot--empty" onClick={onAdd}>
          <Plus aria-hidden="true" />
          <span>Tambah foto {title}</span>
        </button>
      )}
      <figcaption><strong>{title}</strong> {note}</figcaption>
    </figure>
  );
}

export default function PointDetail({ point, order, onClose, onEdit, onView, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const code = formatPointCode(point.id);
  const { nama, latin } = splitSpecies(point.jenis_pohon);
  const edit = () => onEdit(point);

  const confirmDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await onDelete(point.id);
    } catch (err) {
      setError(`Titik belum terhapus. ${err.message || 'Coba lagi.'}`);
      setDeleting(false);
    }
  };

  const rows = [
    ['Lokasi', point.lokasi_nama],
    ['Koordinat', (
      <a key="maps" href={`https://www.google.com/maps?q=${point.latitude},${point.longitude}`} target="_blank" rel="noreferrer">
        {point.latitude}, {point.longitude}
        <ArrowUpRight aria-hidden="true" />
      </a>
    )],
    point.umur_tanam_bulan != null && ['Umur tanam', `${point.umur_tanam_bulan} bulan`],
    point.jangka_hidup_tahun != null && ['Estimasi hidup', `${point.jangka_hidup_tahun} tahun`],
    formatDate(point.created_at) && ['Dicatat', formatDate(point.created_at)],
    formatDate(point.updated_at) && ['Diperbarui', formatDate(point.updated_at)],
  ].filter(Boolean);

  return (
    <PortalDialog className="pt-sheet" label={`Detail titik ${code}`} onClose={onClose}>
      <div className="pt-sheet__head">
        <p>Pohon ke-{order} <span className="pt-code">{code}</span></p>
        <button type="button" className="pt-iconbtn" onClick={onClose} aria-label="Tutup"><X /></button>
      </div>

      <div className="pt-sheet__body">
        <h2 className="pt-sheet__title">{nama}</h2>
        {latin && <p className="pt-sheet__latin">{latin}</p>}
        <PointStatus point={point} />

        {point.catatan_verifikasi && (
          <div className={`pt-note ${statusOf(point) === 'rejected' ? 'pt-note--rejected' : ''}`}>
            <strong>Catatan panitia</strong>
            <p>{point.catatan_verifikasi}</p>
          </div>
        )}

        <div className="pt-pair">
          <DetailPhoto url={point.foto_before_url} title="Before" note="saat ditanam" onView={() => onView('before')} onAdd={edit} />
          <DetailPhoto url={point.foto_after_url} title="After" note="setelah 6 bulan" onView={() => onView('after')} onAdd={edit} />
        </div>

        <dl className="pt-rows">
          {rows.map(([term, value]) => (
            <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>

      <div className="pt-sheet__foot">
        {error && <p className="pt-error" role="alert">{error}</p>}
        {confirming ? (
          <>
            <p className="pt-sheet__ask">Hapus {code} beserta fotonya? Tindakan ini tidak bisa dibatalkan.</p>
            <div className="pt-actions">
              <button type="button" className="pt-btn" autoFocus disabled={deleting} onClick={() => setConfirming(false)}>Batal</button>
              <button type="button" className="pt-btn pt-btn--danger" disabled={deleting} onClick={confirmDelete}>
                {deleting ? 'Menghapus…' : 'Hapus titik'}
              </button>
            </div>
          </>
        ) : (
          <div className="pt-actions">
            {statusOf(point) !== 'approved' && (
              <button type="button" className="pt-textbtn pt-textbtn--danger" onClick={() => setConfirming(true)}>Hapus titik</button>
            )}
            <button type="button" className="pt-btn pt-btn--solid" onClick={edit}>
              {point.foto_after_url ? 'Edit data' : 'Edit atau tambah After'}
            </button>
          </div>
        )}
      </div>
    </PortalDialog>
  );
}

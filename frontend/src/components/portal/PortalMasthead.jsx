import React from 'react';
import { Plus } from 'lucide-react';

export default function PortalMasthead({ namaTim, lokasi, ketua, jumlahAnggota, stats, onAdd }) {
  const facts = [
    lokasi && ['Lokasi', lokasi],
    ketua && ['Ketua', ketua],
    jumlahAnggota > 0 && ['Anggota', `${jumlahAnggota} orang`],
  ].filter(Boolean);

  return (
    <section className="pt-masthead">
      <div className="pt-wrap pt-masthead__inner">
        <div className="pt-masthead__team">
          <h1 className="pt-title">{namaTim}</h1>
          {facts.length > 0 ? (
            <dl className="pt-facts">
              {facts.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="pt-masthead__note">Kelompok peserta Festival Tanam Hulu</p>
          )}
          <button type="button" className="pt-btn pt-btn--accent" onClick={onAdd}>
            <Plus aria-hidden="true" />
            Catat titik tanam
          </button>
        </div>

        <div className="pt-tally">
          <p className="pt-tally__count">
            <strong>{stats.total_submitted}</strong>
            <span>pohon terdata</span>
          </p>
          <dl className="pt-tally__stats">
            <div><dt>Disetujui</dt><dd>{stats.total_approved}</dd></div>
            <div><dt>Menunggu</dt><dd>{stats.total_pending}</dd></div>
            {stats.total_rejected > 0 && <div><dt>Perlu revisi</dt><dd>{stats.total_rejected}</dd></div>}
          </dl>
        </div>
      </div>
    </section>
  );
}

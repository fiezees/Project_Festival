import React from 'react';
import { Plus } from 'lucide-react';

const MAX_SEGMENTS = 60;

/** Satu ruas = satu pohon target. Target besar memakai bilah proporsional. */
function TargetMeter({ approved, pending, target }) {
  const label = `${approved} dari ${target} pohon terverifikasi, ${pending} menunggu verifikasi`;
  if (target <= MAX_SEGMENTS) {
    return (
      <div className="pt-meter" role="img" aria-label={label}>
        {Array.from({ length: target }, (_, i) => (
          <span key={i} className={i < approved ? 'is-approved' : i < approved + pending ? 'is-pending' : undefined} />
        ))}
      </div>
    );
  }
  const approvedPct = Math.min(100, (approved / target) * 100);
  return (
    <div className="pt-meter pt-meter--bar" role="img" aria-label={label}>
      <span className="is-approved" style={{ width: `${approvedPct}%` }} />
      <span className="is-pending" style={{ width: `${Math.min(100 - approvedPct, (pending / target) * 100)}%` }} />
    </div>
  );
}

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

        <div className="pt-target">
          <p className="pt-target__count">
            <strong>{stats.total_approved}</strong>
            <span>dari {stats.target_pohon} pohon terverifikasi</span>
          </p>
          <TargetMeter
            approved={stats.total_approved}
            pending={stats.total_pending}
            target={stats.target_pohon}
          />
          <dl className="pt-target__stats">
            <div><dt><i className="is-approved" />Disetujui</dt><dd>{stats.total_approved}</dd></div>
            <div><dt><i className="is-pending" />Menunggu</dt><dd>{stats.total_pending}</dd></div>
            <div><dt>Total dicatat</dt><dd>{stats.total_submitted}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

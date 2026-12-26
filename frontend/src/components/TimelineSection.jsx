import React, { useCallback, useState } from 'react';
import { FileText } from 'lucide-react';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';
import LaporanPdf from './LaporanPdf';
import { SectionHead } from './profile/ProfileShell';

const STATUS = {
  selesai: 'Selesai',
  berlangsung: 'Sedang berlangsung',
  mendatang: 'Mendatang',
};

function BarisTahap({ item, onNavigateToNews, onBukaLaporan }) {
  const adaDokumentasi = onNavigateToNews && item.status !== 'mendatang';

  return (
    <li className={`is-${item.status}`}>
      <div className="ft-tahap__kepala">
        <p className="ft-tahap__no tabular-nums" aria-label={`Tahap ${item.step}`}>
          {String(item.step).padStart(2, '0')}
        </p>
        <p className={`ft-status is-${item.status}`}>{STATUS[item.status]}</p>
      </div>

      <div>
        <p className="gp-label">{item.date}</p>
        <h3 className="ft-tahap__judul">{item.title}</h3>
      </div>

      <div className="ft-tahap__isi">
        <p className="gp-body">{item.description}</p>
        {item.sorotan && (
          <dl className="ft-sorotan">
            {item.sorotan.map(([nilai, ket]) => (
              <div key={ket}>
                <dt className="tabular-nums">{nilai}</dt>
                <dd>{ket}</dd>
              </div>
            ))}
          </dl>
        )}

        {(item.laporan || adaDokumentasi) && (
          <div className="ft-tahap__aksi">
            {item.laporan && item.laporanUrl ? (
              <button
                type="button"
                className="gp-link"
                onClick={() => onBukaLaporan(item)}
                aria-label={`Baca Laporan ${item.laporan}: ${item.laporanJudul}`}
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                Laporan {item.laporan}
              </button>
            ) : item.laporan ? (
              <span className="ft-mati">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                Laporan {item.laporan}
              </span>
            ) : null}
            {adaDokumentasi && (
              <button type="button" className="gp-link" onClick={() => onNavigateToNews(item.kategori)}>
                Lihat dokumentasi <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function TimelineSection({ onNavigateToNews }) {
  const tahapan = TIMELINE_DATA.map((t) => ({ ...t, status: statusTahap(t) }));
  const [laporan, setLaporan] = useState(null);
  const tutupLaporan = useCallback(() => setLaporan(null), []);

  return (
    <section id="timeline-section" className="gp-section gp-pb" aria-labelledby="ft-timeline-title">
      <div className="gp-wrap">
        <div className="ft-reveal">
          <SectionHead
            id="ft-timeline-title"
            label="Agenda Kegiatan"
            title="Timeline Festival Tanam Hulu"
            text="Delapan tahap kegiatan, mulai September 2026 hingga April 2027."
            aside={<p className="gp-label">{tahapan.length} tahap</p>}
          />
        </div>

        <ol className="ft-tahap ft-stagger">
          {tahapan.map((item) => (
            <BarisTahap key={item.step} item={item} onNavigateToNews={onNavigateToNews} onBukaLaporan={setLaporan} />
          ))}
        </ol>
      </div>

      {laporan && (
        <LaporanPdf
          kode={laporan.laporan}
          judul={laporan.laporanJudul}
          url={laporan.laporanUrl}
          onClose={tutupLaporan}
        />
      )}
    </section>
  );
}

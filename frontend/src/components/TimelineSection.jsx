import React, { useCallback, useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';
import LaporanPdf from './LaporanPdf';

const STATUS = {
  selesai: 'Selesai',
  berlangsung: 'Sedang berlangsung',
  mendatang: 'Mendatang',
};

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PENUH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

// "9 Sep 2026", "9–23 Sep 2026", "1 Jan–31 Mar 2027", atau "April 2027" bila satu bulan penuh.
function tanggalRingkas({ mulai, selesai }) {
  const [y1, m1, d1] = mulai.split('-').map(Number);
  const [y2, m2, d2] = selesai.split('-').map(Number);
  const akhirBulan = new Date(y2, m2, 0).getDate();
  if (y1 === y2 && m1 === m2 && d1 === 1 && d2 === akhirBulan) return `${BULAN_PENUH[m1 - 1]} ${y1}`;
  if (mulai === selesai) return `${d1} ${BULAN[m1 - 1]} ${y1}`;
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${BULAN[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${d1} ${BULAN[m1 - 1]}–${d2} ${BULAN[m2 - 1]} ${y2}`;
  return `${d1} ${BULAN[m1 - 1]} ${y1}–${d2} ${BULAN[m2 - 1]} ${y2}`;
}

// Tahap yang dibuka pertama kali: yang sedang berjalan, lalu yang berikutnya, lalu yang terakhir.
function tahapAwal(tahapan) {
  return (
    tahapan.find((t) => t.status === 'berlangsung') ||
    tahapan.find((t) => t.status === 'mendatang') ||
    tahapan[tahapan.length - 1]
  ).step;
}

// Di layar sempit alur menjadi daftar tegak dan detail dibuka tepat di bawah tahap yang dipilih.
function useLayarSempit(query = '(max-width: 1023px)') {
  const [cocok, setCocok] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const ubah = () => setCocok(mq.matches);
    ubah();
    mq.addEventListener('change', ubah);
    return () => mq.removeEventListener('change', ubah);
  }, [query]);
  return cocok;
}

function DetailTahap({ item, onNavigateToNews, onBukaLaporan }) {
  const adaDokumentasi = onNavigateToNews && item.status !== 'mendatang';

  return (
    <div className="ft-detail" id="ft-detail-tahap">
      <div className="ft-detail__kepala">
        <p className="ft-detail__meta">
          {item.date} · <span className={`is-${item.status}`}>{STATUS[item.status]}</span>
        </p>
        <h3 className="ft-detail__judul">
          <span className="ft-detail__no">Tahap {item.step}</span>
          {item.title}
        </h3>
      </div>

      <div className="ft-detail__isi">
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
      </div>

      {(item.laporan || adaDokumentasi) && (
        <div className="ft-detail__aksi">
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
  );
}

export default function TimelineSection({ onNavigateToNews }) {
  const tahapan = TIMELINE_DATA.map((t) => ({ ...t, status: statusTahap(t) }));
  const [dipilih, setDipilih] = useState(() => tahapAwal(tahapan));
  const [laporan, setLaporan] = useState(null);
  const tutupLaporan = useCallback(() => setLaporan(null), []);
  const sempit = useLayarSempit();
  const aktif = tahapan.find((t) => t.step === dipilih) || tahapan[0];

  const detail = <DetailTahap item={aktif} onNavigateToNews={onNavigateToNews} onBukaLaporan={setLaporan} />;

  return (
    <section id="timeline-section" className="gp-section gp-pb" aria-labelledby="ft-timeline-title">
      <div className="gp-wrap">
        <div className="ft-kepala ft-reveal">
          <div className="gp-head__rule">
            <p className="gp-label">Rangkaian kegiatan</p>
          </div>
          <div className="ft-kepala__isi">
            <h2 id="ft-timeline-title" className="gp-h2">Timeline Festival Tanam Hulu</h2>
            <p className="gp-body">
              September 2026 – April 2027. Delapan tahapan, dari konsolidasi hingga perawatan dan pemberian insentif.
              Pilih tahap untuk melihat detailnya.
            </p>
          </div>
        </div>

        <ol className="ft-alur ft-reveal">
          {tahapan.map((item) => {
            const terpilih = item.step === dipilih;
            return (
              <li key={item.step} className={`ft-alur__tahap is-${item.status}${terpilih ? ' is-dipilih' : ''}`}>
                <button
                  type="button"
                  className="ft-alur__tombol"
                  onClick={() => setDipilih(item.step)}
                  aria-pressed={terpilih}
                  aria-controls="ft-detail-tahap"
                >
                  <span className="ft-alur__bulat tabular-nums" aria-hidden="true">{item.step}</span>
                  <span className="ft-alur__teks">
                    <span className="ft-alur__tanggal">{tanggalRingkas(item)}</span>
                    <span className="ft-alur__judul">
                      <span className="sr-only">Tahap {item.step}: </span>
                      {item.singkat || item.title}
                    </span>
                    {item.status === 'berlangsung' ? (
                      <span className="ft-alur__status">Sedang berlangsung</span>
                    ) : (
                      <span className="sr-only">, {STATUS[item.status]}</span>
                    )}
                  </span>
                </button>
                {sempit && terpilih && detail}
              </li>
            );
          })}
        </ol>

        <ul className="ft-alur-legenda" aria-label="Keterangan status">
          <li><span className="is-selesai" aria-hidden="true" />Selesai</li>
          <li><span className="is-berlangsung" aria-hidden="true" />Berlangsung</li>
          <li><span className="is-mendatang" aria-hidden="true" />Mendatang</li>
        </ul>

        {!sempit && detail}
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

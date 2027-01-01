import React from 'react';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';

// Tahap yang ditampilkan dihitung dari tanggal hari ini terhadap TIMELINE_DATA (mockData.js):
// tahap yang sedang berjalan; di sela dua tahap, tahap berikutnya; setelah tahap 8, "Selesai".
function tahapSekarang() {
  const berjalan = TIMELINE_DATA.find((t) => statusTahap(t) === 'berlangsung');
  if (berjalan) return { label: 'Tahap berjalan', tahap: berjalan };
  const berikut = TIMELINE_DATA.find((t) => statusTahap(t) === 'mendatang');
  if (berikut) return { label: 'Tahap berikutnya', tahap: berikut };
  return { label: 'Rangkaian selesai', tahap: TIMELINE_DATA[TIMELINE_DATA.length - 1] };
}

export default function StatsSection() {
  const kini = tahapSekarang();
  const jumlahTahap = TIMELINE_DATA.length;

  return (
    <section className="ft-pita gp-dark" aria-labelledby="ft-angka-title">
      <div className="gp-wrap">
        <div className="gp-fth__top ft-reveal">
          <h2 id="ft-angka-title" className="gp-label gp-label--strong">Festival dalam angka</h2>
        </div>

        <ul className="ft-angka__list ft-stagger">
          <li>
            <p className="gp-label">Kawasan aksi tanam</p>
            <p className="ft-angka__nilai">2</p>
            <p className="gp-body">Guo dan Batu Busuak</p>
          </li>
          <li>
            <p className="gp-label">{kini.label}</p>
            <p className="ft-angka__nilai tabular-nums">
              {kini.tahap.step}
              <small> / {jumlahTahap}</small>
            </p>
            <p className="gp-body">{kini.tahap.title}</p>
            <div className="ft-progres" aria-hidden="true">
              {TIMELINE_DATA.map((t) => (
                <span key={t.step} className={`is-${statusTahap(t)}`} />
              ))}
            </div>
            <p className="ft-angka__tanggal">{kini.tahap.date}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}

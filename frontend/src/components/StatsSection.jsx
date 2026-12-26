import React from 'react';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';
import { useRingkasanTanam, formatAngka } from '../data/ringkasanTanam';

// Tahap yang ditampilkan dihitung dari tanggal hari ini terhadap TIMELINE_DATA (mockData.js):
// tahap yang sedang berjalan; di sela dua tahap, tahap berikutnya; setelah tahap 8, "Selesai".
function tahapSekarang() {
  const berjalan = TIMELINE_DATA.find((t) => statusTahap(t) === 'berlangsung');
  if (berjalan) return { label: 'Tahap berjalan', tahap: berjalan };
  const berikut = TIMELINE_DATA.find((t) => statusTahap(t) === 'mendatang');
  if (berikut) return { label: 'Tahap berikutnya', tahap: berikut };
  return { label: 'Rangkaian selesai', tahap: TIMELINE_DATA[TIMELINE_DATA.length - 1] };
}

export default function StatsSection({ onNavigateToMap }) {
  const { stats, siap } = useRingkasanTanam();
  const kini = tahapSekarang();
  const jumlahTahap = TIMELINE_DATA.length;
  const total = stats ? formatAngka(stats.total) : siap ? '–' : '…';

  return (
    <section className="ft-pita gp-dark" aria-labelledby="ft-angka-title">
      <div className="gp-wrap">
        <div className="gp-fth__top ft-reveal">
          <h2 id="ft-angka-title" className="gp-label gp-label--strong">Festival dalam angka</h2>
          <p className="gp-label">Data langsung dari kelompok peserta</p>
        </div>

        <div className="ft-angka__utama ft-reveal">
          <div>
            <p className="gp-stat tabular-nums">{total}</p>
            <p className="gp-stat__label">Titik tanam terdata</p>
            <p className="gp-body">
              Pohon yang sudah dicatat kelompok peserta lengkap dengan koordinat, foto, dan ketelitian GPS. Angka ini
              bertambah setiap ada titik baru.
            </p>
          </div>
          {onNavigateToMap && (
            <div className="gp-actions">
              <button type="button" className="gp-btn gp-btn--primary" onClick={onNavigateToMap}>
                Lihat titik di peta <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </div>

        <ul className="ft-angka__list ft-stagger">
          <li>
            <p className="gp-label">Kawasan aksi tanam</p>
            <p className="ft-angka__nilai">2</p>
            <p className="gp-body">Guo dan Batu Busuak</p>
          </li>
          <li>
            <p className="gp-label">Kelompok mencatat</p>
            <p className="ft-angka__nilai tabular-nums">{stats ? formatAngka(stats.jumlah_tim) : '–'}</p>
            <p className="gp-body">
              {stats ? `${formatAngka(stats.jumlah_jenis)} jenis tanaman tercatat` : 'Data dari halaman User'}
            </p>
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

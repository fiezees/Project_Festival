import React from 'react';
import { ArrowRight } from 'lucide-react';
import ScrollReveal from './ScrollReveal';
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

function KartuAngka({ label, nilai, ket, children }) {
  return (
    <div className="h-full rounded-xl border border-white/15 bg-white/[0.04] p-4 sm:p-5 flex flex-col">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">{label}</div>
      <div className="mt-1.5 sm:mt-2 text-3xl lg:text-4xl font-bold tabular-nums">{nilai}</div>
      <div className="mt-1.5 sm:mt-2 text-[13px] sm:text-sm text-white/75 leading-snug">{ket}</div>
      {children}
    </div>
  );
}

export default function StatsSection({ onNavigateToMap }) {
  const { stats, siap } = useRingkasanTanam();
  const kini = tahapSekarang();
  const jumlahTahap = TIMELINE_DATA.length;
  const total = stats ? formatAngka(stats.total) : siap ? '–' : '…';

  return (
    <section className="bg-[#063F35] text-white py-14 lg:py-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

        {/* Angka utama: titik tanam yang benar-benar sudah terdata */}
        <ScrollReveal className="lg:col-span-5">
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F4B91F]">
              Titik tanam terdata
            </span>
            <div className="text-6xl lg:text-7xl font-bold tracking-tight tabular-nums">{total}</div>
            <p className="text-white/70 text-sm max-w-sm leading-relaxed">
              Pohon yang sudah dicatat kelompok peserta lengkap dengan koordinat, foto, dan
              ketelitian GPS. Angka ini bertambah setiap ada titik baru.
            </p>
            {onNavigateToMap && (
              <button
                type="button"
                onClick={onNavigateToMap}
                className="mt-2 inline-flex items-center gap-2 bg-[#F4B91F] hover:bg-[#e3a918] text-[#063F35] font-semibold px-5 py-2.5 rounded-lg text-sm transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                Lihat titik di peta
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </ScrollReveal>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <ScrollReveal className="h-full">
            <KartuAngka label="Kawasan aksi tanam" nilai="2" ket="Guo dan Batu Busuak" />
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="h-full">
            <KartuAngka
              label="Kelompok mencatat"
              nilai={stats ? formatAngka(stats.jumlah_tim) : '–'}
              ket={stats ? `${formatAngka(stats.jumlah_jenis)} jenis tanaman tercatat` : 'Data dari halaman User'}
            />
          </ScrollReveal>
          <ScrollReveal delay={0.16} className="h-full col-span-2 sm:col-span-1">
            <KartuAngka
              label={kini.label}
              nilai={
                <>
                  {kini.tahap.step}
                  <span className="text-lg lg:text-xl font-semibold text-white/50"> / {jumlahTahap}</span>
                </>
              }
              ket={kini.tahap.title}
            >
              <div className="mt-auto pt-4">
                <div className="flex gap-1" aria-hidden="true">
                  {TIMELINE_DATA.map((t) => {
                    const st = statusTahap(t);
                    return (
                      <span
                        key={t.step}
                        className={`h-1 flex-1 rounded-full ${
                          st === 'selesai' ? 'bg-[#2E8068]' : st === 'berlangsung' ? 'bg-[#F4B91F]' : 'bg-white/15'
                        }`}
                      />
                    );
                  })}
                </div>
                <div className="mt-2 text-xs text-white/55">{kini.tahap.date}</div>
              </div>
            </KartuAngka>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

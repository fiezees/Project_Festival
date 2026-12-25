import React from 'react';
import { ArrowRight } from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';
import { useRingkasanTanam, formatAngka } from '../data/ringkasanTanam';

export default function StatsSection({ onNavigateToMap }) {
  const { stats, siap } = useRingkasanTanam();
  const tahapKini =
    TIMELINE_DATA.find((t) => statusTahap(t) === 'berlangsung') ||
    TIMELINE_DATA.find((t) => statusTahap(t) === 'mendatang') ||
    TIMELINE_DATA[TIMELINE_DATA.length - 1];

  const total = stats ? formatAngka(stats.total) : siap ? '–' : '…';

  const lainnya = [
    { value: '2', label: 'Kawasan aksi tanam', ket: 'Guo (Kuranji) · Batu Busuak (Pauh)' },
    {
      value: stats ? formatAngka(stats.jumlah_tim) : '–',
      label: 'Kelompok yang sudah mencatat',
      ket: stats ? `${formatAngka(stats.jumlah_jenis)} jenis tanaman tercatat` : 'Data dari halaman User',
    },
    { value: `Tahap ${tahapKini.step}`, label: tahapKini.title, ket: tahapKini.date },
  ];

  return (
    <section className="bg-[#063F35] text-white py-14 lg:py-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

        {/* Angka utama: titik tanam yang benar-benar sudah terdata */}
        <ScrollReveal className="lg:col-span-5">
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F4B91F]">
              Titik tanam terdata
            </span>
            <div className="text-6xl lg:text-7xl font-bold tracking-tight">{total}</div>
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

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {lainnya.map((stat, index) => (
            <ScrollReveal key={stat.label} delay={index * 0.08}>
              <div className="h-full rounded-xl border border-white/15 bg-white/5 p-5">
                <div className="text-3xl lg:text-4xl font-bold">{stat.value}</div>
                <div className="mt-2 text-sm font-semibold text-white/90 leading-snug">{stat.label}</div>
                <div className="mt-1 text-xs text-white/55 leading-snug">{stat.ket}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

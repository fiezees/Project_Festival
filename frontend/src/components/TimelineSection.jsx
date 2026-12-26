import React, { useCallback, useState } from 'react';
import {
  Calendar, Flag, Users, ClipboardList, Megaphone, GraduationCap, Sprout, MapPin, Award,
  Check, FileText, ArrowRight,
} from 'lucide-react';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';
import ScrollReveal from './ScrollReveal';
import LaporanPdf from './LaporanPdf';

const IKON = { Flag, Users, ClipboardList, Megaphone, GraduationCap, Sprout, MapPin, Award };

const STATUS = {
  selesai: { label: 'Selesai', kelas: 'bg-[#2E8068]/10 text-[#2E8068]' },
  berlangsung: { label: 'Sedang berlangsung', kelas: 'bg-[#F4B91F] text-[#063F35]' },
  mendatang: { label: 'Mendatang', kelas: 'bg-[#063F35]/5 text-[#6b7280]' },
};

function KartuTahap({ item, onNavigateToNews, onBukaLaporan }) {
  const st = STATUS[item.status];
  const berlangsung = item.status === 'berlangsung';
  const adaDokumentasi = onNavigateToNews && item.status !== 'mendatang';

  return (
    <div
      className={`rounded-xl border bg-[#F7F5EF] overflow-hidden ${
        berlangsung ? 'border-[#F4B91F] ring-1 ring-[#F4B91F]/60 shadow-md' : 'border-[#e5e7eb] shadow-sm'
      }`}
    >
      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#2E8068] uppercase tracking-wide">
              Tahap {String(item.step).padStart(2, '0')}
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${st.kelas}`}>{st.label}</span>
          </div>
          <span className="flex items-center gap-1.5 text-sm text-[#6b7280]">
            <Calendar className="w-4 h-4" />
            {item.date}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-semibold text-[#063F35] leading-snug">{item.title}</h3>
        <p className="mt-2 text-[#374151] text-sm leading-relaxed">{item.description}</p>
        {item.sorotan && (
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {item.sorotan.map(([nilai, ket]) => (
              <div key={ket} className="flex items-baseline gap-1.5">
                <dt className="text-lg font-bold text-[#063F35] tabular-nums">{nilai}</dt>
                <dd className="text-[13px] text-[#52615B]">{ket}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {(item.laporan || adaDokumentasi) && (
        <div className="px-4 sm:px-6 py-3 border-t border-[#e5e7eb] flex items-center justify-between gap-3 text-[13px] sm:text-sm whitespace-nowrap">
          {item.laporan && item.laporanUrl ? (
            <button
              type="button"
              onClick={() => onBukaLaporan(item)}
              className="inline-flex items-center gap-1.5 font-semibold text-[#063F35] hover:text-[#2E8068] underline decoration-[#063F35]/25 underline-offset-4 hover:decoration-[#2E8068] cursor-pointer"
              aria-label={`Baca Laporan ${item.laporan}: ${item.laporanJudul}`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              Laporan {item.laporan}
            </button>
          ) : item.laporan ? (
            <span className="inline-flex items-center gap-1.5 text-[#6b7280]">
              <FileText className="w-4 h-4 shrink-0" />
              Laporan {item.laporan}
            </span>
          ) : (
            <span />
          )}
          {adaDokumentasi && (
            <button
              type="button"
              onClick={() => onNavigateToNews(item.kategori)}
              className="inline-flex items-center gap-1 font-semibold text-[#2E8068] hover:text-[#063F35] cursor-pointer"
            >
              <span className="sm:hidden">Dokumentasi</span>
              <span className="hidden sm:inline">Lihat dokumentasi</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function TimelineSection({ onNavigateToNews }) {
  const tahapan = TIMELINE_DATA.map((t) => ({ ...t, status: statusTahap(t) }));
  const [laporan, setLaporan] = useState(null);
  const tutupLaporan = useCallback(() => setLaporan(null), []);

  return (
    <section id="timeline-section" className="py-16 lg:py-24 bg-white text-[#1a1a1a] relative border-t border-[#e5e7eb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <ScrollReveal>
          <div className="max-w-3xl mb-12 lg:mb-16 space-y-3">
            <div className="text-sm tracking-wide text-[#2E8068] uppercase font-semibold">Agenda Kegiatan</div>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#063F35]">Timeline Festival Tanam Hulu</h2>
            <p className="text-[#374151] text-base lg:text-lg max-w-2xl">
              Delapan tahap kegiatan, mulai September 2026 hingga April 2027.
            </p>
          </div>
        </ScrollReveal>

        <ol className="relative">
          {/* Garis: di HP menempel kiri, di desktop di tengah */}
          <div
            className="absolute top-5 bottom-5 left-5 lg:left-1/2 w-[2px] -translate-x-1/2 bg-[#2E8068]/15"
            aria-hidden="true"
          />

          {tahapan.map((item, idx) => {
            const Ikon = IKON[item.icon] || Calendar;
            const kiri = idx % 2 === 0;
            return (
              <li key={item.step} className="relative pb-8 last:pb-0 lg:pb-12">
                <ScrollReveal delay={Math.min(idx, 3) * 0.05}>
                  <div className="relative lg:grid lg:grid-cols-[1fr_5rem_1fr] lg:items-center">
                    {/* Penanda tahap */}
                    <div
                      className={`absolute left-0 top-0 lg:static lg:col-start-2 lg:row-start-1 lg:justify-self-center z-10 w-10 h-10 rounded-full flex items-center justify-center ring-4 ring-white ${
                        item.status === 'mendatang'
                          ? 'bg-white border-2 border-[#2E8068]/30 text-[#2E8068]'
                          : item.status === 'berlangsung'
                            ? 'bg-[#F4B91F] text-[#063F35]'
                            : 'bg-[#063F35] text-white'
                      }`}
                    >
                      {item.status === 'selesai' ? <Check className="w-5 h-5" /> : <Ikon className="w-5 h-5" />}
                    </div>

                    {/* Kartu: selang-seling kiri dan kanan di desktop */}
                    <div className={`pl-14 lg:pl-0 lg:row-start-1 ${kiri ? 'lg:col-start-1' : 'lg:col-start-3'}`}>
                      <KartuTahap item={item} onNavigateToNews={onNavigateToNews} onBukaLaporan={setLaporan} />
                    </div>
                  </div>
                </ScrollReveal>
              </li>
            );
          })}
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

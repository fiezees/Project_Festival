import React from 'react';
import {
  Calendar, Flag, Users, ClipboardList, Megaphone, GraduationCap, Sprout, MapPin, Award,
  Check, FileText, ArrowRight,
} from 'lucide-react';
import { TIMELINE_DATA, statusTahap } from '../data/mockData';
import ScrollReveal from './ScrollReveal';

const IKON = { Flag, Users, ClipboardList, Megaphone, GraduationCap, Sprout, MapPin, Award };

const STATUS = {
  selesai: { label: 'Selesai', kelas: 'bg-[#2E8068]/10 text-[#2E8068]' },
  berlangsung: { label: 'Sedang berlangsung', kelas: 'bg-[#F4B91F] text-[#063F35]' },
  mendatang: { label: 'Mendatang', kelas: 'bg-gray-100 text-gray-600' },
};

export default function TimelineSection({ onNavigateToNews }) {
  const tahapan = TIMELINE_DATA.map((t) => ({ ...t, status: statusTahap(t) }));
  const selesai = tahapan.filter((t) => t.status === 'selesai').length;
  const aktif = tahapan.find((t) => t.status === 'berlangsung');
  const persen = Math.round(((selesai + (aktif ? 0.5 : 0)) / tahapan.length) * 100);

  return (
    <section id="timeline-section" className="py-16 lg:py-24 bg-white text-[#1a1a1a] relative border-t border-[#e5e7eb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">

        {/* Penjelasan singkat */}
        <div className="lg:col-span-4">
          <ScrollReveal className="lg:sticky lg:top-28">
            <div className="space-y-5">
              <div className="text-sm tracking-wide text-[#2E8068] uppercase font-semibold">
                Agenda Kegiatan
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#063F35]">
                Timeline Festival Tanam Hulu
              </h2>
              <p className="text-[#374151] text-base leading-relaxed">
                Festival berjalan dalam delapan tahap, dari September 2026 sampai April 2027.
                Dimulai dari peluncuran dan koordinasi para pihak, lalu persiapan teknis,
                sosialisasi, dan pembekalan peserta. Puncaknya aksi tanam di hulu DAS Batang
                Kuranji, disusul tiga bulan perawatan, dan ditutup dengan insentif bagi kelompok
                yang tanamannya hidup.
              </p>
              <p className="text-[#6b7280] text-sm leading-relaxed">
                Setiap tahap punya dokumentasi di halaman Berita &amp; Kabar. Kode MSR adalah
                laporan kegiatan untuk tahap tersebut.
              </p>

              <div className="rounded-xl border border-[#e5e7eb] bg-[#F7F5EF] p-4 space-y-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">Kemajuan</span>
                  <span className="text-sm font-bold text-[#063F35]">
                    {selesai} dari {tahapan.length} tahap selesai
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white overflow-hidden" aria-hidden="true">
                  <div className="h-full bg-[#2E8068] rounded-full" style={{ width: `${persen}%` }} />
                </div>
                {aktif && (
                  <p className="text-sm text-[#374151]">
                    Sekarang: <span className="font-semibold text-[#063F35]">Tahap {aktif.step} · {aktif.title}</span>
                  </p>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Daftar tahap */}
        <ol className="lg:col-span-8 relative">
          <div className="absolute left-5 top-5 bottom-5 w-[2px] bg-[#2E8068]/15" aria-hidden="true" />
          {tahapan.map((item, idx) => {
            const Ikon = IKON[item.icon] || Calendar;
            const st = STATUS[item.status];
            const berlangsung = item.status === 'berlangsung';
            return (
              <li key={item.step} className="relative pl-16 pb-6 last:pb-0">
                <ScrollReveal delay={Math.min(idx, 4) * 0.05}>
                  <div
                    className={`absolute left-0 top-0 w-10 h-10 rounded-full flex items-center justify-center ring-4 ring-white ${
                      item.status === 'mendatang' ? 'bg-white border-2 border-[#2E8068]/30 text-[#2E8068]' : 'bg-[#063F35] text-white'
                    }`}
                  >
                    {item.status === 'selesai' ? <Check className="w-5 h-5" /> : <Ikon className="w-5 h-5" />}
                  </div>

                  <div
                    className={`rounded-xl border p-5 sm:p-6 ${
                      berlangsung ? 'border-[#F4B91F] bg-[#FFF9E8] shadow-md' : 'border-[#e5e7eb] bg-[#F7F5EF]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="text-xs font-semibold text-[#2E8068] uppercase bg-[#2E8068]/10 px-2 py-1 rounded">
                        Tahap {item.step}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${st.kelas}`}>{st.label}</span>
                      {item.laporan && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded border border-[#063F35]/15 text-[#063F35]">
                          <FileText className="w-3.5 h-3.5" />
                          Laporan {item.laporan}
                        </span>
                      )}
                      <span className="ml-auto flex items-center gap-1.5 text-sm font-medium text-[#6b7280]">
                        <Calendar className="w-4 h-4" />
                        {item.date}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-semibold text-[#063F35]">{item.title}</h3>
                    <p className="mt-2 text-[#374151] text-sm leading-relaxed">{item.description}</p>

                    {onNavigateToNews && item.status !== 'mendatang' && (
                      <button
                        type="button"
                        onClick={() => onNavigateToNews(item.kategori)}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E8068] hover:text-[#063F35] cursor-pointer"
                      >
                        Lihat dokumentasi
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

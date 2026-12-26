import React, { useCallback, useState } from 'react';
import { FileText } from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import LaporanPdf from './LaporanPdf';
import {
  LAPORAN_SUMBER, FAKTA_DAS, WILAYAH_DAS, RANTAI_GALODO, PILAR_WARGA, STRATA, LANGKAH_TANAM,
  JENIS_PER_KELURAHAN,
} from '../data/kenalHulu';

const persen = (n) => `${n.toLocaleString('id-ID', { minimumFractionDigits: 2 })}%`;

function Judul({ children }) {
  return <h3 className="text-lg sm:text-xl font-semibold text-[#063F35]">{children}</h3>;
}

function KartuFakta({ nilai, satuan, label, ket }) {
  return (
    <div className="h-full rounded-xl border border-[#e5e7eb] bg-[#F7F5EF] p-4 sm:p-5">
      <div className="text-xs font-semibold text-[#52615B]">{label}</div>
      <div className="mt-1.5 text-xl sm:text-2xl lg:text-[1.65rem] font-bold text-[#063F35] tabular-nums leading-tight">
        <span className="whitespace-nowrap">{nilai}</span>
        {satuan && <span className="ml-1 text-sm sm:text-base font-semibold text-[#2E8068]">{satuan}</span>}
      </div>
      <p className="mt-2 text-[13px] text-[#52615B] leading-snug">{ket}</p>
    </div>
  );
}

function WilayahDas() {
  const terbesar = WILAYAH_DAS[0].persen;
  return (
    <div>
      <Judul>Wilayah DAS per kecamatan</Judul>
      <p className="mt-1 text-sm text-[#52615B]">Porsi luas DAS Batang Kuranji. Separuhnya ada di Kecamatan Pauh.</p>
      <ul className="mt-5 space-y-3.5">
        {WILAYAH_DAS.map((w) => (
          <li key={w.nama} title={`${w.nama}: ${persen(w.persen)} luas DAS`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-[#1f2937]">{w.nama}</span>
              <span className="font-semibold text-[#063F35] tabular-nums">{persen(w.persen)}</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-[#2E8068]/12">
              <div
                className="h-full rounded-full bg-[#2E8068]"
                style={{ width: `${(w.persen / terbesar) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RantaiGalodo() {
  return (
    <div>
      <Judul>Bagaimana galodo terjadi</Judul>
      <p className="mt-1 text-sm text-[#52615B]">Rantai pemicu banjir bandang di hulu DAS.</p>
      <ol className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {RANTAI_GALODO.map((r, i) => (
          <li key={r.judul} className="rounded-xl border border-[#e5e7eb] p-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 shrink-0 rounded-full bg-[#063F35] text-white text-sm font-semibold grid place-items-center">
                {i + 1}
              </span>
              <span className="font-semibold text-[#063F35]">{r.judul}</span>
            </div>
            <p className="mt-2 text-sm text-[#374151] leading-relaxed">{r.isi}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-[#374151] leading-relaxed">
        Akar tanaman memperkuat tanah dekat permukaan, tetapi hutan tidak membuat lereng kebal longsor.
        Galodo lahir dari banyak faktor sekaligus: hujan, kemiringan, batuan vulkanik, sifat tanah, bentuk
        lembah, dan tutupan lahan. Yang bisa dilakukan warga:
      </p>
      <ul className="mt-2 space-y-1 text-sm text-[#374151]">
        {PILAR_WARGA.map((p) => (
          <li key={p} className="flex gap-2">
            <span aria-hidden="true" className="mt-[0.55em] w-1.5 h-1.5 shrink-0 rounded-full bg-[#F4B91F]" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LerengBerlapis() {
  return (
    <div>
      <Judul>Menanam lereng berlapis</Judul>
      <p className="mt-1 text-sm text-[#52615B] max-w-3xl">
        Keberhasilan pemulihan diukur dari tanaman yang bertahan dan tumbuh, bukan dari banyaknya bibit.
        Karena itu lereng ditanami berlapis, bukan kebun satu jenis: tiap lapisan akar menahan tanah di
        kedalaman yang berbeda.
      </p>

      <ul className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        {STRATA.map((s) => (
          <li key={s.nama} className="rounded-xl border border-[#e5e7eb] bg-[#F7F5EF] p-4 sm:p-5 flex flex-col">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-[#063F35]">Strata {s.nama.toLowerCase()}</span>
              <span className="text-xs text-[#52615B]">{s.akar}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[#2E8068]/12" aria-hidden="true">
              <div className="h-full rounded-full bg-[#2E8068]" style={{ width: `${s.dalam}%` }} />
            </div>
            <p className="mt-3 text-sm text-[#1f2937]">{s.contoh}</p>
            <p className="mt-1.5 text-[13px] text-[#52615B] leading-snug">{s.peran}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5">
          <h4 className="font-semibold text-[#063F35]">Cara menanam bibit</h4>
          <ol className="mt-3 space-y-2.5">
            {LANGKAH_TANAM.map((l, i) => (
              <li key={l} className="flex gap-3 text-sm text-[#374151] leading-relaxed">
                <span className="w-6 h-6 shrink-0 rounded-full border border-[#2E8068]/40 text-[#2E8068] text-xs font-semibold grid place-items-center">
                  {i + 1}
                </span>
                <span className="pt-0.5">{l}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[13px] text-[#52615B]">
            Tahun pertama adalah masa paling rawan. Siangi, sulam bibit yang mati, dan lindungi dari ternak dan api.
          </p>
        </div>

        <div className="lg:col-span-7">
          <h4 className="font-semibold text-[#063F35]">Jenis yang dianjurkan per kelurahan</h4>
          <ul className="mt-3 divide-y divide-[#e5e7eb] border-y border-[#e5e7eb]">
            {JENIS_PER_KELURAHAN.map((k) => (
              <li key={k.kelurahan} className="py-3 grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-x-4 gap-y-1">
                <div>
                  <div className="text-sm font-semibold text-[#1f2937]">{k.kelurahan}</div>
                  <div className="text-xs text-[#52615B]">Kec. {k.kecamatan}</div>
                </div>
                <div>
                  <div className="text-sm text-[#1f2937]">{k.jenis}</div>
                  <div className="mt-0.5 text-xs text-[#52615B]">{k.lahan}</div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-[#52615B]">
            Anjuran ini bersifat indikatif dan perlu dicek lagi di lokasi tanam.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function KenalHuluSection() {
  const [buka, setBuka] = useState(false);
  const tutup = useCallback(() => setBuka(false), []);

  return (
    <section id="kenal-hulu" className="py-16 lg:py-24 bg-white text-[#1a1a1a] border-t border-[#e5e7eb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-4xl">
          <span className="text-sm font-semibold text-[#2E8068] uppercase tracking-wide">Mengenal Hulu</span>
          <h2 className="mt-3 text-3xl lg:text-4xl font-bold text-[#063F35]">
            DAS Batang Kuranji, Penopang Hidup Kota Padang
          </h2>
          <p className="mt-4 text-[#374151] leading-relaxed">
            Air yang mengalir ke tengah kota berasal dari lereng-lereng di hulu. Ketika lereng itu gundul dan
            hujan turun berhari-hari, yang datang ke hilir bukan lagi air, tetapi galodo.
          </p>
        </ScrollReveal>

        <ScrollReveal className="mt-10" amount={0.1}>
          <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
            {FAKTA_DAS.map((f, i) => (
              <li key={f.label} className={i === FAKTA_DAS.length - 1 ? 'col-span-2 md:col-span-1' : ''}>
                <KartuFakta {...f} />
              </li>
            ))}
          </ul>
        </ScrollReveal>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-4" amount={0.1}>
            <WilayahDas />
          </ScrollReveal>
          <ScrollReveal className="lg:col-span-8" amount={0.1}>
            <RantaiGalodo />
          </ScrollReveal>
        </div>

        <ScrollReveal className="mt-16 pt-12 border-t border-[#e5e7eb]" amount={0.05}>
          <LerengBerlapis />
        </ScrollReveal>

        <p className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#52615B]">
          <span>
            Sumber: paparan Forum DAS Sumatera Barat dan PT Perhutani pada Pembekalan Peminat, 28 November 2026.
          </span>
          <button
            type="button"
            onClick={() => setBuka(true)}
            className="inline-flex items-center gap-1.5 font-semibold text-[#2E8068] underline underline-offset-2 decoration-[#2E8068]/40 hover:decoration-[#2E8068] cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Baca Laporan {LAPORAN_SUMBER.kode}
          </button>
        </p>
      </div>

      {buka && (
        <LaporanPdf
          kode={LAPORAN_SUMBER.kode}
          judul={LAPORAN_SUMBER.judul}
          url={LAPORAN_SUMBER.url}
          onClose={tutup}
        />
      )}
    </section>
  );
}

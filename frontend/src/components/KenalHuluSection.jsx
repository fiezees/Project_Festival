import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FileText, RotateCcw } from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import LaporanPdf from './LaporanPdf';
import { gambarAkar, gambarDas, gambarGalodo } from './ilustrasiHulu';
import {
  LAPORAN_SUMBER, LAHAN_AGAK_KRITIS, WILAYAH_DAS, FAKTA_DAS, RANTAI_GALODO, PILAR_WARGA, STRATA,
  LANGKAH_TANAM, JENIS_PER_KELURAHAN,
} from '../data/kenalHulu';

const persen = (n) => `${n.toLocaleString('id-ID', { minimumFractionDigits: 2 })}%`;
const PORSI_FOKUS = WILAYAH_DAS.filter((w) => w.fokus).reduce((t, w) => t + w.persen, 0);

/** Kanvas yang digambar ulang saat datanya berubah atau lebar tampilnya berubah. */
function Kanvas({ gambar, nilai, width, height, label }) {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return undefined;
    gambar(c, nilai);
    if (typeof ResizeObserver === 'undefined') return undefined;
    let lebarTerakhir = c.clientWidth;
    const ro = new ResizeObserver(() => {
      if (c.clientWidth !== lebarTerakhir) {
        lebarTerakhir = c.clientWidth;
        gambar(c, nilai);
      }
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [gambar, nilai]);

  return <canvas ref={ref} width={width} height={height} role="img" aria-label={label} className="block w-full h-auto" />;
}

function Eyebrow({ children, terang = false }) {
  return (
    <div
      className={`mb-3 flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] ${
        terang ? 'text-[#bbd4b9]' : 'text-[#2E8068]'
      }`}
    >
      <span aria-hidden="true" className={`h-0.5 w-6 ${terang ? 'bg-[#bbd4b9]' : 'bg-[#2E8068]'}`} />
      {children}
    </div>
  );
}

/* ── 1. Mengenal DAS ─────────────────────────────────────────────────────── */

function DonatLahan() {
  return (
    <div
      role="img"
      aria-label={`${persen(LAHAN_AGAK_KRITIS)} luas DAS berstatus lahan agak kritis`}
      className="relative grid place-items-center w-[104px] sm:w-[123px] aspect-square shrink-0 rounded-full"
      style={{ background: `conic-gradient(#B4692F 0 ${LAHAN_AGAK_KRITIS}%, #F3E6D8 ${LAHAN_AGAK_KRITIS}% 100%)` }}
    >
      <span aria-hidden="true" className="absolute inset-3 rounded-full bg-white" />
      <b className="relative text-[22px] sm:text-[25px] font-bold tracking-tight text-[#063F35] tabular-nums">
        {LAHAN_AGAK_KRITIS.toLocaleString('id-ID')}<small className="text-sm">%</small>
      </b>
    </div>
  );
}

function PorsiKecamatan() {
  return (
    <div className="rounded-2xl border border-[#d9e2d6] bg-white p-5 sm:p-6">
      <h4 className="text-base font-semibold text-[#063F35]">Wilayah DAS per kecamatan</h4>
      <div className="mt-1 text-[31px] font-bold tracking-tight text-[#063F35] tabular-nums">{persen(PORSI_FOKUS)}</div>
      <p className="text-[13px] text-[#5e6a61]">
        Luas DAS berada di Pauh dan Kuranji, dua kecamatan fokus program.
      </p>
      <div
        role="img"
        aria-label={WILAYAH_DAS.map((w) => `${w.nama} ${persen(w.persen)}`).join('; ')}
        className="my-3 flex h-4 gap-0.5"
      >
        {WILAYAH_DAS.map((w, i) => (
          <span
            key={w.nama}
            title={`${w.nama}: ${persen(w.persen)}`}
            style={{ width: `${w.persen}%`, background: w.warna }}
            className={`block ${i === 0 ? 'rounded-l' : ''} ${i === WILAYAH_DAS.length - 1 ? 'rounded-r' : ''}`}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#45594d]">
        {WILAYAH_DAS.map((w) => (
          <li key={w.nama} className="inline-flex items-center gap-1.5">
            <i aria-hidden="true" className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: w.warna }} />
            <span className={w.fokus ? 'font-semibold text-[#063F35]' : ''}>{w.nama}</span>
            <span className="tabular-nums">{persen(w.persen)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MengenalDas() {
  return (
    <div id="kenal-das" className="scroll-mt-24">
      <div className="grid grid-cols-1 md:grid-cols-[0.88fr_1.12fr] gap-6 md:gap-8 items-center">
        <ScrollReveal>
          <Eyebrow>Mengenal Hulu</Eyebrow>
          <h2 className="text-[2.4rem] sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight text-[#063F35]">
            Kesehatan Padang bermula dari <em className="text-[#57836a]">hulu.</em>
          </h2>
          <p className="mt-5 max-w-[470px] text-[15px] sm:text-[17px] leading-relaxed text-[#536457]">
            Dari Bukit Barisan hingga pesisir, DAS Batang Kuranji mengalirkan air ke Kota Padang. Lereng yang
            rusak meningkatkan risiko erosi, longsor, dan galodo.
          </p>
          <div className="mt-6 flex items-center gap-5">
            <strong className="text-[38px] sm:text-5xl font-bold leading-none tracking-tight text-[#063F35] whitespace-nowrap tabular-nums">
              21.328 <small className="text-[22px] font-semibold">ha</small>
            </strong>
            <span aria-hidden="true" className="w-px h-12 bg-[#b6c7b6]" />
            <span className="max-w-[170px] text-[13px] leading-snug text-[#20372d]">
              Luas Daerah Aliran Sungai Batang Kuranji
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <figure className="relative overflow-hidden rounded-xl md:rounded-[20px] border border-[#c1d0c1] bg-[#d6e4d7] shadow-[0_6px_18px_#173b2410]">
            <Kanvas
              gambar={gambarDas}
              width={1280}
              height={780}
              label="Ilustrasi konseptual aliran air dari lereng berhutan di hulu menuju permukiman di hilir"
            />
            <figcaption className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-4 sm:right-4 flex justify-between gap-3 rounded-lg bg-[#f7f7eeec] px-2.5 py-2 text-[10px] sm:text-[11px] text-[#2d4338]">
              <b className="text-[#063F35]">Dari lereng hingga kota</b>
              <span>Ilustrasi konseptual, bukan peta geografis</span>
            </figcaption>
          </figure>
        </ScrollReveal>
      </div>

      <ScrollReveal className="mt-8 grid grid-cols-1 md:grid-cols-[1fr_1.15fr] gap-4" amount={0.1}>
        <div className="rounded-2xl border border-[#d9e2d6] bg-white p-5 sm:p-6 flex items-center gap-4 sm:gap-6">
          <DonatLahan />
          <div>
            <div className="text-sm font-bold text-[#9a5a26]">Lebih dari separuh DAS</div>
            <h4 className="mt-0.5 text-[15px] sm:text-lg font-semibold text-[#063F35]">Berstatus lahan agak kritis</h4>
            <p className="mt-1.5 text-[13px] text-[#5e6a61]">Kategori lahan, bukan persentase hilangnya tutupan hutan.</p>
          </div>
        </div>
        <PorsiKecamatan />
      </ScrollReveal>

      <ScrollReveal amount={0.1}>
        <ul className="mt-3.5 grid grid-cols-1 md:grid-cols-3 rounded-xl bg-[#e5ece1] py-1 md:py-3.5">
          {FAKTA_DAS.map((f) => (
            <li
              key={f.label}
              className="px-4 md:px-6 py-2.5 md:py-0 border-b md:border-b-0 md:border-r last:border-0 border-[#c7d6c5]"
            >
              <b className="block text-[19px] md:text-[22px] font-bold leading-tight tracking-tight text-[#063F35] tabular-nums">
                {f.nilai}
                {f.satuan && <span className="ml-1 text-[13px] font-semibold tracking-normal">{f.satuan}</span>}
              </b>
              <small className="mt-1 block text-xs font-bold text-[#20372d]">{f.label}</small>
              <p className="mt-1 text-xs text-[#627063]">{f.ket}</p>
            </li>
          ))}
        </ul>
      </ScrollReveal>
    </div>
  );
}

/* ── 2. Galodo ──────────────────────────────────────────────────────────── */

function Galodo() {
  const [tahap, setTahap] = useState(0);
  const terakhir = tahap === RANTAI_GALODO.length - 1;

  return (
    <ScrollReveal amount={0.1}>
      <div id="galodo" className="scroll-mt-24 rounded-2xl md:rounded-[22px] bg-[#063F35] p-5 sm:p-8 text-white">
        <div className="max-w-[780px] mb-5">
          <Eyebrow terang>Risiko di hulu</Eyebrow>
          <h3 className="text-3xl lg:text-[2.6rem] font-bold leading-tight tracking-tight">Bagaimana galodo terbentuk?</h3>
          <p className="mt-2 text-[15px] text-[#c9d8ce]">
            Ikuti salah satu mekanisme banjir bandang ketika hujan ekstrem memicu longsoran di lereng.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-3.5 md:gap-6 items-stretch">
          <div className="relative overflow-hidden rounded-xl bg-[#e1e8d8] self-start">
            <Kanvas
              gambar={gambarGalodo}
              nilai={tahap}
              width={1000}
              height={580}
              label={`Ilustrasi tahap ${tahap + 1} dari 4 terjadinya galodo: ${RANTAI_GALODO[tahap].judul}`}
            />
            <div className="absolute top-3 left-3 max-w-[85%] rounded-md bg-[#fffdf5ec] px-2.5 py-1.5 text-[11px] font-bold text-[#204335]">
              Tahap {tahap + 1} dari 4 · {RANTAI_GALODO[tahap].judul}
            </div>
          </div>

          <ol className="grid gap-2 content-start" aria-label="Tahapan galodo">
            {RANTAI_GALODO.map((r, i) => {
              const aktif = i === tahap;
              return (
                <li key={r.judul}>
                  <button
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => setTahap(i)}
                    className={`w-full flex items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                      aktif
                        ? 'bg-[#eff4e8] border-[#eff4e8] text-[#063F35] shadow-[0_3px_10px_#0a291b33]'
                        : 'border-white/15 text-[#e6eee7] hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`grid place-items-center w-[29px] h-[29px] shrink-0 rounded-full text-xs font-bold ${
                        aktif ? 'bg-[#2E8068] text-white' : 'bg-white/15 text-white'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <strong className="block text-sm">{r.judul}</strong>
                      <small className="mt-0.5 block text-[11px] leading-snug opacity-85">{r.isi}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-5 flex flex-col md:flex-row md:items-center gap-4">
          <p className="flex-1 text-xs leading-relaxed text-[#dce8df]">
            <b>Perlu diingat:</b> vegetasi membantu memperkuat tanah dekat permukaan, tetapi hutan tidak membuat
            lereng kebal longsor. Risiko juga dipengaruhi hujan, kemiringan, batuan vulkanik, sifat tanah, dan bentuk
            lembah.
          </p>
          <button
            type="button"
            onClick={() => setTahap((tahap + 1) % RANTAI_GALODO.length)}
            className="inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap rounded-md bg-[#F4B91F] hover:bg-[#f6cf5e] px-4 py-2.5 text-xs font-bold text-[#063F35] cursor-pointer"
          >
            {terakhir ? (
              <>Ulangi alur <RotateCcw className="w-3.5 h-3.5" /></>
            ) : (
              <>Tahap berikutnya <ArrowRight className="w-3.5 h-3.5" /></>
            )}
          </button>
        </div>

        <ul className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2.5" aria-label="Yang bisa dilakukan warga">
          {PILAR_WARGA.map((p) => (
            <li key={p} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs">
              <Check className="w-4 h-4 shrink-0 text-[#F4B91F]" strokeWidth={3} />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </ScrollReveal>
  );
}

/* ── 3. Lereng berlapis ─────────────────────────────────────────────────── */

function Lipat({ judul, children }) {
  return (
    <details className="group rounded-xl border border-[#d9e2d6] bg-white overflow-hidden">
      <summary className="flex items-center justify-between gap-3 p-4 sm:p-[17px] text-[15px] font-bold text-[#063F35] cursor-pointer list-none [&::-webkit-details-marker]:hidden group-open:border-b group-open:border-[#d9e2d6]">
        {judul}
        <span
          aria-hidden="true"
          className="grid place-items-center w-6 h-6 shrink-0 rounded-full border border-[#c5d6c4] text-lg leading-none text-[#2E8068]"
        >
          <span className="group-open:hidden">+</span>
          <span className="hidden group-open:inline">−</span>
        </span>
      </summary>
      <div className="px-4 sm:px-[17px] pt-3.5 pb-4 text-[13px] text-[#20372d]">{children}</div>
    </details>
  );
}

function RekomendasiKelurahan() {
  const [pilih, setPilih] = useState(JENIS_PER_KELURAHAN[0].id);
  const k = JENIS_PER_KELURAHAN.find((j) => j.id === pilih);
  return (
    <>
      <label htmlFor="pilih-kelurahan" className="font-bold">Pilih kelurahan</label>
      <select
        id="pilih-kelurahan"
        value={pilih}
        onChange={(e) => setPilih(e.target.value)}
        className="mt-1.5 mb-3 w-full rounded-md border border-[#c1d3c0] bg-white px-3 py-2.5 text-[#063F35]"
      >
        {JENIS_PER_KELURAHAN.map((j) => (
          <option key={j.id} value={j.id}>{j.kelurahan} — Kec. {j.kecamatan}</option>
        ))}
      </select>
      <div aria-live="polite">
        <b>{k.jenis}</b>
        <p className="mt-2 text-[#5e6a61]">{k.lahan}</p>
      </div>
      <p className="mt-2.5 italic text-[#5e6a61]">Anjuran indikatif. Cek kesesuaian jenis tanaman di lokasi tanam.</p>
    </>
  );
}

function LerengBerlapis() {
  const [lapis, setLapis] = useState(0);
  const s = STRATA[lapis];

  return (
    <div id="lereng-berlapis" className="scroll-mt-24">
      <ScrollReveal className="max-w-[780px] mb-5">
        <Eyebrow>Solusi berbasis alam</Eyebrow>
        <h3 className="text-3xl lg:text-[2.6rem] font-bold leading-tight tracking-tight text-[#063F35]">Menanam lereng berlapis.</h3>
        <p className="mt-2 text-[15px] text-[#5e6a61]">
          Berbagai jenis tanaman membantu melindungi tanah pada lapisan berbeda. Pilih strata untuk melihat perannya.
        </p>
      </ScrollReveal>

      <ScrollReveal className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4 md:gap-5" amount={0.1}>
        <div className="overflow-hidden rounded-xl bg-[#e0ebd9] self-start">
          <Kanvas
            gambar={gambarAkar}
            nilai={lapis}
            width={1040}
            height={690}
            label={`Potongan melintang lereng dengan pohon, semak, dan penutup tanah; akar ${s.nama.toLowerCase()} disorot`}
          />
        </div>

        <div className="grid gap-2 content-start">
          {STRATA.map((st, i) => {
            const aktif = i === lapis;
            return (
              <button
                key={st.nama}
                type="button"
                aria-pressed={aktif}
                onClick={() => setLapis(i)}
                className={`flex items-center gap-2.5 rounded-[11px] border p-3.5 sm:p-4 text-left cursor-pointer transition-colors ${
                  aktif
                    ? 'border-[#2E8068] bg-[#e8f0e5] shadow-[inset_4px_0_#2E8068]'
                    : 'border-[#d9e2d6] bg-white hover:bg-[#f4f7f1]'
                }`}
              >
                <span aria-hidden="true" className="w-[34px] shrink-0 text-center text-[23px]">{st.ikon}</span>
                <span>
                  <strong className="block text-[15px] text-[#20372d]">{st.nama}</strong>
                  <span className="mt-0.5 block text-xs text-[#5e6a61]">{st.ringkas}</span>
                </span>
                <span className="ml-auto whitespace-nowrap text-xs font-bold text-[#2E8068]">{st.akar}</span>
              </button>
            );
          })}
          <div
            aria-live="polite"
            className="min-h-[70px] rounded-r-lg border-l-[3px] border-[#92b095] bg-[#f1f5ec] px-3.5 py-3 text-[13px]"
          >
            <b className="text-[#063F35]">Contoh tanaman:</b> {s.contoh}
            <br />
            <span className="text-[#556b59]">{s.peran}</span>
          </div>
          <p className="text-[11px] text-[#78847a]">
            Kedalaman akar bersifat indikatif dan dipengaruhi spesies serta kondisi lokasi.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-4 flex items-center gap-3.5 rounded-[10px] border border-[#d6e5d0] bg-[#e5ede0] px-4 py-3.5 text-sm">
        <span aria-hidden="true" className="text-[23px]">🌱</span>
        <div>
          <strong className="text-[#063F35]">Yang penting bukan jumlah bibit, tetapi berapa yang hidup dan tumbuh.</strong>
          <br />
          <span className="text-xs text-[#536c55]">Tanam berlapis, rawat, dan pantau pertumbuhannya.</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3 items-start">
        <Lipat judul="Panduan menanam bibit">
          <ol className="list-decimal pl-5 space-y-1.5">
            {LANGKAH_TANAM.map((l) => <li key={l}>{l}</li>)}
          </ol>
          <p className="mt-2.5 text-[#5e6a61]">
            <b className="text-[#20372d]">Perawatan tahun pertama:</b> siangi, sulam bibit mati, serta lindungi dari ternak dan api.
          </p>
        </Lipat>
        <Lipat judul="Rekomendasi tanaman per kelurahan">
          <RekomendasiKelurahan />
        </Lipat>
      </div>
    </div>
  );
}

export default function KenalHuluSection() {
  const [buka, setBuka] = useState(false);
  const tutup = useCallback(() => setBuka(false), []);

  return (
    <section id="kenal-hulu" className="py-14 lg:py-20 bg-white text-[#20372d] border-t border-[#e5e7eb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 md:space-y-14">
        <MengenalDas />
        <Galodo />
        <LerengBerlapis />

        <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-[#d5dfd1] pt-3.5 text-[11px] text-[#68766b]">
          <span>
            Sumber materi: paparan Forum DAS Sumatera Barat dan PT Perhutani, Pembekalan Peminat, 28 November 2026.
          </span>
          <button
            type="button"
            onClick={() => setBuka(true)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto font-bold text-[#2E8068] hover:underline underline-offset-2 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Baca Laporan {LAPORAN_SUMBER.kode}
          </button>
        </footer>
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

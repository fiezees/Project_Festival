import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, ExternalLink, FileText, X } from 'lucide-react';

/**
 * Jendela pop-up berukuran sedang untuk membaca laporan MSR (PDF).
 * Dirender ke <body> lewat portal supaya tidak ikut terpotong atau tergeser oleh animasi kartu.
 * Browser yang tidak bisa menampilkan PDF di dalam halaman (mis. Chrome Android) mendapat tombol
 * untuk membuka berkasnya langsung.
 */
export default function LaporanPdf({ judul, kode, url, onClose }) {
  const tombolTutup = useRef(null);
  const [memuat, setMemuat] = useState(true);
  const bisaTampil = typeof navigator === 'undefined' || navigator.pdfViewerEnabled !== false;

  useEffect(() => {
    const fokusSebelumnya = document.activeElement;
    const overflowLama = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    tombolTutup.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflowLama;
      fokusSebelumnya?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="laporan-pdf-judul"
        className="flex w-full max-w-4xl h-[86vh] sm:h-[82vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#e5e7eb] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2E8068]">Laporan {kode}</p>
            <h2 id="laporan-pdf-judul" className="truncate text-sm font-semibold text-[#063F35] sm:text-base">
              {judul}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#2E8068] hover:bg-[#2E8068]/10 sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" />
              Tab baru
            </a>
            <a
              href={url}
              download
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#2E8068] hover:bg-[#2E8068]/10"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Unduh</span>
              <span className="sr-only sm:hidden">Unduh laporan</span>
            </a>
            <button
              ref={tombolTutup}
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#374151] hover:bg-[#063F35]/5"
              aria-label="Tutup laporan"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {bisaTampil ? (
          <div className="relative flex-1 bg-[#525659]">
            {memuat && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-white/80" role="status">
                Memuat laporan…
              </div>
            )}
            <iframe
              title={`Laporan ${kode}: ${judul}`}
              src={`${url}#view=FitH&navpanes=0`}
              onLoad={() => setMemuat(false)}
              className="relative h-full w-full border-0"
            />
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#F7F5EF] px-6 text-center">
            <FileText className="h-12 w-12 text-[#2E8068]" />
            <p className="max-w-xs text-sm text-[#374151]">
              Browser di perangkat ini tidak bisa menampilkan PDF di dalam halaman. Buka laporannya langsung di bawah ini.
            </p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#063F35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#04312A]"
            >
              <ExternalLink className="h-4 w-4" />
              Buka laporan {kode}
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

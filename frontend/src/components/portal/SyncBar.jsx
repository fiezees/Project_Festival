import React from 'react';

/** Satu baris di bawah kepala halaman: titik mana yang masih di ponsel dan apa yang perlu dilakukan. */
export default function SyncBar({ antrean, sesiBerakhir, onMasukLagi, onLihatDitolak }) {
  const { daftar, online, status, progres } = antrean;
  const menunggu = daftar.filter((t) => t.kirim === 'menunggu').length;
  const ditolak = daftar.length - menunggu;
  const tombolKirim = { label: 'Kirim sekarang', onClick: () => antrean.kirim({ paksa: true }) };

  let isi = null;
  if (sesiBerakhir) {
    isi = {
      nada: 'penting',
      judul: 'Sesi masuk berakhir.',
      teks: menunggu > 0
        ? `Masuk lagi untuk mengirim ${menunggu} titik. Catatannya tetap aman di ponsel ini.`
        : 'Masuk lagi supaya titik baru bisa terkirim.',
      tombol: { label: 'Masuk lagi', onClick: onMasukLagi },
    };
  } else if (!online) {
    isi = {
      judul: 'Tidak ada sinyal.',
      teks: menunggu > 0
        ? `${menunggu} titik tersimpan di ponsel ini dan terkirim otomatis saat ada sinyal.`
        : 'Anda tetap bisa mencatat. Titik disimpan di ponsel ini dulu.',
    };
  } else if (progres) {
    isi = {
      judul: `Mengirim titik ${progres.ke} dari ${progres.dari}.`,
      teks: 'Biarkan halaman ini terbuka sampai selesai.',
    };
  } else if (menunggu > 0) {
    isi = {
      judul: `${menunggu} titik belum terkirim.`,
      teks: status === 'ramai'
        ? 'Server meminta jeda sebentar. Pengiriman dilanjutkan otomatis.'
        : status === 'gagal'
          ? 'Sambungan belum stabil. Dicoba lagi otomatis selama halaman ini terbuka.'
          : 'Dikirim otomatis selama halaman ini terbuka.',
      tombol: tombolKirim,
    };
  }

  if (!isi && ditolak === 0) return <div role="status" />;

  return (
    <div role="status">
      {isi && (
        <div className={`pt-sync ${isi.nada === 'penting' ? 'pt-sync--penting' : ''}`}>
          <div className="pt-wrap pt-sync__inner">
            <p><strong>{isi.judul}</strong> {isi.teks}</p>
            {isi.tombol && (
              <button type="button" className="pt-textbtn" onClick={isi.tombol.onClick}>{isi.tombol.label}</button>
            )}
          </div>
        </div>
      )}
      {ditolak > 0 && (
        <div className="pt-sync pt-sync--penting">
          <div className="pt-wrap pt-sync__inner">
            <p><strong>{ditolak} titik ditolak server.</strong> Perbaiki isiannya supaya bisa dikirim lagi.</p>
            <button type="button" className="pt-textbtn" onClick={onLihatDitolak}>Lihat titiknya</button>
          </div>
        </div>
      )}
    </div>
  );
}

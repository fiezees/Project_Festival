import React, { useState } from 'react';
import { panduanLokasi, salinTeks } from './perangkat';

/** Penjelasan kenapa lokasi tidak bisa dibaca, langkah memperbaikinya, dan tombol yang bisa langsung ditekan. */
export default function PanduanLokasi({ kode, akurasi, onCobaLagi, peran = 'alert' }) {
  const p = panduanLokasi(kode, { akurasi });
  const [tersalin, setTersalin] = useState(null);

  const salin = async (teks) => setTersalin(await salinTeks(teks));

  return (
    <div className="pt-panduan" role={peran}>
      <strong>{p.judul}</strong>
      {p.isi && <p>{p.isi}</p>}
      {p.langkah.length > 0 && (
        <ol>
          {p.langkah.map((l) => <li key={l}>{l}</li>)}
        </ol>
      )}
      <div className="pt-panduan__aksi">
        {onCobaLagi && (
          <button type="button" className="pt-btn pt-btn--solid" onClick={onCobaLagi}>Coba lagi</button>
        )}
        {p.tombol.map((t) =>
          t.salin ? (
            <button key={t.label} type="button" className="pt-btn" onClick={() => salin(t.salin)}>
              {tersalin === true ? 'Link tersalin' : t.label}
            </button>
          ) : (
            <a key={t.label} className="pt-btn" href={t.href}>{t.label}</a>
          ),
        )}
        <a className="pt-textbtn" href="/cek-hp.html" target="_blank" rel="noopener">Cek HP lengkap</a>
      </div>
      {tersalin === false && (
        <p className="pt-hint">Link tidak bisa disalin otomatis. Salin dari kolom alamat: {window.location.href}</p>
      )}
    </div>
  );
}

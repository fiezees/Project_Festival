import React, { useEffect, useState } from 'react';
import { getNewsComments, postNewsComment } from '../services/api';

const MAKS_ISI = 1000;
const KUNCI_NAMA = 'fth-komentar-nama';

function waktuKomentar(nilai) {
  const d = new Date(String(nilai || '').replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function inisial(nama) {
  return (
    String(nama || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((k) => k[0])
      .join('')
      .toUpperCase() || '?'
  );
}

function namaTersimpan() {
  try {
    return localStorage.getItem(KUNCI_NAMA) || '';
  } catch {
    return '';
  }
}

/**
 * Kolom komentar untuk berita tulisan sendiri. Komentar langsung tayang; admin dapat
 * menghapusnya dari halaman Admin. Bila server menolak (mis. berita dari media lain atau
 * data cadangan tanpa server), kolom ini tidak ditampilkan.
 */
export default function KomentarBerita({ slugOrId, onJumlah }) {
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [tersedia, setTersedia] = useState(true);
  const [galatMuat, setGalatMuat] = useState('');
  const [nama, setNama] = useState(namaTersimpan);
  const [isi, setIsi] = useState('');
  const [situs, setSitus] = useState('');
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState(null); // { jenis: 'ok' | 'galat', teks }

  useEffect(() => {
    // Komponen dipasang ulang (key) untuk tiap berita, jadi status awal sudah "memuat".
    let aktif = true;
    getNewsComments(slugOrId)
      .then((res) => {
        if (!aktif) return;
        setDaftar(res?.data || []);
        setTersedia(true);
      })
      .catch((err) => {
        if (!aktif) return;
        if (err.status === 404 || !err.status) setTersedia(false);
        else setGalatMuat('Komentar belum dapat dimuat. Coba muat ulang halaman.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [slugOrId]);

  useEffect(() => {
    if (!memuat && tersedia) onJumlah?.(daftar.length);
  }, [daftar.length, memuat, tersedia, onJumlah]);

  if (!tersedia) return null;

  const kirim = async (e) => {
    e.preventDefault();
    setPesan(null);
    const n = nama.trim();
    const t = isi.trim();
    if (n.length < 2) return setPesan({ jenis: 'galat', teks: 'Nama minimal 2 karakter.' });
    if (t.length < 3) return setPesan({ jenis: 'galat', teks: 'Komentar minimal 3 karakter.' });

    setMengirim(true);
    try {
      const res = await postNewsComment(slugOrId, { nama: n, isi: t, situs });
      if (res?.data) setDaftar((lama) => [res.data, ...lama]);
      setIsi('');
      setPesan({ jenis: 'ok', teks: 'Komentar Anda sudah tayang. Terima kasih!' });
      try {
        localStorage.setItem(KUNCI_NAMA, n);
      } catch {
        // Penyimpanan peramban tidak tersedia; nama cukup tidak diingat.
      }
    } catch (err) {
      setPesan({ jenis: 'galat', teks: err.message || 'Komentar gagal dikirim. Coba lagi.' });
    } finally {
      setMengirim(false);
    }
  };

  const sisa = MAKS_ISI - isi.length;

  return (
    <section className="ft-komentar" id="komentar" aria-labelledby="ft-komentar-judul">
      <div className="ft-komentar__kepala">
        <p className="gp-label">Diskusi pembaca</p>
        <h3 id="ft-komentar-judul" className="ft-komentar__judul">
          Komentar <span>({memuat ? '…' : daftar.length})</span>
        </h3>
      </div>

      <form className="ft-komentar__form" onSubmit={kirim} noValidate>
        <label className="ft-isian">
          <span className="ft-isian__label">Nama</span>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            maxLength={60}
            autoComplete="name"
            placeholder="Nama Anda"
            required
          />
        </label>
        <label className="ft-isian">
          <span className="ft-isian__label">Komentar</span>
          <textarea
            value={isi}
            onChange={(e) => setIsi(e.target.value.slice(0, MAKS_ISI))}
            rows={4}
            maxLength={MAKS_ISI}
            placeholder="Tulis pertanyaan, pengalaman, atau masukan Anda…"
            required
          />
        </label>
        {/* Jebakan bot: tersembunyi dari pembaca dan pembaca layar. */}
        <label className="ft-komentar__jebakan" aria-hidden="true">
          Situs
          <input type="text" tabIndex={-1} autoComplete="off" value={situs} onChange={(e) => setSitus(e.target.value)} />
        </label>

        <div className="ft-komentar__aksi">
          <p className="ft-komentar__catatan">
            Komentar langsung tayang. Jaga kesopanan; admin dapat menghapus komentar yang melanggar.
            <span className={sisa < 100 ? 'is-tipis' : undefined}> {sisa} karakter tersisa.</span>
          </p>
          <button type="submit" className="gp-btn ft-btn-isi" disabled={mengirim}>
            {mengirim ? 'Mengirim…' : 'Kirim komentar'} <span aria-hidden="true">→</span>
          </button>
        </div>
        {pesan && (
          <p className={`ft-komentar__pesan is-${pesan.jenis}`} role={pesan.jenis === 'galat' ? 'alert' : 'status'}>
            {pesan.teks}
          </p>
        )}
      </form>

      {galatMuat && <p className="ft-komentar__pesan is-galat" role="alert">{galatMuat}</p>}

      {!memuat && !galatMuat && daftar.length === 0 && (
        <p className="ft-komentar__kosong">Belum ada komentar. Jadilah yang pertama memulai diskusi.</p>
      )}

      {daftar.length > 0 && (
        <ol className="ft-komentar__daftar">
          {daftar.map((k) => (
            <li key={k.id} className="ft-komentar__item">
              <span className="ft-komentar__avatar" aria-hidden="true">{inisial(k.nama)}</span>
              <div>
                <p className="ft-komentar__nama">
                  {k.nama}
                  <time dateTime={String(k.created_at || '')}>{waktuKomentar(k.created_at)}</time>
                </p>
                <p className="ft-komentar__isi">{k.isi}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

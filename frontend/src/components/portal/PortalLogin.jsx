import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { FOTO } from '../../data/fotoSementara';
import PanduanLokasi from './PanduanLokasi';
import { infoPerangkat } from './perangkat';

const photo = FOTO.sungaiGamaran;

export default function PortalLogin({ form, onChange, onSubmit, loading, error, tertahan, onNavigateHome }) {
  const [showPassword, setShowPassword] = useState(false);
  // Browser lama sudah diberi spanduk oleh public/perangkat.js di seluruh situs.
  const [inApp] = useState(() => Boolean(infoPerangkat()?.inApp));

  return (
    <div className="pt-root pt-login">
      <div className="pt-login__photo">
        <img src={photo.src} alt={photo.alt} />
        <p>
          {photo.caption}. Foto: {photo.credit.artist}, {photo.credit.license}
        </p>
      </div>

      <main className="pt-login__main">
        <button type="button" className="pt-textbtn" onClick={onNavigateHome}>
          <ArrowLeft aria-hidden="true" />
          Kembali ke beranda
        </button>

        <div className="pt-login__form">
          <img className="pt-login__logo" src="/logo-festival.png" alt="Festival Tanam Hulu" />
          <h1 className="pt-title">User</h1>
          <p className="pt-lead">
            Catat titik koordinat dan foto pohon yang ditanam peserta di kawasan dampingan Anda, Festival Tanam Hulu 2026.
          </p>

          {inApp && (
            <div className="pt-login__hp">
              <PanduanLokasi kode="in-app" peran="status" />
            </div>
          )}

          {tertahan.length > 0 && (
            <div className="pt-note pt-login__tertahan">
              <strong>Ada titik yang belum terkirim di ponsel ini.</strong>
              {tertahan.map(({ timId, namaTim, jumlah }) => (
                <p key={timId}>{namaTim}: {jumlah} titik. Masuk sebagai tim ini untuk mengirimnya.</p>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit}>
            <div className="pt-field">
              <label htmlFor="tim-username">Username tim</label>
              <input
                id="tim-username"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Contoh: FTH1"
                value={form.username}
                onChange={(e) => onChange({ ...form, username: e.target.value })}
              />
            </div>

            <div className="pt-field">
              <label htmlFor="tim-password">Kata sandi</label>
              <div className="pt-password">
                <input
                  id="tim-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={form.password}
                  onChange={(e) => onChange({ ...form, password: e.target.value })}
                />
                <button type="button" aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
            </div>

            {error && <p className="pt-error" role="alert">{error}</p>}

            <button type="submit" className="pt-btn pt-btn--solid pt-btn--wide" disabled={loading}>
              {loading ? 'Memeriksa akun…' : 'Masuk'}
            </button>
          </form>

          <p className="pt-login__help">
            Akun dibuat panitia untuk fasilitator setiap kawasan (Guo 1, Guo 2, Batu Busuak). Hubungi panitia bila belum punya akun atau lupa kata sandi.
          </p>
          <p className="pt-login__help pt-login__cek">
            Sebelum turun ke lapangan, pastikan HP Anda bisa membaca lokasi.{' '}
            <a className="pt-textbtn" href="/cek-hp.html">Cek HP sekarang</a>
          </p>
        </div>
      </main>
    </div>
  );
}

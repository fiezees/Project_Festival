import React from 'react';
import { FESTIVAL_INFO } from '../data/mockData';

export default function Footer({ setActivePage }) {
  const go = (id) => {
    setActivePage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="gp-footer">
      <div className="gp-wrap">
        <div className="gp-footer__top">
          <img
            className="gp-footer__logo ft-footer__logo"
            src="/logo-festival.png"
            alt="Logo Festival Tanam Hulu"
            width="80"
            height="80"
            loading="lazy"
          />
          <p className="gp-footer__title">
            <span>Festival Tanam Hulu</span>
            <span>Kota Padang.</span>
          </p>
        </div>

        <div className="gp-footer__grid">
          <div>
            <p className="gp-label gp-label--strong">Festival Tanam Hulu</p>
            <p className="gp-footer__text">
              {FESTIVAL_INFO.tagline}. Aksi nyata konservasi Daerah Aliran Sungai (DAS) untuk mencegah erosi, menahan
              limpasan, dan memelihara air masa depan.
            </p>
          </div>

          <div>
            <p className="gp-label gp-label--strong">Kawasan Aksi Tanam Hulu</p>
            <ul className="gp-footer__contact">
              <li>Guo (Kel. Kuranji, Kec. Kuranji)</li>
              <li>Batu Busuak (Kel. Lambung Bukit, Kec. Pauh)</li>
            </ul>
          </div>

          <div>
            <p className="gp-label gp-label--strong">Navigasi Halaman</p>
            <ul className="gp-footer__links">
              <li><button type="button" onClick={() => go('home')}>Beranda</button></li>
              <li><button type="button" onClick={() => go('peta')}>Peta WebGIS Pemetaan</button></li>
              <li><button type="button" onClick={() => go('berita')}>Berita &amp; Kegiatan</button></li>
              <li><button type="button" onClick={() => go('admin')}>Panel Khusus Admin</button></li>
            </ul>
          </div>

          <div>
            <p className="gp-label gp-label--strong">Sekretariat &amp; Kontak</p>
            <ul className="gp-footer__contact">
              <li>Sekretariat Bersama Festival Tanam Hulu Kota Padang</li>
              <li>info@tanamhulu-padang.id</li>
              <li>+62 812-6789-2026</li>
            </ul>
          </div>
        </div>

        <div className="gp-footer__bottom">
          <p>
            © 2026 Festival Tanam Hulu Kota Padang. All Rights Reserved. ·{' '}
            <button type="button" onClick={() => go('admin')} className="ft-footer__admin">
              Portal Admin
            </button>
          </p>
          <p>Sumatera Barat</p>
        </div>
      </div>
    </footer>
  );
}

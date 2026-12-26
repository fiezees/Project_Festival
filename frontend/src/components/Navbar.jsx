import React, { useEffect, useRef, useState } from 'react';
import { Sprout, Lock } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Beranda' },
  { id: 'peta', label: 'Peta WebGIS' },
  { id: 'berita', label: 'Berita & Kabar' },
];

/** Header situs Festival Tanam Hulu, memakai gaya header situs Galapagos. */
export default function Navbar({ activePage, setActivePage }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setDrawerOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const go = (id) => {
    setDrawerOpen(false);
    setActivePage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header ref={headerRef} className="gp-header">
      <div className="gp-wrap gp-header__inner">
        <button type="button" className="gp-brand" onClick={() => go('home')} aria-label="Festival Tanam Hulu — Beranda">
          <img className="gp-brand__logo ft-brand__logo" src="/logo-festival.png" alt="" width="44" height="44" />
          <span className="gp-brand__name">Festival Tanam Hulu</span>
          <span className="gp-brand__est">Kota Padang</span>
        </button>

        <nav className="gp-nav" aria-label="Navigasi Festival Tanam Hulu">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activePage === item.id ? 'page' : undefined}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="ft-header__aksi">
          <button
            type="button"
            className="ft-header__admin"
            onClick={() => go('admin')}
            title="Panel masuk panitia"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Admin
          </button>
          <button
            type="button"
            className="gp-header__cta ft-header__user"
            onClick={() => go('tim')}
            title="Halaman User untuk kelompok peserta"
            aria-label="Halaman User untuk kelompok peserta"
          >
            <Sprout className="w-4 h-4" aria-hidden="true" />
            <span className="ft-header__user-teks">User</span>
          </button>
        </div>

        <button
          type="button"
          className="gp-header__menu"
          aria-expanded={drawerOpen}
          aria-controls="ft-drawer"
          onClick={() => setDrawerOpen((v) => !v)}
        >
          {drawerOpen ? 'Tutup' : 'Menu'}
        </button>
      </div>

      {/* Menu layar penuh (HP & tablet) */}
      <div id="ft-drawer" className="gp-drawer" hidden={!drawerOpen}>
        <div className="gp-wrap">
          <p className="gp-label">Festival Tanam Hulu</p>
          <ul className="gp-drawer__list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={activePage === item.id ? 'page' : undefined}
                  onClick={() => go(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="gp-label">Halaman khusus</p>
          <ul className="gp-drawer__list gp-drawer__list--small">
            <li>
              <button type="button" onClick={() => go('tim')}>
                User — kelompok peserta <span aria-hidden="true">→</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go('admin')}>
                Panel Admin <span aria-hidden="true">→</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useGoSection } from './profileNav';
import { ORGANISASI_PROFILES, ORGANISASI_ORDER } from '../../data/organisasiProfiles';
import { DATA_ASLI, telHref, waHref, igHandle } from '../../data/dataAsli';
import './profile.css';

/**
 * Kerangka bersama situs profil Galapagos (/home, /organisasi, /yayasan,
 * /perkumpulan, /sispala): header global, sub-navigasi organisasi, hero,
 * foto, dan footer. Halaman Festival Tanam Hulu tidak memakai berkas ini.
 *
 * Navigasi memakai `onNavigateTo(target)` milik App:
 *   'yayasan'            → beranda Galapagos (/home)
 *   'organisasi'         → ringkasan tiga tingkatan
 *   'organisasi-<id>'    → profil yayasan / perkumpulan / sispala
 *   'home' | 'peta' | 'berita' → situs Festival Tanam Hulu
 */

const HOME_SECTIONS = [
  { label: 'Tentang Kami', id: 'cerita' },
  { label: 'Ruang Gerak', id: 'ruang-gerak' },
  { label: 'Kawan', id: 'komunitas' },
  { label: 'Berita', id: 'kabar' },
];

const isOrgPage = (current) => current === 'organisasi' || ORGANISASI_ORDER.includes(current);

// ═══════════════════════════════════════════════════════════════════════════
// HEADER
// ═══════════════════════════════════════════════════════════════════════════
export function SiteHeader({ current, onNavigateTo }) {
  const [menuOpen, setMenuOpen] = useState(false);   // mega-menu Organisasi (desktop)
  const [drawerOpen, setDrawerOpen] = useState(false); // menu layar penuh (mobile)
  const headerRef = useRef(null);
  const goSection = useGoSection(current, onNavigateTo);

  useEffect(() => {
    if (!menuOpen && !drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { setMenuOpen(false); setDrawerOpen(false); }
    };
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [menuOpen, drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [drawerOpen]);

  const go = (target) => {
    setMenuOpen(false);
    setDrawerOpen(false);
    onNavigateTo(target);
  };
  const goAnchor = (id) => {
    setMenuOpen(false);
    setDrawerOpen(false);
    goSection(id);
  };

  return (
    <header ref={headerRef} className="gp-header" onMouseLeave={() => setMenuOpen(false)}>
      <div className="gp-wrap gp-header__inner">
        <button type="button" className="gp-brand" onClick={() => go('yayasan')} aria-label="Galapagos — Beranda">
          <img className="gp-brand__logo" src="/logo-galapagos.png" alt="" width="40" height="40" />
          <span className="gp-brand__name">Galapagos</span>
          <span className="gp-brand__est">Est. 1986</span>
        </button>

        <nav className="gp-nav" aria-label="Navigasi utama">
          <button type="button" onClick={() => goAnchor('cerita')}>Tentang Kami</button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="gp-mega"
            aria-current={isOrgPage(current) ? 'page' : undefined}
            onClick={() => setMenuOpen((v) => !v)}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setMenuOpen(true); }}
          >
            Organisasi <span aria-hidden="true" className="gp-nav__caret">▾</span>
          </button>
          {HOME_SECTIONS.slice(1).map((s) => (
            <button key={s.id} type="button" onClick={() => goAnchor(s.id)}>{s.label}</button>
          ))}
        </nav>

        <button type="button" className="gp-header__cta gp-header__cta--full" onClick={() => go('home')}>
          Festival Tanam Hulu <span aria-hidden="true">→</span>
        </button>
        <button
          type="button"
          className="gp-header__cta gp-header__cta--short"
          onClick={() => go('home')}
          aria-label="Festival Tanam Hulu"
        >
          Festival <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          className="gp-header__menu"
          aria-expanded={drawerOpen}
          aria-controls="gp-drawer"
          onClick={() => setDrawerOpen((v) => !v)}
        >
          {drawerOpen ? 'Tutup' : 'Menu'}
        </button>
      </div>

      {/* Mega-menu Organisasi */}
      <div id="gp-mega" className="gp-mega" hidden={!menuOpen}>
        <div className="gp-wrap gp-mega__grid">
          <button type="button" className="gp-mega__item" onClick={() => go('organisasi')}>
            <span className="gp-label gp-label--strong">Struktur organisasi</span>
            <span className="gp-mega__name">Satu keluarga, tiga tingkatan</span>
            <span className="gp-mega__text">Lihat ringkasan <span aria-hidden="true">→</span></span>
          </button>
          {ORGANISASI_ORDER.map((id) => {
            const p = ORGANISASI_PROFILES[id];
            return (
              <button
                key={id}
                type="button"
                className="gp-mega__item"
                aria-current={current === id ? 'page' : undefined}
                onClick={() => go(`organisasi-${id}`)}
              >
                <span className="gp-label">{p.tier} · Sejak {p.sinceYear}</span>
                <span className="gp-mega__name">{p.label}</span>
                <span className="gp-mega__text">{p.summary}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu layar penuh (mobile & tablet) */}
      <div id="gp-drawer" className="gp-drawer" hidden={!drawerOpen}>
        <div className="gp-wrap">
          <p className="gp-label">Galapagos</p>
          <ul className="gp-drawer__list">
            <li><button type="button" onClick={() => go('yayasan')}>Beranda</button></li>
            {HOME_SECTIONS.map((s) => (
              <li key={s.id}><button type="button" onClick={() => goAnchor(s.id)}>{s.label}</button></li>
            ))}
          </ul>
          <p className="gp-label">Organisasi</p>
          <ul className="gp-drawer__list">
            <li><button type="button" onClick={() => go('organisasi')}>Ringkasan</button></li>
            {ORGANISASI_ORDER.map((id) => (
              <li key={id}>
                <button type="button" aria-current={current === id ? 'page' : undefined} onClick={() => go(`organisasi-${id}`)}>
                  {ORGANISASI_PROFILES[id].label}
                </button>
              </li>
            ))}
          </ul>
          <p className="gp-label">Festival Tanam Hulu</p>
          <ul className="gp-drawer__list gp-drawer__list--small">
            <li><button type="button" onClick={() => go('home')}>Situs Festival <span aria-hidden="true">→</span></button></li>
            <li><button type="button" onClick={() => go('peta')}>Peta Festival Tanam Hulu <span aria-hidden="true">→</span></button></li>
          </ul>
        </div>
      </div>
    </header>
  );
}

// ── Sub-navigasi halaman organisasi (gaya tab) ───────────────────────────────
export function OrgSubnav({ current, onNavigateTo }) {
  const items = [['organisasi', 'Ringkasan'], ...ORGANISASI_ORDER.map((id) => [id, ORGANISASI_PROFILES[id].label])];
  const tabsRef = useRef(null);

  // Di layar sempit, geser tab aktif ke dalam pandangan.
  useEffect(() => {
    const tabs = tabsRef.current;
    const active = tabs?.querySelector('[aria-current="page"]');
    if (!tabs || !active) return;
    const overflow = active.offsetLeft + active.offsetWidth - tabs.clientWidth;
    tabs.scrollLeft = overflow > 0 ? overflow + 20 : 0;
  }, [current]);

  return (
    <nav className="gp-subnav" aria-label="Tingkatan organisasi">
      <div className="gp-wrap gp-subnav__inner">
        <span className="gp-label gp-subnav__title">Organisasi</span>
        <div className="gp-subnav__tabs" ref={tabsRef}>
          {items.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-current={current === id ? 'page' : undefined}
              onClick={() => onNavigateTo(id === 'organisasi' ? 'organisasi' : `organisasi-${id}`)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BUILDING BLOCKS
// ═══════════════════════════════════════════════════════════════════════════

/** Foto bersudut tegas dengan keterangan. Tanpa `src`, tampil kotak "FOTO: …". */
export function Photo({ foto, ratio = 'landscape', className = '', eager = false, caption = true }) {
  return (
    <figure className={`gp-figure ${className}`}>
      <div className={`gp-frame gp-ratio-${ratio}`}>
        {foto?.src ? (
          <img
            src={foto.src}
            alt={foto.alt}
            loading={eager ? 'eager' : 'lazy'}
            fetchpriority={eager ? 'high' : undefined}
            decoding="async"
          />
        ) : (
          <div className="gp-frame__empty" role="img" aria-label={`Tempat foto: ${foto?.need || ''}`}>
            <span>FOTO: {foto?.need}</span>
          </div>
        )}
      </div>
      {caption && foto?.caption && <figcaption className="gp-caption">{foto.caption}</figcaption>}
    </figure>
  );
}

/** Hero foto penuh setinggi layar. */
export function Hero({ foto, label, title, line, children, titleId = 'gp-title' }) {
  return (
    <section className="gp-hero" aria-labelledby={titleId}>
      {foto?.src && <img className="gp-hero__img" src={foto.src} alt={foto.alt} fetchpriority="high" decoding="async" />}
      <div className="gp-hero__scrim" aria-hidden="true" />
      <div className="gp-wrap gp-hero__content">
        {label && <p className="gp-label gp-label--strong">{label}</p>}
        <h1 id={titleId} className="gp-h1">
          {title.map((t) => <span key={t}>{t}</span>)}
        </h1>
        {line && <p className="gp-hero__line">{line}</p>}
        {children && <div className="gp-actions">{children}</div>}
      </div>
      {foto?.caption && <p className="gp-hero__caption">{foto.caption}</p>}
    </section>
  );
}

/** Kepala bagian: garis 1px + label kecil, opsional judul besar & pengantar. */
export function SectionHead({ id, label, title, text, aside }) {
  return (
    <div className="gp-head">
      <div className="gp-head__rule">
        {title ? <p className="gp-label">{label}</p> : <h2 id={id} className="gp-label">{label}</h2>}
        {aside}
      </div>
      {title && <h2 id={id} className="gp-h2">{title}</h2>}
      {text && <p className="gp-body gp-head__text">{text}</p>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// FOOTER
// ═══════════════════════════════════════════════════════════════════════════
export function SiteFooter({ current, onNavigateTo, photos = [] }) {
  const goSection = useGoSection(current, onNavigateTo);
  const quickLinks = [
    ['Cerita Kami', 'cerita'],
    ['Ruang Gerak', 'ruang-gerak'],
    ['Jejak Dampak', 'dampak'],
    ['Kawan Galapagos', 'komunitas'],
    ['Kabar Alam', 'kabar'],
  ];
  const credits = [...new Set(photos.filter((f) => f?.credit))];
  const socials = [
    [DATA_ASLI.instagram && `Instagram ${igHandle(DATA_ASLI.instagram)}`, DATA_ASLI.instagram],
    ['Facebook', DATA_ASLI.facebook],
  ].filter(([, url]) => url);

  return (
    <footer id="kontak" className="gp-footer">
      <div className="gp-wrap">
        <div className="gp-footer__top">
          <img className="gp-footer__logo" src="/logo-galapagos.png" alt="Logo Galapagos" width="80" height="80" loading="lazy" />
          <p className="gp-footer__title">
            <span>Salam Lestari</span>
            <span>dari Ranah Minang.</span>
          </p>
        </div>

        <div className="gp-footer__grid">
          <div>
            <p className="gp-label gp-label--strong">Galapagos</p>
            <p className="gp-footer__text">
              Perkumpulan Galapagos — lahir dari semangat pecinta alam Padang pada 31 Agustus 1986.
              Bergerak bersama warga menjaga kelestarian hutan hulu sungai, mitigasi bencana, dan edukasi lingkungan di Sumatera Barat.
            </p>
            <p className="gp-footer__text">Sekretariat: Kota Padang, Sumatera Barat, Indonesia</p>
          </div>

          <div>
            <p className="gp-label gp-label--strong">Navigasi</p>
            <ul className="gp-footer__links">
              {quickLinks.map(([label, id]) => (
                <li key={id}><button type="button" onClick={() => goSection(id)}>{label}</button></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="gp-label gp-label--strong">Organisasi</p>
            <ul className="gp-footer__links">
              <li><button type="button" onClick={() => onNavigateTo('organisasi')}>Ringkasan</button></li>
              {ORGANISASI_ORDER.map((id) => (
                <li key={id}>
                  <button type="button" onClick={() => onNavigateTo(`organisasi-${id}`)}>{ORGANISASI_PROFILES[id].label}</button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="gp-label gp-label--strong">WebGIS</p>
            <button type="button" className="gp-footer__map" onClick={() => onNavigateTo('peta')}>
              <span className="gp-footer__map-title">Peta Festival Tanam Hulu <span aria-hidden="true">→</span></span>
              <span className="gp-footer__text">
                Jelajahi peta interaktif titik penanaman pohon dan data konservasi DAS Batang Kuranji.
              </span>
            </button>
            {/* Kontak & media sosial: hanya tampil bila sudah diisi di data/dataAsli.js. */}
            {(DATA_ASLI.whatsapp || DATA_ASLI.telepon || DATA_ASLI.email) && (
              <ul className="gp-footer__contact">
                {DATA_ASLI.whatsapp && (
                  <li>
                    WhatsApp Sekretariat:{' '}
                    <a href={waHref(DATA_ASLI.whatsapp)} target="_blank" rel="noopener noreferrer">{DATA_ASLI.whatsapp}</a>
                  </li>
                )}
                {DATA_ASLI.telepon && (
                  <li><a href={telHref(DATA_ASLI.telepon)}>{DATA_ASLI.telepon}</a> (Sekretariat)</li>
                )}
                {DATA_ASLI.email && <li><a href={`mailto:${DATA_ASLI.email}`}>{DATA_ASLI.email}</a></li>}
              </ul>
            )}
            {socials.length > 0 && (
              <ul className="gp-footer__channels">
                {socials.map(([label, url]) => (
                  <li key={label}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {credits.length > 0 && (
          <details className="gp-credits">
            <summary className="gp-label">Kredit foto</summary>
            <ul>
              {credits.map((f) => (
                <li key={f.src}>
                  {f.caption} — {f.credit.artist}, {f.credit.license}, via{' '}
                  <a href={f.credit.url} target="_blank" rel="noopener noreferrer">{f.credit.via}</a>
                </li>
              ))}
            </ul>
          </details>
        )}

        <div className="gp-footer__bottom">
          <p>© 2026 Perkumpulan Galapagos. Berdiri sejak 31 Agustus 1986 di Padang, Sumatera Barat.</p>
          <p>Menjaga Alam adalah Ibadah</p>
        </div>
      </div>
    </footer>
  );
}

/** Pembungkus halaman profil. */
export function ProfileRoot({ withSubnav = false, children }) {
  return <div className={`gp-root${withSubnav ? ' gp-root--sub' : ''}`}>{children}</div>;
}

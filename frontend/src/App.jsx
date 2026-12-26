import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import YayasanPage from './pages/YayasanPage';
import OrganisasiPage from './pages/OrganisasiPage';
import { setTabBranding } from './utils/tabBranding';
import { parseLocation, pathFor } from './utils/routes';

// ─── WebGIS Festival Tanam Hulu ───────────────────────────────────────────────
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PetaPage from './pages/PetaPage';
import BeritaPage from './pages/BeritaPage';
import AdminPage from './pages/AdminPage';
import PortalTimPage from './pages/PortalTimPage';
import './components/profile/profile.css';
import './components/festival.css';

// ── Page slide variant ────────────────────────────────────────────────────────
const pageVariants = {
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -18 },
};
const pageTransition = { duration: 0.35, ease: 'easeInOut' };

export default function App() {
  const [initialRoute] = useState(() => parseLocation());
  const [activePage, setActivePage] = useState(initialRoute.page);
  const [selectedLocationMap, setSelectedLocationMap] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  // Kategori berita yang dibuka dari tombol "Lihat dokumentasi" di timeline.
  const [newsCategory, setNewsCategory] = useState(null);
  // Begitu keluar dari halaman berita, kategori dilupakan agar kunjungan berikutnya mulai dari "Semua".
  if (activePage !== 'berita' && newsCategory !== null) setNewsCategory(null);
  const [organizationSection, setOrganizationSection] = useState(initialRoute.section);
  const isFirstSync = useRef(true);

  // Browser back/forward → page state
  useEffect(() => {
    const handlePopState = () => {
      const route = parseLocation();
      setActivePage(route.page);
      setOrganizationSection(route.section);
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Page state → clean URL (/home, /festival-tanam-hulu, /sispala, …)
  useEffect(() => {
    const target = pathFor(activePage, organizationSection);
    const current = window.location.pathname + window.location.hash;
    if (current !== target) {
      // First sync rewrites `/` or an old `#hash` link in place instead of adding history.
      const method = isFirstSync.current ? 'replaceState' : 'pushState';
      window.history[method](null, '', target);
    }
    isFirstSync.current = false;
  }, [activePage, organizationSection]);

  // Dynamically sync browser tab favicon, title, & theme with zero delay
  useEffect(() => {
    setTabBranding(activePage, organizationSection);
  }, [activePage, organizationSection]);

  const openOrganisasi = (section = null) => {
    setOrganizationSection(section);
    setActivePage('organisasi');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goToGalapagosHome = () => {
    setOrganizationSection(null);
    setActivePage('yayasan');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Satu pintu navigasi untuk semua halaman profil Galapagos
  // ('yayasan' = beranda /home, 'organisasi[-<id>]', atau halaman Festival).
  const navigateFromProfile = (page) => {
    if (page.startsWith('organisasi')) {
      openOrganisasi(page.split('-')[1] || null);
      return;
    }
    if (page === 'yayasan') {
      goToGalapagosHome();
      return;
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectLocationMap = (loc) => {
    setSelectedLocationMap(loc);
    setActivePage('peta');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticle = (article) => {
    setSelectedArticle(article);
    setActivePage('berita');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Dedicated Admin Portal ──────────────────────────────────────────────
  if (activePage === 'admin') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="admin"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
        >
          <AdminPage
            onNavigateHome={() => {
              setActivePage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── Dedicated Team Portal (Khusus 10 Tim Penanam) ────────────────────────
  if (activePage === 'tim') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="tim"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
        >
          <PortalTimPage
            onNavigateHome={() => {
              setActivePage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── Yayasan Landing Page ──────────────────────────────────────────────────
  if (activePage === 'yayasan') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="yayasan"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
        >
          <YayasanPage onNavigateTo={navigateFromProfile} />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (activePage === 'organisasi') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="organisasi"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
        >
          <OrganisasiPage section={organizationSection} onNavigateTo={navigateFromProfile} />
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── Festival Tanam Hulu WebGIS Shell ─────────────────────────────────────
  // Memakai sistem visual situs Galapagos (profile.css) ditambah festival.css.
  return (
    <div className="gp-root ft-root">

      {/* Kembali ke profil Perkumpulan Galapagos. Di HP dibuat ringkas. */}
      <button
        type="button"
        onClick={goToGalapagosHome}
        aria-label="Kembali ke profil Perkumpulan Galapagos"
        className="ft-kembali"
      >
        <span aria-hidden="true">←</span>
        <span className="ft-kembali__pendek">Profil</span>
        <span className="ft-kembali__panjang">Profil Perkumpulan</span>
      </button>

      {/* Header Navigation */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main Dynamic View — AnimatePresence drives page transitions */}
      <div className="ft-main overflow-clip">
        <AnimatePresence mode="wait">
          {activePage === 'home' && (
            <motion.div
              key="home"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
            >
              <HomePage
                        onNavigateToMap={() => {
                  setActivePage('peta');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateToNews={(kategori) => {
                  setNewsCategory(typeof kategori === 'string' ? kategori : null);
                  setActivePage('berita');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSelectLocationMap={handleSelectLocationMap}
                onSelectArticle={handleSelectArticle}
              />
            </motion.div>
          )}

          {activePage === 'peta' && (
            <motion.div
              key="peta"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
            >
              <PetaPage
                onNavigateHome={() => {
                  setActivePage('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                selectedLocation={selectedLocationMap}
              />
            </motion.div>
          )}

          {activePage === 'berita' && (
            <motion.div
              key="berita"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
            >
              <BeritaPage
                key={newsCategory || 'semua'}
                initialCategory={newsCategory}
                onNavigateHome={() => {
                  setActivePage('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                selectedArticle={selectedArticle}
                setSelectedArticle={setSelectedArticle}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <Footer
        setActivePage={setActivePage}
      />

    </div>
  );
}

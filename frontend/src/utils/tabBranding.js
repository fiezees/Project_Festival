/**
 * Instant Zero-Delay Tab Branding & Favicon Switcher
 * Dynamically switches browser favicon, tab title, and theme color
 * between Perkumpulan Galapagos and Festival Tanam Hulu with 0ms transition delay.
 */

import { pathFor } from './routes';

const SITE_ORIGIN = 'https://galapagos.id';

const DESCRIPTIONS = {
  yayasan: 'Galapagos — perkumpulan pencinta alam dari SMAN 1 Padang sejak 1986: SISPALA, Perkumpulan, dan Yayasan Galapagos Lestari Indonesia.',
  organisasi: 'Tiga tingkatan organisasi Galapagos di Padang: SISPALA Galapagos SMAN 1 Padang, Perkumpulan, dan Yayasan Galapagos Lestari Indonesia.',
  home: 'Festival Tanam Hulu 2026 oleh Galapagos: aksi tanam di hulu DAS Batang Kuranji, Guo (Kuranji) dan Batu Busuak (Pauh), Kota Padang. Setiap pohon tercatat di peta.',
  peta: 'Peta WebGIS titik tanam Festival Tanam Hulu 2026 di Guo (Kuranji) dan Batu Busuak (Pauh), Kota Padang.',
  berita: 'Berita dan kabar terbaru Festival Tanam Hulu 2026 dari Galapagos, Kota Padang.',
};

function setHeadTag(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const YAYASAN_FAVICON = '/logo-galapagos.png';
const FESTIVAL_FAVICON = '/logo-festival.png?v=4';

// Pre-cache both images into browser memory immediately at app startup
if (typeof window !== 'undefined') {
  const img1 = new Image();
  img1.src = YAYASAN_FAVICON;
  const img2 = new Image();
  img2.src = FESTIVAL_FAVICON;
}

const ORGANISASI_TITLES = {
  yayasan: 'Yayasan Galapagos Lestari Indonesia — Galapagos',
  perkumpulan: 'Perkumpulan Galapagos Lestari Indonesia — Galapagos',
  sispala: 'SISPALA Galapagos SMAN 1 Padang — Galapagos',
};

export function setTabBranding(page = 'yayasan', section = null) {
  if (typeof document === 'undefined') return;

  const isYayasan = page === 'yayasan' || page === 'organisasi';

  // 1. Dynamic Tab Title
  if (page === 'yayasan') {
    document.title = 'Perkumpulan Galapagos — Dari Ranah Minang untuk Bumi Sejak 1986';
  } else if (page === 'organisasi') {
    document.title = ORGANISASI_TITLES[section] || 'Struktur Organisasi — Galapagos';
  } else if (page === 'peta') {
    document.title = 'Peta WebGIS Titik Tanam — Festival Tanam Hulu 2026';
  } else if (page === 'berita') {
    document.title = 'Berita & Kabar Aksi — Festival Tanam Hulu 2026';
  } else if (page === 'tim') {
    document.title = 'User — Festival Tanam Hulu 2026';
  } else if (page === 'admin') {
    document.title = 'Panel Admin Panitia — Festival Tanam Hulu 2026';
  } else {
    document.title = 'Festival Tanam Hulu 2026 — Konservasi Hulu Sungai Kota Padang';
  }

  // 2. Instant Favicon Swap (Chrome / Edge / Firefox compliant)
  const targetFavicon = isYayasan ? YAYASAN_FAVICON : FESTIVAL_FAVICON;

  // Remove existing links so the browser instantly re-renders the new tab icon
  const existingLinks = document.querySelectorAll("link[rel*='icon']");
  existingLinks.forEach((el) => el.parentNode && el.parentNode.removeChild(el));

  // Primary standard icon
  const link = document.createElement('link');
  link.type = 'image/png';
  link.rel = 'icon';
  link.href = targetFavicon;
  document.head.appendChild(link);

  // Shortcut icon
  const shortcutLink = document.createElement('link');
  shortcutLink.rel = 'shortcut icon';
  shortcutLink.type = 'image/png';
  shortcutLink.href = targetFavicon;
  document.head.appendChild(shortcutLink);

  // Apple touch icon
  const appleLink = document.createElement('link');
  appleLink.rel = 'apple-touch-icon';
  appleLink.href = targetFavicon;
  document.head.appendChild(appleLink);

  // 3. Theme color meta update
  let themeMeta = document.querySelector('meta[name="theme-color"]');
  if (!themeMeta) {
    themeMeta = document.createElement('meta');
    themeMeta.name = 'theme-color';
    document.head.appendChild(themeMeta);
  }
  themeMeta.content = isYayasan ? '#1B3226' : '#063F35';

  // 4. SEO: canonical URL, description & og:url untuk halaman yang sedang dibuka
  const url = `${SITE_ORIGIN}${pathFor(page, section)}`;
  setHeadTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url);
  setHeadTag('meta[property="og:url"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:url');
    return m;
  }, 'content', url);
  const description = DESCRIPTIONS[page];
  if (description) {
    setHeadTag('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), 'content', description);
  }
  // Halaman internal tidak perlu masuk hasil pencarian Google.
  setHeadTag('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }), 'content',
    page === 'admin' || page === 'tim' ? 'noindex, nofollow' : 'index, follow');
}

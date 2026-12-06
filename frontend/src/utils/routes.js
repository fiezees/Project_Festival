/**
 * Clean URL routing (History API) for the Galapagos & Festival Tanam Hulu sites.
 *
 *   /home                          → Beranda Galapagos (landing)
 *   /yayasan, /perkumpulan, /sispala → Profil tiap tingkatan organisasi
 *   /organisasi                    → Ringkasan tiga tingkatan
 *   /festival-tanam-hulu           → Beranda Festival Tanam Hulu
 *   /festival-tanam-hulu/peta      → Peta WebGIS
 *   /festival-tanam-hulu/berita    → Berita & Kabar
 *   /portal-tim                    → Portal Tim Penanaman
 *   /admin                         → Panel Admin
 *
 * Old hash links (/#yayasan, /#home, /#tim, /#admin, /#organisasi-sispala …)
 * are still understood and rewritten to the new paths.
 */

export const ORGANIZATION_SECTIONS = ['yayasan', 'perkumpulan', 'sispala'];

const FESTIVAL_BASE = '/festival-tanam-hulu';

const PAGE_PATHS = {
  yayasan: '/home',
  organisasi: '/organisasi',
  home: FESTIVAL_BASE,
  peta: `${FESTIVAL_BASE}/peta`,
  berita: `${FESTIVAL_BASE}/berita`,
  tim: '/portal-tim',
  admin: '/admin',
};

const PATH_PAGES = Object.fromEntries(
  Object.entries(PAGE_PATHS).map(([page, path]) => [path, page]),
);

/** Path for a page (and, for `organisasi`, an optional section). */
export function pathFor(page, section = null) {
  if (page === 'organisasi' && ORGANIZATION_SECTIONS.includes(section)) {
    return `/${section}`;
  }
  return PAGE_PATHS[page] || PAGE_PATHS.yayasan;
}

/** Legacy `#hash` routes from the previous version of the site. */
function parseLegacyHash(hash) {
  const key = hash.replace(/^#/, '').toLowerCase();
  if (!key) return null;
  const org = key.match(/^organisasi(?:-(yayasan|perkumpulan|sispala))?$/);
  if (org) return { page: 'organisasi', section: org[1] || null };
  if (key in PAGE_PATHS) return { page: key, section: null };
  return null;
}

/**
 * Read the current location into `{ page, section, canonical }`.
 * `canonical` is false when the URL should be rewritten (e.g. `/` or an old hash).
 */
export function parseLocation(loc = window.location) {
  const legacy = parseLegacyHash(loc.hash);
  if (legacy) return { ...legacy, canonical: false };

  const path = loc.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const section = path.slice(1);
  if (ORGANIZATION_SECTIONS.includes(section)) {
    return { page: 'organisasi', section, canonical: true };
  }
  if (path in PATH_PAGES) {
    return { page: PATH_PAGES[path], section: null, canonical: path === loc.pathname };
  }
  // `/` and unknown paths land on the Galapagos home page.
  return { page: 'yayasan', section: null, canonical: false };
}

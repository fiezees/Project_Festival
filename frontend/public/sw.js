// Service Worker untuk PWA Festival Tanam Hulu 2026.
// Tugas utamanya: Portal Tim tetap bisa dibuka di lokasi tanam yang tidak ada sinyal.
const CACHE_NAME = 'festival-tanam-hulu-v6';
const CACHE_FONT = 'festival-tanam-hulu-font-v1';
const HALAMAN = '/index.html';
// Halaman Cek HP berdiri sendiri (bukan bagian aplikasi React), jadi disimpan terpisah.
const HALAMAN_CEK = '/cek-hp.html';
const BATAS_TUNGGU_HALAMAN_MS = 4000;

const BERKAS_IKON = ['/manifest.json', '/favicon.svg?v=3', '/logo-festival.png?v=4'];
// Gambar yang dipakai Portal Tim, di luar JS dan CSS.
const BERKAS_PORTAL = ['/logo-festival.png', '/foto/sungai-hutan-gamaran.jpg', '/perangkat.js?v=1'];

const COCOK = { ignoreVary: true };
const jeda = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Server menjawab index.html untuk alamat yang tidak ada, jadi HTML tidak boleh tersimpan sebagai aset.
const asetSah = (res) =>
  res && res.status === 200 && res.type === 'basic' && !(res.headers.get('content-type') || '').includes('text/html');

const daftarAset = (html) => [...new Set(html.match(/\/assets\/[^"'\s>]+\.(?:js|css)/g) || [])];

async function simpanBerkas(cache, url) {
  if (await cache.match(url, COCOK)) return;
  const res = await fetch(url);
  if (!asetSah(res)) throw new Error(`Berkas tidak tersedia: ${url}`);
  await cache.put(url, res);
}

/** Simpan halaman beserta JS/CSS pasangannya. Halaman ditulis terakhir supaya tidak pernah ada halaman tanpa asetnya. */
async function simpanHalaman(res) {
  const html = await res.text();
  const aset = daftarAset(html);
  if (aset.length === 0) return; // bukan halaman aplikasi
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(aset.map((url) => simpanBerkas(cache, url)));
  await cache.put(HALAMAN, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));

  for (const req of await cache.keys()) {
    const { pathname } = new URL(req.url);
    if (/^\/assets\/.+\.(js|css)$/.test(pathname) && !aset.includes(pathname)) await cache.delete(req);
  }
}

async function simpanHalamanCek() {
  const res = await fetch(HALAMAN_CEK, { cache: 'no-cache' });
  const html = (res.headers.get('content-type') || '').includes('text/html');
  if (!res.ok || !html) return;
  const cache = await caches.open(CACHE_NAME);
  await cache.put(HALAMAN_CEK, res);
}

async function perbaruiHalaman() {
  const res = await fetch(HALAMAN, { cache: 'no-cache' });
  if (res.ok) await simpanHalaman(res);
}

/** Huruf dari Google Fonts: pelengkap saja, kegagalannya tidak memengaruhi kesiapan offline. */
async function simpanFont() {
  const cache = await caches.open(CACHE_NAME);
  const halaman = await cache.match(HALAMAN);
  const url = halaman && (await halaman.text()).match(/https:\/\/fonts\.googleapis\.com\/[^"']+/)?.[0].replace(/&amp;/g, '&');
  if (!url) return;
  const fontCache = await caches.open(CACHE_FONT);
  const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (!res.ok) return;
  const css = await res.clone().text();
  await fontCache.put(url, res);
  const blok = css.match(/\/\* latin \*\/\s*@font-face\s*{[^}]*}/g) || [];
  const berkas = blok
    .filter((b) => b.includes('Plus Jakarta Sans'))
    .map((b) => b.match(/url\((https:[^)]+)\)/)?.[1])
    .filter(Boolean);
  for (const alamat of new Set(berkas)) {
    if (await fontCache.match(alamat, COCOK)) continue;
    const font = await fetch(alamat, { mode: 'cors', credentials: 'omit' });
    if (font.ok) await fontCache.put(alamat, font);
  }
}

async function portalSiap() {
  const cache = await caches.open(CACHE_NAME);
  const halaman = await cache.match(HALAMAN);
  if (!halaman) return false;
  const wajib = [...daftarAset(await halaman.text()), ...BERKAS_PORTAL];
  const ada = await Promise.all(wajib.map((url) => cache.match(url, COCOK)));
  return ada.every(Boolean);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await perbaruiHalaman();
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled([...BERKAS_IKON, ...BERKAS_PORTAL].map((url) => simpanBerkas(cache, url)));
      await simpanHalamanCek().catch(() => {});
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nama) => Promise.all(nama.filter((n) => n !== CACHE_NAME && n !== CACHE_FONT).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Portal Tim bertanya: "sudah siap dibuka tanpa sinyal?"
self.addEventListener('message', (event) => {
  if (event.data?.jenis !== 'siapkan-portal') return;
  const port = event.ports[0];
  event.waitUntil(
    (async () => {
      if (await portalSiap()) port?.postMessage({ siap: true });
      try {
        await perbaruiHalaman();
        const cache = await caches.open(CACHE_NAME);
        await Promise.all(BERKAS_PORTAL.map((url) => simpanBerkas(cache, url)));
      } catch {
        // Tanpa sinyal: jawab menurut apa yang sudah tersimpan.
      }
      port?.postMessage({ siap: await portalSiap() });
      await simpanHalamanCek().catch(() => {});
      await simpanFont().catch(() => {});
    })()
  );
});

/**
 * Halaman: jaringan dulu supaya versi baru langsung tampil. Saat sinyal putus, atau ada tetapi
 * terlalu lemah untuk menjawab dalam beberapa detik, pakai halaman yang tersimpan.
 */
async function jawabHalaman(jaringan) {
  const cadangan = () => caches.match(HALAMAN);
  try {
    const res = await Promise.race([jaringan, jeda(BATAS_TUNGGU_HALAMAN_MS)]);
    if (res && res.status < 500) return res;
    return (await cadangan()) || res || (await jaringan);
  } catch (err) {
    const tersimpan = await cadangan();
    if (tersimpan) return tersimpan;
    throw err;
  }
}

/** Halaman Cek HP: jaringan dulu, salinan tersimpan bila sinyal putus atau terlalu lemah. */
async function jawabHalamanCek(jaringan) {
  const simpan = jaringan.then(async (res) => {
    if (res.status === 200 && (res.headers.get('content-type') || '').includes('text/html')) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(HALAMAN_CEK, res.clone());
    }
    return res;
  });
  try {
    const res = await Promise.race([simpan, jeda(BATAS_TUNGGU_HALAMAN_MS)]);
    if (res && res.ok) return res;
    return (await caches.match(HALAMAN_CEK)) || res || (await simpan);
  } catch (err) {
    const tersimpan = await caches.match(HALAMAN_CEK);
    if (tersimpan) return tersimpan;
    throw err;
  }
}

/** Nama berkas di /assets mengandung hash isi, jadi salinan tersimpan selalu sah. */
async function jawabAset(request) {
  const tersimpan = await caches.match(request, COCOK);
  if (tersimpan) return tersimpan;
  const res = await fetch(request);
  if (asetSah(res)) {
    const salinan = res.clone();
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, salinan);
  }
  return res;
}

/** CSS Google Fonts menahan tampilan halaman. Saat sinyal sangat lemah, lebih baik tampil dengan huruf bawaan. */
async function jawabFont(request) {
  const tersimpan = await caches.match(request.url, COCOK);
  if (tersimpan) return tersimpan;
  if (request.destination !== 'style') return fetch(request);
  const kosong = () => new Response('', { headers: { 'Content-Type': 'text/css' } });
  return Promise.race([fetch(request), jeda(3000).then(kosong)]).catch(kosong);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(jawabFont(request));
    return;
  }

  // API, foto unggahan, dan peta diurus langsung oleh browser.
  if (url.origin !== self.location.origin || /^\/(api|uploads)\//.test(url.pathname)) return;

  if (request.mode === 'navigate' && url.pathname === HALAMAN_CEK) {
    event.respondWith(jawabHalamanCek(fetch(request)));
    return;
  }

  if (request.mode === 'navigate') {
    const jaringan = fetch(request);
    event.waitUntil(
      jaringan
        .then((res) => {
          const html = (res.headers.get('content-type') || '').includes('text/html');
          return res.status === 200 && html ? simpanHalaman(res.clone()) : undefined;
        })
        .catch(() => {})
    );
    event.respondWith(jawabHalaman(jaringan));
    return;
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(jawabAset(request));
    return;
  }

  // Berkas statis lain: pakai salinan tersimpan, perbarui di belakang layar.
  const terbaru = fetch(request).then(async (res) => {
    if (asetSah(res)) {
      const salinan = res.clone();
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, salinan);
    }
    return res;
  });
  event.waitUntil(terbaru.catch(() => {}));
  event.respondWith(caches.match(request).then((tersimpan) => tersimpan || terbaru));
});

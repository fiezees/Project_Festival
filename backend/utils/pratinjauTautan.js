// Membaca data kartu berita (judul, ringkasan, foto, nama media, tanggal, penulis) dari link
// berita media lain, lewat Open Graph, meta tag biasa, dan JSON-LD. Dipakai admin saat menambah
// berita dari link supaya isian tidak perlu diketik ulang.
//
// Keamanan: hanya http/https ke port standar, dan alamat yang menunjuk ke jaringan internal
// (localhost, IP privat, link-local, dsb.) ditolak di setiap pengalihan.

const dns = require('dns').promises;
const net = require('net');

const BATAS_HTML = 3 * 1024 * 1024; // 3 MB cukup untuk <head> halaman berita
const BATAS_GAMBAR = 10 * 1024 * 1024;
const BATAS_WAKTU = 10_000;
const MAKS_PENGALIHAN = 4;
const AGEN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

class GagalTautan extends Error {}

function ipv4Internal(ip) {
  const [a, b, c] = ip.split('.').map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function ipInternal(ip) {
  if (net.isIPv4(ip)) return ipv4Internal(ip);
  const v6 = ip.toLowerCase();
  const terpetakan = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (terpetakan) return ipv4Internal(terpetakan[1]);
  return v6 === '::' || v6 === '::1' || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6) || v6.startsWith('ff');
}

async function pastikanAlamatPublik(url) {
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new GagalTautan('Link harus diawali http:// atau https://.');
  }
  if (url.port && !['80', '443'].includes(url.port)) {
    throw new GagalTautan('Link dengan port khusus tidak didukung.');
  }
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal')) {
    throw new GagalTautan('Link tidak boleh menunjuk ke jaringan internal.');
  }
  let alamat;
  try {
    alamat = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  } catch {
    throw new GagalTautan('Alamat situs tidak ditemukan. Periksa lagi link-nya.');
  }
  if (!alamat.length || alamat.some((a) => ipInternal(a.address))) {
    throw new GagalTautan('Link tidak boleh menunjuk ke jaringan internal.');
  }
}

/** GET dengan pengalihan yang diperiksa satu per satu dan batas ukuran isi. */
async function ambil(urlAwal, { batas, terima }) {
  let url = new URL(urlAwal);
  for (let i = 0; i <= MAKS_PENGALIHAN; i += 1) {
    await pastikanAlamatPublik(url);
    let res;
    try {
      res = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(BATAS_WAKTU),
        headers: { 'User-Agent': AGEN, Accept: terima, 'Accept-Language': 'id,en;q=0.8' },
      });
    } catch (err) {
      throw new GagalTautan(
        err?.name === 'TimeoutError' ? 'Situs terlalu lama merespons.' : 'Situs tidak dapat dihubungi.'
      );
    }

    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = new URL(res.headers.get('location'), url);
      continue;
    }
    if (!res.ok) {
      throw new GagalTautan(`Situs menolak permintaan (kode ${res.status}).`);
    }

    const potongan = [];
    let total = 0;
    const pembaca = res.body.getReader();
    for (;;) {
      const { done, value } = await pembaca.read();
      if (done) break;
      total += value.length;
      if (total > batas) {
        await pembaca.cancel().catch(() => {});
        if (terima.startsWith('image')) throw new GagalTautan('Gambar terlalu besar.');
        break; // HTML: <head> sudah terbaca, sisanya tidak diperlukan.
      }
      potongan.push(value);
    }
    return { url, tipe: res.headers.get('content-type') || '', isi: Buffer.concat(potongan) };
  }
  throw new GagalTautan('Terlalu banyak pengalihan halaman.');
}

const ENTITAS = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»',
};

function uraikanEntitas(teks) {
  return String(teks || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITAS[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

function dekodeHtml(buffer, tipe) {
  const dariHeader = /charset=([\w-]+)/i.exec(tipe)?.[1];
  const awal = buffer.subarray(0, 4096).toString('latin1');
  const dariMeta = /<meta[^>]+charset=["']?([\w-]+)/i.exec(awal)?.[1];
  try {
    return new TextDecoder(dariHeader || dariMeta || 'utf-8').decode(buffer);
  } catch {
    return new TextDecoder('utf-8').decode(buffer);
  }
}

function bacaAtribut(tag) {
  const hasil = {};
  for (const m of tag.matchAll(/([a-zA-Z_:.-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
    hasil[m[1].toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? '';
  }
  return hasil;
}

/** Kumpulkan isi JSON-LD (termasuk @graph) menjadi satu daftar objek. */
function objekJsonLd(html) {
  const daftar = [];
  const masukkan = (o) => {
    if (Array.isArray(o)) o.forEach(masukkan);
    else if (o && typeof o === 'object') {
      daftar.push(o);
      if (o['@graph']) masukkan(o['@graph']);
    }
  };
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      masukkan(JSON.parse(m[1].trim()));
    } catch {
      // JSON-LD rusak diabaikan.
    }
  }
  return daftar;
}

function namaPenulis(nilai) {
  if (!nilai) return '';
  if (Array.isArray(nilai)) return nilai.map(namaPenulis).filter(Boolean).join(', ');
  if (typeof nilai === 'object') return namaPenulis(nilai.name);
  const teks = uraikanEntitas(nilai);
  return /^https?:\/\//i.test(teks) ? '' : teks;
}

/**
 * Ringkasan kartu: buang dateline ("PADANG, KLIKPOSITIF -- ") lalu ambil kalimat utuh
 * sampai sekitar 280 karakter, supaya tidak menyalin paragraf pembuka mentah-mentah.
 */
function ringkasKartu(teks, batas = 280) {
  let t = String(teks || '').trim();
  const dateline = /^([^\n]{2,60}?)\s(?:--|—|–)\s+/.exec(t);
  if (dateline && dateline[1].includes(',')) t = t.slice(dateline[0].length);
  if (t.length <= batas) return t;
  const kalimat = t.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [];
  let hasil = '';
  for (const k of kalimat) {
    if ((hasil + k).trim().length > batas) break;
    hasil += k;
  }
  if (hasil.trim()) return hasil.trim();
  t = t.slice(0, batas);
  return `${t.slice(0, t.lastIndexOf(' ') > 0 ? t.lastIndexOf(' ') : batas).trim()}…`;
}

/** "2026-12-14T09:30:00+07:00" → "2026-12-14" menurut WIB. */
function keTanggalWib(nilai) {
  const d = new Date(String(nilai || '').trim());
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d);
}

function bacaMeta(html, urlHalaman) {
  const kepala = html.slice(0, html.search(/<\/head>/i) > 0 ? html.search(/<\/head>/i) : 400_000);
  const meta = {};
  for (const m of kepala.matchAll(/<meta\b[^>]*>/gi)) {
    const a = bacaAtribut(m[0]);
    const kunci = (a.property || a.name || a.itemprop || '').toLowerCase();
    if (kunci && a.content !== undefined && meta[kunci] === undefined) meta[kunci] = a.content;
  }
  const ld = objekJsonLd(html);
  const ldArtikel = ld.find((o) => /Article|Posting|Report/i.test([].concat(o['@type'] || []).join(' '))) || ld[0] || {};
  const pertama = (...kunci) => kunci.map((k) => meta[k]).find((v) => v && String(v).trim());

  const domain = urlHalaman.hostname.replace(/^www\./, '');
  const namaSitus = uraikanEntitas(pertama('og:site_name', 'application-name') || '') || domain;
  let judul = uraikanEntitas(pertama('og:title', 'twitter:title') || ldArtikel.headline || /<title[^>]*>([\s\S]*?)<\/title>/i.exec(kepala)?.[1] || '');
  // "Judul Berita - ANTARA Sumbar" atau "Judul — Metrokini.com" → "Judul Berita"
  for (const nama of new Set([namaSitus, domain])) {
    const pola = new RegExp(`\\s*[|\\-–—:]\\s*${nama.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');
    judul = judul.replace(pola, '');
  }

  const gambarMentah = pertama('og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src')
    || [].concat(ldArtikel.image || [])[0]?.url
    || (typeof ldArtikel.image === 'string' ? ldArtikel.image : '');
  let gambar = '';
  try {
    gambar = gambarMentah ? new URL(uraikanEntitas(gambarMentah), urlHalaman).href : '';
  } catch {
    gambar = '';
  }

  const tanggalMentah = pertama(
    'article:published_time', 'og:published_time', 'datepublished', 'pubdate', 'publishdate',
    'publish-date', 'date', 'dc.date', 'dc.date.issued', 'content_publishdate', 'parsely-pub-date'
  ) || ldArtikel.datePublished || ldArtikel.dateCreated;

  return {
    judul: judul.slice(0, 255),
    ringkasan: ringkasKartu(uraikanEntitas(pertama('og:description', 'twitter:description', 'description') || ldArtikel.description || '')),
    gambar,
    sumber_nama: namaSitus.slice(0, 150),
    tanggal_terbit: keTanggalWib(tanggalMentah),
    penulis: (namaPenulis(meta.author) || namaPenulis(meta['article:author']) || namaPenulis(ldArtikel.author)).slice(0, 150),
  };
}

/** Baca halaman berita. Mengembalikan data kartu, atau melempar GagalTautan dengan pesan untuk admin. */
async function bacaHalamanBerita(link) {
  let url;
  try {
    url = new URL(String(link || '').trim());
  } catch {
    throw new GagalTautan('Link tidak valid.');
  }
  const halaman = await ambil(url, { batas: BATAS_HTML, terima: 'text/html,application/xhtml+xml' });
  if (!/html|xml/i.test(halaman.tipe)) {
    throw new GagalTautan('Link tidak mengarah ke halaman berita (bukan HTML).');
  }
  const data = bacaMeta(dekodeHtml(halaman.isi, halaman.tipe), halaman.url);
  // Halaman login/dinding (mis. Instagram) hanya memberi nama situs sebagai judul.
  const hanyaNamaSitus = data.judul.toLowerCase() === data.sumber_nama.toLowerCase()
    || data.judul.toLowerCase() === halaman.url.hostname.replace(/^www\./, '').split('.')[0];
  if (!data.judul || (hanyaNamaSitus && !data.ringkasan)) {
    throw new GagalTautan('Isi halaman tidak bisa dibaca; situs mungkin meminta login (mis. Instagram).');
  }
  return data;
}

/** Unduh gambar sampul (dengan pemeriksaan yang sama). Mengembalikan Buffer. */
async function unduhGambar(link) {
  const hasil = await ambil(new URL(link), { batas: BATAS_GAMBAR, terima: 'image/avif,image/webp,image/*' });
  if (!/^image\//i.test(hasil.tipe) && !/octet-stream/i.test(hasil.tipe)) {
    throw new GagalTautan('Tautan gambar tidak berisi gambar.');
  }
  return hasil.isi;
}

module.exports = { bacaHalamanBerita, unduhGambar, GagalTautan, _uji: { ipInternal, bacaMeta, keTanggalWib, ringkasKartu } };

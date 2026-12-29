import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Share2, Check, ExternalLink, MessageSquare } from 'lucide-react';
import { getNews, getNewsCategories, getNewsDetail } from '../services/api';
import { NEWS_DATA } from '../data/mockData';
import { fotoBySrc } from '../data/fotoSementara';
import { KATEGORI_BERITA, formatBerita, urutkanKategori } from '../data/berita';
import { TautanBerita, LencanaKategori, LencanaSumber, AjakanBaca, FotoBerita } from '../components/BeritaKartu';
import { useReveal } from '../components/profile/profileNav';
import KomentarBerita from '../components/KomentarBerita';

const KATEGORI_TETAP = KATEGORI_BERITA.map((k) => k.nama);

export default function BeritaPage({ onNavigateHome, selectedArticle, setSelectedArticle, initialCategory }) {
  const [newsList, setNewsList] = useState([]);
  const [categories, setCategories] = useState(['Semua', ...KATEGORI_TETAP]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState(initialCategory || 'Semua');
  const [copiedLink, setCopiedLink] = useState(false);
  const [fullArticleDetail, setFullArticleDetail] = useState(null);
  const barisKategori = useRef(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const rootRef = useRef(null);
  useReveal(rootRef, true, 'berita');

  // Load news and categories on mount
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        const [newsRes, catsRes] = await Promise.all([
          // Ambil semua (maks. 100) supaya hitungan per kategori lengkap; bawaan API hanya 12.
          getNews({ limit: 100 }).catch(() => null),
          getNewsCategories().catch(() => null),
        ]);

        if (!isMounted) return;

        if (newsRes && newsRes.data && newsRes.data.length > 0) {
          const formatted = newsRes.data.map((item) => formatBerita(item));
          setNewsList(formatted);
        } else {
          // Fallback to initial mock data if API empty/offline
          setNewsList(NEWS_DATA);
        }

        // Semua tahap selalu tampil sebagai kategori, walau dokumentasinya belum ada.
        const dariApi = catsRes?.data?.map((c) => c.nama) || [];
        setCategories(['Semua', ...urutkanKategori([...KATEGORI_TETAP, ...dariApi])]);
      } catch (err) {
        console.warn('Gagal memuat berita dinamis, menggunakan data cadangan:', err);
        setNewsList(NEWS_DATA);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Dibuka dari timeline dengan kategori tertentu: geser baris kategori agar pilihan itu terlihat di HP.
  useEffect(() => {
    const el = barisKategori.current?.querySelector('[data-aktif]');
    if (el && barisKategori.current.scrollWidth > barisKategori.current.clientWidth) {
      barisKategori.current.scrollLeft = el.offsetLeft - 16;
    }
  }, [categories]);

  // Fetch full article detail when selectedArticle opens
  useEffect(() => {
    if (!selectedArticle) {
      setFullArticleDetail(null);
      return;
    }

    const identifier = selectedArticle.slug || selectedArticle.id;
    if (!identifier) {
      setFullArticleDetail(selectedArticle);
      return;
    }

    setLoadingDetail(true);
    getNewsDetail(identifier)
      .then((res) => {
        if (res && res.data) {
          const d = res.data;
          setFullArticleDetail(formatBerita(d, selectedArticle.image));
        } else {
          setFullArticleDetail(selectedArticle);
        }
      })
      .catch(() => {
        setFullArticleDetail(selectedArticle);
      })
      .finally(() => {
        setLoadingDetail(false);
      });
  }, [selectedArticle]);

  const filteredNews = newsList.filter((item) => {
    const matchesCategory = activeCategory === 'Semua' || item.category === activeCategory;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (item.title || '').toLowerCase().includes(q) ||
      (item.summary || '').toLowerCase().includes(q) ||
      (item.author || '').toLowerCase().includes(q) ||
      (item.sumberNama || '').toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  const activeArticle = fullArticleDetail || selectedArticle;
  const jumlahPerKategori = newsList.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  const activeFoto = fotoBySrc(activeArticle?.image);
  // Berita tulisan sendiri yang datang dari server (punya slug/id) mendapat kolom komentar.
  const kunciKomentar = activeArticle && !activeArticle.eksternal ? activeArticle.slug || activeArticle.id : null;
  const idAktif = activeArticle?.id;
  // Disimpan bersama id beritanya, supaya hitungan berita sebelumnya tidak terbawa.
  const [hitunganKomentar, setHitunganKomentar] = useState({ id: null, n: null });
  const jumlahKomentarAktif = hitunganKomentar.id === idAktif ? hitunganKomentar.n : null;

  // Samakan hitungan komentar di kartu dengan yang baru dimuat/dikirim di artikel.
  const perbaruiJumlahKomentar = useCallback(
    (n) => {
      setHitunganKomentar({ id: idAktif, n });
      setNewsList((daftar) =>
        daftar.some((a) => a.id === idAktif && a.jumlahKomentar !== n)
          ? daftar.map((a) => (a.id === idAktif ? { ...a, jumlahKomentar: n } : a))
          : daftar
      );
    },
    [idAktif]
  );

  const keKomentar = () => {
    document.getElementById('komentar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  const handleShareWhatsApp = () => {
    if (!activeArticle) return;
    const text = `*${activeArticle.title}*\n\nBaca selengkapnya di Festival Tanam Hulu 2026: ${window.location.origin}/#berita`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <main ref={rootRef} className="gp-motion ft-halaman">
      <div className="gp-wrap">
        <header className="ft-halaman__kepala ft-reveal">
          <button type="button" onClick={onNavigateHome} className="gp-link">
            <span aria-hidden="true">←</span> Kembali ke Beranda
          </button>
          <div className="gp-head__rule">
            <p className="gp-label">Festival Tanam Hulu</p>
            <p className="gp-label">{loading ? '…' : `${newsList.length} kabar`}</p>
          </div>
          <h1 className="gp-h2">Berita &amp; Dokumentasi</h1>
        </header>

        {/* Pencarian & kategori */}
        <div className="ft-reveal">
          <label className="ft-cari">
            <span className="sr-only">Cari berita</span>
            <Search className="w-4 h-4" aria-hidden="true" />
            <input
              type="text"
              placeholder="Cari judul, nama media, atau penulis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </label>

          {/* Kategori = tahapan timeline. Di HP satu baris yang bisa digeser; di layar lebar membungkus. */}
          <div className="ft-tab">
            <div ref={barisKategori} className="ft-tab__daftar">
              {categories.map((cat) => {
                const tahap = KATEGORI_BERITA.find((k) => k.nama === cat)?.tahap;
                const aktif = activeCategory === cat;
                const jumlah = cat === 'Semua' ? newsList.length : jumlahPerKategori[cat] || 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    data-aktif={aktif || undefined}
                    onClick={() => setActiveCategory(cat)}
                    aria-pressed={aktif}
                    className={jumlah > 0 ? undefined : 'is-kosong'}
                  >
                    {tahap && <span className="ft-tab__no">{String(tahap).padStart(2, '0')}</span>}
                    {cat}
                    <span className="ft-tab__jml">({jumlah})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 'clamp(40px, 5vw, 64px)' }}>
          {loading && (
            <p className="ft-kosong" role="status">
              <span className="gp-label">Memuat berita...</span>
            </p>
          )}

          {!loading && filteredNews.length > 0 && (
            <ul className="ft-grid-berita">
              {filteredNews.map((article) => (
                <li key={article.id || article.slug} style={{ display: 'flex' }}>
                  <TautanBerita article={article} onOpen={setSelectedArticle} className="ft-kartu">
                    <FotoBerita article={article}>
                      <span className="ft-foto__sumber">
                        <LencanaSumber article={article} />
                      </span>
                    </FotoBerita>
                    <div className="ft-kartu__isi">
                      <LencanaKategori nama={article.category} />
                      <p className="ft-meta" style={{ marginTop: 12 }}>
                        <span>{article.date}</span>
                        <span>{article.readTime}</span>
                        {!article.eksternal && article.viewsCount > 0 && <span>{article.viewsCount} pembaca</span>}
                        {!article.eksternal && article.jumlahKomentar > 0 && <span>{article.jumlahKomentar} komentar</span>}
                      </p>
                      <h3 className="ft-kartu__judul">{article.title}</h3>
                      <p className="ft-kartu__ringkas">{article.summary}</p>
                      <div className="ft-kartu__kaki">
                        <span>{article.author}</span>
                        <AjakanBaca article={article} />
                      </div>
                    </div>
                  </TautanBerita>
                </li>
              ))}
            </ul>
          )}

          {!loading && filteredNews.length === 0 && (
            <div className="ft-kosong">
              {searchTerm ? (
                <>
                  <h3>Tidak ada berita yang cocok</h3>
                  <p>Coba kata kunci lain atau pilih kategori Semua.</p>
                </>
              ) : (
                <>
                  <h3>Dokumentasi tahap ini belum tersedia</h3>
                  <p>Berita dan foto kegiatan akan ditambahkan di sini setelah tersedia.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Artikel lengkap (tulisan sendiri) */}
      {selectedArticle && (
        <div
          className="ft-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ft-artikel-judul"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedArticle(null);
          }}
        >
          <article className="ft-modal__panel">
            <button type="button" className="ft-modal__tutup" onClick={() => setSelectedArticle(null)}>
              Tutup <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="ft-modal__foto">
              <img src={activeArticle.image} alt={activeArticle.title} />
            </div>

            <div className="ft-modal__isi">
              {activeFoto?.credit && (
                <p className="ft-kredit" style={{ marginTop: 0, marginBottom: 20 }}>
                  {activeFoto.caption}. Foto: {activeFoto.credit.artist} via{' '}
                  <a href={activeFoto.credit.url} target="_blank" rel="noopener noreferrer">
                    {activeFoto.credit.via}
                  </a>
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 20px' }}>
                <LencanaKategori nama={activeArticle.category} />
                {activeArticle.isFeatured && <span className="ft-sumber">📌 Berita Utama</span>}
              </div>
              <h2 id="ft-artikel-judul" className="ft-modal__judul">{activeArticle.title}</h2>

              <div className="ft-modal__baris">
                <p className="ft-meta" style={{ marginTop: 0 }}>
                  <strong style={{ color: 'var(--gp-ink)' }}>Oleh: {activeArticle.author}</strong>
                  <span>{activeArticle.date}</span>
                  <span>{activeArticle.readTime}</span>
                  {activeArticle.viewsCount > 0 && <span>{activeArticle.viewsCount} pembaca</span>}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {kunciKomentar && jumlahKomentarAktif !== null && (
                    <button type="button" onClick={keKomentar} className="ft-btn-kecil" title="Lihat dan tulis komentar">
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      Komentar ({jumlahKomentarAktif})
                    </button>
                  )}
                  <button type="button" onClick={handleShareWhatsApp} className="ft-btn-kecil ft-btn-kecil--isi" title="Bagikan ke WhatsApp">
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    WhatsApp
                  </button>
                  <button type="button" onClick={handleCopyLink} className="ft-btn-kecil" title="Salin tautan artikel">
                    {copiedLink ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />}
                    {copiedLink ? 'Tersalin!' : 'Salin'}
                  </button>
                </div>
              </div>

              {loadingDetail && (
                <p className="gp-label" style={{ marginTop: 24 }}>
                  Memperbarui konten artikel lengkap...
                </p>
              )}

              <div className="ft-modal__teks">{activeArticle.content}</div>

              {kunciKomentar && (
                <KomentarBerita key={kunciKomentar} slugOrId={kunciKomentar} onJumlah={perbaruiJumlahKomentar} />
              )}

              {activeArticle.eksternal && (
                <div className="gp-actions">
                  <a href={activeArticle.sumberUrl} target="_blank" rel="noopener noreferrer" className="gp-btn ft-btn-isi">
                    Baca berita lengkap di {activeArticle.sumberNama} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}

              <div className="ft-modal__kaki">
                <p className="gp-label">Festival Tanam Hulu • Konservasi Air &amp; Vegetasi Pauh &amp; Kuranji</p>
                <button type="button" onClick={() => setSelectedArticle(null)} className="gp-btn ft-btn-isi">
                  Tutup Artikel
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}

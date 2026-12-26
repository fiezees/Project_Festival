import React, { useState, useEffect } from 'react';
import { NEWS_DATA } from '../data/mockData';
import { formatBerita } from '../data/berita';
import { getNews } from '../services/api';
import { TautanBerita, LencanaKategori, LencanaSumber, AjakanBaca, FotoBerita } from './BeritaKartu';
import { SectionHead } from './profile/ProfileShell';

export default function NewsSection({ onNavigateToNews, onSelectArticle }) {
  const [articles, setArticles] = useState(NEWS_DATA.slice(0, 4));

  useEffect(() => {
    let isMounted = true;
    getNews({ limit: 4 })
      .then((res) => {
        if (isMounted && res?.data?.length > 0) setArticles(res.data.map((item) => formatBerita(item)));
      })
      .catch(() => {
        // API tidak terjangkau: tetap pakai data cadangan.
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const featuredArticle = articles[0];
  const otherArticles = articles.slice(1, 4);

  return (
    <section className="gp-section gp-sand" aria-labelledby="ft-berita-title">
      <div className="gp-wrap">
        <div className="ft-reveal">
          <SectionHead
            id="ft-berita-title"
            label="Berita & Dokumentasi"
            title="Kabar Terbaru"
            text="Liputan media dan unggahan Instagram Festival Tanam Hulu. Setiap kartu membuka sumber aslinya."
            aside={
              <button type="button" className="gp-link" onClick={() => onNavigateToNews()}>
                Semua berita <span aria-hidden="true">→</span>
              </button>
            }
          />
        </div>

        {featuredArticle && (
          <TautanBerita article={featuredArticle} onOpen={onSelectArticle} className="ft-kartu ft-utama ft-reveal">
            <FotoBerita article={featuredArticle}>
              <span className="ft-foto__sumber">
                <LencanaSumber article={featuredArticle} />
              </span>
            </FotoBerita>
            <div>
              <LencanaKategori nama={featuredArticle.category} />
              <h3 className="ft-utama__judul">{featuredArticle.title}</h3>
              <p className="ft-meta">
                <span>{featuredArticle.date}</span>
                <span>{featuredArticle.readTime}</span>
              </p>
              <p className="gp-body">{featuredArticle.summary}</p>
              <AjakanBaca article={featuredArticle} />
            </div>
          </TautanBerita>
        )}

        <ul className="ft-grid-berita ft-grid-berita--ruang ft-stagger">
          {otherArticles.map((article, idx) => (
            <li key={article.id || article.slug || idx} style={{ display: 'flex' }}>
              <TautanBerita article={article} onOpen={onSelectArticle} className="ft-kartu">
                <FotoBerita article={article} />
                <div className="ft-kartu__isi">
                  <LencanaKategori nama={article.category} kecil />
                  <h3 className="ft-kartu__judul">{article.title}</h3>
                  <p className="ft-kartu__meta">
                    {article.eksternal ? `${article.sumberNama} · ` : ''}
                    {article.date}
                  </p>
                </div>
              </TautanBerita>
            </li>
          ))}
        </ul>

        <div className="gp-actions ft-reveal" style={{ marginTop: 'clamp(48px, 6vw, 80px)' }}>
          <button type="button" className="gp-btn gp-btn--solid" onClick={() => onNavigateToNews()}>
            Lihat Semua Berita per Tahap <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}

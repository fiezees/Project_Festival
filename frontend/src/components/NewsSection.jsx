import React, { useState, useEffect } from 'react';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { NEWS_DATA } from '../data/mockData';
import { formatBerita, fotoGagal } from '../data/berita';
import { getNews } from '../services/api';
import ScrollReveal from './ScrollReveal';
import { TautanBerita, LencanaKategori, LencanaSumber, AjakanBaca } from './BeritaKartu';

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
    <section className="py-20 bg-white text-[#1a1a1a] border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <ScrollReveal>
          <div className="mb-12 space-y-2">
            <div className="text-[#2E8068] text-sm uppercase font-semibold tracking-wider">
              Berita &amp; Dokumentasi
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#063F35]">
              Kabar Terbaru
            </h2>
            <p className="text-[#6b7280] text-sm max-w-2xl">
              Liputan media tentang Festival Tanam Hulu. Berita dari media lain dibuka langsung di situs aslinya.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {featuredArticle && (
            <ScrollReveal className="lg:col-span-2" delay={0.05}>
              <TautanBerita
                article={featuredArticle}
                onOpen={onSelectArticle}
                className="block cursor-pointer group bg-[#F7F5EF]/50 p-4 rounded-2xl border border-gray-100 hover:border-[#2E8068]/30 transition-all hover:shadow-md"
              >
                <div className="mb-4 overflow-hidden rounded-xl relative h-72 bg-gray-100">
                  <img
                    src={featuredArticle.image}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={fotoGagal}
                  />
                  <div className="absolute top-3 left-3">
                    <LencanaKategori nama={featuredArticle.category} />
                  </div>
                  <div className="absolute top-3 right-3">
                    <LencanaSumber article={featuredArticle} />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-4 text-xs text-[#6b7280]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2E8068]" />
                      {featuredArticle.date}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#2E8068]" />
                      {featuredArticle.readTime}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#063F35] group-hover:text-[#2E8068] transition-colors leading-tight">
                    {featuredArticle.title}
                  </h3>
                  <p className="text-[#374151] line-clamp-3 text-sm leading-relaxed">
                    {featuredArticle.summary}
                  </p>
                  <div className="text-sm">
                    <AjakanBaca article={featuredArticle} />
                  </div>
                </div>
              </TautanBerita>
            </ScrollReveal>
          )}

          <div className="flex flex-col gap-5">
            {otherArticles.map((article, idx) => (
              <ScrollReveal key={article.id || article.slug || idx} delay={0.1 + idx * 0.08}>
                <TautanBerita
                  article={article}
                  onOpen={onSelectArticle}
                  className="cursor-pointer group bg-[#F7F5EF] rounded-xl overflow-hidden flex border border-gray-100 hover:border-[#2E8068]/30 transition-all hover:shadow-sm"
                >
                  <div className="overflow-hidden w-28 sm:w-32 shrink-0 bg-gray-100">
                    <img
                      src={article.image}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={fotoGagal}
                    />
                  </div>
                  <div className="p-3.5 space-y-1.5 min-w-0">
                    <LencanaKategori nama={article.category} kecil />
                    <h3 className="text-sm font-bold text-[#063F35] group-hover:text-[#2E8068] transition-colors line-clamp-3 leading-snug">
                      {article.title}
                    </h3>
                    <div className="text-[11px] text-[#6b7280]">
                      {article.eksternal ? `${article.sumberNama} · ` : ''}{article.date}
                    </div>
                  </div>
                </TautanBerita>
              </ScrollReveal>
            ))}
          </div>

        </div>

        <ScrollReveal delay={0.1}>
          <div className="mt-12 flex justify-start">
            <button
              onClick={onNavigateToNews}
              className="inline-flex items-center gap-2 bg-[#063F35] hover:bg-[#0B5D4B] text-white font-semibold px-6 py-3 rounded-xl text-sm transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-lg active:scale-95 cursor-pointer"
            >
              Lihat Semua Berita per Tahap
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}

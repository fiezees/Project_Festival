import React from 'react';
import ScrollReveal from './ScrollReveal';
import { FOTO } from '../data/fotoSementara';

const foto = FOTO.fthPenanaman;

export default function AboutSection() {
  return (
    <section className="bg-[#F7F5EF] text-[#1a1a1a] py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Image Left */}
          <ScrollReveal className="order-2 lg:order-1" delay={0.1}>
            <figure>
              <img
                src={foto.src}
                alt={foto.alt}
                loading="lazy"
                className="w-full aspect-[16/10] rounded-lg shadow-sm object-cover"
              />
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-[#52615B]">
                <span>{foto.caption}</span>
                <a
                  href={foto.credit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#6b7280] underline-offset-2 hover:text-[#2E8068] hover:underline"
                >
                  Foto: {foto.credit.artist} · {foto.credit.via}
                </a>
              </figcaption>
            </figure>
          </ScrollReveal>

          {/* Content Right */}
          <ScrollReveal className="order-1 lg:order-2 space-y-6" delay={0}>
            <span className="text-sm font-semibold text-[#2E8068] uppercase tracking-wide">
              Tentang Program
            </span>
            
            <h2 className="text-3xl lg:text-4xl font-bold text-[#063F35]">
              Apa Itu Festival Tanam Hulu?
            </h2>

            <div className="space-y-4 text-[#374151] text-base leading-relaxed">
              <p>
                Festival Tanam Hulu 2026 adalah gerakan konservasi kolaboratif yang didedikasikan untuk memulihkan dan melindungi ekosistem hulu sungai. Inisiatif ini dirancang sebagai langkah mitigasi jangka panjang terhadap degradasi lingkungan dan perubahan iklim di tingkat lokal.
              </p>
              <p>
                Penanaman dilakukan di dua kawasan aksi tanam hulu, Guo (Kecamatan Kuranji) dan Batu Busuak (Kecamatan Pauh), untuk melindungi tutupan lahan dan sumber air Kota Padang. Fokusnya vegetasi berakar kuat yang mampu menahan laju erosi. Jumlah pohon tidak dipatok: setiap pohon yang ditanam dicatat di peta, dan insentif diberikan untuk pohon yang hidup.
              </p>
              <p>
                Melalui kolaborasi pemerintah, masyarakat, akademisi, dan pemuda, festival ini mengintegrasikan teknologi WebGIS untuk monitoring dan transparansi, memastikan setiap bibit yang ditanam dapat dipantau pertumbuhannya secara real-time.
              </p>
            </div>
          </ScrollReveal>

        </div>
      </div>
    </section>
  );
}

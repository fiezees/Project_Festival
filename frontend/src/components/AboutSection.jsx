import React from 'react';
import { FOTO } from '../data/fotoSementara';

const foto = FOTO.fthPenanaman;

export default function AboutSection() {
  return (
    <section className="gp-section gp-pb ft-tentang" aria-labelledby="ft-tentang-title">
      <div className="gp-wrap">
        <div className="ft-kepala ft-reveal">
          <div className="gp-head__rule">
            <p className="gp-label">Tentang Program</p>
          </div>
          <div className="ft-kepala__isi">
            <h2 id="ft-tentang-title" className="gp-h2">Apa Itu Festival Tanam Hulu?</h2>
            <p className="gp-body ft-kepala__lead">
              Festival Tanam Hulu 2026 adalah gerakan konservasi kolaboratif yang didedikasikan untuk memulihkan dan
              melindungi ekosistem hulu sungai. Inisiatif ini dirancang sebagai langkah mitigasi jangka panjang terhadap
              degradasi lingkungan dan perubahan iklim di tingkat lokal.
            </p>
          </div>
        </div>

        <div className="ft-tentang__isi">
          <figure className="gp-figure ft-reveal">
            <div className="gp-frame gp-ratio-landscape">
              <img src={foto.src} alt={foto.alt} loading="lazy" decoding="async" />
            </div>
            <figcaption className="ft-kredit">
              {foto.caption}.{' '}
              <a href={foto.credit.url} target="_blank" rel="noopener noreferrer">
                Foto: {foto.credit.artist} · {foto.credit.via}
              </a>
            </figcaption>
          </figure>

          <div className="ft-tentang__teks ft-reveal">
            <div>
              <p className="gp-body">
                Penanaman dilakukan di dua kawasan aksi tanam hulu, Guo (Kecamatan Kuranji) dan Batu Busuak (Kecamatan
                Pauh), untuk melindungi tutupan lahan dan sumber air Kota Padang. Fokusnya vegetasi berakar kuat yang
                mampu menahan laju erosi. Jumlah pohon tidak dipatok: setiap pohon yang ditanam dicatat di peta, dan
                insentif diberikan untuk pohon yang hidup.
              </p>
            </div>
            <div>
              <p className="gp-body">
                Melalui kolaborasi pemerintah, masyarakat, akademisi, dan pemuda, festival ini mengintegrasikan teknologi
                WebGIS untuk monitoring dan transparansi, memastikan setiap bibit yang ditanam dapat dipantau
                pertumbuhannya secara real-time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

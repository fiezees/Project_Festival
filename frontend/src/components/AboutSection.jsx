import React from 'react';

// Tiga prinsip Festival Tanam Hulu, diringkas dari uraian program.
const PRINSIP = [
  ['Pulihkan lereng.', 'Vegetasi berakar kuat untuk membantu menahan erosi dan menjaga sumber air.'],
  ['Catat setiap pohon.', 'Pemantauan titik tanam dan pertumbuhan melalui WebGIS.'],
  ['Rawat hingga hidup.', 'Bukan sekadar jumlah yang ditanam; insentif diberikan kepada pohon yang berhasil hidup.'],
];

export default function AboutSection() {
  return (
    <section className="ft-rd-section ft-rd-about" aria-labelledby="ft-tentang-title">
      <div className="gp-wrap">
        <p className="ft-rd-kicker ft-reveal">Apa Itu Festival Tanam Hulu?</p>

        <div className="ft-rd-manifesto ft-reveal">
          <h2 id="ft-tentang-title">
            Menanam di <span className="ft-rd-highlight">hulu.</span>
            <br />
            Menjaga
            <br />
            Kota Padang.
          </h2>
          <div className="ft-rd-manifesto__copy">
            <h3>Gerakan konservasi bersama.</h3>
            <p>
              Festival Tanam Hulu memulihkan ekosistem hulu DAS Batang Kuranji dengan melibatkan masyarakat,
              pemerintah, akademisi, dan pemuda sebagai langkah mitigasi jangka panjang.
            </p>
          </div>
        </div>

        <ul className="ft-rd-principles ft-stagger">
          {PRINSIP.map(([judul, isi]) => (
            <li key={judul}>
              <h3>{judul}</h3>
              <p>{isi}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

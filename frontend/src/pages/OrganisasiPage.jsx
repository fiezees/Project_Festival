import React, { useRef } from 'react';
import { ORGANISASI_PROFILES, ORGANISASI_ORDER } from '../data/organisasiProfiles';
import { FOTO, ORGANISASI_FOTO } from '../data/fotoSementara';
import {
  ProfileRoot, SiteHeader, OrgSubnav, SiteFooter, Hero, Photo, SectionHead,
} from '../components/profile/ProfileShell';
import { useReveal } from '../components/profile/profileNav';

/**
 * /organisasi (ringkasan) dan /yayasan, /perkumpulan, /sispala (profil).
 * Semua teks berasal dari `ORGANISASI_PROFILES`; tidak ada data baru.
 */

const yearOf = (date) => (date.match(/\d{4}$/) || [date])[0];

function groupByYear(timeline) {
  const groups = [];
  timeline.forEach((item) => {
    const year = yearOf(item.date);
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.items.push(item);
    else groups.push({ year, items: [item] });
  });
  return groups;
}

/** Pecah nama panjang jadi dua baris judul sepanjang mungkin seimbang. */
function splitTitle(name) {
  const words = name.split(' ');
  let best = [name];
  let bestLen = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const longest = Math.max(...lines.map((l) => l.length));
    if (longest < bestLen) { best = lines; bestLen = longest; }
  }
  return best;
}

// ═══════════════════════════════════════════════════════════════════════════
// PROFIL SATU TINGKATAN
// ═══════════════════════════════════════════════════════════════════════════
function Profile({ p, onNavigateTo }) {
  const foto = ORGANISASI_FOTO[p.id];
  const [feature, ...programs] = p.highlights;
  const others = ORGANISASI_ORDER.filter((id) => id !== p.id);

  return (
    <>
      {/* 1 · Hero */}
      <Hero
        foto={foto.hero}
        label={`${p.tier} · ${p.sinceLabel} ${p.sinceYear}`}
        title={splitTitle(p.fullName)}
        line={p.tagline}
      />

      {/* 2 · Fakta + pengantar */}
      <section aria-label="Fakta singkat">
        <div className="gp-wrap">
          <dl className="gp-facts">
            {p.facts.map(([label, value]) => (
              <div key={label}>
                <dt className="gp-label">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="gp-section" aria-label="Pengantar">
        <div className="gp-wrap">
          <p className="gp-label">{p.eyebrow}</p>
          <p className="gp-lead">{p.lead}</p>
        </div>
      </section>

      {/* 3 · Tentang */}
      <section className="gp-section gp-pb" aria-labelledby="tentang-title">
        <div className="gp-wrap gp-split">
          <Photo foto={foto.about} ratio="portrait" />
          <div className="gp-split__text">
            <h2 id="tentang-title" className="gp-h2">{p.aboutTitle}</h2>
            {p.about.map((para) => <p key={para.slice(0, 32)} className="gp-body">{para}</p>)}
            {p.founders && (
              <div>
                <p className="gp-label">Angkatan perintis · 1984</p>
                <ul className="gp-names">
                  {p.founders.map((name) => <li key={name}>{name}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4 · Program */}
      <section className="gp-section gp-dark" aria-labelledby="program-title">
        <div className="gp-wrap">
          <SectionHead id="program-title" label={p.highlightsTitle} />
          <article className="gp-feature">
            <div>
              <p className={`gp-stat${feature.stat.length > 6 ? ' gp-stat--long' : ''}`}>{feature.stat}</p>
              <p className="gp-stat__label">{feature.statLabel}</p>
            </div>
            <div>
              <h3 className="gp-h3">{feature.title}</h3>
              <p className="gp-body">{feature.desc}</p>
              {feature.cta === 'festival' && (
                <div className="gp-actions">
                  <button type="button" className="gp-btn gp-btn--primary" onClick={() => onNavigateTo('home')}>
                    Kunjungi Festival Tanam Hulu <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>
          </article>
          <Photo foto={foto.feature} ratio="wide" className="gp-feature__photo" />
          <ol className="gp-list gp-list--spaced">
            {programs.map((item, i) => (
              <li key={item.title}>
                <span className="gp-list__num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="gp-list__title">{item.title}</h3>
                  <p className="gp-label">{item.stat} · {item.statLabel}</p>
                </div>
                <p className="gp-body gp-list__desc">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5 · Jejak waktu */}
      <section className="gp-section" aria-labelledby="waktu-title">
        <div className="gp-wrap">
          <SectionHead id="waktu-title" label="Jejak waktu" />
          <ol className="gp-years">
            {groupByYear(p.timeline).map(({ year, items }) => (
              <li key={year}>
                <p className="gp-year">{year}</p>
                <ul>
                  {items.map((item) => (
                    <li key={item.date + item.title}>
                      <p className="gp-label">{item.date}</p>
                      <h3 className="gp-years__title">{item.title}</h3>
                      <p className="gp-body">{item.desc}</p>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6 · Pengurus */}
      <section className="gp-section" aria-labelledby="pengurus-title">
        <div className="gp-wrap">
          <SectionHead id="pengurus-title" label="Pengurus & penggerak" />
          <ul className="gp-people">
            {p.people.map((person) => (
              <li key={person.role}>
                <p className="gp-label">{person.role}</p>
                <p className="gp-people__name">{person.name}</p>
              </li>
            ))}
          </ul>
          <p className="gp-note">Susunan pengurus lengkap akan diperbarui oleh sekretariat Galapagos.</p>
        </div>
      </section>

      {/* 7 · Tingkatan lain + rujukan */}
      <section className="gp-section" aria-labelledby="lain-title">
        <div className="gp-wrap">
          <SectionHead id="lain-title" label="Kenali tingkatan Galapagos lainnya" />
          <ul className="gp-others">
            {others.map((id) => {
              const o = ORGANISASI_PROFILES[id];
              return (
                <li key={id}>
                  <button type="button" onClick={() => onNavigateTo(`organisasi-${id}`)}>
                    <span>
                      <span className="gp-label">{o.tier} · Sejak {o.sinceYear}</span>
                      <span className="gp-others__name">{o.fullName}</span>
                    </span>
                    <span className="gp-body gp-others__summary">{o.summary}</span>
                    <span className="gp-others__arrow" aria-hidden="true">→</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="gp-section gp-pb" aria-labelledby="rujukan-title">
        <div className="gp-wrap">
          <SectionHead id="rujukan-title" label="Rujukan pemberitaan" />
          <ol className="gp-sources">
            {p.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  <span>{s.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// RINGKASAN /organisasi
// ═══════════════════════════════════════════════════════════════════════════
function Overview({ onNavigateTo }) {
  const lineage = [...ORGANISASI_ORDER].reverse(); // 1984 → 1986 → 2010
  return (
    <>
      <Hero
        foto={FOTO.senjaMarapiSinggalang}
        label="Struktur Organisasi Galapagos"
        title={['Satu keluarga,', 'tiga tingkatan']}
        line="Berawal dari ekskul pecinta alam di SMA Negeri 1 Padang pada 1984, Galapagos tumbuh menjadi perkumpulan alumni dan yayasan yang menggerakkan konservasi di Sumatera Barat."
      />
      <section className="gp-section gp-pb" aria-labelledby="tingkatan-title">
        <div className="gp-wrap">
          <SectionHead id="tingkatan-title" label="Tiga tingkatan" />
          <ol className="gp-lineage">
            {lineage.map((id) => {
              const p = ORGANISASI_PROFILES[id];
              return (
                <li key={id}>
                  <a
                    href={`/${id}`}
                    onClick={(e) => { e.preventDefault(); onNavigateTo(`organisasi-${id}`); }}
                  >
                    <p className="gp-lineage__year">{p.sinceYear}</p>
                    <Photo foto={ORGANISASI_FOTO[id].hero} ratio="square" caption={false} />
                    <div>
                      <p className="gp-label">{p.tier}</p>
                      <h3 className="gp-lineage__name">{p.fullName}</h3>
                      <p className="gp-body">{p.summary}</p>
                      <span className="gp-link">Lihat profil <span aria-hidden="true">→</span></span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════════
export default function OrganisasiPage({ section, onNavigateTo }) {
  const profile = section ? ORGANISASI_PROFILES[section] : null;
  const current = profile ? profile.id : 'organisasi';
  const mainRef = useRef(null);
  useReveal(mainRef, true, current);
  const photos = profile
    ? Object.values(ORGANISASI_FOTO[profile.id])
    : [FOTO.senjaMarapiSinggalang, ...ORGANISASI_ORDER.map((id) => ORGANISASI_FOTO[id].hero)];

  return (
    <ProfileRoot withSubnav>
      <SiteHeader current={current} onNavigateTo={onNavigateTo} />
      <OrgSubnav current={current} onNavigateTo={onNavigateTo} />
      {/* `key` memulai ulang halaman saat berpindah tingkatan */}
      <main key={current} ref={mainRef} className="gp-motion">
        {profile ? <Profile p={profile} onNavigateTo={onNavigateTo} /> : <Overview onNavigateTo={onNavigateTo} />}
      </main>
      <SiteFooter current={current} onNavigateTo={onNavigateTo} photos={photos} />
    </ProfileRoot>
  );
}

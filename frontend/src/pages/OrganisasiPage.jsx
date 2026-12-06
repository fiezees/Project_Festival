import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ArrowUpRight, ArrowRight, CalendarDays, Leaf, Users, UserRound,
  Newspaper, Quote, Sparkles,
} from 'lucide-react';
import galapagosLogo from '../assets/logo-galapagos.png';
import festivalLogo from '../assets/LogoFestival.png';
import { WatermarkPattern, FadeIn } from './YayasanPage';
import { ORGANISASI_PROFILES, ORGANISASI_ORDER } from '../data/organisasiProfiles';
import { useFitZoom, fitZoomStyle } from '../utils/useFitZoom';

const C = {
  bgCream: '#F7F3E8',
  bgDark: '#EDE6D6',
  yellow: '#E5A93C',
  forest: '#1B3226',
  sage: '#5C7457',
  brown: '#4A443B',
};

const chip = (color = C.sage) => ({
  background: `${color}18`,
  color: C.forest,
  border: `1px solid ${color}35`,
});

// ═══════════════════════════════════════════════════════════════════════════
// HEADER — back link + level switcher
// ═══════════════════════════════════════════════════════════════════════════
function OrganisasiHeader({ section, onSelectSection, onNavigateHome, onNavigateFestival }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 transition-shadow duration-300"
      style={{
        background: 'rgba(247,243,232,0.94)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(27,50,38,0.10)',
        boxShadow: scrolled ? '0 6px 24px rgba(27,50,38,0.08)' : 'none',
      }}
    >
      <div className="mx-auto flex fit-container flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="group inline-flex items-center gap-2.5 font-bold cursor-pointer"
          style={{ color: C.forest }}
        >
          <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-0.5" />
          <img src={galapagosLogo} alt="" className="h-7 w-7 rounded-full object-contain" />
          <span className="text-lg font-black tracking-tight">
            Galapagos<span style={{ color: C.yellow }}>.</span>
          </span>
        </button>

        <nav aria-label="Tingkatan organisasi" className="order-3 flex w-full justify-center gap-1.5 sm:order-none sm:w-auto">
          {ORGANISASI_ORDER.map((id) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                aria-current={active ? 'page' : undefined}
                className="rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
                style={{
                  background: active ? C.forest : 'rgba(255,255,255,0.7)',
                  color: active ? C.bgCream : C.forest,
                  border: `1px solid ${active ? C.forest : 'rgba(92,116,87,0.25)'}`,
                }}
              >
                {ORGANISASI_PROFILES[id].label}
              </button>
            );
          })}
        </nav>

        <motion.button
          type="button"
          onClick={onNavigateFestival}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-black md:inline-flex cursor-pointer"
          style={{ background: C.yellow, color: C.forest }}
        >
          <img src={festivalLogo} alt="" className="h-6 w-6 rounded-full bg-white object-contain p-0.5" />
          Festival Tanam Hulu
          <ArrowUpRight size={13} />
        </motion.button>
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PROFILE — one organisation level
// ═══════════════════════════════════════════════════════════════════════════
function ProfileHero({ profile }) {
  return (
    <section className="relative overflow-hidden" style={{ background: C.bgCream }}>
      <WatermarkPattern opacity={0.3} />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 55% 60% at 85% 20%, rgba(255,245,212,0.75) 0%, rgba(229,169,60,0.10) 45%, transparent 72%)' }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto grid fit-container items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:pb-16 lg:pt-14">
        <div>
          <FadeIn>
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold" style={chip(profile.accent)}>
              <span className="font-black" style={{ color: profile.accent }}>{profile.tier}</span>
              <span className="opacity-40">•</span>
              {profile.eyebrow}
            </div>
          </FadeIn>
          <FadeIn delay={0.08}>
            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl" style={{ color: C.forest }}>
              {profile.fullName}
            </h1>
          </FadeIn>
          <FadeIn delay={0.16}>
            <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-[17px]" style={{ color: C.brown }}>
              {profile.lead}
            </p>
          </FadeIn>
          <FadeIn delay={0.24}>
            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {profile.facts.map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white/80 px-4 py-3 shadow-sm" style={{ border: '1px solid rgba(27,50,38,0.08)' }}>
                  <dt className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.sage }}>{label}</dt>
                  <dd className="mt-1 text-sm font-black leading-snug" style={{ color: C.forest }}>{value}</dd>
                </div>
              ))}
            </dl>
          </FadeIn>
        </div>

        {/* Year badge card */}
        <FadeIn delay={0.2} dir="left">
          <motion.div
            initial={{ rotate: 1.5 }}
            whileHover={{ rotate: 0, scale: 1.015 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="relative mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] p-8 shadow-xl"
            style={{ background: C.forest }}
          >
            <WatermarkPattern opacity={0.22} />
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-20" style={{ background: profile.accent }} />
            <div className="relative z-10">
              <img src={galapagosLogo} alt="Logo Galapagos" className="h-16 w-16 rounded-full bg-white/95 object-contain p-1 shadow" />
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: `${C.yellow}CC` }}>
                {profile.sinceLabel}
              </p>
              <p className="text-7xl font-black leading-none tracking-tight" style={{ color: C.yellow }}>
                {profile.sinceYear}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold" style={{ color: `${C.bgCream}CC` }}>
                <CalendarDays size={15} /> {profile.since}
              </p>
              <div className="mt-7 border-t pt-5" style={{ borderColor: 'rgba(247,243,232,0.14)' }}>
                <Quote size={20} style={{ color: C.yellow }} />
                <p className="mt-2 text-lg font-bold italic leading-snug" style={{ color: C.bgCream }}>
                  {profile.tagline}
                </p>
              </div>
            </div>
          </motion.div>
        </FadeIn>
      </div>
    </section>
  );
}

function ProfileAbout({ profile }) {
  return (
    <section className="py-16" style={{ background: C.bgDark }}>
      <div className="mx-auto grid fit-container gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
        <FadeIn>
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={chip(C.yellow)}>
              <Sparkles size={14} /> Sekilas
            </div>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl" style={{ color: C.forest }}>
              {profile.aboutTitle}
            </h2>
          </div>
        </FadeIn>
        <FadeIn delay={0.1}>
          <div className="space-y-4">
            {profile.about.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="text-base leading-relaxed" style={{ color: C.brown }}>
                {paragraph}
              </p>
            ))}
            {profile.founders && (
              <div className="mt-6 rounded-3xl bg-white/75 p-5" style={{ border: '1px solid rgba(27,50,38,0.08)' }}>
                <p className="text-xs font-black uppercase tracking-wider" style={{ color: C.sage }}>
                  Angkatan perintis · 1984
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.founders.map((name) => (
                    <li key={name} className="rounded-full px-3 py-1.5 text-sm font-bold" style={{ background: C.bgCream, color: C.forest }}>
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function ProfileHighlights({ profile, onNavigateFestival }) {
  return (
    <section className="py-20" style={{ background: C.bgCream }}>
      <div className="mx-auto fit-container px-4 sm:px-6">
        <FadeIn>
          <div className="mb-10 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={chip()}>
              <Leaf size={14} /> {profile.label} Galapagos
            </div>
            <h2 className="text-3xl font-black capitalize tracking-tight sm:text-4xl" style={{ color: C.forest }}>
              {profile.highlightsTitle}
            </h2>
          </div>
        </FadeIn>
        <div className="grid gap-5 md:grid-cols-2">
          {profile.highlights.map(({ Icon, stat, statLabel, title, desc, cta }, i) => (
            <FadeIn key={title} delay={i * 0.08}>
              <motion.article
                whileHover={{ y: -5 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="flex h-full flex-col rounded-3xl bg-white p-7 shadow-sm"
                style={{ border: '1px solid rgba(27,50,38,0.08)' }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-3xl font-black leading-none tracking-tight" style={{ color: profile.accent }}>{stat}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wider" style={{ color: C.sage }}>{statLabel}</p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: `${profile.accent}20`, color: C.forest }}>
                    <Icon size={22} />
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-black tracking-tight" style={{ color: C.forest }}>{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed" style={{ color: C.brown }}>{desc}</p>
                {cta === 'festival' && (
                  <button
                    type="button"
                    onClick={onNavigateFestival}
                    className="mt-5 inline-flex items-center gap-1.5 self-start rounded-full px-3.5 py-2 text-xs font-bold cursor-pointer"
                    style={{ background: `${C.yellow}30`, color: C.forest, border: `1px solid ${C.yellow}55` }}
                  >
                    Kunjungi Festival Tanam Hulu <ArrowUpRight size={13} />
                  </button>
                )}
              </motion.article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProfileTimelineAndPeople({ profile }) {
  return (
    <section className="relative overflow-hidden py-20" style={{ background: C.forest }}>
      <WatermarkPattern opacity={0.12} />
      <div className="relative z-10 mx-auto grid fit-container gap-12 px-4 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <FadeIn>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl" style={{ color: C.bgCream }}>
              Jejak <span style={{ color: C.yellow }}>waktu.</span>
            </h2>
          </FadeIn>
          <ol className="mt-8 space-y-0">
            {profile.timeline.map((item, i) => (
              <FadeIn key={item.date + item.title} delay={i * 0.06}>
                <li className="relative grid grid-cols-[7.5rem_1fr] gap-5 pb-7 sm:grid-cols-[9rem_1fr]">
                  <span className="pt-0.5 text-sm font-black" style={{ color: C.yellow }}>{item.date}</span>
                  <div className="relative border-l pl-6" style={{ borderColor: 'rgba(247,243,232,0.18)' }}>
                    <span className="absolute -left-[6px] top-1.5 h-[11px] w-[11px] rounded-full" style={{ background: C.yellow, boxShadow: `0 0 0 4px ${C.forest}` }} />
                    <p className="font-black" style={{ color: C.bgCream }}>{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed" style={{ color: 'rgba(247,243,232,0.68)' }}>{item.desc}</p>
                  </div>
                </li>
              </FadeIn>
            ))}
          </ol>
        </div>

        <FadeIn delay={0.1}>
          <div className="rounded-3xl p-6 sm:p-7" style={{ background: 'rgba(247,243,232,0.06)', border: '1px solid rgba(247,243,232,0.12)' }}>
            <div className="flex items-center gap-2" style={{ color: C.yellow }}>
              <Users size={18} />
              <h2 className="text-sm font-black uppercase tracking-widest">Pengurus & penggerak</h2>
            </div>
            <ul className="mt-5 space-y-3">
              {profile.people.map((person) => (
                <li key={person.role} className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: 'rgba(247,243,232,0.07)' }}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: `${C.yellow}26`, color: C.yellow }}>
                    <UserRound size={18} />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold" style={{ color: `${C.yellow}CC` }}>{person.role}</span>
                    <span className="block font-black" style={{ color: C.bgCream }}>{person.name}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed" style={{ color: 'rgba(247,243,232,0.55)' }}>
              Susunan pengurus lengkap akan diperbarui oleh sekretariat Galapagos.
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function OtherLevels({ current, onSelectSection }) {
  const others = ORGANISASI_ORDER.filter((id) => id !== current);
  return (
    <section className="py-16" style={{ background: C.bgDark }}>
      <div className="mx-auto fit-container px-4 sm:px-6">
        <FadeIn>
          <h2 className="text-center text-2xl font-black tracking-tight sm:text-3xl" style={{ color: C.forest }}>
            Kenali tingkatan Galapagos lainnya
          </h2>
        </FadeIn>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {others.map((id, i) => {
            const p = ORGANISASI_PROFILES[id];
            return (
              <FadeIn key={id} delay={i * 0.08}>
                <motion.button
                  type="button"
                  onClick={() => onSelectSection(id)}
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="group flex w-full items-center justify-between gap-4 rounded-3xl bg-white p-6 text-left shadow-sm cursor-pointer"
                  style={{ border: '1px solid rgba(27,50,38,0.08)' }}
                >
                  <span>
                    <span className="block text-xs font-black uppercase tracking-wider" style={{ color: p.accent }}>
                      {p.tier} · Sejak {p.sinceYear}
                    </span>
                    <span className="mt-1 block text-xl font-black" style={{ color: C.forest }}>{p.fullName}</span>
                    <span className="mt-1 block text-sm" style={{ color: C.brown }}>{p.summary}</span>
                  </span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors group-hover:bg-[#E5A93C]" style={{ background: `${C.forest}10`, color: C.forest }}>
                    <ArrowRight size={18} />
                  </span>
                </motion.button>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Sources({ sources }) {
  return (
    <section className="py-10" style={{ background: C.bgCream }}>
      <div className="mx-auto fit-container px-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider" style={{ color: C.sage }}>
          <Newspaper size={15} /> Rujukan pemberitaan
        </div>
        <ul className="mt-3 grid gap-x-8 gap-y-1.5 md:grid-cols-2">
          {sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 text-sm underline-offset-4 hover:underline"
                style={{ color: C.brown }}
              >
                <ArrowUpRight size={13} className="mt-1 shrink-0" style={{ color: C.yellow }} />
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// OVERVIEW — /organisasi
// ═══════════════════════════════════════════════════════════════════════════
function Overview({ onSelectSection }) {
  const lineage = [...ORGANISASI_ORDER].reverse(); // 1984 → 1986 → 2010
  return (
    <section className="relative overflow-hidden" style={{ background: C.bgCream }}>
      <WatermarkPattern opacity={0.28} />
      <div className="relative z-10 mx-auto fit-container px-4 pb-20 pt-14 sm:px-6">
        <FadeIn>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={chip()}>
              <Users size={15} /> Struktur Organisasi Galapagos
            </div>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl" style={{ color: C.forest }}>
              Satu keluarga, tiga tingkatan
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: C.brown }}>
              Berawal dari ekskul pecinta alam di SMA Negeri 1 Padang pada 1984, Galapagos tumbuh menjadi
              perkumpulan alumni dan yayasan yang menggerakkan konservasi di Sumatera Barat.
            </p>
          </div>
        </FadeIn>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {lineage.map((id, i) => {
            const p = ORGANISASI_PROFILES[id];
            return (
              <FadeIn key={id} delay={i * 0.1}>
                <motion.button
                  type="button"
                  onClick={() => onSelectSection(id)}
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="flex h-full w-full flex-col rounded-3xl bg-white p-7 text-left shadow-sm cursor-pointer"
                  style={{ border: '1px solid rgba(27,50,38,0.08)' }}
                >
                  <span className="text-6xl font-black leading-none tracking-tight" style={{ color: p.accent }}>{p.sinceYear}</span>
                  <span className="mt-4 text-xs font-black uppercase tracking-wider" style={{ color: C.sage }}>{p.tier}</span>
                  <span className="mt-1 text-xl font-black" style={{ color: C.forest }}>{p.fullName}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed" style={{ color: C.brown }}>{p.summary}</span>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: C.forest }}>
                    Lihat profil <ArrowRight size={15} />
                  </span>
                </motion.button>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════════
export default function OrganisasiPage({ section, onSelectSection, onNavigateHome, onNavigateFestival }) {
  const zoom = useFitZoom();
  const profile = section ? ORGANISASI_PROFILES[section] : null;

  return (
    <main
      className="min-h-screen overflow-x-clip"
      style={{ background: C.bgCream, color: C.forest, fontFamily: "'Plus Jakarta Sans','Inter',system-ui,sans-serif", ...fitZoomStyle(zoom) }}
    >
      <OrganisasiHeader
        section={section}
        onSelectSection={onSelectSection}
        onNavigateHome={onNavigateHome}
        onNavigateFestival={onNavigateFestival}
      />

      {/* `key` remounts the content so fade-ins replay when switching level */}
      <div key={section || 'overview'}>
        {profile ? (
          <>
            <ProfileHero profile={profile} />
            <ProfileAbout profile={profile} />
            <ProfileHighlights profile={profile} onNavigateFestival={onNavigateFestival} />
            <ProfileTimelineAndPeople profile={profile} />
            <OtherLevels current={profile.id} onSelectSection={onSelectSection} />
            <Sources sources={profile.sources} />
          </>
        ) : (
          <Overview onSelectSection={onSelectSection} />
        )}
      </div>

      <footer className="px-4 py-8 text-center text-xs" style={{ background: C.forest, color: 'rgba(247,243,232,0.6)' }}>
        © 2026 Galapagos · Dari Ranah Minang untuk Bumi ·{' '}
        <button type="button" onClick={onNavigateHome} className="font-bold underline-offset-4 hover:underline cursor-pointer" style={{ color: C.yellow }}>
          Kembali ke Beranda
        </button>
      </footer>
    </main>
  );
}

import { useEffect } from 'react';

// ── Anchor beranda (bisa dipanggil dari halaman lain) ─────────────────────────
let pendingAnchor = null;

export function scrollToAnchor(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: 'start' });
  return Boolean(el);
}

/** Dipanggil beranda saat dimuat: lompat ke bagian yang diminta dari halaman lain. */
export function useConsumePendingAnchor() {
  useEffect(() => {
    if (!pendingAnchor) return undefined;
    // Dihapus di dalam frame (bukan sebelumnya) agar aman saat StrictMode menjalankan effect dua kali.
    const frame = requestAnimationFrame(() => {
      const id = pendingAnchor;
      pendingAnchor = null;
      if (id) scrollToAnchor(id);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
}

export function useGoSection(current, onNavigateTo) {
  return (id) => {
    if (current === 'beranda') {
      scrollToAnchor(id);
      return;
    }
    pendingAnchor = id;
    onNavigateTo('yayasan');
  };
}


// ── Animasi muncul saat di-scroll (sekali saja), semua halaman profil ──────────────────────────────
// Blok yang muncul utuh, dan daftar yang anak-anaknya muncul berurutan (stagger).
const REVEAL_BLOCKS = [
  // halaman organisasi
  '.gp-section .gp-wrap > .gp-label', '.gp-lead', '.gp-head', '.gp-split > *',
  '.gp-feature > *', '.gp-feature__photo', '.gp-note', '.gp-sources',
  // beranda
  '.gp-fth__top', '.gp-fth__head', '.gp-fth__photo', '.gp-fth__intro > *', '.gp-partners__inner',
  '.gp-gallery__track', '.gp-quote figure', '.gp-cta > *', '.gp-support',
  // situs Festival Tanam Hulu
  '.ft-reveal',
].join(', ');
const REVEAL_LISTS = [
  '.gp-facts', '.gp-list', '.gp-years', '.gp-people', '.gp-others', '.gp-lineage',
  '.gp-fth__figures', '.gp-journal', '.gp-stats', '.gp-pillars', '.gp-news',
  '.ft-stagger',
].join(', ');
const STAGGER_S = 0.08;

/**
 * Fade-in-up sekali saat elemen masuk layar. Elemen baru disembunyikan oleh
 * kelas `gp-reveal` yang dipasang di sini, jadi bila skrip gagal atau pengguna
 * memilih prefers-reduced-motion, semua teks tetap tampil apa adanya.
 * Hero tidak tersentuh sehingga langsung terlihat.
 */
export function useReveal(rootRef, enabled, key) {
  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const blocks = [...root.querySelectorAll(REVEAL_BLOCKS)];
    const lists = [...root.querySelectorAll(REVEAL_LISTS)];
    const listOf = new Map();
    lists.forEach((list) => [...list.children].forEach((li) => listOf.set(li, { list })));
    const targets = [...blocks, ...listOf.keys()];
    // Per daftar: kapan item terakhir dijadwalkan muncul (detik, waktu halaman).
    const lastAt = new Map();

    const observer = new IntersectionObserver((entries) => {
      const now = performance.now() / 1000;
      entries.filter((e) => e.isIntersecting).forEach(({ target: el }) => {
        const owner = listOf.get(el);
        if (owner) {
          // Tiap item dalam satu daftar berjarak minimal 0,08 dtk dari item sebelumnya.
          const at = Math.max(now, (lastAt.get(owner.list) ?? -Infinity) + STAGGER_S);
          lastAt.set(owner.list, at);
          el.style.transitionDelay = `${(at - now).toFixed(2)}s`;
        }
        el.classList.add('is-in');
        observer.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    targets.forEach((el) => { el.classList.add('gp-reveal'); observer.observe(el); });
    return () => {
      observer.disconnect();
      targets.forEach((el) => { el.classList.remove('gp-reveal', 'is-in'); el.style.transitionDelay = ''; });
    };
  }, [rootRef, enabled, key]);
}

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


import React, { useLayoutEffect, useRef } from 'react';

/**
 * Dialog bawaan browser: fokus terkunci di dalam, Escape menutup, dan fokus
 * kembali ke tombol asal saat ditutup. `canDismiss={false}` mencegah Escape atau
 * klik di luar panel membuang isian yang belum disimpan.
 */
export default function PortalDialog({ className = '', label, onClose, canDismiss = true, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`pt-dialog ${className}`}
      aria-label={label}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return; // "cancel" dari pemilih berkas
        e.preventDefault();
        if (canDismiss) onClose();
      }}
      onClose={() => {
        // Browser menutup paksa (Escape dua kali): samakan state React.
        if (ref.current && !ref.current.open) onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && canDismiss) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

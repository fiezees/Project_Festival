import React from 'react';
import PortalDialog from './PortalDialog';

export default function LogoutDialog({ jumlah, online, onBatal, onKeluar }) {
  return (
    <PortalDialog className="pt-confirm" label="Keluar dari halaman User" onClose={onBatal}>
      <h2>Keluar dari halaman User?</h2>
      {jumlah > 0 && (
        <p>
          {jumlah} titik belum terkirim. Catatannya tetap tersimpan di ponsel ini dan baru dikirim setelah tim yang sama masuk lagi.
        </p>
      )}
      {!online && <p>Sekarang tidak ada sinyal. Anda tidak bisa masuk lagi, dan tidak bisa mencatat titik, sampai ada internet.</p>}
      <div className="pt-actions">
        <button type="button" className="pt-btn" onClick={onKeluar}>Keluar</button>
        <button type="button" className="pt-btn pt-btn--solid" autoFocus onClick={onBatal}>Tetap di sini</button>
      </div>
    </PortalDialog>
  );
}

import React from 'react';
import { Check, RotateCcw, Smartphone } from 'lucide-react';

const LABEL_KIRIM = { menunggu: 'Belum terkirim', mengirim: 'Mengirim…', ditolak: 'Perlu diperiksa' };

export default function PointStatus({ point }) {
  if (point.lokal) {
    return (
      <span className={`pt-status pt-status--${point.kirim === 'ditolak' ? 'rejected' : 'lokal'}`}>
        {point.kirim === 'ditolak' ? <RotateCcw aria-hidden="true" /> : <Smartphone aria-hidden="true" />}
        {LABEL_KIRIM[point.kirim]}
      </span>
    );
  }
  return (
    <span className="pt-status pt-status--approved">
      <Check aria-hidden="true" />
      Tayang di peta
    </span>
  );
}

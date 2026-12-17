import React from 'react';
import { Check, Clock, RotateCcw, Smartphone } from 'lucide-react';
import { STATUS_LABELS, statusOf, isReverification } from './portalUtils';

const ICONS = { approved: Check, pending: Clock, rejected: RotateCcw };

const LABEL_KIRIM = { menunggu: 'Belum terkirim', mengirim: 'Mengirim…', ditolak: 'Perlu diperiksa' };

export default function PointStatus({ point }) {
  const status = statusOf(point);
  if (status === 'lokal') {
    return (
      <span className={`pt-status pt-status--${point.kirim === 'ditolak' ? 'rejected' : 'lokal'}`}>
        {point.kirim === 'ditolak' ? <RotateCcw aria-hidden="true" /> : <Smartphone aria-hidden="true" />}
        {LABEL_KIRIM[point.kirim]}
      </span>
    );
  }
  const Icon = ICONS[status];
  return (
    <span className={`pt-status pt-status--${status}`}>
      <Icon aria-hidden="true" />
      {isReverification(point) ? 'Menunggu verifikasi ulang' : STATUS_LABELS[status]}
    </span>
  );
}

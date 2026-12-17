import React from 'react';
import { Check, Clock, RotateCcw } from 'lucide-react';
import { STATUS_LABELS, statusOf, isReverification } from './portalUtils';

const ICONS = { approved: Check, pending: Clock, rejected: RotateCcw };

export default function PointStatus({ point }) {
  const status = statusOf(point);
  const Icon = ICONS[status];
  return (
    <span className={`pt-status pt-status--${status}`}>
      <Icon aria-hidden="true" />
      {isReverification(point) ? 'Menunggu verifikasi ulang' : STATUS_LABELS[status]}
    </span>
  );
}

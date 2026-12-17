import React, { useState } from 'react';
import { X } from 'lucide-react';
import PortalDialog from './PortalDialog';
import PointPhoto from './PointPhoto';
import { formatPointCode } from './portalUtils';

export default function PhotoViewer({ point, initialKind, onClose }) {
  const [kind, setKind] = useState(initialKind);
  const photos = [
    { id: 'before', url: point.foto_before_url, label: 'Before', note: 'saat ditanam' },
    { id: 'after', url: point.foto_after_url, label: 'After', note: 'setelah 6 bulan' },
  ].filter((p) => p.url);
  const current = photos.find((p) => p.id === kind) || photos[0];

  return (
    <PortalDialog className="pt-viewer" label={`Foto ${formatPointCode(point.id)}`} onClose={onClose}>
      <div className="pt-viewer__bar">
        <p><span className="pt-code">{formatPointCode(point.id)}</span> {current.label}, {current.note}</p>
        {photos.length > 1 && (
          <div className="pt-filters" role="group" aria-label="Pilih foto">
            {photos.map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === current.id} onClick={() => setKind(p.id)}>{p.label}</button>
            ))}
          </div>
        )}
        <button type="button" className="pt-iconbtn" onClick={onClose} aria-label="Tutup foto"><X /></button>
      </div>
      <div className="pt-viewer__stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <PointPhoto key={current.id} url={current.url} alt={`Foto ${current.label}, ${current.note}`} lazy={false} />
      </div>
    </PortalDialog>
  );
}

import React from 'react';
import { getAssetUrl } from '../../services/api';
import { IMAGE_FALLBACK_SVG } from '../../utils/imageOptimizer';

export default function PointPhoto({ url, alt, lazy = true }) {
  return (
    <img
      src={getAssetUrl(url)}
      alt={alt}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = IMAGE_FALLBACK_SVG;
      }}
    />
  );
}

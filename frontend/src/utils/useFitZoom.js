import { useEffect, useState } from 'react';

/**
 * Desktop "fit to screen" scale for the Galapagos pages.
 *
 * Laptops running Windows display scaling at 125–150% report a small CSS
 * viewport (e.g. 1280×577 on a 1920×1080 screen at 150%), so at browser zoom
 * 100% the hero no longer fits and everything looks oversized. We scale the
 * page with CSS `zoom` so the hero (designed for ~DESIGN_HEIGHT px of height)
 * fits the screen — the same result as the visitor zooming out to ~75–80%.
 *
 * Phones/tablets (< 1024px wide) and tall desktop screens are left at 1.
 */
const DESIGN_HEIGHT = 700;
const MIN_ZOOM = 0.7;
const DESKTOP_MIN_WIDTH = 1024;

function computeZoom() {
  if (typeof window === 'undefined') return 1;
  const { innerWidth: width, innerHeight: height } = window;
  if (width < DESKTOP_MIN_WIDTH) return 1;
  const zoom = Math.min(1, height / DESIGN_HEIGHT);
  return Math.max(MIN_ZOOM, Math.floor(zoom * 100) / 100);
}

export function useFitZoom() {
  const [zoom, setZoom] = useState(computeZoom);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setZoom(computeZoom()));
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return zoom;
}

/** Inline style for the page wrapper; also exposes `--fit-zoom` for CSS. */
export function fitZoomStyle(zoom) {
  return zoom === 1 ? undefined : { zoom, '--fit-zoom': zoom };
}

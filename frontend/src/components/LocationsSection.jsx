import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LOCATIONS_DATA } from '../data/mockData';
import { useRingkasanTanam, formatAngka } from '../data/ringkasanTanam';

// Cadangan bila foto kawasan gagal dimuat.
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80';
const ZOOM_KAWASAN = 15;

// Satu peta untuk kedua kawasan: saat kawasan diganti, peta hanya berpindah (tidak dibuat ulang).
function MapController({ activeLoc }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(activeLoc.coordinates, ZOOM_KAWASAN, { animate: true, duration: 0.9 });
  }, [activeLoc, map]);
  // Tinggi wadah berubah di breakpoint; beri tahu Leaflet agar ubin tidak terpotong.
  useEffect(() => {
    const wadah = map.getContainer();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(wadah);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

// Penanda kawasan: lingkaran kuning untuk kawasan terpilih, hijau tua untuk yang lain.
// Kelas `ft-pin` membuatnya tetap bulat di dalam .gp-root yang bersudut tegas.
function createMarkerIcon(isActive) {
  const size = isActive ? 48 : 32;
  const bg = isActive ? '#FEF400' : '#1B3226';
  const fg = isActive ? '#1B3226' : '#F7F3E8';
  const ikon = isActive ? 22 : 16;
  return L.divIcon({
    className: 'interactive-location-marker-icon',
    html: `
      <div class="ft-pin${isActive ? ' ft-pin--aktif' : ''}" style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:${bg};border:2px solid ${fg};color:${fg};">
        <svg xmlns="http://www.w3.org/2000/svg" width="${ikon}" height="${ikon}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function LocationsSection({ onSelectLocationMap }) {
  const [activeLocId, setActiveLocId] = useState(LOCATIONS_DATA[0].id);
  const activeLoc = LOCATIONS_DATA.find((item) => item.id === activeLocId) || LOCATIONS_DATA[0];

  const { stats, titik } = useRingkasanTanam({ denganTitik: true });
  // Guo 1 dan Guo 2 dari halaman User dihitung sebagai kawasan Guo.
  const titikKawasan = (id) => titik.filter((t) => t.lokasiId === id || t.lokasiId.startsWith(`${id}-`));
  const jumlahKawasan = (id) => (stats ? formatAngka(stats.per_kawasan?.[id] ?? titikKawasan(id).length) : '—');

  const bencana = activeLoc.disaster2025;

  return (
    <section className="ft-rd-section ft-rd-kawasan" aria-labelledby="ft-kawasan-title">
      <div className="gp-wrap">
        <p className="ft-rd-kicker ft-reveal">Kawasan aksi tanam hulu</p>

        <div className="ft-rd-area-header ft-reveal">
          <h2 id="ft-kawasan-title">
            Dua Kawasan,
            <br />
            Satu Gerakan.
          </h2>
          <p>Memulihkan kawasan hulu Guo dan Batu Busuak untuk menjaga tutupan lahan dan sumber air Kota Padang.</p>
        </div>

        <div className="ft-rd-area-selector ft-reveal" role="group" aria-label="Pilih kawasan aksi tanam hulu">
          {LOCATIONS_DATA.map((loc) => (
            <button
              key={loc.id}
              type="button"
              className="ft-rd-area-choice"
              aria-pressed={loc.id === activeLoc.id}
              aria-controls="ft-rd-area-panel"
              onClick={() => setActiveLocId(loc.id)}
            >
              <span>
                <span className="ft-rd-choice-name">{loc.name}</span>
                <span className="ft-rd-choice-location">Kecamatan {loc.kecamatan}</span>
              </span>
              <span className="ft-rd-count">
                <span className="ft-rd-count-value tabular-nums">{jumlahKawasan(loc.id)}</span>
                titik tanam
              </span>
            </button>
          ))}
        </div>

        <div className="ft-rd-area-body ft-reveal">
          <div className="ft-rd-map-shell">
            <div className="ft-rd-map-host" aria-label={`Peta titik tanam kawasan ${activeLoc.name}`}>
              <MapContainer
                center={activeLoc.coordinates}
                zoom={ZOOM_KAWASAN}
                scrollWheelZoom={false}
                dragging={!L.Browser.mobile}
                className="w-full h-full"
              >
                <TileLayer
                  attribution="&copy; Google Maps"
                  url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
                  maxZoom={20}
                />
                <MapController activeLoc={activeLoc} />
                {titik.map((t) => (
                  <CircleMarker
                    key={t.id}
                    center={[t.lat, t.lng]}
                    radius={4}
                    pathOptions={{ color: '#1B3226', weight: 1, fillColor: '#FEF400', fillOpacity: 0.95 }}
                  />
                ))}
                {LOCATIONS_DATA.map((loc) => (
                  <Marker
                    key={loc.id}
                    position={loc.coordinates}
                    icon={createMarkerIcon(loc.id === activeLoc.id)}
                    eventHandlers={{ click: () => setActiveLocId(loc.id) }}
                  >
                    <Tooltip direction="top" offset={[0, -22]} opacity={1}>
                      <span style={{ fontWeight: 700, color: '#1B3226' }}>{loc.name}</span>
                    </Tooltip>
                  </Marker>
                ))}
              </MapContainer>
            </div>
            <div className="ft-rd-map-footer">
              <p className="ft-rd-active-label">
                Kawasan aktif
                <strong>{activeLoc.name} · Kec. {activeLoc.kecamatan}</strong>
              </p>
              <button type="button" className="ft-rd-webgis" onClick={() => onSelectLocationMap(activeLoc)}>
                Buka WebGIS <span aria-hidden="true">↗</span>
              </button>
            </div>
            <p className="ft-rd-map-legend ft-rd-caption">
              <span className="ft-rd-legend-dot" aria-hidden="true" />
              Titik kuning menandai pohon yang telah dicatat peserta.
            </p>
          </div>

          <article
            key={activeLoc.id}
            className="ft-rd-area-panel"
            id="ft-rd-area-panel"
            aria-labelledby="ft-rd-area-title"
            aria-live="polite"
          >
            <figure>
              <img
                className="ft-rd-area-photo"
                src={activeLoc.image}
                alt={activeLoc.imageAlt || activeLoc.name}
                style={activeLoc.imagePosition ? { objectPosition: activeLoc.imagePosition } : undefined}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = FALLBACK_IMAGE;
                }}
              />
              {activeLoc.imageCredit && (
                <figcaption className="ft-rd-caption ft-rd-photo-credit">
                  <a href={activeLoc.imageCredit.url} target="_blank" rel="noopener noreferrer">
                    Foto: {activeLoc.imageCredit.artist} · {activeLoc.imageCredit.via}
                  </a>
                </figcaption>
              )}
            </figure>
            <h3 id="ft-rd-area-title">{activeLoc.name}</h3>
            <p className="ft-rd-location">
              Kel. {activeLoc.kelurahan}, Kec. {activeLoc.kecamatan}
            </p>
            <div className="ft-rd-impact">
              <p className="ft-rd-impact-label">Kondisi dampak bencana 2025</p>
              <p>{bencana.ringkas || bencana.summary}</p>
              <details className="ft-rd-details">
                <summary>Lihat selengkapnya</summary>
                <p>{bencana.summary}</p>
                <p>{activeLoc.description}</p>
              </details>
              <a className="ft-rd-caption ft-rd-source" href={bencana.sourceUrl} target="_blank" rel="noopener noreferrer">
                Sumber: {bencana.sourceLabel}
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

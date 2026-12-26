import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AlertTriangle } from 'lucide-react';
import { LOCATIONS_DATA } from '../data/mockData';
import { useRingkasanTanam, formatAngka } from '../data/ringkasanTanam';
import { SectionHead } from './profile/ProfileShell';

// Fallback image in case Unsplash or network link fails
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80";

// Helper component for smoothly centering the map to active location
function MapController({ activeLoc }) {
  const map = useMap();

  useEffect(() => {
    if (activeLoc && activeLoc.coordinates) {
      map.flyTo(activeLoc.coordinates, 14, { animate: true, duration: 1.0 });
    }
  }, [activeLoc, map]);

  return null;
}

// Penanda kawasan: lingkaran hijau tua; kuning saat disorot atau dipilih.
// Kelas `ft-pin` membuatnya tetap bulat di dalam .gp-root yang bersudut tegas.
function createMarkerIcon(isHovered, isActive) {
  const isHighlighted = isHovered || isActive;
  const size = isHighlighted ? 42 : 32;
  const bg = isHighlighted ? '#FEF400' : '#1B3226';
  const fg = isHighlighted ? '#1B3226' : '#F7F3E8';
  const ring = isHighlighted ? '#1B3226' : '#F7F3E8';

  return L.divIcon({
    className: 'interactive-location-marker-icon',
    html: `
      <div class="ft-pin" style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:${bg};border:${isHighlighted ? 3 : 2}px solid ${ring};color:${fg};transition:all .2s ease;">
        <svg xmlns="http://www.w3.org/2000/svg" width="${isHighlighted ? 20 : 16}" height="${isHighlighted ? 20 : 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export default function LocationsSection({ onSelectLocationMap }) {
  const [hoveredLocId, setHoveredLocId] = useState(null);
  const [activeLocId, setActiveLocId] = useState(LOCATIONS_DATA[0].id);

  const activeLoc = LOCATIONS_DATA.find((item) => item.id === activeLocId) || LOCATIONS_DATA[0];
  const { stats, titik } = useRingkasanTanam({ denganTitik: true });
  // Guo 1 dan Guo 2 dari halaman User dihitung sebagai kawasan Guo.
  const titikKawasan = (id) => titik.filter((t) => t.lokasiId === id || t.lokasiId.startsWith(`${id}-`));
  const jumlahKawasan = (id) => stats?.per_kawasan?.[id] ?? titikKawasan(id).length;

  // Titik tengah peta yang mencakup Guo (Kuranji) dan Batu Busuak (Pauh)
  const defaultCenter = [-0.894, 100.438];
  const defaultZoom = 13;

  return (
    <section className="gp-section gp-sand" aria-labelledby="ft-kawasan-title">
      <div className="gp-wrap">
        <div className="ft-reveal ft-kawasan__kepala">
          <SectionHead
            id="ft-kawasan-title"
            label="Kawasan Aksi Tanam Hulu"
            title="Dua Kawasan, Satu Gerakan"
            text="Festival Tanam Hulu berfokus pada dua kawasan hulu: Guo di Kecamatan Kuranji dan Batu Busuak di Kecamatan Pauh. Titik kuning di peta adalah pohon yang sudah dicatat peserta."
          />
          <ul className="ft-kawasan__angka">
            {LOCATIONS_DATA.map((loc) => (
              <li key={loc.id}>
                <b className="tabular-nums">{stats ? formatAngka(jumlahKawasan(loc.id)) : '–'}</b>
                <span>titik tanam di {loc.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ft-kawasan">
          {/* Peta: di desktop besar di kiri dan ikut menempel saat menggulir */}
          <div className="ft-kawasan__peta ft-reveal">
            <div className="ft-peta">
              <MapContainer center={defaultCenter} zoom={defaultZoom} scrollWheelZoom={false} className="w-full h-full">
                <TileLayer
                  attribution='&copy; Google Maps'
                  url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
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

                {LOCATIONS_DATA.map((loc) => {
                  const isHovered = hoveredLocId === loc.id;
                  const isActive = activeLocId === loc.id;

                  return (
                    <Marker
                      key={loc.id}
                      position={loc.coordinates}
                      icon={createMarkerIcon(isHovered, isActive)}
                      eventHandlers={{
                        mouseover: () => setHoveredLocId(loc.id),
                        mouseout: () => setHoveredLocId(null),
                        click: () => setActiveLocId(loc.id),
                      }}
                    >
                      <Tooltip direction="top" offset={[0, -18]} opacity={1} permanent={isHovered || isActive}>
                        <span style={{ fontWeight: 700, color: '#1B3226' }}>{loc.name}</span>
                      </Tooltip>

                      <Popup className="custom-leaflet-popup">
                        <div style={{ maxWidth: 240 }}>
                          <img
                            src={loc.image}
                            alt={loc.name}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = FALLBACK_IMAGE;
                            }}
                            style={{ width: '100%', height: 96, objectFit: 'cover', display: 'block' }}
                          />
                          <h4 style={{ marginTop: 10, fontSize: 15, fontWeight: 800, color: '#1B3226' }}>{loc.name}</h4>
                          <p style={{ marginTop: 4, fontSize: 12, color: '#4A443B' }}>
                            Kelurahan {loc.kelurahan}, Kecamatan {loc.kecamatan}
                          </p>
                          <p className="line-clamp-2" style={{ marginTop: 4, fontSize: 12, color: '#1B3226' }}>
                            {loc.disaster2025.summary}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectLocationMap(loc)}
                            style={{
                              marginTop: 10,
                              width: '100%',
                              minHeight: 36,
                              background: '#1B3226',
                              color: '#F7F3E8',
                              fontSize: 11,
                              fontWeight: 700,
                              letterSpacing: '0.16em',
                              textTransform: 'uppercase',
                              cursor: 'pointer',
                            }}
                          >
                            Buka di WebGIS ↗
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>

              <div className="ft-peta__bar">
                <span style={{ fontSize: 15 }}>
                  Kawasan aktif: <strong>{activeLoc.name}</strong> (Kec. {activeLoc.kecamatan})
                </span>
                <button
                  type="button"
                  className="gp-btn gp-btn--solid"
                  onClick={() => onSelectLocationMap(activeLoc)}
                >
                  Buka WebGIS <span aria-hidden="true">↗</span>
                </button>
              </div>
            </div>
          </div>

          {/* Daftar kawasan: di desktop berada di kanan peta */}
          <ul className="ft-lokasi ft-stagger">
            {LOCATIONS_DATA.map((loc) => {
              const isActive = activeLocId === loc.id;

              return (
                <li key={loc.id}>
                  <div
                    className={`ft-lokasi__item${isActive ? ' is-aktif' : ''}`}
                    onMouseEnter={() => setHoveredLocId(loc.id)}
                    onMouseLeave={() => setHoveredLocId(null)}
                    onClick={() => setActiveLocId(loc.id)}
                  >
                    <figure>
                      <div className="gp-frame ft-lokasi__foto">
                        <img
                          src={loc.image}
                          alt={loc.imageAlt || loc.name}
                          style={loc.imagePosition ? { objectPosition: loc.imagePosition } : undefined}
                          loading="lazy"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = FALLBACK_IMAGE;
                          }}
                        />
                      </div>
                      {loc.imageCredit && (
                        <figcaption className="ft-kredit">
                          <a
                            href={loc.imageCredit.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                          >
                            Foto: {loc.imageCredit.artist} · {loc.imageCredit.via}
                          </a>
                        </figcaption>
                      )}
                    </figure>

                    <h3 className="ft-lokasi__nama">
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveLocId(loc.id);
                        }}
                        style={{ textAlign: 'left', cursor: 'pointer' }}
                      >
                        {loc.name}
                      </button>
                    </h3>
                    <p className="gp-label ft-lokasi__wilayah">
                      Kel. {loc.kelurahan}, Kec. {loc.kecamatan}
                    </p>

                    <div className="ft-lokasi__bencana">
                      <p className="gp-label gp-label--strong" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        Kondisi Dampak Bencana 2025
                      </p>
                      <p className="gp-body">{loc.disaster2025.summary}</p>
                      {loc.disaster2025 && (
                        <a
                          href={loc.disaster2025.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="ft-lokasi__sumber"
                        >
                          Sumber: {loc.disaster2025.sourceLabel}
                        </a>
                      )}
                    </div>

                    <div className="ft-lokasi__kaki">
                      <span className="ft-lokasi__titik">
                        {stats
                          ? `${formatAngka(jumlahKawasan(loc.id))} titik tanam`
                          : isActive
                            ? 'Sedang dilihat'
                            : 'Lihat di peta'}
                      </span>
                      <button
                        type="button"
                        className="gp-link"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLocationMap(loc);
                        }}
                      >
                        WebGIS <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

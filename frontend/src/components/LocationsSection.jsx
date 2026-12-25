import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AlertTriangle, MapPin, ArrowUpRight, Sprout } from 'lucide-react';
import { LOCATIONS_DATA } from '../data/mockData';
import ScrollReveal from './ScrollReveal';
import { useRingkasanTanam, formatAngka } from '../data/ringkasanTanam';

// Fallback image in case Unsplash or network link fails
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80";

// Helper component for smoothly centering the map to active location
function MapController({ activeLoc }) {
  const map = useMap();

  useEffect(() => {
    if (activeLoc && activeLoc.coordinates) {
      map.flyTo(activeLoc.coordinates, 14, {
        animate: true,
        duration: 1.0
      });
    }
  }, [activeLoc, map]);

  return null;
}

// Custom Leaflet marker icon with dynamic hover & active state
function createMarkerIcon(loc, isHovered, isActive) {
  const isHighlighted = isHovered || isActive;
  
  const color = loc.badgeColor === 'emerald' ? '#10b981'
              : loc.badgeColor === 'teal' ? '#0d9488'
              : loc.badgeColor === 'green' ? '#22c55e'
              : '#84cc16';

  const size = isHighlighted ? 42 : 32;

  return L.divIcon({
    className: 'interactive-location-marker-icon',
    html: `
      <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);">
        <div style="position: relative; width: ${size}px; height: ${size}px; border-radius: 9999px; background-color: ${color}; border: ${isHighlighted ? '3px' : '2px'} solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); display: flex; align-items: center; justify-content: center; color: #ffffff; transform: ${isHighlighted ? 'scale(1.12)' : 'scale(1)'}; transition: transform 0.2s ease;">
          <svg xmlns="http://www.w3.org/2000/svg" width="${isHighlighted ? '20' : '16'}" height="${isHighlighted ? '20' : '16'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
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
    <section className="py-12 lg:py-16 bg-[#F7F5EF] border-b border-[#e5e7eb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="flex flex-col gap-2">
              <div className="text-sm tracking-wide text-[#2E8068] uppercase font-semibold">
                Kawasan Aksi Tanam Hulu
              </div>
              <h2 className="text-3xl lg:text-5xl font-bold text-[#063F35]">
                Dua Kawasan, Satu Gerakan
              </h2>
              <p className="text-[#374151] max-w-2xl mt-2 text-base lg:text-lg">
                Festival Tanam Hulu berfokus pada dua kawasan hulu: Guo di Kecamatan Kuranji dan Batu Busuak di Kecamatan Pauh. Titik kuning di peta adalah pohon yang sudah dicatat peserta.
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              {LOCATIONS_DATA.map((loc) => (
                <div key={loc.id} className="rounded-xl bg-white border border-[#e5e7eb] px-5 py-3 shadow-sm min-w-[140px]">
                  <div className="text-3xl font-bold text-[#063F35]">{stats ? formatAngka(jumlahKawasan(loc.id)) : '–'}</div>
                  <div className="text-xs text-[#6b7280] font-medium mt-0.5">titik tanam di {loc.name}</div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kartu kawasan: di desktop berada di kanan peta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 lg:col-span-5 lg:order-2">
          {LOCATIONS_DATA.map((loc) => {
            const isHovered = hoveredLocId === loc.id;
            const isActive = activeLocId === loc.id;

            return (
              <ScrollReveal key={loc.id} delay={LOCATIONS_DATA.indexOf(loc) * 0.08}>
                <div
                  onMouseEnter={() => setHoveredLocId(loc.id)}
                onMouseLeave={() => setHoveredLocId(null)}
                onClick={() => setActiveLocId(loc.id)}
                className={`group cursor-pointer rounded-lg border bg-white transition-all duration-200 relative overflow-hidden flex flex-col justify-between ${
                  isActive
                    ? 'border-[#2E8068] shadow-md ring-1 ring-[#2E8068]/30'
                    : isHovered
                    ? 'border-[#2E8068]/50 shadow-md'
                    : 'border-[#e5e7eb] shadow-sm hover:border-[#2E8068]/50'
                }`}
              >
                {/* Thumbnail Image */}
                <div className="relative h-36 overflow-hidden rounded-t-lg">
                  <img
                    src={loc.image}
                    alt={loc.imageAlt || loc.name}
                    style={loc.imagePosition ? { objectPosition: loc.imagePosition } : undefined}
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                  {loc.imageCredit && (
                    <a
                      href={loc.imageCredit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="absolute bottom-1.5 left-2 right-2 truncate text-[10px] text-white/80 hover:text-white"
                    >
                      Foto: {loc.imageCredit.artist} · {loc.imageCredit.via}
                    </a>
                  )}
                  
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-[#374151] text-xs font-semibold px-2 py-1 rounded">
                    Kel. {loc.kelurahan}, Kec. {loc.kecamatan}
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div>
                    <h3 className={`text-lg font-semibold transition-colors ${isActive ? 'text-[#2E8068]' : 'text-[#063F35]'}`}>
                      {loc.name}
                    </h3>
                    <div className={`flex items-center gap-1.5 mt-1 font-semibold text-sm ${loc.disaster2025 ? 'text-amber-700' : 'text-[#2E8068]'}`}>
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Kondisi Dampak Bencana 2025</span>
                    </div>
                  </div>

                  <p className={`text-sm text-[#374151] ${loc.disaster2025 ? '' : 'line-clamp-2'}`}>
                    {loc.disaster2025.summary}
                  </p>

                  {loc.disaster2025 && (
                    <a
                      href={loc.disaster2025.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="text-xs font-semibold text-[#2E8068] underline underline-offset-2"
                    >
                      Sumber: {loc.disaster2025.sourceLabel}
                    </a>
                  )}

                </div>

                {/* Card Footer */}
                <div className="px-4 py-3 border-t border-[#e5e7eb] flex items-center justify-between text-sm">
                  <span className={`flex items-center gap-1.5 font-semibold ${isActive ? 'text-[#2E8068]' : 'text-[#374151]'}`}>
                    <Sprout className="w-4 h-4" />
                    {stats ? `${formatAngka(jumlahKawasan(loc.id))} titik tanam` : isActive ? 'Sedang dilihat' : 'Lihat di peta'}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLocationMap(loc);
                    }}
                    className="text-[#374151] hover:text-[#2E8068] inline-flex items-center gap-1 font-medium transition-colors"
                  >
                    <span>WebGIS</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </ScrollReveal>
            );
          })}
        </div>

        {/* Peta: di desktop besar di kiri dan ikut menempel saat menggulir */}
        <ScrollReveal amount={0.08} className="lg:col-span-7 lg:order-1 lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="h-[320px] sm:h-[380px] lg:h-[620px] w-full rounded-xl overflow-hidden border border-[#d1d5db] shadow-md relative z-0">
            <MapContainer
              center={defaultCenter}
              zoom={defaultZoom}
              scrollWheelZoom={false}
              className="w-full h-full"
            >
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
                  pathOptions={{ color: '#063F35', weight: 1, fillColor: '#F4B91F', fillOpacity: 0.95 }}
                />
              ))}

              {LOCATIONS_DATA.map((loc) => {
                const isHovered = hoveredLocId === loc.id;
                const isActive = activeLocId === loc.id;
                const icon = createMarkerIcon(loc, isHovered, isActive);

                return (
                  <Marker
                    key={loc.id}
                    position={loc.coordinates}
                    icon={icon}
                    eventHandlers={{
                      mouseover: () => setHoveredLocId(loc.id),
                      mouseout: () => setHoveredLocId(null),
                      click: () => {
                        setActiveLocId(loc.id);
                      }
                    }}
                  >
                    <Tooltip
                      direction="top"
                      offset={[0, -18]}
                      opacity={1}
                      permanent={isHovered || isActive}
                    >
                      <div className="px-2 py-1 text-xs font-semibold text-[#1a1a1a] bg-white rounded shadow-sm border border-[#e5e7eb]">
                        {loc.name}
                      </div>
                    </Tooltip>

                    <Popup className="custom-leaflet-popup">
                      <div className="p-1 space-y-2 max-w-xs">
                        <img
                          src={loc.image}
                          alt={loc.name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = FALLBACK_IMAGE;
                          }}
                          className="w-full h-24 object-cover rounded"
                        />
                        <div>
                          <h4 className="text-sm font-semibold text-[#063F35]">{loc.name}</h4>
                          <p className="text-xs text-[#6b7280] font-medium mt-1">
                            Kelurahan {loc.kelurahan}, Kecamatan {loc.kecamatan}
                          </p>
                          <p className="text-xs text-[#374151] mt-1 line-clamp-2">
                            {loc.disaster2025.summary}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectLocationMap(loc)}
                          className="w-full bg-[#063F35] hover:bg-[#0B5D4B] text-white font-medium text-xs py-2 rounded flex items-center justify-center gap-1 transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-md active:scale-95 cursor-pointer"
                        >
                          <span>Buka di WebGIS</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </Popup>

                  </Marker>
                );
              })}
            </MapContainer>

            {/* Map Control Bar Overlay */}
            <div className="absolute bottom-4 left-4 right-4 z-[400] bg-white/95 backdrop-blur-sm border border-[#e5e7eb] rounded-lg p-3 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2E8068]" />
                <span className="text-[#374151]">
                  Kawasan aktif: <strong className="text-[#2E8068] font-semibold">{activeLoc.name}</strong> (Kec. {activeLoc.kecamatan})
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectLocationMap(activeLoc)}
                className="bg-[#063F35] hover:bg-[#0B5D4B] text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg active:scale-95 cursor-pointer shrink-0"
              >
                <span>Buka WebGIS</span>
                <ArrowUpRight className="w-4 h-4 text-[#F4B91F]" />
              </button>
            </div>

          </div>
        </div>
        </ScrollReveal>
        </div>

      </div>
    </section>
  );
}

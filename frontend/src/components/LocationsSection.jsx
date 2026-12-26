import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AlertTriangle } from 'lucide-react';
import { LOCATIONS_DATA } from '../data/mockData';
import { useRingkasanTanam, formatAngka } from '../data/ringkasanTanam';

// Cadangan bila foto kawasan gagal dimuat.
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80';
const ZOOM_KAWASAN = 15;

// Pindahkan citra udara ke kawasan yang dipilih.
function MapController({ activeLoc }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(activeLoc.coordinates, ZOOM_KAWASAN, { animate: true, duration: 0.9 });
  }, [activeLoc, map]);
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
  const [selengkapnya, setSelengkapnya] = useState(false);
  const tabRefs = useRef([]);

  const activeLoc = LOCATIONS_DATA.find((item) => item.id === activeLocId) || LOCATIONS_DATA[0];
  const { stats, titik } = useRingkasanTanam({ denganTitik: true });
  // Guo 1 dan Guo 2 dari halaman User dihitung sebagai kawasan Guo.
  const titikKawasan = (id) => titik.filter((t) => t.lokasiId === id || t.lokasiId.startsWith(`${id}-`));
  const jumlahKawasan = (id) => stats?.per_kawasan?.[id] ?? titikKawasan(id).length;
  const teksTitik = (id) => (stats ? `${formatAngka(jumlahKawasan(id))} titik tanam` : 'Titik tanam belum dimuat');

  const pilih = (id) => {
    setActiveLocId(id);
    setSelengkapnya(false);
  };

  // Panah kiri/kanan berpindah antartab, sesuai pola tab ARIA.
  const onTabKey = (event, index) => {
    const arah = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!arah) return;
    event.preventDefault();
    const berikut = (index + arah + LOCATIONS_DATA.length) % LOCATIONS_DATA.length;
    pilih(LOCATIONS_DATA[berikut].id);
    tabRefs.current[berikut]?.focus();
  };

  const bencana = activeLoc.disaster2025;

  return (
    <section className="gp-section gp-sand" aria-labelledby="ft-kawasan-title">
      <div className="gp-wrap">
        <div className="ft-kepala ft-reveal">
          <div className="gp-head__rule">
            <p className="gp-label">Kawasan Aksi Tanam Hulu</p>
          </div>
          <div className="ft-kepala__isi">
            <h2 id="ft-kawasan-title" className="gp-h2">Dua Kawasan, Satu Gerakan</h2>
            <p className="gp-body">
              Festival Tanam Hulu berfokus pada dua kawasan hulu: Guo di Kecamatan Kuranji dan Batu Busuak di
              Kecamatan Pauh. Pilih kawasan untuk melihat citra udara, foto, dan kondisinya. Titik kuning di peta
              adalah pohon yang sudah dicatat peserta.
            </p>
          </div>
        </div>

        {/* Pemilih kawasan: angka titik tanam menyatu di setiap pilihan. */}
        <div className="ft-pilih ft-reveal" role="tablist" aria-label="Pilih kawasan">
          {LOCATIONS_DATA.map((loc, i) => {
            const aktif = loc.id === activeLoc.id;
            return (
              <button
                key={loc.id}
                ref={(el) => { tabRefs.current[i] = el; }}
                type="button"
                role="tab"
                id={`ft-tab-${loc.id}`}
                aria-selected={aktif}
                aria-controls="ft-kawasan-panel"
                tabIndex={aktif ? 0 : -1}
                className={`ft-pilih__tab${aktif ? ' is-aktif' : ''}`}
                onClick={() => pilih(loc.id)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                <span className="ft-pilih__nama">{loc.name}</span>
                <span className="ft-pilih__kec">Kecamatan {loc.kecamatan}</span>
                <span className="ft-pilih__titik tabular-nums">{teksTitik(loc.id)}</span>
              </button>
            );
          })}
        </div>

        <div
          className="ft-kawasan ft-reveal"
          id="ft-kawasan-panel"
          role="tabpanel"
          aria-labelledby={`ft-tab-${activeLoc.id}`}
        >
          {/* Citra udara kawasan terpilih, bersama titik pohon yang sudah dicatat. */}
          <div className="ft-kawasan__peta">
            <div className="ft-peta">
              <MapContainer
                center={activeLoc.coordinates}
                zoom={ZOOM_KAWASAN}
                zoomControl={false}
                scrollWheelZoom={false}
                dragging={false}
                touchZoom={false}
                doubleClickZoom={false}
                boxZoom={false}
                keyboard={false}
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
                    keyboard={false}
                    eventHandlers={{ click: () => pilih(loc.id) }}
                  />
                ))}
              </MapContainer>
              <p className="ft-peta__label">{activeLoc.name}</p>
            </div>
            <button type="button" className="ft-peta__webgis" onClick={() => onSelectLocationMap(activeLoc)}>
              Buka {activeLoc.name} di WebGIS <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div className="ft-kawasan__info">
            <figure>
              <div className="gp-frame ft-kawasan__foto">
                <img
                  key={activeLoc.id}
                  src={activeLoc.image}
                  alt={activeLoc.imageAlt || activeLoc.name}
                  style={activeLoc.imagePosition ? { objectPosition: activeLoc.imagePosition } : undefined}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK_IMAGE;
                  }}
                />
              </div>
              {activeLoc.imageCredit && (
                <figcaption className="ft-kredit">
                  <a href={activeLoc.imageCredit.url} target="_blank" rel="noopener noreferrer">
                    Foto: {activeLoc.imageCredit.artist} · {activeLoc.imageCredit.via}
                  </a>
                </figcaption>
              )}
            </figure>

            <h3 className="ft-kawasan__nama">{activeLoc.name}</h3>
            <p className="gp-label ft-kawasan__wilayah">
              Kel. {activeLoc.kelurahan}, Kec. {activeLoc.kecamatan}
            </p>

            <div className="ft-kawasan__bencana">
              <p className="gp-label gp-label--strong ft-kawasan__judul-bencana">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                Kondisi Dampak Bencana 2025
              </p>
              <p className="gp-body">{bencana.ringkas || bencana.summary}</p>

              {selengkapnya && (
                <div className="ft-kawasan__lengkap" id="ft-kawasan-lengkap">
                  <p className="gp-body">{bencana.summary}</p>
                  <p className="gp-body">{activeLoc.description}</p>
                  <a href={bencana.sourceUrl} target="_blank" rel="noreferrer" className="ft-kawasan__sumber">
                    Sumber: {bencana.sourceLabel} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}

              <button
                type="button"
                className="gp-link ft-kawasan__toggle"
                aria-expanded={selengkapnya}
                aria-controls="ft-kawasan-lengkap"
                onClick={() => setSelengkapnya((v) => !v)}
              >
                {selengkapnya ? 'Tutup' : 'Lihat selengkapnya'}{' '}
                <span aria-hidden="true">{selengkapnya ? '↑' : '↓'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

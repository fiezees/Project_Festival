import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  Filter,
  Search,
  Sprout,
  X,
} from 'lucide-react';
import { getStats, getTanam, getWilayah, getAssetUrl } from '../services/api';
import { LOCATIONS_DATA } from '../data/mockData';
import { useReveal } from '../components/profile/profileNav';

// ── Warna & label jenis pohon (satu sumber untuk marker, filter, dan legenda) ──
// Lima warna pertama mengikuti palet PANDUAN_REPLIKASI_PETA.md.
const SPECIES_COLORS = {
  trembesi: '#22C55E',
  mahoni: '#3B82F6',
  beringin: '#F97316',
  gaharu: '#EAB308',
  'ketapang kencana': '#EF4444',
  'pohon asli das lokal': '#8B5CF6',
  // Data lama yang masih memakai kelas A/B/C
  'kelas a': '#14B8A6',
  'kelas b': '#EC4899',
  'kelas c': '#A16207',
};
const LEGACY_CLASS_LABELS = { A: 'Kelas A', B: 'Kelas B', C: 'Kelas C' };
const FALLBACK_COLOR = '#6B7280';

function getTreeLabel(jenis) {
  const key = String(jenis ?? '').trim();
  if (!key) return 'Tidak diketahui';
  // "Trembesi (Albizia saman)" -> "Trembesi"
  return LEGACY_CLASS_LABELS[key] || key.replace(/\s*\(.*\)\s*$/, '') || key;
}

function getTreeColor(jenis) {
  return SPECIES_COLORS[getTreeLabel(jenis).toLowerCase()] || FALLBACK_COLOR;
}

// ── Konfigurasi peta (bagian 7 panduan, disesuaikan ke Kec. Pauh & Kuranji) ──
const DEFAULT_CENTER = [-0.9065, 100.4355];
const DEFAULT_ZOOM = 13;
// Zoom 11 agar seluruh batas Kec. Pauh + Kuranji (±21 × 18 km) muat di layar
const MIN_ZOOM = 11;
const MAX_ZOOM = 19;
// Bounding box kedua kecamatan (lng 100.371–100.564, lat -0.951 – -0.789) + margin
const MAX_BOUNDS = [
  [-0.99, 100.33],
  [-0.75, 100.61],
];

const BOUNDARY_STYLE = { color: '#15803D', weight: 2, fillColor: '#22C55E', fillOpacity: 0.12 };
const BOUNDARY_DIM_STYLE = { color: '#9ca3af', weight: 1, fillColor: '#d1d5db', fillOpacity: 0.04 };

function markerStyle(jenis) {
  const color = getTreeColor(jenis);
  return { radius: 6, color, fillColor: color, fillOpacity: 0.9, weight: 1 };
}

const SELECTED_MARKER_STYLE = { radius: 10, color: '#059669', weight: 3, fillOpacity: 1 };
const HIGHLIGHT_STYLE = {
  radius: 14,
  color: '#059669',
  fillColor: '#10b981',
  fillOpacity: 0.3,
  weight: 2,
  dashArray: '4',
  className: 'highlight-pulse',
  interactive: false,
};

const BASEMAP_OPTIONS = [
  {
    id: 'google_hybrid',
    name: 'Google Satelit',
    icon: '🛰️',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps Satelit & Label',
    maxZoom: 20,
  },
  {
    id: 'google_streets',
    name: 'Google Jalan',
    icon: '🗺️',
    url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps Streets',
    maxZoom: 20,
  },
  {
    id: 'google_terrain',
    name: 'Topografi',
    icon: '⛰️',
    url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps Terrain',
    maxZoom: 20,
  },
  {
    id: 'osm',
    name: 'OSM',
    icon: '🌐',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Akurasi GPS saat titik dicatat, supaya kelihatan seberapa jauh titik bisa meleset. */
function infoAkurasi(meter) {
  if (meter == null) return { teks: 'Diisi manual', warna: '#6b7280' };
  const m = Number(meter);
  if (m <= 5) return { teks: `±${m} m`, warna: '#1F6B55' };
  if (m <= 10) return { teks: `±${m} m`, warna: '#5C7457' };
  if (m <= 30) return { teks: `±${m} m`, warna: '#865600' };
  return { teks: `±${m} m`, warna: '#A2341F' };
}

/** ID yang tampil di peta: ID pohon dari kartu laminasi, atau kode lama untuk titik sebelum ada ID pohon. */
function kodeTitik(p) {
  return p.kode_pohon || `TP-${String(p.id ?? '').padStart(3, '0')}`;
}

/** "fth 0123", "FTH-0123", dan "fth0123" dianggap sama saat mencari. */
const kunciCari = (teks) => String(teks ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

function createPointPopupHtml(p) {
  const treeLabel = escapeHtml(getTreeLabel(p.jenis_pohon));
  const treeColor = getTreeColor(p.jenis_pohon);
  const beforeUrl = p.foto_before_url ? escapeHtml(getAssetUrl(p.foto_before_url)) : '';
  const afterUrl = p.foto_after_url ? escapeHtml(getAssetUrl(p.foto_after_url)) : '';
  const pointIdLabel = escapeHtml(kodeTitik(p));
  const pesertaName = escapeHtml(p.nama_peserta || 'Tim Penanam');
  const lokasiName = escapeHtml(p.lokasi_nama || 'Padang');
  const umurBulan = escapeHtml(p.umur_tanam_bulan || 3);
  const jangkaTahun = escapeHtml(p.jangka_hidup_tahun || 50);
  const akurasi = infoAkurasi(p.akurasi_gps_m);

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; padding: 4px 2px; min-width: 210px; max-width: 250px; color: #1e293b;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 5px;">
        <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; background: ${treeColor}20; color: ${treeColor}; padding: 2px 6px; border-radius: 4px;">
          ${treeLabel}
        </span>
        <span style="font-size: 10px; font-weight: 700; color: #94a3b8;">
          ${pointIdLabel}
        </span>
      </div>

      <div style="font-weight: 800; font-size: 13px; color: #1B3226; margin-bottom: 2px; line-height: 1.3;">
        ${pesertaName}
      </div>

      <div style="font-size: 11px; color: #64748b; margin-bottom: 4px;">
        📍 ${lokasiName}
      </div>

      <div style="font-size: 11px; color: #334155; margin-bottom: 8px;">
        Akurasi GPS: <strong style="color: ${akurasi.warna};">${escapeHtml(akurasi.teks)}</strong>
      </div>

      <!-- Side-by-side Portrait Thumbnails -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px;">
        ${
          beforeUrl
            ? `<div style="position: relative; border-radius: 6px; overflow: hidden; aspect-ratio: 3/4; background: #f1f5f9; border: 1px solid #e2e8f0;">
          <img src="${beforeUrl}" alt="Before (Awal Tanam)" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'133\\' fill=\\'%23f1f5f9\\'><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' font-size=\\'10\\' fill=\\'%2394a3b8\\'>Before</text></svg>'" />
          <span style="position: absolute; bottom: 2px; left: 2px; background: rgba(0,0,0,0.68); color: #fff; font-size: 8px; font-weight: 700; padding: 1px 4px; border-radius: 3px;">Before · Awal</span>
        </div>`
            : `<div style="position: relative; border-radius: 6px; aspect-ratio: 3/4; background: #f8fafc; border: 1px dashed #cbd5e1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 6px; text-align: center;">
                <span style="font-size: 9px; font-weight: 700; color: #475569; line-height: 1.2;">Before (Awal)</span>
                <span style="font-size: 8px; color: #94a3b8; margin-top: 3px; line-height: 1.2;">Foto tidak diunggah</span>
              </div>`
        }
        ${
          afterUrl
            ? `<div style="position: relative; border-radius: 6px; overflow: hidden; aspect-ratio: 3/4; background: #f1f5f9; border: 1px solid #e2e8f0;">
                <img src="${afterUrl}" alt="After (6 Bulan)" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'133\\' fill=\\'%23f1f5f9\\'><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' font-size=\\'10\\' fill=\\'%2394a3b8\\'>After</text></svg>'" />
                <span style="position: absolute; bottom: 2px; left: 2px; background: rgba(27,50,38,0.85); color: #FEF400; font-size: 8px; font-weight: 700; padding: 1px 4px; border-radius: 3px;">After · 6 Bln</span>
              </div>`
            : `<div style="position: relative; border-radius: 6px; aspect-ratio: 3/4; background: #f8fafc; border: 1px dashed #cbd5e1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 6px; text-align: center;">
                <span style="font-size: 9px; font-weight: 700; color: #475569; line-height: 1.2;">After (6 Bln)</span>
                <span style="font-size: 8px; color: #94a3b8; margin-top: 3px; line-height: 1.2;">Menunggu update 6 bulan</span>
              </div>`
        }
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: #64748b; padding-top: 4px; border-top: 1px solid #f1f5f9;">
        <span>Umur: <strong>${umurBulan} bln</strong></span>
        <span>Estimasi: <strong>${jangkaTahun} thn</strong></span>
      </div>
    </div>
  `;
}

function MapController({ setMapInstance }) {
  const map = useMap();
  useEffect(() => {
    if (map) setMapInstance(map);
  }, [map, setMapInstance]);
  return null;
}

function FitBounds({ data, hasSelectedLocation }) {
  const map = useMap();
  useEffect(() => {
    if (hasSelectedLocation || !data?.features?.length) return;
    const bounds = L.geoJSON(data).getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24] });
  }, [data, hasSelectedLocation, map]);
  return null;
}

function FocusLocation({ location }) {
  const map = useMap();
  useEffect(() => {
    if (location?.coordinates) {
      map.setView(location.coordinates, 15, { animate: true });
    } else {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: true });
    }
  }, [location, map]);
  return null;
}

function AdaptivePhotoPair({
  beforeUrl,
  afterUrl,
  inspectorMode,
  onZoomBefore,
  onZoomAfter,
}) {
  const [beforeRatio, setBeforeRatio] = useState('portrait'); // 'portrait' | 'landscape'
  const [afterRatio, setAfterRatio] = useState('portrait');

  // Measure natural dimensions on image load
  const handleBeforeLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      setBeforeRatio(naturalWidth > naturalHeight * 1.15 ? 'landscape' : 'portrait');
    }
  };

  const handleAfterLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      setAfterRatio(naturalWidth > naturalHeight * 1.15 ? 'landscape' : 'portrait');
    }
  };

  const isDetail = inspectorMode === 'detail';
  const bothPortrait = beforeRatio === 'portrait' && afterRatio === 'portrait';
  const bothLandscape = beforeRatio === 'landscape' && afterRatio === 'landscape';

  // Dynamic styling based on orientation & inspector mode
  const getCardClasses = (ratio) => {
    if (isDetail) {
      if (ratio === 'portrait') {
        return 'aspect-[3/4] h-52 sm:h-64 shrink-0';
      }
      return 'aspect-[4/3] flex-1 max-h-52 sm:max-h-64';
    }

    // Normal split view:
    if (bothPortrait) {
      // Both portrait: uniform height, tight 12px gap in the center, zero awkward void
      return 'aspect-[3/4] h-36 sm:h-40 shrink-0';
    }
    if (bothLandscape) {
      // Both landscape: share half width, 4:3 landscape ratio, 10px gap
      return 'aspect-[4/3] flex-1 max-h-36';
    }
    // Mixed orientation:
    if (ratio === 'portrait') {
      return 'aspect-[3/4] h-32 sm:h-36 shrink-0';
    }
    return 'aspect-[4/3] h-32 sm:h-36 shrink-0';
  };

  return (
    <div
      className={`flex items-center justify-center w-full my-1 transition-all ${
        bothLandscape ? 'gap-2.5' : 'gap-3'
      }`}
    >
      {/* Before Photo (opsional) */}
      {beforeUrl ? (
      <div
        onClick={onZoomBefore}
        className={`relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200 cursor-pointer group shadow-2xs transition-all ${getCardClasses(
          beforeRatio
        )}`}
        title="Klik untuk melihat foto kondisi lahan resolusi penuh"
      >
        <img
          src={getAssetUrl(beforeUrl)}
          alt="Before Lahan"
          onLoad={handleBeforeLoad}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400" fill="%23f1f5f9"><rect width="300" height="400" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="12" fill="%2394a3b8">🌱 Foto Belum Ada</text></svg>';
          }}
        />
        <span className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
          Before (Awal)
        </span>
        <span className="absolute top-1.5 right-1.5 bg-black/60 text-white text-[8px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
          <Eye className="w-2.5 h-2.5" /> Zoom
        </span>
      </div>
      ) : (
        <div
          className={`relative rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-2.5 text-center gap-1 shadow-2xs ${getCardClasses(
            beforeRatio
          )}`}
        >
          <span className="text-[10px] font-bold text-slate-600 leading-tight">Before (Awal)</span>
          <span className="text-[9px] text-slate-500 leading-snug">Foto tidak diunggah</span>
        </div>
      )}

      {/* After Photo (6 Bulan — opsional) */}
      {afterUrl ? (
        <div
          onClick={onZoomAfter}
          className={`relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200 cursor-pointer group shadow-2xs transition-all ${getCardClasses(
            afterRatio
          )}`}
          title="Klik untuk melihat foto perkembangan 6 bulan resolusi penuh"
        >
          <img
            src={getAssetUrl(afterUrl)}
            alt="After (6 Bulan)"
            onLoad={handleAfterLoad}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400" fill="%23f1f5f9"><rect width="300" height="400" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="12" fill="%2394a3b8">🌱 Foto Belum Ada</text></svg>';
            }}
          />
          <span className="absolute bottom-1.5 left-1.5 bg-emerald-950/85 backdrop-blur-xs text-[#FEF400] text-[9px] font-bold px-1.5 py-0.5 rounded">
            After (6 Bln)
          </span>
          <span className="absolute top-1.5 right-1.5 bg-black/60 text-white text-[8px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
            <Eye className="w-2.5 h-2.5" /> Zoom
          </span>
        </div>
      ) : (
        <div
          className={`relative rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-2.5 text-center gap-1 shadow-2xs ${getCardClasses(
            afterRatio
          )}`}
        >
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-[10px] font-bold text-slate-600 leading-tight">
            After (6 Bulan)
          </span>
          <span className="text-[9px] text-slate-400 leading-snug">
            Menunggu foto perkembangan 6 bulan
          </span>
        </div>
      )}
    </div>
  );
}

export default function PetaPage({ onNavigateHome, selectedLocation }) {
  const rootRef = useRef(null);
  useReveal(rootRef, true, 'peta');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJenis, setFilterJenis] = useState('Semua');
  const [selectedAreaId, setSelectedAreaId] = useState(selectedLocation?.id || '');
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [wilayah, setWilayah] = useState(null);
  const [tanam, setTanam] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [activeBasemap, setActiveBasemap] = useState('osm');
  const [legendOpen, setLegendOpen] = useState(true);
  const [previewModalPhoto, setPreviewModalPhoto] = useState(null);

  // Layout View Modes: 'split' (detail on top + list below), 'detail' (maximized detail), 'list' (maximized list)
  const [inspectorMode, setInspectorMode] = useState('split');

  // Map instance & references for 2-way sync
  const [mapInstance, setMapInstance] = useState(null);
  const markerLayersRef = useRef(new Map());
  const listContainerRef = useRef(null);

  const currentBasemap = BASEMAP_OPTIONS.find((b) => b.id === activeBasemap) || BASEMAP_OPTIONS[0];
  const defaultCenter = selectedLocation ? selectedLocation.coordinates : DEFAULT_CENTER;
  const defaultZoom = selectedLocation ? 15 : DEFAULT_ZOOM;
  const selectedArea = LOCATIONS_DATA.find((l) => l.id === selectedAreaId) || null;

  useEffect(() => {
    if (selectedLocation) setSelectedAreaId(selectedLocation.id || '');
  }, [selectedLocation]);

  useEffect(() => {
    Promise.all([getWilayah(), getTanam(), getStats()])
      .then(([wilayahData, tanamData, statsData]) => {
        setWilayah(wilayahData);
        setTanam(tanamData);
        setStats(statsData);
      })
      .catch((e) => setError(e.message));
  }, []);

  // Filter features based on search, tree class, and region
  const filteredFeatures = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const kunci = kunciCari(query);
    return (tanam?.features || []).filter((feature) => {
      const p = feature.properties;
      const matchesSearch =
        !query ||
        (kunci && kunciCari(kodeTitik(p)).includes(kunci)) ||
        [p.id, p.nama_peserta, p.jenis_pohon, p.lokasi_nama, p.lokasi_id].some((v) =>
          String(v ?? '').toLowerCase().includes(query)
        );
      const matchesType = filterJenis === 'Semua' || getTreeLabel(p.jenis_pohon) === filterJenis;
      const matchesArea =
        !selectedAreaId ||
        // Guo 1 dan Guo 2 dari Portal Tim termasuk kawasan Guo
        String(p.lokasi_id || '').toLowerCase() === String(selectedAreaId).toLowerCase() ||
        String(p.lokasi_id || '').toLowerCase().startsWith(`${String(selectedAreaId).toLowerCase()}-`) ||
        String(p.lokasi_nama || '').toLowerCase() === String(selectedArea?.name || '').toLowerCase();
      return matchesSearch && matchesType && matchesArea;
    });
  }, [filterJenis, searchTerm, selectedAreaId, selectedArea, tanam]);

  const filteredData = tanam ? { ...tanam, features: filteredFeatures } : null;
  const pointsLayerKey = `points-${selectedAreaId}-${filterJenis}-${searchTerm}`;

  // Jenis pohon yang ada di data, untuk filter dan legenda
  const treeTypes = useMemo(() => {
    const counts = new Map();
    for (const f of tanam?.features || []) {
      const label = getTreeLabel(f.properties.jenis_pohon);
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return [...counts.entries()]
      .map(([label, count]) => ({ label, count, color: getTreeColor(label) }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [tanam]);

  // Layer marker dibuat ulang saat filter berubah; ref menyimpan layer terbaru per id.
  // Layer lama yang sudah dilepas dari peta diabaikan lewat hasLayer().
  const getLiveLayer = (id) => {
    const layer = markerLayersRef.current.get(id);
    return layer && mapInstance?.hasLayer(layer) ? layer : null;
  };

  // Two-way Selection Handler: Synchronizes Map, Popup, and List
  const handleSelectPoint = (feature, { fly = true, openPopup = true } = {}) => {
    if (!feature) return;
    setSelectedFeature(feature);
    setSelectedRegion(null);

    // If currently in 'list' mode, automatically switch to 'split' so detail is instantly visible
    if (inspectorMode === 'list') {
      setInspectorMode('split');
    }

    const coords = feature.geometry?.coordinates; // [lng, lat]
    if (coords && mapInstance && fly) {
      mapInstance.flyTo([coords[1], coords[0]], 18, { duration: 1.2 });
    }

    if (openPopup) {
      setTimeout(() => {
        getLiveLayer(feature.properties.id)?.openPopup();
      }, fly ? 1250 : 0);
    }
  };

  // Tandai marker terpilih + lingkaran highlight berdenyut (bagian 10 panduan)
  useEffect(() => {
    if (!selectedFeature || !mapInstance) return undefined;
    const p = selectedFeature.properties;
    const layer = getLiveLayer(p.id);
    const coords = selectedFeature.geometry?.coordinates;
    if (!layer || !coords) return undefined;

    layer.setStyle(SELECTED_MARKER_STYLE);
    const highlight = L.circleMarker([coords[1], coords[0]], HIGHLIGHT_STYLE).addTo(mapInstance);
    layer.bringToFront();

    return () => {
      highlight.remove();
      layer.setStyle(markerStyle(p.jenis_pohon));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFeature, mapInstance, pointsLayerKey]);

  // Auto-scroll the Point List to keep active item in view without page scrolling
  useEffect(() => {
    if (selectedFeature && listContainerRef.current) {
      const activeEl = listContainerRef.current.querySelector(
        `[data-point-id="${selectedFeature.properties.id}"]`
      );
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [selectedFeature]);

  // Point Index for Next & Previous Stepping
  const currentPointIndex = useMemo(() => {
    if (!selectedFeature) return -1;
    return filteredFeatures.findIndex((f) => f.properties.id === selectedFeature.properties.id);
  }, [selectedFeature, filteredFeatures]);

  const handlePrevPoint = () => {
    if (currentPointIndex > 0) {
      handleSelectPoint(filteredFeatures[currentPointIndex - 1]);
    }
  };

  const handleNextPoint = () => {
    if (currentPointIndex >= 0 && currentPointIndex < filteredFeatures.length - 1) {
      handleSelectPoint(filteredFeatures[currentPointIndex + 1]);
    }
  };

  return (
    <main ref={rootRef} className="gp-motion ft-halaman">
      <div className="gp-wrap">

        {/* ── Header ── */}
        <header className="ft-halaman__kepala ft-reveal" style={{ marginBottom: 'clamp(32px, 4vw, 48px)' }}>
          <button type="button" onClick={onNavigateHome} className="gp-link">
            <span aria-hidden="true">←</span> Kembali ke Beranda
          </button>
          <div className="gp-head__rule">
            <p className="gp-label">WebGIS Festival Tanam Hulu</p>
            <p className="gp-label ft-status-data" title="Titik Tanam Pauh & Kuranji">Data WebGIS Terverifikasi</p>
          </div>
          <h1 className="gp-h2">Peta WebGIS Konservasi</h1>
          <p className="gp-body">
            Sistem Informasi Geografis pemantauan titik tanam pohon di Kecamatan Pauh &amp; Kuranji, Kota Padang.
            <span className="sr-only"> Titik Tanam Pauh &amp; Kuranji.</span>
          </p>
        </header>

        {/* ── Search & Filter Controls ── */}
        <div className="ft-filter ft-reveal">
          <div>
            <span className="gp-label" aria-hidden="true" style={{ display: 'block', marginBottom: 6 }}>Cari titik</span>
            <label className="ft-cari">
              <Search className="w-4 h-4" aria-hidden="true" />
              <input
                type="search"
                enterKeyHint="search"
                aria-label="Cari titik tanam"
                placeholder="Cari ID pohon, nama tim, daerah, atau jenis..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  // Enter: langsung tuju pohon yang cocok (ID persis didahulukan).
                  if (e.key !== 'Enter' || !filteredFeatures.length) return;
                  e.preventDefault();
                  const kunci = kunciCari(searchTerm);
                  const persis = filteredFeatures.find((f) => kunci && kunciCari(kodeTitik(f.properties)) === kunci);
                  handleSelectPoint(persis || filteredFeatures[0]);
                }}
              />
            </label>
          </div>

          {/* Area filter */}
          <label className="ft-field">
            <span className="gp-label">Kawasan</span>
            <select
              aria-label="Pilih daerah penempatan"
              value={selectedAreaId}
              onChange={(e) => setSelectedAreaId(e.target.value)}
            >
              <option value="">Semua Kawasan (Guo & Batu Busuak)</option>
              {LOCATIONS_DATA.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} — Kec. {loc.kecamatan}
                </option>
              ))}
            </select>
          </label>

          {/* Class filter */}
          <label className="ft-field">
            <span className="gp-label">Jenis pohon</span>
            <select
              aria-label="Pilih jenis pohon"
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value)}
            >
              <option value="Semua">Semua Jenis Pohon</option>
              {treeTypes.map((t) => (
                <option key={t.label} value={t.label}>
                  {t.label} ({t.count})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* ── Parameter GIS Titik Tanam ── */}
        <div className="ft-metrik ft-reveal">
          <div>
            <span className="gp-label">Titik Terfilter</span>
            <b className="tabular-nums">
              {filteredFeatures.length} <small>/ {stats?.total ?? 102}</small>
            </b>
          </div>
          <div>
            <span className="gp-label">Luas Wilayah</span>
            <b className="tabular-nums">{stats ? `${stats.luas_ha} ha` : '—'}</b>
          </div>
          <div>
            <span className="gp-label">Daerah Sasaran</span>
            <b>{selectedArea ? selectedArea.name : 'Semua (2 Kawasan)'}</b>
          </div>
          <div>
            <span className="gp-label">Jenis Pohon</span>
            <b>{filterJenis === 'Semua' ? `Semua (${treeTypes.length} jenis)` : filterJenis}</b>
          </div>
        </div>

        {/* ── Error Banner ── */}
        {error && (
          <p className="ft-galat" role="alert">
            {error}. Pastikan backend dan database aktif.
          </p>
        )}

        {/* ── Unified GIS Workspace: Map (Left) + Inspector (Right) ── */}
        <div className="ft-ruang">

          {/* Left: Interactive Leaflet Map */}
          <div className="ft-ruang__peta">
            <MapContainer
              center={defaultCenter}
              zoom={defaultZoom}
              scrollWheelZoom={true}
              className="w-full h-full"
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              maxBounds={MAX_BOUNDS}
              maxBoundsViscosity={0.9}
            >
              <MapController setMapInstance={setMapInstance} />

              <TileLayer
                key={activeBasemap}
                attribution={currentBasemap.attribution}
                url={currentBasemap.url}
                maxZoom={currentBasemap.maxZoom}
              />

              {wilayah && (
                <>
                  <GeoJSON
                    key={`wilayah-${selectedAreaId}`}
                    data={wilayah}
                    style={(feature) => {
                      // Poligon = batas kecamatan; sorot kecamatan tempat lokasi terpilih berada
                      const isMatch =
                        !selectedArea ||
                        String(feature.properties.kecamatan || '').toLowerCase() ===
                          String(selectedArea.kecamatan || '').toLowerCase();
                      return isMatch ? BOUNDARY_STYLE : BOUNDARY_DIM_STYLE;
                    }}
                    onEachFeature={(feature, layer) => {
                      const w = feature.properties;
                      layer.bindPopup(
                        `<div style="font-family: system-ui, sans-serif; min-width: 160px;">
                          <div style="font-weight: 800; font-size: 13px; color: #1B3226;">${escapeHtml(w.nama_wilayah)}</div>
                          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">Kota Padang</div>
                          <div style="font-size: 11px; color: #334155; margin-top: 4px;">Luas: <strong>${escapeHtml(Number(w.luas_ha).toLocaleString('id-ID'))} ha</strong></div>
                        </div>`,
                        { className: 'custom-webgis-popup' }
                      );
                      layer.on('click', () => {
                        setSelectedRegion(feature.properties);
                        setSelectedFeature(null);
                      });
                    }}
                  />
                  <FitBounds data={wilayah} hasSelectedLocation={Boolean(selectedArea)} />
                </>
              )}

              <FocusLocation location={selectedArea} />

              {filteredData && (
                <GeoJSON
                  key={pointsLayerKey}
                  data={filteredData}
                  pointToLayer={(feature, latlng) =>
                    L.circleMarker(latlng, markerStyle(feature.properties.jenis_pohon))
                  }
                  onEachFeature={(feature, layer) => {
                    const p = feature.properties;
                    markerLayersRef.current.set(p.id, layer);
                    layer.bindPopup(createPointPopupHtml(p), {
                      maxWidth: 270,
                      minWidth: 210,
                      className: 'custom-webgis-popup',
                      offset: [0, -8],
                    });
                    layer.on('click', () => {
                      handleSelectPoint(feature, { fly: false, openPopup: false });
                    });
                  }}
                />
              )}
            </MapContainer>

            {/* Basemap Switcher Controls (Google Maps Satelit / Jalan / Terrain) */}
            <div className="absolute top-3 right-3 z-20 flex items-center bg-white/95 backdrop-blur-sm p-1 rounded-xl shadow-md border border-gray-200">
              {BASEMAP_OPTIONS.map((bm) => (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => setActiveBasemap(bm.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeBasemap === bm.id
                      ? 'bg-[#1B3226] text-[#FEF400] shadow-xs'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  title={bm.attribution}
                >
                  <span>{bm.icon}</span>
                  <span className="hidden sm:inline">{bm.name}</span>
                </button>
              ))}
            </div>

            {/* Legend Overlay - safely docked in bottom-left with collapse toggle */}
            <div className="absolute left-3 bottom-3 z-20 bg-white/95 backdrop-blur-sm border border-[#e5e7eb] rounded-xl p-3 shadow-md max-w-[210px] transition-all">
              <div
                className="flex items-center justify-between gap-3 cursor-pointer select-none"
                onClick={() => setLegendOpen(!legendOpen)}
                title="Klik untuk menyembunyikan/menampilkan legenda"
              >
                <div className="text-[10px] uppercase font-bold tracking-wider text-[#6b7280]">
                  Legenda
                </div>
                <span className="text-[10px] text-gray-400 font-bold hover:text-gray-700">
                  {legendOpen ? '▼' : '▲'}
                </span>
              </div>
              {legendOpen && (
                <div className="space-y-1.5 pt-2 mt-1.5 border-t border-gray-100 animate-fade-in">
                  {treeTypes.map((t) => (
                    <div key={t.label} className="flex items-center gap-2 text-xs text-[#374151]">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: t.color, opacity: 0.9 }}
                      />
                      <span>{t.label}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 text-xs text-[#374151] pt-1">
                    <span
                      className="w-3 h-3 shrink-0 border-2"
                      style={{ borderColor: BOUNDARY_STYLE.color, backgroundColor: 'rgba(34,197,94,0.12)' }}
                    />
                    <span>Batas Wilayah</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Unified WebGIS Inspector Panel (Eye-Level Synchronized, No Page Scroll) */}
          <div className="ft-ruang__panel">

            {/* Inspector Top Bar: View Mode Controls */}
            <div className="p-3.5 border-b border-[#e5e7eb] flex items-center justify-between bg-gray-50/70 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                <h3 className="font-bold text-[#1B3226] text-sm truncate">
                  {selectedFeature
                    ? `Titik ${kodeTitik(selectedFeature.properties)}`
                    : selectedRegion
                    ? `Wilayah: ${selectedRegion.nama_wilayah}`
                    : `Titik Terdata (${filteredFeatures.length})`}
                </h3>
              </div>

              {/* Inspector View Toggles */}
              <div className="flex items-center gap-1 bg-white border border-gray-200 p-0.5 rounded-lg text-[11px]">
                <button
                  type="button"
                  onClick={() => setInspectorMode('split')}
                  className={`px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                    inspectorMode === 'split' ? 'bg-[#1B3226] text-[#FEF400]' : 'text-gray-600 hover:text-black'
                  }`}
                  title="Tampilan Terpadu (Detail & Daftar bersamaan)"
                >
                  Terpadu
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorMode('detail')}
                  disabled={!selectedFeature}
                  className={`px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    inspectorMode === 'detail' ? 'bg-[#1B3226] text-[#FEF400]' : 'text-gray-600 hover:text-black'
                  }`}
                  title="Fokus Foto & Detail Penuh"
                >
                  Detail
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorMode('list')}
                  className={`px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                    inspectorMode === 'list' ? 'bg-[#1B3226] text-[#FEF400]' : 'text-gray-600 hover:text-black'
                  }`}
                  title="Daftar Lengkap Semua Titik"
                >
                  Daftar
                </button>
              </div>
            </div>

            {/* Inspector Body */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

              {/* ── CARD: Selected Region Info (when a polygon is clicked) ── */}
              {selectedRegion && !selectedFeature && (
                <div className="p-4 border-b border-[#e5e7eb] bg-emerald-50/50 space-y-2.5 shrink-0 animate-fade-in">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C7457] block">
                        Batas Kecamatan
                      </span>
                      <h4 className="font-extrabold text-[#1B3226] text-base">
                        {selectedRegion.nama_wilayah}
                      </h4>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Kota Padang · Luas {Number(selectedRegion.luas_ha).toLocaleString('id-ID')} ha
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRegion(null)}
                      className="text-gray-400 hover:text-gray-700 p-1 rounded-md cursor-pointer"
                      title="Tutup informasi daerah"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {/* Lokasi tanam yang berada di kecamatan ini */}
                  <div className="flex flex-wrap gap-1.5">
                    {LOCATIONS_DATA.filter(
                      (l) => l.kecamatan.toLowerCase() === String(selectedRegion.kecamatan || '').toLowerCase()
                    ).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setSelectedAreaId(l.id)}
                        className="py-1.5 px-3 bg-[#1B3226] text-white hover:bg-[#5C7457] text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Filter className="w-3.5 h-3.5 text-[#FEF400]" />
                        {l.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── CARD: Selected Tree Point Detail (With Portrait Photos 3:4 & Attributes) ── */}
              {selectedFeature && inspectorMode !== 'list' && (
                <div
                  className={`p-4 border-b border-[#e5e7eb] bg-white space-y-3 shrink-0 animate-fade-in overflow-y-auto ${
                    inspectorMode === 'detail' ? 'flex-1' : 'max-h-[360px] lg:max-h-[380px]'
                  }`}
                >
                  {/* Point Header & Next/Prev Controls */}
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-gray-100">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-extrabold text-white shrink-0"
                          style={{ backgroundColor: getTreeColor(selectedFeature.properties.jenis_pohon) }}
                        >
                          {getTreeLabel(selectedFeature.properties.jenis_pohon)}
                        </span>
                        <span className="text-xs font-bold text-gray-500">
                          {kodeTitik(selectedFeature.properties)}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-[#1B3226] text-sm sm:text-base leading-snug truncate mt-0.5">
                        {selectedFeature.properties.nama_peserta}
                      </h4>
                    </div>

                    {/* Stepping controls (< prev | next >) + Close */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrevPoint}
                        disabled={currentPointIndex <= 0}
                        className="p-1 rounded-md border border-gray-200 hover:bg-gray-100 text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        title="Titik Sebelumnya"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-[10px] font-bold text-gray-400 px-1">
                        {currentPointIndex + 1}/{filteredFeatures.length}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextPoint}
                        disabled={currentPointIndex >= filteredFeatures.length - 1}
                        className="p-1 rounded-md border border-gray-200 hover:bg-gray-100 text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        title="Titik Selanjutnya"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedFeature(null)}
                        className="p-1 rounded-md hover:bg-rose-50 text-gray-400 hover:text-rose-600 cursor-pointer ml-1"
                        title="Tutup Detail"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Smart Adaptive Photos (Dynamically detects portrait/landscape & adjusts space) */}
                  <AdaptivePhotoPair
                    key={`photos-${selectedFeature.properties.id}`}
                    beforeUrl={selectedFeature.properties.foto_before_url}
                    afterUrl={selectedFeature.properties.foto_after_url}
                    inspectorMode={inspectorMode}
                    onZoomBefore={() => setPreviewModalPhoto(selectedFeature.properties.foto_before_url)}
                    onZoomAfter={() => setPreviewModalPhoto(selectedFeature.properties.foto_after_url)}
                  />

                  {/* Metadata Chips & Google Maps Link */}
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-gray-700 pt-1">
                    <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                      <span className="text-[9px] text-gray-400 font-bold block uppercase">Kawasan Hulu</span>
                      <span className="font-semibold text-[#1B3226] truncate block">
                        📍 {selectedFeature.properties.lokasi_nama}
                      </span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                      <span className="text-[9px] text-gray-400 font-bold block uppercase">Umur &amp; Estimasi</span>
                      <span className="font-semibold text-[#1B3226] block">
                        🌱 {selectedFeature.properties.umur_tanam_bulan} bln · ⏳ {selectedFeature.properties.jangka_hidup_tahun} thn
                      </span>
                    </div>
                    {(() => {
                      const akurasi = infoAkurasi(selectedFeature.properties.akurasi_gps_m);
                      return (
                        <div className="col-span-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
                          <span className="text-[9px] text-gray-400 font-bold block uppercase">Akurasi GPS saat dicatat</span>
                          <span className="font-semibold block" style={{ color: akurasi.warna }}>
                            {akurasi.teks}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* External Google Maps Link */}
                  {selectedFeature.geometry?.coordinates && (
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="font-mono text-gray-400 text-[10px]">
                        {selectedFeature.geometry.coordinates[1].toFixed(5)}, {selectedFeature.geometry.coordinates[0].toFixed(5)}
                      </span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${selectedFeature.geometry.coordinates[1]},${selectedFeature.geometry.coordinates[0]}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold hover:underline"
                        title="Buka titik koordinat di Google Maps Satelit"
                      >
                        <span>Satelit Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* ── LIST: All Tree Points (No 40 Limit, Synchronized Scroll) ── */}
              {inspectorMode !== 'detail' && (
                <div className="flex-1 flex flex-col min-h-0 bg-gray-50/40">
                  <div className="px-3.5 py-2 border-b border-[#e5e7eb] bg-white flex items-center justify-between text-xs shrink-0">
                    <span className="font-bold text-[#1B3226] flex items-center gap-1.5">
                      <Sprout className="w-3.5 h-3.5 text-[#5C7457]" />
                      Daftar Titik ({filteredFeatures.length})
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {selectedFeature ? 'Klik titik lain untuk berpindah' : 'Klik untuk inspeksi detail'}
                    </span>
                  </div>

                  <div
                    ref={listContainerRef}
                    className="flex-1 p-3 space-y-2 overflow-y-auto"
                  >
                    {filteredFeatures.length === 0 ? (
                      <div className="text-xs text-gray-400 py-12 text-center border border-dashed border-[#e5e7eb] rounded-xl bg-white">
                        Tidak ada titik tanam yang sesuai filter.
                      </div>
                    ) : (
                      filteredFeatures.map((feature) => {
                        const p = feature.properties;
                        const isSelected = selectedFeature?.properties?.id === p.id;
                        return (
                          <div
                            key={p.id}
                            data-point-id={p.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSelectPoint(feature)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') handleSelectPoint(feature);
                            }}
                            className={`p-2.5 rounded-xl border text-xs transition-all cursor-pointer group select-none ${
                              isSelected
                                ? 'bg-emerald-50/90 border-[#5C7457] ring-2 ring-[#5C7457]/30 shadow-xs'
                                : 'bg-white border-[#e5e7eb] hover:border-[#5C7457] hover:bg-emerald-50/20'
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold text-[#1B3226] mb-1">
                              <span className={`truncate pr-2 ${isSelected ? 'text-[#1B3226] font-extrabold' : 'group-hover:text-[#5C7457]'}`}>
                                {isSelected && <span className="mr-1">📍</span>}
                                {kodeTitik(p)} — {p.nama_peserta}
                              </span>
                              <span
                                className="text-[10px] px-2 py-0.5 rounded font-bold text-white shrink-0 shadow-2xs"
                                style={{ backgroundColor: getTreeColor(p.jenis_pohon) }}
                              >
                                {getTreeLabel(p.jenis_pohon)}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#6b7280] flex items-center justify-between">
                              <span className="truncate">Daerah: {p.lokasi_nama}</span>
                              <span className="shrink-0 font-medium">
                                {p.akurasi_gps_m == null ? 'Manual' : `±${p.akurasi_gps_m} m`} · {p.umur_tanam_bulan} bln
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

      </div>

      {/* MODAL: Fullsize Photo Viewer for WebGIS Point */}
      {previewModalPhoto && (
        <div
          onClick={() => setPreviewModalPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in cursor-zoom-out"
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={getAssetUrl(previewModalPhoto)}
              alt="Pratinjau Foto Titik Tanam"
              className="w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" fill="%231e293b"><rect width="600" height="800" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%2394a3b8">🌱 Foto Belum Dapat Dimuat</text></svg>';
              }}
            />
            <button
              onClick={() => setPreviewModalPhoto(null)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white font-bold flex items-center justify-center hover:bg-black cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

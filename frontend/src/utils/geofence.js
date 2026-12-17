/**
 * Geofencing & Spatial Guard Utility for Festival Tanam Hulu 2026
 * 
 * Mencegah kecolongan penginputan titik dari luar zona penanaman resmi
 * (misal: peserta mendaftarkan titik saat berada di kosan Cupak Tangah padahal memilih Batu Busuak).
 */

export const CONSERVATION_ZONES = {
  // Guo, Kelurahan Kuranji, Kecamatan Kuranji. Titik tengah SEMENTARA: SD Negeri 32 Kuranji di
  // Jalan Guo (-0.87936, 100.42284), karena batas lahan tanam belum didigitasi. Radiusnya sengaja lebar
  // supaya titik asli tidak ditandai di luar zona; ganti dengan koordinat lahan Guo 1/Guo 2 bila sudah ada.
  // Guo 1 dan Guo 2 di Portal Tim sama-sama memakai zona ini.
  guo: {
    id: 'guo',
    name: 'Guo, Kuranji',
    center: [-0.87936, 100.42284],
    polygon: null,
    radiusMeters: 3000,
    toleranceMeters: 600,
  },
  // Batu Busuak, Kelurahan Lambung Bukit, Kecamatan Pauh
  'batu-busuak': {
    id: 'batu-busuak',
    name: 'Batu Busuak, Lambung Bukit',
    center: [-0.9085, 100.4532],
    polygon: [
      [100.4480, -0.9140],
      [100.4580, -0.9140],
      [100.4580, -0.9030],
      [100.4480, -0.9030],
      [100.4480, -0.9140],
    ],
    radiusMeters: 650,
    toleranceMeters: 600, // Toleransi pinggiran sungai / tebing
  },
};

/** "guo-1" / "Guo 2" → zona "guo"; id yang tidak dikenal → Batu Busuak. */
export function findZone(zoneId) {
  const cleanId = String(zoneId || '').trim().toLowerCase().replace(/\s+/g, '-');
  return CONSERVATION_ZONES[cleanId] || CONSERVATION_ZONES[cleanId.replace(/-\d+$/, '')] || CONSERVATION_ZONES['batu-busuak'];
}

/**
 * Hitung jarak Haversine (meter) antara dua koordinat GPS
 */
export function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radius bumi dalam meter
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Format meter ke satuan pembacaan manusia (m / km)
 */
export function formatDistance(meters) {
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Uji Point-in-Polygon (Ray-Casting Algorithm)
 * point: [lng, lat]
 * vs: array of [lng, lat]
 */
export function isPointInPolygon(point, vs) {
  const x = point[0];
  const y = point[1];
  let inside = false;

  for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
    const xi = vs[i][0];
    const yi = vs[i][1];
    const xj = vs[j][0];
    const yj = vs[j][1];

    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Evaluasi validitas koordinat terhadap zona penanaman
 */
export function validatePointGeofence(latitude, longitude, zoneId = 'batu-busuak') {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  if (isNaN(lat) || isNaN(lng)) {
    return {
      isValid: false,
      status: 'invalid_coords',
      distanceMeters: null,
      distanceFormatted: '-',
      zoneName: zoneId,
      message: 'Koordinat GPS belum valid.',
    };
  }

  const zone = findZone(zoneId);

  // 1. Cek apakah titik persis di dalam polygon
  const inPolygon = zone.polygon ? isPointInPolygon([lng, lat], zone.polygon) : false;

  // 2. Hitung jarak ke titik tengah zona
  const distToCenter = calculateDistanceMeters(lat, lng, zone.center[0], zone.center[1]);

  // Perkiraan jarak ke tepi polygon terluar
  const distFromEdge = inPolygon ? 0 : Math.max(0, distToCenter - zone.radiusMeters);

  // Cari zona mana yang paling dekat jika berada di luar zona yang dipilih
  let nearestZone = null;
  let minDistance = Infinity;

  Object.values(CONSERVATION_ZONES).forEach((z) => {
    const d = calculateDistanceMeters(lat, lng, z.center[0], z.center[1]);
    if (d < minDistance) {
      minDistance = d;
      nearestZone = z;
    }
  });

  if (inPolygon || distFromEdge <= zone.toleranceMeters) {
    return {
      isValid: true,
      inPolygon,
      status: 'valid',
      distanceMeters: distFromEdge,
      distanceFormatted: formatDistance(distFromEdge),
      zoneName: zone.name,
      message: `Posisi valid di dalam / zona resmi ${zone.name}.`,
    };
  }

  if (distFromEdge <= 1200) {
    return {
      isValid: true,
      inPolygon: false,
      status: 'warning',
      distanceMeters: distFromEdge,
      distanceFormatted: formatDistance(distFromEdge),
      zoneName: zone.name,
      message: `Posisi berada di perbatasan luar zona ${zone.name} (~${formatDistance(distFromEdge)}).`,
    };
  }

  // Jauh di luar zona (> 1.2 km, seperti kosan di Cupak Tangah vs Batu Busuak)
  return {
    isValid: false,
    inPolygon: false,
    status: 'out_of_bounds',
    distanceMeters: distFromEdge,
    distanceFormatted: formatDistance(distFromEdge),
    zoneName: zone.name,
    nearestZoneName: nearestZone ? nearestZone.name : null,
    message: `Posisi Anda terdeteksi berjarak ${formatDistance(distFromEdge)} di luar zona ${zone.name}. Pastikan Anda berada langsung di lokasi penanaman saat merekam titik.`,
  };
}

/**
 * Backend Geofencing Guard
 * Menghitung jarak GPS titik tanam terhadap batas wilayah penanaman
 */

const CONSERVATION_ZONES = {
  // Guo, Kelurahan Kuranji, Kecamatan Kuranji. Titik tengah SEMENTARA: SD Negeri 32 Kuranji di
  // Jalan Guo (-0.87936, 100.42284), karena batas lahan tanam belum didigitasi. Radiusnya sengaja lebar
  // supaya titik asli tidak ditandai di luar zona; ganti dengan koordinat lahan Guo 1/Guo 2 bila sudah ada.
  // Guo 1 dan Guo 2 di Portal Tim sama-sama memakai zona ini.
  guo: {
    name: 'Guo, Kuranji',
    center: [-0.87936, 100.42284],
    radiusMeters: 3000,
  },
  // Batu Busuak, Kelurahan Lambung Bukit, Kecamatan Pauh
  'batu-busuak': {
    name: 'Batu Busuak, Lambung Bukit',
    center: [-0.9085, 100.4532],
    radiusMeters: 650,
  },
};

/** "guo-1" / "Guo 2" → zona "guo"; id yang tidak dikenal → Batu Busuak. */
function findZone(lokasiId) {
  const cleanId = String(lokasiId || '').trim().toLowerCase().replace(/\s+/g, '-');
  return CONSERVATION_ZONES[cleanId] || CONSERVATION_ZONES[cleanId.replace(/-\d+$/, '')] || CONSERVATION_ZONES['batu-busuak'];
}

function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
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

function checkGeofence(latitude, longitude, lokasiId) {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  const zone = findZone(lokasiId);

  const distToCenter = calculateDistanceMeters(lat, lng, zone.center[0], zone.center[1]);
  const distFromEdge = Math.max(0, distToCenter - zone.radiusMeters);

  const isOutOfZone = distFromEdge > 700;
  const distFormatted = distFromEdge < 1000 ? `${distFromEdge} m` : `${(distFromEdge / 1000).toFixed(1)} km`;

  return {
    isOutOfZone,
    distFromEdge,
    distFormatted,
    zoneName: zone.name,
  };
}

module.exports = {
  checkGeofence,
  calculateDistanceMeters,
  CONSERVATION_ZONES,
};

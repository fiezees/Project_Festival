# Data Spasial

## `batas_kecamatan.geojson`

Batas administratif **Kecamatan Pauh** dan **Kecamatan Kuranji**, Kota Padang. Data ini ditampilkan sebagai poligon wilayah di Peta WebGIS (tabel `batas_wilayah`).

| Kecamatan | Kode BPS | Luas | Jumlah titik batas |
|---|---|---|---|
| Kuranji | ID1371090 | 5.156,93 ha | 739 |
| Pauh | ID1371100 | 16.081,68 ha | 900 |

- **Sumber:** Badan Pusat Statistik (BPS), dipublikasikan oleh OCHA sebagai *Common Operational Dataset – Administrative Boundaries (COD-AB) Indonesia*: https://data.humdata.org/dataset/cod-ab-idn
- **Lisensi:** Creative Commons Attribution for Intergovernmental Organisations (CC BY-IGO). Wajib mencantumkan sumber di atas saat data dipakai atau ditampilkan.
- **Berlaku sejak:** 2020-04-01 (versi batas BPS di dataset). Diunduh 2026-12-06 dari berkas `idn_admin3.geojson`.
- **Sistem koordinat:** WGS84 (EPSG:4326), urutan `[longitude, latitude]`. Koordinat dibulatkan ke 6 desimal (±0,1 m).
- **Luas** diambil dari atribut `area_sqkm` resmi pada dataset (dikonversi ke hektare).

### Cara data dimuat

Saat backend start, `init_db.js` membaca berkas ini dan mengisi tabel `batas_wilayah` jika tabel masih kosong, atau jika isinya hanya 4 kotak placeholder lama (Batu Busuak, Lambung Bukit, Gunung Nago, Gunung Sarik). Data wilayah yang sudah diganti manual tidak akan ditimpa.

### Catatan

Poligon ini adalah **batas kecamatan**, bukan batas area tanam. Batas area tanam di kedua kawasan (Guo di Kuranji dan Batu Busuak di Pauh) tidak tersedia di data publik dan perlu didigitasi sendiri (QGIS/geojson.io di atas citra satelit, atau tracking GPS di lapangan). Geofence Portal Tim tetap memakai radius dari titik pusat tiap lokasi tanam (`utils/geofence.js`).

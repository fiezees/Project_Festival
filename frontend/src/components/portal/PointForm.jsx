import React from 'react';
import { Camera, Images, LocateFixed, X } from 'lucide-react';
import PortalDialog from './PortalDialog';
import useGps from './useGps';
import PanduanLokasi from './PanduanLokasi';
import { infoPerangkat } from './perangkat';
import { LOKASI_OPTIONS, jenisTanaman, pointLabel } from './portalUtils';

function PhotoField({ kind, title, note, preview, stats, optimizing, onFile, onClear }) {
  const inputId = `foto-${kind}`;
  return (
    <div className="pt-photo">
      <p className="pt-photo__label"><strong>{title}</strong> {note}</p>
      {optimizing ? (
        <div className="pt-photo__frame pt-photo__frame--busy" role="status">Mengompresi foto…</div>
      ) : preview ? (
        <div className="pt-photo__frame"><img src={preview} alt={`Pratinjau foto ${title}`} /></div>
      ) : (
        <div className="pt-photo__frame pt-photo__frame--pick">
          {/* `capture` membuka kamera langsung; tanpa `capture` HP membuka galeri/berkas. */}
          <div className="pt-pick pt-pick--camera">
            <input id={`${inputId}-kamera`} type="file" accept="image/*" capture="environment" onChange={onFile} />
            <label htmlFor={`${inputId}-kamera`}>
              <Camera aria-hidden="true" />
              Kamera<span className="pt-sr"> untuk foto {title}</span>
            </label>
          </div>
          <div className="pt-pick">
            <input id={inputId} type="file" accept="image/*,.heic,.heif" onChange={onFile} />
            <label htmlFor={inputId}>
              <Images aria-hidden="true" />
              <span className="pt-pick__touch">Galeri</span>
              <span className="pt-pick__mouse">Pilih foto</span>
              <span className="pt-sr"> untuk foto {title}</span>
            </label>
          </div>
        </div>
      )}
      {preview && !optimizing && (
        <div className="pt-photo__foot">
          <span>{stats ? `${stats.originalSize} menjadi ${stats.compressedSize}` : 'Foto tersimpan'}</span>
          <button type="button" className="pt-textbtn" onClick={onClear} aria-label={`Hapus foto ${title}`}>Hapus</button>
        </div>
      )}
    </div>
  );
}

function GeofenceNotice({ check, override, onOverride }) {
  const headline = {
    valid: `Di dalam zona ${check.zoneName}`,
    warning: `Di perbatasan zona, sekitar ${check.distanceFormatted}`,
    out_of_bounds: `Di luar zona ${check.zoneName}, ${check.distanceFormatted}`,
  }[check.status];

  return (
    <div className={`pt-geo pt-geo--${check.status}`} role="status">
      <strong>{headline}</strong>
      <p>
        {check.status === 'out_of_bounds'
          ? 'Pastikan Anda merekam titik saat berada langsung di lokasi penanaman.'
          : check.message}
      </p>
      {check.status === 'out_of_bounds' && (
        <label className="pt-check">
          <input type="checkbox" checked={override} onChange={(e) => onOverride(e.target.checked)} />
          <span>Titik ini area tanam khusus yang sudah dikoordinasikan dengan panitia.</span>
        </label>
      )}
    </div>
  );
}

function GpsReader({ gps, akurasi }) {
  if (gps.membaca) {
    const keterangan = gps.akurasi == null
      ? `${gps.detik} detik. Tanpa sinyal, bacaan pertama bisa perlu satu sampai tiga menit.`
      : gps.sisaRata != null
        ? `Tetap diam di samping pohon. Merata-rata ${gps.jumlah} bacaan, ${gps.sisaRata} detik lagi.`
        : `Masih membaik, ${gps.jumlah} bacaan. Tetap diam di samping pohon.`;
    return (
      <div className="pt-gps" role="status">
        <p>
          <strong>{gps.akurasi == null ? 'Mencari satelit…' : `Akurasi ±${gps.akurasi} m`}</strong>{' '}
          {keterangan}
        </p>
        <button type="button" className="pt-btn" onClick={gps.berhenti}>
          {gps.akurasi == null ? 'Batal' : 'Pakai titik ini'}
        </button>
      </div>
    );
  }
  if (gps.masalah) {
    return <PanduanLokasi kode={gps.masalah} onCobaLagi={gps.mulai} />;
  }
  const inApp = akurasi == null && infoPerangkat()?.inApp;
  return (
    <>
      {inApp && <PanduanLokasi kode="in-app" peran="status" />}
      <button type="button" className="pt-btn pt-btn--wide" onClick={gps.mulai}>
        <LocateFixed aria-hidden="true" />
        {akurasi == null ? 'Ambil lokasi saya' : 'Ukur ulang lokasi'}
      </button>
      {akurasi != null && (
        <p className="pt-hint">
          Akurasi GPS ±{akurasi} m{gps.jumlah > 1 && `, rata-rata dari ${gps.jumlah} bacaan`}.
          {akurasi > 10 && akurasi <= 100 && ' Masih longgar. Tunggu sebentar di samping pohon, lalu ukur ulang.'}
        </p>
      )}
      {akurasi > 100 && <PanduanLokasi kode="kasar" akurasi={akurasi} peran="status" />}
    </>
  );
}

export default function PointForm({
  editingPoint, formData, setFormData, locationOptions, speciesOptions, kawasanAkun,
  onSubmit, onClose, isDirty, isSubmitting, error,
  akurasi, onKoordinat, geofence, before, after,
}) {
  const set = (patch) => setFormData((prev) => ({ ...prev, ...patch }));
  const code = editingPoint ? pointLabel(editingPoint) : '';
  const lokal = Boolean(editingPoint?.lokal);
  const jenis = jenisTanaman(formData.jenis_pohon);
  const gps = useGps(({ akurasi: meter, ...koordinat }) => onKoordinat(koordinat, meter));
  const isiManual = (patch) => {
    gps.berhenti();
    onKoordinat(patch, null);
  };

  return (
    <PortalDialog
      className="pt-sheet pt-sheet--form"
      label={editingPoint ? `Edit titik ${code}` : 'Catat titik tanam'}
      onClose={onClose}
      canDismiss={!isDirty && !isSubmitting}
    >
      <div className="pt-sheet__head">
        <h2>{editingPoint ? <>Edit titik <span className="pt-code">{code}</span></> : 'Catat titik tanam'}</h2>
        <button type="button" className="pt-iconbtn" onClick={onClose} disabled={isSubmitting} aria-label="Tutup"><X /></button>
      </div>

      <form className="pt-form" onSubmit={onSubmit}>
        <div className="pt-sheet__body">
          {editingPoint && !lokal && (
            <p className="pt-note">
              Perubahan langsung tampil di peta setelah disimpan.
            </p>
          )}

          <fieldset>
            <legend>ID pohon</legend>
            <div className="pt-field">
              <label htmlFor="titik-kode">ID di kartu laminasi</label>
              <input
                id="titik-kode"
                className="pt-input-kode"
                type="text"
                required
                maxLength={40}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="Tulis sesuai kartu laminasi"
                value={formData.kode_pohon}
                onChange={(e) => set({ kode_pohon: e.target.value })}
              />
            </div>
            <p className="pt-hint">
              Salin persis ID yang tertulis di kartu laminasi pohon ini. ID ini dipakai untuk mencari pohon di peta
              dan saat mengunggah foto After nanti.
            </p>
          </fieldset>

          <fieldset>
            <legend>Koordinat</legend>
            <GpsReader gps={gps} akurasi={akurasi} />
            <div className="pt-cols">
              <div className="pt-field">
                <label htmlFor="titik-lat">Latitude</label>
                <input id="titik-lat" type="text" required placeholder="-0.908500" value={formData.latitude} onChange={(e) => isiManual({ latitude: e.target.value })} />
              </div>
              <div className="pt-field">
                <label htmlFor="titik-lng">Longitude</label>
                <input id="titik-lng" type="text" required placeholder="100.453200" value={formData.longitude} onChange={(e) => isiManual({ longitude: e.target.value })} />
              </div>
            </div>
            {geofence.check && (
              <GeofenceNotice check={geofence.check} override={geofence.override} onOverride={geofence.onOverride} />
            )}
          </fieldset>

          <fieldset>
            <legend>Tanaman</legend>
            <div className="pt-field">
              <label htmlFor="titik-jenis">Jenis tanaman</label>
              <select
                id="titik-jenis"
                value={formData.jenis_pohon}
                onChange={(e) => {
                  const pilihan = jenisTanaman(e.target.value);
                  set({ jenis_pohon: e.target.value, ...(pilihan && { jangka_hidup_tahun: pilihan.hidup }) });
                }}
              >
                {speciesOptions.map((tree) => <option key={tree} value={tree}>{tree}</option>)}
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="titik-zona">Zona penanaman</label>
              <select
                id="titik-zona"
                value={formData.lokasi_id}
                onChange={(e) => {
                  const sel = LOKASI_OPTIONS.find((o) => o.id === e.target.value);
                  set({ lokasi_id: e.target.value, lokasi_nama: sel ? sel.nama : e.target.value });
                }}
              >
                {locationOptions.map((loc) => <option key={loc.id} value={loc.id}>{loc.nama}</option>)}
              </select>
              {kawasanAkun && (
                <p className="pt-hint">
                  {formData.lokasi_id === kawasanAkun.id
                    ? 'Terisi otomatis sesuai kawasan akun Anda.'
                    : `Berbeda dari kawasan akun Anda (${kawasanAkun.nama}).`}
                </p>
              )}
            </div>
            <div className="pt-cols">
              <div className="pt-field">
                <label htmlFor="titik-umur">Umur tanam (bulan)</label>
                <input id="titik-umur" type="number" min="0" max="120" value={formData.umur_tanam_bulan} onChange={(e) => set({ umur_tanam_bulan: e.target.value })} />
              </div>
              <div className="pt-field">
                <span className="pt-field__label" id="titik-hidup-label">Estimasi hidup</span>
                <output className="pt-auto" aria-labelledby="titik-hidup-label">
                  ±{jenis ? jenis.hidup : formData.jangka_hidup_tahun} tahun
                </output>
              </div>
            </div>
            <p className="pt-hint">{jenis ? `Terisi otomatis. ${jenis.dasar}` : 'Jenis lama: estimasi hidup mengikuti data tersimpan.'}</p>
          </fieldset>

          <fieldset>
            <legend>Foto</legend>
            <p className="pt-hint">Unggah minimal salah satu. Foto After bisa menyusul setelah 6 bulan.</p>
            <div className="pt-cols">
              <PhotoField kind="before" title="Before" note="saat ditanam" {...before} />
              <PhotoField kind="after" title="After" note="setelah 6 bulan" {...after} />
            </div>
          </fieldset>
        </div>

        <div className="pt-sheet__foot">
          {error && <p className="pt-error" role="alert">{error}</p>}
          <div className="pt-actions">
            <button type="button" className="pt-btn" onClick={onClose} disabled={isSubmitting}>Batal</button>
            <button type="submit" className="pt-btn pt-btn--solid" disabled={isSubmitting || before.optimizing || after.optimizing}>
              {isSubmitting ? 'Menyimpan…' : !editingPoint ? 'Simpan titik tanam' : lokal ? 'Simpan perubahan' : 'Simpan dan ajukan ulang'}
            </button>
          </div>
        </div>
      </form>
    </PortalDialog>
  );
}

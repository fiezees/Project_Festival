/*
 * Mengenali HP dan browser, lalu memberi panduan bila lokasi tidak bisa dibaca.
 * Dipakai Portal Tim dan halaman Cek HP (/cek-hp.html).
 *
 * Sengaja ditulis dengan JavaScript lama (ES5, tanpa proses build) supaya tetap jalan di
 * browser yang terlalu lama untuk membuka situs utama: justru HP seperti itu yang paling
 * perlu diberi tahu apa yang harus diperbaiki.
 */
(function (w) {
  'use strict';

  var ua = navigator.userAgent || '';
  var PLAY = 'https://play.google.com/store/apps/details?id=';
  var APLIKASI = {
    chrome: { id: 'com.android.chrome', nama: 'Chrome', minimal: 111 },
    samsung: { id: 'com.sec.android.app.sbrowser', nama: 'Samsung Internet', minimal: 22 },
    firefox: { id: 'org.mozilla.firefox', nama: 'Firefox', minimal: 128 }
  };
  // Situs dibangun untuk browser rilis 2023 ke atas (Chrome 111, Safari 16.4).
  var MINIMAL_CHROMIUM = 111;
  var MINIMAL_IOS = [16, 4];

  function cari(re) {
    return ua.match(re);
  }

  function modeAplikasi() {
    return navigator.standalone === true ||
      (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches);
  }

  var cacheInfo = null;

  function kenali() {
    if (cacheInfo) return cacheInfo;
    var m;
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var android = !ios && /Android/i.test(ua);
    var iosVersi = null;
    if (ios) {
      m = cari(/OS (\d+)[_.](\d+)/) || cari(/Version\/(\d+)\.(\d+)/);
      if (m) iosVersi = [parseInt(m[1], 10), parseInt(m[2], 10)];
    }

    var browser = 'lain';
    var versi = null;
    if ((m = cari(/SamsungBrowser\/(\d+)/))) {
      browser = 'samsung';
      versi = parseInt(m[1], 10);
    } else if (ios) {
      browser = /CriOS/.test(ua) ? 'chrome' : /FxiOS/.test(ua) ? 'firefox' : /EdgiOS|OPiOS/.test(ua) ? 'lain' : 'safari';
    } else if ((m = cari(/Firefox\/(\d+)/))) {
      browser = 'firefox';
      versi = parseInt(m[1], 10);
    } else if ((m = cari(/Chrome\/(\d+)/))) {
      versi = parseInt(m[1], 10);
      // Edge, Opera, Mi Browser, UC, dll. memakai mesin Chrome tetapi diperbarui terpisah.
      browser = /Edg|OPR|OPT\/|Opera|YaBrowser|UCBrowser|MiuiBrowser|HeyTapBrowser|VivoBrowser|; wv\)/.test(ua) ? 'lain' : 'chrome';
    }

    var inApp = !modeAplikasi() && (
      /FBAN|FBAV|FB_IAB|Instagram|Line\/|musical_ly|BytedanceWebview|TikTok|Snapchat|Twitter|GSA\//.test(ua) ||
      (android && /; wv\)/.test(ua)) ||
      (ios && !/Safari\//.test(ua))
    );

    var lama = false;
    if (ios) {
      lama = !!iosVersi && (iosVersi[0] < MINIMAL_IOS[0] || (iosVersi[0] === MINIMAL_IOS[0] && iosVersi[1] < MINIMAL_IOS[1]));
    } else if (APLIKASI[browser] && versi) {
      lama = versi < APLIKASI[browser].minimal;
    } else if (versi) {
      lama = versi < MINIMAL_CHROMIUM;
    }

    var nama;
    if (inApp) nama = 'Browser di dalam aplikasi lain';
    else if (ios) nama = ({ chrome: 'Chrome', firefox: 'Firefox', safari: 'Safari', lain: 'Browser' })[browser];
    else if (APLIKASI[browser]) nama = APLIKASI[browser].nama + (versi ? ' ' + versi : '');
    else nama = 'Browser lain' + (versi ? ' (mesin Chrome ' + versi + ')' : '');

    var sistem = ios ? 'iOS' + (iosVersi ? ' ' + iosVersi.join('.') : '') : android ? 'Android' : 'Komputer';

    cacheInfo = {
      android: android,
      ios: ios,
      inApp: inApp,
      browser: browser,
      versi: versi,
      iosVersi: iosVersi ? iosVersi.join('.') : null,
      lama: lama,
      nama: nama,
      sistem: sistem,
      geolokasi: 'geolocation' in navigator
    };
    return cacheInfo;
  }

  function alamatChrome() {
    var l = w.location;
    return 'intent://' + l.host + l.pathname + l.search + l.hash +
      '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' +
      encodeURIComponent(PLAY + APLIKASI.chrome.id) + ';end';
  }

  function tombolPerbarui(info) {
    if (!info.android) return null;
    var app = APLIKASI[info.browser] || APLIKASI.chrome;
    var label = APLIKASI[info.browser] ? 'Update ' + app.nama : 'Pasang Chrome';
    return { label: label, href: PLAY + app.id };
  }

  function namaBrowserIos(info) {
    return info.browser === 'safari' ? 'Situs Web Safari' : info.browser === 'chrome' ? 'Chrome' : 'browser ini';
  }

  function namaAplikasiAndroid(info) {
    return APLIKASI[info.browser] ? APLIKASI[info.browser].nama : 'browser ini';
  }

  /**
   * Panduan untuk satu masalah. Hasil: { judul, isi, langkah: [], tombol: [{ label, href } | { label, salin }] }.
   * kode: lama | in-app | izin-situs | lokasi-mati | tanpa-satelit | kasar | tidak-didukung
   */
  function panduan(kode, opsi) {
    var info = kenali();
    var akurasi = opsi && opsi.akurasi;
    var salinLink = { label: 'Salin link', salin: w.location.href };
    var p = { judul: '', isi: '', langkah: [], tombol: [] };

    if (kode === 'lama') {
      if (info.ios) {
        p.judul = 'iPhone ini perlu diperbarui';
        p.isi = (info.iosVersi ? 'iOS ' + info.iosVersi : 'Versi iOS ini') + ' belum didukung halaman User. Perlu iOS 16.4 ke atas.';
        p.langkah = [
          'Buka Pengaturan › Umum › Pembaruan Perangkat Lunak, lalu pasang pembaruannya.',
          'Bila iPhone tidak bisa diperbarui lagi, catat titik dengan HP lain atau Garmin.'
        ];
      } else if (info.android) {
        var app = APLIKASI[info.browser];
        p.judul = 'Browser di HP ini versi lama';
        p.isi = app
          ? info.nama + ' belum didukung halaman User. Perlu ' + app.nama + ' ' + app.minimal + ' ke atas.'
          : 'Browser ini belum didukung halaman User. Pakai Chrome versi terbaru.';
        p.langkah = [
          'Tekan tombol di bawah, lalu tekan Update (atau Pasang) di Play Store.',
          'Setelah selesai, buka lagi galapagos.id/portal-tim' + (app ? '.' : ' di Chrome.')
        ];
        p.tombol.push(tombolPerbarui(info));
      } else {
        p.judul = 'Browser versi lama';
        p.isi = 'Perbarui browser ke versi terbaru, atau pakai Chrome terbaru.';
      }
    } else if (kode === 'in-app') {
      p.judul = 'Halaman ini terbuka di dalam aplikasi lain';
      p.isi = 'Browser bawaan aplikasi seperti Instagram atau Facebook sering memblokir lokasi. Buka halaman ini di ' +
        (info.ios ? 'Safari' : 'Chrome') + '.';
      if (info.ios) {
        p.langkah = [
          'Tekan ikon ⋯ atau ikon kompas di pojok layar, lalu pilih Buka di Safari.',
          'Atau tekan Salin link, buka Safari, lalu tempel di kolom alamat.'
        ];
      } else {
        p.langkah = [
          'Tekan Buka di Chrome.',
          'Bila tidak terjadi apa-apa, tekan ⋮ di pojok kanan atas, lalu pilih Buka di browser atau Buka di Chrome.'
        ];
        p.tombol.push({ label: 'Buka di Chrome', href: alamatChrome() });
      }
      p.tombol.push(salinLink);
    } else if (kode === 'izin-situs') {
      p.judul = 'Izin lokasi untuk galapagos.id diblokir';
      p.isi = 'Setelah diblokir, situs tidak bisa meminta izin lagi. Buka blokirnya sendiri:';
      if (info.ios) {
        p.langkah = info.browser === 'safari'
          ? [
            'Tekan ikon aA di kolom alamat, pilih Pengaturan Situs Web › Lokasi › Izinkan.',
            'Bila pilihan itu tidak ada: Pengaturan › Safari › Lokasi › Izinkan (di iOS 18 ke atas: Pengaturan › Aplikasi › Safari).',
            'Kembali ke sini, lalu tekan Coba lagi.'
          ]
          : [
            'Buka Pengaturan, cari ' + namaBrowserIos(info) + ', lalu atur Lokasi menjadi Saat Menggunakan App.',
            'Kembali ke sini, lalu tekan Coba lagi.'
          ];
      } else if (info.android) {
        p.langkah = [
          'Tekan ikon di sebelah kiri alamat web (ikon gembok atau ikon setelan).',
          'Pilih Izin atau Setelan situs › Lokasi › Izinkan.',
          'Tekan Coba lagi. Bila belum berhasil, muat ulang halaman.'
        ];
      } else {
        p.langkah = [
          'Klik ikon di sebelah kiri alamat web, lalu ubah izin Lokasi menjadi Izinkan.',
          'Klik Coba lagi.'
        ];
      }
    } else if (kode === 'lokasi-mati') {
      p.judul = 'HP tidak memberi lokasi';
      p.isi = 'Biasanya karena Lokasi (GPS) di HP mati, atau browser belum diizinkan memakai lokasi.';
      if (info.ios) {
        p.langkah = [
          'Buka Pengaturan › Privasi & Keamanan › Layanan Lokasi, lalu nyalakan.',
          'Di daftar yang sama, buka ' + namaBrowserIos(info) + ', pilih Saat Menggunakan App, dan nyalakan Lokasi Akurat.',
          'Kembali ke sini, lalu tekan Coba lagi.'
        ];
      } else if (info.android) {
        p.langkah = [
          'Tarik layar dari atas ke bawah, lalu tekan ikon Lokasi sampai menyala.',
          'Bila sudah menyala: buka Pengaturan › Aplikasi › ' + namaAplikasiAndroid(info) +
            ' › Izin › Lokasi, lalu pilih Izinkan hanya saat aplikasi digunakan.',
          'Kembali ke sini, lalu tekan Coba lagi.'
        ];
      } else {
        p.langkah = [
          'Nyalakan lokasi di pengaturan perangkat, lalu izinkan browser memakai lokasi.',
          'Klik Coba lagi.'
        ];
      }
    } else if (kode === 'tanpa-satelit') {
      p.judul = 'GPS belum menangkap satelit';
      p.langkah = [
        'Pindah ke tempat terbuka, jauh dari atap dan tajuk pohon yang rapat.',
        'Tekan Coba lagi, lalu tunggu. Tanpa sinyal internet, bacaan pertama bisa perlu sampai 3 menit.'
      ];
      if (info.android) p.langkah.push('Pastikan Lokasi di HP menyala (tarik layar dari atas, ikon Lokasi).');
    } else if (kode === 'kasar') {
      p.judul = 'Lokasi kurang teliti' + (akurasi ? ' (±' + akurasi + ' m)' : '');
      p.isi = 'HP sedang memakai perkiraan dari jaringan, bukan dari satelit.';
      if (info.ios) {
        p.langkah = [
          'Buka Pengaturan › Privasi & Keamanan › Layanan Lokasi › ' + namaBrowserIos(info) + ', lalu nyalakan Lokasi Akurat.',
          'Ukur ulang di tempat terbuka.'
        ];
      } else if (info.android) {
        p.langkah = [
          'Buka Pengaturan › Lokasi › Layanan lokasi › Akurasi Lokasi Google, lalu nyalakan. Di sebagian HP pilihannya bernama mode Akurasi tinggi.',
          'Matikan mode hemat baterai.',
          'Ukur ulang di tempat terbuka.'
        ];
      } else {
        p.langkah = ['Laptop dan komputer tidak punya GPS. Catat titik memakai HP.'];
      }
    } else {
      p.judul = 'Browser ini tidak bisa membaca lokasi';
      p.langkah = [
        'Buka portal di Chrome (Android) atau Safari (iPhone) versi terbaru.',
        'Bila tetap tidak bisa, HP ini mungkin tidak punya GPS. Catat koordinat dengan Garmin, lalu isi manual di kolom latitude dan longitude.'
      ];
      if (info.android) p.tombol.push({ label: 'Pasang Chrome', href: PLAY + APLIKASI.chrome.id });
    }

    p.tombol = p.tombol.filter(Boolean);
    // Halaman Cek HP memakai tombol "Cek ulang", bukan "Coba lagi".
    if (opsi && opsi.ulang) {
      for (var i = 0; i < p.langkah.length; i++) p.langkah[i] = p.langkah[i].replace(/Coba lagi/g, opsi.ulang);
    }
    return p;
  }

  /** Salin teks. Browser di dalam aplikasi sering menolak clipboard modern, jadi ada cara lama. */
  function salin(teks, selesai) {
    function caraLama() {
      var area = document.createElement('textarea');
      area.value = teks;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var berhasil = false;
      try { berhasil = document.execCommand('copy'); } catch (e) { berhasil = false; }
      document.body.removeChild(area);
      selesai(berhasil);
    }
    if (navigator.clipboard && w.isSecureContext) {
      navigator.clipboard.writeText(teks).then(function () { selesai(true); }, caraLama);
    } else {
      caraLama();
    }
  }

  /**
   * Situs utama: bila browser terlalu lama, beri tahu dengan tombol update, dan jangan biarkan
   * layar putih kosong bila aplikasinya gagal jalan.
   */
  function jagaSitus() {
    var root = document.getElementById('root');
    if (!root) return;
    var info = kenali();
    var galat = false;
    w.addEventListener('error', function () { galat = true; });

    function kotak(isiHtml) {
      var el = document.createElement('div');
      el.setAttribute('role', 'alert');
      el.style.cssText = 'background:#FAF2DC;color:#063F35;border-bottom:3px solid #F4B91F;padding:14px 16px;' +
        'font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;';
      el.innerHTML = isiHtml;
      return el;
    }

    function tautan(t) {
      return '<a href="' + t.href + '" style="display:inline-block;margin:10px 12px 0 0;padding:9px 14px;' +
        'background:#063F35;color:#F7F5EF;font-weight:600;text-decoration:none">' + t.label + '</a>';
    }

    function isiPanduan() {
      var p = panduan('lama');
      var html = '<strong style="display:block;font-size:16px">' + p.judul + '</strong>' + p.isi;
      if (p.langkah.length) {
        html += '<ol style="margin:6px 0 0 20px;padding:0;list-style:decimal">';
        for (var j = 0; j < p.langkah.length; j++) html += '<li style="margin-top:3px">' + p.langkah[j] + '</li>';
        html += '</ol>';
      }
      for (var i = 0; i < p.tombol.length; i++) html += tautan(p.tombol[i]);
      return html + tautan({ label: 'Cek HP', href: '/cek-hp.html' });
    }

    var banner = null;
    if (info.lama) {
      banner = kotak(isiPanduan() +
        '<button type="button" style="margin:10px 0 0;padding:9px 14px;border:1px solid #063F35;background:transparent;' +
        'color:#063F35;font:inherit;cursor:pointer">Tutup</button>');
      banner.querySelector('button').onclick = function () { banner.parentNode.removeChild(banner); };
      document.body.insertBefore(banner, document.body.firstChild);
    }

    setTimeout(function () {
      if (root.childNodes.length > 0 || !(info.lama || galat)) return;
      if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
      var halaman = kotak(
        '<strong style="display:block;font-size:20px;margin-bottom:6px">Situs tidak bisa dibuka di browser ini</strong>' +
        (info.lama ? isiPanduan() : 'Coba muat ulang halaman, atau periksa HP Anda.' + tautan({ label: 'Cek HP', href: '/cek-hp.html' }))
      );
      halaman.style.borderBottom = '0';
      halaman.style.minHeight = '100vh';
      halaman.style.padding = '32px 20px';
      document.body.insertBefore(halaman, document.body.firstChild);
    }, 8000);
  }

  w.FTHPerangkat = { kenali: kenali, panduan: panduan, salin: salin };
  jagaSitus();
})(window);

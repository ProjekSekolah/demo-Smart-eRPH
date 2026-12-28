/* SMART eRPH - laman demo: penukar tema dan cadangan perkara untuk dicuba (dimuat selepas api.js, sebelum app.js). */
(function () {
  'use strict';
  var D = window.ERPH_DEMO, esc = UI.esc;

  function lukisTema() {
    document.querySelectorAll('.pilih-tema').forEach(function (el) {
      el.innerHTML = Object.keys(D.TEMA).map(function (k) {
        var t = D.TEMA[k];
        return '<button type="button" data-tema="' + k + '" aria-pressed="' + (k === D.tema) + '" title="Tema ' + esc(t.nama) + '"><i style="background:linear-gradient(90deg,' + t.warna[0] + ' 0 34%,' + t.warna[1] + ' 34% 67%,' + t.warna[2] + ' 67%)"></i><span>' + esc(t.nama) + '</span></button>';
      }).join('');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tema]'); if (!b) return;
    D.guna(b.dataset.tema); lukisTema();
  });

  var CUBA = {
    guru: [
      ['#/rph', 'Lengkapkan draf dan hantar', 'Buka RPH berstatus Draf, isi objektif dan aktiviti, simpan, kemudian tekan Hantar Minggu Ini.'],
      ['#/rph', 'Jana RPH daripada jadual', 'Tekan Jana dari Jadual. Draf kosong bagi setiap kelas minggu ini terus tersedia.'],
      ['#/pbd', 'Isi tahap penguasaan murid', 'Pilih satu RPH dan tekan TP1 hingga TP6 bagi setiap murid.'],
      ['#/minggu', 'Lihat RPH seminggu', 'Semua RPH minggu itu dalam satu dokumen yang boleh dicetak.']
    ],
    penyelia: [
      ['#/pengesahan', 'Sahkan RPH guru', 'Buka satu RPH, beri ulasan, kemudian sahkan atau minta pembetulan.'],
      ['#/minggu', 'Lihat RPH seminggu', 'Pilih guru dan minggu untuk melihat semua RPH sekali gus.'],
      ['#/rph', 'Isi RPH sendiri', 'Penyelia juga boleh mengisi RPH seperti guru lain.']
    ],
    admin: [
      ['#/pengesahan', 'Sahkan RPH guru', 'Beberapa RPH sedang menunggu. Sahkan satu, atau beberapa sekali gus.'],
      ['#/laporan', 'Lihat laporan sekolah', 'Siapa sudah hantar, siapa belum, mengikut penyelia dan minggu.'],
      ['#/relief', 'Tetapkan guru ganti', 'Tambah tugasan relief bagi guru yang tidak hadir.'],
      ['#/tetapan', 'Tambah cuti atau guru', 'Cuba Kalendar Cuti, atau tukar peranan seorang guru.']
    ]
  };
  function bukaCuba() {
    var p = ERPH.S.user.peranan, lain = p === 'admin' ? 'guru' : 'pentadbir';
    var m = UI.modal({
      title: 'Cuba yang ini',
      body: '<div class="cuba">' + CUBA[p].map(function (c) { return '<a href="' + c[0] + '"><b>' + esc(c[1]) + '</b>' + esc(c[2]) + '</a>'; }).join('') + '</div>' +
        '<p class="hint" style="margin-top:14px">Tekan apa sahaja, tiada data sebenar yang terjejas. Tukar peranan di bahagian atas untuk melihat paparan ' + lain + '.</p>'
    });
    m.el.addEventListener('click', function (e) { if (e.target.closest('.cuba a')) m.close(); });
  }

  // Set semula turut membuang draf automatik demo
  var asal = ERPH.demoReset;
  ERPH.demoReset = function () {
    try { Object.keys(localStorage).forEach(function (k) { if (/^erph_draf:.*@demo\.erph:/.test(k)) localStorage.removeItem(k); }); } catch (e) { /* abaikan */ }
    asal();
  };

  lukisTema();
  document.getElementById('demo-cuba').addEventListener('click', bukaCuba);
})();

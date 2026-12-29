/* SMART eRPH - laman demo: pilih tema SEBELUM paparan dilukis (dimuat dalam <head>). */
(function () {
  var G = 'https://fonts.googleapis.com/css2?display=swap&family=Amiri:wght@400;700&family=';
  var D = window.ERPH_DEMO = {
    TEMA: {
      'warna-buah': { nama: 'Warna Buah', warna: ['#5b1a4b', '#ffb938', '#35d0b3'], pelayar: '#3a0e30', fon: G + 'Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700;800' },
      'pucuk-rebung': { nama: 'Pucuk Rebung', warna: ['#0a5c52', '#ffc93c', '#ff6a4d'], pelayar: '#063b36', fon: G + 'Archivo:wdth,wght@100..125,400..800' },
      'pen-penyerlah': { nama: 'Pen Penyerlah', warna: ['#211d2b', '#e3f44f', '#ffa3d2'], pelayar: '#15121c', fon: G + 'Lexend:wght@300..800' }
    },
    KUNCI: 'erph_demo_tema'
  };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
  D.guna = function (t) {
    if (!D.TEMA[t]) t = 'warna-buah';
    D.tema = t; set(D.KUNCI, t);
    document.getElementById('tema-css').href = 'tema-' + t + '.css';
    document.getElementById('tema-fon').href = D.TEMA[t].fon;
    document.querySelector('meta[name=theme-color]').content = D.TEMA[t].pelayar;
  };
  D.guna(new URLSearchParams(location.search).get('tema') || get(D.KUNCI));

  // Data contoh bergantung pada minggu semasa. Pelawat yang kembali pada minggu lain mendapat data baharu.
  var h = new Date(); h.setDate(h.getDate() - (h.getDay() + 6) % 7);
  var isnin = h.getFullYear() + '-' + (h.getMonth() + 1) + '-' + h.getDate();
  if (get('erph_demo_minggu') !== isnin) { try { Object.keys(localStorage).forEach(function (k) { if (k === 'erph_demo_db_v1' || k.indexOf('erph_demo_ev_') === 0) localStorage.removeItem(k); }); } catch (e) { /* abaikan */ } set('erph_demo_minggu', isnin); }
})();

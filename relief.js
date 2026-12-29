/* Halaman: Pengurusan Guru Relief */
(function () {
  'use strict';
  var esc = UI.esc;

  ERPH.pages.relief = {
    render: async function (v) {
      var S = ERPH.S, admin = ERPH.isReviewer(), list = [], slots = [], cadang = {}, giliran = 0;
      var dari = ERPH_CORE.util.addDays(S.hariIni, -7), hingga = ERPH_CORE.util.addDays(S.hariIni, 60);

      async function load() { list = await ERPH.api('relief.senarai', { dari: dari, hingga: hingga }); draw(); }

      function formHtml() {
        return '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>Tugasan relief baharu</h2></div><form id="f-rel"><div class="fgrid c3">' +
          '<div class="field"><label>Tarikh</label><input type="date" name="tarikh" value="' + esc(S.hariIni) + '" required></div>' +
          '<div class="field"><label>Guru tidak hadir</label><select name="guru_asal" required>' + UI.options(S.guru.map(function (g) { return { v: g.emel, l: g.nama }; }), '', '— pilih —') + '</select></div>' +
          '<div class="field" style="grid-column:1/-1"><label>Slot daripada jadual guru tidak hadir</label><select id="rel-slot"><option value="">— pilih guru & tarikh dahulu —</option></select><div class="hint">Memilih slot akan mengisi masa, subjek dan kelas secara automatik. Anda juga boleh isi sendiri.</div></div>' +
          '<div class="field"><label>Masa mula</label><input type="time" name="masa_mula" required></div><div class="field"><label>Masa tamat</label><input type="time" name="masa_tamat" required></div>' +
          '<div class="field"><label>Kelas</label><input name="kelas" placeholder="cth: 1 Alamanda" required></div>' +
          '<div class="field"><label>Subjek</label><input name="subjek" required></div>' +
          '<div class="field" style="grid-column:span 2"><label>Guru relief</label><select name="guru_relief" required>' + pilihanGuru('') + '</select><div class="hint" id="rel-hint">Isi tarikh dan masa dahulu. Guru yang lapang akan disenaraikan di atas, bermula dengan yang paling sedikit relief minggu itu.</div></div>' +
          '<div class="field" style="grid-column:1/-1"><label>Catatan</label><input name="catatan" maxlength="200"></div></div>' +
          '<div class="row" style="justify-content:flex-end"><button class="btn primary" type="submit">' + UI.icon('plus') + 'Tambah tugasan</button></div></form></div>';
      }

      /** Pilihan guru relief: yang lapang dahulu, kemudian yang ada halangan bersama sebabnya. */
      function pilihanGuru(sel) {
        var l = cadang.senarai;
        if (!l) return UI.options(S.guru.map(function (g) { return { v: g.emel, l: g.nama }; }), sel, '— pilih —');
        function o(g) {
          var nota = g.lapang ? (g.relief_minggu ? g.relief_minggu + ' relief minggu ini' : 'belum ada relief minggu ini') + (g.ada_jadual ? '' : ', tiada Jadual Waktu') : g.sebab;
          return '<option value="' + esc(g.emel) + '"' + (g.emel === sel ? ' selected' : '') + '>' + esc(g.nama + ' (' + nota + ')') + '</option>';
        }
        var lapang = l.filter(function (g) { return g.lapang; }), sibuk = l.filter(function (g) { return !g.lapang; });
        return '<option value="">— pilih —</option>' + (lapang.length ? '<optgroup label="Lapang pada waktu ini">' + lapang.map(o).join('') + '</optgroup>' : '') + (sibuk.length ? '<optgroup label="Ada halangan">' + sibuk.map(o).join('') + '</optgroup>' : '');
      }
      async function refreshCadang() {
        var f = v.querySelector('#f-rel'); if (!f) return;
        var hint = v.querySelector('#rel-hint'), n = ++giliran, sel = f.guru_relief.value, a = f.masa_mula.value, b = f.masa_tamat.value;
        cadang = {};
        if (f.tarikh.value && a && b && b > a) {
          try { var l = await ERPH.api('relief.cadang', { tarikh: f.tarikh.value, masa_mula: a, masa_tamat: b, guru_asal: f.guru_asal.value }, { quiet: true }); if (n !== giliran) return; cadang = { senarai: l }; } catch (e) { if (n !== giliran) return; }
        }
        f.guru_relief.innerHTML = pilihanGuru(sel);
        if (!cadang.senarai) { hint.textContent = 'Isi tarikh dan masa dahulu. Guru yang lapang akan disenaraikan di atas, bermula dengan yang paling sedikit relief minggu itu.'; return; }
        var k = cadang.senarai.filter(function (g) { return g.lapang; }).length;
        hint.textContent = k ? k + ' guru lapang pada waktu ini. Yang paling sedikit relief minggu itu di atas.' : 'Tiada guru yang lapang pada waktu ini.';
      }

      function draw() {
        cadang = {};
        var byDate = {};
        list.forEach(function (r) { (byDate[r.tarikh] = byDate[r.tarikh] || []).push(r); });
        var dates = Object.keys(byDate).sort();
        v.innerHTML =
          '<div class="page-head"><div><div class="eyebrow">Modul relief</div><h1>' + (admin ? 'Pengurusan Guru Relief' : 'Tugas Relief Saya') + '</h1><p>' + (admin ? 'Tetapkan guru ganti apabila guru tidak hadir. Guru relief akan melihat tugasan pada dashboard dan perlu membuat RPH relief sendiri.' : 'Senarai tugasan relief anda (dan tugasan guru ganti bagi kelas anda). Buat RPH relief bagi setiap kelas yang anda gantikan.') + '</p></div></div>' +
          (admin ? formHtml() : '') +
          '<div class="card"><div class="card-h"><h2>Senarai tugasan</h2><div class="row no-print"><label style="margin:0">Dari</label><input type="date" id="r-dari" value="' + esc(dari) + '" style="width:auto"><label style="margin:0">Hingga</label><input type="date" id="r-hingga" value="' + esc(hingga) + '" style="width:auto"></div></div>' +
          (dates.length ? dates.map(function (d) {
            return '<h3 style="margin:14px 0 6px">' + esc(UI.fmtDateLong(d)) + (d === S.hariIni ? ' <span class="chip teal">Hari ini</span>' : '') + '</h3>' + byDate[d].map(function (r) {
              var mine = r.guru_relief === S.user.emel, rph = r.rph_status ? '<span class="chip ' + ({ Draf: 'st-draf', Disahkan: 'st-sah', Dihantar: 'st-hantar' }[r.rph_status] || 'st-betul') + '">RPH ' + (r.rph_status === 'Draf' ? 'draf' : r.rph_status.toLowerCase()) + '</span>' : r.perlu_rph && !mine ? '<span class="chip amber">Belum ada RPH</span>' : '';
              if (mine && r.perlu_rph) rph = '<button class="btn sm primary" data-isi="' + esc(r.id) + '" type="button">' + UI.icon('plus') + 'Isi RPH relief</button>';
              else if (mine && r.rph_id) rph += '<a class="btn sm" href="#/rph?m=' + encodeURIComponent(r.minggu_id) + '&baiki=' + encodeURIComponent(r.rph_id) + '">Buka</a>';
              return '<div class="mini-item"><div><b>' + esc(r.masa_mula) + '–' + esc(r.masa_tamat) + ' · ' + esc(r.subjek || 'Slot') + (r.kelas ? ' · ' + esc(r.kelas) : '') + '</b><small>' + esc(r.relief_nama) + (mine ? ' (anda)' : '') + ' menggantikan ' + esc(r.asal_nama) + (r.catatan ? ' · ' + esc(r.catatan) : '') + '</small></div><div class="row" style="gap:6px;justify-content:flex-end">' + rph +
                (admin ? '<button class="btn sm danger icon" data-del="' + esc(r.id) + '" type="button" aria-label="Padam">' + UI.icon('trash') + '</button>' : '') + '</div></div>';
            }).join('');
          }).join('') : '<div class="empty">' + UI.icon('users') + 'Tiada tugasan relief dalam julat tarikh ini.</div>') + '</div>';
      }

      async function refreshSlots() {
        var f = v.querySelector('#f-rel'); if (!f) return;
        var g = f.guru_asal.value, t = f.tarikh.value, sel = v.querySelector('#rel-slot');
        if (!g || !t) { slots = []; sel.innerHTML = '<option value="">— pilih guru & tarikh dahulu —</option>'; return; }
        try { slots = await ERPH.api('relief.slot', { guru: g, tarikh: t }, { quiet: true }); } catch (e) { slots = []; }
        sel.innerHTML = '<option value="">' + (slots.length ? '— pilih slot (' + slots.length + ') —' : 'Tiada slot pada hari tersebut') + '</option>' +
          slots.map(function (s, i) { return '<option value="' + i + '">' + esc(s.masa_mula + '–' + s.masa_tamat + ' · ' + s.subjek + ' · ' + s.kelas) + '</option>'; }).join('');
      }

      v.addEventListener('change', function (e) {
        var t = e.target;
        if (t.id === 'r-dari') { dari = t.value; load(); }
        if (t.id === 'r-hingga') { hingga = t.value; load(); }
        if (t.name === 'guru_asal' || t.name === 'tarikh') refreshSlots();
        if (/^(guru_asal|tarikh|masa_mula|masa_tamat)$/.test(t.name)) refreshCadang();
        if (t.id === 'rel-slot' && t.value !== '') {
          var s = slots[+t.value], f = v.querySelector('#f-rel');
          f.masa_mula.value = s.masa_mula; f.masa_tamat.value = s.masa_tamat; f.subjek.value = s.subjek; f.kelas.value = s.kelas; refreshCadang();
        }
      });
      v.addEventListener('submit', function (e) {
        if (e.target.id !== 'f-rel') return;
        e.preventDefault();
        var o = Object.fromEntries(new FormData(e.target));
        UI.run(e.target.querySelector('button[type=submit]'), async function () {
          try { await ERPH.api('relief.simpan', o); }
          catch (er) {
            if (!er || er.code !== 'TINDIH') throw er;
            // bertindih: pentadbir masih boleh meneruskan (cth dua kelas digabungkan)
            if (!(await UI.confirm({ title: 'Waktu bertindih', message: er.message, note: 'Teruskan hanya jika memang disengajakan, contohnya dua kelas digabungkan.', ok: 'Tetapkan juga', cancel: 'Pilih guru lain' }))) return;
            await ERPH.api('relief.simpan', Object.assign({ tetap: true }, o));
          }
          UI.toast('Tugasan relief ditambah.', 'ok'); await load();
        }).catch(function () { });
      });
      UI.on(v, 'click', '[data-isi]', function (e, b) { ERPH.isiRelief(list.filter(function (x) { return x.id === b.dataset.isi; })[0]); });
      UI.on(v, 'click', '[data-del]', async function (e, b) {
        var x = list.filter(function (y) { return y.id === b.dataset.del; })[0] || {};
        if (!(await UI.confirm({ title: 'Padam tugasan', message: 'Padam tugasan relief ini?', note: x.rph_status ? 'RPH relief yang sudah dibuat oleh ' + x.relief_nama + ' tidak akan dipadam.' : '', ok: 'Padam', danger: true }))) return;
        UI.run(b, async function () { await ERPH.api('relief.padam', { id: b.dataset.del }); UI.toast('Tugasan dipadam.', 'ok'); await load(); }).catch(function () { });
      });
      await load();
    }
  };
})();

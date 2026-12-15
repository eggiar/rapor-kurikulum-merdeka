/**
 * Sinkronisasi: menarik nilai dari semua file INPUT ke file RAPOR satu rombel.
 * Mengisi _info, _siswa, _rapor, _perbaikan, Presensi (daftar siswa), dan Leger.
 */
function sinkronRombel(namaRombel, model) {
  model = model || bacaMaster();
  var r = model.rombel.filter(function (x) { return x.Rombel === namaRombel; })[0];
  if (!r) throw new Error('Rombel ' + namaRombel + ' tidak ada di sheet Rombel.');
  var ss = bukaFile_(model, 'RAPOR', namaRombel);
  if (!ss) throw new Error('File Rapor ' + namaRombel + ' untuk periode ' + model.periode + ' belum dibuat. Jalankan menu 2.');
  var hilang = TAB_RAPOR.filter(function (n) { return !ss.getSheetByName(n); });
  if (hilang.length) throw new Error('Tab ' + hilang.join(', ') + ' di file Rapor ' + namaRombel +
    ' hilang. Jalankan menu 2 untuk membuatnya kembali (isi Presensi yang masih ada tidak terhapus).');
  var tingkat = String(r.Tingkat).toUpperCase();

  var siswa = model.siswa.filter(function (s) { return s.Rombel === namaRombel; })
    .sort(function (a, b) { return String(a.Nama).localeCompare(String(b.Nama)); });
  model._cache = model._cache || {};

  var barisRapor = [], barisPerb = [], barisSiswa = [], leger = [], mapelLeger = {};
  siswa.forEach(function (s, idx) {
    var mp = mapelSiswa(model, s);
    var no = 0, jumlah = 0, n = 0, noPerb = 0;
    var naLeger = {};
    KELOMPOK.forEach(function (kel) {
      var daftar = mp.filter(function (m) { return m.Kelompok === kel; });
      if (!daftar.length) return;
      var huruf = String.fromCharCode(65 + KELOMPOK.filter(function (k) {
        return KELOMPOK.indexOf(k) < KELOMPOK.indexOf(kel) && mp.some(function (m) { return m.Kelompok === k; });
      }).length);
      barisRapor.push([s.NIS, '', huruf + '. ' + KELOMPOK_JUDUL[kel], '', '', '', '', '', '', '', '', '']);
      daftar.forEach(function (m) {
        no++;
        var kb = kelompokBelajar(m, s);
        var d = ambilNilai_(model, m, kb, s.NIS);
        var kktp = d ? d.kktp : kktpMapel(model, m, tingkat);
        var v = d ? d.row : null;
        var g = function (c) { return v ? v[c - 1] : ''; };
        var na = bulat_(g(IN.C_NA));
        barisRapor.push([s.NIS, no, m['Nama Mapel'],
          bulat_(g(IN.C_LM)), bulat_(g(IN.C_LM + 1)), bulat_(g(IN.C_LM + 2)), bulat_(g(IN.C_LM + 3)),
          bulat_(g(IN.C_ESTS)), bulat_(g(IN.C_ESAS)), na, g(IN.C_PRED) || '', kktp]);
        if (na !== '') { jumlah += na; n++; }
        naLeger[m.Kode] = { na: na, kktp: kktp };
        mapelLeger[m.Kode] = m;
        if (v) {
          var guru = d.guru || guruMapel(model, m, kb);
          daftarTunggakan_(v, kktp).forEach(function (t) {
            noPerb++;
            var desk = t.bagian === 'STS' ? 'Sumatif Tengah Semester' : t.bagian === 'SAS' ? 'Sumatif Akhir Semester' :
              (d.desk[d.tingkat + '|' + t.bagian] || '');
            barisPerb.push([s.NIS, noPerb, m['Nama Mapel'], guru, t.bagian, desk, t.nilai, t.status]);
          });
        }
      });
    });
    var nRap = barisRapor.filter(function (b) { return b[0] === s.NIS; }).length;
    if (nRap > RP.TABLE_ROWS) throw new Error(s.Nama + ' punya ' + nRap + ' baris rapor, melebihi ' + RP.TABLE_ROWS + ' baris tabel. Naikkan RP.TABLE_ROWS di Kode.gs lalu hapus & buat ulang sheet Rapor.');
    var milik = barisPerb.filter(function (b) { return b[0] === s.NIS; });
    if (milik.length > RP.PB_ROWS) {
      var sisa = milik.length - (RP.PB_ROWS - 1);
      var buang = milik.slice(RP.PB_ROWS - 1);
      barisPerb = barisPerb.filter(function (b) { return buang.indexOf(b) < 0; });
      barisPerb.push([s.NIS, '', '(lainnya)', '', '', '... dan ' + sisa + ' item lainnya. Lihat file Input mapel terkait.', '', '']);
    }
    var rata = n ? Math.round(jumlah / n * 100) / 100 : '';
    var ortu = s['Nama Ayah'] || s['Nama Ibu'] || s['Nama Wali'] || '';
    barisSiswa.push([idx + 1, s.NIS, String(s.NISN || ''), s.Nama, s['L/P'] || '', ortu, n ? jumlah : '', rata, noPerb]);
    leger.push({ s: s, na: naLeger, jumlah: n ? jumlah : '', rata: rata, tunggakan: noPerb });
  });

  // ---- Tulis sheet data
  var p = model.p;
  var info = [p[P.SEKOLAH], p[P.KOTA], p[P.KEPSEK], p[P.NIP_KEPSEK], namaRombel, tingkat, fase_(tingkat),
    r['Wali Kelas'], r['NIP Wali Kelas'], p[P.TAPEL], p[P.SEMESTER], formatTanggal_(p[P.TANGGAL]),
    String(p[P.JENIS]).toUpperCase() === 'SAS' ? 'LAPORAN HASIL BELAJAR AKHIR SEMESTER' : 'LAPORAN HASIL BELAJAR TENGAH SEMESTER',
    Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm')];
  var shInfo = ss.getSheetByName('_info');
  shInfo.getRange(1, 1, INFO_KEYS.length, 2).setNumberFormat('@')
    .setValues(INFO_KEYS.map(function (k, i) { return [k, info[i] === undefined || info[i] === null ? '' : String(info[i])]; }));

  tulisData_(ss.getSheetByName('_siswa'), barisSiswa, 9, [2, 3]);
  tulisData_(ss.getSheetByName('_rapor'), barisRapor, 12, [1]);
  tulisData_(ss.getSheetByName('_perbaikan'), barisPerb, 8, [1]);

  perbaruiPresensi_(ss.getSheetByName('Presensi'), siswa);
  perbaruiPemilih_(ss, siswa);
  tulisLeger_(ss.getSheetByName('Leger'), model, namaRombel, leger, mapelLeger, info);
  SpreadsheetApp.flush();
  return namaRombel;
}

/** Ambil baris nilai siswa dari file input mapel (dengan cache per eksekusi). */
function ambilNilai_(model, m, kb, nis) {
  var c = model._cache;
  if (!(m.Kode in c)) {
    var ss = bukaFile_(model, 'INPUT', m.Kode);
    c[m.Kode] = ss ? { ss: ss, sheet: {}, desk: null } : null;
  }
  var f = c[m.Kode];
  if (!f) return null;
  if (!f.desk) {
    f.desk = {};
    var shD = f.ss.getSheetByName(SH_DESK);
    if (shD) shD.getDataRange().getValues().slice(1).forEach(function (r) {
      if (String(r[4]).trim()) f.desk[String(r[0]) + '|' + String(r[3])] = String(r[4]).trim();
    });
  }
  if (!(kb in f.sheet)) {
    var sh = f.ss.getSheetByName(kb);
    if (!sh) { f.sheet[kb] = null; }
    else {
      var info = sh.getRange(2, IN.C_INFO, 4, 1).getValues();
      var last = sh.getLastRow(), peta = {};
      if (last >= IN.FIRST) {
        sh.getRange(IN.FIRST, 1, last - IN.FIRST + 1, IN.LAST).getValues().forEach(function (row) {
          if (String(row[IN.C_NIS - 1]) !== '') peta[String(row[IN.C_NIS - 1])] = row;
        });
      }
      f.sheet[kb] = { guru: info[2][0], kktp: angka_(info[3][0], model.kktpDefault), peta: peta };
    }
  }
  var s = f.sheet[kb];
  if (!s || !s.peta[nis]) return null;
  var tingkat = /Pilihan$/.test(kb) ? kb.split(' ')[0] :
    String((model.rombel.filter(function (r) { return r.Rombel === kb; })[0] || {}).Tingkat || '').toUpperCase();
  return { row: s.peta[nis], kktp: s.kktp, guru: s.guru, desk: f.desk, tingkat: tingkat };
}

/** Daftar item yang perlu diperbaiki dari satu baris nilai. */
function daftarTunggakan_(v, kktp) {
  var out = [];
  var cek = function (bagian, asli, rem, eff) {
    var bl = String(asli).trim().toUpperCase() === 'BL';
    var remKosong = String(rem).trim() === '';
    if (bl && remKosong) out.push({ bagian: bagian, nilai: 'BL', status: 'Belum mengumpulkan' });
    else if (typeof eff === 'number' && eff < kktp) out.push({ bagian: bagian, nilai: Math.round(eff), status: 'Remedial' });
  };
  for (var i = 0; i < N_ITEM; i++) {
    var k = Math.floor(i / N_TP) + 1, j = i % N_TP + 1;
    cek('LM' + k + '-TP' + j, v[IN.C_TP - 1 + i], v[IN.C_RTP - 1 + i], v[IN.C_ETP - 1 + i]);
  }
  cek('STS', v[IN.C_STS - 1], v[IN.C_RSTS - 1], v[IN.C_ESTS - 1]);
  cek('SAS', v[IN.C_SAS - 1], v[IN.C_RSAS - 1], v[IN.C_ESAS - 1]);
  return out;
}

function tulisData_(sh, rows, nCol, kolomTeks) {
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, Math.max(nCol, sh.getLastColumn())).clearContent();
  if (!rows.length) return;
  kolomTeks.forEach(function (c) { sh.getRange(2, c, rows.length, 1).setNumberFormat('@'); });
  rows.forEach(function (r) { kolomTeks.forEach(function (c) { r[c - 1] = String(r[c - 1]); }); });
  sh.getRange(2, 1, rows.length, nCol).setValues(rows);
}

function perbaruiPresensi_(sh, siswa) {
  var lama = {};
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, 6).getValues().forEach(function (r) { lama[String(r[1])] = [r[3], r[4], r[5]]; });
  if (last > 1) sh.getRange(2, 1, last - 1, 6).clearContent();
  if (!siswa.length) return;
  var rows = siswa.map(function (s, i) { var l = lama[s.NIS] || ['', '', '']; return [i + 1, s.NIS, s.Nama, l[0], l[1], l[2]]; });
  sh.getRange(2, 2, rows.length, 1).setNumberFormat('@');
  sh.getRange(2, 1, rows.length, 6).setValues(rows);
  sh.getRange(2, 4, rows.length, 3).setDataValidation(
    SpreadsheetApp.newDataValidation().requireNumberBetween(0, 200).setAllowInvalid(false).build());
  sh.getRange(1, 1, rows.length + 1, 6).setBorder(true, true, true, true, true, true, '#b7b7b7', SpreadsheetApp.BorderStyle.SOLID);
  sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (x) { x.remove(); });
  sh.getRange(2, 1, rows.length, 3).protect().setWarningOnly(true).setDescription('Daftar siswa diatur dari Master');
}

function perbaruiPemilih_(ss, siswa) {
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInRange(ss.getSheetByName('_siswa').getRange('D2:D'), true).setAllowInvalid(false).build();
  [['Rapor', 'L2'], ['Perbaikan', 'J2']].forEach(function (x) {
    var c = ss.getSheetByName(x[0]).getRange(x[1]);
    c.setDataValidation(rule);
    var ada = siswa.some(function (s) { return s.Nama === c.getValue(); });
    if (!ada) c.setValue(siswa.length ? siswa[0].Nama : '');
  });
}

function tulisLeger_(sh, model, rombel, leger, mapelLeger, info) {
  sh.clear();
  var kode = model.mapel.filter(function (m) { return mapelLeger[m.Kode]; });
  var header = ['No', 'NIS', 'Nama'].concat(kode.map(function (m) { return m.Singkatan || m.Kode; }))
    .concat(['Jumlah', 'Rata-rata', 'Peringkat', 'Tunggakan']);
  pastikanUkuran_(sh, leger.length + 10, header.length + 2);
  var rataUrut = leger.map(function (l) { return l.rata; }).filter(function (x) { return typeof x === 'number'; })
    .sort(function (a, b) { return b - a; });
  var rows = [], warna = [];
  leger.forEach(function (l, i) {
    var row = [i + 1, l.s.NIS, l.s.Nama], w = ['#000000', '#000000', '#000000'];
    kode.forEach(function (m) {
      var x = l.na[m.Kode];
      row.push(x ? x.na : '');
      w.push(x && typeof x.na === 'number' && x.na < x.kktp ? '#cc0000' : '#000000');
    });
    var rank = typeof l.rata === 'number' ? rataUrut.indexOf(l.rata) + 1 : '';
    row.push(l.jumlah, l.rata, rank, l.tunggakan);
    w.push('#000000', '#000000', '#000000', l.tunggakan ? '#cc0000' : '#000000');
    rows.push(row); warna.push(w);
  });
  sh.getRange(1, 1).setValue('LEGER NILAI AKHIR — ' + rombel + ' — ' + info[9] + ' ' + info[10] + '  (internal, peringkat tidak dicetak di rapor)')
    .setFontWeight('bold').setFontSize(12);
  sh.getRange(2, 1).setValue('Wali kelas: ' + (info[7] || '') + '   |   Diperbarui: ' + info[13] + '   |   Merah = di bawah KKTP');
  sh.getRange(4, 1, 1, header.length).setValues([header]).setFontWeight('bold').setBackground('#d9d9d9')
    .setHorizontalAlignment('center').setWrap(true);
  // Baris nama mapel lengkap sebagai catatan header
  kode.forEach(function (m, j) { sh.getRange(4, 4 + j).setNote(m['Nama Mapel']); });
  if (rows.length) {
    sh.getRange(5, 2, rows.length, 1).setNumberFormat('@');
    sh.getRange(5, 1, rows.length, header.length).setValues(rows).setFontColors(warna)
      .setBorder(true, true, true, true, true, true, '#b7b7b7', SpreadsheetApp.BorderStyle.SOLID);
    sh.getRange(5, 4, rows.length, header.length - 3).setHorizontalAlignment('center');
    sh.getRange(5, header.length - 2, rows.length, 1).setNumberFormat('0.00');
  }
  sh.setFrozenRows(4); sh.setFrozenColumns(3);
  sh.setColumnWidth(1, 35); sh.setColumnWidth(2, 80); sh.setColumnWidth(3, 230);
  sh.setColumnWidths(4, header.length - 3, 55);
}

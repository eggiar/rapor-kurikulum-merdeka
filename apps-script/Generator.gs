/**
 * Generator: membuat / memperbarui file INPUT NILAI (per mapel) dan RAPOR KELAS (per rombel)
 * untuk periode (tahun pelajaran + semester) di sheet Pengaturan.
 */
var MAKS_BARIS_FORMAT = 150; // jumlah baris yang diberi validasi & format bersyarat

function generateSemester() {
  var model = bacaMaster();
  validasiMaster_(model);
  var folder = folderSemester_(model);

  // Kelompokkan siswa: mapel -> kelompok belajar -> siswa
  var peta = {};
  model.siswa.forEach(function (s) {
    mapelSiswa(model, s).forEach(function (m) {
      var kb = kelompokBelajar(m, s);
      peta[m.Kode] = peta[m.Kode] || { m: m, kb: {} };
      peta[m.Kode].kb[kb] = peta[m.Kode].kb[kb] || { tingkat: s.tingkat, siswa: [] };
      peta[m.Kode].kb[kb].siswa.push(s);
    });
  });

  var jmlInput = 0, jmlRapor = 0, mulai = Date.now(), terpotong = false, perluSinkron = [];
  var habis = function () { return Date.now() - mulai > 270000; }; // batas aman < 6 menit
  model.mapel.forEach(function (m) {
    var e = peta[m.Kode];
    if (!e || terpotong) return;
    if (habis()) { terpotong = true; return; }
    var ss = bukaFile_(model, 'INPUT', m.Kode);
    if (!ss) {
      ss = buatSpreadsheet_('Nilai ' + m['Nama Mapel'] + ' (' + m.Kode + ') - ' + model.periode, folder.input);
      catatFile_(model, 'INPUT', m.Kode, ss);
      siapkanFileInput_(ss, m);
    }
    tulisKonfigInput_(ss, model);
    Object.keys(e.kb).sort().forEach(function (kb) {
      if (terpotong) return;
      if (habis()) { terpotong = true; return; } // berhenti di antara tab, bukan di tengah tab
      var g = e.kb[kb];
      g.siswa.sort(function (a, b) { return a.Rombel.localeCompare(b.Rombel) || String(a.Nama).localeCompare(String(b.Nama)); });
      siapkanSheetKelompok_(ss, kb, {
        mapel: m['Nama Mapel'], guru: guruMapel(model, m, kb), kktp: kktpMapel(model, m, g.tingkat)
      }, g.siswa);
      siapkanDeskripsiTP_(ss, g.tingkat);
    });
    if (terpotong) return;
    var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
    if (def && ss.getSheets().length > 1) ss.deleteSheet(def);
    catatFile_(model, 'INPUT', m.Kode, ss);
    jmlInput++;
  });

  model.rombel.forEach(function (r) {
    var anggota = model.siswa.filter(function (s) { return s.Rombel === r.Rombel; });
    if (!anggota.length || terpotong) return;
    if (habis()) { terpotong = true; return; }
    var ss = bukaFile_(model, 'RAPOR', r.Rombel);
    if (!ss) {
      ss = buatSpreadsheet_('Rapor ' + r.Rombel + ' - ' + model.periode, folder.rapor);
      catatFile_(model, 'RAPOR', r.Rombel, ss);
    }
    // juga memulihkan file setengah jadi, template lama, atau tab yang terhapus (isi Presensi tetap)
    if (!sudahJadi_(ss, FILE_OK) || TAB_RAPOR.some(function (n) { return !ss.getSheetByName(n); })) {
      siapkanFileRapor_(ss);
      perluSinkron.push(r.Rombel);
    }
    if (nilaiPenanda_(ss, ATURAN_RAPOR_OK) !== pemisah_(ss.getSheetByName('Rapor'))) {
      terapkanAturanRapor_(ss);
      aturPenanda_(ss, ATURAN_RAPOR_OK, pemisah_(ss.getSheetByName('Rapor')));
    }
    pasangKop_(ss, model);
    catatFile_(model, 'RAPOR', r.Rombel, ss);
    jmlRapor++;
  });
  SpreadsheetApp.flush();

  if (terpotong) {
    return 'Sebagian sudah dibuat (' + jmlInput + ' file Input, ' + jmlRapor + ' file Rapor), tetapi waktu eksekusi Google hampir habis. ' +
      'Jalankan menu 2 sekali lagi untuk melanjutkan — file yang sudah ada tidak akan dibuat ulang.';
  }
  // Isi daftar siswa, info, presensi hanya di file Rapor yang baru dibuat / dibangun ulang.
  // File lain diperbarui lewat menu 3 (lebih cepat daripada menarik semua kelas setiap kali).
  var belum = [];
  perluSinkron.forEach(function (nama) { if (habis()) belum.push(nama); else sinkronRombel(nama, model); });

  return jmlInput + ' file Input dan ' + jmlRapor + ' file Rapor siap di folder "' + folder.induk.getName() +
    '". Link ada di sheet Daftar File. Jangan lupa Share folder itu ke para guru (Editor).' +
    (belum.length ? ' Kelas ' + belum.join(', ') + ' belum berisi data: jalankan menu 3.' :
      ' Untuk memperbarui nilai / daftar siswa di file Rapor, jalankan menu 3.');
}

function validasiMaster_(model) {
  var nis = {};
  model.siswa.forEach(function (s) {
    if (!s.NIS || s.NIS === 'undefined') throw new Error('Siswa "' + s.Nama + '" belum punya NIS.');
    if (nis[s.NIS]) throw new Error('NIS ' + s.NIS + ' dipakai dua siswa: ' + nis[s.NIS] + ' dan ' + s.Nama);
    nis[s.NIS] = s.Nama;
    if (s.tingkat !== 'X' && s.Paket && !model.paket[String(s.Paket)]) {
      throw new Error('Siswa ' + s.Nama + ': paket "' + s.Paket + '" tidak ada di sheet Paket.');
    }
  });
  var kode = {};
  model.mapel.forEach(function (m) {
    if (kode[m.Kode]) throw new Error('Kode mapel ' + m.Kode + ' ganda di sheet Mapel.');
    kode[m.Kode] = true;
  });
  model.koreksi.forEach(function (k) {
    if (!kode[String(k['Kode Mapel'])]) throw new Error('Koreksi: kode mapel "' + k['Kode Mapel'] + '" tidak ada di sheet Mapel.');
  });
  Object.keys(model.paket).forEach(function (p) {
    model.paket[p].forEach(function (k) {
      if (!kode[k]) throw new Error('Paket ' + p + ': kode mapel "' + k + '" tidak ada di sheet Mapel.');
    });
  });
}

function folderSemester_(model) {
  var nama = 'Rapor KM ' + model.periode.replace('/', '-');
  var induk = null, id = String(model.p[P.FOLDER_SEMESTER] || '');
  if (id) {
    try { induk = DriveApp.getFolderById(id); if (induk.getName() !== nama || induk.isTrashed()) induk = null; } catch (e) { induk = null; }
  }
  if (!induk) {
    var parent;
    var idInduk = String(model.p[P.FOLDER_INDUK] || '');
    if (idInduk) parent = DriveApp.getFolderById(idInduk);
    else {
      var parents = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
      parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
    }
    var cari = parent.getFoldersByName(nama);
    induk = cari.hasNext() ? cari.next() : parent.createFolder(nama);
    tulisPengaturan_(P.FOLDER_SEMESTER, induk.getId());
  }
  var sub = function (n) { var it = induk.getFoldersByName(n); return it.hasNext() ? it.next() : induk.createFolder(n); };
  return { induk: induk, input: sub('Input Nilai'), rapor: sub('Rapor Kelas'), pdf: sub('PDF') };
}

function buatSpreadsheet_(nama, folder) {
  var ss = SpreadsheetApp.create(nama);
  DriveApp.getFileById(ss.getId()).moveTo(folder);
  return ss;
}

// =====================================================================
// FILE INPUT NILAI
// =====================================================================
function siapkanFileInput_(ss, m) {
  var sh = ambilAtauBuatSheet_(ss, 'Petunjuk');
  var t = [
    ['DAFTAR NILAI ' + String(m['Nama Mapel']).toUpperCase()],
    [''],
    ['Setiap tab = satu kelompok belajar (rombel, atau "XI Pilihan"/"XII Pilihan" untuk mapel pilihan).'],
    [''],
    ['CARA MENGISI'],
    ['• Angka 0–100  = nilai.'],
    ['• BL           = siswa belum mengerjakan / mengumpulkan. Dihitung 0 dan muncul di Laporan Perbaikan sebagai "Belum mengumpulkan".'],
    ['• Kosong       = TP itu belum diajarkan / tidak dinilai. Tidak dihitung.'],
    ['• Maksimal 4 Lingkup Materi (LM) × 5 TP. Pakai dari kiri; kolom yang tidak dipakai biarkan kosong.'],
    ['• Remedial / susulan: klik tanda [+] di atas kolom REMEDIAL, isi nilai hasil remedial pada TP/STS/SAS yang sama.'],
    ['  Nilai yang dipakai = nilai terbesar antara nilai asli dan nilai remedial, tetapi nilai remedial maksimal = KKTP.'],
    ['• Kolom HASIL dihitung otomatis — jangan diubah.'],
    ['• Isi deskripsi singkat setiap TP di tab "Deskripsi TP" (tampil di Laporan Perbaikan siswa).'],
    [''],
    ['RUMUS'],
    ['Nilai LM = rata-rata TP yang terisi.  Rata-rata Harian = rata-rata nilai LM.'],
    ['Nilai Akhir = Bobot1% × rata2(Rata-rata Harian, STS) + Bobot2% × SAS.  Sebelum SAS ada: rata2(Rata-rata Harian, STS).'],
    ['Predikat: D di bawah KKTP; rentang KKTP–100 dibagi tiga menjadi C, B, A.'],
    [''],
    ['Sel merah = di bawah KKTP. Sel oranye = BL.  Jangan mengubah nama/NIS siswa — perubahan siswa dilakukan di file Master.']
  ];
  sh.getRange(1, 1, t.length, 1).setValues(t);
  sh.getRange('A1').setFontSize(14).setFontWeight('bold');
  sh.getRange('A5').setFontWeight('bold'); sh.getRange('A15').setFontWeight('bold');
  sh.setColumnWidth(1, 1000);
}

function tulisKonfigInput_(ss, model) {
  var k = ambilAtauBuatSheet_(ss, SH_KONFIG);
  k.getRange(1, 1, 3, 2).setValues([['Bobot1', model.bobot1], ['Bobot2', model.bobot2], ['Periode', model.periode]]);
  ss.setNamedRange('BOBOT1', k.getRange('B1'));
  ss.setNamedRange('BOBOT2', k.getRange('B2'));
  k.hideSheet();
}

/** Rumus kolom HASIL (kolom C_ETP..LAST) untuk satu baris. */
function rumusBaris_(r) {
  var L = kolom_, K = '$' + kolom_(IN.C_INFO) + '$' + IN.R_KKTP;
  var eff = function (a, rm) {
    return '=IF(AND(LEN(TRIM(' + a + '&""))=0,LEN(TRIM(' + rm + '&""))=0),"",MAX(N(' + a + '),IF(ISNUMBER(' + rm + '),MIN(' + rm + ',' + K + '),0)))';
  };
  var f = [];
  for (var i = 0; i < N_ITEM; i++) f.push(eff(L(IN.C_TP + i) + r, L(IN.C_RTP + i) + r));
  for (var k = 0; k < N_LM; k++) {
    var rg = L(IN.C_ETP + k * N_TP) + r + ':' + L(IN.C_ETP + k * N_TP + N_TP - 1) + r;
    f.push('=IF(COUNT(' + rg + ')=0,"",AVERAGE(' + rg + '))');
  }
  var lm = L(IN.C_LM) + r + ':' + L(IN.C_LM + N_LM - 1) + r;
  f.push('=IF(COUNT(' + lm + ')=0,"",AVERAGE(' + lm + '))');
  f.push(eff(L(IN.C_STS) + r, L(IN.C_RSTS) + r));
  f.push(eff(L(IN.C_SAS) + r, L(IN.C_RSAS) + r));
  var RH = L(IN.C_RH) + r, ST = L(IN.C_ESTS) + r, SA = L(IN.C_ESAS) + r, NA = L(IN.C_NA) + r;
  f.push('=IF(COUNT(' + RH + ',' + ST + ',' + SA + ')=0,"",IF(' + SA + '="",AVERAGE(' + RH + ',' + ST + '),IF(COUNT(' + RH + ',' + ST +
    ')=0,' + SA + ',BOBOT1/100*AVERAGE(' + RH + ',' + ST + ')+BOBOT2/100*' + SA + ')))');
  f.push('=IF(' + NA + '="","",IF(ROUND(' + NA + ')<' + K + ',"D",IF(ROUND(' + NA + ')<' + K + '+(100-' + K + ')/3,"C",IF(ROUND(' + NA + ')<' + K +
    '+2*(100-' + K + ')/3,"B","A"))))');
  return f;
}

var FILE_OK = 'rapor_km_file_v5';
var RUMUS_OK = 'rapor_km_rumus_v1';      // naikkan bila rumusBaris_ diubah
var ATURAN_RAPOR_OK = 'rapor_km_aturan_rapor_v1';
var KOP_OK = 'rapor_km_kop'; // penanda: file Rapor dibangun dengan rumus sesuai locale
var ATURAN_OK = 'rapor_km_aturan_v3'; // penanda: validasi & format bersyarat sudah memakai pemisah yang benar

function adaSiswa_(sh) {
  var last = sh.getLastRow();
  if (last < IN.FIRST) return false;
  return sh.getRange(IN.FIRST, IN.C_NIS, last - IN.FIRST + 1, 1).getValues().some(function (r) { return String(r[0]) !== ''; });
}

function siapkanSheetKelompok_(ss, nama, info, siswa) {
  var sh = ss.getSheetByName(nama);
  // Sheet setengah jadi (mis. pembuatan sebelumnya gagal) dan belum berisi siswa: buat ulang.
  if (sh && !sudahJadi_(sh, 'rapor_km_sheet_ok') && !adaSiswa_(sh)) {
    if (ss.getSheets().length === 1) ss.insertSheet('_sementara');
    ss.deleteSheet(sh);
    sh = null;
  }
  if (!sh) {
    sh = ss.insertSheet(nama);
    pastikanUkuran_(sh, IN.FIRST + MAKS_BARIS_FORMAT, IN.LAST);
    bangunHeaderKelompok_(sh);
    var tmp = ss.getSheetByName('_sementara');
    if (tmp) ss.deleteSheet(tmp);
  }
  if (!sudahJadi_(sh, ATURAN_OK)) {
    pastikanUkuran_(sh, IN.FIRST + MAKS_BARIS_FORMAT, IN.LAST);
    terapkanAturanInput_(sh);
    sh.addDeveloperMetadata(ATURAN_OK);
  }
  sh.getRange(2, IN.C_INFO, 4, 1).setValues([[info.mapel], [nama], [info.guru], [info.kktp]]);

  // Tambahkan siswa yang belum ada (nilai lama tidak disentuh)
  var last = Math.max(sh.getLastRow(), IN.FIRST - 1);
  var ada = {};
  if (last >= IN.FIRST) {
    sh.getRange(IN.FIRST, IN.C_NIS, last - IN.FIRST + 1, 1).getValues().forEach(function (r) { ada[String(r[0])] = true; });
  }
  var tambah = siswa.filter(function (s) { return !ada[s.NIS]; });
  var start = last + 1;
  if (tambah.length) {
    var nilaiId = tambah.map(function (s, i) { return [start - IN.FIRST + 1 + i, s.NIS, s.Nama]; });
    sh.getRange(start, 1, tambah.length, 3).setNumberFormat('@').setValues(nilaiId);
    sh.getRange(start, 1, tambah.length, 1).setNumberFormat('0');
  }
  var akhir = start + tambah.length - 1;
  if (akhir < IN.FIRST) return;
  // Lewati bila tidak ada siswa baru dan rumus sudah versi terbaru (pemisah ; / , ikut dicek)
  var versiRumus = RUMUS_OK + '|' + pemisah_(sh) + '|' + akhir;
  if (!tambah.length && nilaiPenanda_(sh, RUMUS_OK) === versiRumus) return;
  // Nomor urut ditulis ulang 1..n (sekaligus memperbaiki nomor lama yang salah)
  var no = [];
  for (var b = IN.FIRST; b <= akhir; b++) no.push([b - IN.FIRST + 1]);
  sh.getRange(IN.FIRST, IN.C_NO, no.length, 1).setNumberFormat('0').setValues(no);
  // Rumus HASIL ditulis ulang untuk semua baris (kolom ini tidak diisi guru) — sekaligus memperbaiki rumus lama.
  var rumus = [];
  for (var r = IN.FIRST; r <= akhir; r++) rumus.push(rumusBaris_(r).map(function (f) { return lokal_(sh, f); }));
  sh.getRange(IN.FIRST, IN.C_ETP, rumus.length, IN.LAST - IN.C_ETP + 1).setFormulas(rumus);
  if (tambah.length) {
    sh.getRange(IN.FIRST, 1, akhir - IN.FIRST + 1, IN.LAST).setBorder(true, true, true, true, true, true, '#b7b7b7', SpreadsheetApp.BorderStyle.SOLID);
  }
  aturPenanda_(sh, RUMUS_OK, versiRumus);
}

function bangunHeaderKelompok_(sh) {
  var L = kolom_, last = IN.FIRST + MAKS_BARIS_FORMAT - 1;
  sh.getRange('A1').setValue('DAFTAR NILAI PESERTA DIDIK').setFontSize(13).setFontWeight('bold');
  sh.getRange(2, 1, 4, 1).setValues([['Mata Pelajaran'], ['Kelompok Belajar'], ['Guru'], ['KKTP']]).setFontWeight('bold');
  sh.getRange(2, IN.C_INFO, 4, 1).setFontWeight('bold');
  sh.getRange(IN.R_KKTP, IN.C_INFO).setBackground('#fff2cc').setHorizontalAlignment('left');
  sh.getRange('E2:E4').setValues([
    ['Isi: angka 0–100  |  BL = belum mengumpulkan (dihitung 0)  |  kosong = belum diajarkan'],
    ['Remedial/susulan: buka kolom REMEDIAL dengan tanda [+] di atas kolom. Nilai remedial dipakai maksimal = KKTP.'],
    ['Kolom HASIL otomatis. Merah = di bawah KKTP, oranye = BL.']
  ]).setFontStyle('italic').setFontColor('#555555');

  // Baris 7: blok
  var blok = function (c1, c2, teks, warna) {
    sh.getRange(7, c1, 1, c2 - c1 + 1).merge().setValue(teks).setBackground(warna);
  };
  blok(IN.C_TP, IN.C_SAS, 'NILAI ASLI', '#cfe2f3');
  blok(IN.C_RTP, IN.C_RSAS, 'REMEDIAL / SUSULAN (maks. KKTP)', '#fff2cc');
  blok(IN.C_ETP, IN.LAST, 'HASIL (otomatis — jangan diubah)', '#d9d9d9');

  // Baris 8-9
  var m2 = function (c, teks, warna) { sh.getRange(8, c, 2, 1).merge().setValue(teks).setBackground(warna); };
  m2(IN.C_NO, 'No', '#eeeeee'); m2(IN.C_NIS, 'NIS', '#eeeeee'); m2(IN.C_NAMA, 'Nama', '#eeeeee');
  [[IN.C_TP, '', '#cfe2f3'], [IN.C_RTP, 'R-', '#fff2cc'], [IN.C_ETP, '', '#d9d9d9']].forEach(function (b) {
    for (var k = 0; k < N_LM; k++) {
      var c = b[0] + k * N_TP;
      sh.getRange(8, c, 1, N_TP).merge().setValue(b[1] + 'LM' + (k + 1)).setBackground(b[2]);
      var tp = []; for (var j = 1; j <= N_TP; j++) tp.push(b[1] + 'TP' + j);
      sh.getRange(9, c, 1, N_TP).setValues([tp]).setBackground(b[2]);
    }
  });
  m2(IN.C_STS, 'STS', '#cfe2f3'); m2(IN.C_SAS, 'SAS', '#cfe2f3');
  m2(IN.C_RSTS, 'R-STS', '#fff2cc'); m2(IN.C_RSAS, 'R-SAS', '#fff2cc');
  for (var k = 0; k < N_LM; k++) m2(IN.C_LM + k, 'LM' + (k + 1), '#b6d7a8');
  m2(IN.C_RH, 'Rata2 Harian', '#b6d7a8'); m2(IN.C_ESTS, 'STS', '#b6d7a8'); m2(IN.C_ESAS, 'SAS', '#b6d7a8');
  m2(IN.C_NA, 'NILAI AKHIR', '#93c47d'); m2(IN.C_PRED, 'Predikat', '#93c47d');
  sh.getRange(7, 1, 3, IN.LAST).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true)
    .setBorder(true, true, true, true, true, true, '#999999', SpreadsheetApp.BorderStyle.SOLID);

  // Lebar & format
  sh.setColumnWidth(1, 35); sh.setColumnWidth(2, 80); sh.setColumnWidth(3, 230);
  sh.setColumnWidths(IN.C_TP, IN.C_RSAS - IN.C_TP + 1, 42);
  sh.setColumnWidths(IN.C_ETP, N_ITEM, 38);
  sh.setColumnWidths(IN.C_LM, IN.LAST - IN.C_LM + 1, 58);
  sh.getRange(IN.FIRST, IN.C_TP, MAKS_BARIS_FORMAT, IN.LAST - IN.C_TP + 1).setHorizontalAlignment('center');
  sh.getRange(IN.FIRST, IN.C_ETP, MAKS_BARIS_FORMAT, IN.LAST - IN.C_ETP).setNumberFormat('0');
  sh.getRange(IN.FIRST, IN.C_ETP, MAKS_BARIS_FORMAT, IN.LAST - IN.C_ETP + 1).setBackground('#f3f3f3');
  sh.getRange(IN.FIRST, IN.C_NA, MAKS_BARIS_FORMAT, 2).setFontWeight('bold');
  sh.setFrozenRows(9); sh.setFrozenColumns(3);

  // Grup kolom (bisa dilipat)
  sh.getRange(1, IN.C_RTP, 1, IN.C_RSAS - IN.C_RTP + 1).shiftColumnGroupDepth(1);
  sh.getRange(1, IN.C_ETP, 1, N_ITEM).shiftColumnGroupDepth(1);
  sh.getColumnGroup(IN.C_RTP, 1).collapse();
  sh.getColumnGroup(IN.C_ETP, 1).collapse();

  // Proteksi mode peringatan
  [sh.getRange(1, 1, 9, IN.LAST),
   sh.getRange(IN.FIRST, 1, MAKS_BARIS_FORMAT, 3),
   sh.getRange(IN.FIRST, IN.C_ETP, MAKS_BARIS_FORMAT, IN.LAST - IN.C_ETP + 1)].forEach(function (r) {
    r.protect().setWarningOnly(true).setDescription('Rumus / identitas — sebaiknya tidak diubah');
  });
  sh.addDeveloperMetadata('rapor_km_sheet_ok');
}

/** Validasi & format bersyarat sheet nilai. Diterapkan ulang setiap menu 2 (memperbaiki aturan lama). */
function terapkanAturanInput_(sh) {
  var L = kolom_;
  // Validasi input: angka 0-100 atau BL
  var A = L(IN.C_TP) + IN.FIRST;
  var val = SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied(rumusAturan_(sh, '=OR(AND(ISNUMBER(' + A + '),' + A + '>=0,' + A + '<=100),UPPER(' + A + ')="BL")'))
    .setAllowInvalid(false).setHelpText('Isi angka 0–100, atau BL (belum mengumpulkan). Kosongkan bila belum diajarkan.').build();
  sh.getRange(IN.FIRST, IN.C_TP, MAKS_BARIS_FORMAT, IN.C_RSAS - IN.C_TP + 1).setDataValidation(val);

  // Format bersyarat
  var K = '$' + L(IN.C_INFO) + '$' + IN.R_KKTP;
  var rIn = sh.getRange(IN.FIRST, IN.C_TP, MAKS_BARIS_FORMAT, IN.C_RSAS - IN.C_TP + 1);
  var rAsli = sh.getRange(IN.FIRST, IN.C_TP, MAKS_BARIS_FORMAT, IN.C_SAS - IN.C_TP + 1);
  var rHasil = sh.getRange(IN.FIRST, IN.C_ETP, MAKS_BARIS_FORMAT, IN.C_NA - IN.C_ETP + 1);
  var rPred = sh.getRange(IN.FIRST, IN.C_PRED, MAKS_BARIS_FORMAT, 1);
  var H = L(IN.C_ETP) + IN.FIRST;
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(rumusAturan_(sh, '=UPPER(' + A + ')="BL"'))
      .setBackground('#f9cb9c').setRanges([rIn]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(rumusAturan_(sh, '=AND(ISNUMBER(' + A + '),' + A + '<' + K + ')'))
      .setBackground('#f4cccc').setFontColor('#990000').setRanges([rAsli]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(rumusAturan_(sh, '=AND(ISNUMBER(' + H + '),ROUND(' + H + ')<' + K + ')'))
      .setFontColor('#cc0000').setBold(true).setRanges([rHasil]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('D')
      .setFontColor('#cc0000').setBold(true).setRanges([rPred]).build()
  ]);

}

function siapkanDeskripsiTP_(ss, tingkat) {
  var sh = ss.getSheetByName(SH_DESK);
  if (!sh) {
    sh = ss.insertSheet(SH_DESK, 1);
    sh.getRange(1, 1, 1, 5).setValues([['Tingkat', 'LM', 'TP', 'Kode', 'Deskripsi singkat TP (contoh: Menulis teks prosedur sederhana)']])
      .setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, 4, 70); sh.setColumnWidth(5, 600);
  }
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]) === tingkat) return;
  var rows = [];
  for (var k = 1; k <= N_LM; k++) for (var j = 1; j <= N_TP; j++) rows.push([tingkat, k, j, 'LM' + k + '-TP' + j, '']);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
  sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (x) { x.remove(); });
  sh.getRange(2, 1, sh.getLastRow() - 1, 4).protect().setWarningOnly(true).setDescription('Kode TP');
}

/** Menu: kirim ulang KKTP dan bobot dari Master ke semua file Input periode ini. */
function kirimKonfigKeInput() {
  var model = bacaMaster(), n = 0;
  model.mapel.forEach(function (m) {
    var ss = bukaFile_(model, 'INPUT', m.Kode);
    if (!ss) return;
    tulisKonfigInput_(ss, model);
    ss.getSheets().forEach(function (sh) {
      var nama = sh.getName();
      if (nama === 'Petunjuk' || nama === SH_DESK || nama === SH_KONFIG) return;
      var t = /Pilihan$/.test(nama) ? nama.split(' ')[0] : (model.rombel.filter(function (r) { return r.Rombel === nama; })[0] || {}).Tingkat;
      if (!t) return;
      sh.getRange(IN.R_KKTP, IN.C_INFO).setValue(kktpMapel(model, m, String(t).toUpperCase()));
      sh.getRange(4, IN.C_INFO).setValue(guruMapel(model, m, nama));
    });
    n++;
  });
  return 'KKTP, guru, dan bobot diperbarui di ' + n + ' file Input.';
}

// =====================================================================
// FILE RAPOR KELAS
// =====================================================================
var TAB_RAPOR = ['Petunjuk', 'Presensi', 'Rapor', 'Perbaikan', 'Leger', '_info', '_siswa', '_rapor', '_perbaikan'];
function siapkanFileRapor_(ss) {
  var pet = ambilAtauBuatSheet_(ss, 'Petunjuk');
  var t = [
    ['FILE RAPOR KELAS'],
    [''],
    ['• Presensi: wali kelas mengisi jumlah hari Sakit / Izin / Alpa per siswa.'],
    ['• Rapor & Perbaikan: pratinjau satu siswa — pilih nama di sel kanan atas (kolom L / J).'],
    ['• Leger: nilai akhir semua mapel + peringkat (untuk internal, tidak dicetak di rapor).'],
    ['• Nilai di file ini diisi oleh script dari file Input guru. Untuk memperbarui / mencetak PDF satu kelas,'],
    ['  buka file MASTER > menu Rapor KM > 3 (tarik nilai) atau 4 / 5 (cetak PDF).'],
    ['• Jangan mengubah tab berawalan _ (data).']
  ];
  pet.getRange(1, 1, t.length, 1).setValues(t);
  pet.getRange('A1').setFontSize(14).setFontWeight('bold');
  pet.setColumnWidth(1, 900);

  var pr = ambilAtauBuatSheet_(ss, 'Presensi');
  pr.getRange(1, 1, 1, 6).setValues([['No', 'NIS', 'Nama', 'Sakit', 'Izin', 'Alpa']])
    .setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff');
  pr.setFrozenRows(1); pr.setColumnWidth(3, 260);

  ['_info', '_siswa', '_rapor', '_perbaikan'].forEach(function (n) { ambilAtauBuatSheet_(ss, n).hideSheet(); });
  ss.getSheetByName('_info').getRange(1, 1, INFO_KEYS.length, 1).setValues(INFO_KEYS.map(function (k) { return [k]; }));
  ss.getSheetByName('_siswa').getRange(1, 1, 1, 9).setValues([['No', 'NIS', 'NISN', 'Nama', 'L/P', 'Orang Tua', 'Jumlah', 'Rata-rata', 'Tunggakan']]);
  ss.getSheetByName('_rapor').getRange(1, 1, 1, 12).setValues([['NIS', 'No', 'Mapel', 'LM1', 'LM2', 'LM3', 'LM4', 'STS', 'SAS', 'NA', 'Predikat', 'KKTP']]);
  ss.getSheetByName('_perbaikan').getRange(1, 1, 1, 8).setValues([['NIS', 'No', 'Mapel', 'Guru', 'Bagian', 'Deskripsi', 'Nilai', 'Status']]);

  bangunTemplateRapor_(ambilAtauBuatSheet_(ss, 'Rapor'));
  bangunTemplatePerbaikan_(ambilAtauBuatSheet_(ss, 'Perbaikan'));
  ambilAtauBuatSheet_(ss, 'Leger');

  ['Petunjuk', 'Presensi', 'Rapor', 'Perbaikan', 'Leger'].forEach(function (n, i) {
    ss.setActiveSheet(ss.getSheetByName(n)); ss.moveActiveSheet(i + 1);
  });
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (def) ss.deleteSheet(def);
  if (!sudahJadi_(ss, FILE_OK)) ss.addDeveloperMetadata(FILE_OK);
  aturPenanda_(ss, ATURAN_RAPOR_OK, null);
  aturPenanda_(ss, KOP_OK, null);
}

function info_(key) { return '_info!$B$' + (INFO_KEYS.indexOf(key) + 1); }

function bangunTemplateRapor_(sh) {
  var O = RP.KOP, T1 = RP.TABLE_FIRST, TN = RP.TABLE_FIRST + RP.TABLE_ROWS - 1;
  var S = 'IFERROR(VLOOKUP($L$3,_siswa!$B:$I,', SE = ',FALSE),"")';
  sh.getImages().forEach(function (im) { im.remove(); });
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clear();
  sh.setColumnWidth(1, 32); sh.setColumnWidth(2, 246); sh.setColumnWidths(3, 6, 46);
  sh.setColumnWidth(9, 60); sh.setColumnWidth(10, 66); sh.setColumnWidth(11, 30); sh.setColumnWidth(12, 230);

  // Blok kop (baris 1..O): diisi gambar oleh pasangKop_, atau nama sekolah bila tidak ada gambar
  sh.getRange(1, 1, O, 10).merge().setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setFontSize(16).setFontWeight('bold');
  sh.getRange(O + 1, 1, 1, 10).merge().setFormula(lokal_(sh, '=' + info_('Judul Rapor')))
    .setFontSize(13).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setRowHeight(O + 1, 28); sh.setRowHeight(O + 2, 6);

  var id = [
    ['Nama Peserta Didik', '=": "&' + S + '3' + SE, 'Kelas', '=": "&' + info_('Rombel')],
    ['NIS / NISN', '=": "&$L$3&" / "&' + S + '2' + SE, 'Semester', '=": "&' + info_('Semester')],
    ['Nama Sekolah', '=": "&' + info_('Nama Sekolah'), 'Fase', '=": "&' + info_('Fase')],
    ['Tahun Pelajaran', '=": "&' + info_('Tahun Pelajaran'), '', '']
  ];
  // kiri: label A:B, isi C:H (lebar) — kanan: label I, isi J (isinya pendek)
  id.forEach(function (r, i) {
    var row = O + 3 + i;
    sh.getRange(row, 1, 1, 2).merge().setValue(r[0]);
    sh.getRange(row, 3, 1, 6).merge().setFormula(lokal_(sh, r[1]));
    if (r[2]) {
      sh.getRange(row, 9).setValue(r[2]);
      sh.getRange(row, 10).setFormula(lokal_(sh, r[3]));
    }
  });
  sh.setRowHeights(O + 3, 4, 19); sh.setRowHeight(O + 7, 8);

  // Header tabel (2 baris)
  var h1 = O + 8, h2 = O + 9;
  var hdr = function (c1, c2, baris, teks) { sh.getRange(h1, c1, baris, c2 - c1 + 1).merge().setValue(teks); };
  hdr(1, 1, 2, 'No'); hdr(2, 2, 2, 'Mata Pelajaran'); hdr(3, 6, 1, 'Rata-rata Lingkup Materi');
  sh.getRange(h2, 3, 1, 4).setValues([['LM1', 'LM2', 'LM3', 'LM4']]);
  hdr(7, 7, 2, 'STS'); hdr(8, 8, 2, 'SAS'); hdr(9, 9, 2, 'Nilai Akhir'); hdr(10, 10, 2, 'Predikat');
  sh.getRange(h1, 1, 2, 10).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setWrap(true).setBackground('#d9d9d9');

  // Isi tabel (spill dari _rapor) — kolom K = KKTP (disembunyikan)
  sh.getRange(T1, 1).setFormula(lokal_(sh, '=IFERROR(FILTER(_rapor!B2:L,_rapor!A2:A=$L$3),"")'));
  sh.getRange(T1, 3, RP.TABLE_ROWS, 8).setHorizontalAlignment('center');
  sh.getRange(T1, 1, RP.TABLE_ROWS, 1).setHorizontalAlignment('center');
  sh.getRange(h1, 1, TN - h1 + 1, 10).setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(T1, 2, RP.TABLE_ROWS, 1).setWrap(true);
  sh.getRange(T1, 1, RP.TABLE_ROWS, 10).setVerticalAlignment('middle');
  sh.autoResizeRows(T1, RP.TABLE_ROWS); // tinggi baris otomatis mengikuti isi

  var r = TN + 1;
  sh.getRange(r, 1, 1, 8).merge().setValue('Jumlah').setHorizontalAlignment('right').setFontWeight('bold');
  sh.getRange(r, 9).setFormula(lokal_(sh, '=' + S + '6' + SE)).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(r + 1, 1, 1, 8).merge().setValue('Rata-rata').setHorizontalAlignment('right').setFontWeight('bold');
  sh.getRange(r + 1, 9).setFormula(lokal_(sh, '=' + S + '7' + SE)).setHorizontalAlignment('center').setFontWeight('bold').setNumberFormat('0.00');
  sh.getRange(r, 1, 2, 10).setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(r + 2, 1, 1, 10).merge()
    .setValue('Nilai bercetak tebal/merah belum mencapai KKTP. Predikat: D = di bawah KKTP; rentang KKTP–100 dibagi tiga menjadi C, B, A.')
    .setFontSize(8).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(r + 2, 26);
  sh.setRowHeight(r + 3, 8);

  // Presensi
  var p = r + 4;
  sh.getRange(p, 2).setValue('Ketidakhadiran').setFontWeight('bold');
  [['Sakit', 4], ['Izin', 5], ['Tanpa Keterangan', 6]].forEach(function (x, i) {
    sh.getRange(p + 1 + i, 2).setValue(x[0]);
    sh.getRange(p + 1 + i, 3, 1, 2).merge()
      .setFormula(lokal_(sh, '=": "&N(IFERROR(VLOOKUP($L$3,Presensi!$B:$F,' + (x[1] - 1) + ',FALSE),0))&" hari"'));
  });
  sh.getRange(p, 2, 4, 3).setBorder(true, true, true, true, null, null, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sh.setRowHeights(p, 4, 18); sh.setRowHeight(p + 4, 10);

  // Tanda tangan
  var t = p + 5;
  sh.getRange(t, 7, 1, 4).merge().setFormula(lokal_(sh, '=' + info_('Tempat') + '&", "&' + info_('Tanggal Rapor'))).setHorizontalAlignment('center');
  sh.getRange(t + 1, 2).setValue('Orang Tua / Wali').setHorizontalAlignment('center');
  sh.getRange(t + 1, 7, 1, 4).merge().setValue('Wali Kelas').setHorizontalAlignment('center');
  sh.setRowHeights(t + 2, 3, 16);
  sh.getRange(t + 5, 2).setFormula(lokal_(sh, '=' + S + '5' + SE)).setHorizontalAlignment('center').setFontWeight('bold').setFontLine('underline');
  sh.getRange(t + 5, 7, 1, 4).merge().setFormula(lokal_(sh, '=' + info_('Wali Kelas'))).setHorizontalAlignment('center').setFontWeight('bold').setFontLine('underline');
  sh.getRange(t + 6, 7, 1, 4).merge().setFormula(lokal_(sh, '=IF(' + info_('NIP Wali Kelas') + '="","","NIP. "&' + info_('NIP Wali Kelas') + ')')).setHorizontalAlignment('center');
  sh.getRange(t + 7, 3, 1, 5).merge().setValue('Mengetahui,').setHorizontalAlignment('center');
  sh.getRange(t + 8, 3, 1, 5).merge().setValue('Kepala Sekolah').setHorizontalAlignment('center');
  sh.setRowHeights(t + 9, 3, 16);
  sh.getRange(t + 12, 3, 1, 5).merge().setFormula(lokal_(sh, '=' + info_('Kepala Sekolah'))).setHorizontalAlignment('center').setFontWeight('bold').setFontLine('underline');
  sh.getRange(t + 13, 3, 1, 5).merge().setFormula(lokal_(sh, '=IF(' + info_('NIP Kepala Sekolah') + '="","","NIP. "&' + info_('NIP Kepala Sekolah') + ')')).setHorizontalAlignment('center');

  // Pemilih siswa (kolom L, tidak ikut dicetak)
  sh.getRange('L1').setValue('Pilih siswa ▼').setFontWeight('bold').setBackground('#fff2cc');
  sh.getRange('L2').setBackground('#fff2cc');
  sh.getRange('L3').setFormula(lokal_(sh, '=IFERROR(INDEX(_siswa!B:B,MATCH(L2,_siswa!D:D,0)),"")')).setFontColor('#888888');
  sh.getRange('L4').setValue('Kolom K & L tidak ikut tercetak.').setFontColor('#888888').setFontSize(8);

  sh.hideColumns(11);
  sh.getRange(1, 1, t + 14, 10).setFontFamily('Arial');
  sh.setHiddenGridlines(true);
}

/** Format bersyarat template Rapor. Diterapkan ulang setiap menu 2. */
function terapkanAturanRapor_(ss) {
  var sh = ss.getSheetByName('Rapor');
  if (!sh) return;
  var T1 = RP.TABLE_FIRST;
  // Format bersyarat: baris judul kelompok & nilai di bawah KKTP
  var body = sh.getRange(T1, 1, RP.TABLE_ROWS, 10);
  var nilai = sh.getRange(T1, 3, RP.TABLE_ROWS, 7);
  var pred = sh.getRange(T1, 10, RP.TABLE_ROWS, 1);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(rumusAturan_(sh, '=AND($A' + T1 + '="",$B' + T1 + '<>"")'))
      .setBold(true).setBackground('#eef2f8').setRanges([body]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(rumusAturan_(sh, '=AND(ISNUMBER(C' + T1 + '),ISNUMBER($K' + T1 + '),C' + T1 + '<$K' + T1 + ')'))
      .setBold(true).setFontColor('#cc0000').setBackground('#fbe3e3').setRanges([nilai]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('D')
      .setBold(true).setFontColor('#cc0000').setBackground('#fbe3e3').setRanges([pred]).build()
  ]);
}

function bangunTemplatePerbaikan_(sh) {
  var O = RP.KOP, B1 = RP.PB_FIRST, BN = RP.PB_FIRST + RP.PB_ROWS - 1;
  var S = 'IFERROR(VLOOKUP($J$3,_siswa!$B:$I,', SE = ',FALSE),"")';
  sh.getImages().forEach(function (im) { im.remove(); });
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clear();
  [30, 150, 150, 72, 280, 45, 110, 70, 20, 230].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.getRange(1, 1, O, 8).merge().setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setFontSize(16).setFontWeight('bold');
  sh.getRange(O + 1, 1, 1, 8).merge().setValue('LAPORAN PERBAIKAN NILAI').setFontSize(13).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(O + 2, 1, 1, 8).merge().setFormula(lokal_(sh, '="Semester "&' + info_('Semester') + '&" — Tahun Pelajaran "&' + info_('Tahun Pelajaran')))
    .setHorizontalAlignment('center').setFontWeight('bold');
  sh.setRowHeight(O + 3, 8);
  var r1 = O + 4, r2 = O + 5;
  sh.getRange(r1, 1, 1, 2).merge().setValue('Nama');
  sh.getRange(r1, 3, 1, 3).merge().setFormula(lokal_(sh, '=": "&' + S + '3' + SE));
  sh.getRange(r1, 6, 1, 2).merge().setValue('Kelas');
  sh.getRange(r1, 8).setFormula(lokal_(sh, '=": "&' + info_('Rombel')));
  sh.getRange(r2, 1, 1, 2).merge().setValue('NIS');
  sh.getRange(r2, 3, 1, 3).merge().setFormula(lokal_(sh, '=": "&$J$3'));
  sh.getRange(r2, 6, 1, 2).merge().setValue('Data per');
  sh.getRange(r2, 8).setFormula(lokal_(sh, '=": "&' + info_('Diperbarui')));
  sh.getRange(O + 6, 1, 1, 8).merge()
    .setValue('Daftar di bawah adalah nilai yang belum mencapai KKTP atau belum dikumpulkan. Temui guru mapel untuk remedial / susulan, lalu minta paraf.')
    .setFontStyle('italic').setWrap(true).setFontSize(9);
  sh.setRowHeight(O + 6, 32); sh.setRowHeight(O + 7, 8);

  var h = O + 8;
  sh.getRange(h, 1, 1, 8).setValues([['No', 'Mata Pelajaran', 'Guru', 'Bagian', 'Materi / Deskripsi TP', 'Nilai', 'Status', 'Paraf Guru']])
    .setFontWeight('bold').setHorizontalAlignment('center').setBackground('#d9d9d9');
  sh.getRange(B1, 1).setFormula(lokal_(sh, '=IFERROR(FILTER(_perbaikan!B2:H,_perbaikan!A2:A=$J$3),"")'));
  sh.getRange(B1, 1, RP.PB_ROWS, 8).setVerticalAlignment('middle').setFontSize(9);
  sh.getRange(B1, 5, RP.PB_ROWS, 1).setWrap(true);
  sh.getRange(B1, 2, RP.PB_ROWS, 2).setWrap(true);
  sh.getRange(B1, 1, RP.PB_ROWS, 1).setHorizontalAlignment('center');
  sh.getRange(B1, 4, RP.PB_ROWS, 1).setHorizontalAlignment('center');
  sh.getRange(B1, 6, RP.PB_ROWS, 1).setHorizontalAlignment('center');
  sh.getRange(h, 1, RP.PB_ROWS + 1, 8).setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  var t = BN + 2;
  sh.getRange(t, 1, 1, 8).merge()
    .setValue('Catatan: nilai remedial / susulan yang dipakai paling tinggi sama dengan KKTP. Remedial tidak akan menurunkan nilai.')
    .setFontSize(8).setFontStyle('italic');
  sh.getRange(t + 2, 5, 1, 4).merge().setFormula(lokal_(sh, '=' + info_('Tempat') + '&", "&' + info_('Tanggal Rapor'))).setHorizontalAlignment('center');
  sh.getRange(t + 3, 5, 1, 4).merge().setValue('Wali Kelas').setHorizontalAlignment('center');
  sh.getRange(t + 7, 5, 1, 4).merge().setFormula(lokal_(sh, '=' + info_('Wali Kelas'))).setHorizontalAlignment('center').setFontWeight('bold').setFontLine('underline');

  sh.getRange('J1').setValue('Pilih siswa ▼').setFontWeight('bold').setBackground('#fff2cc');
  sh.getRange('J2').setBackground('#fff2cc');
  sh.getRange('J3').setFormula(lokal_(sh, '=IFERROR(INDEX(_siswa!B:B,MATCH(J2,_siswa!D:D,0)),"")')).setFontColor('#888888');
  sh.getRange('J4').setValue('Kolom J tidak ikut tercetak.').setFontColor('#888888').setFontSize(8);

  var st = sh.getRange(B1, 7, RP.PB_ROWS, 1);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Belum mengumpulkan').setBackground('#fce5cd').setBold(true).setRanges([st]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Remedial').setBackground('#f4cccc').setBold(true).setRanges([st]).build()
  ]);
  sh.getRange(1, 1, t + 8, 8).setFontFamily('Arial');
  sh.setHiddenGridlines(true);
}

/**
 * Pasang kop di atas sheet Rapor & Perbaikan. Gambar dari Pengaturan "Kop Rapor"; bila kosong,
 * blok kop berisi nama sekolah. Dijalankan setiap menu 2 agar perubahan kop ikut terbawa.
 */
var KOP_KOLOM = { Rapor: 10, Perbaikan: 8 };
function pasangKop_(ss, model) {
  var idKop = (String(model.p[P.KOP] || '').match(/[-\w]{25,}/) || [''])[0];
  var lengkap = Object.keys(KOP_KOLOM).every(function (n) {
    var s = ss.getSheetByName(n);
    return s && (idKop ? s.getImages().length > 0 : true);
  });
  if (lengkap && nilaiPenanda_(ss, KOP_OK) === idKop) return; // kop tidak berubah
  var kop = ambilKop_(model);
  aturPenanda_(ss, KOP_OK, idKop);
  Object.keys(KOP_KOLOM).forEach(function (nama) {
    var sh = ss.getSheetByName(nama);
    if (!sh) return;
    sh.getImages().forEach(function (im) { im.remove(); });
    var sel = sh.getRange(1, 1);
    if (!kop) {
      sel.setFormula(lokal_(sh, '=' + info_('Nama Sekolah')));
      sh.setRowHeights(1, RP.KOP, 12);
      return;
    }
    sel.setValue('');
    var lebar = 0;
    for (var c = 1; c <= KOP_KOLOM[nama]; c++) lebar += sh.getColumnWidth(c);
    var tinggi = Math.round(lebar * kop.rasio);
    sh.setRowHeights(1, RP.KOP, Math.ceil((tinggi + 4) / RP.KOP));
    sh.insertImage(kop.blob, 1, 1, 0, 2).setWidth(lebar).setHeight(tinggi);
  });
}

/** Ambil gambar kop (dengan cache) → { blob, rasio tinggi/lebar } atau null. */
function ambilKop_(model) {
  if ('_kop' in model) return model._kop;
  var teks = String(model.p[P.KOP] || '').trim();
  var m = teks.match(/[-\w]{25,}/);
  model._kop = null;
  if (!m) return null;
  var blob;
  try { blob = DriveApp.getFileById(m[0]).getBlob(); }
  catch (e) { throw new Error('Gambar kop tidak bisa dibuka. Periksa ID/link di Pengaturan "' + P.KOP + '".'); }
  // ukuran asli dari header PNG/JPEG; bawaan rasio kop sekolah bila tidak terbaca
  model._kop = { blob: blob, rasio: rasioGambar_(blob.getBytes()) || (253 / 971) };
  return model._kop;
}

function rasioGambar_(b) {
  var u = function (i) { return b[i] & 255; };
  if (u(0) === 0x89 && u(1) === 0x50) { // PNG
    var w = (u(16) << 24) | (u(17) << 16) | (u(18) << 8) | u(19), h = (u(20) << 24) | (u(21) << 16) | (u(22) << 8) | u(23);
    return w ? h / w : 0;
  }
  if (u(0) === 0xFF && u(1) === 0xD8) { // JPEG: cari penanda SOF
    var i = 2;
    while (i < b.length - 9) {
      if (u(i) !== 0xFF) { i++; continue; }
      var mk = u(i + 1), len = (u(i + 2) << 8) | u(i + 3);
      if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) {
        var hh = (u(i + 5) << 8) | u(i + 6), ww = (u(i + 7) << 8) | u(i + 8);
        return ww ? hh / ww : 0;
      }
      i += 2 + len;
    }
  }
  return 0;
}

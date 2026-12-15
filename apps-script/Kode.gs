/**
 * RAPOR KURIKULUM MERDEKA — script utama (terikat ke spreadsheet MASTER).
 * Berisi konstanta tata letak, menu, pembaca data Master, dan utilitas.
 */

// ====== Nama sheet di Master ======
var SH = {
  PETUNJUK: 'Petunjuk',
  PENGATURAN: 'Pengaturan',
  ROMBEL: 'Rombel',
  SISWA: 'Siswa',
  MAPEL: 'Mapel',
  PENGAMPU: 'Pengampu',
  PAKET: 'Paket',
  KOREKSI: 'Koreksi',
  FILES: 'Daftar File'
};

// ====== Label di sheet Pengaturan (kolom A) ======
var P = {
  SEKOLAH: 'Nama Sekolah',
  KOTA: 'Tempat Rapor (kota)',
  KEPSEK: 'Kepala Sekolah',
  NIP_KEPSEK: 'NIP Kepala Sekolah',
  TAPEL: 'Tahun Ajaran',
  SEMESTER: 'Semester',
  JENIS: 'Jenis Rapor',
  TANGGAL: 'Tanggal Rapor',
  KKTP: 'KKTP Default',
  BOBOT1: 'Bobot rata2(Harian, STS) %',
  BOBOT2: 'Bobot SAS %',
  KERTAS: 'Ukuran Kertas',
  KOP: 'Kop Rapor (ID / link gambar di Drive)',
  FOLDER_INDUK: 'ID Folder Induk (opsional)',
  FOLDER_SEMESTER: 'ID Folder Semester (otomatis)'
};

// ====== Header tabel Master ======
var H_ROMBEL = ['Rombel', 'Tingkat', 'Wali Kelas', 'NIP Wali Kelas'];
var H_SISWA = ['No', 'NIS', 'NISN', 'Nama', 'L/P', 'Rombel', 'Paket', 'Nama Ayah', 'Nama Ibu', 'Nama Wali', 'Status'];
var H_MAPEL = ['Kode', 'Nama Mapel', 'Kelompok', 'Urutan', 'Tingkat', 'Guru', 'KKTP X', 'KKTP XI', 'KKTP XII', 'Singkatan'];
var H_PENGAMPU = ['Kode Mapel', 'Kelompok Belajar', 'Guru'];
var H_PAKET = ['Kode Paket', 'Tingkat', 'Mapel Pilihan', 'Keterangan'];
var H_KOREKSI = ['NIS', 'Nama (info)', 'Kode Mapel', 'Aksi', 'Alasan'];
var H_FILES = ['Jenis', 'Kunci', 'Periode', 'Nama File', 'URL', 'ID', 'Diperbarui'];

var TINGKAT = ['X', 'XI', 'XII'];
var KELOMPOK = ['Umum', 'Pilihan', 'Mulok'];
var KELOMPOK_JUDUL = { Umum: 'Mata Pelajaran Umum', Pilihan: 'Mata Pelajaran Pilihan', Mulok: 'Muatan Lokal' };

// ====== Tata letak sheet kelompok di file INPUT NILAI ======
var N_LM = 4, N_TP = 5, N_ITEM = N_LM * N_TP; // 20 TP
var IN = {
  R_KKTP: 5, C_INFO: 3,          // C2..C5 = mapel, kelompok, guru, KKTP
  FIRST: 10,                      // baris data pertama
  C_NO: 1, C_NIS: 2, C_NAMA: 3,
  C_TP: 4,                        // 20 kolom nilai asli TP (D..W)
  C_STS: 24, C_SAS: 25,
  C_RTP: 26,                      // 20 kolom remedial TP
  C_RSTS: 46, C_RSAS: 47,
  C_ETP: 48,                      // 20 kolom TP efektif (hasil)
  C_LM: 68,                       // LM1..LM4
  C_RH: 72, C_ESTS: 73, C_ESAS: 74, C_NA: 75, C_PRED: 76,
  LAST: 76
};
var SH_DESK = 'Deskripsi TP';
var SH_KONFIG = '_konfig';

// ====== Tata letak file RAPOR KELAS ======
var RP = {
  KOP: 7,                            // baris 1..7 = blok kop (gambar)
  TABLE_FIRST: 17, TABLE_ROWS: 22,   // baris tabel nilai di sheet Rapor (KOP + 10)
  PB_FIRST: 16, PB_ROWS: 40          // baris tabel di sheet Perbaikan (KOP + 9)
};
var INFO_KEYS = ['Nama Sekolah', 'Tempat', 'Kepala Sekolah', 'NIP Kepala Sekolah', 'Rombel', 'Tingkat', 'Fase',
  'Wali Kelas', 'NIP Wali Kelas', 'Tahun Ajaran', 'Semester', 'Tanggal Rapor', 'Judul Rapor', 'Diperbarui'];

// =====================================================================
// MENU
// =====================================================================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Rapor KM')
    .addItem('1. Siapkan / perbaiki struktur Master', 'menuSetup')
    .addItem('2. Buat / perbarui file semester (Input & Rapor)', 'menuGenerate')
    .addSeparator()
    .addItem('3. Tarik nilai ke Rapor — semua kelas', 'menuSinkronSemua')
    .addItem('3b. Tarik nilai ke Rapor — pilih kelas', 'menuSinkronSatu')
    .addSeparator()
    .addItem('4. Cetak PDF Rapor satu kelas', 'menuCetakRapor')
    .addItem('5. Cetak PDF Laporan Perbaikan satu kelas', 'menuCetakPerbaikan')
    .addSeparator()
    .addItem('Kirim ulang KKTP & bobot ke file Input', 'menuKirimKonfig')
    .addSubMenu(SpreadsheetApp.getUi().createMenu('Data uji')
      .addItem('Isi Master dengan data uji (file BIG)', 'menuDataUji')
      .addItem('Isi nilai uji B. Inggris ke file Input', 'menuNilaiUji'))
    .addToUi();
}

function menuSetup() { jalankan_(function () { setupMaster(); return 'Struktur Master siap. Lengkapi sheet Pengaturan, Rombel, Siswa, Mapel, Paket.'; }); }
function menuGenerate() { jalankan_(function () { return generateSemester(); }); }
function menuSinkronSemua() {
  jalankan_(function () {
    var m = bacaMaster();
    var hasil = m.rombel.map(function (r) { return sinkronRombel(r.Rombel, m); });
    return 'Nilai ditarik untuk: ' + hasil.join(', ');
  });
}
function menuSinkronSatu() {
  var r = pilihRombel_(); if (!r) return;
  jalankan_(function () { return 'Nilai ditarik untuk: ' + sinkronRombel(r); });
}
function menuCetakRapor() {
  var r = pilihRombel_(); if (!r) return;
  jalankan_(function () { return cetakPdf(r, 'RAPOR'); });
}
function menuCetakPerbaikan() {
  var r = pilihRombel_(); if (!r) return;
  jalankan_(function () { return cetakPdf(r, 'PERBAIKAN'); });
}
function menuKirimKonfig() { jalankan_(function () { return kirimKonfigKeInput(); }); }
function menuDataUji() { jalankan_(function () { return isiDataUji(); }); }
function menuNilaiUji() { jalankan_(function () { return isiNilaiUji(); }); }

function jalankan_(fn) {
  var ui = SpreadsheetApp.getUi();
  try {
    var pesan = fn();
    if (pesan) ui.alert('Selesai', String(pesan), ui.ButtonSet.OK);
  } catch (e) {
    ui.alert('Gagal', String(e && e.message ? e.message : e), ui.ButtonSet.OK);
    throw e;
  }
}

function pilihRombel_() {
  var ui = SpreadsheetApp.getUi();
  var daftar = bacaTabel_(sheetMaster_(SH.ROMBEL)).map(function (r) { return String(r.Rombel); });
  var res = ui.prompt('Pilih kelas', 'Ketik nama rombel persis (' + daftar.join(', ') + '):', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return null;
  var v = res.getResponseText().trim();
  var cocok = daftar.filter(function (d) { return d.toUpperCase() === v.toUpperCase(); });
  if (!cocok.length) { ui.alert('Rombel "' + v + '" tidak ada di sheet Rombel.'); return null; }
  return cocok[0];
}

// =====================================================================
// PEMBACA DATA MASTER
// =====================================================================
function sheetMaster_(nama) {
  var sh = SpreadsheetApp.getActive().getSheetByName(nama);
  if (!sh) throw new Error('Sheet "' + nama + '" tidak ada. Jalankan menu 1 (Siapkan struktur Master).');
  return sh;
}

/** Baca tabel dengan header di baris 1 → array objek. Baris dengan kolom pertama kosong dilewati. */
function bacaTabel_(sh) {
  var v = sh.getDataRange().getValues();
  if (v.length < 2) return [];
  var h = v[0].map(function (x) { return String(x).trim(); });
  var out = [];
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]).trim() === '') continue;
    var o = { _row: i + 1 };
    h.forEach(function (k, j) { if (k) o[k] = typeof v[i][j] === 'string' ? v[i][j].trim() : v[i][j]; });
    out.push(o);
  }
  return out;
}

function bacaPengaturan_() {
  var v = sheetMaster_(SH.PENGATURAN).getDataRange().getValues();
  var o = {};
  v.forEach(function (r) { if (r[0] !== '') o[String(r[0]).trim()] = r[1]; });
  if (!(P.TAPEL in o) && 'Tahun Pelajaran' in o) o[P.TAPEL] = o['Tahun Pelajaran']; // Master lama
  return o;
}

function tulisPengaturan_(label, nilai) {
  var sh = sheetMaster_(SH.PENGATURAN);
  var v = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (var i = 0; i < v.length; i++) {
    if (String(v[i][0]).trim() === label) { sh.getRange(i + 1, 2).setValue(nilai); return; }
  }
  sh.appendRow([label, nilai, '']);
}

/** Model lengkap Master. */
function bacaMaster() {
  var p = bacaPengaturan_();
  var model = {
    p: p,
    kktpDefault: angka_(p[P.KKTP], 80),
    bobot1: angka_(p[P.BOBOT1], 70),
    bobot2: angka_(p[P.BOBOT2], 30),
    rombel: bacaTabel_(sheetMaster_(SH.ROMBEL)),
    siswa: bacaTabel_(sheetMaster_(SH.SISWA)).filter(function (s) {
      return String(s.Status || 'Aktif').toUpperCase() !== 'KELUAR' && s.Nama;
    }),
    mapel: bacaTabel_(sheetMaster_(SH.MAPEL)),
    pengampu: {},
    paket: {},
    koreksi: bacaTabel_(sheetMaster_(SH.KOREKSI)),
    files: {}
  };
  model.siswa.forEach(function (s) { s.NIS = String(s.NIS); });
  model.mapel.forEach(function (m) {
    m.Kode = String(m.Kode);
    m.tingkatList = String(m.Tingkat || TINGKAT.join(',')).split(',').map(function (t) { return t.trim().toUpperCase(); }).filter(String);
    m.Urutan = angka_(m.Urutan, 99);
    if (KELOMPOK.indexOf(m.Kelompok) < 0) m.Kelompok = 'Umum';
  });
  model.mapel.sort(function (a, b) {
    return KELOMPOK.indexOf(a.Kelompok) - KELOMPOK.indexOf(b.Kelompok) || a.Urutan - b.Urutan;
  });
  bacaTabel_(sheetMaster_(SH.PENGAMPU)).forEach(function (r) {
    model.pengampu[String(r['Kode Mapel']) + '|' + String(r['Kelompok Belajar'])] = r.Guru;
  });
  bacaTabel_(sheetMaster_(SH.PAKET)).forEach(function (r) {
    model.paket[String(r['Kode Paket'])] = String(r['Mapel Pilihan'] || '').split(',')
      .map(function (k) { return k.trim(); }).filter(String);
  });
  model.periode = periode_(p);
  bacaTabel_(sheetMaster_(SH.FILES)).forEach(function (r) {
    if (String(r.Periode) === model.periode) model.files[r.Jenis + '|' + r.Kunci] = { id: r.ID, row: r._row };
  });
  var tingkatRombel = {};
  model.rombel.forEach(function (r) { r.Rombel = String(r.Rombel); tingkatRombel[r.Rombel] = String(r.Tingkat).toUpperCase(); });
  model.siswa.forEach(function (s) {
    s.Rombel = String(s.Rombel);
    s.tingkat = tingkatRombel[s.Rombel];
    if (!s.tingkat) throw new Error('Siswa ' + s.Nama + ': rombel "' + s.Rombel + '" tidak ada di sheet Rombel.');
  });
  return model;
}

// =====================================================================
// LOGIKA KEANGGOTAAN MAPEL
// =====================================================================
/** Daftar mapel yang diambil seorang siswa (sudah terurut kelompok + urutan). */
function mapelSiswa(model, s) {
  var pilihanPaket = model.paket[String(s.Paket || '')] || [];
  var kode = {};
  model.mapel.forEach(function (m) {
    if (m.tingkatList.indexOf(s.tingkat) < 0) return;
    if (m.Kelompok === 'Pilihan' && pilihanPaket.indexOf(m.Kode) < 0) return;
    kode[m.Kode] = true;
  });
  model.koreksi.forEach(function (k) {
    if (String(k.NIS) !== s.NIS) return;
    var aksi = String(k.Aksi).toUpperCase();
    if (aksi === 'TAMBAH') kode[String(k['Kode Mapel'])] = true;
    if (aksi === 'HAPUS') delete kode[String(k['Kode Mapel'])];
  });
  return model.mapel.filter(function (m) { return kode[m.Kode]; });
}

/** Nama sheet kelompok belajar untuk mapel m dan siswa s. */
function kelompokBelajar(m, s) {
  return m.Kelompok === 'Pilihan' ? s.tingkat + ' Pilihan' : s.Rombel;
}

function kktpMapel(model, m, tingkat) {
  return angka_(m['KKTP ' + tingkat], model.kktpDefault);
}

function guruMapel(model, m, kb) {
  return model.pengampu[m.Kode + '|' + kb] || m.Guru || '';
}

function fase_(tingkat) { return tingkat === 'X' ? 'E' : 'F'; }

// =====================================================================
// LOGIKA NILAI (dipakai juga di uji lokal)
// =====================================================================
/** Batas predikat relatif KKTP, dibandingkan dengan NA yang sudah dibulatkan. */
function predikat(na, kktp) {
  if (na === '' || na === null || na === undefined) return '';
  var n = Math.round(na), langkah = (100 - kktp) / 3;
  if (n < kktp) return 'D';
  if (n < kktp + langkah) return 'C';
  if (n < kktp + 2 * langkah) return 'B';
  return 'A';
}

/** Nilai efektif satu item (TP/STS/SAS): MAX(asli, MIN(remedial, KKTP)); '' bila keduanya kosong. */
function nilaiEfektif(asli, rem, kktp) {
  var kosongA = String(asli === null || asli === undefined ? '' : asli).trim() === '';
  var kosongR = String(rem === null || rem === undefined ? '' : rem).trim() === '';
  if (kosongA && kosongR) return '';
  var a = typeof asli === 'number' ? asli : 0;          // 'BL' / teks lain = 0
  var r = typeof rem === 'number' ? Math.min(rem, kktp) : 0;
  return Math.max(a, r);
}

// =====================================================================
// UTILITAS
// =====================================================================
function angka_(v, def) {
  if (v === '' || v === null || v === undefined) return def;
  var n = Number(v);
  return isNaN(n) ? def : n;
}

function kolom_(n) {
  var s = '';
  while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - m) / 26); }
  return s;
}

function bulat_(v) { return typeof v === 'number' ? Math.round(v) : ''; }

/**
 * Pemisah argumen rumus mengikuti locale spreadsheet: locale seperti Indonesia (desimal koma)
 * memakai ";". Semua rumus di kode ditulis dengan "," lalu diubah lewat lokal_() sebelum dipasang.
 * Pemisah dideteksi sekali per spreadsheet dari tampilan 1/2 ("0,5" -> ";").
 */
var PEMISAH_ = {};
function pemisah_(sh) {
  var ss = sh.getParent(), id = ss.getId();
  if (!(id in PEMISAH_)) {
    var sel = sh.getRange(sh.getMaxRows(), sh.getMaxColumns());
    sel.setFormula('=1/2').setNumberFormat('0.0');
    SpreadsheetApp.flush();
    var tampil = sel.getDisplayValue();
    sel.clear();
    PEMISAH_[id] = tampil.indexOf(',') >= 0 ? ';' : ',';
  }
  return PEMISAH_[id];
}

/** Ubah "," pemisah argumen menjadi ";" bila perlu. Koma di dalam teks "..." tidak diubah. */
function lokal_(sh, f) {
  if (pemisah_(sh) === ',') return f;
  return ubahPemisah_(f);
}

function ubahPemisah_(f) {
  var out = '', kutip = false;
  for (var i = 0; i < f.length; i++) {
    var c = f.charAt(i);
    if (c === '"') kutip = !kutip;
    out += (!kutip && c === ',') ? ';' : c;
  }
  return out;
}

function rumusAturan_(sh, f) { return lokal_(sh, f); }

function sudahJadi_(obj, kunci) {
  return obj.getDeveloperMetadata().some(function (m) { return m.getKey() === kunci; });
}

/** Nilai penanda (developer metadata) atau null bila tidak ada. */
function nilaiPenanda_(obj, kunci) {
  var m = obj.getDeveloperMetadata().filter(function (x) { return x.getKey() === kunci; })[0];
  return m ? String(m.getValue() || '') : null;
}

/** Ganti penanda: hapus yang lama, lalu (bila nilai bukan null) pasang dengan nilai baru. */
function aturPenanda_(obj, kunci, nilai) {
  obj.getDeveloperMetadata().forEach(function (x) { if (x.getKey() === kunci) x.remove(); });
  if (nilai !== null) obj.addDeveloperMetadata(kunci, String(nilai));
}

/** Pastikan sheet punya minimal sekian baris & kolom (sheet baru hanya 1000 baris x 26 kolom). */
function pastikanUkuran_(sh, baris, kolom) {
  if (sh.getMaxRows() < baris) sh.insertRowsAfter(sh.getMaxRows(), baris - sh.getMaxRows());
  if (sh.getMaxColumns() < kolom) sh.insertColumnsAfter(sh.getMaxColumns(), kolom - sh.getMaxColumns());
}

function ambilAtauBuatSheet_(ss, nama) {
  return ss.getSheetByName(nama) || ss.insertSheet(nama);
}

function formatTanggal_(v) {
  if (v instanceof Date) {
    var bln = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return v.getDate() + ' ' + bln[v.getMonth()] + ' ' + v.getFullYear();
  }
  return String(v || '');
}

function periode_(p) { return String(p[P.TAPEL] || '') + ' ' + String(p[P.SEMESTER] || ''); }

function catatFile_(model, jenis, kunci, ss) {
  var sh = sheetMaster_(SH.FILES);
  var v = sh.getDataRange().getValues();
  var row = [jenis, kunci, model.periode, ss.getName(), ss.getUrl(), ss.getId(), new Date()];
  model.files[jenis + '|' + kunci] = { id: ss.getId() };
  for (var i = 1; i < v.length; i++) {
    if (v[i][0] === jenis && String(v[i][1]) === String(kunci) && String(v[i][2]) === model.periode) {
      sh.getRange(i + 1, 1, 1, row.length).setValues([row]); return;
    }
  }
  sh.appendRow(row);
}

function bukaFile_(model, jenis, kunci) {
  var f = model.files[jenis + '|' + kunci];
  if (!f || !f.id) return null;
  var file;
  try { file = DriveApp.getFileById(f.id); } catch (e) { return null; } // dihapus permanen → dibuat baru oleh menu 2
  if (file.isTrashed()) {
    throw new Error('File "' + file.getName() + '" ada di Sampah Google Drive. Pulihkan dari Sampah (nilainya masih utuh), ' +
      'atau hapus permanen dari Sampah bila memang ingin dibuatkan file baru yang kosong lewat menu 2.');
  }
  return SpreadsheetApp.openById(f.id);
}

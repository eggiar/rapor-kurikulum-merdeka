/**
 * Membangun / memperbaiki struktur spreadsheet MASTER.
 * Aman dijalankan berulang: sheet & data yang sudah ada tidak ditimpa.
 */
function setupMaster() {
  var ss = SpreadsheetApp.getActive();

  buatPetunjukMaster_(ss);
  buatPengaturan_(ss);
  buatTabel_(ss, SH.ROMBEL, H_ROMBEL, [80, 70, 260, 160]);
  buatTabel_(ss, SH.SISWA, H_SISWA, [40, 80, 100, 260, 40, 70, 70, 180, 180, 180, 70]);
  buatTabel_(ss, SH.MAPEL, H_MAPEL, [70, 300, 80, 60, 90, 220, 60, 60, 60, 80]);
  buatTabel_(ss, SH.PENGAMPU, H_PENGAMPU, [90, 140, 260]);
  buatTabel_(ss, SH.PAKET, H_PAKET, [90, 70, 380, 260]);
  buatTabel_(ss, SH.KOREKSI, H_KOREKSI, [80, 220, 90, 80, 260]);
  buatTabel_(ss, SH.FILES, H_FILES, [70, 120, 130, 320, 380, 200, 140]);

  // Mapel bawaan bila kosong
  var shM = ss.getSheetByName(SH.MAPEL);
  if (shM.getLastRow() < 2) {
    var X = 'X', XI_XII = 'XI,XII', ALL = 'X,XI,XII';
    var d = [
      ['PAI', 'Pendidikan Agama Islam dan Budi Pekerti', 'Umum', 1, ALL, 'PAI'],
      ['PP', 'Pendidikan Pancasila', 'Umum', 2, ALL, 'PP'],
      ['BIND', 'Bahasa Indonesia', 'Umum', 3, ALL, 'BIN'],
      ['MTK', 'Matematika', 'Umum', 4, ALL, 'MTK'],
      ['ING', 'Bahasa Inggris', 'Umum', 5, ALL, 'BIG'],
      ['PJOK', 'Pendidikan Jasmani, Olahraga, dan Kesehatan', 'Umum', 6, ALL, 'PJOK'],
      ['SEJ', 'Sejarah', 'Umum', 7, ALL, 'SEJ'],
      ['SENI', 'Seni dan Prakarya', 'Umum', 8, ALL, 'SBP'],
      ['INF', 'Informatika', 'Umum', 9, X, 'INF'],
      ['FIS', 'Fisika', 'Umum', 10, X, 'FIS'],
      ['KIM', 'Kimia', 'Umum', 11, X, 'KIM'],
      ['BIO', 'Biologi', 'Umum', 12, X, 'BIO'],
      ['SOS', 'Sosiologi', 'Umum', 13, X, 'SOS'],
      ['EKO', 'Ekonomi', 'Umum', 14, X, 'EKO'],
      ['GEO', 'Geografi', 'Umum', 15, X, 'GEO'],
      ['FIS-P', 'Fisika', 'Pilihan', 1, XI_XII, 'FIS'],
      ['KIM-P', 'Kimia', 'Pilihan', 2, XI_XII, 'KIM'],
      ['BIO-P', 'Biologi', 'Pilihan', 3, XI_XII, 'BIO'],
      ['MTK-TL', 'Matematika Tingkat Lanjut', 'Pilihan', 4, XI_XII, 'MTL'],
      ['ING-TL', 'Bahasa Inggris Tingkat Lanjut', 'Pilihan', 5, XI_XII, 'BIG-TL'],
      ['EKO-P', 'Ekonomi', 'Pilihan', 6, XI_XII, 'EKO'],
      ['SOS-P', 'Sosiologi', 'Pilihan', 7, XI_XII, 'SOS'],
      ['GEO-P', 'Geografi', 'Pilihan', 8, XI_XII, 'GEO'],
      ['INF-P', 'Informatika', 'Pilihan', 9, XI_XII, 'INF'],
      ['BDAE', 'Bahasa Daerah', 'Mulok', 1, ALL, 'BDA']
    ].map(function (r) { return [r[0], r[1], r[2], r[3], r[4], '', '', '', '', r[5]]; });
    shM.getRange(2, 1, d.length, H_MAPEL.length).setValues(d);
  }

  // Validasi
  var maks = 1000;
  var daftar = function (arr) { return SpreadsheetApp.newDataValidation().requireValueInList(arr, true).setAllowInvalid(false).build(); };
  var dariRange = function (sheet, a1) {
    return SpreadsheetApp.newDataValidation().requireValueInRange(ss.getSheetByName(sheet).getRange(a1), true).setAllowInvalid(true).build();
  };
  ss.getSheetByName(SH.ROMBEL).getRange(2, 2, maks).setDataValidation(daftar(TINGKAT));
  var shS = ss.getSheetByName(SH.SISWA);
  shS.getRange(2, 5, maks).setDataValidation(daftar(['L', 'P']));
  shS.getRange(2, 6, maks).setDataValidation(dariRange(SH.ROMBEL, 'A2:A'));
  shS.getRange(2, 7, maks).setDataValidation(dariRange(SH.PAKET, 'A2:A'));
  shS.getRange(2, 11, maks).setDataValidation(daftar(['Aktif', 'Keluar']));
  shS.getRange(2, 2, maks, 2).setNumberFormat('@');
  shM.getRange(2, 3, maks).setDataValidation(daftar(KELOMPOK));
  ss.getSheetByName(SH.PAKET).getRange(2, 2, maks).setDataValidation(daftar(['XI', 'XII', 'XI,XII']));
  ss.getSheetByName(SH.KOREKSI).getRange(2, 4, maks).setDataValidation(daftar(['TAMBAH', 'HAPUS']));
  ss.getSheetByName(SH.KOREKSI).getRange(2, 3, maks).setDataValidation(dariRange(SH.MAPEL, 'A2:A'));
  ss.getSheetByName(SH.PENGAMPU).getRange(2, 1, maks).setDataValidation(dariRange(SH.MAPEL, 'A2:A'));
  ss.getSheetByName(SH.KOREKSI).getRange(2, 1, maks).setNumberFormat('@');

  // Urutan tab
  [SH.PETUNJUK, SH.PENGATURAN, SH.ROMBEL, SH.SISWA, SH.MAPEL, SH.PENGAMPU, SH.PAKET, SH.KOREKSI, SH.FILES]
    .forEach(function (n, i) { ss.setActiveSheet(ss.getSheetByName(n)); ss.moveActiveSheet(i + 1); });
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  ss.setActiveSheet(ss.getSheetByName(SH.PETUNJUK));
}

function buatTabel_(ss, nama, header, lebar) {
  var sh = ambilAtauBuatSheet_(ss, nama);
  var ada = sh.getLastColumn() > 0 ? sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), header.length)).getValues()[0] : [];
  if (String(ada[0] || '') === '') {
    sh.getRange(1, 1, 1, header.length).setValues([header]);
  } else {
    // tambahkan header yang belum ada di ujung kanan
    header.forEach(function (h) {
      if (ada.indexOf(h) < 0) sh.getRange(1, sh.getLastColumn() + 1).setValue(h);
    });
  }
  sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  (lebar || []).forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  return sh;
}

function buatPengaturan_(ss) {
  var sh = ambilAtauBuatSheet_(ss, SH.PENGATURAN);
  var bawaan = [
    [P.SEKOLAH, 'SMA SYARIF HIDAYATULLAH GRATI', ''],
    [P.KOTA, 'Grati', 'Dipakai di "Grati, 17 Desember 2026"'],
    [P.KEPSEK, '', ''],
    [P.NIP_KEPSEK, '', 'Kosongkan bila tidak ada'],
    [P.TAPEL, '2026/2027', ''],
    [P.SEMESTER, 'Ganjil', 'Ganjil / Genap'],
    [P.JENIS, 'STS', 'STS = rapor tengah semester, SAS = rapor akhir semester (hanya mengubah judul)'],
    [P.TANGGAL, new Date(), 'Tanggal di tanda tangan rapor'],
    [P.KKTP, 80, 'Dipakai bila KKTP per tingkat di sheet Mapel kosong'],
    [P.BOBOT1, 70, 'NA = Bobot1% x rata2(Rata-rata Harian, STS) + Bobot2% x SAS'],
    [P.BOBOT2, 30, ''],
    [P.KERTAS, 'F4', 'A4 / F4'],
    [P.KOP, '', 'Unggah gambar kop (PNG/JPG) ke Drive, lalu tempel link atau ID-nya di sini. Kosong = nama sekolah saja'],
    [P.FOLDER_INDUK, '', 'ID folder Drive tempat folder semester dibuat. Kosong = folder tempat Master berada'],
    [P.FOLDER_SEMESTER, '', 'Diisi otomatis oleh menu 2']
  ];
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, 3).setValues([['Pengaturan', 'Nilai', 'Keterangan']]);
  var ada = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(function (r) { return String(r[0]).trim(); });
  bawaan.forEach(function (r) { if (ada.indexOf(r[0]) < 0) sh.appendRow(r); });
  sh.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff');
  sh.setColumnWidth(1, 240); sh.setColumnWidth(2, 260); sh.setColumnWidth(3, 520);
  sh.setFrozenRows(1);
  var v = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  v.forEach(function (r, i) {
    var cell = sh.getRange(i + 1, 2);
    if (r[0] === P.SEMESTER) cell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Ganjil', 'Genap']).build());
    if (r[0] === P.JENIS) cell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['STS', 'SAS']).build());
    if (r[0] === P.KERTAS) cell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['A4', 'F4']).build());
    if (r[0] === P.TANGGAL) cell.setNumberFormat('d mmmm yyyy');
  });
}

function buatPetunjukMaster_(ss) {
  var sh = ambilAtauBuatSheet_(ss, SH.PETUNJUK);
  if (sh.getLastRow() > 0) return;
  var t = [
    ['RAPOR KURIKULUM MERDEKA — FILE MASTER'],
    [''],
    ['LANGKAH AWAL SEMESTER (operator/kurikulum)'],
    ['1. Isi sheet Pengaturan (nama sekolah, kepala sekolah, tahun pelajaran, semester, KKTP default, bobot).'],
    ['2. Isi sheet Rombel (nama rombel, tingkat X/XI/XII, wali kelas).'],
    ['3. Isi sheet Mapel: Kelompok (Umum/Pilihan/Mulok), Urutan di rapor, Tingkat yang mengambil (mis. X,XI,XII), Guru, KKTP per tingkat bila beda dari default.'],
    ['   - Bila guru berbeda per kelas, isi sheet Pengampu (Kode Mapel + Kelompok Belajar, mis. "X.1" atau "XI Pilihan").'],
    ['4. Isi sheet Paket (kelas XI/XII): kode paket + daftar kode mapel pilihan dipisah koma, mis. FIS-P,KIM-P,BIO-P,MTK-TL.'],
    ['5. Isi sheet Siswa (NIS wajib & unik, rombel, paket untuk XI/XII, nama orang tua).'],
    ['6. Pengecualian pilihan per siswa: sheet Koreksi (TAMBAH / HAPUS kode mapel).'],
    ['7. Menu Rapor KM > 2. Buat / perbarui file semester. File Input (per mapel) dan Rapor (per rombel) dibuat di folder semester; link ada di sheet Daftar File.'],
    ['8. Bagikan (Share) folder semester ke semua guru sebagai Editor.'],
    [''],
    ['SELAMA SEMESTER'],
    ['- Guru mapel mengisi nilai di file Input: angka 0-100, BL = belum mengumpulkan (dihitung 0), kosong = belum diajarkan.'],
    ['- Remedial/susulan diisi di kolom REMEDIAL (nilai yang dipakai maksimal KKTP, tidak pernah menurunkan nilai).'],
    ['- Guru mengisi deskripsi singkat tiap TP di sheet "Deskripsi TP" (muncul di Laporan Perbaikan).'],
    ['- Wali kelas mengisi Presensi di file Rapor kelasnya.'],
    ['- Menu 3: tarik nilai ke file Rapor (pratinjau di sheet Rapor / Perbaikan, dan Leger).'],
    ['- Menu 4 / 5: buat PDF satu kelas (otomatis menarik nilai dulu). PDF tersimpan di folder PDF.'],
    [''],
    ['Siswa baru / pindah: ubah sheet Siswa, lalu jalankan menu 2 lagi (siswa baru ditambahkan di bawah; nilai lama tidak terhapus).'],
    ['Ubah KKTP/bobot di tengah semester: ubah di Master, lalu menu "Kirim ulang KKTP & bobot ke file Input".']
  ];
  sh.getRange(1, 1, t.length, 1).setValues(t);
  sh.getRange('A1').setFontSize(14).setFontWeight('bold');
  [3, 14].forEach(function (r) { sh.getRange(r, 1).setFontWeight('bold'); });
  sh.setColumnWidth(1, 1000);
}

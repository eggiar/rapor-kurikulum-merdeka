/**
 * Petunjuk & contoh pengisian untuk semua sheet:
 *  - sheet "Petunjuk" di Master, file Input, dan file Rapor (berisi alur + tabel contoh);
 *  - catatan (note) di setiap judul kolom: arahkan kursor ke judul kolom untuk membacanya.
 * Contoh di sini HANYA di sheet Petunjuk / catatan, tidak pernah ditulis ke tabel data.
 */
var PETUNJUK_OK = 'rapor_km_petunjuk_v1'; // naikkan bila isi petunjuk diubah

// ---------------------------------------------------------------------
// Catatan judul kolom di sheet Master
// ---------------------------------------------------------------------
var CATATAN_MASTER = {
  Pengaturan: {
    'Pengaturan': 'Nama pengaturan. Jangan diubah atau dihapus — script membaca baris berdasarkan teks kolom ini.',
    'Nilai': 'Isi pengaturan di kolom ini.\nContoh: Tahun Ajaran = 2026/2027, Semester = Ganjil, KKTP Default = 80.',
    'Keterangan': 'Penjelasan setiap pengaturan (boleh dibaca saja).'
  },
  Rombel: {
    'Rombel': 'Nama rombongan belajar, persis seperti yang ingin tampil di rapor. Harus unik.\nContoh: X.1, X.2, XI, XII\n\nNama ini juga menjadi nama tab di file Input dan nama file Rapor — jangan diganti di tengah semester.',
    'Tingkat': 'Pilih X, XI, atau XII.\nContoh: rombel "X.2" → X',
    'Wali Kelas': 'Nama lengkap dengan gelar, tampil di tanda tangan rapor.\nContoh: Siti Aminah, S.Pd.',
    'NIP Wali Kelas': 'Boleh kosong. Bila diisi, tampil "NIP. ..." di bawah nama wali kelas.\nContoh: 198001012005012001'
  },
  Siswa: {
    'No': 'Nomor urut (bebas, hanya untuk memudahkan).',
    'NIS': 'WAJIB dan UNIK. Kunci utama siswa di semua file — jangan diubah setelah nilai diisi.\nContoh: 1026',
    'NISN': 'Contoh: 0105622083 (ketik apa adanya, angka 0 di depan tetap tersimpan).',
    'Nama': 'Nama lengkap siswa, sesuai rapor.\nContoh: CONTOH NAMA SISWA',
    'L/P': 'Pilih L atau P.',
    'Rombel': 'Pilih dari daftar (sheet Rombel).\nContoh: XI',
    'Paket': 'Khusus kelas XI/XII: pilih kode paket mapel pilihan (sheet Paket).\nKelas X dikosongkan.\nContoh: SAINS-TL',
    'Nama Ayah': 'Nama orang tua yang tanda tangan rapor: diambil dari Ayah; bila kosong dari Ibu; bila kosong dari Wali.',
    'Nama Ibu': 'Dipakai di tanda tangan rapor bila Nama Ayah kosong.',
    'Nama Wali': 'Dipakai di tanda tangan rapor bila Nama Ayah dan Nama Ibu kosong.',
    'Status': 'Aktif (atau kosong) = ikut dibuatkan nilai & rapor.\nKeluar = tidak diikutkan lagi (nilai lama di file Input tidak dihapus).'
  },
  Mapel: {
    'Kode': 'Kode unik mapel, tanpa spasi. Dipakai di Paket, Koreksi, Pengampu, dan nama file Input.\nContoh: MTK, ING-TL\n\nJangan diganti di tengah semester.',
    'Nama Mapel': 'Nama yang tampil di rapor.\nContoh: Bahasa Inggris Tingkat Lanjut',
    'Kelompok': 'Umum = diikuti semua siswa di tingkat itu.\nPilihan = hanya siswa yang paketnya memuat kode ini (atau ditambah lewat Koreksi).\nMulok = muatan lokal.',
    'Urutan': 'Urutan tampil di rapor di dalam kelompoknya (1, 2, 3, ...).',
    'Tingkat': 'Tingkat yang mendapat mapel ini, dipisah koma.\nContoh: X,XI,XII  atau  XI,XII  atau  X',
    'Guru': 'Guru pengampu (tampil di file Input dan Laporan Perbaikan).\nBila guru berbeda per kelas, isi juga sheet Pengampu.',
    'KKTP X': 'KKTP kelas X. Kosong = pakai KKTP Default di Pengaturan.\nContoh: 75',
    'KKTP XI': 'KKTP kelas XI. Kosong = pakai KKTP Default.',
    'KKTP XII': 'KKTP kelas XII. Kosong = pakai KKTP Default.',
    'Singkatan': 'Judul kolom singkat di Leger.\nContoh: BIG-TL'
  },
  Pengampu: {
    'Kode Mapel': 'Diisi hanya bila guru suatu mapel berbeda per kelas. Pilih kode dari sheet Mapel.\nContoh: ING',
    'Kelompok Belajar': 'Nama tab di file Input: nama rombel (mis. X.1), atau "XI Pilihan" / "XII Pilihan" untuk mapel pilihan.\nContoh: X.2',
    'Guru': 'Guru untuk mapel + kelompok belajar ini (mengalahkan kolom Guru di sheet Mapel).\nContoh: Ahmad Fauzi, S.Pd.'
  },
  Paket: {
    'Kode Paket': 'Kode paket mapel pilihan, tanpa spasi. Dipilih di kolom Paket sheet Siswa.\nContoh: SAINS-TL',
    'Tingkat': 'Tingkat yang memakai paket: XI, XII, atau XI,XII.',
    'Mapel Pilihan': 'Kode mapel pilihan dalam paket, dipisah koma (lihat kolom Kode di sheet Mapel).\nContoh: FIS-P,KIM-P,BIO-P,MTK-TL,ING-TL',
    'Keterangan': 'Bebas, hanya catatan.\nContoh: Paket sains + tingkat lanjut'
  },
  Koreksi: {
    'NIS': 'NIS siswa yang mapelnya berbeda dari paketnya.\nContoh: 1026',
    'Nama (info)': 'Nama siswa, hanya untuk memudahkan membaca (tidak dipakai script).',
    'Kode Mapel': 'Kode mapel yang ditambah/dihapus untuk siswa ini.\nContoh: ING-TL',
    'Aksi': 'TAMBAH = siswa ikut mapel ini walau tidak ada di paketnya.\nHAPUS = siswa tidak ikut mapel ini walau ada di paketnya.',
    'Alasan': 'Bebas, catatan.\nContoh: Pindah dari paket SOSIAL'
  },
  'Daftar File': {
    'Jenis': 'Diisi otomatis oleh menu 2. INPUT = file nilai per mapel, RAPOR = file rapor per kelas.\nJangan diubah manual.',
    'Kunci': 'Kode mapel (INPUT) atau nama rombel (RAPOR).',
    'Periode': 'Tahun ajaran + semester file ini.',
    'URL': 'Klik untuk membuka file. Bagikan folder semester ke guru, bukan link satu per satu.'
  }
};

/** Pasang catatan pada judul kolom (baris 1) sheet Master. */
function pasangCatatanMaster_(ss) {
  Object.keys(CATATAN_MASTER).forEach(function (nama) {
    var sh = ss.getSheetByName(nama);
    if (!sh || sh.getLastColumn() === 0) return;
    var head = sh.getRange(1, 1, 1, sh.getLastColumn());
    var judul = head.getValues()[0];
    var notes = judul.map(function (h) { return [CATATAN_MASTER[nama][String(h).trim()] || '']; });
    head.setNotes([notes.map(function (n) { return n[0]; })]);
  });
}

// ---------------------------------------------------------------------
// Penulis sheet Petunjuk (judul, teks, tabel contoh)
// ---------------------------------------------------------------------
/** blok: ['J', teks] judul bagian; ['T', teks] teks; ['C', [[header..],[baris..],..]] tabel contoh; [''] baris kosong */
function tulisPetunjuk_(sh, judul, blok, lebar) {
  sh.clear();
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  var lebarMaks = 1;
  blok.forEach(function (b) { if (b[0] === 'C') lebarMaks = Math.max(lebarMaks, b[1][0].length); });
  pastikanUkuran_(sh, 10, lebarMaks);
  var rows = [[judul]], gaya = [['H', 1]];
  blok.forEach(function (b) {
    if (b[0] === 'C') {
      b[1].forEach(function (r, i) { rows.push(r); gaya.push([i === 0 ? 'CH' : 'CB', r.length]); });
    } else {
      rows.push([b[1] || '']);
      gaya.push([b[0] || '', 1]);
    }
  });
  var data = rows.map(function (r) { var x = r.slice(); while (x.length < lebarMaks) x.push(''); return x; });
  pastikanUkuran_(sh, data.length + 5, lebarMaks);
  var rg = sh.getRange(1, 1, data.length, lebarMaks);
  rg.setNumberFormat('@').setValues(data).setVerticalAlignment('top').setWrap(false);
  gaya.forEach(function (g, i) {
    var r = i + 1;
    if (g[0] === 'H') sh.getRange(r, 1).setFontSize(15).setFontWeight('bold').setFontColor('#1f4e79');
    if (g[0] === 'J') sh.getRange(r, 1, 1, lebarMaks).setFontWeight('bold').setFontSize(12).setBackground('#dbe5f1');
    if (g[0] === 'CH') sh.getRange(r, 1, 1, g[1]).setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff')
      .setBorder(true, true, true, true, true, true, '#999999', SpreadsheetApp.BorderStyle.SOLID);
    if (g[0] === 'CB') sh.getRange(r, 1, 1, g[1]).setBackground('#fffbea').setFontColor('#555555')
      .setBorder(true, true, true, true, true, true, '#999999', SpreadsheetApp.BorderStyle.SOLID);
  });
  (lebar || []).forEach(function (w, i) { if (i < sh.getMaxColumns()) sh.setColumnWidth(i + 1, w); });
  sh.setHiddenGridlines(true);
  sh.setFrozenRows(1);
}

// ---------------------------------------------------------------------
// MASTER
// ---------------------------------------------------------------------
function buatPetunjukMaster_(ss) {
  var sh = ambilAtauBuatSheet_(ss, SH.PETUNJUK);
  tulisPetunjuk_(sh, 'RAPOR KURIKULUM MERDEKA — PETUNJUK FILE MASTER', [
    ['T', 'Tips: arahkan kursor ke JUDUL KOLOM di setiap sheet (ada segitiga kecil di pojok sel) untuk melihat penjelasan dan contoh isinya.'],
    ['T', 'Tabel berlatar kuning di halaman ini hanya CONTOH. Data sebenarnya diisi di sheet masing-masing.'],
    [''],
    ['J', 'ALUR SINGKAT (operator / kurikulum, sekali di awal semester)'],
    ['T', '1. Pengaturan → 2. Rombel → 3. Mapel (+ Pengampu bila perlu) → 4. Paket → 5. Siswa → 6. Koreksi (bila ada).'],
    ['T', '7. Menu Rapor KM › 2. Buat / perbarui file semester. Bila muncul pesan "waktu hampir habis", jalankan menu 2 lagi sampai selesai.'],
    ['T', '8. Bagikan (Share) folder semester ke semua guru sebagai Editor. Link setiap file ada di sheet Daftar File.'],
    ['T', 'Selama semester: guru mengisi nilai di file Input; wali kelas mengisi Presensi; menu 3 menarik nilai ke file Rapor; menu 4/5 mencetak PDF.'],
    [''],
    ['J', '1. Sheet Pengaturan — satu kali per semester'],
    ['T', 'Isi kolom Nilai. Jangan mengubah teks kolom Pengaturan.'],
    ['C', [['Pengaturan', 'Contoh isi', 'Keterangan'],
      ['Nama Sekolah', 'SMA SYARIF HIDAYATULLAH GRATI', 'Tampil di rapor'],
      ['Tahun Ajaran', '2026/2027', 'Ganti tiap tahun ajaran baru'],
      ['Semester', 'Ganjil', 'Ganjil / Genap'],
      ['Jenis Rapor', 'SAS', 'STS = tengah semester, SAS = akhir semester'],
      ['Tanggal Rapor', '19 Desember 2026', 'Tanggal di tanda tangan'],
      ['KKTP Default', '80', 'Dipakai bila KKTP mapel kosong'],
      ['Kop Rapor (ID / link gambar di Drive)', 'https://drive.google.com/file/d/…/view', 'Link gambar kop di Drive']]],
    ['T', 'Mengganti Tahun Ajaran / Semester lalu menjalankan menu 2 = membuat file baru untuk periode baru. File periode lama tetap ada.'],
    [''],
    ['J', '2. Sheet Rombel — daftar kelas'],
    ['C', [['Rombel', 'Tingkat', 'Wali Kelas', 'NIP Wali Kelas'],
      ['X.1', 'X', 'Siti Aminah, S.Pd.', '198001012005012001'],
      ['XI', 'XI', 'Ahmad Fauzi, S.Pd.', '(boleh kosong)']]],
    [''],
    ['J', '3. Sheet Mapel — daftar mata pelajaran (sudah terisi bawaan, sesuaikan)'],
    ['T', 'Kelompok: Umum (semua siswa di tingkat itu), Pilihan (lewat Paket / Koreksi), Mulok. Tingkat dipisah koma. KKTP kosong = KKTP Default.'],
    ['C', [['Kode', 'Nama Mapel', 'Kelompok', 'Urutan', 'Tingkat', 'Guru', 'KKTP X', 'KKTP XI', 'KKTP XII', 'Singkatan'],
      ['MTK', 'Matematika', 'Umum', '4', 'X,XI,XII', 'Budi Santoso, S.Pd.', '75', '', '', 'MTK'],
      ['ING-TL', 'Bahasa Inggris Tingkat Lanjut', 'Pilihan', '5', 'XI,XII', 'Dewi Lestari, S.Pd.', '', '80', '80', 'BIG-TL'],
      ['BDAE', 'Bahasa Daerah', 'Mulok', '1', 'X,XI,XII', '', '', '', '', 'BDA']]],
    [''],
    ['J', '4. Sheet Pengampu — hanya bila guru satu mapel berbeda per kelas'],
    ['C', [['Kode Mapel', 'Kelompok Belajar', 'Guru'],
      ['ING', 'X.1', 'Dewi Lestari, S.Pd.'],
      ['ING', 'X.2', 'Rina Wati, S.Pd.'],
      ['ING-TL', 'XII Pilihan', 'Rina Wati, S.Pd.']]],
    ['T', 'Kelompok Belajar = nama tab di file Input: nama rombel untuk mapel Umum/Mulok, "XI Pilihan" / "XII Pilihan" untuk mapel Pilihan.'],
    [''],
    ['J', '5. Sheet Paket — paket mapel pilihan kelas XI / XII'],
    ['C', [['Kode Paket', 'Tingkat', 'Mapel Pilihan', 'Keterangan'],
      ['SAINS-TL', 'XI,XII', 'FIS-P,KIM-P,BIO-P,MTK-TL,ING-TL', 'Sains + tingkat lanjut'],
      ['SOSIAL', 'XI,XII', 'EKO-P,SOS-P,GEO-P,INF-P', 'Sosial']]],
    [''],
    ['J', '6. Sheet Siswa — satu baris per siswa'],
    ['T', 'NIS wajib dan unik, jangan diubah setelah nilai diisi. Kelas X tidak perlu Paket. Siswa keluar: ubah Status menjadi Keluar (jangan hapus barisnya).'],
    ['C', [['No', 'NIS', 'NISN', 'Nama', 'L/P', 'Rombel', 'Paket', 'Nama Ayah', 'Nama Ibu', 'Nama Wali', 'Status'],
      ['1', '1001', '0101234567', 'CONTOH SISWA KELAS X', 'L', 'X.1', '', 'Bapak Contoh', 'Ibu Contoh', '', 'Aktif'],
      ['2', '1026', '0105622083', 'CONTOH SISWA KELAS XI', 'P', 'XI', 'SAINS-TL', '', 'Ibu Contoh', '', 'Aktif']]],
    [''],
    ['J', '7. Sheet Koreksi — siswa yang mapel pilihannya berbeda dari paketnya'],
    ['C', [['NIS', 'Nama (info)', 'Kode Mapel', 'Aksi', 'Alasan'],
      ['1026', 'CONTOH SISWA KELAS XI', 'ING-TL', 'HAPUS', 'Tidak mengambil B. Inggris TL'],
      ['1026', 'CONTOH SISWA KELAS XI', 'EKO-P', 'TAMBAH', 'Ganti dengan Ekonomi']]],
    [''],
    ['J', '8. Sheet Daftar File — diisi otomatis'],
    ['T', 'Berisi link file Input (per mapel) dan file Rapor (per kelas) setiap periode. Jangan diubah manual.'],
    [''],
    ['J', 'MENU Rapor KM'],
    ['T', '1. Siapkan struktur Master — membuat/memperbaiki sheet Master (aman dijalankan ulang, data tidak dihapus).'],
    ['T', '2. Buat / perbarui file semester — setelah mengubah Rombel, Siswa, Mapel, Paket, Koreksi, atau Kop.'],
    ['T', '3. Tarik nilai ke Rapor — memperbarui nilai, daftar siswa, Leger, dan Laporan Perbaikan di file Rapor.'],
    ['T', '4. Cetak PDF rapor / 5. Cetak PDF laporan perbaikan — satu kelas, otomatis menarik nilai dulu. PDF tersimpan di folder PDF.'],
    ['T', 'Kirim ulang KKTP & bobot — setelah mengubah KKTP, bobot, atau guru di tengah semester.'],
    [''],
    ['J', 'PERUBAHAN DI TENGAH SEMESTER'],
    ['T', '• Siswa baru: tambah di sheet Siswa → menu 2. Siswa ditambahkan di bawah tabel file Input, nilai siswa lain tidak berubah.'],
    ['T', '• Siswa pindah kelas: ubah Rombel → menu 2. Nilai di tab kelas lama tidak ikut pindah; salin manual ke tab kelas baru.'],
    ['T', '• Jangan mengganti nama rombel, kode mapel, nama tab, atau NIS setelah file dibuat — data akan dianggap baru (kosong).']
  ], [200, 190, 230, 120, 110, 170, 110, 110, 110, 110, 80]);
  sh.setFrozenRows(0);
}

// ---------------------------------------------------------------------
// FILE INPUT NILAI (guru mapel)
// ---------------------------------------------------------------------
function tulisPetunjukInput_(ss, m) {
  var sh = ambilAtauBuatSheet_(ss, 'Petunjuk');
  tulisPetunjuk_(sh, 'DAFTAR NILAI ' + String(m['Nama Mapel']).toUpperCase() + ' — PETUNJUK GURU', [
    ['T', 'Setiap tab = satu kelompok belajar: nama rombel (mis. X.1), atau "XI Pilihan" / "XII Pilihan" untuk mapel pilihan.'],
    ['T', 'Arahkan kursor ke judul kolom (baris 8–9) untuk melihat penjelasan. Tabel kuning di bawah hanya CONTOH.'],
    [''],
    ['J', 'CARA MENGISI NILAI (kolom biru NILAI ASLI)'],
    ['T', '• Angka 0–100 = nilai.   • BL = belum mengerjakan / mengumpulkan (dihitung 0, masuk Laporan Perbaikan).   • Kosong = belum diajarkan (tidak dihitung).'],
    ['T', '• Maksimal 4 Lingkup Materi (LM) × 5 TP. Isi dari kiri; TP yang tidak dipakai biarkan kosong.'],
    ['T', '• STS = Sumatif Tengah Semester, SAS = Sumatif Akhir Semester.'],
    ['C', [['NIS', 'Nama', 'LM1 TP1', 'LM1 TP2', 'LM1 TP3', 'LM2 TP1', 'LM2 TP2', 'STS', 'SAS'],
      ['1001', 'CONTOH SISWA A', '85', '90', '78', '88', '', '82', ''],
      ['1002', 'CONTOH SISWA B', '70', 'BL', '80', '', '', '65', '']]],
    ['T', 'Siswa B: TP2 belum mengumpulkan (BL, dihitung 0) dan STS 65 di bawah KKTP → keduanya muncul di Laporan Perbaikan siswa B.'],
    [''],
    ['J', 'REMEDIAL / SUSULAN (kolom kuning, klik tanda [+] di atas kolom untuk membukanya)'],
    ['T', '• Isi nilai remedial/susulan di kolom R- yang sesuai (R-LM1 TP2 untuk LM1 TP2, R-STS untuk STS). Nilai asli jangan dihapus.'],
    ['T', '• Nilai yang dipakai = yang terbesar antara nilai asli dan remedial, tetapi remedial dibatasi maksimal KKTP. Remedial tidak pernah menurunkan nilai.'],
    ['C', [['', 'Nilai asli', 'Remedial', 'KKTP', 'Nilai dipakai'],
      ['STS', '65', '90', '80', '80 (remedial dibatasi KKTP)'],
      ['LM1 TP2', 'BL', '75', '80', '75 (susulan)'],
      ['LM1 TP3', '78', '70', '80', '78 (nilai asli lebih tinggi)']]],
    [''],
    ['J', 'HASIL (kolom abu-abu/hijau, otomatis — jangan diubah)'],
    ['T', 'Nilai LM = rata-rata TP yang terisi.   Rata-rata Harian = rata-rata nilai LM.'],
    ['T', 'Nilai Akhir = Bobot1% × rata-rata(Rata-rata Harian, STS) + Bobot2% × SAS. Sebelum SAS diisi: rata-rata(Rata-rata Harian, STS).'],
    ['T', 'Predikat: D = di bawah KKTP; rentang KKTP–100 dibagi tiga menjadi C, B, A (KKTP 80: C 80–86, B 87–93, A 94–100).'],
    ['T', 'Warna: merah = di bawah KKTP, oranye = BL.'],
    [''],
    ['J', 'TAB "Deskripsi TP"'],
    ['T', 'Isi deskripsi singkat setiap TP. Deskripsi ini tampil di Laporan Perbaikan siswa agar siswa tahu materi yang harus diperbaiki.'],
    ['C', [['Tingkat', 'LM', 'TP', 'Kode', 'Deskripsi singkat TP'],
      ['X', '1', '1', 'LM1-TP1', 'Menulis teks prosedur sederhana'],
      ['X', '1', '2', 'LM1-TP2', 'Menentukan ide pokok teks eksposisi']]],
    [''],
    ['J', 'YANG TIDAK BOLEH'],
    ['T', '• Jangan mengubah NIS / Nama siswa, nama tab, atau kolom HASIL. Perubahan siswa dilakukan operator di file Master.'],
    ['T', '• Jangan menyisipkan atau menghapus kolom/baris. Bila muncul peringatan "rentang dilindungi", batalkan kecuali Anda yakin.'],
    ['T', '• KKTP (sel kuning C5) diatur dari Master. Bila salah, hubungi operator.']
  ], [110, 180, 90, 90, 200, 90, 90, 70, 70]);
}

/** Catatan di judul kolom tab kelompok belajar (file Input). */
function pasangCatatanInput_(sh) {
  var n = function (r, c, teks) { sh.getRange(r, c).setNote(teks); };
  n(IN.R_KKTP, IN.C_INFO, 'KKTP mapel ini untuk tingkat ini. Diatur dari file Master (sheet Mapel / Pengaturan).');
  n(8, IN.C_NIS, 'NIS dari file Master. Jangan diubah.');
  n(8, IN.C_NAMA, 'Nama dari file Master. Jangan diubah. Siswa baru ditambahkan operator lewat Master.');
  for (var k = 0; k < N_LM; k++) {
    n(8, IN.C_TP + k * N_TP, 'Lingkup Materi ' + (k + 1) + '. Isi TP dari kiri.\nAngka 0–100, BL = belum mengumpulkan, kosong = belum diajarkan.\nContoh: 85');
    n(8, IN.C_RTP + k * N_TP, 'Remedial/susulan LM' + (k + 1) + ', isi di kolom TP yang sama dengan nilai aslinya.\nDipakai maksimal = KKTP.\nContoh: asli 60, remedial 90, KKTP 80 → dipakai 80');
  }
  n(8, IN.C_STS, 'Sumatif Tengah Semester. Angka 0–100 atau BL.\nContoh: 78');
  n(8, IN.C_SAS, 'Sumatif Akhir Semester. Angka 0–100 atau BL. Kosongkan sampai SAS dilaksanakan.\nContoh: 82');
  n(8, IN.C_RSTS, 'Remedial/susulan STS (maks. KKTP).');
  n(8, IN.C_RSAS, 'Remedial/susulan SAS (maks. KKTP).');
  n(8, IN.C_ETP, 'Nilai TP yang dipakai (asli atau remedial). Otomatis — jangan diubah.');
  n(8, IN.C_LM, 'Rata-rata TP yang terisi pada LM ini. Tampil di rapor.');
  n(8, IN.C_RH, 'Rata-rata nilai LM.');
  n(8, IN.C_NA, 'Nilai Akhir = Bobot1% × rata2(Rata-rata Harian, STS) + Bobot2% × SAS.\nSebelum SAS: rata2(Rata-rata Harian, STS).');
  n(8, IN.C_PRED, 'D = di bawah KKTP. Rentang KKTP–100 dibagi tiga: C, B, A.');
}

/** Catatan judul tab Deskripsi TP. */
function pasangCatatanDeskripsi_(ss) {
  var sh = ss.getSheetByName(SH_DESK);
  if (!sh) return;
  sh.getRange(1, 5).setNote('Deskripsi singkat TP, tampil di Laporan Perbaikan siswa.\nContoh: Menulis teks prosedur sederhana');
  sh.getRange(1, 4).setNote('Kode TP (otomatis). LM1-TP2 = Lingkup Materi 1, TP ke-2.');
}

// ---------------------------------------------------------------------
// FILE RAPOR KELAS (wali kelas)
// ---------------------------------------------------------------------
function tulisPetunjukRapor_(ss) {
  var sh = ambilAtauBuatSheet_(ss, 'Petunjuk');
  tulisPetunjuk_(sh, 'FILE RAPOR KELAS — PETUNJUK WALI KELAS', [
    ['T', 'Nilai di file ini diisi otomatis oleh script dari file Input guru. Wali kelas hanya mengisi tab Presensi.'],
    ['T', 'Arahkan kursor ke judul kolom untuk melihat penjelasan. Tabel kuning di bawah hanya CONTOH.'],
    [''],
    ['J', 'TAB Presensi — diisi wali kelas'],
    ['T', 'Isi jumlah HARI tidak hadir per siswa (angka saja). Kosong dianggap 0. Nama & NIS diisi otomatis, jangan diubah.'],
    ['C', [['No', 'NIS', 'Nama', 'Sakit', 'Izin', 'Alpa'],
      ['1', '1001', 'CONTOH SISWA A', '2', '1', '0'],
      ['2', '1002', 'CONTOH SISWA B', '', '', '1']]],
    [''],
    ['J', 'TAB Rapor dan Perbaikan — pratinjau satu siswa'],
    ['T', 'Pilih nama siswa di sel kuning kanan atas (kolom L di tab Rapor, kolom J di tab Perbaikan). Kolom pemilih tidak ikut tercetak.'],
    ['T', 'Laporan Perbaikan berisi nilai di bawah KKTP dan tugas yang belum dikumpulkan, untuk dibawa siswa ke guru mapel (kolom Paraf Guru).'],
    [''],
    ['J', 'TAB Leger'],
    ['T', 'Nilai akhir semua mapel + jumlah, rata-rata, dan peringkat. Untuk keperluan internal, tidak dicetak di rapor. Merah = di bawah KKTP.'],
    [''],
    ['J', 'MEMPERBARUI DAN MENCETAK (dari file MASTER, menu Rapor KM)'],
    ['T', '• Menu 3: tarik nilai terbaru dari file Input ke file ini.'],
    ['T', '• Menu 4: PDF rapor satu kelas.   • Menu 5: PDF laporan perbaikan (hanya siswa yang punya tunggakan).'],
    ['T', '• Bila nilai di rapor tidak sesuai, perbaiki di file Input guru, lalu jalankan menu 3 lagi. Jangan mengubah nilai di file ini.'],
    ['T', '• Jangan mengubah atau menghapus tab berawalan _ (tersembunyi, berisi data).']
  ], [60, 110, 260, 80, 80, 80]);
}

/** Catatan pada file Rapor (Presensi, pemilih siswa, Leger). */
function pasangCatatanRapor_(ss) {
  var pr = ss.getSheetByName('Presensi');
  if (pr) {
    pr.getRange(1, 3).setNote('Diisi otomatis dari Master. Jangan diubah.');
    pr.getRange(1, 4).setNote('Jumlah hari sakit (angka). Kosong = 0.\nContoh: 2');
    pr.getRange(1, 5).setNote('Jumlah hari izin (angka). Kosong = 0.\nContoh: 1');
    pr.getRange(1, 6).setNote('Jumlah hari tanpa keterangan / alpa (angka). Kosong = 0.\nContoh: 0');
  }
  var r = ss.getSheetByName('Rapor');
  if (r) r.getRange('L2').setNote('Pilih nama siswa untuk pratinjau rapornya. Kolom ini tidak ikut tercetak.');
  var p = ss.getSheetByName('Perbaikan');
  if (p) p.getRange('J2').setNote('Pilih nama siswa untuk pratinjau laporan perbaikannya. Kolom ini tidak ikut tercetak.');
}

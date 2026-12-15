/**
 * Cetak PDF satu kelas: Rapor (semua siswa) atau Laporan Perbaikan (hanya siswa yang punya tunggakan).
 * Cara kerja: untuk tiap siswa, pilih namanya di sheet pratinjau, salin sheet sebagai nilai ke
 * spreadsheet sementara (1 sheet = 1 halaman), lalu ekspor seluruhnya menjadi satu PDF.
 */
function cetakPdf(rombel, jenis) {
  var model = bacaMaster();
  sinkronRombel(rombel, model);
  var ss = bukaFile_(model, 'RAPOR', rombel);
  var folder = folderSemester_(model).pdf;

  var rapor = jenis === 'RAPOR';
  var tpl = ss.getSheetByName(rapor ? 'Rapor' : 'Perbaikan');
  var sel = tpl.getRange(rapor ? 'L2' : 'J2');
  var kolomHapus = rapor ? 12 : 10;            // kolom pemilih & seterusnya tidak dicetak
  var t1 = rapor ? RP.TABLE_FIRST : RP.PB_FIRST;
  var tn = t1 + (rapor ? RP.TABLE_ROWS : RP.PB_ROWS) - 1;

  var siswa = ss.getSheetByName('_siswa').getDataRange().getValues().slice(1)
    .filter(function (r) { return String(r[3]) !== ''; })
    .map(function (r) { return { no: r[0], nama: String(r[3]), tunggakan: Number(r[8]) || 0 }; });
  var target = rapor ? siswa : siswa.filter(function (s) { return s.tunggakan > 0; });
  if (!target.length) return rapor ? 'Tidak ada siswa di ' + rombel + '.' : 'Tidak ada siswa ' + rombel + ' yang punya tunggakan. Tidak ada yang perlu dicetak.';

  var pilihanAwal = sel.getValue();
  var tmp = SpreadsheetApp.create('_tmp cetak ' + rombel + ' ' + new Date().getTime());
  var nRow = tpl.getMaxRows(), nCol = tpl.getMaxColumns();
  try {
    target.forEach(function (s, i) {
      sel.setValue(s.nama);
      SpreadsheetApp.flush();
      var vals = tpl.getRange(1, 1, nRow, nCol).getValues();
      var cp = tpl.copyTo(tmp).setName(('00' + (i + 1)).slice(-3) + ' ' + s.nama.substring(0, 80));
      var rg = cp.getRange(1, 1, nRow, nCol);
      rg.clearDataValidations();
      rg.clearContent();
      rg.setValues(vals);
      // buang baris tabel kosong (dari bawah)
      for (var r = tn; r >= t1; r--) {
        if (String(vals[r - 1][1]) === '' && r > t1) cp.deleteRow(r);
      }
      cp.deleteColumns(kolomHapus, cp.getMaxColumns() - kolomHapus + 1);
      if (rapor) cp.hideColumns(11);
      // tinggi baris tabel mengikuti isi (nama mapel panjang dibungkus jadi 2 baris)
      var isi = 0;
      for (var q = t1; q <= tn; q++) if (String(vals[q - 1][1]) !== '') isi++;
      if (isi) cp.autoResizeRows(t1, isi);
      // pastikan gambar kop ikut tersalin
      var imgTpl = tpl.getImages();
      if (imgTpl.length && !cp.getImages().length) {
        var kop = ambilKop_(model);
        if (kop) cp.insertImage(kop.blob, 1, 1, 0, 2).setWidth(imgTpl[0].getWidth()).setHeight(imgTpl[0].getHeight());
      }
      cp.setHiddenGridlines(true);
    });
    tmp.deleteSheet(tmp.getSheets()[0]); // sheet bawaan kosong
    SpreadsheetApp.flush();

    var kertas = String(model.p[P.KERTAS] || 'F4').toUpperCase() === 'A4' ? 'A4' : 'folio';
    var url = 'https://docs.google.com/spreadsheets/d/' + tmp.getId() + '/export?format=pdf' +
      '&size=' + kertas + '&portrait=true&scale=4&gridlines=false&printtitle=false&sheetnames=false' +
      '&pagenum=UNDEFINED&fzr=false&horizontal_alignment=CENTER&vertical_alignment=TOP' +
      '&top_margin=0.4&bottom_margin=0.4&left_margin=0.5&right_margin=0.5';
    var resp = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    if (resp.getResponseCode() !== 200) throw new Error('Ekspor PDF gagal (HTTP ' + resp.getResponseCode() + '). Coba lagi beberapa saat lagi.');
    var nama = (rapor ? 'Rapor ' : 'Laporan Perbaikan ') + rombel + ' - ' + model.periode.replace('/', '-') + ' - ' +
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmm') + '.pdf';
    var file = folder.createFile(resp.getBlob().setName(nama));
    tampilkanLink_(nama, file.getUrl(), target.length + (rapor ? ' rapor' : ' laporan perbaikan') + ' dalam satu PDF.');
    return '';
  } finally {
    sel.setValue(pilihanAwal);
    DriveApp.getFileById(tmp.getId()).setTrashed(true);
  }
}

function tampilkanLink_(nama, url, ket) {
  var html = HtmlService.createHtmlOutput(
    '<div style="font-family:Arial;font-size:14px">' +
    '<p>' + ket + '</p><p><a href="' + url + '" target="_blank" style="font-size:16px;font-weight:bold">Buka PDF: ' +
    nama.replace(/</g, '&lt;') + '</a></p><p style="color:#666">Tersimpan juga di folder PDF semester ini.</p></div>'
  ).setWidth(460).setHeight(170);
  SpreadsheetApp.getUi().showModalDialog(html, 'PDF siap');
}

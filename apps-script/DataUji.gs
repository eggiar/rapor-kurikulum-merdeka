/**
 * DATA UJI — diambil dari file "26-27 NILAI BIG SEMESTER GANJIL.xlsx" (rekap B. Inggris).
 * Format: rombel -> [nama, [16 nilai: LM1 TP1-4, LM2 TP1-4, LM3 TP1-4, LM4 TP1-4], STS, SAS].
 * Nilai 0 di file asli diubah menjadi "BL" agar fitur "belum mengumpulkan" bisa dicoba.
 * NIS di data uji adalah NIS buatan (bukan NIS asli).
 */
var DATA_UJI = {"XII":[["ACH. FAHMIN ILMI ANANTO",[85.0,84.0,85.0,"",84.0,86.0,"","",80.0,"","","","","","",""],88.0,89.69],["ADIN SYAHPUTRA",["BL","BL","BL","",82.0,"BL","","",80.0,"","","","","","",""],80.0,84.68],["ALFAN ARFO WINATA",[82.0,84.0,82.0,"",86.0,86.0,"","",80.0,"","","","","","",""],87.0,85.46],["ANDIKA",[85.0,90.0,85.0,"",83.0,84.0,"","",80.0,"","","","","","",""],85.0,81.0],["EKA WAHYUNI",[85.0,85.0,90.0,"",82.0,86.0,"","",80.0,"","","","","","",""],87.0,94.36],["HERYTA VALENSI VALENCIA",[85.0,85.0,82.0,"",84.0,86.0,"","",80.0,"","","","","","",""],82.0,86.99],["KHOIRUN ISAFALIA L",[85.0,90.0,86.0,"",84.0,85.0,"","",80.0,"","","","","","",""],85.0,92.08],["M. ALBY SYAIFULLOH HASAN",[80.0,80.0,80.0,"",82.0,85.0,"","",80.0,"","","","","","",""],85.0,84.02],["MALIK IBRAHIM",[82.0,82.0,85.0,"",82.0,86.0,"","",80.0,"","","","","","",""],85.0,89.87],["MOHAMAD ARIF",["BL",90.0,"BL","",84.0,"BL","","",80.0,"","","","","","",""],84.0,""],["MUHAMMAD SOIM",[85.0,85.0,85.0,"",84.0,85.0,"","",80.0,"","","","","","",""],82.0,83.83],["NURIYA TUS SOFIA",[85.0,90.0,86.0,"",82.0,86.0,"","",80.0,"","","","","","",""],83.0,91.87],["NUR SELLA ILBATUL ZAHRO",[84.0,82.0,86.0,"",82.0,86.0,"","",80.0,"","","","","","",""],85.0,86.99],["QORI ROTUL AINI",[85.0,90.0,85.0,"",82.0,86.0,"","",80.0,"","","","","","",""],82.0,83.31],["SELLY ASMAUL HAFIZA",[85.0,95.0,86.0,"",82.0,84.0,"","",80.0,"","","","","","",""],86.0,96.0],["SILA",[82.0,90.0,84.0,"",82.0,86.0,"","",80.0,"","","","","","",""],84.0,88.06],["SITI FATIMAH",[85.0,90.0,85.0,"","BL","BL","","",80.0,"","","","","","",""],84.0,""],["TAFRIKHATUL QULUB RISKA",[86.0,86.0,84.0,"",82.0,86.0,"","",80.0,"","","","","","",""],86.0,94.23],["WILDANUNADENAN",[86.0,86.0,84.0,"",82.0,"BL","","",80.0,"","","","","","",""],85.0,93.28],["ZAHRIL AKBAR ALFATAN R.",[82.0,90.0,84.0,"",82.0,"BL","","",80.0,"","","","","","",""],85.0,91.26]],"XII TL":[["ACH. FAHMIN ILMI ANANTO",[80.0,80.0,85.0,80.0,80.0,80.0,"","",83.0,"BL","BL","","","","",""],80.0,""],["ADIN SYAHPUTRA",["","","","","","","","",80.0,"","","","","","",""],"",""],["ALFAN ARFO WINATA",[81.0,"BL",90.0,"BL","BL","BL","","",80.0,88.0,86.0,"","","","",""],85.0,""],["ANDIKA",["","","","","","","","",80.0,"","","","","","",""],"",""],["EKA WAHYUNI",[81.0,85.0,95.0,90.0,85.0,90.0,"","",85.0,90.0,86.0,"","","","",""],90.0,""],["HERYTA VALENSI VALENCIA",[80.0,80.0,80.0,80.0,80.0,80.0,"","",82.0,88.0,88.0,"","","","",""],80.0,""],["KHOIRUN ISAFALIA L",["","","","","","","","",80.0,"","","","","","",""],"",""],["M. ALBY SYAIFULLOH HASAN",["","","","","","","","",80.0,"","","","","","",""],"",""],["MALIK IBRAHIM",["","","","","","","","",80.0,"","","","","","",""],"",""],["MOHAMAD ARIF",["","","","","","","","",80.0,"","","","","","",""],"",""],["MUHAMMAD SOIM",["","","","","","","","",80.0,"","","","","","",""],"",""],["NURIYA TUS SOFIA",[84.0,95.0,90.0,85.0,85.0,95.0,"","",80.0,90.0,87.0,"","","","",""],80.0,""],["NUR SELLA ILBATUL ZAHRO",[80.0,90.0,95.0,90.0,90.0,90.0,"","",80.0,87.0,87.0,"","","","",""],80.0,""],["QORI ROTUL AINI",["","","","","","","","",80.0,"","","","","","",""],"",""],["SELLY ASMAUL HAFIZA",["","","","","","","","",80.0,"","","","","","",""],"",""],["SILA",[84.0,95.0,90.0,85.0,85.0,95.0,"","",80.0,"BL","BL","","","","",""],82.0,""],["SITI FATIMAH",[84.0,95.0,90.0,85.0,85.0,95.0,"","",80.0,"BL","BL","","","","",""],80.0,""],["TAFRIKHATUL QULUB RISKA",[84.0,80.0,84.0,80.0,85.0,95.0,"","",87.0,92.0,86.0,"","","","",""],85.0,""],["WILDANUNADENAN",["","","","","","","","",80.0,"","","","","","",""],"",""],["ZAHRIL AKBAR ALFATAN R.",[85.0,95.0,90.0,"BL","BL","BL","","",80.0,"BL","BL","","","","",""],80.0,""]],"XI TL":[["ACHMAD RIZQI",["","","","","","","","","","","","","","","",""],"",""],["AHMAD WILDAN WAHYUDANI",["","","","","","","","","","","","","","","",""],"",""],["AHMAT AFRAN DONI SEPTIAWAN",["","","","","","","","","","","","","","","",""],"",""],["AKHMAD ALFARIZI",["","","","","","","","","","","","","","","",""],"",""],["ALICCYA ZALVA HEMAWAYUSI",[86.0,100.0,84.0,"",40.0,"","","","","","","","","","",""],95.0,""],["ARIF AMINULLAH",["","","","","","","","","","","","","","","",""],"",""],["DIAN VADA AGUSTINA",["","","","","","","","","","","","","","","",""],"",""],["FAHMI ARDIANSYAH",["","","","","","","","","","","","","","","",""],"",""],["FIORENZA AMADA RATRI",[90.0,90.0,85.0,"",40.0,"","","","","","","","","","",""],90.0,""],["KHANSA AMEERA PRADANA",["","","","","","","","","","","","","","","",""],"",""],["M. ALI MURTADHO",[80.0,85.0,85.0,"",80.0,86.0,"","","","","","","","","",""],84.0,""],["M. WAHYUDI",[80.0,90.0,80.0,"",60.0,88.0,"","","","","","","","","",""],85.0,""],["MOHAMMAD RIDHO ARDIANSYAH",["","","","","","","","","","","","","","","",""],"",""],["MUHAMMAD AMZAD AFTONI AL AFROR",[80.0,90.0,85.0,"",60.0,87.0,"","","","","","","","","",""],80.0,""],["MUHAMMAD BADRID DUJA",[80.0,100.0,85.0,"",80.0,"","","","","","","","","","",""],87.0,""],["MUHAMMAD ROFIQURROHMAN",["","","","","","","","","","","","","","","",""],"",""],["ROBIATUL ADHAWIYAH",["","","","","","","","","","","","","","","",""],"",""],["SEKAR AYU",[85.0,90.0,90.0,"",85.0,87.0,"","","","","","","","","",""],85.0,""],["SETIO PURNOMO",["","","","","","","","","","","","","","","",""],"",""],["SHINTA NURIL AZKIYAH",[86.0,100.0,85.0,"",85.0,87.0,"","","","","","","","","",""],93.0,""],["SORAYA DAMAYANTI",["","","","","","","","","","","","","","","",""],"",""],["SYAFAATUL KARIMAH",["","","","","","","","","","","","","","","",""],"",""],["TRILI ICA ACHMADI",["","","","","","","","","","","","","","","",""],"",""]],"XI":[["ACHMAD RIZQI",[80.0,90.0,"BL",85.0,"","","","","","","","","","","",""],20.0,""],["AHMAD WILDAN WAHYUDANI",[85.0,90.0,"BL",80.0,"","","","","","","","","","","",""],60.0,""],["AHMAT AFRAN DONI SEPTIAWAN",[85.0,"BL",82.0,"BL","","","","","","","","","","","",""],81.0,""],["AKHMAD ALFARIZI",[80.0,90.0,"BL",80.0,"","","","","","","","","","","",""],65.0,""],["ALICCYA ZALVA HEMAWAYUSI",[90.0,90.0,88.0,95.0,"","","","","","","","","","","",""],82.0,""],["ARIF AMINULLAH",["BL",90.0,"BL",80.0,"","","","","","","","","","","",""],40.0,""],["DIAN VADA AGUSTINA",[80.0,90.0,"BL",90.0,"","","","","","","","","","","",""],30.0,""],["FAHMI ARDIANSYAH",["BL","BL","BL","BL","","","","","","","","","","","",""],70.0,""],["FIORENZA AMADA RATRI",[90.0,95.0,88.0,90.0,"","","","","","","","","","","",""],95.0,""],["KHANSA AMEERA PRADANA",["BL","BL","BL",85.0,"","","","","","","","","","","",""],30.0,""],["M. ALI MURTADHO",[80.0,90.0,84.0,90.0,"","","","","","","","","","","",""],82.0,""],["M. WAHYUDI",[80.0,90.0,82.0,85.0,"","","","","","","","","","","",""],82.0,""],["MOHAMMAD RIDHO ARDIANSYAH",[80.0,90.0,"BL",85.0,"","","","","","","","","","","",""],70.0,""],["MUHAMMAD AMZAD AFTONI AL AFROR",[90.0,90.0,84.0,90.0,"","","","","","","","","","","",""],82.0,""],["MUHAMMAD BADRID DUJA",[90.0,95.0,88.0,90.0,"","","","","","","","","","","",""],90.0,""],["MUHAMMAD ROFIQURROHMAN",["BL","BL","BL","BL","","","","","","","","","","","",""],40.0,""],["ROBIATUL ADHAWIYAH",["BL","BL","BL","BL","","","","","","","","","","","",""],60.0,""],["SEKAR AYU",[90.0,90.0,88.0,80.0,"","",87.0,"","","","","","","","",""],85.0,""],["SETIO PURNOMO",[80.0,90.0,"BL",80.0,"","","","","","","","","","","",""],60.0,""],["SHINTA NURIL AZKIYAH",[90.0,90.0,88.0,85.0,"","","","","","","","","","","",""],85.0,""],["SORAYA DAMAYANTI",[90.0,90.0,"BL",85.0,"","","","","","","","","","","",""],45.0,""],["SYAFAATUL KARIMAH",[80.0,90.0,"BL",85.0,"","","","","","","","","","","",""],40.0,""],["TRILI ICA ACHMADI",["BL","BL","BL","BL","","","","","","","","","","","",""],15.0,""]],"X.1":[["A. FAREL HARINDA PRATAMA",["BL","BL",90.0,70.0,"","","","","","","","","","","",""],80.0,""],["AFKA ANINDITA",[80.0,30.0,90.0,85.0,"","","","","","","","","","","",""],80.0,""],["AHMAD HAIKAL ASHOMADANI",["BL",99.0,90.0,70.0,"","","","","","","","","","","",""],80.0,""],["AHMAD MISBAKHUL FAUZI",[85.0,97.0,90.0,82.0,"","","","","","","","","","","",""],82.0,""],["AHMAD UBAIDILLAH",[87.0,100.0,90.0,82.0,"","","","","","","","","","","",""],80.0,""],["ALVI NUR LAILY",[85.0,96.0,100.0,82.0,"","","","","","","","","","","",""],80.0,""],["DEVAN ALDIANSAH RAMADANI",["BL",100.0,90.0,70.0,"","","","","","","","","","","",""],80.0,""],["DEWI ROHMATUS SAKINAH",[82.0,80.0,90.0,70.0,"","","","","","","","","","","",""],80.0,""],["FERI BAGAS SAPUTRA",[85.0,100.0,"BL",85.0,"","","","","","","","","","","",""],20.0,""],["MELINDA SAPUTRI",[86.0,99.0,90.0,85.0,"","","","","","","","","","","",""],81.0,""],["MOCHAMMAD ALI RIZKY",[85.0,100.0,"BL",70.0,"","","","","","","","","","","",""],10.0,""],["MOCH WILDAN ASROFI",["BL",100.0,90.0,"BL","","","","","","","","","","","",""],80.0,""],["MOHAMMAD FARDAN FENDRA PRATAMA",[80.0,100.0,90.0,80.0,"","","","","","","","","","","",""],80.0,""],["MOZZAKYA FAIRUS AZZAHRA",[90.0,96.0,90.0,85.0,"","","","","","","","","","","",""],81.0,""],["MUHAMMAD AINUN MUSTAKHIM",[80.0,63.0,80.0,80.0,"","","","","","","","","","","",""],80.0,""],["NAFISAH SASKIAH AZZAHRO",[84.0,20.0,90.0,85.0,"","","","","","","","","","","",""],80.0,""],["RAFA ALFARIZQ",[84.0,96.0,90.0,70.0,"","","","","","","","","","","",""],81.0,""],["RIFKY RAMADHANI",[82.0,100.0,85.0,70.0,"","","","","","","","","","","",""],80.0,""],["SAIKHUNA SAFIRA",[83.0,84.0,85.0,"BL","","","","","","","","","","","",""],80.0,""],["YASMIN AMIRAH ALTHOF",[90.0,63.0,100.0,82.0,"","","","","","","","","","","",""],80.0,""]],"X.2":[["ACHMAD AKBAR MAULANA PUTRA",[85.0,"BL","BL",80.0,"","","","","","","","","","","",""],80.0,""],["ACHMAD ARROYYAN",[82.0,"BL","BL",80.0,"","","","","","","","","","","",""],"BL",""],["ADILLA SATRIA WIBOWO",[82.0,"BL","BL",80.0,"","","","","","","","","","","",""],80.0,""],["AHMAD AINURROFIQ",[85.0,"BL","BL",80.0,"","","","","","","","","","","",""],"BL",""],["AHMAD ZAKARIYA",[85.0,"BL","BL",80.0,"","","","","","","","","","","",""],80.0,""],["ANA FITRIYA FIRDAUS",[86.0,98.0,"BL",81.0,"","","","","","","","","","","",""],80.0,""],["ARI ANGGA SAPUTRA",[86.0,40.0,78.0,80.0,"","","","","","","","","","","",""],"BL",""],["AULLYAH DESSYANTI",[86.0,100.0,87.0,85.0,"","","","","","","","","","","",""],80.0,""],["BAGAS DIKY FIRMANSYAH",[82.0,"BL","BL",80.0,"","","","","","","","","","","",""],80.0,""],["FATKHUR ROZAQ",[82.0,"BL",87.0,80.0,"","","","","","","","","","","",""],"BL",""],["FIRNA INDRANIA AZHARA",[86.0,100.0,87.0,80.0,"","","","","","","","","","","",""],80.0,""],["M. AFIAN RAMADHANI",[85.0,"BL","BL",80.0,"","","","","","","","","","","",""],80.0,""],["M.BAIHAKI IZAM NUR YUDIN",[82.0,"BL","BL",80.0,"","","","","","","","","","","",""],"BL",""],["MUCHAMMAD FAZRIL AKHIRI",[87.0,100.0,"BL",80.0,"","","","","","","","","","","",""],80.0,""],["MUHAMMAD ZHEN'NUL MUSTOFA",[85.0,"BL","BL",80.0,"","","","","","","","","","","",""],80.0,""],["M. ABDUL RAHMAN HADI",[85.0,"BL",85.0,80.0,"","","","","","","","","","","",""],80.0,""],["NOURA NISA ASSHIFA",[85.0,"BL",85.0,80.0,"","","","","","","","","","","",""],80.0,""],["PRAMUDITA SANIA PUTRI",[87.0,100.0,90.0,90.0,"","","","","","","","","","","",""],80.0,""],["SEYLIZA PUTRI ADISTI",[86.0,100.0,88.0,80.0,"","","","","","","","","","","",""],80.0,""],["SITI ROHIMA",[86.0,100.0,88.0,80.0,"","","","","","","","","","","",""],80.0,""],["TEGUH PRASETIO",[85.0,"BL","BL",80.0,"","","","","","","","","","","",""],"BL",""],["SYAFAATUL KARIMAH",[80.0,90.0,"BL",85.0,"","","","","","","","","","","",""],40.0,""],["TRILI ICA ACHMADI",["BL","BL","BL","BL","","","","","","","","","","","",""],15.0,""]]};

var ROMBEL_UJI = [['X.1', 'X', 260100], ['X.2', 'X', 260200], ['XI', 'XI', 250100], ['XII', 'XII', 240100]];

/** Isi Rombel, Siswa, Paket, Koreksi dengan data uji. Hanya bila sheet-sheet itu masih kosong. */
function isiDataUji() {
  var ss = SpreadsheetApp.getActive();
  [SH.ROMBEL, SH.SISWA, SH.PAKET, SH.KOREKSI].forEach(function (n) {
    if (sheetMaster_(n).getLastRow() > 1) throw new Error('Sheet ' + n + ' sudah berisi data. Data uji hanya untuk Master yang masih kosong.');
  });
  sheetMaster_(SH.ROMBEL).getRange(2, 1, ROMBEL_UJI.length, 4).setValues(ROMBEL_UJI.map(function (r) {
    return [r[0], r[1], 'Wali Kelas ' + r[0] + ' (contoh)', ''];
  }));
  var siswa = [], no = 0, koreksi = [];
  ROMBEL_UJI.forEach(function (r) {
    var tl = {};
    (DATA_UJI[r[0] + ' TL'] || []).forEach(function (x) {
      if (x[1].concat([x[2], x[3]]).some(function (v) { return v !== ''; })) tl[x[0]] = true;
    });
    (DATA_UJI[r[0]] || []).forEach(function (x, i) {
      no++;
      var paket = r[1] === 'X' ? '' : (tl[x[0]] ? 'SAINS-TL' : 'SOSIAL');
      siswa.push([no, String(r[2] + i + 1), '', x[0], '', r[0], paket, 'Orang tua ' + x[0].split(' ')[0], '', '', 'Aktif']);
    });
  });
  sheetMaster_(SH.SISWA).getRange(2, 2, siswa.length, 2).setNumberFormat('@');
  sheetMaster_(SH.SISWA).getRange(2, 1, siswa.length, H_SISWA.length).setValues(siswa);
  sheetMaster_(SH.PAKET).getRange(2, 1, 2, 4).setValues([
    ['SAINS-TL', 'XI,XII', 'FIS-P,KIM-P,BIO-P,MTK-TL,ING-TL', 'Contoh paket sains + B. Inggris TL'],
    ['SOSIAL', 'XI,XII', 'EKO-P,SOS-P,GEO-P,INF-P', 'Contoh paket sosial']
  ]);
  var sosial = siswa.filter(function (s) { return s[6] === 'SOSIAL'; })[0];
  if (sosial) koreksi.push([sosial[1], sosial[3], 'ING-TL', 'TAMBAH', 'Contoh: siswa paket SOSIAL ikut B. Inggris TL']);
  if (koreksi.length) {
    sheetMaster_(SH.KOREKSI).getRange(2, 1, koreksi.length, 1).setNumberFormat('@');
    sheetMaster_(SH.KOREKSI).getRange(2, 1, koreksi.length, 5).setValues(koreksi);
  }
  var shM = sheetMaster_(SH.MAPEL), v = shM.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (v[i][0] === 'ING' || v[i][0] === 'ING-TL') shM.getRange(i + 1, 6).setValue('Guru B. Inggris (contoh)');
  }
  return siswa.length + ' siswa uji di ' + ROMBEL_UJI.length + ' rombel, 2 paket, 1 koreksi. Lanjutkan: menu 2 (buat file semester), lalu Data uji > Isi nilai uji B. Inggris.';
}

/** Tulis nilai uji ke file Input ING dan ING-TL (setelah menu 2). */
function isiNilaiUji() {
  var model = bacaMaster();
  var nisDari = {};
  model.siswa.forEach(function (s) { nisDari[s.Rombel + '|' + s.Nama] = s.NIS; });
  var hasil = [];
  [['ING', ''], ['ING-TL', ' TL']].forEach(function (x) {
    var ss = bukaFile_(model, 'INPUT', x[0]);
    if (!ss) { hasil.push(x[0] + ': file belum dibuat'); return; }
    ss.getSheets().forEach(function (sh) {
      var nama = sh.getName();
      var rombel = /Pilihan$/.test(nama) ? nama.split(' ')[0] : nama;
      var data = DATA_UJI[rombel + x[1]];
      if (!data) return;
      var last = sh.getLastRow();
      if (last < IN.FIRST) return;
      var nisBaris = sh.getRange(IN.FIRST, IN.C_NIS, last - IN.FIRST + 1, 1).getValues().map(function (r) { return String(r[0]); });
      var blok = sh.getRange(IN.FIRST, IN.C_TP, nisBaris.length, IN.C_RSAS - IN.C_TP + 1).getValues();
      var n = 0, remDemo = false;
      data.forEach(function (d) {
        var i = nisBaris.indexOf(nisDari[rombel + '|' + d[0]]);
        if (i < 0) return;
        for (var k = 0; k < 4; k++) for (var j = 0; j < 4; j++) blok[i][k * N_TP + j] = d[1][k * 4 + j];
        blok[i][IN.C_STS - IN.C_TP] = d[2];
        blok[i][IN.C_SAS - IN.C_TP] = d[3];
        // contoh remedial: TP pertama yang di bawah KKTP diberi nilai remedial 90 (akan dipakai maks. KKTP)
        if (!remDemo) {
          for (var t = 0; t < N_ITEM; t++) {
            var a = blok[i][t];
            if (typeof a === 'number' && a < 80) { blok[i][IN.C_RTP - IN.C_TP + t] = 90; remDemo = true; break; }
          }
        }
        n++;
      });
      sh.getRange(IN.FIRST, IN.C_TP, blok.length, blok[0].length).setValues(blok);
      hasil.push(x[0] + ' / ' + nama + ': ' + n + ' siswa');
    });
    var desk = ss.getSheetByName(SH_DESK);
    if (desk) {
      var contoh = ['Mengidentifikasi informasi teks deskriptif', 'Menyusun teks deskriptif sederhana', 'Mempresentasikan deskripsi orang/tempat',
        'Memahami ungkapan pendapat', 'Menulis teks prosedur', 'Membaca teks naratif', 'Menceritakan kembali teks naratif',
        'Memahami teks eksposisi', 'Menulis paragraf argumentatif', 'Memahami iklan dan pengumuman'];
      var v = desk.getDataRange().getValues();
      for (var r = 1; r < v.length; r++) {
        var idx = (Number(v[r][1]) - 1) * 4 + Number(v[r][2]) - 1;
        if (Number(v[r][2]) <= 4 && contoh[idx % contoh.length] && !v[r][4]) desk.getRange(r + 1, 5).setValue(contoh[idx % contoh.length]);
      }
    }
  });
  return 'Nilai uji ditulis:\n' + hasil.join('\n') + '\n\nLanjutkan: menu 3 (tarik nilai), buka file Rapor, atau menu 4 / 5 untuk PDF.';
}

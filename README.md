# Rapor Kurikulum Merdeka (Google Sheets + Apps Script)

Sistem pengolahan nilai, remedial, dan cetak rapor untuk SMA. Keputusan desain lengkap ada di [DESAIN.md](DESAIN.md).

## Isi folder
| File | Fungsi |
|---|---|
| `apps-script/Kode.gs` | Konstanta, menu, pembaca data Master, logika keanggotaan mapel & nilai |
| `apps-script/Setup.gs` | Membangun struktur spreadsheet Master |
| `apps-script/Generator.gs` | Membuat file Input Nilai (per mapel) & Rapor Kelas (per rombel) + templatenya |
| `apps-script/Sinkron.gs` | Menarik nilai dari file Input ke file Rapor (rapor, perbaikan, leger) |
| `apps-script/Cetak.gs` | Membuat PDF satu kelas (Rapor / Laporan Perbaikan) |
| `apps-script/DataUji.gs` | Data uji dari rekap B. Inggris (file BIG) |
| `apps-script/appsscript.json` | Manifest (zona waktu Asia/Jakarta, izin akses) |

## Pemasangan (sekali saja, ±10 menit)
1. Buka Google Drive dengan akun yang akan menjadi **pemilik tetap** (sebaiknya akun sekolah).
   Buat folder, misalnya `Rapor KM`, lalu di dalamnya buat **Google Sheets kosong** dan beri nama `MASTER Rapor KM`.
2. Di spreadsheet itu: **Extensions → Apps Script**.
3. Di editor Apps Script:
   - Klik ⚙️ **Project Settings** → centang **Show "appsscript.json" manifest file in editor**.
   - Kembali ke **Editor**. Ganti isi `appsscript.json` dengan isi file `apps-script/appsscript.json`.
   - Hapus isi `Code.gs`, lalu buat file script (tombol **+ → Script**) bernama `Kode`, `Setup`, `Generator`,
     `Sinkron`, `Cetak`, `DataUji`, `Petunjuk`. Salin isi masing-masing file `.gs` dari folder `apps-script/`.
     (`Code.gs` boleh dihapus.)
   - Klik 💾 **Save**.
4. Kembali ke spreadsheet, **muat ulang (refresh)** halaman. Menu **Rapor KM** muncul di kanan menu Help.
5. **Rapor KM → 1. Siapkan / perbaiki struktur Master**. Saat pertama kali Google meminta izin
   ("Authorization required"): pilih akun → *Advanced* → *Go to … (unsafe)* → *Allow*.
   Peringatan "unsafe" muncul karena script buatan sendiri yang belum diverifikasi Google; ini wajar.

> Alternatif bagi yang memakai `clasp`: `clasp create --type sheets --title "MASTER Rapor KM" --rootDir apps-script`, lalu `clasp push`.

## Petunjuk untuk pengguna
Setiap file punya sheet **Petunjuk** berisi alur kerja dan tabel contoh pengisian (Master untuk operator,
file Input untuk guru mapel, file Rapor untuk wali kelas). Judul kolom di setiap sheet juga diberi catatan:
arahkan kursor ke judul kolom untuk melihat penjelasan dan contoh isinya. Contoh hanya ada di Petunjuk/catatan,
tidak pernah ditulis ke tabel data.

## Kop rapor (gambar)
1. Unggah gambar kop ke Google Drive. Kop sekolah dari contoh rapor ada di [assets/kop-sekolah.png](assets/kop-sekolah.png).
2. Di Drive: klik kanan gambar → *Share / Bagikan* → *Copy link*.
3. Di Master jalankan **menu 1** sekali (menambah baris pengaturan baru), lalu tempel link tadi di sheet **Pengaturan**
   baris **"Kop Rapor (ID / link gambar di Drive)"**.
4. Jalankan **menu 2**. Kop dipasang di atas tab **Rapor** dan **Perbaikan** semua kelas, dan ikut tercetak di PDF.
   Ganti kop = ganti link di Pengaturan, lalu menu 2 lagi. Bila dikosongkan, bagian atas hanya berisi nama sekolah.

## Kalau file atau tab terhapus
- **Menu 2 berikutnya cepat:** file, tab, rumus, aturan warna, dan kop yang sudah ada dan tidak berubah dilewati.
  Nilai guru tidak pernah ditimpa. Menu 2 hanya menarik nilai ke file Rapor yang baru dibuat; untuk kelas lain pakai menu 3.
- **Nilai hanya tersimpan di file Input.** Tab, baris, atau file yang dibuat ulang oleh menu 2 akan kosong.
- **Tab / baris terhapus:** pulihkan lewat *File → Histori versi*. Menu 2 membuat ulang tab kelas yang hilang (kosong).
  Nama tab jangan diganti: script mencari tab dengan nama persis (`X.1`, `XI Pilihan`).
- **File di Sampah Drive:** menu 2/3/4 berhenti dengan pesan. Pulihkan dari Sampah (nilai utuh, tidak perlu ubah apa pun),
  atau hapus permanen bila memang ingin dibuatkan file baru yang kosong.
- **Tab di file Rapor kelas hilang** (Rapor, Perbaikan, Presensi, dll.): jalankan menu 2, tab dibuat kembali.
  Isi Presensi yang masih ada tidak terhapus.

## Mencoba dengan data uji (disarankan sebelum dipakai guru)
1. **Rapor KM → Data uji → Isi Master dengan data uji (file BIG)**: 86 siswa di X.1, X.2, XI, XII, dua paket, satu koreksi.
2. Lengkapi sheet **Pengaturan** (kepala sekolah, tanggal rapor).
3. **Rapor KM → 2. Buat / perbarui file semester**. File dibuat di folder `Rapor KM 2026-2027 Ganjil`
   (subfolder `Input Nilai`, `Rapor Kelas`, `PDF`). Bila muncul pesan waktu hampir habis, jalankan menu 2 lagi.
4. **Rapor KM → Data uji → Isi nilai uji B. Inggris ke file Input**.
5. **Rapor KM → 3. Tarik nilai ke Rapor — semua kelas**, lalu buka file Rapor (link di sheet **Daftar File**):
   pilih siswa di sel kuning kanan atas pada tab **Rapor** dan **Perbaikan**, lihat tab **Leger**.
6. **Rapor KM → 4** (PDF Rapor) dan **5** (PDF Laporan Perbaikan), ketik `X.1`.

Setelah selesai mencoba, untuk data asli: buat spreadsheet Master baru (ulangi Pemasangan) atau kosongkan
sheet Rombel, Siswa, Paket, Koreksi, Daftar File, dan hapus folder semester data uji.

## Pemakaian rutin
Lihat tab **Petunjuk** di Master (operator), di tiap file Input (guru mapel), dan di file Rapor (wali kelas).

Ringkasnya:
- **Operator / kurikulum**: isi Pengaturan, Rombel, Mapel, Paket, Siswa, Koreksi → menu 2 → Share folder semester ke guru (Editor).
- **Guru mapel**: isi nilai per TP (angka / `BL` / kosong), STS, SAS; remedial di kolom REMEDIAL; deskripsi TP.
- **Wali kelas**: isi Presensi di file Rapor kelasnya → di Master jalankan menu 4 / 5 untuk PDF.

## Catatan teknis
- Nilai dibawa dari file Input ke file Rapor oleh script (menu 3; menu 4/5 otomatis menarik dulu), **bukan `IMPORTRANGE`**:
  tidak perlu klik "Allow access" untuk setiap pasangan file, dan file Rapor tetap ringan. Konsekuensinya,
  file Rapor baru berubah setelah menu 3/4/5 dijalankan.
- Semester baru: ubah Tahun Ajaran / Semester di Pengaturan, lalu menu 2. File semester lama tetap ada di foldernya.
- Kertas PDF: `F4` (folio 8,5×13 in) atau `A4` di Pengaturan.

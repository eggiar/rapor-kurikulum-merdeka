# Desain Sistem Rapor Kurikulum Merdeka — SMA Syarif Hidayatullah Grati

Dokumen ini mencatat keputusan desain yang disepakati (sesi tanya-jawab 15 Des 2026).

## Tujuan
Siswa mengetahui nilainya dan dapat memperbaiki nilai di bawah **KKTP** (Kriteria Ketercapaian
Tujuan Pembelajaran — pengganti KKM). Guru mapel input nilai harian per TP, STS, SAS;
wali kelas mencetak rapor per siswa.

## Arsitektur (Google Sheets + Apps Script)
| File | Jumlah | Isi |
|---|---|---|
| **Master** | 1 | Pengaturan, Rombel, Siswa, Mapel (kelompok, urutan, KKTP per tingkat, guru), Pengampu, Paket, Koreksi paket, Daftar File. Semua menu script ada di sini. |
| **Input Nilai** | 1 per mapel | 1 sheet per kelompok belajar: rombel (mapel Umum/Mulok) atau `XI Pilihan`/`XII Pilihan` (mapel pilihan, lintas rombel). Sheet `Deskripsi TP`. |
| **Rapor Kelas** | 1 per rombel | `Presensi` (diisi wali kelas), `Rapor` & `Perbaikan` (pratinjau per siswa via dropdown), `Leger`, sheet data tersembunyi `_info`, `_siswa`, `_rapor`, `_perbaikan`. |

Nilai dibawa dari file Input ke file Rapor oleh **script** (menu *Tarik Nilai*), bukan `IMPORTRANGE`,
supaya tidak perlu klik "Izinkan akses" untuk setiap pasangan file dan file tetap ringan.

## Aturan nilai
- Maks **4 LM × 5 TP** per semester, + STS + SAS. Kolom remedial terpisah untuk setiap TP, STS, SAS.
- Isi sel: angka 0–100 = nilai; **`BL`** = belum mengumpulkan (dihitung 0); kosong = tidak dihitung.
- Nilai dipakai = `MAX(asli, MIN(remedial, KKTP))` — remedial/susulan maksimal KKTP, tidak pernah menurunkan.
- Nilai LM = rata-rata TP terisi. **Rata-rata Harian** = rata-rata nilai LM terisi.
- **NA = Bobot1% × rata2(Rata-rata Harian, STS) + Bobot2% × SAS** (default 70/30, diatur di Master).
  Sebelum SAS ada, NA sementara = rata2(Rata-rata Harian, STS).
- Tampilan dibulatkan ke bilangan bulat; hitungan memakai desimal.
- KKTP per mapel per tingkat (default 80).
- Predikat relatif KKTP: D < KKTP; rentang KKTP–100 dibagi tiga → C, B, A (KKTP 80: C 80–86, B 87–93, A 94–100).

## Keanggotaan mapel
Siswa mengambil semua mapel Umum + Mulok yang berlaku untuk tingkatnya, + mapel Pilihan dari
**paket**-nya, lalu dikoreksi per siswa (sheet `Koreksi`: TAMBAH/HAPUS).

## Output
- **Rapor** (format rapor STS sekolah + kolom SAS): LM1–LM4, STS, SAS, NA, Predikat; kelompok
  A. Umum / B. Pilihan / C. Muatan Lokal, hanya mapel yang diambil; Jumlah, Rata-rata; presensi S/I/A;
  tanda tangan orang tua, wali kelas, kepala sekolah. Nilai di bawah KKTP ditandai.
- **Laporan Perbaikan**: hanya siswa yang punya tunggakan; per TP/STS/SAS: mapel, guru, deskripsi TP,
  nilai, status (Remedial / Belum mengumpulkan), kolom paraf guru.
- **Leger** internal per rombel; peringkat berdasarkan rata-rata (tidak dicetak di rapor).
- **PDF satu kelas** per jenis cetak, dibuat script, disimpan di folder `PDF`.

## Akses
Longgar (semua guru edit). Proteksi mode *peringatan saja* di rumus dan nama siswa.
Pemilik file sebaiknya satu akun yang stabil. Siswa/orang tua hanya menerima PDF.

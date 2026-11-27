# 03: Pemilih tanggal lahir Tahun → Bulan → Tanggal

**What to build:** Di halaman Cek Hasil OKB, orang tua memilih tanggal lahir anak lewat popover bertahap: pilih **Tahun** dari grid, lalu **Bulan** dari grid 12 nama bulan Indonesia, lalu **Tanggal** dari kalender bulan itu. Orang tua tidak perlu lagi menggeser kalender bulan demi bulan. Tanggal hanya dipilih, tidak diketik. Komponennya reusable (rentang tahun lewat props) dan dibangun di atas komponen Popover dan Calendar yang sudah ada, tetapi untuk sekarang hanya dipasang di Cek Hasil OKB. Nilai tetap dikirim sebagai `tanggalLahir` berformat `YYYY-MM-DD`, jadi logika server tidak berubah.

Tiket ini menyentuh form yang sama dengan tiket 01; bila dikerjakan bersamaan, mungkin perlu menyelesaikan konflik merge kecil.

Lihat spec `.scratch/cek-hasil-okb-nama/spec.md` (Komponen pemilih tanggal lahir).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Kolom tanggal lahir menampilkan tombol pemicu dengan placeholder "Pilih tanggal lahir", atau tanggal terpilih dalam format panjang Indonesia (misalnya "Senin, 14 Maret 2020").
- [x] Popover dibuka di langkah Tahun; pilihan tahun dari (tahun awal tahun ajaran − 14) sampai (− 4), yaitu 2013–2023 untuk 2027/2028.
- [x] Memilih tahun membuka grid bulan Indonesia; memilih bulan membuka kalender bulan itu (locale Indonesia, minggu dimulai Senin); tanggal yang tidak ada tidak bisa dipilih.
- [x] Judul langkah menampilkan pilihan sebelumnya ("2020", "Maret 2020") dan bisa ditekan untuk kembali ke langkah Tahun atau Bulan.
- [x] Memilih tanggal menutup popover dan mengisi nilai `tanggalLahir` (`YYYY-MM-DD`) yang ikut terkirim bersama form.
- [x] Membuka kembali popover saat sudah ada nilai langsung menuju kalender pada bulan dan tahun nilai itu.
- [x] Nilai tetap ada setelah menekan Cek Hasil.
- [x] Tidak ada input ketik untuk tanggal; tanggal kosong ditangani validasi server (pesan wajib diisi).
- [x] Tombol pemicu terhubung dengan label kolom, tombol tahun dan bulan punya nama yang dapat dibaca, dan kalender bisa dioperasikan dengan keyboard; nyaman disentuh di layar ponsel.
- [x] Tes halaman Cek Hasil mencakup memilih Tahun → Bulan → Tanggal, kembali ke langkah sebelumnya, rentang tahun, dan nilai yang terkirim.

## Comments

- 2026-11-27: Selesai dikerjakan; seluruh tes (915), typecheck, dan lint lulus. Belum di-commit.

# 01: Cek Hasil OKB dengan nama lengkap dan tanggal lahir

**What to build:** Orang tua membuka Cek Hasil OKB dengan **nama lengkap Pendaftar** dan **tanggal lahir**, tanpa Nomor Pendaftaran. Nama dicocokkan tanpa membedakan huruf besar/kecil, spasi berlebih, atau tanda baca, tetapi harus lengkap. Semua Pendaftar yang cocok tampil sebagai kartu terpisah, yang terbaru di atas. Masing-masing kartu memakai kartu hasil yang sudah ada (tahap, Jadwal OKB, Diterima, Ditolak, Dibatalkan, Menunggu Pengumuman). Rate limit tetap berlaku seperti sekarang.

Kolom tanggal lahir sementara tetap memakai input bawaan browser; pemilih tanggal baru dikerjakan di tiket 03. Tombol unduh Surat Penerimaan sementara mengirim Nomor Pendaftaran milik kartu itu + tanggal lahir ke route unduh yang lama, sehingga unduhan tetap berfungsi sampai tiket 02 selesai.

Lihat spec `.scratch/cek-hasil-okb-nama/spec.md` (Implementation Decisions: Logika Cek Hasil OKB, Repository, Server action, Halaman) dan ADR-0004.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Form Cek Hasil OKB hanya berisi kolom "Nama lengkap anak" (dengan teks bantuan "Tulis nama lengkap anak sesuai Akta Kelahiran") dan tanggal lahir; kolom Nomor Pendaftaran hilang.
- [x] Nama yang hanya berbeda huruf besar/kecil, spasi berlebih, atau tanda baca dari nama tersimpan tetap ditemukan; nama sebagian atau singkatan berbeda ("M." vs "Muhammad") tidak ditemukan.
- [x] Repository mengambil Pendaftar berdasarkan tanggal lahir; pencocokan nama dilakukan di logika domain. Kolom yang dibaca tetap tanpa data pribadi lain.
- [x] Bila beberapa Pendaftar cocok, semuanya tampil sebagai kartu terpisah (nama + Nomor Pendaftaran), diurutkan dari pendaftaran terbaru.
- [x] Pendaftar Menunggu Unggahan tidak pernah tampil; bila hanya itu yang cocok, hasilnya "tidak ditemukan".
- [x] Aturan pemetaan status per kartu tidak berubah, termasuk Keputusan Penerimaan yang baru terlihat setelah Pengumuman Hasil OKB.
- [x] Nama atau tanggal lahir kosong menghasilkan pesan "Isi nama lengkap dan tanggal lahir anak." dan tidak dihitung sebagai percobaan gagal.
- [x] Tidak ada kecocokan menghasilkan pesan "Periksa kembali nama lengkap (sesuai Akta Kelahiran) dan tanggal lahir anak, lalu coba lagi.", sama untuk nama tidak ada maupun tanggal lahir salah, dan dihitung sebagai percobaan gagal; setelah batas tercapai, pengecekan terkunci.
- [x] Nama dan tanggal lahir yang diisi tetap ada setelah menekan Cek Hasil.
- [x] Tombol unduh Surat Penerimaan di kartu Diterima tetap berfungsi (sementara lewat Nomor Pendaftaran kartu + tanggal lahir).
- [x] Tes logika Cek Hasil (repository palsu), tes halaman Cek Hasil, dan tes repository diperbarui untuk perilaku di atas.

## Comments

- 2026-11-27: Selesai dikerjakan; seluruh tes (915), typecheck, dan lint lulus. Belum di-commit.

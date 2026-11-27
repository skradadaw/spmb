Status: ready-for-agent

# Spec: Cek Hasil OKB dengan Nama Lengkap dan Tanggal Lahir

## Problem Statement

Saat ini Cek Hasil OKB meminta Nomor Pendaftaran dan tanggal lahir anak. Banyak orang tua kehilangan Bukti Pendaftaran atau lupa Nomor Pendaftaran. Akibatnya mereka tidak bisa melihat tahap pendaftaran, Jadwal OKB, atau hasil OKB anaknya, lalu bertanya ke panitia lewat WhatsApp.

Kolom tanggal lahir juga memakai input tanggal bawaan browser. Di banyak ponsel, input ini terbuka di bulan dan tahun berjalan. Orang tua harus menggeser mundur bulan demi bulan sampai 5–12 tahun ke belakang untuk menemukan tanggal lahir anaknya, yang lambat dan membingungkan.

## Solution

**Form Cek Hasil OKB**
- Hanya berisi dua kolom: **nama lengkap Pendaftar** dan **tanggal lahir**. Nomor Pendaftaran tidak lagi diminta.
- Di bawah kolom nama ada petunjuk "Tulis nama lengkap anak sesuai Akta Kelahiran".
- Nama dicocokkan tanpa membedakan huruf besar/kecil, spasi berlebih, atau tanda baca, tetapi harus lengkap.
- Bila lebih dari satu Pendaftar cocok, semuanya ditampilkan sebagai kartu terpisah. Tiap kartu memuat nama dan Nomor Pendaftaran, dan kartu diurutkan dari pendaftaran terbaru.

**Pemilih tanggal lahir**
- Kolom tanggal lahir membuka popover bertahap: **pilih Tahun → pilih Bulan → pilih Tanggal**, dengan tombol untuk kembali ke langkah sebelumnya.
- Pilihan tahun dibatasi pada rentang yang masuk akal untuk calon murid SD.
- Tanggal yang dipilih tampil dalam Bahasa Indonesia, misalnya "Senin, 14 Maret 2020".
- Tanggal hanya dipilih lewat kalender, tidak diketik.

**Unduh Surat Penerimaan**
- Unduhan memakai nama, tanggal lahir, dan Nomor Pendaftaran dari kartu yang dipilih, sehingga surat tidak tertukar ketika ada lebih dari satu kecocokan.

Lihat ADR-0004 (`docs/adr/0004-cek-hasil-okb-dengan-nama-dan-tanggal-lahir.md`) untuk alasan dan risiko yang diterima.

## User Stories

1. Sebagai orang tua, saya ingin mengecek hasil OKB anak cukup dengan nama lengkap dan tanggal lahirnya, agar saya tidak perlu mencari Bukti Pendaftaran.
2. Sebagai orang tua yang kehilangan Bukti Pendaftaran, saya ingin tetap bisa melihat tahap pendaftaran anak saya, agar saya tidak perlu menghubungi panitia.
3. Sebagai orang tua, saya ingin nama anak tetap ditemukan walaupun saya mengetik dengan huruf kecil semua atau huruf kapital semua, agar saya tidak gagal karena hal sepele.
4. Sebagai orang tua, saya ingin nama anak tetap ditemukan walaupun saya tidak sengaja mengetik spasi ganda atau spasi di awal/akhir, agar pengecekan tidak gagal karena salah ketik kecil.
5. Sebagai orang tua, saya ingin nama anak tetap ditemukan walaupun saya menambah atau melewatkan tanda baca seperti titik, koma, atau apostrof (misalnya "Nur'aini" vs "Nuraini"), agar saya tidak harus mengingat tanda baca persis seperti saat mendaftar.
6. Sebagai orang tua, saya ingin diberi tahu untuk menulis nama lengkap sesuai Akta Kelahiran, agar saya tahu nama seperti apa yang dicari sistem.
7. Sebagai orang tua yang namanya tidak ditemukan, saya ingin pesan yang mengarahkan saya memeriksa nama lengkap (sesuai Akta Kelahiran) dan tanggal lahir, agar saya tahu apa yang harus diperbaiki.
8. Sebagai sekolah, saya ingin hanya nama lengkap yang diterima (bukan nama depan atau sebagian nama), agar hasil anak lain tidak mudah ditebak.
9. Sebagai orang tua yang pernah mendaftarkan anak dua kali, saya ingin melihat semua pendaftaran anak saya beserta Nomor Pendaftarannya, agar saya tahu mana yang masih berproses.
10. Sebagai orang tua, saya ingin kartu hasil diurutkan dari pendaftaran terbaru, agar pendaftaran yang paling relevan tampil paling atas.
11. Sebagai orang tua, saya ingin pendaftaran yang belum selesai mengunggah Berkas (Menunggu Unggahan) tidak ditampilkan, karena itu belum dianggap mendaftar.
12. Sebagai orang tua, saya ingin setiap kartu hasil tetap menampilkan informasi yang sama seperti sebelumnya (tahap pendaftaran, Jadwal OKB dan Gelombang OKB, Diterima, Ditolak, atau Dibatalkan), agar perubahan cara masuk tidak mengurangi informasi.
13. Sebagai orang tua, saya ingin Keputusan Penerimaan tetap hanya terlihat setelah Pengumuman Hasil OKB, agar aturan pengumuman tidak berubah.
14. Sebagai orang tua, saya ingin membuka pemilih tanggal lahir dan langsung memilih tahun kelahiran anak dari grid, agar saya tidak perlu menggeser kalender bulan demi bulan.
15. Sebagai orang tua, setelah memilih tahun, saya ingin memilih bulan dari grid 12 nama bulan dalam Bahasa Indonesia, agar mudah dikenali.
16. Sebagai orang tua, setelah memilih bulan, saya ingin melihat kalender bulan itu dan memilih tanggalnya, agar tanggal yang tidak ada (misalnya 30 Februari) tidak bisa dipilih.
17. Sebagai orang tua yang salah memilih tahun atau bulan, saya ingin bisa kembali ke langkah sebelumnya tanpa mengulang dari awal, agar koreksinya cepat.
18. Sebagai orang tua, saya ingin rentang tahun yang ditampilkan hanya tahun yang masuk akal untuk anak SD, termasuk Pindahan hingga kelas 6, agar pilihannya tidak terlalu banyak.
19. Sebagai orang tua, saya ingin tanggal yang dipilih tampil lengkap dalam Bahasa Indonesia (nama hari, tanggal, nama bulan, tahun), agar saya yakin tanggalnya benar sebelum menekan Cek Hasil.
20. Sebagai orang tua yang membuka kembali pemilih tanggal setelah memilih, saya ingin kalender terbuka pada tanggal yang sudah saya pilih, agar mudah dikoreksi.
21. Sebagai orang tua, saya ingin nama dan tanggal lahir yang saya isi tetap ada setelah menekan Cek Hasil, agar saya bisa memperbaikinya tanpa mengisi ulang.
22. Sebagai orang tua yang menekan Cek Hasil tanpa nama atau tanpa tanggal lahir, saya ingin diberi tahu bahwa keduanya wajib diisi, agar saya tahu apa yang kurang.
23. Sebagai orang tua yang memakai keyboard atau pembaca layar, saya ingin pemilih tanggal tetap bisa dioperasikan dan diberi label yang jelas, agar halaman ini dapat diakses.
24. Sebagai orang tua yang memakai ponsel, saya ingin pemilih tanggal nyaman disentuh di layar kecil, agar mudah dipakai tanpa komputer.
25. Sebagai orang tua Pendaftar Diterima, saya ingin mengunduh Surat Penerimaan dari kartu hasil seperti sebelumnya, agar saya bisa melakukan Daftar Ulang.
26. Sebagai orang tua yang hasil pencariannya lebih dari satu kartu, saya ingin Surat Penerimaan yang terunduh adalah milik kartu yang saya pilih, agar suratnya tidak tertukar.
27. Sebagai sekolah, saya ingin unduhan Surat Penerimaan tetap diperiksa ulang di server setiap kali diminta, agar surat berhenti tersedia begitu pendaftaran Dibatalkan, keputusan berubah, atau pengumuman ditarik.
28. Sebagai sekolah, saya ingin unduhan Surat Penerimaan ditolak bila Nomor Pendaftaran yang dikirim bukan milik Pendaftar yang cocok dengan nama dan tanggal lahir, agar Nomor Pendaftaran tidak bisa dipakai untuk mengunduh surat anak lain.
29. Sebagai sekolah, saya ingin percobaan gagal tetap dibatasi (rate limit yang sama seperti sekarang), agar tanggal lahir tidak bisa ditebak tanpa batas.
30. Sebagai sekolah, saya ingin pesan gagal tidak membedakan "nama tidak ada" dan "tanggal lahir salah", agar orang lain tidak bisa memastikan seorang anak terdaftar.
31. Sebagai sekolah, saya ingin hanya kolom yang ditampilkan kepada orang tua yang dibaca dari database, agar data pribadi lain (NIK, alamat, data orang tua, Berkas, catatan admin, Ruang OKB) tetap tidak tersentuh.
32. Sebagai orang tua, saya ingin teks keamanan di bawah form menjelaskan bahwa tanggal lahir diminta agar hasil hanya bisa dilihat keluarga sendiri, agar saya paham kenapa data itu diminta.

## Implementation Decisions

**Logika Cek Hasil OKB (modul domain announcement)**
- Masukan Cek Hasil berubah dari `{ nomorPendaftaran, tanggalLahir }` menjadi `{ namaLengkap, tanggalLahir }`. Untuk otorisasi unduh surat, masukannya `{ namaLengkap, tanggalLahir, nomorPendaftaran }`.
- Normalisasi nama adalah fungsi murni di modul domain:
  - huruf kecil dengan locale `id-ID`,
  - tanda baca dibuang, sehingga hanya huruf, angka, dan spasi yang tersisa,
  - spasi berurutan dirapatkan, lalu di-trim.
  - Dua nama cocok bila hasil normalisasinya sama persis.
  - Singkatan tidak diperlakukan khusus ("M." ≠ "Muhammad").
- Normalisasi diterapkan pada nama yang diketik dan nama tersimpan. Nama tersimpan tetap apa adanya di database.
- Validasi masukan: nama yang setelah dinormalisasi kosong, atau tanggal yang bukan `YYYY-MM-DD`, menghasilkan view `invalid` dengan pesan "Isi nama lengkap dan tanggal lahir anak." Kegagalan validasi tidak dihitung sebagai percobaan gagal, sama seperti sekarang.
- Urutan pemeriksaan tetap: validasi → cek kunci rate limit → cari → bila tidak ada kecocokan, catat kegagalan dan kembalikan `not-found`.
- Hasil yang sukses berubah dari satu view menjadi **daftar view per Pendaftar**:
  - Setiap Pendaftar yang cocok dipetakan dengan aturan pemetaan status yang sudah ada (tahap, accepted, rejected, cancelled, Menunggu Pengumuman).
  - Pendaftar yang pemetaannya null (Menunggu Unggahan dan status tak dikenal) dibuang.
  - Bila setelah dibuang daftar kosong, hasilnya `not-found` dan dihitung sebagai kegagalan.
  - Urutan daftar: pendaftaran terbaru di atas.
- Kontrak view: varian error (`invalid`, `not-found`, `locked`) tetap. Tambahkan varian sukses berisi daftar view Pendaftar, misalnya `{ kind: 'found', results: ApplicantView[] }`, dengan `ApplicantView` berisi varian yang sudah ada: stage, accepted, rejected, cancelled.
- State form menyimpan `namaLengkap` dan `tanggalLahir` (bukan lagi `nomorPendaftaran`) agar isian tetap ada setelah submit.
- Otorisasi Surat Penerimaan:
  - Jalankan verifikasi yang sama dengan nama + tanggal lahir.
  - Ambil Pendaftar dengan Nomor Pendaftaran yang dikirim **dari antara hasil yang cocok**.
  - Izinkan hanya bila Pendaftar itu Diterima, sudah diumumkan, dan punya Nomor VA. Selain itu tolak.
  - Nomor Pendaftaran yang tidak termasuk hasil yang cocok diperlakukan sama dengan tidak diizinkan (403), bukan pesan khusus.
  - Kegagalan cocok nama + tanggal lahir tetap dihitung oleh rate limit, seperti sekarang.

**Repository Cek Hasil (modul server)**
- Antarmuka repository: `findByNomorPendaftaran` diganti `findByTanggalLahir(tanggalLahir): Promise<ApplicantResultRecord[]>`. `isLocked` dan `recordFailure` tidak berubah.
- Query: filter `tanggal_lahir = tanggalLahir` dengan kolom yang sama seperti sekarang. Tambahkan `created_at` (atau kolom urutan pendaftaran yang sudah ada) bila diperlukan untuk mengurutkan dari yang terbaru. Pencocokan nama tidak dilakukan di database karena nama tersimpan apa adanya.
- Hasil query tidak pernah dikirim utuh ke klien. Hanya view Pendaftar yang cocok namanya yang keluar dari server.
- Daftar kolom yang dibaca tetap tanpa data pribadi lain.

**Server action dan route unduh surat**
- Server action Cek Hasil membaca field form `namaLengkap` dan `tanggalLahir`.
- Route POST unduh Surat Penerimaan membaca `namaLengkap`, `tanggalLahir`, dan `nomorPendaftaran`. Kode status (429 terkunci, 403 tidak tersedia, 503 surat belum siap, 502 gagal) dan header privat tidak berubah.
- Kredensial tetap dikirim lewat POST body, tidak pernah lewat URL.

**Komponen pemilih tanggal lahir (UI, reusable)**
- Komponen terkontrol yang dibangun di atas komponen Popover dan Calendar (react-day-picker) yang sudah ada.
- Nilainya string `YYYY-MM-DD`, dikirim lewat input tersembunyi bernama `tanggalLahir` agar tetap bekerja dengan form server action.
- Tiga langkah dalam satu popover:
  1. **Tahun**: grid tahun.
  2. **Bulan**: grid 12 nama bulan Indonesia.
  3. **Tanggal**: kalender bulan yang dipilih, dengan locale Indonesia dan minggu dimulai hari Senin.
- Judul langkah menampilkan pilihan sebelumnya (misalnya "2020" atau "Maret 2020") dan bisa ditekan untuk kembali ke langkah itu.
- Memilih tanggal menutup popover dan mengisi nilai.
- Membuka kembali popover saat sudah ada nilai langsung menuju langkah Tanggal pada bulan dan tahun nilai itu.
- Rentang tahun diterima sebagai props (`fromYear`, `toYear`). Untuk Cek Hasil OKB, rentangnya dihitung dari tahun awal tahun ajaran di data registrasi: dari (tahun ajaran − 14) sampai (tahun ajaran − 4). Untuk 2027/2028 berarti 2013–2023.
- Tombol pemicu menampilkan tanggal terpilih dalam format panjang Indonesia ("Senin, 14 Maret 2020"), atau placeholder "Pilih tanggal lahir" bila kosong.
- Aksesibilitas: tombol pemicu punya label yang terhubung dengan label kolom, tombol tahun dan bulan punya nama yang dapat dibaca, dan navigasi keyboard di grid kalender mengikuti react-day-picker.
- Tidak ada input ketik.
- Kewajiban mengisi tanggal ditegakkan oleh validasi server (view `invalid`), karena input tersembunyi tidak mendukung atribut `required` bawaan browser.

**Halaman Cek Hasil OKB**
- Kolom Nomor Pendaftaran diganti kolom "Nama lengkap anak" (teks, `autoComplete="off"`, wajib), dengan teks bantuan "Tulis nama lengkap anak sesuai Akta Kelahiran".
- Kolom tanggal lahir memakai komponen pemilih tanggal baru.
- Pesan `not-found`: "Periksa kembali nama lengkap (sesuai Akta Kelahiran) dan tanggal lahir anak, lalu coba lagi."
- Hasil `found` dirender sebagai tumpukan kartu yang sudah ada (StageCard, AcceptedCard, dan seterusnya), satu per Pendaftar. Setiap kartu tetap menampilkan nama dan Nomor Pendaftaran.
- Tombol unduh di setiap kartu Diterima mengirim nama dan tanggal lahir dari state form beserta Nomor Pendaftaran kartu itu.

**Domain docs**
- `CONTEXT.md` sudah diperbarui: istilah **Cek Hasil OKB** baru, dan entri Pengumuman Hasil OKB merujuk ke istilah itu.
- ADR-0004 sudah ditulis.

## Testing Decisions

- Tes yang baik menguji perilaku yang terlihat dari luar: view yang dikembalikan untuk masukan tertentu, apa yang terlihat dan bisa diklik di halaman, dan apa yang dikirim ke server. Tes tidak menguji detail internal seperti nama fungsi pembantu atau struktur state komponen.
- **Seam utama: logika Cek Hasil OKB dengan repository palsu.** Contoh yang sudah ada adalah tes Cek Hasil OKB di folder tes announcement, yang memakai repository palsu di memori dengan penghitung kegagalan. Repository palsu diubah untuk menyimpan beberapa record dan mencari berdasarkan tanggal lahir. Kasus yang diuji:
  - Nama cocok tanpa membedakan huruf besar/kecil, spasi berlebih, dan tanda baca.
  - Nama sebagian dan singkatan berbeda tidak cocok.
  - Tanggal lahir salah memberi `not-found` dan mencatat kegagalan.
  - Banyak kecocokan memberi banyak hasil, terurut terbaru di atas.
  - Menunggu Unggahan dibuang. Bila hanya itu yang cocok, hasilnya `not-found`.
  - Pemetaan status per Pendaftar tetap seperti sebelumnya, termasuk aturan diumumkan/belum diumumkan.
  - Validasi masukan kosong tidak dihitung sebagai kegagalan.
  - Terkunci setelah batas percobaan.
  - Otorisasi surat: diizinkan untuk kartu Diterima yang diumumkan dan punya Nomor VA; ditolak untuk Nomor Pendaftaran yang tidak termasuk hasil cocok, untuk yang belum diumumkan, dan untuk yang tanpa Nomor VA.
- **Halaman Cek Hasil OKB.** Contoh yang sudah ada adalah tes komponen ResultCheck dengan Testing Library. Kasus yang diuji:
  - Form hanya meminta nama lengkap dan tanggal lahir.
  - Memilih Tahun → Bulan → Tanggal di popover mengisi nilai `tanggalLahir` dan menampilkan tanggal panjang Indonesia.
  - Bisa kembali dari langkah Tanggal ke Bulan atau Tahun.
  - Rentang tahun sesuai tahun ajaran.
  - Isian tetap ada setelah submit.
  - Hasil dengan dua Pendaftar tampil sebagai dua kartu.
  - Tombol unduh mengirim nama, tanggal lahir, dan Nomor Pendaftaran kartu yang ditekan.
  - Pesan `not-found` menyebut Akta Kelahiran.
  - Komponen pemilih tanggal diuji melalui halaman ini, tanpa tes tersendiri.
- **Pendukung:**
  - Tes repository: query memfilter `tanggal_lahir`, mengembalikan daftar, dan daftar kolom tetap tanpa data pribadi.
  - Tes route unduh surat: membaca tiga field form dan kode status tetap.
  - Tes yang ada diperbarui, tidak ditambah seam baru.

## Out of Scope

- Mengganti input tanggal lahir di Form Pendaftaran atau di halaman admin dengan pemilih tanggal baru. Komponennya reusable, tetapi pemasangannya dibuat sebagai tiket terpisah.
- Mengetik tanggal secara manual di pemilih tanggal.
- Pencocokan nama yang lebih longgar: nama sebagian, singkatan seperti "M." = "Muhammad", toleransi salah eja, atau fuzzy matching.
- Mengubah batas rate limit atau menyembunyikan sebagian Nomor VA.
- Cek Hasil memakai Nomor Pendaftaran sebagai cara cadangan.
- Perubahan Bukti Pendaftaran atau Scan Kehadiran, yang tetap memakai Nomor Pendaftaran.
- Perubahan skema database. Bila indeks pada `tanggal_lahir` dirasa perlu untuk performa, itu boleh ditambahkan, tetapi tidak wajib untuk volume Pendaftar saat ini.

## Further Notes

- Risiko keamanan (orang yang tahu nama anak mencoba-coba tanggal lahir) sudah dipertimbangkan dan diterima dalam ADR-0004. Nomor VA hanya rekening pembayaran SSP dan biaya lain, bukan data rahasia.
- Pastikan pesan `not-found` tetap sama untuk "nama tidak ada" dan "tanggal lahir salah".
- Istilah di teks pengguna dan kode mengikuti `CONTEXT.md`: Pendaftar (bukan Peserta), Cek Hasil OKB, Pengumuman Hasil OKB, Surat Penerimaan, Nomor Pendaftaran.

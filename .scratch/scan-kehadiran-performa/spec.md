Status: ready-for-agent

# Spec: Percepatan Scan Kehadiran

## Problem Statement

Di hari OKB, petugas mencatat kehadiran Pendaftar lewat Scan Kehadiran: QR di Bukti Pendaftaran atau Name Tag diarahkan ke kamera HP. Prosesnya terasa lambat di lapangan:

- QR sudah diarahkan ke kotak panduan, tetapi kamera lama mengenalinya, terutama di HP Android kelas menengah ke bawah. HP terasa berat dan panas, dan tampilan patah-patah selama kamera aktif.
- Setelah QR terbaca, hasil "Hadir tercatat" butuh waktu sebelum muncul.
- Saat antrean peserta panjang, kartu berikutnya kadang tidak tercatat sama sekali. Petugas harus menunggu beberapa detik lalu men-scan ulang kartu yang sama, tanpa tahu kenapa scan pertama tidak masuk.
- Petugas harus terus melihat layar untuk tahu apakah scan berhasil, karena getar tidak tersedia di semua perangkat.

Pada jam puncak, 2–4 petugas men-scan bersamaan di HP yang berbeda, sehingga setiap detik per kartu berpengaruh pada panjang antrean.

## Solution

Scan Kehadiran mengenali QR lebih cepat, tidak pernah membuang scan, dan memberi tahu hasilnya lewat bunyi:

- Kamera hanya membaca area kotak panduan dengan resolusi secukupnya, memakai pembaca QR bawaan browser bila tersedia. Kalau tidak tersedia, pembacaan dilakukan di latar belakang tanpa membebani tampilan.
- Kartu yang di-scan saat scan sebelumnya masih diproses tidak lagi hilang. Kartu itu menunggu giliran lalu diproses berurutan.
- Pada kasus normal (Pendaftar Terjadwal OKB hari ini), pencatatan hadir selesai dalam satu langkah ke database, jadi hasilnya muncul lebih cepat.
- Bunyi pendek yang berbeda untuk "Hadir tercatat" dan "Ditolak", di samping getar yang sudah ada.

Aturan Scan Kehadiran tidak berubah. Scan Kehadiran tetap hanya berlaku bagi Pendaftar Terjadwal OKB pada tanggal Jadwal OKB-nya, dan semua pesan penolakan tetap sama.

## User Stories

1. As a petugas OKB, I want QR di kotak panduan dikenali hampir seketika, so that antrean peserta bergerak cepat.
2. As a petugas OKB yang memakai HP Android murah, I want kamera tidak membuat HP panas dan patah-patah, so that saya bisa men-scan sepanjang hari OKB tanpa gangguan.
3. As a petugas OKB yang memakai iPhone atau laptop, I want Scan Kehadiran tetap berfungsi walau browser saya tidak punya pembaca QR bawaan, so that semua perangkat panitia bisa dipakai.
4. As a petugas OKB, I want hanya QR di dalam kotak panduan yang terbaca, so that kartu peserta lain yang kebetulan tertangkap kamera tidak ikut tercatat hadir.
5. As a petugas OKB, I want kartu yang saya scan saat scan sebelumnya masih diproses tetap tercatat, so that tidak ada Pendaftar yang terlewat.
6. As a petugas OKB, I want scan yang menunggu giliran diproses sesuai urutan, so that riwayat scan dan hasil terakhir sesuai urutan peserta di depan saya.
7. As a petugas OKB, I want kartu yang sama yang terbaca berkali-kali selama menunggu giliran hanya diproses sekali, so that satu kartu tidak memenuhi riwayat scan.
8. As a petugas OKB, I want jeda abaikan-kartu-yang-sama baru dimulai setelah scan kartu itu benar-benar terkirim, so that kartu tidak terkunci padahal belum pernah dicatat.
9. As a petugas OKB, I want kartu yang gagal dicatat karena masalah koneksi bisa langsung di-scan ulang, so that saya tidak perlu menunggu jeda 4 detik.
10. As a petugas OKB, I want kegagalan koneksi tampil sebagai hasil "Ditolak" dengan pesan yang jelas, so that saya tahu harus men-scan ulang.
11. As a petugas OKB, I want hasil "Hadir tercatat" muncul secepat mungkin setelah QR terbaca, so that peserta bisa segera menuju Ruang OKB.
12. As a petugas OKB, I want bunyi khas saat kehadiran tercatat, so that saya tahu scan berhasil tanpa melihat layar.
13. As a petugas OKB, I want bunyi yang berbeda saat scan ditolak, so that saya langsung melihat layar untuk membaca alasannya.
14. As a petugas OKB, I want getar saat Hadir tercatat tetap ada, so that perangkat yang mendukungnya memberi umpan balik ganda.
15. As a petugas OKB, I want semua pesan penolakan tetap sama seperti sebelumnya (sudah tercatat hadir, belum dijadwalkan, bukan jadwal hari ini, nomor tidak ditemukan, status sudah berubah), so that tidak ada yang perlu dipelajari ulang.
16. As a petugas OKB, I want Batalkan Kehadiran tetap berfungsi untuk hasil scan terakhir, so that salah scan tetap bisa diperbaiki.
17. As a petugas OKB, I want input manual Nomor Pendaftaran ikut antrean yang sama, so that scan kamera dan input manual tidak saling menimpa.
18. As a petugas OKB, I want kamera tetap terbuka di perangkat yang tidak mendukung resolusi 1280×720, so that perangkat lama tetap bisa dipakai.
19. As a petugas OKB, I want kamera berhenti membaca saat saya mematikannya atau meninggalkan halaman, so that baterai tidak terbuang dan pembaca latar belakang tidak terus berjalan.
20. As a admin, I want dua petugas yang men-scan kartu yang sama hampir bersamaan tetap hanya menghasilkan satu catatan hadir, so that Status Pendaftar tetap konsisten.
21. As a admin, I want data di halaman Pendaftar dan OKB tetap benar setelah Scan Kehadiran, so that rekap kehadiran bisa dipercaya.

## Implementation Decisions

**Pembaca frame QR (modul baru, deep module)**
- Modul klien baru yang dipanggil dengan elemen video dan mengembalikan teks QR yang terbaca atau tidak ada. Pemanggil tidak perlu tahu detektor mana yang dipakai.
- Frame di-crop ke area kotak panduan, kira-kira 70% sisi tengah frame (kotak panduan di layar ditambah sedikit margin), lalu di-downscale sehingga sisi terpanjangnya maksimal sekitar 640 px. Buffer canvas dipakai ulang antar frame, bukan dialokasikan ulang tiap tick.
- Detektor: `BarcodeDetector` native (format `qr_code`) bila tersedia dan mendukung QR. Kalau tidak, jsQR yang sudah menjadi dependency dijalankan di Web Worker. Tidak ada dependency baru.
- Pemilihan detektor dan pembuatan worker dilakukan sekali saat pembaca dibuat. Pembaca punya cara untuk dihentikan (melepas worker) ketika kamera dimatikan atau komponen di-unmount.
- Pembacaan berikutnya tidak dimulai selama pembacaan sebelumnya belum selesai, jadi frame tidak menumpuk saat perangkat lambat.

**Kamera**
- `getUserMedia` meminta `facingMode: environment` dengan resolusi `ideal` 1280×720, bukan `exact`, supaya perangkat yang tidak mendukungnya tetap bisa membuka kamera.

**Antrean scan di AttendanceScanner**
- Kode dari kamera maupun input manual masuk ke antrean dan diproses satu per satu, berurutan. Satu server action berjalan pada satu waktu per perangkat.
- Kode yang sudah ada di antrean (atau sedang diproses) diabaikan bila terbaca lagi.
- Jeda abaikan-kartu-yang-sama (4 detik) dihitung sejak scan kartu itu selesai diproses, bukan sejak QR terbaca.
- Bila scan gagal karena masalah koneksi, jeda untuk kartu itu dihapus sehingga bisa langsung di-scan ulang. Tidak ada retry otomatis.
- Server action yang melempar error (misalnya jaringan putus) ditangani di klien sebagai hasil "Ditolak" dengan pesan koneksi, bukan error yang tidak tertangani.
- Perilaku Batalkan Kehadiran, riwayat scan (10 terakhir), dan kartu hasil tidak berubah.

**Kontrak hasil scan**
- `ScanAttendanceResult` mendapat penanda opsional bahwa penolakan bisa dicoba lagi (`retryable: true`), yang diisi hanya saat kegagalan koneksi atau database. Klien memakai penanda ini, bukan mencocokkan teks pesan, untuk mereset jeda.

**Umpan balik bunyi**
- Dua nada pendek yang berbeda (sukses dan ditolak) dibangkitkan lewat Web Audio, tanpa file audio. AudioContext dibuat atau di-resume pada interaksi pengguna (tombol "Mulai scan" atau "Catat") agar lolos kebijakan autoplay browser. Bila Web Audio tidak tersedia, bunyi dilewati tanpa error.
- Getar saat Hadir tercatat tetap ada.

**scanAttendanceAction (fast path)**
- Setelah validasi sesi dan format Nomor Pendaftaran, action langsung menjalankan satu update bersyarat: Nomor Pendaftaran cocok, status `Terjadwal OKB`, dan tanggal Jadwal OKB sama dengan hari ini (WIB). Update itu langsung mengembalikan kolom yang dibutuhkan kartu hasil (nama lengkap, gelombang, Ruang OKB, dan seterusnya).
- Bila update mengenai satu baris, action mengembalikan "Hadir tercatat." tanpa query lain.
- Bila tidak ada baris yang kena, action membaca Pendaftar dan menyusun pesan penolakan yang sama persis dengan sekarang. Kalau saat dibaca statusnya ternyata masih Terjadwal OKB hari ini (balapan dengan perubahan lain), action mengembalikan "Status pendaftar sudah berubah. Silakan scan ulang."
- Update bersyarat ini tetap menjamin dua petugas yang men-scan kartu yang sama hanya menghasilkan satu catatan hadir. Petugas kedua menerima "Sudah tercatat hadir OKB."
- Ketiga `revalidatePath` dihapus dari action, karena semua halaman tujuannya `force-dynamic`. Syaratnya: implementer memverifikasi dulu perilaku router cache dan revalidasi pada server action di dokumentasi Next 16 yang terpasang. Bila dokumentasi menunjukkan data lama bisa tampil di navigasi klien berikutnya, `revalidatePath` dipertahankan dan keputusan ini dicatat di bagian Comments tiket.

## Testing Decisions

- Test hanya memeriksa perilaku yang terlihat dari luar (hasil yang dikembalikan, apa yang dirender, server action mana yang dipanggil dengan argumen apa), bukan detail internal seperti nama state atau struktur antrean.
- **scanAttendanceAction**: memperluas test yang ada, yang sudah me-mock Supabase dan sesi. Kasus: fast path sukses dengan satu update dan tanpa lookup; setiap penolakan menghasilkan pesan yang sama seperti sebelumnya lewat fallback lookup; balapan (update tidak kena, lookup menunjukkan masih Terjadwal OKB hari ini) menghasilkan "Status pendaftar sudah berubah"; error database menghasilkan `retryable: true`; `revalidatePath` tidak dipanggil (bila keputusan penghapusan lolos verifikasi).
- **AttendanceScanner**: memperluas test komponen yang ada, yang me-mock server action. Pembaca frame QR di-mock agar test bisa "menyodorkan" kode. Kasus: scan kedua saat scan pertama belum selesai tetap diproses setelahnya, sesuai urutan; kode duplikat di antrean hanya diproses sekali; kartu yang sama dalam 4 detik setelah selesai diabaikan; hasil `retryable` mengizinkan scan ulang langsung; action yang melempar error tampil sebagai "Ditolak"; input manual ikut antrean; Batalkan Kehadiran tetap lolos test lamanya.
- **Pembaca frame QR**: seam baru, dites dengan detektor palsu dan canvas/video tiruan, tanpa kamera. Kasus: memakai BarcodeDetector bila tersedia dan mendukung `qr_code`; jatuh ke worker jsQR bila tidak; area yang diteruskan ke detektor adalah crop tengah dan sudah di-downscale; pembacaan baru tidak dimulai saat pembacaan sebelumnya belum selesai; stop melepas worker.
- Prior art: test `scanAttendanceAction` (mock rantai Supabase) dan test `AttendanceScanner` (mock server action, Testing Library) di fitur attendance.
- Kecepatan kamera nyata tidak bisa diukur di test. Uji manual di HP Android dengan Chrome dan di satu perangkat tanpa BarcodeDetector (iPhone/Safari) menjadi bagian dari penerimaan.

## Out of Scope

- Perubahan aturan Scan Kehadiran, status, atau pesan penolakan.
- Mode offline atau antrean yang bertahan setelah reload halaman.
- Retry otomatis saat gagal koneksi.
- Mengganti library QR atau menambah dependency baru.
- Pengukuran kinerja atau telemetri otomatis.
- Perubahan pada Batalkan Kehadiran selain yang dibutuhkan agar tetap berfungsi dengan antrean.
- Perubahan isi QR di Bukti Pendaftaran atau Name Tag.

## Further Notes

- Tidak ada istilah domain baru. Antrean scan, fast path, dan crop adalah detail implementasi, jadi `CONTEXT.md` tidak berubah. Keputusan di spec ini mudah dibalik, jadi tidak perlu ADR.
- Dua bug yang sudah ada ikut diperbaiki: scan yang hilang saat request sebelumnya masih jalan (kartunya terkunci 4 detik tanpa umpan balik), dan error yang tidak tertangani bila server action melempar error.

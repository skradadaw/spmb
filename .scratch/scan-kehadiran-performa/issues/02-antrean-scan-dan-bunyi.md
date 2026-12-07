# 02: Antrean scan tanpa kehilangan kartu, dengan bunyi hasil

**What to build:** Petugas OKB tidak pernah kehilangan scan. Kartu yang di-scan (kamera maupun input manual Nomor Pendaftaran) saat scan sebelumnya masih diproses menunggu giliran dan diproses berurutan. Kartu yang sama yang terbaca berkali-kali selama menunggu hanya diproses sekali. Jeda abaikan-kartu-yang-sama (4 detik) baru dimulai setelah scan kartu itu selesai diproses, dan dihapus bila hasilnya `retryable` (gagal koneksi) sehingga kartu bisa langsung di-scan ulang, tanpa retry otomatis. Server action yang melempar error tampil sebagai "Ditolak" dengan pesan koneksi, bukan error yang tidak tertangani. Setiap hasil diberi bunyi pendek yang berbeda untuk "Hadir tercatat" dan "Ditolak" lewat Web Audio, di samping getar yang sudah ada, supaya petugas tahu hasilnya tanpa melihat layar.

Lihat spec `.scratch/scan-kehadiran-performa/spec.md` (Implementation Decisions: Antrean scan di AttendanceScanner, Umpan balik bunyi).

**Blocked by:** 01 (Fast path pencatatan hadir di server), untuk penanda `retryable`.

**Status:** ready-for-agent

- [x] Kode kedua yang masuk saat scan pertama belum selesai tetap dikirim ke server setelah scan pertama selesai; hasil terakhir dan riwayat scan mengikuti urutan masuk.
- [x] Kode yang sudah ada di antrean atau sedang diproses tidak dikirim dua kali.
- [x] Kartu yang sama dalam 4 detik setelah scan-nya selesai diabaikan; setelah itu bisa di-scan lagi.
- [x] Hasil dengan `retryable: true` membuat kartu itu bisa langsung di-scan ulang; tidak ada retry otomatis.
- [x] Server action yang melempar error menampilkan hasil "Ditolak" dengan pesan koneksi, dan antrean tetap berlanjut ke kode berikutnya.
- [x] Input manual Nomor Pendaftaran masuk antrean yang sama dengan scan kamera.
- [x] Bunyi sukses saat "Hadir tercatat", bunyi berbeda saat ditolak; AudioContext dibuat/di-resume saat petugas menekan "Mulai scan" atau "Catat"; tanpa Web Audio, bunyi dilewati tanpa error. Getar saat hadir tetap ada.
- [x] Batalkan Kehadiran, riwayat scan (10 terakhir), dan kartu hasil berperilaku sama; test lamanya tetap hijau.
- [x] Test komponen `AttendanceScanner` diperluas untuk kasus di atas (server action di-mock).

## Comments

- 2026-12-07: Dikerjakan setelah tiket 03 agar jalur kamera bisa dites dengan pembaca frame QR yang di-mock. Dari code review: jeda 4 detik kini dicatat per kartu (bukan hanya kartu terakhir), sehingga kartu A yang masih di depan kamera tetap diabaikan setelah kartu B selesai. Jeda tetap hanya berlaku untuk scan kamera; input manual kartu yang sama selalu diproses (kecuali sedang di antrean).

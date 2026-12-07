# 03: Pembaca frame QR yang cepat

**What to build:** Kamera di halaman Scan Kehadiran mengenali QR di kotak panduan hampir seketika dan tidak membuat HP berat atau panas. Pembacaan frame dipindah ke modul pembaca frame QR yang baru: frame di-crop ke area kotak panduan (sekitar 70% sisi tengah), di-downscale sampai sisi terpanjangnya maksimal sekitar 640 px, dan buffer canvas dipakai ulang. Modul memakai `BarcodeDetector` native bila tersedia dan mendukung `qr_code`; kalau tidak, jsQR yang sudah ada dijalankan di Web Worker. Tidak ada dependency baru. Pembacaan baru tidak dimulai sebelum pembacaan sebelumnya selesai, dan worker dilepas saat kamera dimatikan atau halaman ditinggalkan. Kamera diminta resolusi `ideal` 1280×720, bukan `exact`. QR di luar kotak panduan tidak terbaca.

Lihat spec `.scratch/scan-kehadiran-performa/spec.md` (Implementation Decisions: Pembaca frame QR, Kamera).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Modul pembaca frame QR menerima elemen video dan mengembalikan teks QR atau tidak ada; `AttendanceScanner` tidak lagi memanggil jsQR atau `getImageData` sendiri.
- [x] Dengan `BarcodeDetector` yang mendukung `qr_code`, detektor native yang dipakai; tanpa itu, jsQR di Web Worker yang dipakai. Pemilihan dilakukan sekali saat pembaca dibuat.
- [x] Yang diteruskan ke detektor hanya crop tengah frame, sudah di-downscale (sisi terpanjang maksimal sekitar 640 px).
- [x] Pembacaan berikutnya tidak dimulai selama pembacaan sebelumnya belum selesai.
- [x] Mematikan kamera atau meninggalkan halaman menghentikan pembacaan dan melepas worker.
- [x] `getUserMedia` meminta `facingMode: environment` dan resolusi `ideal` 1280×720; kamera tetap terbuka di perangkat yang tidak mendukungnya.
- [x] Modul dites dengan detektor palsu dan video/canvas tiruan, tanpa kamera; test `AttendanceScanner` tetap hijau.
- [ ] Uji manual: QR di Bukti Pendaftaran atau Name Tag cepat terbaca di HP Android dengan Chrome, dan tetap terbaca di perangkat tanpa BarcodeDetector (iPhone/Safari).

## Comments

- 2026-12-07: Dari code review: worker yang gagal (`onerror`) atau tidak menjawab dalam 2 detik dianggap "tidak ada QR", supaya kamera tidak berhenti membaca diam-diam di jalur Safari/iPhone. Pembacaan yang selesai setelah kamera dimatikan tidak mengembalikan kode. Uji manual di HP masih menunggu.

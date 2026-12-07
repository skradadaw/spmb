# 01: Fast path pencatatan hadir di server

**What to build:** Scan Kehadiran untuk Pendaftar Terjadwal OKB hari ini tercatat dengan satu update bersyarat ke database (Nomor Pendaftaran cocok, status Terjadwal OKB, tanggal Jadwal OKB = hari ini WIB) yang langsung mengembalikan data untuk kartu hasil, jadi "Hadir tercatat." muncul lebih cepat. Bila update tidak mengenai baris, action membaca Pendaftar dan mengembalikan pesan penolakan yang sama persis seperti sekarang. Kegagalan koneksi/database ditandai `retryable: true` pada hasil scan, supaya tiket 02 bisa mengizinkan scan ulang langsung. Aturan Scan Kehadiran dan semua pesan tidak berubah. Bisa diverifikasi lewat input manual di halaman Scan Kehadiran, karena UI-nya tidak berubah.

Lihat spec `.scratch/scan-kehadiran-performa/spec.md` (Implementation Decisions: Kontrak hasil scan, scanAttendanceAction (fast path)).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Pendaftar Terjadwal OKB dengan Jadwal OKB hari ini: satu update bersyarat, tanpa lookup terpisah, menghasilkan "Hadir tercatat." dengan nama, Nomor Pendaftaran, Gelombang OKB, dan Ruang OKB di kartu hasil.
- [x] Semua penolakan (nomor tidak valid, tidak ditemukan, sudah tercatat hadir, belum dijadwalkan, status lain, bukan jadwal hari ini) mengembalikan pesan dan data Pendaftar yang sama seperti sebelumnya.
- [x] Update tidak kena tetapi lookup menunjukkan Pendaftar masih Terjadwal OKB hari ini (balapan): menghasilkan "Status pendaftar sudah berubah. Silakan scan ulang."
- [x] Dua scan kartu yang sama hampir bersamaan hanya menghasilkan satu catatan hadir; scan kedua menerima "Sudah tercatat hadir OKB."
- [x] Error database/koneksi menghasilkan penolakan dengan pesan koneksi yang sama seperti sekarang dan `retryable: true`; penolakan lain tidak membawa penanda itu.
- [x] Perilaku router cache dan revalidasi pada server action diverifikasi di dokumentasi Next 16 yang terpasang. Bila aman, ketiga `revalidatePath` dihapus dan test memastikan tidak dipanggil; bila tidak, dipertahankan dan alasannya dicatat di Comments tiket ini.
- [x] Test `scanAttendanceAction` diperluas untuk kasus di atas; seluruh test lama tetap hijau.

## Comments

- 2026-12-07: `revalidatePath` dihapus. Verifikasi di dokumentasi Next 16 yang terpasang: `staleTimes.dynamic` default 0 detik (proyek tidak mengubahnya) dan semua halaman admin tujuan `force-dynamic`, jadi halaman itu tidak disimpan di Client Cache. `revalidatePath` di server function justru me-refresh halaman yang sedang dibuka dan semua halaman yang pernah dikunjungi. Test memastikan tidak dipanggil.

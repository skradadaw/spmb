# 02: Unduh Surat Penerimaan memakai nama, tanggal lahir, dan Nomor Pendaftaran

**What to build:** Orang tua Pendaftar Diterima mengunduh Surat Penerimaan dari kartu hasil, dan surat yang terunduh selalu milik kartu yang ditekan, juga ketika hasil pencarian berisi lebih dari satu Pendaftar. Server memeriksa ulang nama lengkap + tanggal lahir setiap kali, lalu memastikan Nomor Pendaftaran yang dikirim termasuk Pendaftar yang cocok. Pemeriksaan lama berbasis Nomor Pendaftaran + tanggal lahir saja dihapus, sehingga Nomor Pendaftaran tidak bisa lagi dipakai sebagai kredensial sendiri.

Lihat spec `.scratch/cek-hasil-okb-nama/spec.md` (Otorisasi Surat Penerimaan, route unduh surat) dan ADR-0004.

**Blocked by:** 01 (Cek Hasil OKB dengan nama lengkap dan tanggal lahir)

**Status:** ready-for-agent

- [x] Tombol unduh di setiap kartu Diterima mengirim nama lengkap dan tanggal lahir dari form beserta Nomor Pendaftaran kartu itu, lewat POST body (tidak pernah lewat URL).
- [x] Unduhan diizinkan hanya bila nama + tanggal lahir cocok, Nomor Pendaftaran termasuk Pendaftar yang cocok, dan Pendaftar itu Diterima, sudah diumumkan, serta punya Nomor VA.
- [x] Nomor Pendaftaran yang bukan milik Pendaftar yang cocok ditolak dengan 403 dan pesan yang sama seperti surat tidak tersedia.
- [x] Kode status lain (429 terkunci, 503 surat belum siap, 502 gagal) dan header privat tidak berubah.
- [x] Kegagalan cocok nama + tanggal lahir saat unduh tetap dihitung rate limit.
- [x] Jalur pemeriksaan lama (Nomor Pendaftaran + tanggal lahir saja) tidak lagi ada.
- [x] Dengan dua kartu Diterima dalam satu hasil, menekan tombol di kartu kedua mengunduh surat milik kartu kedua.
- [x] Tes otorisasi surat (repository palsu), tes route unduh surat, dan tes halaman (isi permintaan unduh) diperbarui.

## Comments

- 2026-11-27: Selesai dikerjakan; seluruh tes (915), typecheck, dan lint lulus. Belum di-commit.

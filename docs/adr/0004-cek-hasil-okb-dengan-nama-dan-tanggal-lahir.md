# Cek Hasil OKB dengan Nama Lengkap dan Tanggal Lahir

> **Status:** Accepted

Orang tua membuka Cek Hasil OKB dengan nama lengkap dan tanggal lahir Pendaftar, bukan lagi dengan Nomor Pendaftaran dan tanggal lahir. Banyak orang tua kehilangan Bukti Pendaftaran atau lupa Nomor Pendaftaran, sedangkan nama dan tanggal lahir anak selalu mereka ingat. Nama dicocokkan tanpa membedakan huruf besar/kecil, spasi berlebih, atau tanda baca, tetapi harus lengkap. Karena nama tidak unik, semua Pendaftar yang cocok ditampilkan.

## Considered Options

- **Tetap memakai Nomor Pendaftaran + tanggal lahir**: lebih sulit ditebak, tetapi ditolak karena menyulitkan orang tua yang tidak menyimpan Nomor Pendaftaran dan menambah permintaan bantuan ke panitia.
- **Nomor Pendaftaran sebagai cara cadangan di samping nama**: ditolak agar form tetap sederhana dan hanya ada satu cara.
- **Nama sebagian (misalnya nama depan saja)**: ditolak karena terlalu mudah ditebak.

## Consequences

- Orang yang mengetahui nama seorang anak dapat mencoba-coba tanggal lahirnya. Risiko ini diterima: percobaan gagal tetap dibatasi rate limit per klien, dan Nomor VA hanya rekening pembayaran (SSP dan biaya lain), bukan data rahasia.
- Satu pencarian dapat menghasilkan lebih dari satu Pendaftar (misalnya pendaftaran ganda yang salah satunya Dibatalkan). Unduh Surat Penerimaan karena itu menyertakan Nomor Pendaftaran dari hasil pencarian, dan server memastikan Nomor Pendaftaran itu termasuk Pendaftar yang cocok dengan nama dan tanggal lahir.
- Nama yang diketik dengan singkatan berbeda dari data pendaftaran (misalnya "M." dan "Muhammad") tidak akan ditemukan; pesan gagal mengarahkan orang tua menulis nama sesuai Akta Kelahiran.

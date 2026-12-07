# SPMB SD Plus 3 Al-Muhajirin

Sistem pendaftaran calon murid baru SD Plus 3 Al-Muhajirin: orang tua mengisi data dan mengunggah berkas, lalu admin sekolah memverifikasi berkas, menjadwalkan OKB, dan mencatat keputusan penerimaan. Istilah utama ditulis dalam Bahasa Indonesia, padanan Inggris (dipakai di kode) dalam tanda kurung.

## Program

**Open Booking** (*Open Booking*):
Nama program sekolah untuk menerima pendaftaran calon murid sebelum SPMB resmi dari dinas pendidikan boleh dibuka. Dalam sistem ini, Open Booking adalah satu-satunya jalur pendaftaran.
_Avoid_: SPMB, PPDB (untuk merujuk program sekolah ini)

**Kuota** (*Capacity*):
Batas 112 kursi Siswa Baru, setara empat rombongan kelas. Kuota tidak dibagi atau dibatasi per Pilihan Kelas; semua pilihan kelas dapat dipilih bebas oleh pendaftar sampai kuota total 112 terpenuhi. Pembagian rombel definitif ditentukan Panitia melalui Kelas Penempatan. Yang memakai kursi hanya Pendaftar Siswa Baru yang masih berproses atau Diterima; Pendaftar Ditolak, Dibatalkan, dan Pindahan tidak dihitung.

**OKB — Observasi Kesiapan Belajar** (*Learning Readiness Observation*):
Tes yang diikuti Pendaftar (Siswa Baru maupun Pindahan) setelah Berkasnya terverifikasi; hasilnya menjadi dasar Keputusan Penerimaan oleh Panitia.
_Avoid_: tes masuk, seleksi

**Tes OKB** (*OKB Test*):
Salah satu dari tiga bagian OKB yang diikuti setiap Pendaftar: Literasi, Numerasi, dan Tahsin.

**Ruang OKB** (*OKB Room*):
Ruangan tempat seorang Pendaftar mengikuti ketiga Tes OKB. Pendaftar dalam satu Gelombang OKB pada tanggal yang sama dapat terbagi ke beberapa Ruang OKB. Ditetapkan admin dengan memilih dari daftar ruangan yang sudah disiapkan admin di Pengaturan, bukan diketik bebas. Di dalam sistem hanya terlihat oleh admin; dikosongkan ketika Jadwal OKB Pendaftar diubah atau dihapus.

**Jadwal OKB** (*OKB Schedule*):
Tanggal dan Gelombang OKB yang ditetapkan admin langsung pada seorang Pendaftar. Pendaftar yang tidak hadir dapat dijadwalkan ulang.

**Gelombang OKB** (*OKB Wave*):
Kelompok pelaksanaan OKB yang dipilih admin saat menetapkan Jadwal OKB (Gelombang 1, 2, atau 3). Gelombang tidak menentukan tanggal; tanggal dipilih terpisah karena bisa berubah. Tidak berkaitan dengan kapan orang tua mendaftar.
_Avoid_: sesi, gelombang pendaftaran

## Orang

**Pendaftar** (*Applicant*):
Seorang anak yang diajukan oleh orang tuanya dalam Open Booking, beserta seluruh data pengajuannya. Tetap disebut Pendaftar setelah Keputusan Penerimaan.
_Avoid_: Peserta, Participant, Murid, Siswa, Anak

**Admin** (*Admin*):
Satu-satunya pengguna sistem dari pihak sekolah; memverifikasi Berkas, menetapkan Jadwal OKB, dan memasukkan Keputusan Penerimaan yang sudah ditetapkan Panitia.

**Panitia** (*Committee*):
Tim sekolah yang menentukan Keputusan Penerimaan dan Kelas Penempatan berdasarkan hasil OKB.

**Pengusul** (*Referrer*):
Guru/karyawan SD Plus 3 atau kepala TK yang merujuk seorang Pendaftar. Hanya dicatat sebagai data tambahan untuk pemberian reward di luar sistem; tidak memengaruhi Keputusan Penerimaan.
_Avoid_: rujukan, referral (untuk orangnya)

## Data Pendaftar

**Nomor Pendaftaran** (*Registration Number*):
Nomor pengenal pendek seorang Pendaftar berformat `OB-<tahun ajaran>-<urut>`, misalnya `OB-2027-001`, yang diberikan saat pendaftaran berhasil (Berkas selesai terunggah).
_Avoid_: ID, kode pendaftaran

**Nomor VA** (*Virtual Account Number*):
Nomor rekening virtual 16 digit dari bank, diisi admin untuk seorang Pendaftar Diterima dan dipakai orang tua membayar Daftar Ulang. Nomornya acak dari bank (tidak bisa diturunkan dari data Pendaftar) dan berbeda untuk setiap Pendaftar.
_Avoid_: rekening, nomor pembayaran

**Surat Penerimaan** (*Acceptance Letter*):
Dokumen PDF yang diunduh orang tua Pendaftar Diterima setelah Pengumuman Hasil OKB, terdiri atas surat pengumuman berisi nomor surat, nama anak, asal sekolah, dan Nomor VA, serta Surat Pernyataan orang tua yang ditandatangani di atas materai saat Daftar Ulang. Dibuat otomatis dari satu template yang diunggah admin dan berlaku untuk semua Kelas Penempatan maupun Pindahan. Nomor suratnya memakai format yang diisi admin dengan nomor urut yang diberikan sekali per anak saat Pengumuman Hasil OKB. Pendaftar Ditolak tidak mendapat Surat Penerimaan.
_Avoid_: surat kelulusan, SK lulus

**Bukti Pendaftaran** (*Registration Proof*):
Dokumen PDF yang diterima orang tua saat pendaftaran berhasil, memuat Nomor Pendaftaran, QR berisi Nomor Pendaftaran, nama anak, Jenis Pendaftaran, Pilihan Kelas, dan Kelas Tujuan (Pindahan). Ditunjukkan saat datang OKB; tidak memuat Jadwal OKB. Bila hilang, admin mengunduhkannya kembali.
_Avoid_: kartu peserta, tiket

**Name Tag** (*Name Tag*):
Kartu berkalung yang dicetak admin sebelum hari OKB dan dikalungkan kepada Pendaftar saat datang OKB, memuat nama anak, Ruang OKB, QR berisi Nomor Pendaftaran (di tempat logo sekolah pada desain), dan tiga kotak yang ditempeli stiker bintang oleh panitia untuk menandai Tes OKB yang sudah diikuti. Tandanya hanya ada di kartu dan tidak dicatat di sistem. Judul yang tercetak di kartunya adalah "Kartu Peserta", tetapi di sistem dan teks lain tetap disebut Name Tag.
_Avoid_: kartu peserta, ID card (selain sebagai judul cetak di kartu)

**Jenis Pendaftaran** (*Registration Type*):
Pembeda antara **Siswa Baru** (masuk kelas 1, dihitung dalam Kuota) dan **Pindahan** (pindah dari sekolah lain ke kelas yang lebih tinggi, tidak dihitung dalam Kuota dan tidak dibatasi jumlahnya oleh sistem).

**Kelas Tujuan** (*Target Grade*):
Tingkat kelas (2–6) yang dituju seorang Pendaftar Pindahan.

**Pilihan Kelas** (*Class Preference*):
Program kelas yang diminta orang tua saat mendaftar: Reguler, Bilingual, atau Tahfizh.

**Kelas Penempatan** (*Class Placement*):
Program kelas yang ditetapkan Panitia untuk Pendaftar yang Diterima; dapat berbeda dari Pilihan Kelas, misalnya Pendaftar Tahfizh ditempatkan di Reguler ketika Tahfizh tidak mencapai satu kelas. Begitu ditetapkan, Kelas Penempatan menggantikan Pilihan Kelas ketika admin melihat atau menyaring Pendaftar menurut kelasnya.

**Berkas** (*Document*):
Salah satu dari empat dokumen wajib Pendaftar: Akta Kelahiran, Kartu Keluarga, Pas Foto, dan Bukti Pembayaran OKB.
Setiap Berkas berstatus belum diperiksa atau terverifikasi. Admin dapat membatalkan verifikasi; Status Pendaftar tidak ikut mundur. Berkas yang bermasalah dicatat di catatan admin lalu diganti dengan Berkas Pengganti.
_Avoid_: dokumen, file (di teks untuk pengguna)

**Metode Pembayaran OKB** (*OKB Payment Method*):
Cara orang tua membayar OKB, Cash atau Transfer, yang dicatat admin setelah melihat Bukti Pembayaran OKB. Memilih metodenya sekaligus memverifikasi Bukti Pembayaran OKB, yang tetap Berkas wajib apa pun metodenya.
_Avoid_: jenis bayar, cara bayar

**Afiliasi Direktorat 2** (*Directorate 2 Affiliation*):
Hubungan keluarga Pendaftar (orang tua bekerja atau saudara kandung bersekolah) dengan salah satu unit Direktorat 2 Al-Muhajirin. Menjadi dasar potongan uang bangunan bagi Pendaftar yang Diterima; potongannya diproses di luar sistem.

## Status Pendaftar

Urutan normal: **Menunggu Unggahan** → **Menunggu Verifikasi** → **Terverifikasi** → **Terjadwal OKB** → **Sudah OKB** → **Diterima** / **Ditolak**.

**Menunggu Unggahan**: data sudah dikirim tetapi Berkas belum selesai diunggah; belum dianggap mendaftar.

**Menunggu Verifikasi**: semua Berkas terunggah dan menunggu diperiksa admin.

**Terverifikasi**: keempat Berkas sudah dinyatakan sah.

**Terjadwal OKB**: Pendaftar sudah memiliki Jadwal OKB.

**Sudah OKB**: Pendaftar tercatat hadir mengikuti OKB dan menunggu Keputusan Penerimaan. Status ini berlaku sejak Scan Kehadiran dan tidak menunjukkan apakah ketiga Tes OKB sudah selesai.

**Diterima** / **Ditolak**: hasil Keputusan Penerimaan oleh Panitia. Ditolak selalu berarti tidak lolos OKB.
_Avoid_: lulus, tidak lulus

**Dibatalkan** (*Withdrawn*): Pendaftar gugur di luar Keputusan Penerimaan atas keputusan admin, misalnya Berkas palsu, tidak hadir OKB dan tidak dijadwalkan ulang, atau mengundurkan diri, termasuk setelah Diterima. Admin dapat memulihkan Pendaftar ke status sebelumnya; Pendaftar Siswa Baru hanya dapat dipulihkan selama Kuota masih tersedia, sedangkan Pindahan selalu dapat dipulihkan.
_Avoid_: Ditolak (untuk kasus ini)

## Proses

**Keputusan Penerimaan** (*Admission Decision*):
Penetapan Panitia bahwa seorang Pendaftar Diterima atau Ditolak, beserta Kelas Penempatannya, yang hanya diambil setelah Pendaftar mengikuti OKB.

**Scan Kehadiran** (*Attendance Scan*):
Pemindaian QR pada Bukti Pendaftaran atau Name Tag oleh admin di hari OKB, yang langsung mencatat Pendaftar hadir (Terjadwal OKB → Sudah OKB). Hanya berlaku bagi Pendaftar Terjadwal OKB pada tanggal Jadwal OKB-nya; selain itu tidak ada yang dicatat dan admin menjadwalkan ulang bila perlu.

**Hapus Jadwal OKB** (*Unschedule OKB*):
Pencabutan Jadwal OKB seorang Pendaftar Terjadwal OKB oleh admin, sehingga ia kembali Terverifikasi tanpa tanggal maupun Gelombang OKB. Pendaftar tetap berproses dan kursinya tetap terpakai.
_Avoid_: batalkan jadwal, Dibatalkan (untuk kasus ini)

**Batalkan Kehadiran** (*Undo Attendance*):
Pencabutan catatan hadir seorang Pendaftar Sudah OKB, misalnya karena salah scan, sehingga ia kembali Terjadwal OKB dengan Jadwal OKB yang sama.

**Pengumuman Hasil OKB** (*OKB Result Announcement*):
Pembukaan Keputusan Penerimaan seorang Pendaftar oleh admin agar dapat dilihat orang tuanya; sebelum diumumkan, keputusan hanya terlihat oleh admin. Dilakukan per Gelombang OKB atau per Pendaftar. Orang tua melihatnya lewat Cek Hasil OKB.
_Avoid_: pengumuman kelulusan

**Cek Hasil OKB** (*Result Check*):
Cara orang tua melihat perkembangan pendaftaran dan hasil OKB anaknya, dengan memasukkan nama lengkap dan tanggal lahir Pendaftar. Nama dicocokkan tanpa membedakan huruf besar/kecil, spasi berlebih, atau tanda baca, tetapi harus lengkap. Bila lebih dari satu Pendaftar cocok, semuanya ditampilkan. Nomor Pendaftaran tidak diminta.
_Avoid_: login orang tua, cek kelulusan

**Daftar Ulang** (*Re-registration*):
Kewajiban orang tua Pendaftar Diterima setelah Pengumuman Hasil OKB: membayar biaya secara bertahap lewat Nomor VA dan menandatangani Surat Pernyataan. Dilakukan dan dicatat di luar sistem.

**Berkas Pengganti** (*Replacement Document*):
File yang diunggah admin untuk menggantikan salah satu Berkas Pendaftar, kapan pun dan pada status apa pun. File lama dihapus, Berkas kembali berstatus belum diperiksa, dan status Pendaftar tidak berubah.
_Avoid_: upload ulang, revisi berkas

**Tidak Hadir OKB** (*Missed OKB*):
Keadaan Pendaftar yang masih Terjadwal OKB padahal tanggal Jadwal OKB-nya sudah lewat, karena tidak tercatat lewat Scan Kehadiran. Bukan Status Pendaftar; admin menjadwalkan ulang atau membatalkannya.
_Avoid_: mangkir, absen

**NISN Tidak Sesuai** (*Unverified NISN*):
Penanda admin pada Pendaftar yang NISN-nya diduga salah atau asal diisi orang tua. Bukan Status Pendaftar dan tidak menghalangi langkah apa pun; admin menghubungi orang tua untuk meminta NISN yang benar dari TK asal. Penanda hilang ketika admin mengganti NISN, atau dihapus admin bila NISN ternyata benar.
_Avoid_: NISN salah, NISN invalid, status NISN

**Perlu Perhatian** (*Needs Attention*):
Ringkasan masalah yang masih harus ditangani admin pada seorang Pendaftar: NISN Tidak Sesuai atau Berkas yang belum tersedia. Berkas yang sekadar belum diperiksa tidak termasuk. Pendaftar Dibatalkan dan Ditolak tidak pernah Perlu Perhatian.

/** Data Pendaftar yang dibutuhkan Cek Hasil OKB; sengaja tanpa alamat, NIK, maupun data orang tua. */
export type ApplicantResultRecord = {
  nomorPendaftaran: string;
  namaLengkap: string | null;
  /** Hanya untuk Surat Penerimaan; tidak pernah ditampilkan di halaman. */
  tempatLahir: string | null;
  /** Hanya untuk Surat Penerimaan; tidak pernah ditampilkan di halaman. */
  asalSekolah: string | null;
  tanggalLahir: string | null;
  status: string;
  jadwalTanggal: string | null;
  jadwalGelombang: unknown;
  /** Waktu Pengumuman Hasil OKB; kosong selama keputusan belum boleh dilihat orang tua. */
  diumumkanPada: string | null;
  kelasPenempatan: string | null;
  jenisPendaftaran: string | null;
  kelasTujuan: string | null;
  nomorVa: string | null;
  /** Nomor urut Surat Penerimaan, diberikan saat Pengumuman Hasil OKB. */
  nomorUrutSurat: number | null;
};

/** Tahap yang ditampilkan kepada orang tua sebelum Pengumuman Hasil OKB. */
export type ResultCheckStage = 'Menunggu Verifikasi' | 'Terverifikasi' | 'Terjadwal OKB' | 'Menunggu Pengumuman';

export type ResultCheckApplicant = { namaLengkap: string; nomorPendaftaran: string };

/** Hasil Cek Hasil OKB untuk satu Pendaftar yang cocok. */
export type ApplicantView =
  | { kind: 'stage'; applicant: ResultCheckApplicant; stage: ResultCheckStage; jadwal: { tanggal: string; gelombang: string } | null }
  | { kind: 'cancelled'; applicant: ResultCheckApplicant }
  /** Kelas Tujuan hanya untuk Pindahan; Nomor VA bisa kosong bila keputusan dikoreksi setelah diumumkan. */
  | { kind: 'accepted'; applicant: ResultCheckApplicant; kelasPenempatan: string | null; kelasTujuan: string | null; nomorVa: string | null }
  | { kind: 'rejected'; applicant: ResultCheckApplicant };

export type ResultView =
  | { kind: 'invalid'; message: string }
  /** Nama tidak dikenal, tanggal lahir tidak cocok, atau belum mendaftar: sengaja tidak dibedakan. */
  | { kind: 'not-found' }
  | { kind: 'locked' }
  /** Semua Pendaftar yang cocok dengan nama lengkap dan tanggal lahir, pendaftaran terbaru lebih dulu. */
  | { kind: 'found'; results: ApplicantView[] };

export type ResultCheckState = { view: ResultView | null; namaLengkap: string; tanggalLahir: string };

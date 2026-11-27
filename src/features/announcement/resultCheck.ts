import { okbWaveLabel, parseOkbWave } from '@/features/admin/okbWave';
import type { AcceptanceLetterData } from './acceptanceLetter';
import type { ApplicantResultRecord, ApplicantView, ResultCheckApplicant, ResultView } from './contracts';

/** Batas percobaan gagal per klien dalam satu jendela waktu sebelum Cek Hasil OKB dikunci sementara. */
export const RESULT_CHECK_LIMIT = 10;
export const RESULT_CHECK_WINDOW_SECONDS = 15 * 60;

export type ResultCheckRepository = {
  /** Semua Pendaftar dengan tanggal lahir ini, pendaftaran terbaru lebih dulu. */
  findByTanggalLahir(tanggalLahir: string): Promise<ApplicantResultRecord[]>;
  isLocked(clientKey: string): Promise<boolean>;
  recordFailure(clientKey: string): Promise<void>;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** "ob-2027-001 " dan "OB - 2027 - 001" sama-sama dikenali sebagai OB-2027-001. */
export function normalizeNomorPendaftaran(value: string) {
  return value.replace(/\s+/g, '').toUpperCase();
}

/**
 * Nama dicocokkan tanpa membedakan huruf besar/kecil, tanda baca, atau spasi berlebih:
 * " SITI  Nur'aini. " dan "siti nuraini" sama. Singkatan tidak diperlakukan khusus.
 */
export function normalizeNamaLengkap(value: string) {
  return value.toLocaleLowerCase('id-ID').replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
}

function applicantOf(record: ApplicantResultRecord): ResultCheckApplicant {
  return { namaLengkap: record.namaLengkap ?? '', nomorPendaftaran: record.nomorPendaftaran };
}

function viewOf(record: ApplicantResultRecord): ApplicantView | null {
  const applicant = applicantOf(record);
  switch (record.status) {
    case 'Menunggu Verifikasi':
    case 'Terverifikasi':
      return { kind: 'stage', applicant, stage: record.status, jadwal: null };
    case 'Terjadwal OKB': {
      const wave = parseOkbWave(record.jadwalGelombang);
      const jadwal = record.jadwalTanggal && wave ? { tanggal: record.jadwalTanggal.slice(0, 10), gelombang: okbWaveLabel(wave) } : null;
      return { kind: 'stage', applicant, stage: 'Terjadwal OKB', jadwal };
    }
    // Keputusan Penerimaan baru terlihat setelah Pengumuman Hasil OKB.
    case 'Diterima':
      if (!record.diumumkanPada) break;
      return {
        kind: 'accepted',
        applicant,
        kelasPenempatan: record.kelasPenempatan,
        kelasTujuan: record.jenisPendaftaran === 'Pindahan' ? record.kelasTujuan : null,
        nomorVa: record.nomorVa,
      };
    case 'Ditolak':
      if (!record.diumumkanPada) break;
      return { kind: 'rejected', applicant };
    case 'Sudah OKB':
      break;
    case 'Dibatalkan':
      return { kind: 'cancelled', applicant };
    // Menunggu Unggahan belum dianggap mendaftar.
    default:
      return null;
  }
  return { kind: 'stage', applicant, stage: 'Menunggu Pengumuman', jadwal: null };
}

type ResultCheckInput = { namaLengkap: string; tanggalLahir: string };
type Match = { record: ApplicantResultRecord; view: ApplicantView };

async function verify(input: ResultCheckInput, clientKey: string, repository: ResultCheckRepository): Promise<{ view: ResultView; matches: Match[] }> {
  const namaLengkap = normalizeNamaLengkap(input.namaLengkap);
  const tanggalLahir = input.tanggalLahir.trim();
  if (!namaLengkap || !DATE_PATTERN.test(tanggalLahir)) {
    return { view: { kind: 'invalid', message: 'Isi nama lengkap dan tanggal lahir anak.' }, matches: [] };
  }

  if (await repository.isLocked(clientKey)) return { view: { kind: 'locked' }, matches: [] };

  const matches: Match[] = [];
  for (const record of await repository.findByTanggalLahir(tanggalLahir)) {
    if (record.tanggalLahir?.slice(0, 10) !== tanggalLahir || normalizeNamaLengkap(record.namaLengkap ?? '') !== namaLengkap) continue;
    const view = viewOf(record);
    if (view) matches.push({ record, view });
  }
  if (matches.length === 0) {
    await repository.recordFailure(clientKey);
    return { view: { kind: 'not-found' }, matches };
  }
  return { view: { kind: 'found', results: matches.map(match => match.view) }, matches };
}

/** Cek Hasil OKB untuk orang tua: nama lengkap dan tanggal lahir anak harus cocok. */
export async function checkResult(input: ResultCheckInput, clientKey: string, repository: ResultCheckRepository): Promise<ResultView> {
  return (await verify(input, clientKey, repository)).view;
}

/**
 * Data Surat Penerimaan untuk unduhan orang tua, diotorisasi ulang di setiap permintaan:
 * nama lengkap dan tanggal lahir harus cocok, Nomor Pendaftaran harus milik salah satu Pendaftar
 * yang cocok, dan Pendaftar itu Diterima, sudah diumumkan, serta punya Nomor VA.
 */
export async function authorizeAcceptanceLetter(
  input: ResultCheckInput & { nomorPendaftaran: string },
  clientKey: string,
  repository: ResultCheckRepository,
): Promise<{ allowed: true; letter: AcceptanceLetterData; nomorPendaftaran: string } | { allowed: false; view: ResultView }> {
  const { view, matches } = await verify(input, clientKey, repository);
  const nomorPendaftaran = normalizeNomorPendaftaran(input.nomorPendaftaran);
  const match = matches.find(item => item.record.nomorPendaftaran === nomorPendaftaran);
  if (!match || match.view.kind !== 'accepted' || !match.view.nomorVa) return { allowed: false, view };
  const { record } = match;
  return {
    allowed: true,
    nomorPendaftaran: record.nomorPendaftaran,
    letter: { namaLengkap: record.namaLengkap ?? '', nomorVa: match.view.nomorVa, asalSekolah: record.asalSekolah, tempatLahir: record.tempatLahir, tanggalLahir: record.tanggalLahir, nomorUrutSurat: record.nomorUrutSurat },
  };
}

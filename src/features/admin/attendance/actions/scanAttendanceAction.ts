'use server';

import { getAdminSession } from '@/features/auth/session';
import { getSupabaseAdmin } from '@/features/registration/server/supabaseAdmin';
import { okbWaveLabel, parseOkbWave } from '@/features/admin/okbWave';
import { SCAN_CONNECTION_MESSAGE } from '../scanMessages';

const NOMOR_PATTERN = /^OB-\d{4}-\d{3,}$/;

export type ScanApplicant = {
  id: string;
  nomorPendaftaran: string;
  namaLengkap: string;
  status: string;
  jadwalTanggal: string | null;
  /** Gelombang OKB name, e.g. "Gelombang 1". */
  jadwalGelombang: string | null;
  ruangOkb: string | null;
};

export type ScanAttendanceResult = {
  outcome: 'present' | 'rejected';
  message: string;
  applicant: ScanApplicant | null;
  /** Set only when the scan failed to reach the database, so the same card may be scanned again at once. */
  retryable?: true;
};

const APPLICANT_COLUMNS = 'id,nomor_pendaftaran,nama_lengkap,status,jadwal_okb_tanggal,jadwal_okb_gelombang,ruang_okb';


const rejected = (message: string, applicant: ScanApplicant | null = null): ScanAttendanceResult => ({ outcome: 'rejected', message, applicant });

/** Tanggal hari ini menurut waktu sekolah (WIB), format YYYY-MM-DD. */
function todayInJakarta(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, day)));
}

function toApplicant(data: Record<string, unknown>, nomor: string): ScanApplicant {
  const wave = parseOkbWave(data.jadwal_okb_gelombang);
  return {
    id: String(data.id),
    nomorPendaftaran: nomor,
    namaLengkap: String(data.nama_lengkap ?? ''),
    status: String(data.status ?? ''),
    jadwalTanggal: typeof data.jadwal_okb_tanggal === 'string' ? data.jadwal_okb_tanggal : null,
    jadwalGelombang: wave ? okbWaveLabel(wave) : null,
    ruangOkb: typeof data.ruang_okb === 'string' && data.ruang_okb ? data.ruang_okb : null,
  };
}

export async function scanAttendanceAction(rawNomor: string): Promise<ScanAttendanceResult> {
  if (!await getAdminSession()) return rejected('Sesi admin tidak valid. Silakan masuk kembali.');

  const nomor = String(rawNomor ?? '').trim().toUpperCase();
  if (!NOMOR_PATTERN.test(nomor)) return rejected('QR bukan Nomor Pendaftaran yang valid.');

  try {
    const supabase = getSupabaseAdmin();
    const today = todayInJakarta();
    // Fast path: the normal case on OKB day is recorded in one round trip. The conditional
    // filters keep two officers scanning the same card from recording it twice.
    const { data: updated, error: updateError } = await supabase
      .from('pendaftar')
      .update({ status: 'Sudah OKB' })
      .eq('nomor_pendaftaran', nomor)
      .eq('status', 'Terjadwal OKB')
      .eq('jadwal_okb_tanggal', today)
      .select(APPLICANT_COLUMNS)
      .maybeSingle();
    if (updateError) throw updateError;
    if (updated) return { outcome: 'present', message: 'Hadir tercatat.', applicant: toApplicant(updated, nomor) };

    // Nothing was recorded: read the applicant to explain why.
    const { data, error } = await supabase
      .from('pendaftar')
      .select(APPLICANT_COLUMNS)
      .eq('nomor_pendaftaran', nomor)
      .maybeSingle();
    if (error) throw error;
    if (!data) return rejected(`Nomor ${nomor} tidak ditemukan.`);

    const applicant = toApplicant(data, nomor);
    if (applicant.status === 'Sudah OKB') return rejected('Sudah tercatat hadir OKB.', applicant);
    if (applicant.status === 'Menunggu Verifikasi' || applicant.status === 'Terverifikasi') {
      return rejected('Belum dijadwalkan OKB. Jadwalkan terlebih dahulu di detail pendaftar.', applicant);
    }
    if (applicant.status !== 'Terjadwal OKB') return rejected(`Status pendaftar: ${applicant.status}. Tidak dapat dicatat hadir.`, applicant);

    if (applicant.jadwalTanggal !== today) {
      const jadwal = applicant.jadwalTanggal ? `${formatDate(applicant.jadwalTanggal)}${applicant.jadwalGelombang ? `, ${applicant.jadwalGelombang}` : ''}` : 'belum ada tanggal';
      return rejected(`Bukan jadwal OKB hari ini (jadwal: ${jadwal}). Jadwalkan ulang terlebih dahulu.`, applicant);
    }

    // Still Terjadwal OKB today, yet the update matched nothing: it changed in between.
    return rejected('Status pendaftar sudah berubah. Silakan scan ulang.', applicant);
  } catch {
    return { ...rejected(SCAN_CONNECTION_MESSAGE), retryable: true };
  }
}

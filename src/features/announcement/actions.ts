'use server';

import { headers } from 'next/headers';
import { getSourceAddress, getSupabaseAdmin, hashRegistrationSource } from '@/features/registration/server/supabaseAdmin';
import type { ResultCheckState } from './contracts';
import { checkResult } from './resultCheck';
import { createResultCheckRepository } from './server/resultCheckRepository';

export async function checkResultAction(_previous: ResultCheckState, formData: FormData): Promise<ResultCheckState> {
  const namaLengkap = String(formData.get('namaLengkap') ?? '');
  const tanggalLahir = String(formData.get('tanggalLahir') ?? '');
  try {
    // Klien tanpa alamat berbagi satu kunci, sehingga tetap ikut dibatasi.
    const source = getSourceAddress(await headers() as Headers) ?? 'unknown';
    const view = await checkResult({ namaLengkap, tanggalLahir }, hashRegistrationSource(`cek-hasil:${source}`), createResultCheckRepository(getSupabaseAdmin()));
    return { view, namaLengkap, tanggalLahir };
  } catch {
    console.error('[announcement] result check failed');
    return { view: { kind: 'invalid', message: 'Layanan sedang bermasalah. Silakan coba beberapa saat lagi.' }, namaLengkap, tanggalLahir };
  }
}

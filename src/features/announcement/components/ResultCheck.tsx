'use client';

import { useActionState, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { format, parse } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { ArrowLeft, CalendarDays, Check, CircleAlert, Clock3, Copy, Download, FileSearch, Hourglass, Info, Loader2, MessageCircle, PartyPopper, ShieldCheck, XCircle } from 'lucide-react';
import { BirthDatePicker } from '@/components/ui/birth-date-picker';
import { contactInfo, registrationInfo } from '@/features/home/data';
import { actionClass } from '@/features/home/components/actionStyles';
import { formatProperName } from '@/lib/properName';
import { cn } from '@/lib/utils';
import { checkResultAction } from '../actions';
import type { ApplicantView, ResultCheckApplicant, ResultCheckState, ResultView } from '../contracts';
import { RESULT_CHECK_WINDOW_SECONDS } from '../resultCheck';

// Siswa Baru sekitar 6 tahun hingga Pindahan kelas 6 sekitar 12 tahun, dihitung dari awal tahun ajaran.
const ACADEMIC_YEAR_START = Number.parseInt(registrationInfo.academicYear, 10);
const BIRTH_YEAR_FROM = ACADEMIC_YEAR_START - 14;
const BIRTH_YEAR_TO = ACADEMIC_YEAR_START - 4;

/**
 * Skala huruf halaman Cek Hasil OKB. Setiap teks memakai salah satu peran ini agar ukurannya
 * konsisten di semua kartu: eyebrow 12px, judul 22–24px, subjudul 16px, isi 15px,
 * label 14px, nilai 18px, keterangan 13px.
 */
const TYPE = {
  eyebrow: 'text-xs font-semibold uppercase tracking-[0.14em]',
  title: 'text-[1.375rem] font-bold leading-7 tracking-tight sm:text-2xl sm:leading-8',
  section: 'text-base font-bold leading-6 text-slate-900',
  body: 'text-[15px] leading-6',
  fieldLabel: 'text-sm font-semibold leading-5 text-slate-800',
  label: 'text-sm font-medium leading-5 text-slate-500',
  value: 'text-lg font-bold leading-6 text-slate-900',
  caption: 'text-[13px] leading-5 text-slate-500',
} as const;

/** Tombol utama halaman: satu baris di layar kecil. */
const PRIMARY_BUTTON = 'w-full whitespace-nowrap px-4 text-[15px] disabled:opacity-70 sm:px-6 sm:text-base';

const initialState: ResultCheckState = { view: null, namaLengkap: '', tanggalLahir: '' };
const FIELD = 'h-12 w-full rounded-xl border border-public-deep/15 bg-white px-4 text-base text-slate-900 shadow-xs outline-none transition-colors placeholder:text-slate-400 focus:border-public-green focus:ring-2 focus:ring-public-green/20';

/** Halaman publik Cek Hasil OKB: orang tua cukup memasukkan nama lengkap dan tanggal lahir anak. */
export function ResultCheck() {
  const [state, formAction, pending] = useActionState(checkResultAction, initialState);
  return (
    <div className="mx-auto w-full max-w-xl space-y-5">
      <form action={formAction} className="space-y-4 rounded-3xl border border-public-deep/10 bg-white p-5 shadow-xl shadow-public-deep/10 sm:p-7">
        <div className="space-y-1.5">
          <label htmlFor="nama-lengkap" className={TYPE.fieldLabel}>Nama lengkap anak</label>
          <input
            id="nama-lengkap"
            name="namaLengkap"
            defaultValue={state.namaLengkap}
            aria-describedby="nama-lengkap-bantuan"
            autoComplete="off"
            autoCapitalize="words"
            required
            className={FIELD}
          />
          <p id="nama-lengkap-bantuan" className={TYPE.caption}>Tulis nama lengkap anak sesuai Akta Kelahiran.</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="tanggal-lahir" className={TYPE.fieldLabel}>Tanggal lahir anak</label>
          <BirthDatePicker id="tanggal-lahir" name="tanggalLahir" defaultValue={state.tanggalLahir} fromYear={BIRTH_YEAR_FROM} toYear={BIRTH_YEAR_TO} />
        </div>
        <button type="submit" disabled={pending} className={actionClass('primary', 'lg', PRIMARY_BUTTON)}>
          {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <FileSearch aria-hidden="true" />}
          {pending ? 'Memeriksa...' : 'Cek Hasil'}
        </button>
        <p className={cn('flex items-start gap-2', TYPE.caption)}>
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-public-green" />
          Tanggal lahir diminta agar hasil Ananda hanya dapat dilihat oleh keluarga sendiri.
        </p>
      </form>

      {state.view && <div aria-live="polite"><ResultCard view={state.view} namaLengkap={state.namaLengkap} tanggalLahir={state.tanggalLahir} /></div>}

      <Link href="/" className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-public-green hover:text-public-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-green">
        <ArrowLeft aria-hidden="true" className="size-4" />Kembali ke beranda
      </Link>
    </div>
  );
}

/** Surat Penerimaan diminta untuk satu kartu: nama dan tanggal lahir yang diisi beserta Nomor Pendaftaran kartu itu. */
type Credentials = { namaLengkap: string; tanggalLahir: string; nomorPendaftaran: string };

function ResultCard({ view, namaLengkap, tanggalLahir }: { view: ResultView; namaLengkap: string; tanggalLahir: string }) {
  switch (view.kind) {
    case 'invalid':
      return <Notice tone="warning" icon={<CircleAlert />} title={view.message} />;
    case 'not-found':
      return <Notice tone="warning" icon={<CircleAlert />} title="Data tidak ditemukan" body="Periksa kembali nama lengkap (sesuai Akta Kelahiran) dan tanggal lahir anak, lalu coba lagi." />;
    case 'locked':
      return <Notice tone="danger" icon={<Clock3 />} title="Terlalu banyak percobaan" body={`Demi keamanan, pengecekan dikunci sementara. Silakan coba lagi dalam ${RESULT_CHECK_WINDOW_SECONDS / 60} menit.`} />;
    case 'found':
      return (
        <div className="space-y-4">
          {view.results.map(result => (
            <ApplicantCard key={result.applicant.nomorPendaftaran} view={result} credentials={{ namaLengkap, tanggalLahir, nomorPendaftaran: result.applicant.nomorPendaftaran }} />
          ))}
        </div>
      );
  }
}

function ApplicantCard({ view, credentials }: { view: ApplicantView; credentials: Credentials }) {
  switch (view.kind) {
    case 'cancelled':
      return (
        <Notice tone="danger" icon={<XCircle />} title="Pendaftaran dibatalkan" applicant={view.applicant} body="Pendaftaran Ananda sudah dibatalkan. Silakan hubungi panitia untuk informasi lebih lanjut.">
          <ContactPanitia />
        </Notice>
      );
    case 'stage':
      return <StageCard view={view} />;
    case 'accepted':
      return <AcceptedCard view={view} credentials={credentials} />;
    case 'rejected':
      return (
        <Notice tone="neutral" icon={<Info />} title="Ananda belum dapat kami terima" applicant={view.applicant} body={`Mohon maaf, berdasarkan hasil OKB Ananda belum dapat kami terima di SD Plus 3 Al-Muhajirin tahun ajaran ${registrationInfo.academicYear}. Terima kasih atas kepercayaan Bapak/Ibu kepada kami.`}>
          <ContactPanitia />
        </Notice>
      );
  }
}

/** "7456012627300120" ditampilkan "7456 0126 2730 0120" agar mudah dibaca dan dicocokkan saat membayar. */
function groupDigits(value: string) {
  return value.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function AcceptedCard({ view, credentials }: { view: Extract<ApplicantView, { kind: 'accepted' }>; credentials: Credentials }) {
  return (
    <Notice
      tone="success"
      icon={<PartyPopper />}
      eyebrow="Pengumuman Hasil OKB"
      title="Selamat, Ananda Diterima"
      applicant={view.applicant}
      body={`Ananda diterima sebagai Peserta Didik Baru SD Plus 3 Al-Muhajirin tahun ajaran ${registrationInfo.academicYear}.`}
    >
      {(view.kelasPenempatan || view.kelasTujuan) && (
        <dl className="grid gap-3 sm:grid-cols-2">
          {view.kelasPenempatan && <InfoTile label="Kelas Penempatan" value={view.kelasPenempatan} />}
          {view.kelasTujuan && <InfoTile label="Kelas Tujuan" value={`Kelas ${view.kelasTujuan}`} />}
        </dl>
      )}

      <div className="rounded-2xl border border-public-line bg-public-tint/60 p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className={TYPE.label}>Nomor VA Daftar Ulang</p>
          {view.nomorVa && <CopyVaButton nomorVa={view.nomorVa} />}
        </div>
        {view.nomorVa ? (
          <p className="mt-2 whitespace-nowrap font-mono text-[1.15rem] font-bold text-slate-900 tabular-nums min-[380px]:text-xl sm:text-[1.7rem] sm:tracking-wide">{groupDigits(view.nomorVa)}</p>
        ) : (
          <p className={cn('mt-1.5', TYPE.value, 'text-amber-700')}>Sedang disiapkan panitia</p>
        )}
        <p className={cn('mt-2', TYPE.caption, 'text-slate-600')}>
          {view.nomorVa
            ? 'Nomor ini khusus untuk Ananda. Gunakan untuk membayar biaya Daftar Ulang.'
            : 'Surat Penerimaan dapat diunduh setelah Nomor VA tersedia. Silakan cek kembali halaman ini nanti.'}
        </p>
      </div>

      {view.nomorVa && <DownloadLetterButton credentials={credentials} />}

      <div>
        <h3 className={TYPE.section}>Langkah selanjutnya</h3>
        <ol className="mt-3 space-y-3">
          {[
            'Unduh Surat Penerimaan dan simpan baik-baik.',
            'Bayar biaya Daftar Ulang melalui Nomor VA di atas sesuai jadwal pada Surat Penerimaan.',
            'Cetak Surat Pernyataan di halaman 2, lalu tanda tangani di atas materai.',
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-public-green text-sm font-bold text-white">{index + 1}</span>
              <p className={cn('pt-0.5 text-slate-700', TYPE.body)}>{step}</p>
            </li>
          ))}
        </ol>
      </div>
    </Notice>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-3 sm:px-4 sm:py-3.5">
      <dt className={TYPE.label}>{label}</dt>
      <dd className={cn('mt-0.5', TYPE.value)}>{value}</dd>
    </div>
  );
}

/** Surat Penerimaan diminta lewat POST agar nama dan tanggal lahir tidak masuk ke URL; server memeriksanya ulang. */
function DownloadLetterButton({ credentials }: { credentials: Credentials }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function download() {
    setDownloading(true);
    setError(null);
    try {
      const body = new FormData();
      body.set('namaLengkap', credentials.namaLengkap);
      body.set('tanggalLahir', credentials.tanggalLahir);
      body.set('nomorPendaftaran', credentials.nomorPendaftaran);
      const response = await fetch('/hasil-okb/surat', { method: 'POST', body });
      if (!response.ok) {
        const message = await response.json().then((data: { error?: string }) => data.error).catch(() => null);
        return setError(message ?? 'Surat Penerimaan belum dapat diunduh. Silakan coba lagi.');
      }
      const fileName = response.headers.get('Content-Disposition')?.match(/filename="([^"]+)"/)?.[1] ?? 'Surat-Penerimaan.pdf';
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Surat Penerimaan gagal diunduh. Periksa koneksi lalu coba lagi.');
    } finally {
      setDownloading(false);
    }
  }
  return (
    <div className="space-y-2">
      <button type="button" onClick={download} disabled={downloading} className={actionClass('primary', 'lg', PRIMARY_BUTTON)}>
        {downloading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Download aria-hidden="true" />}
        {downloading ? 'Menyiapkan surat...' : 'Unduh Surat Penerimaan'}
      </button>
      {error && <p role="alert" className={cn(TYPE.caption, 'font-semibold text-rose-700')}>{error}</p>}
    </div>
  );
}

function CopyVaButton({ nomorVa }: { nomorVa: string }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(nomorVa);
      setCopied(true);
      window.setTimeout(() => setCopied(null), 2_000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" onClick={copy} aria-label="Salin Nomor VA" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-public-green/30 bg-white px-3 text-sm font-semibold text-public-green shadow-xs transition-colors hover:bg-public-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-green">
      {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
      <span aria-hidden="true">{copied ? 'Tersalin' : 'Salin'}</span>
      <span role="status" className="sr-only">{copied === true ? 'Nomor VA disalin.' : copied === false ? 'Clipboard tidak tersedia. Silakan salin manual.' : ''}</span>
    </button>
  );
}

function StageCard({ view }: { view: Extract<ApplicantView, { kind: 'stage' }> }) {
  switch (view.stage) {
    case 'Menunggu Verifikasi':
      return <Notice tone="info" icon={<FileSearch />} title="Berkas sedang diverifikasi" applicant={view.applicant} body="Panitia sedang memeriksa Berkas Ananda. Jadwal OKB diberikan setelah semua Berkas terverifikasi." />;
    case 'Terverifikasi':
      return <Notice tone="info" icon={<ShieldCheck />} title="Berkas sudah terverifikasi" applicant={view.applicant} body="Semua Berkas sudah dinyatakan sah. Panitia akan segera menetapkan Jadwal OKB." />;
    case 'Terjadwal OKB':
      return (
        <Notice tone="info" icon={<CalendarDays />} title="Terjadwal OKB" applicant={view.applicant} body="Datang ke sekolah pada jadwal berikut dengan membawa Bukti Pendaftaran.">
          {view.jadwal && (
            <dl className="grid gap-3 sm:grid-cols-2">
              <InfoTile label="Tanggal" value={format(parse(view.jadwal.tanggal, 'yyyy-MM-dd', new Date()), 'EEEE, d MMMM yyyy', { locale: idLocale })} />
              <InfoTile label="Gelombang" value={view.jadwal.gelombang} />
            </dl>
          )}
        </Notice>
      );
    case 'Menunggu Pengumuman':
      return <Notice tone="info" icon={<Hourglass />} title="Hasil OKB belum diumumkan" applicant={view.applicant} body="Ananda sudah mengikuti OKB. Hasilnya akan diumumkan panitia; silakan cek kembali halaman ini secara berkala." />;
  }
}

/** Warna pita status di bagian atas kartu. */
const TONES = {
  info: { band: 'bg-public-tint text-public-deep', icon: 'bg-white text-public-green', border: 'border-public-line' },
  success: { band: 'bg-gradient-to-br from-public-green to-public-deep text-white', icon: 'bg-white/15 text-white ring-1 ring-white/30', border: 'border-public-green/40' },
  neutral: { band: 'bg-slate-50 text-slate-900', icon: 'bg-white text-slate-600', border: 'border-slate-200' },
  warning: { band: 'bg-amber-50 text-amber-950', icon: 'bg-white text-amber-600', border: 'border-amber-200' },
  danger: { band: 'bg-rose-50 text-rose-950', icon: 'bg-white text-rose-600', border: 'border-rose-200' },
} as const;

function Notice({ tone, icon, eyebrow, title, body, applicant, children }: {
  tone: keyof typeof TONES;
  icon: ReactNode;
  eyebrow?: string;
  title: string;
  body?: string;
  applicant?: ResultCheckApplicant;
  children?: ReactNode;
}) {
  const style = TONES[tone];
  return (
    <section data-result={title} className={cn('overflow-hidden rounded-3xl border bg-white shadow-sm', style.border)}>
      <div className={cn('px-4 py-5 sm:px-7 sm:py-7', style.band)}>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl shadow-xs [&_svg]:size-5 sm:size-11 sm:[&_svg]:size-6', style.icon)}>{icon}</span>
          {eyebrow && <p className={cn(TYPE.eyebrow, 'opacity-85')}>{eyebrow}</p>}
        </div>
        <h2 className={cn('mt-3', TYPE.title)}>{title}</h2>
        {body && <p className={cn('mt-1.5 opacity-90', TYPE.body)}>{body}</p>}
      </div>
      {(applicant || children) && (
        <div className="space-y-4 px-4 py-5 sm:space-y-5 sm:px-7 sm:py-6">
          {applicant && <ApplicantIdentity applicant={applicant} />}
          {children}
        </div>
      )}
    </section>
  );
}

function ApplicantIdentity({ applicant }: { applicant: ResultCheckApplicant }) {
  const name = formatProperName(applicant.namaLengkap);
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(word => word[0]).join('');
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4 sm:gap-3.5 sm:pb-5">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-public-tint text-[15px] font-bold text-public-deep sm:size-12 sm:text-base">{initials}</span>
      <div className="min-w-0">
        <p className={TYPE.label}>Nama Ananda</p>
        <p className={cn('mt-0.5', TYPE.value)}>{name}</p>
        <p className={cn('mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5', TYPE.caption)}>
          No. Pendaftaran <span className="font-mono font-semibold text-slate-800">{applicant.nomorPendaftaran}</span>
        </p>
      </div>
    </div>
  );
}

function ContactPanitia() {
  return (
    <a href={contactInfo.whatsappUrl} target="_blank" rel="noreferrer" className={actionClass('outline', 'sm')}>
      <MessageCircle aria-hidden="true" />Hubungi panitia ({contactInfo.whatsappLabel})
    </a>
  );
}

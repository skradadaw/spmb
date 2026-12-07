'use client';

import type { RuangOkb } from '@/features/admin/ruangOkb/ruangOkb';
import { useActionState, useState, type ReactNode } from 'react';
import { format, parse, isValid, startOfDay } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { CalendarCheck, CalendarClock, CalendarDays, CalendarX2, Check, ChevronDown, Download, Pencil, RotateCcw, UserCheck, UserX, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CollapsibleCard } from './CollapsibleCard';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { FormSelect } from '@/features/admin/components/FormSelect';
import { ADMIN_ACTIONS, ADMIN_DANGER_BUTTON, ADMIN_DANGER_SOLID_BUTTON, ADMIN_FIELD, ADMIN_LABEL, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON, ADMIN_SECTION_TITLE } from '@/features/admin/components/adminStyles';
import { OKB_WAVES, okbWaveLabel } from '@/features/admin/okbWave';
import { CLASS_OPTIONS } from '@/features/registration/classCapacity';
import { CANCELLABLE_STATUSES } from '../contracts';
import { formatParticipantFieldValue } from '../presentation';
import { updateParticipantStatusAction, type ParticipantStatusIntent, type UpdateParticipantStatusState } from '../actions/updateParticipantStatusAction';
import { saveNomorVaAction, type SaveNomorVaState } from '../actions/saveNomorVaAction';
import { NOMOR_VA_LENGTH } from '../nomorVa';
import { AnnouncementControl } from '@/features/admin/announcement/components/AnnouncementControl';
import { PrintNameTagButton } from '@/features/admin/nameTag/components/PrintNameTagButton';
import { RuangOkbForm } from '@/features/admin/nameTag/components/RuangOkbForm';
import { allowsRuangOkb } from '@/features/admin/nameTag/nameTag';

const initialState: UpdateParticipantStatusState = { status: 'idle', message: '' };
type FormAction = (formData: FormData) => void;

type Props = {
  participantId: string;
  namaLengkap: string;
  nomorPendaftaran: string | null;
  status: string;
  previousStatus: string | null;
  jadwalTanggal: string | null;
  /** Gelombang OKB name, e.g. "Gelombang 1". */
  jadwalGelombang: string | null;
  ruangOkb: string | null;
  ruangOkbRooms: readonly RuangOkb[] | null;
  pilihanKelas: string | null;
  kelasPenempatan: string | null;
  nomorVa: string | null;
  diumumkanPada: string | null;
};

const STEPS = ['Berkas', 'Jadwal OKB', 'Hadir OKB', 'Keputusan'] as const;

/** Index of the step currently being worked on; STEPS.length means every step is done. */
function currentStep(status: string) {
  switch (status) {
    case 'Terverifikasi': return 1;
    case 'Terjadwal OKB': return 2;
    case 'Sudah OKB': return 3;
    case 'Diterima':
    case 'Ditolak': return STEPS.length;
    default: return 0;
  }
}

export function ParticipantStatusPanel({ participantId, namaLengkap, nomorPendaftaran, status, previousStatus, jadwalTanggal, jadwalGelombang, ruangOkb, ruangOkbRooms, pilihanKelas, kelasPenempatan, nomorVa, diumumkanPada }: Props) {
  const [state, formAction, pending] = useActionState(updateParticipantStatusAction, initialState);
  const [rescheduling, setRescheduling] = useState(false);
  const [editingDecision, setEditingDecision] = useState(false);
  // Close the decision editor once a save succeeds (adjusting state on a new action result).
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.status === 'success') {
      setEditingDecision(false);
      setRescheduling(false);
    }
  }
  const cancelled = status === 'Dibatalkan';
  const canCancel = (CANCELLABLE_STATUSES as readonly string[]).includes(status);
  const hasSchedule = Boolean(jadwalTanggal || jadwalGelombang);
  const showRuangOkb = allowsRuangOkb(status) || Boolean(ruangOkb);
  const decided = status === 'Diterima' || status === 'Ditolak';

  return (
    <CollapsibleCard
      title="Status OKB"
      hint={statusHint(status, previousStatus, nomorVa, diumumkanPada)}
      contentClassName="space-y-4 p-3 sm:p-4"
    >
      <div className="border-b border-slate-200 pb-4">
        <StepIndicator current={currentStep(status)} muted={cancelled} />
      </div>

      {/* Tanggal, Gelombang, dan Ruang OKB dalam satu kartu Jadwal OKB. */}
      {(hasSchedule || showRuangOkb) && (
        <section className="space-y-2">
          <h3 className={ADMIN_SECTION_TITLE}>Jadwal OKB</h3>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {hasSchedule && (
              <dl className="grid grid-cols-2 divide-x divide-slate-100">
                <div className="px-3 py-2">
                  <dt className="text-[11px] font-medium text-slate-500">Tanggal</dt>
                  <dd className="mt-0.5 text-sm font-medium text-slate-950">{formatParticipantFieldValue('okb', 'jadwalTanggal', jadwalTanggal)}</dd>
                </div>
                <div className="px-3 py-2">
                  <dt className="text-[11px] font-medium text-slate-500">Gelombang</dt>
                  <dd className="mt-0.5 break-words text-sm font-medium text-slate-950">{jadwalGelombang ?? 'Belum diisi'}</dd>
                </div>
              </dl>
            )}
            {allowsRuangOkb(status) ? (
              <RuangOkbForm
                applicantId={participantId}
                ruangOkb={ruangOkb}
                rooms={ruangOkbRooms}
                extraAction={<PrintNameTagButton status={status} namaLengkap={namaLengkap} ruangOkb={ruangOkb} nomorPendaftaran={nomorPendaftaran} />}
              />
            ) : ruangOkb && (
              <dl className="px-3 py-2">
                <dt className="text-[11px] font-medium text-slate-500">Ruang OKB</dt>
                <dd className="mt-0.5 break-words text-sm font-medium text-slate-950">{ruangOkb}</dd>
              </dl>
            )}
          </div>
        </section>
      )}

      {/* Selama form Jadwalkan ulang terbuka, aksi lain disembunyikan agar tidak bentrok. */}
      {status === 'Terjadwal OKB' && !rescheduling && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ConfirmDialog
            participantId={participantId}
            intent="unschedule"
            trigger={<><CalendarX2 aria-hidden="true" className="size-3.5" />Hapus jadwal</>}
            triggerClassName={ADMIN_DANGER_BUTTON}
            title="Hapus Jadwal OKB?"
            description="Tanggal, Gelombang, dan Ruang OKB dikosongkan, lalu pendaftar kembali Terverifikasi dan perlu dijadwalkan lagi. Kursinya tetap terpakai."
            confirmLabel="Ya, hapus jadwal"
            confirmClassName={ADMIN_DANGER_SOLID_BUTTON}
            pending={pending}
            formAction={formAction}
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button type="button" onClick={() => setRescheduling(true)} className={ADMIN_SECONDARY_BUTTON}>
              <CalendarClock aria-hidden="true" className="size-3.5" />Jadwalkan ulang
            </Button>
            <form action={formAction}>
              <input type="hidden" name="participantId" value={participantId} />
              <Button type="submit" name="intent" value="attend" disabled={pending} className={ADMIN_PRIMARY_BUTTON}>
                <UserCheck aria-hidden="true" className="size-3.5" />Tandai hadir OKB
              </Button>
            </form>
          </div>
        </div>
      )}

      {(status === 'Terverifikasi' || rescheduling) && (
        <ScheduleForm
          participantId={participantId}
          title={rescheduling ? 'Jadwalkan ulang OKB' : 'Jadwalkan OKB'}
          jadwalTanggal={jadwalTanggal}
          jadwalGelombang={jadwalGelombang}
          ruangOkb={rescheduling ? ruangOkb : null}
          pending={pending}
          formAction={formAction}
          onCancel={rescheduling ? () => setRescheduling(false) : undefined}
        />
      )}

      {status === 'Sudah OKB' && (
        <div className={ADMIN_ACTIONS}>
          <ConfirmDialog
            participantId={participantId}
            intent="unattend"
            trigger={<><UserX aria-hidden="true" className="size-3.5" />Batalkan kehadiran</>}
            triggerClassName={ADMIN_DANGER_BUTTON}
            title="Batalkan kehadiran OKB?"
            description="Gunakan bila kehadiran tercatat karena salah scan. Pendaftar kembali Terjadwal OKB dengan tanggal dan Gelombang yang sama."
            confirmLabel="Ya, batalkan kehadiran"
            confirmClassName={ADMIN_DANGER_SOLID_BUTTON}
            pending={pending}
            formAction={formAction}
          />
        </div>
      )}

      {/* Keputusan, lalu Nomor VA, lalu Pengumuman: urutan kerja admin dari atas ke bawah. */}
      {(status === 'Sudah OKB' || (decided && editingDecision)) && (
        <DecisionForm
          participantId={participantId}
          status={status}
          pilihanKelas={pilihanKelas}
          kelasPenempatan={kelasPenempatan}
          announced={Boolean(diumumkanPada)}
          pending={pending}
          formAction={formAction}
          onCancel={decided ? () => setEditingDecision(false) : undefined}
        />
      )}

      {decided && !editingDecision && (
        <DecisionSummary
          participantId={participantId}
          status={status}
          pilihanKelas={pilihanKelas}
          kelasPenempatan={kelasPenempatan}
          announced={Boolean(diumumkanPada)}
          pending={pending}
          formAction={formAction}
          onEdit={() => setEditingDecision(true)}
        />
      )}

      {status === 'Diterima' && (
        <NomorVaForm participantId={participantId} nomorVa={nomorVa} locked={Boolean(diumumkanPada)} />
      )}

      {decided && (
        <AnnouncementControl participantId={participantId} status={status} diumumkanPada={diumumkanPada} />
      )}

      {cancelled && (
        <form action={formAction} className={ADMIN_ACTIONS}>
          <input type="hidden" name="participantId" value={participantId} />
          <Button type="submit" name="intent" value="restore" disabled={pending} className={ADMIN_PRIMARY_BUTTON}>
            <RotateCcw aria-hidden="true" className="size-3.5" />Pulihkan ke {previousStatus ?? 'Menunggu Verifikasi'}
          </Button>
        </form>
      )}

      {state.message && (
        <p aria-live="polite" className={cn('text-xs font-semibold', state.status === 'success' ? 'text-emerald-700' : 'text-rose-700')}>
          {state.message}
        </p>
      )}

      {canCancel && (
        <div className={cn(ADMIN_ACTIONS, 'border-t border-slate-200 pt-3')}>
          <ConfirmDialog
            participantId={participantId}
            intent="cancel"
            trigger={<><XCircle aria-hidden="true" className="size-3.5" />Batalkan pendaftar</>}
            triggerClassName={ADMIN_DANGER_BUTTON}
            title="Batalkan pendaftar ini?"
            description="Gunakan untuk berkas palsu, tidak hadir OKB tanpa dijadwalkan ulang, atau mengundurkan diri. Kursinya akan dibebaskan untuk pendaftar lain. Tulis alasannya di catatan admin."
            confirmLabel="Ya, batalkan pendaftar"
            confirmClassName={ADMIN_DANGER_SOLID_BUTTON}
            pending={pending}
            formAction={formAction}
          />
        </div>
      )}
    </CollapsibleCard>
  );
}

function StepIndicator({ current, muted }: { current: number; muted: boolean }) {
  return (
    <ol aria-label="Tahapan pendaftaran" className={cn('grid grid-cols-4 gap-1', muted && 'opacity-50')}>
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current && !muted;
        return (
          <li key={label} aria-current={active ? 'step' : undefined} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
            <span
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-[11px] font-bold',
                done ? 'bg-emerald-600 text-white' : active ? 'bg-emerald-50 text-emerald-800 ring-2 ring-emerald-600' : 'bg-slate-100 text-slate-500',
              )}
            >
              {done ? <Check aria-hidden="true" className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span className={cn('text-[11px] leading-4', active ? 'font-semibold text-slate-950' : done ? 'font-medium text-slate-700' : 'text-slate-500')}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ScheduleForm({ participantId, title, jadwalTanggal, jadwalGelombang, ruangOkb, pending, formAction, onCancel }: {
  participantId: string;
  title: string;
  jadwalTanggal: string | null;
  jadwalGelombang: string | null;
  /** Ruang OKB saat ini; dikosongkan server bila tanggal atau Gelombang berubah. */
  ruangOkb: string | null;
  pending: boolean;
  formAction: FormAction;
  onCancel?: () => void;
}) {
  const savedGelombang = String(OKB_WAVES.find(wave => okbWaveLabel(wave) === jadwalGelombang) ?? '');
  const [gelombang, setGelombang] = useState(savedGelombang);
  const [tanggal, setTanggal] = useState(jadwalTanggal ?? '');
  const moved = tanggal !== (jadwalTanggal ?? '') || gelombang !== savedGelombang;
  return (
    <form action={formAction} className="space-y-3 rounded-xl border border-slate-200 p-3">
      <input type="hidden" name="participantId" value={participantId} />
      <h3 className={ADMIN_SECTION_TITLE}>{title}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="okb-tanggal" className={ADMIN_LABEL}>Tanggal</Label>
          <DateField id="okb-tanggal" name="jadwalTanggal" value={tanggal} placeholder="Pilih tanggal" onChange={setTanggal} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="okb-gelombang" className={ADMIN_LABEL}>Gelombang</Label>
          <FormSelect
            id="okb-gelombang"
            name="jadwalGelombang"
            value={gelombang}
            placeholder="Pilih gelombang"
            options={OKB_WAVES.map(wave => ({ value: String(wave), label: okbWaveLabel(wave) }))}
            onChange={setGelombang}
            className={ADMIN_FIELD}
          />
        </div>
      </div>
      {ruangOkb && moved && (
        <p className="text-[11px] leading-4 text-amber-700">Jadwal berubah: Ruang OKB ({ruangOkb}) akan dikosongkan dan perlu dipilih lagi.</p>
      )}
      <div className={cn(ADMIN_ACTIONS, 'border-t border-slate-100 pt-3')}>
        {onCancel && <Button type="button" onClick={onCancel} className={ADMIN_SECONDARY_BUTTON}>Batal</Button>}
        <Button type="submit" name="intent" value="schedule" disabled={pending || !tanggal || !gelombang} className={ADMIN_PRIMARY_BUTTON}>
          <CalendarCheck aria-hidden="true" className="size-3.5" />Simpan jadwal
        </Button>
      </div>
    </form>
  );
}

/** yyyy-MM-dd string <-> Date, read in local time so the chosen day never shifts. */
function parseIsoDate(value: string) {
  const date = parse(value, 'yyyy-MM-dd', new Date());
  return value && isValid(date) ? date : undefined;
}

/** Date picker matching FormSelect; the value is submitted as yyyy-MM-dd through a hidden input. */
function DateField({ id, name, value, placeholder, onChange }: {
  id: string;
  name: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = parseIsoDate(value);
  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            className={cn(
              'flex w-full items-center gap-2 border border-gray-200 bg-white px-3 text-left shadow-sm transition-all hover:border-gray-300 focus:border-[#00AA13] focus:outline-none focus:ring-1 focus:ring-[#00AA13] data-[state=open]:border-[#00AA13] data-[state=open]:ring-1 data-[state=open]:ring-[#00AA13]',
              ADMIN_FIELD,
              selected ? 'text-gray-900' : 'text-gray-400',
            )}
          >
            <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
            <span className="min-w-0 flex-1 truncate">{selected ? format(selected, 'EEEE, d MMMM yyyy', { locale: idLocale }) : placeholder}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={idLocale}
            selected={selected}
            defaultMonth={selected ?? new Date()}
            // Jadwal OKB tidak boleh di masa lalu: scan kehadiran dan Name Tag hanya untuk hari ini dan sesudahnya.
            disabled={{ before: startOfDay(new Date()) }}
            onSelect={(date) => {
              onChange(date ? format(date, 'yyyy-MM-dd') : '');
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </>
  );
}

/** The two outcomes as option cards; the chosen one takes its outcome's colour. */
const DECISION_OPTIONS = [
  { value: 'Diterima', icon: UserCheck, selectedClass: 'border-emerald-300 bg-emerald-50 text-emerald-800', iconClass: 'text-emerald-600', radioClass: '' },
  { value: 'Ditolak', icon: UserX, selectedClass: 'border-rose-300 bg-rose-50 text-rose-800', iconClass: 'text-rose-600', radioClass: 'data-checked:border-rose-600 data-checked:bg-rose-600' },
] as const;

/** The recorded decision at a glance, with its two corrections: change it, or (before announcing) undo it. */
function DecisionSummary({ participantId, status, pilihanKelas, kelasPenempatan, announced, pending, formAction, onEdit }: {
  participantId: string;
  status: string;
  pilihanKelas: string | null;
  kelasPenempatan: string | null;
  announced: boolean;
  pending: boolean;
  formAction: FormAction;
  onEdit: () => void;
}) {
  const accepted = status === 'Diterima';
  const Icon = accepted ? UserCheck : UserX;
  return (
    <section aria-label="Keputusan Penerimaan" className="space-y-3 rounded-xl border border-slate-200 p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className={ADMIN_SECTION_TITLE}>Keputusan Penerimaan</h3>
        <span className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
          accepted ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-rose-50 text-rose-800 ring-rose-200',
        )}>
          <Icon aria-hidden="true" className="size-3.5" />{status}
        </span>
      </div>
      {accepted && (
        <dl className="grid grid-cols-2 divide-x divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
          <div className="px-3 py-2">
            <dt className="text-[11px] font-medium text-slate-500">Kelas Penempatan</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-950">{kelasPenempatan ?? 'Belum diisi'}</dd>
          </div>
          <div className="px-3 py-2">
            <dt className="text-[11px] font-medium text-slate-500">Pilihan Kelas</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-700">{pilihanKelas ?? '-'}</dd>
          </div>
        </dl>
      )}
      <div className={ADMIN_ACTIONS}>
        {accepted && !announced && (
          <ConfirmDialog
            participantId={participantId}
            intent="undecide"
            trigger={<><RotateCcw aria-hidden="true" className="size-3.5" />Kembalikan ke Sudah OKB</>}
            triggerClassName={ADMIN_DANGER_BUTTON}
            title="Kembalikan ke Sudah OKB?"
            description="Gunakan bila keputusan Diterima tercatat terlalu dini. Kelas Penempatan dan Nomor VA dikosongkan, lalu Keputusan Penerimaan dapat dicatat ulang."
            confirmLabel="Ya, kembalikan"
            confirmClassName={ADMIN_DANGER_SOLID_BUTTON}
            pending={pending}
            formAction={formAction}
          />
        )}
        <Button type="button" onClick={onEdit} className={ADMIN_SECONDARY_BUTTON}>
          <Pencil aria-hidden="true" className="size-3.5" />Ubah keputusan
        </Button>
      </div>
    </section>
  );
}

function DecisionForm({ participantId, status, pilihanKelas, kelasPenempatan, announced, pending, formAction, onCancel }: {
  participantId: string;
  status: string;
  pilihanKelas: string | null;
  kelasPenempatan: string | null;
  /** Hasilnya sudah diumumkan: orang tua langsung melihat perubahan, jadi minta konfirmasi dulu. */
  announced: boolean;
  pending: boolean;
  formAction: FormAction;
  /** Set while correcting a recorded decision: closes the form without saving. */
  onCancel?: () => void;
}) {
  const [keputusan, setKeputusan] = useState(status === 'Diterima' || status === 'Ditolak' ? status : '');
  const [kelas, setKelas] = useState(kelasPenempatan ?? (CLASS_OPTIONS as readonly string[]).find((option) => option === pilihanKelas) ?? '');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const formId = `decision-${participantId}`;

  return (
    <form id={formId} action={formAction} className="space-y-4 rounded-xl border border-slate-200 p-3">
      <input type="hidden" name="participantId" value={participantId} />
      <input type="hidden" name="keputusan" value={keputusan} />
      <h3 className={ADMIN_SECTION_TITLE}>{status === 'Sudah OKB' ? 'Keputusan Penerimaan' : 'Ubah Keputusan Penerimaan'}</h3>
      <RadioGroup value={keputusan} onValueChange={(value) => setKeputusan(String(value))} aria-label="Keputusan" className="grid grid-cols-2 gap-2">
        {DECISION_OPTIONS.map(({ value, icon: Icon, selectedClass, iconClass, radioClass }) => (
          <Label
            key={value}
            className={cn(
              'h-10 cursor-pointer gap-2 rounded-lg border px-3 text-sm font-medium transition-colors',
              keputusan === value ? selectedClass : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
            )}
          >
            <RadioGroupItem value={value} className={radioClass} />
            {value}
            <Icon aria-hidden="true" className={cn('ml-auto size-4', keputusan === value ? iconClass : 'text-slate-300')} />
          </Label>
        ))}
      </RadioGroup>
      <div className="space-y-1.5">
        <Label htmlFor="kelas-penempatan" className={ADMIN_LABEL}>Kelas Penempatan (wajib jika Diterima)</Label>
        <FormSelect
          id="kelas-penempatan"
          name="kelasPenempatan"
          value={kelas}
          placeholder="Pilih kelas"
          options={CLASS_OPTIONS.map((option) => ({ value: option, label: option, hint: option === pilihanKelas ? '(Pilihan Kelas)' : undefined }))}
          onChange={setKelas}
          className={ADMIN_FIELD}
        />
      </div>
      <div className={cn(ADMIN_ACTIONS, 'border-t border-slate-100 pt-3')}>
        {onCancel && <Button type="button" onClick={onCancel} className={ADMIN_SECONDARY_BUTTON}>Batal</Button>}
        {announced ? (
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger render={<Button type="button" disabled={pending || !keputusan} className={ADMIN_PRIMARY_BUTTON} />}>
              <Check aria-hidden="true" className="size-3.5" />Simpan keputusan
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Ubah keputusan yang sudah diumumkan?</AlertDialogTitle>
                <AlertDialogDescription>
                  Hasil pendaftar ini sudah diumumkan. Orang tua akan langsung melihat keputusan dan Kelas Penempatan yang baru di halaman Cek Hasil OKB.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Kembali</AlertDialogCancel>
                <Button type="submit" form={formId} name="intent" value="decide" disabled={pending} onClick={() => setConfirmOpen(false)} className={ADMIN_PRIMARY_BUTTON}>Ya, simpan keputusan</Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button type="submit" name="intent" value="decide" disabled={pending || !keputusan} className={ADMIN_PRIMARY_BUTTON}>
            <Check aria-hidden="true" className="size-3.5" />Simpan keputusan
          </Button>
        )}
      </div>
    </form>
  );
}

const initialNomorVaState: SaveNomorVaState = { status: 'idle', message: '' };

/** The Surat Penerimaan needs the Nomor VA, so it is offered beside it, even before announcing. */
function LetterDownloadLink({ participantId }: { participantId: string }) {
  return (
    <a href={`/admin/pendaftar/${participantId}/surat-penerimaan`} download className={cn(ADMIN_SECONDARY_BUTTON, 'inline-flex items-center gap-1.5')}>
      <Download aria-hidden="true" className="size-3.5" />Unduh Surat Penerimaan
    </a>
  );
}

/** Nomor VA dari bank untuk Pendaftar Diterima; spasi dan tanda hubung dibuang saat disimpan. */
function NomorVaForm({ participantId, nomorVa, locked }: { participantId: string; nomorVa: string | null; locked: boolean }) {
  const [state, formAction, pending] = useActionState(saveNomorVaAction, initialNomorVaState);
  // Setelah diumumkan, orang tua mungkin sudah memakai Nomor VA ini; mengubahnya perlu menarik pengumuman dulu.
  if (locked) {
    return (
      <div className="space-y-2 rounded-xl border border-slate-200 p-3">
        <p className={ADMIN_SECTION_TITLE}>Nomor VA</p>
        <div className="space-y-1">
          <p data-nomor-va className="font-mono text-sm font-semibold tabular-nums text-slate-950">{nomorVa ?? 'Belum diisi'}</p>
          <p className="text-[11px] leading-4 text-slate-500">Terkunci karena hasil sudah diumumkan. Tarik pengumuman untuk mengubahnya.</p>
        </div>
        {nomorVa && <div className={ADMIN_ACTIONS}><LetterDownloadLink participantId={participantId} /></div>}
      </div>
    );
  }
  return (
    <form action={formAction} className="space-y-2 rounded-xl border border-slate-200 p-3">
      <input type="hidden" name="participantId" value={participantId} />
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="nomor-va" className={ADMIN_SECTION_TITLE}>Nomor VA</Label>
        {!nomorVa && <span className="text-[11px] font-medium text-amber-700">Belum diisi</span>}
      </div>
      {/* key: isian kembali ke nilai tersimpan setelah halaman dimuat ulang. */}
      <Input
        key={nomorVa ?? ''}
        id="nomor-va"
        name="nomorVa"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={nomorVa ?? ''}
        placeholder={`${NOMOR_VA_LENGTH} digit dari bank`}
        className={cn(ADMIN_FIELD, 'font-mono tabular-nums')}
      />
      <div className={ADMIN_ACTIONS}>
        {/* Simpan comes first in the DOM so Enter saves rather than clears; order-last keeps it rightmost. */}
        <Button type="submit" disabled={pending} className={cn(ADMIN_PRIMARY_BUTTON, 'order-last')}>Simpan Nomor VA</Button>
        {nomorVa && <Button type="submit" name="clear" value="1" disabled={pending} className={ADMIN_DANGER_BUTTON}>Kosongkan</Button>}
        {nomorVa && <LetterDownloadLink participantId={participantId} />}
      </div>
      {state.message && (
        <p aria-live="polite" className={cn('text-xs font-semibold', state.status === 'success' ? 'text-emerald-700' : 'text-rose-700')}>
          {state.message}
        </p>
      )}
    </form>
  );
}

/** A status change that is easy to regret, so it is confirmed in a dialog before submitting. */
function ConfirmDialog({ participantId, intent, trigger, triggerClassName, title, description, confirmLabel, confirmClassName, pending, formAction }: {
  participantId: string;
  intent: ParticipantStatusIntent;
  trigger: ReactNode;
  triggerClassName: string;
  title: string;
  description: string;
  confirmLabel: string;
  confirmClassName: string;
  pending: boolean;
  formAction: FormAction;
}) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button type="button" className={triggerClassName} />}>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <form action={formAction} onSubmit={() => setOpen(false)}>
          <input type="hidden" name="participantId" value={participantId} />
          <AlertDialogFooter>
            <AlertDialogCancel>Kembali</AlertDialogCancel>
            <Button type="submit" name="intent" value={intent} disabled={pending} className={confirmClassName}>{confirmLabel}</Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** One short line under the title: where the Pendaftar stands and the next step for the admin. */
function statusHint(status: string, previousStatus: string | null, nomorVa: string | null, diumumkanPada: string | null) {
  switch (status) {
    case 'Menunggu Unggahan': return 'Menunggu orang tua mengunggah berkas.';
    case 'Menunggu Verifikasi': return 'Verifikasi keempat berkas untuk menjadwalkan OKB.';
    case 'Terverifikasi': return 'Berkas lengkap. Tetapkan jadwal OKB.';
    case 'Terjadwal OKB': return 'Tandai hadir saat OKB berlangsung.';
    case 'Sudah OKB': return 'Catat Keputusan Penerimaan dari Panitia.';
    case 'Diterima':
      if (diumumkanPada) return 'Diterima dan sudah diumumkan ke orang tua.';
      return nomorVa ? 'Diterima. Siap diumumkan ke orang tua.' : 'Diterima. Isi Nomor VA sebelum diumumkan.';
    case 'Ditolak': return diumumkanPada ? 'Ditolak dan sudah diumumkan ke orang tua.' : 'Ditolak. Siap diumumkan ke orang tua.';
    case 'Dibatalkan': return `Dibatalkan dari status ${previousStatus ?? 'sebelumnya'}.`;
    default: return `Status saat ini: ${status}.`;
  }
}

'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { CalendarDays, ChevronDown, ChevronLeft } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

type Step = 'year' | 'month' | 'day';

type BirthDatePickerProps = {
  /** Id tombol pemicu, untuk dihubungkan dengan `<label htmlFor>`. */
  id: string;
  /** Nama input tersembunyi yang ikut terkirim bersama form. */
  name: string;
  /** Nilai awal `YYYY-MM-DD`. */
  defaultValue?: string;
  fromYear: number;
  toYear: number;
  placeholder?: string;
  className?: string;
};

function parse(value: string | undefined) {
  const match = value ? DATE_PATTERN.exec(value) : null;
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined;
}

const GRID_BUTTON = 'h-11 rounded-xl border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-green';
const gridButton = (selected: boolean) => cn(GRID_BUTTON, selected
  ? 'border-public-green bg-public-green text-white shadow-sm'
  : 'border-public-deep/10 bg-white text-slate-800 hover:border-public-green/40 hover:bg-public-tint');

/**
 * Pemilih tanggal lahir bertahap: Tahun → Bulan → Tanggal, supaya orang tua tidak perlu
 * menggeser kalender bulan demi bulan ke beberapa tahun lalu. Nilainya dikirim sebagai
 * `YYYY-MM-DD` lewat input tersembunyi; tanggal tidak dapat diketik.
 */
export function BirthDatePicker({ id, name, defaultValue, fromYear, toYear, placeholder = 'Pilih tanggal lahir', className }: BirthDatePickerProps) {
  const [value, setValue] = useState(() => parse(defaultValue));
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('year');
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);

  const years = Array.from({ length: toYear - fromYear + 1 }, (_, index) => fromYear + index);

  function openChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    // Dibuka ulang setelah memilih: langsung ke kalender bulan tanggal itu agar mudah dikoreksi.
    setYear(value ? value.getFullYear() : null);
    setMonth(value ? value.getMonth() : null);
    setStep(value ? 'day' : 'year');
  }

  return (
    <>
      <input type="hidden" name={name} value={value ? format(value, 'yyyy-MM-dd') : ''} />
      <Popover open={open} onOpenChange={openChange}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            className={cn(
              'flex h-12 w-full items-center gap-3 rounded-xl border border-public-deep/15 bg-white px-4 text-left text-base shadow-xs outline-none transition-colors focus:border-public-green focus:ring-2 focus:ring-public-green/20',
              value ? 'text-slate-900' : 'text-slate-400',
              className,
            )}
          >
            <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-public-green" />
            <span className="min-w-0 flex-1 truncate">{value ? format(value, 'EEEE, d MMMM yyyy', { locale: idLocale }) : placeholder}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-400" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(22rem,calc(100vw-24px))] p-4" aria-label="Pilih tanggal lahir">
          {step === 'year' && (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-900">Pilih tahun lahir</p>
              <div className="grid grid-cols-3 gap-2">
                {years.map(option => (
                  <button key={option} type="button" aria-pressed={year === option} className={gridButton(year === option)} onClick={() => { setYear(option); setStep('month'); }}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'month' && year !== null && (
            <div className="space-y-3">
              <StepHeader title="Pilih bulan lahir" crumbs={[{ label: String(year), back: 'Kembali ke pilihan tahun', onClick: () => setStep('year') }]} />
              <div className="grid grid-cols-3 gap-2">
                {MONTHS.map((label, index) => (
                  <button key={label} type="button" aria-pressed={month === index} className={gridButton(month === index)} onClick={() => { setMonth(index); setStep('day'); }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'day' && year !== null && month !== null && (
            <div className="space-y-1">
              <StepHeader
                title="Pilih tanggal lahir"
                crumbs={[
                  { label: String(year), back: 'Kembali ke pilihan tahun', onClick: () => setStep('year') },
                  { label: MONTHS[month], back: 'Kembali ke pilihan bulan', onClick: () => setStep('month') },
                ]}
              />
              <Calendar
                mode="single"
                locale={idLocale}
                weekStartsOn={1}
                month={new Date(year, month)}
                hideNavigation
                disableNavigation
                showOutsideDays={false}
                selected={value}
                onSelect={date => {
                  if (!date) return;
                  setValue(date);
                  setOpen(false);
                }}
                className="p-0 sm:p-0"
                classNames={{ month_caption: 'sr-only' }}
              />
            </div>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}

function StepHeader({ title, crumbs }: { title: string; crumbs: { label: string; back: string; onClick: () => void }[] }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm font-bold text-slate-900">{title}</p>
      <div className="flex items-center gap-1">
        {crumbs.map(crumb => (
          <button
            key={crumb.back}
            type="button"
            aria-label={`${crumb.back} (${crumb.label})`}
            onClick={crumb.onClick}
            className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-public-deep/10 bg-public-tint px-2 text-xs font-semibold text-public-deep hover:border-public-green/40 focus-visible:outline-2 focus-visible:outline-public-green"
          >
            <ChevronLeft aria-hidden="true" className="size-3.5" />{crumb.label}
          </button>
        ))}
      </div>
    </div>
  );
}

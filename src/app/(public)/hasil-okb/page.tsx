import type { Metadata } from 'next';
import { ResultCheck } from '@/features/announcement';

export const metadata: Metadata = {
  title: 'Cek Hasil OKB | SD Plus 3 Al-Muhajirin',
  description: 'Cek tahap pendaftaran dan Pengumuman Hasil OKB Open Booking SD Plus 3 Al-Muhajirin.',
};

export default function HasilOkbPage() {
  return (
    <main className="min-h-screen bg-public-canvas">
      {/* Pita judul mengikuti hero beranda: hijau tua bertekstur dengan aksen amber. */}
      <section className="relative isolate overflow-hidden bg-public-deep px-4 pb-28 pt-12 text-white sm:px-6 sm:pb-32 sm:pt-16">
        <div aria-hidden="true" className="hero-grid absolute inset-0 -z-20 opacity-20" />
        <div aria-hidden="true" className="texture-dots-on-deep absolute inset-0 -z-20 opacity-25" />
        <div aria-hidden="true" className="absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-public-line/25 blur-3xl" />
        <div aria-hidden="true" className="absolute -right-24 -top-20 -z-10 h-80 w-80 rounded-full bg-public-line/20 blur-3xl" />
        <div aria-hidden="true" className="absolute bottom-6 left-1/2 -z-10 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-300/10 blur-3xl" />

        <div className="mx-auto max-w-xl">
          <header className="text-center">
            <h1 className="text-4xl font-black leading-tight tracking-[-0.03em] sm:text-5xl">
              Cek Hasil{' '}
              <span className="relative inline-block text-amber-300">
                OKB
                <svg aria-hidden="true" viewBox="0 0 120 14" preserveAspectRatio="none" className="absolute -bottom-1.5 left-0 h-2.5 w-full text-amber-300/70">
                  <path d="M3 9C38 2 84 2 117 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-md text-balance text-[15px] leading-6 text-public-mint/85 sm:text-base sm:leading-7">
              Lihat tahap pendaftaran dan Pengumuman Hasil OKB Ananda di SD Plus 3{' '}
              <span className="whitespace-nowrap">Al-Muhajirin</span>.
            </p>
          </header>
        </div>
      </section>

      {/* Form menumpuk di atas pita judul agar keduanya terbaca sebagai satu kesatuan. */}
      <div className="relative -mt-20 px-4 pb-14 sm:-mt-24 sm:px-6">
        <ResultCheck />
      </div>
    </main>
  );
}

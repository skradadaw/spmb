import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApplicantView, ResultCheckState, ResultView } from '../contracts';

const action = vi.hoisted(() => vi.fn());
vi.mock('../actions', () => ({ checkResultAction: action }));

import { ResultCheck } from '../components/ResultCheck';

const applicant = { namaLengkap: 'SITI AMINAH', nomorPendaftaran: 'OB-2027-001' };

const birthDateValue = () => (document.querySelector('input[name="tanggalLahir"]') as HTMLInputElement).value;

/** Memilih 12 Maret 2020 lewat pemilih tanggal lahir: Tahun, Bulan, lalu Tanggal. */
async function pickBirthDate() {
  fireEvent.click(screen.getByLabelText('Tanggal lahir anak'));
  fireEvent.click(await screen.findByRole('button', { name: '2020' }));
  fireEvent.click(screen.getByRole('button', { name: 'Maret' }));
  fireEvent.click(screen.getByRole('button', { name: /Kamis, 12 Maret 2020/ }));
}

async function submitAndShow(shown: ResultView | ApplicantView) {
  const view: ResultView = shown.kind === 'invalid' || shown.kind === 'not-found' || shown.kind === 'locked' || shown.kind === 'found' ? shown : { kind: 'found', results: [shown] };
  action.mockImplementation(async (): Promise<ResultCheckState> => ({ view, namaLengkap: 'Siti Aminah', tanggalLahir: '2020-03-12' }));
  render(<ResultCheck />);
  fireEvent.change(screen.getByLabelText('Nama lengkap anak'), { target: { value: 'Siti Aminah' } });
  await pickBirthDate();
  fireEvent.submit(screen.getByRole('button', { name: 'Cek Hasil' }).closest('form')!);
}

describe('Cek Hasil OKB page', () => {
  beforeEach(() => action.mockReset());

  it('asks only for the child\'s full name and birth date', () => {
    render(<ResultCheck />);
    expect(screen.getByLabelText('Nama lengkap anak').getAttribute('name')).toBe('namaLengkap');
    expect(screen.getByText('Tulis nama lengkap anak sesuai Akta Kelahiran.')).toBeDefined();
    expect(screen.queryByLabelText('Nomor Pendaftaran')).toBeNull();
    expect(screen.getByLabelText('Tanggal lahir anak').textContent).toContain('Pilih tanggal lahir');
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
  });

  it('picks the birth date by year, then month, then day, and shows it in Indonesian', async () => {
    render(<ResultCheck />);
    fireEvent.click(screen.getByLabelText('Tanggal lahir anak'));
    expect(await screen.findByText('Pilih tahun lahir')).toBeDefined();
    // Tahun ajaran 2027/2028: dari 2013 sampai 2023.
    expect(screen.getByRole('button', { name: '2013' })).toBeDefined();
    expect(screen.getByRole('button', { name: '2023' })).toBeDefined();
    expect(screen.queryByRole('button', { name: '2012' })).toBeNull();
    expect(screen.queryByRole('button', { name: '2024' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '2020' }));
    fireEvent.click(screen.getByRole('button', { name: 'Maret' }));
    fireEvent.click(screen.getByRole('button', { name: /Kamis, 12 Maret 2020/ }));
    expect(screen.queryByText('Pilih tanggal lahir', { selector: 'p' })).toBeNull();
    expect(screen.getByLabelText('Tanggal lahir anak').textContent).toContain('Kamis, 12 Maret 2020');
    expect(birthDateValue()).toBe('2020-03-12');
  });

  it('goes back from the day to the month or the year without starting over', async () => {
    render(<ResultCheck />);
    fireEvent.click(screen.getByLabelText('Tanggal lahir anak'));
    fireEvent.click(await screen.findByRole('button', { name: '2020' }));
    fireEvent.click(screen.getByRole('button', { name: 'Maret' }));
    fireEvent.click(screen.getByRole('button', { name: /Kembali ke pilihan bulan/ }));
    fireEvent.click(screen.getByRole('button', { name: 'April' }));
    fireEvent.click(screen.getByRole('button', { name: /Kembali ke pilihan tahun/ }));
    fireEvent.click(screen.getByRole('button', { name: '2019' }));
    fireEvent.click(screen.getByRole('button', { name: 'April' }));
    fireEvent.click(screen.getByRole('button', { name: /Selasa, 30 April 2019/ }));
    expect(birthDateValue()).toBe('2019-04-30');
  });

  it('reopens on the chosen date so it is easy to correct', async () => {
    render(<ResultCheck />);
    await pickBirthDate();
    fireEvent.click(screen.getByLabelText('Tanggal lahir anak'));
    expect(await screen.findByText('Pilih tanggal lahir', { selector: 'p' })).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: /Jumat, 13 Maret 2020/ }));
    expect(birthDateValue()).toBe('2020-03-13');
  });

  it('shows the Jadwal OKB in Indonesian with the Gelombang, and keeps what was typed', async () => {
    await submitAndShow({ kind: 'stage', applicant, stage: 'Terjadwal OKB', jadwal: { tanggal: '2027-01-12', gelombang: 'Gelombang 2' } });
    expect(await screen.findByText('Terjadwal OKB')).toBeDefined();
    expect(screen.getByText('Siti Aminah')).toBeDefined();
    expect(screen.getByText('Selasa, 12 Januari 2027')).toBeDefined();
    expect(screen.getByText('Gelombang 2')).toBeDefined();
    expect((screen.getByLabelText('Nama lengkap anak') as HTMLInputElement).value).toBe('Siti Aminah');
    expect(birthDateValue()).toBe('2020-03-12');
  });

  it.each<[ResultView | ApplicantView, string]>([
    [{ kind: 'stage', applicant, stage: 'Menunggu Verifikasi', jadwal: null }, 'Berkas sedang diverifikasi'],
    [{ kind: 'stage', applicant, stage: 'Terverifikasi', jadwal: null }, 'Berkas sudah terverifikasi'],
    [{ kind: 'stage', applicant, stage: 'Menunggu Pengumuman', jadwal: null }, 'Hasil OKB belum diumumkan'],
    [{ kind: 'not-found' }, 'Data tidak ditemukan'],
    [{ kind: 'locked' }, 'Terlalu banyak percobaan'],
  ])('shows %j as "%s"', async (view, title) => {
    await submitAndShow(view);
    expect(await screen.findByRole('heading', { name: title })).toBeDefined();
  });

  it('points to the Akta Kelahiran when nothing matches', async () => {
    await submitAndShow({ kind: 'not-found' });
    expect(await screen.findByText('Periksa kembali nama lengkap (sesuai Akta Kelahiran) dan tanggal lahir anak, lalu coba lagi.')).toBeDefined();
  });

  it('shows one card per matching Pendaftar, each with its Nomor Pendaftaran', async () => {
    await submitAndShow({ kind: 'found', results: [
      { kind: 'stage', applicant: { ...applicant, nomorPendaftaran: 'OB-2027-014' }, stage: 'Terverifikasi', jadwal: null },
      { kind: 'cancelled', applicant },
    ] });
    expect(await screen.findByRole('heading', { name: 'Berkas sudah terverifikasi' })).toBeDefined();
    expect(screen.getByRole('heading', { name: 'Pendaftaran dibatalkan' })).toBeDefined();
    expect(screen.getByText('OB-2027-014')).toBeDefined();
    expect(screen.getByText('OB-2027-001')).toBeDefined();
  });

  it('congratulates an announced Diterima with the class and a copyable Nomor VA', async () => {
    await submitAndShow({ kind: 'accepted', applicant, kelasPenempatan: 'Reguler', kelasTujuan: '3', nomorVa: '7456012627300120' });
    expect(await screen.findByRole('heading', { name: 'Selamat, Ananda Diterima' })).toBeDefined();
    expect(screen.getByText('Reguler')).toBeDefined();
    expect(screen.getByText('Kelas 3')).toBeDefined();
    expect(screen.getByText('7456 0126 2730 0120')).toBeDefined();
    expect(screen.getByRole('heading', { name: 'Langkah selanjutnya' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Salin Nomor VA' })).toBeDefined();
  });

  it('downloads the Surat Penerimaan by posting the checked name, birth date and card Nomor Pendaftaran', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(new Blob(['%PDF']), {
      status: 200, headers: { 'Content-Disposition': 'attachment; filename="Surat-Penerimaan-OB-2027-001-Siti-Aminah.pdf"' },
    }));
    const createObjectURL = vi.fn(() => 'blob:surat');
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    await submitAndShow({ kind: 'accepted', applicant, kelasPenempatan: 'Reguler', kelasTujuan: null, nomorVa: '7456012627300120' });
    fireEvent.click(await screen.findByRole('button', { name: 'Unduh Surat Penerimaan' }));
    await vi.waitFor(() => expect(click).toHaveBeenCalled());

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/hasil-okb/surat');
    expect(init.method).toBe('POST');
    expect([...(init.body as FormData).entries()]).toEqual([['namaLengkap', 'Siti Aminah'], ['tanggalLahir', '2020-03-12'], ['nomorPendaftaran', 'OB-2027-001']]);
    expect((click.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe('Surat-Penerimaan-OB-2027-001-Siti-Aminah.pdf');
    fetchMock.mockRestore();
    click.mockRestore();
  });

  it('downloads the letter of the card whose button was pressed', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ error: 'x' }, { status: 403 }));
    const accepted = { kind: 'accepted', kelasPenempatan: 'Reguler', kelasTujuan: null, nomorVa: '7456012627300120' } as const;
    await submitAndShow({ kind: 'found', results: [{ ...accepted, applicant: { ...applicant, nomorPendaftaran: 'OB-2027-014' } }, { ...accepted, applicant }] });
    const buttons = await screen.findAllByRole('button', { name: 'Unduh Surat Penerimaan' });
    fireEvent.click(buttons[1]);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect((fetchMock.mock.calls[0][1]!.body as FormData).get('nomorPendaftaran')).toBe('OB-2027-001');
    fetchMock.mockRestore();
  });

  it('explains why the Surat Penerimaan cannot be downloaded', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ error: 'Surat Penerimaan tidak tersedia.' }, { status: 403 }));
    await submitAndShow({ kind: 'accepted', applicant, kelasPenempatan: 'Reguler', kelasTujuan: null, nomorVa: '7456012627300120' });
    fireEvent.click(await screen.findByRole('button', { name: 'Unduh Surat Penerimaan' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Surat Penerimaan tidak tersedia.');
    fetchMock.mockRestore();
  });

  it('says the Nomor VA is being prepared when it is missing', async () => {
    await submitAndShow({ kind: 'accepted', applicant, kelasPenempatan: 'Reguler', kelasTujuan: null, nomorVa: null });
    expect(await screen.findByText('Sedang disiapkan panitia')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Salin Nomor VA' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Unduh Surat Penerimaan' })).toBeNull();
  });

  it('tells an announced Ditolak politely, without the word "lulus", and offers the school contact', async () => {
    await submitAndShow({ kind: 'rejected', applicant });
    const card = (await screen.findByRole('heading', { name: 'Ananda belum dapat kami terima' })).closest('section')!;
    expect(card.textContent).toContain('Terima kasih atas kepercayaan Bapak/Ibu');
    expect(card.textContent?.toLowerCase()).not.toContain('lulus');
    expect(screen.getByRole('link', { name: /Hubungi panitia/ })).toBeDefined();
  });

  it('points the parents of a cancelled registration to the school', async () => {
    await submitAndShow({ kind: 'cancelled', applicant });
    expect(await screen.findByRole('heading', { name: 'Pendaftaran dibatalkan' })).toBeDefined();
    expect(screen.getByRole('link', { name: /Hubungi panitia/ }).getAttribute('href')).toContain('wa.me');
  });
});

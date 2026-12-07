import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ scan: vi.fn(), updateStatus: vi.fn(), camera: { code: null as string | null } }));
vi.mock('../../qrFrameReader', () => ({ createQrFrameReader: () => ({ read: async () => mocks.camera.code, stop: () => {} }) }));
vi.mock('../../actions/scanAttendanceAction', () => ({ scanAttendanceAction: mocks.scan }));
vi.mock('@/features/admin/participants/actions/updateParticipantStatusAction', () => ({ updateParticipantStatusAction: mocks.updateStatus }));

import { AttendanceScanner } from '../AttendanceScanner';

const applicant = { id: '123e4567-e89b-12d3-a456-426614174000', nomorPendaftaran: 'OB-2027-001', namaLengkap: 'Siti Aminah', status: 'Sudah OKB', jadwalTanggal: '2026-11-07', jadwalGelombang: 'Gelombang 1' };

function scanManually(nomor = 'OB-2027-001') {
  fireEvent.change(screen.getByLabelText('Nomor Pendaftaran'), { target: { value: nomor } });
  fireEvent.click(screen.getByRole('button', { name: 'Catat' }));
}

/** Turns the camera on with a fake stream; the QR it "sees" is `mocks.camera.code`. */
async function startCamera() {
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [] })) } });
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'readyState', 'get').mockReturnValue(4);
  fireEvent.click(screen.getByRole('button', { name: 'Mulai scan' }));
  await screen.findByRole('button', { name: 'Matikan kamera' });
}

describe('AttendanceScanner', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.camera.code = null;
    mocks.scan.mockResolvedValue({ outcome: 'present', message: 'Hadir tercatat.', applicant });
  });

  it('lets the admin undo a wrong scan right from the latest result', async () => {
    mocks.updateStatus.mockResolvedValue({ status: 'success', message: 'Kehadiran dibatalkan. Pendaftar kembali Terjadwal OKB.' });
    render(<AttendanceScanner />);
    scanManually();
    fireEvent.click(await screen.findByRole('button', { name: 'Batalkan' }));

    await screen.findByText('Kehadiran dibatalkan. Pendaftar kembali Terjadwal OKB.');
    // Not "Dibatalkan", which is a Status Pendaftar (see CONTEXT.md).
    expect(screen.queryByText(/^Dibatalkan/)).toBeNull();
    const formData = mocks.updateStatus.mock.calls[0][1] as FormData;
    expect(formData.get('intent')).toBe('unattend');
    expect(formData.get('participantId')).toBe(applicant.id);
    expect(screen.queryByRole('button', { name: 'Batalkan' })).toBeNull();
  });

  it('shows where to send the applicant after a scan', async () => {
    mocks.scan.mockResolvedValue({ outcome: 'present', message: 'Hadir tercatat.', applicant: { ...applicant, ruangOkb: 'Ruang A' } });
    render(<AttendanceScanner />);
    scanManually();
    expect((await screen.findByText('Ruang A')).closest('[data-ruang-okb]')?.textContent).toContain('Ruang OKB');
  });

  it('still shows the Ruang OKB when the applicant was already recorded present', async () => {
    mocks.scan.mockResolvedValue({ outcome: 'rejected', message: 'Sudah tercatat hadir OKB.', applicant: { ...applicant, ruangOkb: 'Ruang A' } });
    render(<AttendanceScanner />);
    scanManually();
    expect(await screen.findByText('Ruang A')).toBeDefined();
  });

  it('says so when the scanned applicant has no Ruang OKB yet', async () => {
    mocks.scan.mockResolvedValue({ outcome: 'present', message: 'Hadir tercatat.', applicant: { ...applicant, ruangOkb: null } });
    render(<AttendanceScanner />);
    scanManually();
    expect(await screen.findByText('Ruang OKB belum diisi')).toBeDefined();
  });

  it('does not mention a Ruang OKB for an applicant who is not scheduled', async () => {
    mocks.scan.mockResolvedValue({ outcome: 'rejected', message: 'Belum dijadwalkan OKB. Jadwalkan terlebih dahulu di detail pendaftar.', applicant: { ...applicant, status: 'Terverifikasi', ruangOkb: null } });
    render(<AttendanceScanner />);
    scanManually();
    await screen.findByText(/Belum dijadwalkan OKB/);
    expect(screen.queryByText(/Ruang OKB/)).toBeNull();
  });

  it('offers no undo for a rejected scan', async () => {
    mocks.scan.mockResolvedValue({ outcome: 'rejected', message: 'Sudah tercatat hadir OKB.', applicant });
    render(<AttendanceScanner />);
    scanManually();
    await screen.findByText('Sudah tercatat hadir OKB.');
    expect(screen.queryByRole('button', { name: 'Batalkan' })).toBeNull();
  });

  it('keeps the result and shows why when the undo fails', async () => {
    mocks.updateStatus.mockResolvedValue({ status: 'error', message: 'Status pendaftar sudah berubah. Muat ulang halaman lalu coba lagi.' });
    render(<AttendanceScanner />);
    scanManually();
    fireEvent.click(await screen.findByRole('button', { name: 'Batalkan' }));

    await screen.findByText('Status pendaftar sudah berubah. Muat ulang halaman lalu coba lagi.');
    expect(screen.getByText('Hadir tercatat.')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Batalkan' })).toBeDefined();
  });

  it('keeps a newer scan as the latest result when an earlier undo finishes later', async () => {
    let finishUndo: (value: unknown) => void = () => {};
    mocks.updateStatus.mockReturnValue(new Promise(resolve => { finishUndo = resolve; }));
    render(<AttendanceScanner />);
    scanManually();
    fireEvent.click(await screen.findByRole('button', { name: 'Batalkan' }));

    mocks.scan.mockResolvedValue({ outcome: 'present', message: 'Hadir tercatat.', applicant: { ...applicant, id: 'other', nomorPendaftaran: 'OB-2027-002', namaLengkap: 'Budi Santoso' } });
    scanManually('OB-2027-002');
    await screen.findByText('Budi Santoso');
    finishUndo({ status: 'error', message: 'Status pendaftar sudah berubah. Muat ulang halaman lalu coba lagi.' });

    await waitFor(() => expect(screen.getByRole('button', { name: 'Batalkan' }).hasAttribute('disabled')).toBe(false));
    expect(screen.getAllByText('Budi Santoso').length).toBeGreaterThan(0);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('records the same applicant again when scanned after an undo', async () => {
    mocks.updateStatus.mockResolvedValue({ status: 'success', message: 'Kehadiran dibatalkan. Pendaftar kembali Terjadwal OKB.' });
    render(<AttendanceScanner />);
    scanManually();
    fireEvent.click(await screen.findByRole('button', { name: 'Batalkan' }));
    await screen.findByText('Kehadiran dibatalkan. Pendaftar kembali Terjadwal OKB.');

    scanManually();
    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Hadir tercatat.')).toBeDefined();
  });

  it('records a card scanned while the previous scan is still being recorded, in order', async () => {
    let finishFirst: (value: unknown) => void = () => {};
    mocks.scan
      .mockReturnValueOnce(new Promise(resolve => { finishFirst = resolve; }))
      .mockResolvedValueOnce({ outcome: 'present', message: 'Hadir tercatat.', applicant: { ...applicant, id: 'other', nomorPendaftaran: 'OB-2027-002', namaLengkap: 'Budi Santoso' } });
    render(<AttendanceScanner />);
    scanManually('OB-2027-001');
    scanManually('OB-2027-002');
    expect(mocks.scan).toHaveBeenCalledTimes(1);

    finishFirst({ outcome: 'present', message: 'Hadir tercatat.', applicant });
    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(2));
    expect(mocks.scan.mock.calls.map(([code]) => code)).toEqual(['OB-2027-001', 'OB-2027-002']);
    expect(await screen.findByText('Budi Santoso')).toBeDefined();
    expect(screen.getByText('Riwayat scan').parentElement?.textContent).toContain('Siti Aminah');
  });

  it('records a card held in front of the camera only once while it is being recorded', async () => {
    let finish: (value: unknown) => void = () => {};
    mocks.scan.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    render(<AttendanceScanner />);
    await startCamera();
    mocks.camera.code = 'OB-2027-001';

    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(1));
    await new Promise(resolve => setTimeout(resolve, 600));
    finish({ outcome: 'present', message: 'Hadir tercatat.', applicant });
    await screen.findByText('Hadir tercatat.');
    await new Promise(resolve => setTimeout(resolve, 600));
    expect(mocks.scan).toHaveBeenCalledTimes(1);
  });

  it('accepts the same card again once 4 seconds have passed since it was recorded', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-07T01:00:00Z'));
    render(<AttendanceScanner />);
    await startCamera();
    mocks.camera.code = 'OB-2027-001';
    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(1));

    vi.setSystemTime(new Date('2026-11-07T01:00:03Z'));
    await new Promise(resolve => setTimeout(resolve, 600));
    expect(mocks.scan).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date('2026-11-07T01:00:05Z'));
    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(2));
  });

  it('lets a card that failed on a connection problem be scanned again straight away', async () => {
    mocks.scan.mockResolvedValueOnce({ outcome: 'rejected', message: 'Kehadiran tidak dapat dicatat. Periksa koneksi lalu coba lagi.', applicant: null, retryable: true });
    render(<AttendanceScanner />);
    await startCamera();
    mocks.camera.code = 'OB-2027-001';

    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Hadir tercatat.')).toBeDefined();
  });

  it('shows a failed recording as rejected and carries on with the next card', async () => {
    mocks.scan
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce({ outcome: 'present', message: 'Hadir tercatat.', applicant: { ...applicant, namaLengkap: 'Budi Santoso' } });
    render(<AttendanceScanner />);
    scanManually('OB-2027-001');
    scanManually('OB-2027-002');

    expect(await screen.findByText('Budi Santoso')).toBeDefined();
    expect(screen.getByText('Riwayat scan').parentElement?.textContent).toContain('Ditolak');
  });

  it('beeps differently for a recorded and a rejected scan', async () => {
    const tones: number[] = [];
    class FakeAudioContext {
      state = 'running';
      currentTime = 0;
      destination = {};
      resume = vi.fn(async () => {});
      createOscillator() {
        const oscillator = { type: '', frequency: { value: 0 }, connect: () => oscillator, start: () => tones.push(oscillator.frequency.value), stop: () => {} };
        return oscillator;
      }
      createGain() {
        const gain = { gain: { value: 0, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => gain };
        return gain;
      }
    }
    vi.stubGlobal('AudioContext', FakeAudioContext);
    mocks.scan
      .mockResolvedValueOnce({ outcome: 'present', message: 'Hadir tercatat.', applicant })
      .mockResolvedValueOnce({ outcome: 'rejected', message: 'Sudah tercatat hadir OKB.', applicant });
    render(<AttendanceScanner />);

    scanManually('OB-2027-001');
    await screen.findByText('Hadir tercatat.');
    const recordedTones = tones.splice(0);
    scanManually('OB-2027-001');
    await screen.findByText('Sudah tercatat hadir OKB.');

    expect(recordedTones.length).toBeGreaterThan(0);
    expect(tones.length).toBeGreaterThan(0);
    expect(tones).not.toEqual(recordedTones);
  });

  it('keeps ignoring a recorded card still in front of the camera after another card was recorded', async () => {
    let finishSecond: (value: unknown) => void = () => {};
    mocks.scan
      .mockResolvedValueOnce({ outcome: 'present', message: 'Hadir tercatat.', applicant })
      .mockReturnValueOnce(new Promise(resolve => { finishSecond = resolve; }));
    render(<AttendanceScanner />);
    await startCamera();
    mocks.camera.code = 'OB-2027-001';
    await waitFor(() => expect(mocks.scan).toHaveBeenCalledTimes(1));
    await screen.findByText('Hadir tercatat.');

    scanManually('OB-2027-002');
    finishSecond({ outcome: 'present', message: 'Hadir tercatat.', applicant: { ...applicant, namaLengkap: 'Budi Santoso' } });
    await screen.findByText('Budi Santoso');
    await new Promise(resolve => setTimeout(resolve, 600));
    expect(mocks.scan).toHaveBeenCalledTimes(2);
  });
});

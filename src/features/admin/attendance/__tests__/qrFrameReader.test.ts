import { describe, expect, it, vi } from 'vitest';
import { createQrFrameReader } from '../qrFrameReader';

function fakeVideo(videoWidth: number, videoHeight: number) {
  return { videoWidth, videoHeight, readyState: 4, HAVE_ENOUGH_DATA: 4 } as unknown as HTMLVideoElement;
}

function fakeCanvas() {
  const context = {
    drawImage: vi.fn(),
    getImageData: vi.fn((_x: number, _y: number, width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4), width, height })),
  };
  const canvas = { width: 0, height: 0, getContext: vi.fn(() => context) };
  return { canvas: canvas as unknown as HTMLCanvasElement, context };
}

function fakeDetector(rawValue: string | null, formats = ['qr_code']) {
  const detect = vi.fn(async () => (rawValue === null ? [] : [{ rawValue }]));
  const constructed = vi.fn();
  class FakeBarcodeDetector {
    static getSupportedFormats = vi.fn(async () => formats);
    constructor(options: unknown) { constructed(options); }
    detect = detect;
  }
  return { BarcodeDetector: FakeBarcodeDetector, detect, constructed };
}

function fakeWorker(code: string | null) {
  const worker = {
    onmessage: null as ((event: MessageEvent) => void) | null,
    onerror: null as ((event: Event) => void) | null,
    postMessage: vi.fn((message: { id: number }) => {
      queueMicrotask(() => worker.onmessage?.({ data: { id: message.id, code } } as MessageEvent));
    }),
    terminate: vi.fn(),
  };
  return worker;
}

describe('createQrFrameReader', () => {
  it('reads the QR with the native detector, looking only at the guide box in the middle of the frame', async () => {
    const { canvas, context } = fakeCanvas();
    const { BarcodeDetector, detect } = fakeDetector(' OB-2027-001 ');
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector });

    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBe('OB-2027-001');
    // 70% of the 720 px short side, centred: 504 px square starting at (388, 108).
    expect(context.drawImage).toHaveBeenCalledWith(expect.anything(), 388, 108, 504, 504, 0, 0, 504, 504);
    expect(detect).toHaveBeenCalledWith(canvas);
  });

  it('downscales a large frame before detecting', async () => {
    const { canvas, context } = fakeCanvas();
    const { BarcodeDetector } = fakeDetector('OB-2027-001');
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector });

    await reader.read(fakeVideo(1920, 1080));
    // 70% of 1080 = 756 px square from (582, 162), scaled down to 640 px.
    expect(context.drawImage).toHaveBeenCalledWith(expect.anything(), 582, 162, 756, 756, 0, 0, 640, 640);
  });

  it.each([
    ['there is no native detector', undefined],
    ['the native detector cannot read QR', fakeDetector('ignored', ['ean_13']).BarcodeDetector],
  ])('reads the QR with jsQR in a worker when %s', async (_case, BarcodeDetector) => {
    const { canvas } = fakeCanvas();
    const worker = fakeWorker('OB-2027-002');
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector, createWorker: () => worker as unknown as Worker });

    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBe('OB-2027-002');
    expect(worker.postMessage).toHaveBeenCalledWith(expect.objectContaining({ width: 504, height: 504 }), expect.any(Array));
  });

  it('skips a frame while the previous one is still being read', async () => {
    const { canvas } = fakeCanvas();
    const { BarcodeDetector, detect } = fakeDetector('OB-2027-001');
    let finish: (value: Array<{ rawValue: string }>) => void = () => {};
    detect.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector });

    const first = reader.read(fakeVideo(1280, 720));
    await vi.waitFor(() => expect(detect).toHaveBeenCalledTimes(1));
    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBeNull();
    finish([{ rawValue: 'OB-2027-001' }]);
    await expect(first).resolves.toBe('OB-2027-001');
    expect(detect).toHaveBeenCalledTimes(1);
  });

  it('releases the worker and reads nothing once stopped', async () => {
    const { canvas } = fakeCanvas();
    const worker = fakeWorker('OB-2027-002');
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector: undefined, createWorker: () => worker as unknown as Worker });
    await reader.read(fakeVideo(1280, 720));

    reader.stop();
    expect(worker.terminate).toHaveBeenCalled();
    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBeNull();
  });

  it('keeps reading after the worker fails', async () => {
    const { canvas } = fakeCanvas();
    const worker = fakeWorker('OB-2027-002');
    worker.postMessage.mockImplementationOnce(() => { queueMicrotask(() => worker.onerror?.(new Event('error'))); });
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector: undefined, createWorker: () => worker as unknown as Worker });

    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBeNull();
    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBe('OB-2027-002');
  });

  it('gives up on a worker that does not answer, then keeps reading', async () => {
    vi.useFakeTimers();
    const { canvas } = fakeCanvas();
    const worker = fakeWorker('OB-2027-002');
    worker.postMessage.mockImplementationOnce(() => {});
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector: undefined, createWorker: () => worker as unknown as Worker });

    const first = reader.read(fakeVideo(1280, 720));
    await vi.advanceTimersByTimeAsync(5000);
    await expect(first).resolves.toBeNull();
    vi.useRealTimers();
    await expect(reader.read(fakeVideo(1280, 720))).resolves.toBe('OB-2027-002');
  });

  it('returns nothing for a read that finishes after the reader was stopped', async () => {
    const { canvas } = fakeCanvas();
    const { BarcodeDetector, detect } = fakeDetector('OB-2027-001');
    let finish: (value: Array<{ rawValue: string }>) => void = () => {};
    detect.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const reader = createQrFrameReader({ createCanvas: () => canvas, BarcodeDetector });

    const pending = reader.read(fakeVideo(1280, 720));
    await vi.waitFor(() => expect(detect).toHaveBeenCalled());
    reader.stop();
    finish([{ rawValue: 'OB-2027-001' }]);
    await expect(pending).resolves.toBeNull();
  });
});

/**
 * Reads the QR inside the scanner's guide box from a camera frame, as fast as the device allows:
 * the native BarcodeDetector where the browser has one, otherwise jsQR in a Web Worker so the
 * page stays responsive. Only a downscaled crop of the middle of the frame is examined.
 */

/** Side of the examined square, as a share of the frame's shorter side: the guide box plus a margin. */
const CROP_SHARE = 0.7;
/** Longest side, in pixels, of the image handed to the detector. */
const MAX_DETECT_SIZE = 640;
/** A worker answer later than this counts as no QR, so a stuck worker never halts reading. */
const WORKER_TIMEOUT_MS = 2000;

type DetectedBarcode = { rawValue: string };
type NativeDetector = { detect(source: CanvasImageSource): Promise<DetectedBarcode[]> };
type BarcodeDetectorConstructor = {
  new (options: { formats: string[] }): NativeDetector;
  getSupportedFormats(): Promise<string[]>;
};

/** Message protocol of the jsQR worker. */
export type QrDecodeRequest = { id: number; data: ArrayBuffer; width: number; height: number };
export type QrDecodeResponse = { id: number; code: string | null };

export type QrFrameReaderDeps = {
  createCanvas?: () => HTMLCanvasElement;
  /** Defaults to the browser's own; pass undefined to force the worker. */
  BarcodeDetector?: BarcodeDetectorConstructor;
  createWorker?: () => Worker;
};

export type QrFrameReader = {
  /** The QR text in the guide box, or null when none is readable (or a read is still running). */
  read(video: HTMLVideoElement): Promise<string | null>;
  /** Stops reading and releases the worker. */
  stop(): void;
};

type Detect = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => Promise<string | null>;

const defaultCreateWorker = () => new Worker(new URL('./qrDecode.worker.ts', import.meta.url), { type: 'module' });

export function createQrFrameReader(deps: QrFrameReaderDeps = {}): QrFrameReader {
  const canvas = (deps.createCanvas ?? (() => document.createElement('canvas')))();
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const NativeBarcodeDetector = 'BarcodeDetector' in deps
    ? deps.BarcodeDetector
    : (globalThis as { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
  const createWorker = deps.createWorker ?? defaultCreateWorker;

  let worker: Worker | null = null;
  let stopped = false;
  let reading = false;

  function workerDetect(): Detect {
    let nextId = 0;
    const pending = new Map<number, (code: string | null) => void>();
    worker = createWorker();
    // stop() may have run before the detector was picked.
    if (stopped) worker.terminate();
    const settle = (id: number, code: string | null) => {
      pending.get(id)?.(code);
      pending.delete(id);
    };
    worker.onmessage = (event: MessageEvent<QrDecodeResponse>) => settle(event.data.id, event.data.code);
    // A failed load or decode must not leave a read hanging: it counts as no QR.
    worker.onerror = () => [...pending.keys()].forEach((id) => settle(id, null));
    return (target, targetContext) => new Promise((resolve) => {
      const image = targetContext.getImageData(0, 0, target.width, target.height);
      const id = nextId++;
      const timer = setTimeout(() => settle(id, null), WORKER_TIMEOUT_MS);
      pending.set(id, (code) => {
        clearTimeout(timer);
        resolve(code);
      });
      const request: QrDecodeRequest = { id, data: image.data.buffer as ArrayBuffer, width: image.width, height: image.height };
      worker?.postMessage(request, [request.data]);
    });
  }

  /** Picked once: native when it can read QR, otherwise the worker. */
  const detectReady: Promise<Detect> = (async () => {
    try {
      if (NativeBarcodeDetector && (await NativeBarcodeDetector.getSupportedFormats()).includes('qr_code')) {
        const detector = new NativeBarcodeDetector({ formats: ['qr_code'] });
        return async (target: HTMLCanvasElement) => (await detector.detect(target))[0]?.rawValue ?? null;
      }
    } catch {
      // Fall through to the worker.
    }
    return workerDetect();
  })();

  return {
    async read(video) {
      if (stopped || reading || !context || !video.videoWidth || !video.videoHeight) return null;
      reading = true;
      try {
        const detect = await detectReady;
        if (stopped) return null;
        // A centred square, because the preview is a square showing the middle of the frame
        // (object-cover) with the guide box at its centre. Change both together.
        const side = Math.round(Math.min(video.videoWidth, video.videoHeight) * CROP_SHARE);
        const size = Math.min(side, MAX_DETECT_SIZE);
        // Resizing a canvas reallocates its buffer, so only do it when the size changes.
        if (canvas.width !== size) canvas.width = size;
        if (canvas.height !== size) canvas.height = size;
        const sx = Math.round((video.videoWidth - side) / 2);
        const sy = Math.round((video.videoHeight - side) / 2);
        context.drawImage(video, sx, sy, side, side, 0, 0, size, size);
        const code = (await detect(canvas, context))?.trim() || null;
        // The camera may have been turned off while this frame was being read.
        return stopped ? null : code;
      } catch {
        return null;
      } finally {
        reading = false;
      }
    },
    stop() {
      stopped = true;
      worker?.terminate();
      worker = null;
    },
  };
}

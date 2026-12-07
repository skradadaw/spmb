/// <reference lib="webworker" />
import jsQR from 'jsqr';
import type { QrDecodeRequest, QrDecodeResponse } from './qrFrameReader';

/** Decodes QR with jsQR off the main thread, for browsers without a native BarcodeDetector. */
self.onmessage = (event: MessageEvent<QrDecodeRequest>) => {
  const { id, data, width, height } = event.data;
  const code = jsQR(new Uint8ClampedArray(data), width, height, { inversionAttempts: 'dontInvert' })?.data ?? null;
  const response: QrDecodeResponse = { id, code };
  self.postMessage(response);
};

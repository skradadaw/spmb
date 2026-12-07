import QRCode from 'qrcode';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createNameTagPng, NAME_TAG_HEIGHT, NAME_TAG_WIDTH } from '../nameTagCard';

const sizeOf = (font: string) => Number(/(\d+)px/.exec(font)![1]);

/** jsdom has no real canvas, so a stand-in records what would be painted. */
function fakeCanvas() {
  const texts: { text: string; x: number; y: number; font: string; maxWidth: number }[] = [];
  const drawImage = vi.fn();
  const roundRect = vi.fn();
  const squares: { x: number; y: number; size: number; color: string }[] = [];
  const context = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    textAlign: '',
    textBaseline: '',
    beginPath: vi.fn(),
    roundRect,
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: (x: number, y: number, width: number, height: number) => {
      expect(width).toBe(height);
      squares.push({ x, y, size: width, color: context.fillStyle });
    },
    fillText: (text: string, x: number, y: number, maxWidth: number) => texts.push({ text, x, y, font: context.font, maxWidth }),
    // Each character is 0.6 of the font size wide, whatever the real width is.
    measureText: (text: string) => ({ width: text.length * sizeOf(context.font) * 0.6 }),
    drawImage,
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return { texts, drawImage, roundRect, squares };
}

describe('createNameTagPng', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, callback, type) {
      callback(new Blob([`${this.width}x${this.height}`], { type }));
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const template = document.createElement('canvas');
  const card = { namaLengkap: 'Aisyah Putri', ruangOkb: 'Ruang A', nomorPendaftaran: 'SPMB-2027-0001', template };

  it('produces a PNG of 1004 x 1299 pixels', async () => {
    fakeCanvas();
    const png = await createNameTagPng(card);
    expect([NAME_TAG_WIDTH, NAME_TAG_HEIGHT]).toEqual([1004, 1299]);
    expect(png.type).toBe('image/png');
    expect(await png.text()).toBe('1004x1299');
  });

  it('paints the design across the whole card, under the text', async () => {
    const { drawImage } = fakeCanvas();
    await createNameTagPng(card);
    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(drawImage).toHaveBeenCalledWith(template, 0, 0, 1004, 1299);
  });

  it('covers the logo with a white box and draws the Nomor Pendaftaran QR inside it, as on the Bukti Pendaftaran', async () => {
    const { roundRect, squares } = fakeCanvas();
    await createNameTagPng(card);

    // Kotak menutup logo beserta bayangannya (x 362–642, y 370–650), tanpa menimpa pita T.A (y 335) dan papan Ruang OKB (y 685).
    expect(roundRect).toHaveBeenCalledTimes(1);
    const [x, y, width, height] = roundRect.mock.calls[0];
    expect(x).toBeLessThanOrEqual(362);
    expect(x + width).toBeGreaterThanOrEqual(642);
    expect(y).toBeLessThanOrEqual(370);
    expect(y).toBeGreaterThan(335);
    expect(y + height).toBeGreaterThanOrEqual(650);
    expect(y + height).toBeLessThan(685);

    const { modules } = QRCode.create('SPMB-2027-0001', { errorCorrectionLevel: 'M' });
    const dark = Array.from(modules.data).filter(Boolean).length;
    expect(squares).toHaveLength(dark);
    squares.forEach(square => {
      expect(square.color).toBe('#000000');
      expect(Number.isInteger(square.size)).toBe(true);
      expect(square.x).toBeGreaterThan(x);
      expect(square.x + square.size).toBeLessThan(x + width);
      expect(square.y).toBeGreaterThan(y);
      expect(square.y + square.size).toBeLessThan(y + height);
    });
  });

  it('leaves the logo showing when there is no Nomor Pendaftaran', async () => {
    const { roundRect, squares, texts } = fakeCanvas();
    await createNameTagPng({ ...card, nomorPendaftaran: '  ' });
    expect(roundRect).not.toHaveBeenCalled();
    expect(squares).toHaveLength(0);
    expect(texts.map(({ text }) => text)).toEqual(['Ruang A', 'Aisyah Putri']);
  });

  it('writes only the Ruang OKB and then the name below it, centered', async () => {
    const { texts } = fakeCanvas();
    await createNameTagPng(card);
    expect(texts.map(({ text }) => text)).toEqual(['Ruang A', 'Aisyah Putri']);
    expect(texts[0].y).toBeLessThan(texts[1].y);
    texts.forEach(({ x }) => expect(x).toBe(502));
  });

  it('shortens a name that is too wide for its label', async () => {
    const { texts } = fakeCanvas();
    await createNameTagPng({ ...card, namaLengkap: 'MUHAMMAD ABDURRAHMAN AL-FATIH RAMADHAN' });
    expect(texts.map(({ text }) => text)).toContain('Muhammad A.A.R.');
  });

  it('keeps the usual size for a short room', async () => {
    const { texts } = fakeCanvas();
    await createNameTagPng(card);
    expect(sizeOf(texts[0].font)).toBe(36);
  });

  it('makes a long room smaller so it stays inside its plate', async () => {
    const { texts } = fakeCanvas();
    await createNameTagPng({ ...card, ruangOkb: 'Lab Komputer Atas' });
    const [room] = texts;
    expect(sizeOf(room.font)).toBeLessThan(36);
    expect('Lab Komputer Atas'.length * sizeOf(room.font) * 0.6).toBeLessThanOrEqual(room.maxWidth);
  });

  it('never makes a very long room smaller than is readable, and squeezes it instead', async () => {
    const { texts } = fakeCanvas();
    await createNameTagPng({ ...card, ruangOkb: 'Laboratorium Komputer Lantai 2' });
    const [room] = texts;
    expect(sizeOf(room.font)).toBeGreaterThanOrEqual(22);
    expect(room.maxWidth).toBeLessThanOrEqual(270);
  });

  it('fails plainly when the browser gives no canvas', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    await expect(createNameTagPng(card)).rejects.toThrow();
  });

  it('fails plainly when the PNG cannot be encoded', async () => {
    fakeCanvas();
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (callback) { callback(null); });
    await expect(createNameTagPng(card)).rejects.toThrow();
  });
});

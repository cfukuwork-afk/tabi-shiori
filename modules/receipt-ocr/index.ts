import { requireOptionalNativeModule } from 'expo';

export type OcrLine = { text: string; x: number; y: number; w: number; h: number };

// Expo Go にはこの部品が入っていないので null になる（App Store 版・TestFlight 版で使える）
const Native = requireOptionalNativeModule<{ recognize(uri: string): Promise<OcrLine[]>; pdfText?(uri: string): Promise<string | null> }>('ReceiptOcr');

export const ocrAvailable = !!Native;

export async function recognizeReceipt(uri: string): Promise<OcrLine[] | null> {
  if (!Native) return null;
  return Native.recognize(uri);
}

/** PDF の文字（文字が入っていない PDF は画像にして読む）。読めなければ null */
export async function pdfText(uri: string): Promise<string | null> {
  if (!Native?.pdfText) return null;
  try {
    return await Native.pdfText(uri);
  } catch {
    return null;
  }
}

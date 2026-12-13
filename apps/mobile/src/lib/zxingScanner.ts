// Leitor de códigos de barras de reserva (iPhone e browsers sem leitor próprio), com a biblioteca ZXing.
// Este ficheiro só é carregado quando o cliente abre a câmara, para não pesar no arranque da app.
import { BarcodeFormat, BrowserMultiFormatOneDReader, type IScannerControls } from "@zxing/browser";
import { DecodeHintType } from "@zxing/library";

export async function startZxingScanner(stream: MediaStream, video: HTMLVideoElement, onText: (text: string) => boolean) {
  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]);
  const reader = new BrowserMultiFormatOneDReader(hints, { delayBetweenScanAttempts: 120 });
  let controls: IScannerControls | null = null;
  let done = false;
  controls = await reader.decodeFromStream(stream, video, (result) => {
    if (done || !result || !onText(result.getText())) return;
    done = true;
    controls?.stop();
  });
  if (done) controls.stop();
  return controls;
}

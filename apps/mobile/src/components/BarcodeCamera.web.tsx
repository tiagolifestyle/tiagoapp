import { useEffect, useRef } from "react";
import { isValidBarcode } from "@tiagolifestyle/shared";

interface Props {
  active: boolean;
  onDetected: (code: string) => void;
  onError: () => void;
}

interface NativeDetector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}

interface NativeDetectorClass {
  new (options: { formats: string[] }): NativeDetector;
  getSupportedFormats?: () => Promise<string[]>;
}

const NATIVE_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"];

// Câmara traseira a ler códigos de barras (versão web/PWA).
// Android (Chrome) usa o leitor do próprio telemóvel; iPhone e outros usam a biblioteca ZXing.
export function BarcodeCamera({ active, onDetected, onError }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onDetectedRef = useRef(onDetected);
  const onErrorRef = useRef(onError);
  onDetectedRef.current = onDetected;
  onErrorRef.current = onError;

  useEffect(() => {
    const video = videoRef.current;
    if (!active || !video) return;
    let stopped = false;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let zxingControls: { stop: () => void } | null = null;

    const found = (value: string) => {
      if (stopped || !isValidBarcode(value)) return false;
      stopped = true;
      onDetectedRef.current(value);
      return true;
    };

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera");
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (stopped) return;

        const Detector = (window as unknown as { BarcodeDetector?: NativeDetectorClass }).BarcodeDetector;
        let detector: NativeDetector | null = null;
        if (Detector) {
          try {
            const supported = (await Detector.getSupportedFormats?.()) ?? NATIVE_FORMATS;
            const formats = NATIVE_FORMATS.filter((format) => supported.includes(format));
            if (formats.length > 0) detector = new Detector({ formats });
          } catch {
            detector = null;
          }
        }

        if (detector) {
          video.srcObject = stream;
          await video.play();
          const native = detector;
          const tick = async () => {
            if (stopped) return;
            try {
              const codes = await native.detect(video);
              if (codes.some((code) => found(code.rawValue))) return;
            } catch {
              // imagem ainda sem dados: tenta no próximo ciclo
            }
            timer = setTimeout(tick, 150);
          };
          tick();
          return;
        }

        const { startZxingScanner } = await import("@/lib/zxingScanner");
        if (stopped) return;
        const controls = await startZxingScanner(stream, video, found);
        zxingControls = controls;
        if (stopped) controls.stop();
      } catch {
        if (!stopped) onErrorRef.current();
      }
    })();

    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      zxingControls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    };
  }, [active]);

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", backgroundColor: "transparent" }}
    />
  );
}

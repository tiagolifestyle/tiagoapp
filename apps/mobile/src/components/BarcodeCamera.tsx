import { useEffect } from "react";

interface Props {
  active: boolean;
  onDetected: (code: string) => void;
  onError: () => void;
}

// A app corre como PWA (versão web). Fora da web não há câmara aqui: fica só "escrever o código à mão".
export function BarcodeCamera({ active, onError }: Props) {
  useEffect(() => {
    if (active) onError();
  }, [active, onError]);
  return null;
}

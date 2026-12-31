import { useEffect } from "react";

type WakeLock = { release: () => Promise<void> };

// Mantém o ecrã ligado enquanto `active`. O telemóvel larga o bloqueio quando a app vai para
// segundo plano, por isso volta a pedir quando o cliente regressa.
export function useKeepScreenOn(active: boolean) {
  useEffect(() => {
    if (!active || typeof document === "undefined") return;
    let lock: WakeLock | null = null;
    let cancelled = false;
    const request = async () => {
      if (cancelled || document.visibilityState !== "visible") return;
      try {
        const nav = navigator as unknown as { wakeLock?: { request: (type: "screen") => Promise<WakeLock> } };
        const next = (await nav.wakeLock?.request("screen")) ?? null;
        if (cancelled) next?.release().catch(() => undefined);
        else lock = next;
      } catch {
        // telemóvel sem suporte ou em poupança de bateria: o tempo continua certo na mesma
      }
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release().catch(() => undefined);
    };
  }, [active]);
}

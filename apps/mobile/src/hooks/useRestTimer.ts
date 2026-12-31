import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Cronómetro do descanso de um exercício do plano.
// Guarda a hora de fim (e não os segundos que faltam), para o tempo continuar certo
// mesmo com a app fechada ou o ecrã bloqueado.

export type RestTimerStatus = "idle" | "running" | "paused" | "done";

interface StoredTimer {
  endAt?: number; // a contar: hora (ms) em que chega ao 0
  remainingMs?: number; // em pausa: tempo que faltava
  savedAt: number;
}

const STORAGE_PREFIX = "tiagolifestyle.restTimer.";
// Um cronómetro esquecido (por exemplo de ontem) volta ao início.
const FORGET_AFTER_MS = 3 * 60 * 60 * 1000;
// Dois toques com menos do que isto entre eles voltam ao início.
const DOUBLE_TAP_MS = 350;
// Se a app só der pelo fim muito depois (estava em segundo plano), não apita.
const LATE_BEEP_LIMIT_MS = 5000;

type AudioContextLike = AudioContext;
let audioContext: AudioContextLike | null = null;

export function getAudioContext(): AudioContextLike | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!audioContext) audioContext = new Ctor();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => undefined);
    return audioContext;
  } catch {
    return null;
  }
}

// "Pip-pip": dois bips curtos, marcados para começar daqui a `delaySeconds`.
export function scheduleBeep(delaySeconds: number): OscillatorNode[] {
  const ctx = getAudioContext();
  if (!ctx) return [];
  const nodes: OscillatorNode[] = [];
  const start = ctx.currentTime + Math.max(0, delaySeconds);
  for (const offset of [0, 0.25]) {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 1046;
      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.6, start + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + offset);
      osc.stop(start + offset + 0.2);
      nodes.push(osc);
    } catch {
      // sem som neste telemóvel
    }
  }
  return nodes;
}

export function vibrate() {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate([200, 100, 200]);
  } catch {
    // sem vibração neste telemóvel
  }
}

export function useRestTimer(id: string, seconds: number) {
  const totalMs = seconds * 1000;
  const storageKey = STORAGE_PREFIX + id;
  const [endAt, setEndAt] = useState<number | null>(null);
  const [pausedMs, setPausedMs] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const lastTapRef = useRef(0);
  const scheduledRef = useRef<OscillatorNode[]>([]);
  const alertedRef = useRef(false);

  const cancelBeep = useCallback(() => {
    for (const osc of scheduledRef.current) {
      try {
        osc.stop();
      } catch {
        // já tinha parado
      }
    }
    scheduledRef.current = [];
  }, []);

  const save = useCallback(
    (value: StoredTimer | null) => {
      (value ? AsyncStorage.setItem(storageKey, JSON.stringify(value)) : AsyncStorage.removeItem(storageKey)).catch(
        () => undefined,
      );
    },
    [storageKey],
  );

  // Recupera o cronómetro guardado (app fechada e aberta outra vez).
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (cancelled || !raw) return;
        const stored = JSON.parse(raw) as StoredTimer;
        const current = Date.now();
        if (current - stored.savedAt > FORGET_AFTER_MS || (stored.endAt && current - stored.endAt > FORGET_AFTER_MS)) {
          AsyncStorage.removeItem(storageKey).catch(() => undefined);
          return;
        }
        if (stored.endAt) {
          setEndAt(stored.endAt);
          if (stored.endAt <= current) {
            alertedRef.current = true;
            setFinished(true);
          }
        } else if (stored.remainingMs != null) {
          setPausedMs(stored.remainingMs);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // Atualiza o número enquanto conta e dá pelo fim.
  useEffect(() => {
    if (endAt == null || finished) return;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endAt) {
        setFinished(true);
        if (!alertedRef.current) {
          alertedRef.current = true;
          vibrate();
          // Se o bip marcado não chegou a existir (app reaberta), apita agora, desde que seja logo a seguir ao fim.
          if (scheduledRef.current.length === 0 && current - endAt < LATE_BEEP_LIMIT_MS) scheduleBeep(0);
        }
      }
    };
    tick();
    const interval = setInterval(tick, 250);
    const onVisible = () => tick();
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisible);
    };
  }, [endAt, finished]);

  useEffect(() => cancelBeep, [cancelBeep]);

  const start = useCallback(
    (remaining: number) => {
      const current = Date.now();
      const end = current + remaining;
      cancelBeep();
      scheduledRef.current = scheduleBeep(remaining / 1000);
      alertedRef.current = false;
      setFinished(false);
      setPausedMs(null);
      setEndAt(end);
      setNow(current);
      save({ endAt: end, savedAt: current });
    },
    [cancelBeep, save],
  );

  const reset = useCallback(() => {
    cancelBeep();
    alertedRef.current = false;
    setFinished(false);
    setPausedMs(null);
    setEndAt(null);
    save(null);
  }, [cancelBeep, save]);

  const status: RestTimerStatus = finished
    ? "done"
    : endAt != null
      ? "running"
      : pausedMs != null
        ? "paused"
        : "idle";

  const remainingMs =
    status === "running" ? Math.max(0, (endAt ?? 0) - now) : status === "paused" ? (pausedMs ?? totalMs) : status === "done" ? 0 : totalMs;

  const onPress = useCallback(() => {
    const current = Date.now();
    const isDoubleTap = current - lastTapRef.current < DOUBLE_TAP_MS;
    lastTapRef.current = isDoubleTap ? 0 : current;
    if (isDoubleTap) {
      reset();
      return;
    }
    if (status === "running") {
      const left = Math.max(0, (endAt ?? current) - current);
      cancelBeep();
      setEndAt(null);
      setPausedMs(left);
      save({ remainingMs: left, savedAt: current });
    } else if (status === "paused") {
      start(pausedMs ?? totalMs);
    } else {
      // Antes de tocar, ou depois de acabar: começa outra vez do tempo do plano.
      start(totalMs);
    }
  }, [status, endAt, pausedMs, totalMs, start, reset, cancelBeep, save]);

  return { status, secondsLeft: Math.ceil(remainingMs / 1000), onPress };
}

import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { cardioAt, cardioTotalSeconds, type CardioPart } from "@tiagolifestyle/shared";
import { getAudioContext, scheduleBeep, vibrate } from "@/hooks/useRestTimer";

// Contagem do cardio guiado. Guarda a hora em que começou (e não os segundos), para o tempo
// continuar certo mesmo com a app fechada ou o ecrã bloqueado.

interface StoredCardio {
  startedAt: number | null; // a contar desde esta hora (ms); null em pausa
  before: number; // segundos já feitos antes da última pausa
  savedAt: number;
}

const STORAGE_PREFIX = "tiagolifestyle.guidedCardio.";
// Um cardio esquecido (por exemplo de ontem) volta ao início.
const FORGET_AFTER_MS = 6 * 60 * 60 * 1000;
// Se a app só der pela mudança muito depois (estava em segundo plano), não vibra.
const LATE_ALERT_SECONDS = 5;
// O relógio do som para quando a app vai para segundo plano: acima disto, volta a marcar os pips.
const MAX_BEEP_DRIFT_SECONDS = 0.3;

export function useGuidedCardio(id: string, parts: CardioPart[]) {
  const storageKey = STORAGE_PREFIX + id;
  const total = cardioTotalSeconds(parts);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [before, setBefore] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const running = startedAt != null;
  const elapsed = Math.min(total, before + (startedAt != null ? Math.max(0, now - startedAt) / 1000 : 0));
  const finished = elapsed >= total;
  const moment = cardioAt(parts, elapsed);

  const save = useCallback(
    (value: StoredCardio | null) => {
      (value ? AsyncStorage.setItem(storageKey, JSON.stringify(value)) : AsyncStorage.removeItem(storageKey)).catch(
        () => undefined,
      );
    },
    [storageKey],
  );

  // Recupera o cardio a meio (app fechada e aberta outra vez).
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (cancelled || !raw) return;
        const stored = JSON.parse(raw) as StoredCardio;
        const current = Date.now();
        const done = stored.before + (stored.startedAt != null ? (current - stored.startedAt) / 1000 : 0);
        if (done >= total || current - stored.savedAt > FORGET_AFTER_MS) {
          AsyncStorage.removeItem(storageKey).catch(() => undefined);
          return;
        }
        setNow(current);
        setBefore(stored.before);
        setStartedAt(stored.startedAt);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [storageKey, total]);

  useEffect(() => {
    if (!running || finished) return;
    const tick = () => setNow(Date.now());
    const interval = setInterval(tick, 250);
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", tick);
    };
  }, [running, finished]);

  // "Pip pip" marcado para cada mudança, e dois seguidos no fim.
  useEffect(() => {
    if (startedAt == null) return;
    const zero = startedAt - before * 1000;
    let beeps: OscillatorNode[] = [];
    let mark: { audio: number; wall: number } | null = null;

    const cancel = () => {
      for (const beep of beeps) {
        try {
          beep.stop();
        } catch {
          // já tinha tocado
        }
      }
      beeps = [];
    };
    const schedule = () => {
      cancel();
      const audio = getAudioContext();
      if (!audio) return;
      const wall = Date.now();
      const done = (wall - zero) / 1000;
      const end = cardioTotalSeconds(parts);
      for (const at of [...parts.slice(1).map((part) => part.start * 60), end, end + 0.7]) {
        if (at > done) beeps.push(...scheduleBeep(at - done));
      }
      mark = { audio: audio.currentTime, wall };
    };
    const check = () => {
      const audio = getAudioContext();
      if (!audio) return;
      if (audio.state !== "running") {
        audio.resume().catch(() => undefined);
        return;
      }
      const drift = mark ? (Date.now() - mark.wall) / 1000 - (audio.currentTime - mark.audio) : Infinity;
      if (Math.abs(drift) > MAX_BEEP_DRIFT_SECONDS && Date.now() - zero < cardioTotalSeconds(parts) * 1000) schedule();
    };

    schedule();
    const interval = setInterval(check, 1000);
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", check);
    return () => {
      cancel();
      clearInterval(interval);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", check);
    };
  }, [startedAt, before, parts]);

  // Vibra em cada mudança e no fim (nos telemóveis que deixam).
  const stage = finished ? parts.length : moment.index;
  const lastStage = useRef(stage);
  useEffect(() => {
    const advanced = stage > lastStage.current;
    lastStage.current = stage;
    if (advanced && running && (finished || moment.since < LATE_ALERT_SECONDS)) vibrate();
  }, [stage, running, finished, moment.since]);

  useEffect(() => {
    if (finished) save(null);
  }, [finished, save]);

  const play = useCallback(() => {
    // O iPhone só liga o som dentro do toque do cliente.
    getAudioContext();
    const current = Date.now();
    setNow(current);
    setStartedAt(current);
    save({ startedAt: current, before, savedAt: current });
  }, [before, save]);

  const pause = useCallback(() => {
    if (startedAt == null) return;
    const current = Date.now();
    const done = before + (current - startedAt) / 1000;
    setStartedAt(null);
    setBefore(done);
    save({ startedAt: null, before: done, savedAt: current });
  }, [startedAt, before, save]);

  const reset = useCallback(() => {
    setStartedAt(null);
    setBefore(0);
    save(null);
  }, [save]);

  return { total, elapsed, running, finished, started: running || before > 0, moment, play, pause, reset };
}

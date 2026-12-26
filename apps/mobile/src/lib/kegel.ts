import type { KegelLevel } from "@/hooks/usePelvicExercises";

// Uma sessão é uma lista de fases seguidas: preparar, e depois contrair / relaxar em cada repetição.
export interface KegelPhase {
  kind: "ready" | "squeeze" | "relax";
  seconds: number;
  rep: number;
  total: number;
  quick: boolean;
}

const READY_SECONDS = 3;
const LEVELS: Record<KegelLevel, { reps: number; hold: number; quick: number }> = {
  1: { reps: 8, hold: 5, quick: 0 },
  2: { reps: 8, hold: 10, quick: 10 },
  3: { reps: 8, hold: 10, quick: 10 },
};
const QUICK_SECONDS = 1;

export function kegelHold(level: KegelLevel): number {
  return LEVELS[level].hold;
}

export function kegelPhases(level: KegelLevel): KegelPhase[] {
  const { reps, hold, quick } = LEVELS[level];
  const phases: KegelPhase[] = [{ kind: "ready", seconds: READY_SECONDS, rep: 1, total: reps, quick: false }];
  const push = (count: number, seconds: number, isQuick: boolean) => {
    for (let rep = 1; rep <= count; rep++) {
      phases.push({ kind: "squeeze", seconds, rep, total: count, quick: isQuick });
      phases.push({ kind: "relax", seconds, rep, total: count, quick: isQuick });
    }
  };
  push(reps, hold, false);
  push(quick, QUICK_SECONDS, true);
  return phases;
}

export function kegelSeconds(level: KegelLevel): number {
  return kegelPhases(level).reduce((sum, phase) => sum + phase.seconds, 0);
}

export function kegelMinutes(level: KegelLevel): number {
  // Arredonda para cima, mas não por causa de poucos segundos (3 min e 3 s são 3 minutos).
  return Math.ceil((kegelSeconds(level) - 5) / 60);
}

// Em que fase está ao fim de tantos segundos; null quando já acabou.
export function kegelAt(phases: KegelPhase[], elapsed: number): { phase: KegelPhase; into: number } | null {
  let start = 0;
  for (const phase of phases) {
    if (elapsed < start + phase.seconds) return { phase, into: elapsed - start };
    start += phase.seconds;
  }
  return null;
}

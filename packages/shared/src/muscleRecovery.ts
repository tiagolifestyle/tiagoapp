// Recuperação muscular estimada a partir dos treinos concluídos.
// Cada exercício conta para o seu grupo muscular principal (o da biblioteca).
// Músculos grandes recuperam em ~72 h, pequenos em ~48 h; com muitas séries
// no mesmo treino cada fase dura mais 12 h. Depois fica "recuperado" até voltar a ser treinado.

export type MuscleKey =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves";

export type RecoveryState = "fatigued" | "recovering" | "recovered";

export interface RecoverySessionExercise {
  muscle_group: string | null;
  sets: number | null;
}

export interface RecoverySession {
  at: Date | string;
  exercises: RecoverySessionExercise[];
}

export interface MuscleRecovery {
  muscle: MuscleKey;
  trainedAt: Date;
  sets: number;
  state: RecoveryState;
}

// Grupos musculares da biblioteca de exercícios (admin). "Cuerpo completo" não conta.
const GROUP_TO_MUSCLE: Record<string, MuscleKey> = {
  pecho: "chest",
  espalda: "back",
  hombros: "shoulders",
  biceps: "biceps",
  triceps: "triceps",
  antebrazo: "forearms",
  abdominales: "abs",
  cuadriceps: "quads",
  isquiotibiales: "hamstrings",
  gluteos: "glutes",
  gemelos: "calves",
};

const LARGE_MUSCLES = new Set<MuscleKey>(["chest", "back", "quads", "hamstrings", "glutes"]);

const HOURS = 60 * 60 * 1000;
const HIGH_VOLUME_SETS = 10;
const HIGH_VOLUME_EXTRA_HOURS = 12;

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function muscleForGroup(group: string | null | undefined): MuscleKey | null {
  if (!group) return null;
  return GROUP_TO_MUSCLE[normalize(group)] ?? null;
}

export function isLargeMuscle(muscle: MuscleKey): boolean {
  return LARGE_MUSCLES.has(muscle);
}

// Horas em que o músculo deixa de estar "fatigado" e passa a "recuperado".
export function recoveryWindows(muscle: MuscleKey, sets: number): { fatiguedHours: number; recoveringHours: number } {
  const extra = sets > HIGH_VOLUME_SETS ? HIGH_VOLUME_EXTRA_HOURS : 0;
  const fatigued = (isLargeMuscle(muscle) ? 36 : 24) + extra;
  return { fatiguedHours: fatigued, recoveringHours: fatigued * 2 };
}

export function recoveryState(muscle: MuscleKey, sets: number, trainedAt: Date, now: Date): RecoveryState {
  const hours = (now.getTime() - trainedAt.getTime()) / HOURS;
  const { fatiguedHours, recoveringHours } = recoveryWindows(muscle, sets);
  if (hours < fatiguedHours) return "fatigued";
  if (hours < recoveringHours) return "recovering";
  return "recovered";
}

const STATE_ORDER: Record<RecoveryState, number> = { fatigued: 0, recovering: 1, recovered: 2 };

// Último treino de cada músculo e o seu estado agora. Só aparecem músculos já treinados.
export function muscleRecovery(sessions: RecoverySession[], now: Date = new Date()): MuscleRecovery[] {
  const latest = new Map<MuscleKey, { trainedAt: Date; sets: number }>();
  for (const session of sessions) {
    const at = session.at instanceof Date ? session.at : new Date(session.at);
    if (Number.isNaN(at.getTime()) || at.getTime() > now.getTime()) continue;
    const setsByMuscle = new Map<MuscleKey, number>();
    for (const exercise of session.exercises) {
      const muscle = muscleForGroup(exercise.muscle_group);
      if (!muscle) continue;
      setsByMuscle.set(muscle, (setsByMuscle.get(muscle) ?? 0) + Math.max(0, exercise.sets ?? 0));
    }
    for (const [muscle, sets] of setsByMuscle) {
      const current = latest.get(muscle);
      if (!current || at.getTime() > current.trainedAt.getTime()) latest.set(muscle, { trainedAt: at, sets });
    }
  }
  return [...latest.entries()]
    .map(([muscle, { trainedAt, sets }]) => ({
      muscle,
      trainedAt,
      sets,
      state: recoveryState(muscle, sets, trainedAt, now),
    }))
    .sort(
      (a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || b.trainedAt.getTime() - a.trainedAt.getTime()
    );
}

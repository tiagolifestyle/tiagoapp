import type { Exercise, WorkoutExercise } from "./database.types";
import { cardioTotalSeconds, playableCardio, type CardioPart } from "./guidedCardio";
import { muscleForGroup, type MuscleKey } from "./muscleRecovery";
import { parseLoad } from "./strength";

// O que aparece nas imagens de "Partilhar o treino", a partir do dia do plano e dos pesos registados.

type ShareExercise = Pick<WorkoutExercise, "sets" | "reps" | "guided_cardio"> & {
  exercise: Pick<Exercise, "muscle_group" | "has_guided_cardio">;
};

export type ShareGroup = "chest" | "back" | "shoulders" | "biceps" | "triceps" | "forearms" | "abs" | "glutes" | "legs";
export type ShareFigure = "upper" | "lower" | "core" | "full";

export interface ShareCardio {
  minutes: number;
  parts: CardioPart[] | null;
}

export interface WorkoutShareSummary {
  exercises: number;
  sets: number;
  muscles: MuscleKey[]; // do mais trabalhado para o menos
  groups: ShareGroup[] | "upper" | "full"; // mais de 3 grupos: "parte superior" ou "corpo inteiro"
  figure: ShareFigure;
  cardio: ShareCardio | null; // só quando o dia não treina músculos da biblioteca
}

const LEGS = new Set<MuscleKey>(["quads", "hamstrings", "calves"]);
const MAX_GROUPS = 3;

const groupOf = (muscle: MuscleKey): ShareGroup => (LEGS.has(muscle) ? "legs" : (muscle as ShareGroup));

// Minutos da passadeira: os do cardio guiado ou, sem ele, os escritos nas reps ("40 Minutos", "45m").
function cardioOf(item: ShareExercise): ShareCardio | null {
  if (!item.exercise.has_guided_cardio) return null;
  const parts = playableCardio(item.guided_cardio);
  if (parts) return { minutes: Math.round(cardioTotalSeconds(parts) / 60), parts };
  const written = /(\d+)\s*(?:m\b|min)/i.exec(item.reps ?? "");
  return written ? { minutes: Number(written[1]), parts: null } : null;
}

export function workoutShareSummary(items: ShareExercise[]): WorkoutShareSummary {
  const setsByMuscle = new Map<MuscleKey, number>();
  for (const item of items) {
    const muscle = muscleForGroup(item.exercise.muscle_group);
    if (muscle) setsByMuscle.set(muscle, (setsByMuscle.get(muscle) ?? 0) + Math.max(item.sets ?? 1, 1));
  }
  const muscles = [...setsByMuscle.keys()].sort((a, b) => setsByMuscle.get(b)! - setsByMuscle.get(a)!);

  const setsByGroup = new Map<ShareGroup, number>();
  for (const muscle of muscles) {
    setsByGroup.set(groupOf(muscle), (setsByGroup.get(groupOf(muscle)) ?? 0) + setsByMuscle.get(muscle)!);
  }
  const groups = [...setsByGroup.keys()].sort((a, b) => setsByGroup.get(b)! - setsByGroup.get(a)!);

  const lower = groups.includes("legs") || groups.includes("glutes");
  const upper = groups.some((group) => group !== "legs" && group !== "glutes" && group !== "abs");

  return {
    exercises: items.length,
    sets: items.reduce((total, item) => total + (item.sets ?? 0), 0),
    muscles,
    groups: groups.length <= MAX_GROUPS ? groups : lower ? "full" : "upper",
    figure: muscles.length === 0 || (lower && upper) ? "full" : !lower ? "upper" : groups.includes("abs") ? "core" : "lower",
    cardio: muscles.length === 0 ? (items.map(cardioOf).find((cardio) => cardio != null) ?? null) : null,
  };
}

export interface ShareLoadLog {
  exerciseId: string;
  workoutExerciseId: string;
  performedAt: string | Date;
  loads: (string | number | null | undefined)[];
}

export interface PersonalRecord {
  exerciseId: string;
  load: number;
  previous: number;
}

// Recorde pessoal de hoje: o peso de hoje é maior do que todos os registados noutros dias nesse exercício.
// A primeira vez que faz um exercício não é recorde. Se houver vários, fica o que subiu mais quilos.
export function personalRecord(logs: ShareLoadLog[], dayExerciseIds: string[], now: Date = new Date()): PersonalRecord | null {
  const dayOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const today = dayOf(now);

  // Cada alteração grava um registo novo: só conta o último de cada dia (corrigir um engano não dá recorde).
  const latest = new Map<string, { log: ShareLoadLog; at: number; day: number }>();
  for (const log of logs) {
    const date = new Date(log.performedAt);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${log.workoutExerciseId}|${dayOf(date)}`;
    const current = latest.get(key);
    if (!current || date.getTime() >= current.at) latest.set(key, { log, at: date.getTime(), day: dayOf(date) });
  }

  const before = new Map<string, number>();
  const todays = new Map<string, number>();
  for (const { log, day } of latest.values()) {
    const max = Math.max(0, ...log.loads.map((load) => parseLoad(load) ?? 0));
    if (max === 0 || day > today) continue;
    if (day === today && !dayExerciseIds.includes(log.workoutExerciseId)) continue;
    const target = day === today ? todays : before;
    target.set(log.exerciseId, Math.max(target.get(log.exerciseId) ?? 0, max));
  }

  let best: PersonalRecord | null = null;
  for (const [exerciseId, load] of todays) {
    const previous = before.get(exerciseId);
    if (previous == null || load <= previous) continue;
    const gain = load - previous;
    if (!best || gain > best.load - best.previous || (gain === best.load - best.previous && load > best.load)) {
      best = { exerciseId, load, previous };
    }
  }
  return best;
}

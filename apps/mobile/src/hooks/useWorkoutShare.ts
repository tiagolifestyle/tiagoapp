import { useRef, useState } from "react";
import { Platform } from "react-native";
import { useTranslation } from "react-i18next";
import {
  exerciseName,
  personalRecord,
  workoutShareSummary,
  type ClientSex,
  type ShareLoadLog,
  type WorkoutShareSummary,
} from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";
import type { PlanDay } from "@/hooks/useWorkoutPlan";

export interface WorkoutShareData {
  dayName: string;
  summary: WorkoutShareSummary;
  // null enquanto se vai buscar o recorde, o total de treinos e o sexo da ficha.
  extra: { sex: ClientSex; workouts: number | null; record: { name: string; load: number; previous: number } | null } | null;
}

interface LogRow {
  workout_exercise_id: string;
  sets_completed: { load?: string | number | null }[] | null;
  performed_at: string;
  workout_exercise: { exercise_id: string } | null;
}

// Sem rede, a janela abre na mesma ao fim deste tempo, só com o que já está no ecrã.
const MAX_WAIT_MS = 6000;

async function within<T>(work: PromiseLike<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), MAX_WAIT_MS);
  });
  try {
    return await Promise.race([work, limit]);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRecord(clientId: string, day: PlanDay, lastSave: Promise<void>, locale: string) {
  await lastSave.catch(() => undefined);
  const { data } = await supabase
    .from("exercise_logs")
    .select("workout_exercise_id, sets_completed, performed_at, workout_exercise:workout_exercises!inner(exercise_id)")
    .eq("client_id", clientId)
    .in("workout_exercise.exercise_id", [...new Set(day.exercises.map((item) => item.exercise_id))])
    .order("performed_at", { ascending: false })
    .limit(1000);
  const logs: ShareLoadLog[] = ((data ?? []) as unknown as LogRow[]).flatMap((row) =>
    row.workout_exercise
      ? [
          {
            exerciseId: row.workout_exercise.exercise_id,
            workoutExerciseId: row.workout_exercise_id,
            performedAt: row.performed_at,
            loads: (Array.isArray(row.sets_completed) ? row.sets_completed : []).map((set) => set?.load ?? null),
          },
        ]
      : []
  );
  const record = personalRecord(
    logs,
    day.exercises.map((item) => item.id)
  );
  const exercise = record && day.exercises.find((item) => item.exercise_id === record.exerciseId)?.exercise;
  return record && exercise ? { name: exerciseName(exercise, locale), load: record.load, previous: record.previous } : null;
}

async function fetchSex(clientId: string): Promise<ClientSex | null> {
  const { data } = await supabase.from("clients").select("sex").eq("id", clientId).maybeSingle();
  return (data as { sex: ClientSex | null } | null)?.sex ?? null;
}

// Treinos feitos até hoje, com o de hoje (que pode ainda estar a gravar).
async function fetchWorkouts(clientId: string): Promise<number | null> {
  const { count, error } = await supabase
    .from("workout_completions")
    .select("id", { count: "exact", head: true })
    .eq("client_id", clientId)
    .neq("completed_at", new Date().toISOString().slice(0, 10));
  return error || count == null ? null : count + 1;
}

// Dados da janela "Treino concluído!", com as imagens para partilhar.
export function useWorkoutShare(clientId: string | undefined) {
  const { i18n } = useTranslation();
  const [data, setData] = useState<WorkoutShareData | null>(null);
  const request = useRef(0);

  async function open(day: PlanDay, lastSave: Promise<void>) {
    // As imagens são desenhadas pelo navegador.
    if (Platform.OS !== "web" || !clientId || day.exercises.length === 0) return;
    const id = ++request.current;
    const base = { dayName: day.name, summary: workoutShareSummary(day.exercises) };
    setData({ ...base, extra: null });
    const [sex, workouts, record] = await Promise.all([
      within(fetchSex(clientId), null),
      within(fetchWorkouts(clientId), null),
      within(fetchRecord(clientId, day, lastSave, i18n.language), null),
    ]);
    if (request.current === id) setData({ ...base, extra: { sex: sex ?? "male", workouts, record } });
  }

  function close() {
    request.current++;
    setData(null);
  }

  return { data, open, close };
}

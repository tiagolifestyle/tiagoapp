import { useCallback, useEffect, useMemo, useState } from "react";
import { strengthPoints, type StrengthEntry, type StrengthPoint } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

interface LogRow {
  workout_exercise_id: string;
  sets_completed: { load?: string | number | null }[] | null;
  performed_at: string;
  workout_exercise: { exercise_id: string; sets: number | null; reps: string | null } | null;
}

// Evolução de força de cada exercício do plano: os pesos registados em todas as semanas
// (todas as versões do plano e todos os dias em que o exercício aparece).
export function useStrengthHistory(clientId: string | undefined, exerciseIds: string[]) {
  const [rows, setRows] = useState<LogRow[]>([]);
  const idsKey = useMemo(() => [...new Set(exerciseIds)].sort().join(","), [exerciseIds]);

  const load = useCallback(async () => {
    if (!clientId || !idsKey) {
      setRows([]);
      return;
    }
    const { data } = await supabase
      .from("exercise_logs")
      .select(
        "workout_exercise_id, sets_completed, performed_at, workout_exercise:workout_exercises!inner(exercise_id, sets, reps)"
      )
      .eq("client_id", clientId)
      .in("workout_exercise.exercise_id", idsKey.split(","))
      .order("performed_at", { ascending: false })
      .limit(1000);
    setRows((data ?? []) as unknown as LogRow[]);
  }, [clientId, idsKey]);

  useEffect(() => {
    load();
  }, [load]);

  const history = useMemo(() => {
    const entries = new Map<string, (StrengthEntry & { sessionKey: string })[]>();
    for (const row of rows) {
      const exerciseId = row.workout_exercise?.exercise_id;
      if (!exerciseId) continue;
      const list = entries.get(exerciseId) ?? [];
      list.push({
        performedAt: row.performed_at,
        loads: (Array.isArray(row.sets_completed) ? row.sets_completed : []).map((set) => set?.load ?? null),
        sets: row.workout_exercise?.sets ?? null,
        reps: row.workout_exercise?.reps ?? null,
        sessionKey: row.workout_exercise_id,
      });
      entries.set(exerciseId, list);
    }
    const result = new Map<string, StrengthPoint[]>();
    for (const [exerciseId, list] of entries) result.set(exerciseId, strengthPoints(list));
    return result;
  }, [rows]);

  return { history, refresh: load };
}

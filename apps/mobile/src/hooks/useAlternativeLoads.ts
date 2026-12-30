import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { latestFirstLoads, pickAlternativeLoad, type DatedLoad } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

interface LogRow {
  sets_completed: { load?: string | number | null }[] | null;
  performed_at: string;
  workout_exercise: { exercise_id: string } | null;
}

// Peso de cada alternativa (id do exercício → kg). Guardar aqui não mexe nos pesos do plano.
export function useAlternativeLoads(clientId: string | undefined, alternativeIds: string[]) {
  const [fromPlan, setFromPlan] = useState<Map<string, DatedLoad>>(new Map());
  const [own, setOwn] = useState<Map<string, DatedLoad>>(new Map());
  const pendingSave = useRef<PromiseLike<unknown>>(Promise.resolve());
  const idsKey = [...new Set(alternativeIds)].sort().join(",");

  const load = useCallback(async () => {
    if (!clientId || !idsKey) return;
    await pendingSave.current;
    const ids = idsKey.split(",");
    const [logsResult, ownResult] = await Promise.all([
      supabase
        .from("exercise_logs")
        .select("sets_completed, performed_at, workout_exercise:workout_exercises!inner(exercise_id)")
        .eq("client_id", clientId)
        .in("workout_exercise.exercise_id", ids)
        .order("performed_at", { ascending: false })
        .limit(1000),
      supabase.from("alternative_loads").select("exercise_id, load, updated_at").eq("client_id", clientId).in("exercise_id", ids),
    ]);
    if (logsResult.data) {
      setFromPlan(
        latestFirstLoads(
          (logsResult.data as unknown as LogRow[]).flatMap((row) =>
            row.workout_exercise
              ? {
                  exerciseId: row.workout_exercise.exercise_id,
                  performedAt: row.performed_at,
                  firstLoad: Array.isArray(row.sets_completed) ? row.sets_completed[0]?.load : null,
                }
              : []
          )
        )
      );
    }
    if (ownResult.data) {
      setOwn(new Map(ownResult.data.map((row) => [row.exercise_id as string, { load: row.load as string, since: row.updated_at as string }])));
    }
  }, [clientId, idsKey]);

  useEffect(() => {
    load();
  }, [load]);

  const loads = useMemo(() => {
    const result: Record<string, string> = {};
    for (const id of idsKey ? idsKey.split(",") : []) result[id] = pickAlternativeLoad(fromPlan.get(id), own.get(id));
    return result;
  }, [idsKey, fromPlan, own]);

  async function save(exerciseId: string, value: string) {
    if (!clientId) return;
    const trimmed = value.trim();
    setOwn((prev) => new Map(prev).set(exerciseId, { load: trimmed, since: new Date().toISOString() }));
    const request = supabase
      .from("alternative_loads")
      .upsert({ client_id: clientId, exercise_id: exerciseId, load: trimmed }, { onConflict: "client_id,exercise_id" })
      .then(({ error }) => error);
    pendingSave.current = request;
    // Se não gravou, volta a mostrar o peso que está mesmo guardado.
    if (await request) load();
  }

  return { loads, save, refresh: load };
}

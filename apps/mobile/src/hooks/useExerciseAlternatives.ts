import { useEffect, useState } from "react";
import type { Exercise } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// Alternativas (definidas pelo coach na Biblioteca de exercícios) de cada exercício: id do exercício → alternativas.
export function useExerciseAlternatives(exerciseIds: string[]) {
  const [alternatives, setAlternatives] = useState<Map<string, Exercise[]>>(new Map());
  const key = [...new Set(exerciseIds)].sort().join(",");

  useEffect(() => {
    const ids = key ? key.split(",") : [];
    if (ids.length === 0) {
      setAlternatives(new Map());
      return;
    }
    let cancelled = false;
    supabase
      .from("exercise_alternatives")
      .select("exercise_id, order_index, alternative:exercises!exercise_alternatives_alternative_id_fkey(*)")
      .in("exercise_id", ids)
      .order("order_index", { ascending: true })
      .then(({ data }) => {
        if (cancelled) return;
        const map = new Map<string, Exercise[]>();
        for (const row of data ?? []) {
          const alternative = (Array.isArray(row.alternative) ? row.alternative[0] : row.alternative) as Exercise | null;
          if (!alternative) continue;
          const list = map.get(row.exercise_id as string) ?? [];
          list.push(alternative);
          map.set(row.exercise_id as string, list);
        }
        setAlternatives(map);
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return alternatives;
}

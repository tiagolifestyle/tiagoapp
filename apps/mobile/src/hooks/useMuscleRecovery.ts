import { useCallback, useEffect, useMemo, useState } from "react";
import { muscleRecovery, type MuscleRecovery, type RecoverySessionExercise } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";
import type { ActivePlan } from "@/hooks/useWorkoutPlan";

interface CompletionRow {
  completed_at: string;
  created_at: string;
  workout_day_id: string | null;
}

// Dia da semana (0=Domingo) de uma data "AAAA-MM-DD", sem depender do fuso horário.
function weekdayOf(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).getDay();
}

function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

// Recuperação muscular a partir dos treinos concluídos ("Marcar como concluído").
// Cada treino concluído conta com todos os exercícios do dia do plano que foi concluído.
// Treinos concluídos antes desta funcionalidade não guardaram o dia: usa o dia do plano
// atual com o mesmo dia da semana.
export function useMuscleRecovery(clientId: string | undefined, plan: ActivePlan | null) {
  const [completions, setCompletions] = useState<CompletionRow[]>([]);
  const [otherDays, setOtherDays] = useState<Map<string, RecoverySessionExercise[]>>(new Map());
  const [now, setNow] = useState(() => new Date());

  const planDays = useMemo(() => {
    const byId = new Map<string, RecoverySessionExercise[]>();
    const byWeekday = new Map<number, string>();
    for (const day of plan?.days ?? []) {
      byId.set(
        day.id,
        day.exercises.map((item) => ({ muscle_group: item.exercise?.muscle_group ?? null, sets: item.sets }))
      );
      if (day.weekday !== null) byWeekday.set(day.weekday, day.id);
    }
    return { byId, byWeekday };
  }, [plan]);

  const load = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase
      .from("workout_completions")
      .select("completed_at, created_at, workout_day_id")
      .eq("client_id", clientId)
      .order("completed_at", { ascending: false })
      .limit(400);
    const rows = (data ?? []) as CompletionRow[];
    setCompletions(rows);

    // Dias de outras semanas do plano (ou de planos antigos): vai buscar os exercícios.
    const missing = [
      ...new Set(rows.map((row) => row.workout_day_id).filter((id): id is string => !!id && !planDays.byId.has(id))),
    ];
    if (missing.length === 0) {
      setOtherDays(new Map());
      return;
    }
    const { data: days } = await supabase
      .from("workout_days")
      .select("id, exercises:workout_exercises(sets, exercise:exercises(muscle_group))")
      .in("id", missing);
    const map = new Map<string, RecoverySessionExercise[]>();
    for (const day of (days ?? []) as unknown as {
      id: string;
      exercises: { sets: number | null; exercise: { muscle_group: string | null } | null }[] | null;
    }[]) {
      map.set(
        day.id,
        (day.exercises ?? []).map((item) => ({ muscle_group: item.exercise?.muscle_group ?? null, sets: item.sets }))
      );
    }
    setOtherDays(map);
  }, [clientId, planDays]);

  useEffect(() => {
    load();
  }, [load]);

  // As cores mudam com o tempo: atualiza de minuto a minuto.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const muscles: MuscleRecovery[] = useMemo(() => {
    const sessions = completions.map((row) => {
      const dayId = row.workout_day_id ?? planDays.byWeekday.get(weekdayOf(row.completed_at)) ?? null;
      const exercises = dayId ? (planDays.byId.get(dayId) ?? otherDays.get(dayId) ?? []) : [];
      return { at: row.created_at, exercises };
    });
    return muscleRecovery(sessions, now);
  }, [completions, planDays, otherDays, now]);

  // Depois de "Marcar como concluído": pinta logo os músculos, sem esperar pela base de dados.
  function addCompletion(dayId: string) {
    const at = new Date();
    setNow(at);
    setCompletions((prev) => [
      { completed_at: localToday(), created_at: at.toISOString(), workout_day_id: dayId },
      ...prev.filter((row) => row.completed_at !== localToday()),
    ]);
  }

  return { muscles, now, refresh: load, addCompletion };
}

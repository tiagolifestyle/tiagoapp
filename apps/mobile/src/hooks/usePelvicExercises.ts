import { useCallback, useEffect, useState } from "react";
import { todayDate, type PelvicExerciseLog } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

export type KegelLevel = PelvicExerciseLog["level"];

// Exercícios do soalho pélvico: quantos fez hoje e em que nível vai (o último que fez).
export function usePelvicExercises(clientId: string | undefined) {
  const [logs, setLogs] = useState<PelvicExerciseLog[]>([]);

  const refresh = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase
      .from("pelvic_exercise_logs")
      .select("*")
      .eq("client_id", clientId)
      .order("done_on", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) setLogs(data as PelvicExerciseLog[]);
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (level: KegelLevel): Promise<boolean> => {
      if (!clientId) return false;
      const { error } = await supabase.from("pelvic_exercise_logs").insert({ client_id: clientId, done_on: todayDate(), level });
      if (error) return false;
      await refresh();
      return true;
    },
    [clientId, refresh]
  );

  const doneToday = logs.filter((log) => log.done_on === todayDate()).length;
  return { doneToday, lastLevel: logs[0]?.level ?? null, add };
}

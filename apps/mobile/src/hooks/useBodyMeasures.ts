import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ageInYears, todayDate, type BodyMetric, type ClientSex, type ReferencePerson, type ScaleKey } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

export interface BodyEntry {
  measurements?: Record<string, number>;
  scale?: Partial<Record<ScaleKey, number>>;
}

export function useBodyMeasures(clientId: string | undefined) {
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);
  // Sexo e idade da ficha; null enquanto não se sabe (não é o mesmo que estarem por preencher).
  const [person, setPerson] = useState<ReferencePerson | null>(null);
  const isFirstFocus = useRef(true);
  const [isLoaded, setIsLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!clientId) return;
    // As mais recentes primeiro, para nunca faltarem as últimas medidas.
    const { data } = await supabase
      .from("progress_metrics")
      .select("id, recorded_at, created_at, measurements, body_fat_pct, muscle_pct, water_pct, visceral_fat")
      .eq("client_id", clientId)
      .order("recorded_at", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1000);
    if (data) setMetrics(data as BodyMetric[]);
  }, [clientId]);

  const loadPerson = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase.from("clients").select("sex, birth_date").eq("id", clientId).maybeSingle();
    if (!data) return;
    const { sex, birth_date } = data as { sex: ClientSex | null; birth_date: string | null };
    setPerson({ sex, age: birth_date ? ageInYears(birth_date) : null });
  }, [clientId]);

  useEffect(() => {
    if (!clientId) return;
    Promise.all([load(), loadPerson()]).then(() => setIsLoaded(true));
  }, [clientId, load, loadPerson]);

  // Ao voltar do questionário, a barra aparece logo com o sexo e a idade que o cliente preencheu.
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) isFirstFocus.current = false;
      else loadPerson();
    }, [loadPerson])
  );

  async function save({ measurements, scale }: BodyEntry): Promise<boolean> {
    if (!clientId) return false;
    const { error } = await supabase.from("progress_metrics").insert({
      client_id: clientId,
      recorded_at: todayDate(),
      ...(measurements ? { measurements } : {}),
      ...scale,
    });
    if (error) return false;
    await load();
    return true;
  }

  return { metrics, sex: person?.sex ?? "male", person, isLoaded, save };
}

import { useCallback, useEffect, useState } from "react";
import { todayDate, type BodyMetric, type ClientSex, type ScaleKey } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

export interface BodyEntry {
  measurements?: Record<string, number>;
  scale?: Partial<Record<ScaleKey, number>>;
}

export function useBodyMeasures(clientId: string | undefined) {
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);
  const [sex, setSex] = useState<ClientSex>("male");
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

  useEffect(() => {
    if (!clientId) return;
    Promise.all([
      load(),
      supabase
        .from("clients")
        .select("sex")
        .eq("id", clientId)
        .maybeSingle()
        .then(({ data }) => setSex((data as { sex: ClientSex | null } | null)?.sex ?? "male")),
    ]).then(() => setIsLoaded(true));
  }, [clientId, load]);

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

  return { metrics, sex, isLoaded, save };
}

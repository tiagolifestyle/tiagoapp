import { useCallback, useState } from "react";
import { todayDate, type WellbeingCheckin, type WellbeingEnergy, type WellbeingPain, type WellbeingSleep } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

export interface WellbeingInput {
  sleep: WellbeingSleep;
  energy: WellbeingEnergy;
  pain: WellbeingPain;
  leakage: boolean;
}

// "Como estás hoje?": a resposta de hoje e as dos últimos 14 dias.
export function useWellbeing(clientId: string | undefined) {
  const [checkins, setCheckins] = useState<WellbeingCheckin[]>([]);

  const refresh = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase
      .from("wellbeing_checkins")
      .select("*")
      .eq("client_id", clientId)
      .order("checked_on", { ascending: false })
      .limit(14);
    if (data) setCheckins(data as WellbeingCheckin[]);
  }, [clientId]);

  // Uma resposta por dia: responder outra vez muda a de hoje. A cor vem calculada da base de dados.
  async function save(values: WellbeingInput): Promise<WellbeingCheckin | null> {
    if (!clientId) return null;
    const { data, error } = await supabase
      .from("wellbeing_checkins")
      .upsert({ client_id: clientId, checked_on: todayDate(), ...values }, { onConflict: "client_id,checked_on" })
      .select("*")
      .single();
    if (error || !data) return null;
    await refresh();
    return data as WellbeingCheckin;
  }

  const today = checkins.find((checkin) => checkin.checked_on === todayDate()) ?? null;
  return { checkins, today, refresh, save };
}

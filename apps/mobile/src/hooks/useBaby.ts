import { useCallback, useEffect, useState } from "react";
import { todayDate, type Baby, type BabyGrowthLog, type BabyVaccine } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

export interface GrowthInput {
  recorded_at: string;
  weight_kg: number | null;
  length_cm: number | null;
}

export interface VaccineInput {
  name: string;
  due_date: string;
  due_time: string | null;
}

// "O meu bebé": só a própria mãe lê e escreve estes dados (regras na base de dados).
export function useBaby(clientId: string | undefined) {
  const [babies, setBabies] = useState<Baby[]>([]);
  const [growth, setGrowth] = useState<BabyGrowthLog[]>([]);
  const [vaccines, setVaccines] = useState<BabyVaccine[]>([]);

  const load = useCallback(async () => {
    if (!clientId) return;
    const [babiesResult, growthResult, vaccinesResult] = await Promise.all([
      supabase.from("babies").select("*").eq("client_id", clientId),
      supabase
        .from("baby_growth_logs")
        .select("*")
        .eq("client_id", clientId)
        .order("recorded_at", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase.from("baby_vaccines").select("*").eq("client_id", clientId).order("due_date", { ascending: true }),
    ]);
    if (babiesResult.data) setBabies(babiesResult.data as Baby[]);
    if (growthResult.data) setGrowth(growthResult.data as BabyGrowthLog[]);
    if (vaccinesResult.data) setVaccines(vaccinesResult.data as BabyVaccine[]);
  }, [clientId]);

  useEffect(() => {
    load();
  }, [load]);

  // Devolve true quando ficou guardado.
  async function run(request: PromiseLike<{ error: unknown }>): Promise<boolean> {
    const { error } = await request;
    if (error) return false;
    await load();
    return true;
  }

  async function saveName(babyNumber: number, name: string): Promise<boolean> {
    if (!clientId) return false;
    const clean = name.trim();
    return run(
      clean
        ? supabase
            .from("babies")
            .upsert({ client_id: clientId, baby_number: babyNumber, name: clean }, { onConflict: "client_id,baby_number" })
        : supabase.from("babies").delete().eq("client_id", clientId).eq("baby_number", babyNumber)
    );
  }

  async function addGrowth(babyNumber: number, values: GrowthInput): Promise<boolean> {
    if (!clientId) return false;
    return run(supabase.from("baby_growth_logs").insert({ client_id: clientId, baby_number: babyNumber, ...values }));
  }

  async function addVaccine(babyNumber: number, values: VaccineInput): Promise<boolean> {
    if (!clientId) return false;
    return run(supabase.from("baby_vaccines").insert({ client_id: clientId, baby_number: babyNumber, ...values }));
  }

  return {
    babies,
    growth,
    vaccines,
    saveName,
    addGrowth,
    addVaccine,
    removeGrowth: (id: string) => run(supabase.from("baby_growth_logs").delete().eq("id", id)),
    removeVaccine: (id: string) => run(supabase.from("baby_vaccines").delete().eq("id", id)),
    setVaccineDone: (id: string, done: boolean) =>
      run(supabase.from("baby_vaccines").update({ done_at: done ? todayDate() : null }).eq("id", id)),
  };
}

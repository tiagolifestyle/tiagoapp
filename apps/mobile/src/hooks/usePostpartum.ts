import { useCallback, useEffect, useState } from "react";
import type {
  BabySex,
  DeliveryType,
  DiastasisAssessment,
  DiastasisDoming,
  PelvicFloorAssessment,
  PelvicHeaviness,
  PostpartumProfile,
  ScarAssessment,
  ScarPulling,
} from "@tiagolifestyle/shared";
import { todayDate } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

export interface PostpartumProfileInput {
  birth_date: string | null;
  delivery_type: DeliveryType | null;
  gestational_weeks: number | null;
  first_child: boolean | null;
  baby_sex: BabySex | null;
  breastfeeding: boolean | null;
  complications: string | null;
}

export interface PelvicFloorInput {
  stress_incontinence: boolean;
  urgency_incontinence: boolean;
  pelvic_pain: boolean;
  heaviness: PelvicHeaviness | null;
  notes: string | null;
}

export interface DiastasisInput {
  supraumbilical_cm: number | null;
  umbilical_cm: number | null;
  infraumbilical_cm: number | null;
  doming: DiastasisDoming | null;
  notes: string | null;
}

export interface ScarInput {
  pain: number;
  pulling: ScarPulling;
  numbness: boolean;
  red_or_swollen: boolean;
  discharge: boolean;
  notes: string | null;
}

export function usePostpartum(clientId: string | undefined) {
  const [profile, setProfile] = useState<PostpartumProfile | null>(null);
  const [pelvicFloor, setPelvicFloor] = useState<PelvicFloorAssessment[]>([]);
  const [diastasis, setDiastasis] = useState<DiastasisAssessment[]>([]);
  const [scars, setScars] = useState<ScarAssessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);

    const [profileResult, pelvicResult, diastasisResult, scarResult] = await Promise.all([
      supabase.from("postpartum_profiles").select("*").eq("client_id", clientId).maybeSingle(),
      supabase
        .from("pelvic_floor_assessments")
        .select("*")
        .eq("client_id", clientId)
        .order("assessed_at", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("diastasis_assessments")
        .select("*")
        .eq("client_id", clientId)
        .order("assessed_at", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("scar_assessments")
        .select("*")
        .eq("client_id", clientId)
        .order("assessed_at", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

    setLoadFailed([profileResult, pelvicResult, diastasisResult, scarResult].some((result) => result.error != null));
    setProfile((profileResult.data as PostpartumProfile | null) ?? null);
    setPelvicFloor((pelvicResult.data ?? []) as PelvicFloorAssessment[]);
    setDiastasis((diastasisResult.data ?? []) as DiastasisAssessment[]);
    setScars((scarResult.data ?? []) as ScarAssessment[]);
    setIsLoading(false);
  }, [clientId]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveProfile(values: PostpartumProfileInput) {
    if (!clientId) return;
    await supabase.from("postpartum_profiles").upsert({ client_id: clientId, ...values }, { onConflict: "client_id" });
    await load();
  }

  async function addPelvicFloorAssessment(values: PelvicFloorInput) {
    if (!clientId) return;
    await supabase.from("pelvic_floor_assessments").insert({ client_id: clientId, ...values });
    await load();
  }

  async function addDiastasisAssessment(values: DiastasisInput) {
    if (!clientId) return;
    await supabase.from("diastasis_assessments").insert({ client_id: clientId, ...values });
    await load();
  }

  // Devolvem true quando ficou guardado.
  async function addScarAssessment(values: ScarInput): Promise<boolean> {
    if (!clientId) return false;
    const { error } = await supabase.from("scar_assessments").insert({ client_id: clientId, assessed_at: todayDate(), ...values });
    if (error) return false;
    await load();
    return true;
  }

  async function setScarMassageCleared(cleared: boolean): Promise<boolean> {
    if (!clientId) return false;
    const { error } = await supabase
      .from("postpartum_profiles")
      .upsert({ client_id: clientId, scar_massage_cleared: cleared }, { onConflict: "client_id" });
    if (error) return false;
    await load();
    return true;
  }

  return {
    profile,
    pelvicFloor,
    diastasis,
    scars,
    isLoading,
    loadFailed,
    refresh: load,
    saveProfile,
    addPelvicFloorAssessment,
    addDiastasisAssessment,
    addScarAssessment,
    setScarMassageCleared,
  };
}

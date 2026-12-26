"use client";

import { useEffect, useState } from "react";
import {
  addDaysToDate,
  daysBetweenDates,
  scarNeedsDoctor,
  todayDate,
  type BabySex,
  type DeliveryType,
  type DiastasisAssessment,
  type DiastasisDoming,
  type PelvicExerciseLog,
  type PelvicFloorAssessment,
  type PelvicHeaviness,
  type PostpartumProfile,
  type ScarAssessment,
  type ScarPulling,
  type WellbeingCheckin,
  type WellbeingEnergy,
  type WellbeingLevel,
  type WellbeingPain,
  type WellbeingSleep,
} from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { Card } from "@/components/Card";
import { RunClearanceCard } from "./RunClearance";

const SUB_TABS = [
  { key: "birth", label: "Parto" },
  { key: "pelvicFloor", label: "Soalho Pélvico" },
  { key: "diastasis", label: "Diástase" },
  { key: "scar", label: "Cicatriz" },
  { key: "wellbeing", label: "Como está" },
] as const;

type SubTabKey = (typeof SUB_TABS)[number]["key"];

const DELIVERY_LABELS: Record<DeliveryType, string> = {
  vaginal: "Normal",
  cesarean: "Cesariana",
};

const BABY_SEX_LABELS: Record<BabySex, string> = {
  boy: "Menino",
  girl: "Menina",
  twins: "Gémeos",
};

const PULLING_LABELS: Record<ScarPulling, string> = { none: "Não", little: "Pouco", a_lot: "Muito" };
const HEAVINESS_LABELS: Record<PelvicHeaviness, string> = { no: "Não", sometimes: "Às vezes", yes: "Sim" };
const DOMING_LABELS: Record<DiastasisDoming, string> = { no: "Não", little: "Um pouco", a_lot: "Muito" };
const SLEEP_LABELS: Record<WellbeingSleep, string> = { bad: "Mal", ok: "Assim", good: "Bem" };
const ENERGY_LABELS: Record<WellbeingEnergy, string> = { low: "Baixa", medium: "Média", high: "Alta" };
const PAIN_LABELS: Record<WellbeingPain, string> = { none: "Não", little: "Pouca", a_lot: "Muita" };
const LEVEL_LABELS: Record<WellbeingLevel, string> = {
  green: "🟢 Treina normal",
  yellow: "🟡 Treina mais leve",
  red: "🔴 Descansa",
};

const RECOVERY_PHASES = [
  { maxWeeks: 6, title: "Recuperação inicial", range: "0-6 semanas" },
  { maxWeeks: 12, title: "Reintrodução gradual", range: "7-12 semanas" },
  { maxWeeks: 24, title: "Construção de força", range: "3-6 meses" },
  { maxWeeks: Infinity, title: "Retorno pleno", range: "6+ meses" },
] as const;

function getRecoveryPhase(weeksPostpartum: number) {
  return RECOVERY_PHASES.find((phase) => weeksPostpartum <= phase.maxWeeks) ?? RECOVERY_PHASES[RECOVERY_PHASES.length - 1];
}

function yesNo(value: boolean | null) {
  if (value == null) return "—";
  return value ? "Sim" : "Não";
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2.5 last:border-b-0">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

type TriState = "" | "yes" | "no";

function triStateToValue(value: TriState): boolean | null {
  if (value === "yes") return true;
  if (value === "no") return false;
  return null;
}

function valueToTriState(value: boolean | null): TriState {
  if (value === true) return "yes";
  if (value === false) return "no";
  return "";
}

function FunctionalSelect({ label, value, onChange }: { label: string; value: TriState; onChange: (value: TriState) => void }) {
  return (
    <div className="flex flex-1 flex-col gap-2">
      <label className="text-sm font-medium text-muted">{label}</label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as TriState)}
        className="rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-sm text-foreground outline-none focus:border-accent"
      >
        <option value="">Não avaliado</option>
        <option value="yes">Sim</option>
        <option value="no">Não</option>
      </select>
    </div>
  );
}

export function PostpartumTab({ clientId }: { clientId: string }) {
  const [subTab, setSubTab] = useState<SubTabKey>("birth");
  const [profile, setProfile] = useState<PostpartumProfile | null>(null);
  const [pelvicFloor, setPelvicFloor] = useState<PelvicFloorAssessment[]>([]);
  const [diastasis, setDiastasis] = useState<DiastasisAssessment[]>([]);
  const [scars, setScars] = useState<ScarAssessment[]>([]);
  const [checkins, setCheckins] = useState<WellbeingCheckin[]>([]);
  const [exerciseLogs, setExerciseLogs] = useState<PelvicExerciseLog[]>([]);

  const [supraFunctional, setSupraFunctional] = useState<TriState>("");
  const [umbilicalFunctional, setUmbilicalFunctional] = useState<TriState>("");
  const [infraFunctional, setInfraFunctional] = useState<TriState>("");
  const [savingFunctional, setSavingFunctional] = useState(false);

  const weeksPostpartum = profile?.birth_date
    ? Math.floor((Date.now() - new Date(profile.birth_date).getTime()) / (7 * 24 * 60 * 60 * 1000))
    : null;
  const recoveryPhase = weeksPostpartum != null && weeksPostpartum >= 0 ? getRecoveryPhase(weeksPostpartum) : null;

  const latestPelvicFloor = pelvicFloor[0] ?? null;
  const latestDoming = diastasis.find((entry) => entry.doming)?.doming ?? null;
  const latestScar = scars[0] ?? null;
  const latestCheckin = checkins[0] ?? null;
  const alerts: string[] = [];
  if (latestCheckin?.level === "red" && daysBetweenDates(latestCheckin.checked_on, todayDate()) <= 1) {
    alerts.push(`Respondeu 🔴 em "Como estás hoje?" (${latestCheckin.checked_on}).`);
  }
  if (latestScar && scarNeedsDoctor(latestScar)) {
    alerts.push("Cicatriz vermelha, inchada ou a deitar líquido no último registo. A app disse-lhe para mostrar ao médico e não treinar.");
  }
  if (latestPelvicFloor?.heaviness === "sometimes" || latestPelvicFloor?.heaviness === "yes") {
    alerts.push(
      `Peso ou "bola" na vagina: ${HEAVINESS_LABELS[latestPelvicFloor.heaviness].toLowerCase()}. A app disse-lhe para evitar saltos e cargas pesadas e falar com uma fisioterapeuta pélvica.`
    );
  }
  if (latestDoming === "a_lot") alerts.push('A barriga faz muito "bico" no último registo da diástase.');
  if (latestPelvicFloor?.stress_incontinence) alerts.push("Perda de urina ao esforço reportada na última avaliação do soalho pélvico.");
  if (latestPelvicFloor?.urgency_incontinence) alerts.push("Urgência urinária reportada na última avaliação do soalho pélvico.");
  if (latestPelvicFloor?.pelvic_pain) alerts.push("Dor pélvica reportada na última avaliação do soalho pélvico.");
  if (profile?.supraumbilical_functional === false) alerts.push("Diástase supraumbilical ainda não está funcional.");
  if (profile?.umbilical_functional === false) alerts.push("Diástase umbilical ainda não está funcional.");
  if (profile?.infraumbilical_functional === false) alerts.push("Diástase infraumbilical ainda não está funcional.");

  useEffect(() => {
    if (!profile) return;
    setSupraFunctional(valueToTriState(profile.supraumbilical_functional));
    setUmbilicalFunctional(valueToTriState(profile.umbilical_functional));
    setInfraFunctional(valueToTriState(profile.infraumbilical_functional));
  }, [profile]);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

    supabase
      .from("postpartum_profiles")
      .select("*")
      .eq("client_id", clientId)
      .maybeSingle()
      .then(({ data }) => setProfile((data as PostpartumProfile | null) ?? null));

    supabase
      .from("pelvic_floor_assessments")
      .select("*")
      .eq("client_id", clientId)
      .order("assessed_at", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => setPelvicFloor((data ?? []) as PelvicFloorAssessment[]));

    supabase
      .from("diastasis_assessments")
      .select("*")
      .eq("client_id", clientId)
      .order("assessed_at", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => setDiastasis((data ?? []) as DiastasisAssessment[]));

    supabase
      .from("scar_assessments")
      .select("*")
      .eq("client_id", clientId)
      .order("assessed_at", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => setScars((data ?? []) as ScarAssessment[]));

    supabase
      .from("wellbeing_checkins")
      .select("*")
      .eq("client_id", clientId)
      .order("checked_on", { ascending: false })
      .limit(60)
      .then(({ data }) => setCheckins((data ?? []) as WellbeingCheckin[]));

    supabase
      .from("pelvic_exercise_logs")
      .select("*")
      .eq("client_id", clientId)
      .gte("done_on", addDaysToDate(todayDate(), -6))
      .order("created_at", { ascending: false })
      .then(({ data }) => setExerciseLogs((data ?? []) as PelvicExerciseLog[]));
  }, [clientId]);

  async function handleSaveFunctional() {
    setSavingFunctional(true);
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("postpartum_profiles")
      .upsert(
        {
          client_id: clientId,
          supraumbilical_functional: triStateToValue(supraFunctional),
          umbilical_functional: triStateToValue(umbilicalFunctional),
          infraumbilical_functional: triStateToValue(infraFunctional),
        },
        { onConflict: "client_id" }
      )
      .select("*")
      .single();
    setProfile((data as PostpartumProfile | null) ?? null);
    setSavingFunctional(false);
  }

  return (
    <div className="flex flex-col gap-4">
      {recoveryPhase && weeksPostpartum != null && (
        <div className="flex flex-col gap-1 rounded-2xl border border-accent bg-surface-elevated px-5 py-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-accent">
            Fase de recuperação · {weeksPostpartum} semanas pós-parto
          </span>
          <span className="text-sm font-medium text-foreground">
            {recoveryPhase.title} · {recoveryPhase.range}
          </span>
        </div>
      )}

      <RunClearanceCard clientId={clientId} />

      {alerts.length > 0 && (
        <div className="flex flex-col gap-2 rounded-2xl border border-danger bg-danger/10 px-5 py-4">
          <p className="text-sm font-semibold text-danger">⚠️ Sinais a validar (só visível para ti)</p>
          <ul className="flex flex-col gap-1">
            {alerts.map((alert) => (
              <li key={alert} className="text-sm text-foreground">
                • {alert}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted">Recomenda-se avaliar com atenção antes de avançar com exercícios de impacto ou core intenso.</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSubTab(tab.key)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              subTab === tab.key ? "border-accent text-accent" : "border-border text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "birth" && (
        <Card className="max-w-xl p-0">
          <div className="px-6 py-1">
            <Field label="Data do parto" value={profile?.birth_date ?? "—"} />
            <Field label="Tipo de parto" value={profile?.delivery_type ? DELIVERY_LABELS[profile.delivery_type] : "—"} />
            <Field label="Semanas de gestação" value={profile?.gestational_weeks != null ? String(profile.gestational_weeks) : "—"} />
            <Field label="Primeiro filho" value={yesNo(profile?.first_child ?? null)} />
            <Field label="Sexo do bebé" value={profile?.baby_sex ? BABY_SEX_LABELS[profile.baby_sex] : "—"} />
            <Field label="Em lactância" value={yesNo(profile?.breastfeeding ?? null)} />
            <Field label="Complicações" value={profile?.complications ?? "—"} />
          </div>
          {!profile && <p className="px-6 py-4 text-sm text-muted">O cliente ainda não preencheu os dados do parto.</p>}
        </Card>
      )}

      {subTab === "pelvicFloor" && (
        <Card className="max-w-xl p-0">
          <div className="px-6 py-1">
            <Field
              label="Exercícios do soalho pélvico, últimos 7 dias"
              value={exerciseLogs.length > 0 ? `${exerciseLogs.length} · nível ${exerciseLogs[0].level}` : "Nenhum"}
            />
          </div>
        </Card>
      )}

      {subTab === "pelvicFloor" && (
        <Card className="divide-y divide-border p-0">
          {pelvicFloor.length === 0 && <p className="px-6 py-6 text-sm text-muted">Sem avaliações ainda.</p>}
          {pelvicFloor.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-1 px-6 py-3 text-sm">
              <span className="text-muted">{entry.assessed_at}</span>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <span className="text-foreground">Perda de urina ao esforço: <span className="font-medium">{yesNo(entry.stress_incontinence)}</span></span>
                <span className="text-foreground">Urgência urinária: <span className="font-medium">{yesNo(entry.urgency_incontinence)}</span></span>
                <span className="text-foreground">Dor pélvica: <span className="font-medium">{yesNo(entry.pelvic_pain)}</span></span>
                {entry.heaviness && (
                  <span className="text-foreground">Peso ou &quot;bola&quot; na vagina: <span className="font-medium">{HEAVINESS_LABELS[entry.heaviness]}</span></span>
                )}
              </div>
              {entry.notes && <span className="text-muted">{entry.notes}</span>}
            </div>
          ))}
        </Card>
      )}

      {subTab === "diastasis" && (
        <>
          <Card className="max-w-xl gap-4">
            <p className="text-sm font-medium text-foreground">Funcional?</p>
            <div className="flex flex-wrap gap-4">
              <FunctionalSelect label="Separação supraumbilical" value={supraFunctional} onChange={setSupraFunctional} />
              <FunctionalSelect label="Separação umbilical" value={umbilicalFunctional} onChange={setUmbilicalFunctional} />
              <FunctionalSelect label="Separação infraumbilical" value={infraFunctional} onChange={setInfraFunctional} />
            </div>
            <button
              onClick={handleSaveFunctional}
              disabled={savingFunctional}
              className="self-start rounded-2xl bg-accent px-6 py-2.5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
            >
              {savingFunctional ? "A guardar…" : "Guardar"}
            </button>
          </Card>

          <Card className="divide-y divide-border p-0">
            {diastasis.length === 0 && <p className="px-6 py-6 text-sm text-muted">Sem avaliações ainda.</p>}
          {diastasis.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-1 px-6 py-3 text-sm">
              <span className="text-muted">{entry.assessed_at}</span>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                {entry.supraumbilical_cm != null && (
                  <span className="text-foreground">Supraumbilical: <span className="font-medium">{entry.supraumbilical_cm} cm</span></span>
                )}
                {entry.umbilical_cm != null && (
                  <span className="text-foreground">Umbilical: <span className="font-medium">{entry.umbilical_cm} cm</span></span>
                )}
                {entry.infraumbilical_cm != null && (
                  <span className="text-foreground">Infraumbilical: <span className="font-medium">{entry.infraumbilical_cm} cm</span></span>
                )}
                {entry.doming && (
                  <span className="text-foreground">Faz bico: <span className="font-medium">{DOMING_LABELS[entry.doming]}</span></span>
                )}
              </div>
              {entry.notes && <span className="text-muted">{entry.notes}</span>}
            </div>
          ))}
          </Card>
        </>
      )}

      {subTab === "scar" && (
        <>
          <Card className="max-w-xl p-0">
            <div className="px-6 py-1">
              <Field label="Médico autorizou a massagem" value={yesNo(profile?.scar_massage_cleared ?? null)} />
            </div>
          </Card>
          <Card className="divide-y divide-border p-0">
            {scars.length === 0 && <p className="px-6 py-6 text-sm text-muted">Sem registos ainda.</p>}
            {scars.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-1 px-6 py-3 text-sm">
                <span className="text-muted">
                  {entry.assessed_at}
                  {scarNeedsDoctor(entry) && <span className="ml-2 font-semibold text-danger">⚠️ Sinal de alerta</span>}
                </span>
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <span className="text-foreground">Dor: <span className="font-medium">{entry.pain}/10</span></span>
                  <span className="text-foreground">Repuxa: <span className="font-medium">{PULLING_LABELS[entry.pulling]}</span></span>
                  <span className="text-foreground">Dormente: <span className="font-medium">{yesNo(entry.numbness)}</span></span>
                  <span className="text-foreground">Vermelha ou inchada: <span className="font-medium">{yesNo(entry.red_or_swollen)}</span></span>
                  <span className="text-foreground">Deita líquido: <span className="font-medium">{yesNo(entry.discharge)}</span></span>
                </div>
                {entry.notes && <span className="text-muted">{entry.notes}</span>}
              </div>
            ))}
          </Card>
        </>
      )}

      {subTab === "wellbeing" && (
        <Card className="divide-y divide-border p-0">
          {checkins.length === 0 && <p className="px-6 py-6 text-sm text-muted">Ainda não respondeu a &quot;Como estás hoje?&quot;.</p>}
          {checkins.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-1 px-6 py-3 text-sm">
              <span className="text-muted">
                {entry.checked_on} · <span className="font-semibold text-foreground">{LEVEL_LABELS[entry.level]}</span>
              </span>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <span className="text-foreground">Dormiu: <span className="font-medium">{SLEEP_LABELS[entry.sleep]}</span></span>
                <span className="text-foreground">Energia: <span className="font-medium">{ENERGY_LABELS[entry.energy]}</span></span>
                <span className="text-foreground">Dor: <span className="font-medium">{PAIN_LABELS[entry.pain]}</span></span>
                <span className="text-foreground">Perdas de urina: <span className="font-medium">{yesNo(entry.leakage)}</span></span>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

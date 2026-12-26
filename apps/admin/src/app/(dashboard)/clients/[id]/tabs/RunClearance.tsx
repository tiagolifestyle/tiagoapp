"use client";

import { useEffect, useState } from "react";
import {
  RUN_TESTS,
  isRunSymptom,
  runClearance,
  runTestsFrom,
  todayDate,
  type DiastasisAssessment,
  type PelvicFloorAssessment,
  type RunClearance,
  type RunReadinessTest,
  type RunReason,
  type RunTestAnswer,
  type RunTestKey,
  type RunTestSymptom,
  type ScarAssessment,
} from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export const RUN_TEST_LABELS: Record<RunTestKey, string> = {
  walk: "Caminhar 30 minutos",
  balance: "Equilíbrio 10 segundos em cada perna",
  squat: "10 agachamentos em cada perna",
  jog: "Correr no sítio 1 minuto",
  bounds: "10 saltos para a frente",
  hops: "10 saltos em cada perna",
  strides: "10 passadas de corrida em cada perna",
};

const SYMPTOM_LABELS: Record<RunTestSymptom, string> = { leak: "Perdas", heaviness: "Peso", pain: "Dor" };

const LEVELS: Record<RunClearance["level"], { icon: string; title: string; box: string }> = {
  green: { icon: "🟢", title: "Já pode começar a correr, aos poucos", box: "border-success/60 bg-success/10" },
  yellow: { icon: "🟡", title: "Está quase: ainda não pode correr nem saltar", box: "border-accent/60 bg-accent/10" },
  red: { icon: "🔴", title: "Ainda não pode correr nem saltar", box: "border-danger/60 bg-danger/10" },
  untested: { icon: "⚪", title: "Ainda não fez os testes", box: "border-border bg-surface" },
  early: { icon: "⚪", title: "Ainda é cedo para correr ou saltar", box: "border-border bg-surface" },
};

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function shortDate(date: string) {
  const [, month, day] = date.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

function reasonLabel(reason: RunReason): string {
  switch (reason.kind) {
    case "test":
      return `${SYMPTOM_LABELS[reason.symptom]} em "${RUN_TEST_LABELS[reason.test]}"`;
    case "heaviness":
      return `Peso ou "bola" na vagina: ${reason.value === "yes" ? "sim" : "às vezes"} (${shortDate(reason.date)})`;
    case "stress":
      return `Perda de urina ao esforço (${shortDate(reason.date)})`;
    case "urgency":
      return `Urgência urinária (${shortDate(reason.date)})`;
    case "pelvicPain":
      return `Dor pélvica (${shortDate(reason.date)})`;
    case "scar":
      return `Cicatriz com sinal de alerta (${shortDate(reason.date)})`;
    case "doming":
      return `A barriga faz muito bico (${shortDate(reason.date)})`;
  }
}

function answerLabel(answer: RunTestAnswer | null): string {
  if (answer === "ok") return "✅";
  if (answer === "cant") return "🟡 não conseguiu";
  if (isRunSymptom(answer)) return `🔴 ${SYMPTOM_LABELS[answer].toLowerCase()}`;
  return "não fez";
}

interface RunData {
  clearance: RunClearance;
  birthDate: string;
  tests: RunReadinessTest[];
}

// null enquanto carrega e em quem não tem a data do parto preenchida.
export function useRunClearance(clientId: string): RunData | null {
  const [data, setData] = useState<RunData | null>(null);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    const supabase = createBrowserSupabaseClient();
    const history = (table: string) =>
      supabase.from(table).select("*").eq("client_id", clientId).order("assessed_at", { ascending: false }).order("created_at", { ascending: false });

    async function load() {
      const { data: profile } = await supabase.from("postpartum_profiles").select("birth_date").eq("client_id", clientId).maybeSingle();
      const birthDate = (profile?.birth_date as string | null | undefined) ?? null;
      if (!birthDate) return;
      const [testsResult, pelvicResult, diastasisResult, scarResult] = await Promise.all([
        supabase
          .from("run_readiness_tests")
          .select("*")
          .eq("client_id", clientId)
          .order("tested_on", { ascending: false })
          .order("created_at", { ascending: false }),
        history("pelvic_floor_assessments"),
        history("diastasis_assessments"),
        history("scar_assessments"),
      ]);
      // Sem todos os dados não se diz se pode ou não correr.
      if (cancelled || testsResult.error || pelvicResult.error || diastasisResult.error || scarResult.error) return;
      const tests = testsResult.data as RunReadinessTest[];
      const clearance = runClearance({
        birthDate,
        today: todayDate(),
        tests,
        pelvicFloor: pelvicResult.data as PelvicFloorAssessment[],
        diastasis: diastasisResult.data as DiastasisAssessment[],
        scars: scarResult.data as ScarAssessment[],
      });
      if (clearance) setData({ clearance, birthDate, tests });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return data;
}

function detail({ clearance, birthDate }: RunData): string | null {
  if (clearance.level === "green") return "7 de 7 testes sem sintomas. Soalho pélvico, diástase e cicatriz sem alertas.";
  if (clearance.level === "early") return `Os testes só se fazem a partir das 12 semanas: ${shortDate(runTestsFrom(birthDate))}.`;
  if (clearance.level === "untested") return 'Conta como "ainda não" até ela responder.';
  if (clearance.level === "yellow" && clearance.failed > 0) {
    return `Não conseguiu ${clearance.failed} ${clearance.failed === 1 ? "teste" : "testes"}. A app disse-lhe para repetir daqui a 2 semanas.`;
  }
  return null;
}

// Pós-parto da ficha: a resposta, o motivo e os 7 testes.
export function RunClearanceCard({ clientId }: { clientId: string }) {
  const data = useRunClearance(clientId);
  if (!data) return null;
  const { clearance, tests } = data;
  const { test, reasons } = clearance;
  const level = LEVELS[clearance.level];
  const text = detail(data);
  const older = test ? tests.slice(tests.indexOf(test) + 1, tests.indexOf(test) + 5) : [];

  return (
    <div className={`flex flex-col gap-2 rounded-2xl border px-5 py-4 ${level.box}`}>
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted">
        <span>Pode correr?</span>
        {test && <span>{shortDate(test.tested_on)}</span>}
      </div>
      <p className="text-lg font-bold text-foreground">
        {level.icon} {level.title}
      </p>
      {text && <p className="text-sm text-muted">{text}</p>}
      {reasons.length > 0 && (
        <ul className="flex flex-col gap-1">
          {reasons.map((reason) => (
            <li key={reasonLabel(reason)} className="text-sm text-foreground">
              • {reasonLabel(reason)}
            </li>
          ))}
        </ul>
      )}
      {test && (
        <div className="mt-1 grid gap-x-8 gap-y-1 border-t border-border pt-3 text-sm sm:grid-cols-2">
          {RUN_TESTS.map((key) => (
            <div key={key} className="flex justify-between gap-3">
              <span className="text-muted">{RUN_TEST_LABELS[key]}</span>
              <span className="whitespace-nowrap font-medium text-foreground">{answerLabel(test[key])}</span>
            </div>
          ))}
        </div>
      )}
      {older.length > 0 && (
        <p className="text-xs text-muted">
          Antes: {older.map((entry) => `${LEVELS[entry.result].icon} ${shortDate(entry.tested_on)}`).join(" · ")}
        </p>
      )}
    </div>
  );
}

// Treino da ficha: o mesmo resultado numa linha, só em quem tem a data do parto preenchida.
export function RunClearanceStrip({ clientId, onOpen }: { clientId: string; onOpen: () => void }) {
  const data = useRunClearance(clientId);
  if (!data) return null;
  const { clearance } = data;
  const level = LEVELS[clearance.level];
  const extra =
    clearance.reasons.length > 0
      ? reasonLabel(clearance.reasons[0])
      : clearance.test && clearance.level === "green"
        ? shortDate(clearance.test.tested_on)
        : null;

  return (
    <div className={`flex items-center justify-between gap-4 rounded-2xl border px-5 py-3 text-sm ${level.box}`}>
      <span className="text-foreground">
        {level.icon} <span className="font-semibold">Pós-parto:</span> {level.title.charAt(0).toLowerCase() + level.title.slice(1)}
        {extra && <span className="text-muted"> · {extra}</span>}
      </span>
      <button onClick={onOpen} className="whitespace-nowrap font-semibold text-accent hover:opacity-80">
        Ver testes ›
      </button>
    </div>
  );
}

// "Pronta para correr?": a mesma conta na app da mãe e na ficha do admin. É um conselho; não bloqueia nenhum treino.
import type {
  DiastasisAssessment,
  PelvicFloorAssessment,
  RunReadinessTest,
  RunTestAnswer,
  RunTestKey,
  RunTestResult,
  RunTestSymptom,
  ScarAssessment,
} from "./database.types";
import { addDaysToDate, daysBetweenDates, scarNeedsDoctor } from "./postpartum";

export const RUN_TESTS: RunTestKey[] = ["walk", "balance", "squat", "jog", "bounds", "hops", "strides"];
export const RUN_MIN_WEEKS = 12;
export const RUN_RETRY_DAYS = 14;

export type RunAnswers = Partial<Record<RunTestKey, RunTestAnswer | null>>;

export function isRunSymptom(answer: RunTestAnswer | null | undefined): answer is RunTestSymptom {
  return answer === "leak" || answer === "heaviness" || answer === "pain";
}

// null enquanto faltarem respostas (sentir algo chega para saber o resultado: não se fazem os que faltam).
export function runTestResult(answers: RunAnswers): RunTestResult | null {
  const values = RUN_TESTS.map((test) => answers[test] ?? null);
  if (values.some(isRunSymptom)) return "red";
  if (values.some((value) => value == null)) return null;
  return values.includes("cant") ? "yellow" : "green";
}

// Primeiro dia em que a mãe pode fazer os testes.
export function runTestsFrom(birthDate: string): string {
  return addDaysToDate(birthDate, RUN_MIN_WEEKS * 7);
}

export type RunReason =
  | { kind: "test"; test: RunTestKey; symptom: RunTestSymptom }
  | { kind: "heaviness"; value: "sometimes" | "yes"; date: string }
  | { kind: "stress" | "urgency" | "pelvicPain" | "scar" | "doming"; date: string };

export interface RunClearance {
  // early: menos de 12 semanas; untested: já pode fazer os testes, mas ainda não os fez
  level: "early" | "untested" | RunTestResult;
  reasons: RunReason[];
  test: RunReadinessTest | null;
  passed: number;
  failed: number;
}

// As listas vêm da mais recente para a mais antiga. O último registo de cada ponto conta até a mãe o atualizar.
// O que foi registado antes do parto (de outra gravidez) não conta.
export function runClearance({
  birthDate,
  today,
  tests,
  pelvicFloor,
  diastasis,
  scars,
}: {
  birthDate: string | null | undefined;
  today: string;
  tests: RunReadinessTest[];
  pelvicFloor: PelvicFloorAssessment[];
  diastasis: DiastasisAssessment[];
  scars: ScarAssessment[];
}): RunClearance | null {
  if (!birthDate || daysBetweenDates(birthDate, today) < 0) return null;
  const sinceBirth = (date: string) => daysBetweenDates(birthDate, date) >= 0;

  const test = tests.find((entry) => sinceBirth(entry.tested_on)) ?? null;
  const pelvic = pelvicFloor.find((entry) => sinceBirth(entry.assessed_at));
  const belly = diastasis.find((entry) => entry.doming != null && sinceBirth(entry.assessed_at));
  const scar = scars.find((entry) => sinceBirth(entry.assessed_at));

  const reasons: RunReason[] = [];
  for (const key of test ? RUN_TESTS : []) {
    const answer = test?.[key];
    if (isRunSymptom(answer)) reasons.push({ kind: "test", test: key, symptom: answer });
  }
  if (pelvic) {
    const date = pelvic.assessed_at;
    if (pelvic.heaviness === "sometimes" || pelvic.heaviness === "yes") reasons.push({ kind: "heaviness", value: pelvic.heaviness, date });
    if (pelvic.stress_incontinence) reasons.push({ kind: "stress", date });
    if (pelvic.urgency_incontinence) reasons.push({ kind: "urgency", date });
    if (pelvic.pelvic_pain) reasons.push({ kind: "pelvicPain", date });
  }
  if (scar && scarNeedsDoctor(scar)) reasons.push({ kind: "scar", date: scar.assessed_at });
  const stop = reasons.length > 0;
  if (belly?.doming === "a_lot") reasons.push({ kind: "doming", date: belly.assessed_at });

  const answers = test ? RUN_TESTS.map((key) => test[key]) : [];
  const level: RunClearance["level"] =
    daysBetweenDates(today, runTestsFrom(birthDate)) > 0
      ? "early"
      : stop
        ? "red"
        : !test
          ? "untested"
          : test.result === "green" && belly?.doming === "a_lot"
            ? "yellow"
            : test.result;

  return {
    level,
    reasons,
    test,
    passed: answers.filter((answer) => answer === "ok").length,
    failed: answers.filter((answer) => answer === "cant").length,
  };
}

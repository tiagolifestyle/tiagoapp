// Evolução de força de um exercício, a partir dos pesos registados pelo cliente.
// As repetições vêm do plano (o cliente só regista o peso de cada série).
// Cada ponto é uma semana (segunda a domingo) com a melhor série dessa semana.

export interface StrengthEntry {
  performedAt: string | Date;
  // Registo do peso de cada série (ex.: ["32.5", "32,5", ""]).
  loads: (string | number | null | undefined)[];
  sets: number | null;
  reps: string | null;
}

export interface StrengthSet {
  load: number;
  reps: number | null;
  oneRm: number | null;
}

export interface StrengthPoint {
  weekStart: Date;
  date: Date; // dia do treino com a melhor série da semana
  best: StrengthSet; // melhor série pela força estimada (ou pelo peso, sem repetições)
  maxLoad: number;
}

export type StrengthMetric = "oneRm" | "load";

const MAX_LOAD_KG = 500;
const DAY_MS = 86_400_000;

export function parseLoad(value: string | number | null | undefined): number | null {
  if (value == null) return null;
  const parsed = typeof value === "number" ? value : Number(String(value).trim().replace(",", "."));
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > MAX_LOAD_KG) return null;
  return parsed;
}

// Repetições de cada série a partir do texto do plano:
// "8" → todas 8; "9-9-8" com 3 séries → 9, 9, 8; um intervalo ("8-10", "6-8") → o mínimo.
export function repsPerSet(sets: number | null, reps: string | null): (number | null)[] {
  const count = Math.max(sets ?? 0, 0);
  const tokens = (reps ?? "").match(/\d+/g)?.map(Number).filter((n) => n > 0 && n <= 100) ?? [];
  if (count === 0) return [];
  if (tokens.length === 0) return Array.from({ length: count }, () => null);
  if (tokens.length === 1) return Array.from({ length: count }, () => tokens[0]);
  const isRange = tokens.length === 2 && tokens[0] < tokens[1];
  if (tokens.length === count && !isRange) return tokens;
  const low = Math.min(...tokens);
  return Array.from({ length: count }, () => low);
}

// Fórmula de Epley: peso estimado para 1 repetição.
export function estimateOneRm(load: number, reps: number | null): number | null {
  if (reps == null || reps < 1) return null;
  if (reps === 1) return load;
  return load * (1 + reps / 30);
}

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  const offset = (day.getDay() + 6) % 7; // segunda = 0
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - offset);
}

function setsOf(entry: StrengthEntry): StrengthSet[] {
  const reps = repsPerSet(entry.sets, entry.reps);
  const result: StrengthSet[] = [];
  entry.loads.forEach((raw, index) => {
    const load = parseLoad(raw);
    if (load == null) return;
    const setReps = reps[index] ?? reps[reps.length - 1] ?? null;
    result.push({ load, reps: setReps, oneRm: estimateOneRm(load, setReps) });
  });
  return result;
}

function betterSet(a: StrengthSet, b: StrengthSet): StrengthSet {
  if (a.oneRm != null && b.oneRm != null) return b.oneRm > a.oneRm ? b : a;
  if (a.oneRm == null && b.oneRm != null) return b;
  if (a.oneRm != null && b.oneRm == null) return a;
  return b.load > a.load ? b : a;
}

// Os registos de um exercício (todos os dias em que aparece) → um ponto por semana, do mais antigo ao mais recente.
// `sessionKey` separa treinos diferentes no mesmo dia (ex.: o mesmo exercício em dois dias do plano).
export function strengthPoints(entries: (StrengthEntry & { sessionKey?: string })[]): StrengthPoint[] {
  // Cada alteração de peso grava um registo novo: fica só o último de cada treino (dia).
  const latest = new Map<string, StrengthEntry & { at: Date }>();
  for (const entry of entries) {
    const at = toDate(entry.performedAt);
    if (Number.isNaN(at.getTime())) continue;
    const key = `${entry.sessionKey ?? ""}|${startOfDay(at).getTime()}`;
    const current = latest.get(key);
    if (!current || at.getTime() >= current.at.getTime()) latest.set(key, { ...entry, at });
  }

  const byWeek = new Map<number, StrengthPoint>();
  for (const entry of latest.values()) {
    const sets = setsOf(entry);
    if (sets.length === 0) continue;
    const best = sets.reduce(betterSet);
    const maxLoad = Math.max(...sets.map((set) => set.load));
    const weekStart = startOfWeek(entry.at);
    const current = byWeek.get(weekStart.getTime());
    if (!current) {
      byWeek.set(weekStart.getTime(), { weekStart, date: startOfDay(entry.at), best, maxLoad });
      continue;
    }
    const winner = betterSet(current.best, best);
    byWeek.set(weekStart.getTime(), {
      weekStart,
      date: winner === best && winner !== current.best ? startOfDay(entry.at) : current.date,
      best: winner,
      maxLoad: Math.max(current.maxLoad, maxLoad),
    });
  }
  return [...byWeek.values()].sort((a, b) => a.weekStart.getTime() - b.weekStart.getTime());
}

// A força só se pode estimar quando há repetições no plano; senão usa-se o peso máximo.
export function strengthHasOneRm(points: StrengthPoint[]): boolean {
  return points.length > 0 && points.every((point) => point.best.oneRm != null);
}

export function strengthValue(point: StrengthPoint, metric: StrengthMetric): number {
  return metric === "oneRm" ? (point.best.oneRm ?? point.maxLoad) : point.maxLoad;
}

export interface StrengthSummary {
  percent: number; // variação entre a primeira e a última semana
  weeks: number; // semanas entre a primeira e a última (inclusive)
  bestIndex: number; // semana com o valor mais alto
}

export function strengthSummary(points: StrengthPoint[], metric: StrengthMetric): StrengthSummary | null {
  if (points.length < 2) return null;
  const first = strengthValue(points[0], metric);
  const last = strengthValue(points[points.length - 1], metric);
  let bestIndex = 0;
  points.forEach((point, index) => {
    if (strengthValue(point, metric) >= strengthValue(points[bestIndex], metric)) bestIndex = index;
  });
  const span = points[points.length - 1].weekStart.getTime() - points[0].weekStart.getTime();
  return {
    percent: first > 0 ? ((last - first) / first) * 100 : 0,
    weeks: Math.round(span / (7 * DAY_MS)) + 1,
    bestIndex,
  };
}

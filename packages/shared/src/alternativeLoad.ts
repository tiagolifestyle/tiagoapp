// Peso mostrado em cada alternativa: um só quadrado por exercício.
// Vem do 1.º quadrado do plano ou do que o cliente escreveu na alternativa, conforme o mais recente.

export interface DatedLoad {
  load: string;
  since: string;
}

export interface FirstSetLog {
  exerciseId: string;
  performedAt: string;
  firstLoad: string | number | null | undefined;
}

const normalize = (load: string) => load.trim().replace(",", ".");

// Último peso do 1.º quadrado de cada exercício e desde quando é esse.
// Mexer só nas outras séries cria um registo novo com o mesmo 1.º peso: isso não conta como mudança.
export function latestFirstLoads(logs: FirstSetLog[]): Map<string, DatedLoad> {
  const result = new Map<string, DatedLoad>();
  const closed = new Set<string>();
  const newestFirst = [...logs].sort((a, b) => Date.parse(b.performedAt) - Date.parse(a.performedAt));
  for (const { exerciseId, performedAt, firstLoad } of newestFirst) {
    const load = firstLoad == null ? "" : String(firstLoad).trim();
    if (load === "" || closed.has(exerciseId)) continue;
    const current = result.get(exerciseId);
    if (!current) result.set(exerciseId, { load, since: performedAt });
    else if (normalize(current.load) === normalize(load)) current.since = performedAt;
    else closed.add(exerciseId);
  }
  return result;
}

export function pickAlternativeLoad(fromPlan: DatedLoad | undefined, own: DatedLoad | undefined): string {
  if (!own) return fromPlan?.load ?? "";
  if (!fromPlan) return own.load;
  return Date.parse(fromPlan.since) > Date.parse(own.since) ? fromPlan.load : own.load;
}

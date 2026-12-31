import type { ScaleKey } from "./bodyMeasures";
import type { ClientSex } from "./database.types";

// Zonas de referência dos dados da balança, para o cliente saber se o valor está bem.
// Gordura: Gallagher et al., Am J Clin Nutr 2000 (dos 20 aos 79 anos), como nos manuais da Omron.
// Água: Withings (homem 50–65 %, mulher 45–60 %). Visceral: Omron (alta a partir de 10, muito alta a partir de 15).
// O músculo não tem barra: cada marca de balança mede-o de maneira diferente.

export type ReferenceLevel = "low" | "healthy" | "normal" | "high" | "veryHigh";
export type ReferenceTone = "below" | "good" | "warning" | "alert";

export interface ReferenceZone {
  level: ReferenceLevel;
  tone: ReferenceTone;
}

export interface ScaleReference {
  zones: ReferenceZone[];
  // Valores que separam as zonas (um a menos do que as zonas).
  limits: number[];
  current: number;
  // Sítio da bolinha na barra, de 0 a 1 (as zonas têm todas a mesma largura).
  position: number;
}

export interface ReferencePerson {
  sex: ClientSex | null;
  age: number | null;
}

const FAT_LIMITS: Record<ClientSex, { fromAge: number; limits: number[] }[]> = {
  male: [
    { fromAge: 60, limits: [13, 25, 30] },
    { fromAge: 40, limits: [11, 22, 28] },
    { fromAge: 20, limits: [8, 20, 25] },
  ],
  female: [
    { fromAge: 60, limits: [24, 36, 42] },
    { fromAge: 40, limits: [23, 34, 40] },
    { fromAge: 20, limits: [21, 33, 39] },
  ],
};
const FAT_MAX_AGE = 79;
const WATER_LIMITS: Record<ClientSex, number[]> = { male: [50, 65], female: [45, 60] };

const FAT_ZONES: ReferenceZone[] = [
  { level: "low", tone: "below" },
  { level: "healthy", tone: "good" },
  { level: "high", tone: "warning" },
  { level: "veryHigh", tone: "alert" },
];
const WATER_ZONES: ReferenceZone[] = [
  { level: "low", tone: "warning" },
  { level: "normal", tone: "good" },
  { level: "high", tone: "below" },
];
const VISCERAL_ZONES: ReferenceZone[] = [
  { level: "healthy", tone: "good" },
  { level: "high", tone: "warning" },
  { level: "veryHigh", tone: "alert" },
];

// "start" e "end": onde a barra começa e acaba, só para pôr a bolinha dentro da primeira e da última zona.
function build(value: number, zones: ReferenceZone[], limits: number[], start: number, end: number, topOfZoneIsInside = false): ScaleReference {
  const current = limits.filter((limit) => (topOfZoneIsInside && limit === limits[limits.length - 1] ? value > limit : value >= limit)).length;
  const edges = [start, ...limits, end];
  const inside = (value - edges[current]) / (edges[current + 1] - edges[current]);
  return { zones, limits, current, position: (current + Math.min(0.95, Math.max(0.05, inside))) / zones.length };
}

// "missing": falta o sexo ou a data de nascimento. null: não há referência para este caso.
export function scaleReference(key: ScaleKey, value: number, { sex, age }: ReferencePerson): ScaleReference | "missing" | null {
  if (key === "visceral_fat") return build(value, VISCERAL_ZONES, [10, 15], 1, 30);
  if (key === "water_pct") return sex ? build(value, WATER_ZONES, WATER_LIMITS[sex], 35, 80, true) : "missing";
  if (key === "body_fat_pct") {
    if (!sex || age == null) return "missing";
    const limits = age <= FAT_MAX_AGE ? FAT_LIMITS[sex].find(({ fromAge }) => age >= fromAge)?.limits : undefined;
    return limits ? build(value, FAT_ZONES, limits, limits[0] - 8, limits[2] + 15) : null;
  }
  return null;
}

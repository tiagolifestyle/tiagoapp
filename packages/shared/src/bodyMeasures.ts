import type { ProgressMetric } from "./database.types";

// Zonas do boneco das Medidas. Braço, coxa e gémeo têm um valor para cada lado.
export type BodyZone = "shoulders" | "chest" | "arm" | "waist" | "abdomen" | "thigh" | "hips" | "calf";
export type BodySide = "right" | "left";
export type BodyView = "front" | "back";
export type ScaleKey = "body_fat_pct" | "muscle_pct" | "water_pct" | "visceral_fat";

export const PAIRED_ZONES: readonly BodyZone[] = ["arm", "thigh", "calf"];
export const SCALE_KEYS: readonly ScaleKey[] = ["body_fat_pct", "muscle_pct", "water_pct", "visceral_fat"];

// Medidas de antes, sem lado: continuam guardadas, mas não entram nos gráficos.
export const OLD_MEASURE_KEYS = ["arm", "legs"] as const;

const LIMITS = { cm: [5, 250], pct: [1, 100], visceral: [1, 60] } as const;

export type BodyMetric = Pick<
  ProgressMetric,
  "id" | "recorded_at" | "created_at" | "measurements" | "body_fat_pct" | "muscle_pct" | "water_pct" | "visceral_fat"
>;

export interface MeasurePoint {
  date: string;
  value: number;
}

export function isPairedZone(zone: BodyZone): boolean {
  return PAIRED_ZONES.includes(zone);
}

// Nome com que a medida fica guardada: "waist", "arm_right", "arm_left"…
export function measureKey(zone: BodyZone, side?: BodySide): string {
  return isPairedZone(zone) ? `${zone}_${side ?? "right"}` : zone;
}

function toSeries(metrics: BodyMetric[], read: (metric: BodyMetric) => number | null | undefined): MeasurePoint[] {
  const byDate = new Map<string, { value: number; createdAt: string }>();
  for (const metric of metrics) {
    const value = read(metric);
    if (value == null) continue;
    const current = byDate.get(metric.recorded_at);
    // Duas medidas no mesmo dia: conta a última (serve para corrigir um engano).
    if (!current || metric.created_at >= current.createdAt) {
      byDate.set(metric.recorded_at, { value: Number(value), createdAt: metric.created_at });
    }
  }
  return [...byDate.entries()]
    .map(([date, { value }]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function measureSeries(metrics: BodyMetric[], key: string): MeasurePoint[] {
  return toSeries(metrics, (metric) => metric.measurements?.[key]);
}

export function scaleSeries(metrics: BodyMetric[], key: ScaleKey): MeasurePoint[] {
  return toSeries(metrics, (metric) => metric[key]);
}

export interface MeasureSummary {
  last: MeasurePoint;
  first: MeasurePoint;
  // Diferença desde a primeira medida; null quando só há uma.
  delta: number | null;
}

export function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

export function measureSummary(points: MeasurePoint[]): MeasureSummary | null {
  if (points.length === 0) return null;
  const first = points[0];
  const last = points[points.length - 1];
  return { first, last, delta: points.length > 1 ? roundTenth(last.value - first.value) : null };
}

export function isValidMeasure(value: number, kind: "cm" | ScaleKey): boolean {
  const [min, max] = kind === "cm" ? LIMITS.cm : kind === "visceral_fat" ? LIMITS.visceral : LIMITS.pct;
  return Number.isFinite(value) && value >= min && value <= max;
}

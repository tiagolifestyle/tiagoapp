// Cardio guiado (só no exercício da passadeira): o treino dividido em partes, cada uma até um minuto,
// com o que muda na velocidade e na inclinação quando a parte começa.

export type CardioDirection = "up" | "same" | "down";

export interface CardioStep {
  // Minuto em que a parte acaba. O início é o fim da parte anterior (a primeira começa no 0).
  end: number;
  // Na primeira parte não há mudança: a direção não conta.
  speed: CardioDirection;
  kmh: number | null;
  incline: CardioDirection;
  percent: number | null;
  rpe: number | null;
}

export interface GuidedCardio {
  enabled: boolean;
  steps: CardioStep[];
}

export interface CardioPart extends CardioStep {
  start: number;
}

export const MAX_CARDIO_STEPS = 40;
export const MAX_CARDIO_MINUTES = 240;

export function cardioParts(steps: CardioStep[]): CardioPart[] {
  return steps.map((step, index) => ({ ...step, start: index === 0 ? 0 : steps[index - 1].end }));
}

// Primeira parte com o minuto errado (por exemplo, acaba antes de começar), ou null se está tudo certo.
export function cardioProblem(steps: CardioStep[]): { index: number; start: number } | null {
  const parts = cardioParts(steps);
  const index = parts.findIndex(({ start, end }) => !Number.isFinite(end) || end <= start || end > MAX_CARDIO_MINUTES);
  return index < 0 ? null : { index, start: parts[index].start };
}

// Parte nova no fim: 5 minutos, sem mudar nada.
export function nextCardioStep(steps: CardioStep[]): CardioStep {
  const last = steps[steps.length - 1];
  return { end: (last?.end || 0) + 5, speed: "same", kmh: null, incline: "same", percent: last ? null : 0, rpe: null };
}

const direction = (value: unknown): CardioDirection => (value === "up" || value === "down" ? value : "same");
const optionalNumber = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

// Partes prontas a contar na app, ou null se o cardio está desligado ou incompleto.
export function playableCardio(value: unknown): CardioPart[] | null {
  const cardio = value as Partial<GuidedCardio> | null | undefined;
  if (!cardio || cardio.enabled !== true || !Array.isArray(cardio.steps) || cardio.steps.length === 0) return null;
  const steps = cardio.steps.map((step) => ({
    end: Number(step?.end),
    speed: direction(step?.speed),
    kmh: optionalNumber(step?.kmh),
    incline: direction(step?.incline),
    percent: optionalNumber(step?.percent),
    rpe: optionalNumber(step?.rpe),
  }));
  return cardioProblem(steps) ? null : cardioParts(steps);
}

export function cardioTotalSeconds(parts: CardioPart[]): number {
  return (parts[parts.length - 1]?.end ?? 0) * 60;
}

export interface CardioMoment {
  index: number;
  // Segundos que faltam para acabar a parte e desde que ela começou.
  left: number;
  since: number;
}

export function cardioAt(parts: CardioPart[], elapsedSeconds: number): CardioMoment {
  const found = parts.findIndex((part) => elapsedSeconds < part.end * 60);
  const index = found < 0 ? parts.length - 1 : found;
  const part = parts[index];
  return {
    index,
    left: Math.max(0, part.end * 60 - elapsedSeconds),
    since: Math.max(0, elapsedSeconds - part.start * 60),
  };
}

// "7:32", "40:00", "100:00".
export function cardioClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

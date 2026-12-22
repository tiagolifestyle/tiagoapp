// Pós-parto: contas partilhadas pela app da mãe e pelo admin (semanas, idade do bebé, sinais da cicatriz, evolução).
import type { BabyVaccine, ScarAssessment } from "./database.types";

const DAY_MS = 86_400_000;

// As datas da base de dados são "AAAA-MM-DD"; comparam-se ao dia, sem horas nem fusos.
function dayNumber(isoDate: string): number {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}

export function daysBetweenDates(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}

export function addDaysToDate(isoDate: string, days: number): string {
  return new Date((dayNumber(isoDate) + days) * DAY_MS).toISOString().slice(0, 10);
}

// Dia de hoje no telemóvel (e não em UTC: à meia-noite e meia já é o dia seguinte).
export function todayDate(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

// Semanas desde o parto numa data; null sem data de parto ou antes dele.
export function weeksSinceBirth(birthDate: string | null | undefined, on: string): number | null {
  if (!birthDate) return null;
  const days = daysBetweenDates(birthDate, on);
  return days < 0 ? null : Math.floor(days / 7);
}

export interface BabyAge {
  years: number;
  months: number;
  days: number;
}

function addMonths(isoDate: string, months: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export function babyAge(birthDate: string, on: string): BabyAge | null {
  if (daysBetweenDates(birthDate, on) < 0) return null;
  let total = 0;
  while (daysBetweenDates(addMonths(birthDate, total + 1), on) >= 0) total++;
  return { years: Math.floor(total / 12), months: total % 12, days: daysBetweenDates(addMonths(birthDate, total), on) };
}

// Sinais que pedem um médico: cicatriz vermelha ou inchada, ou a deitar líquido.
export function scarNeedsDoctor(scar: Pick<ScarAssessment, "red_or_swollen" | "discharge">): boolean {
  return scar.red_or_swollen || scar.discharge;
}

export const VACCINE_REMINDER_DAYS = 3;

// Dia em que a mãe recebe o aviso da vacina; null se já não houver aviso a enviar (já foi avisada ou é tarde de mais).
export function vaccineReminderDate(
  vaccine: Pick<BabyVaccine, "due_date" | "done_at" | "reminded_at">,
  today: string
): string | null {
  if (vaccine.done_at || vaccine.reminded_at) return null;
  const reminder = addDaysToDate(vaccine.due_date, -VACCINE_REMINDER_DAYS);
  return daysBetweenDates(today, reminder) > 0 ? reminder : null;
}

// Por fazer (a mais próxima primeiro) e depois as feitas (a mais recente primeiro).
export function sortVaccines<T extends Pick<BabyVaccine, "due_date" | "done_at">>(vaccines: T[]): T[] {
  return [...vaccines].sort((a, b) => {
    if (Boolean(a.done_at) !== Boolean(b.done_at)) return a.done_at ? 1 : -1;
    return a.done_at ? b.due_date.localeCompare(a.due_date) : a.due_date.localeCompare(b.due_date);
  });
}

export function nextVaccine<T extends Pick<BabyVaccine, "due_date" | "done_at">>(vaccines: T[], today: string): T | null {
  return sortVaccines(vaccines).find((vaccine) => !vaccine.done_at && vaccine.due_date >= today) ?? null;
}

import type { TFunction } from "i18next";
import type { BabyAge, BabySex, DiastasisAssessment } from "@tiagolifestyle/shared";

export const BABY_SEX_COLORS: Record<BabySex, string> = {
  boy: "#60A5FA",
  girl: "#F472B6",
  twins: "#3FAE6E",
};

export function localeTag(language: string): string {
  return language === "en" ? "en-GB" : language === "es" ? "es-ES" : "pt-PT";
}

function asDate(isoDate: string): Date {
  return new Date(`${isoDate.slice(0, 10)}T12:00:00`);
}

// "22 dez" (ou "22 dez 2026"). O pt-PT devolve "22/12" quando se pede tudo junto, por isso o mês vem à parte.
export function shortDate(isoDate: string, language: string, withYear = false): string {
  const date = asDate(isoDate);
  const month = date.toLocaleDateString(localeTag(language), { month: "short" }).replace(".", "").toLowerCase();
  const label = language === "en" ? month.charAt(0).toUpperCase() + month.slice(1) : month;
  return `${date.getDate()} ${label}${withYear ? ` ${date.getFullYear()}` : ""}`;
}

// "Terça", "Martes", "Tuesday"
export function weekdayName(isoDate: string, language: string): string {
  const name = asDate(isoDate).toLocaleDateString(localeTag(language), { weekday: "long" }).replace("-feira", "");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function formatNumber(value: number, language: string, digits = 1): string {
  return value.toLocaleString(localeTag(language), { maximumFractionDigits: digits });
}

// "6,6" ou "6.6" → 6.6; vazio → null; texto sem sentido → NaN
export function parseDecimal(text: string): number | null {
  const value = text.trim().replace(",", ".");
  return value === "" ? null : Number(value);
}

// "3 meses e 27 dias", "1 ano e 2 meses": só as duas partes maiores.
export function ageLabel(age: BabyAge, t: TFunction): string {
  const parts = [
    age.years > 0 ? t("postpartum.ageYears", { count: age.years }) : null,
    age.months > 0 ? t("postpartum.ageMonths", { count: age.months }) : null,
    age.days > 0 ? t("postpartum.ageDays", { count: age.days }) : null,
  ].filter((part): part is string => part != null);
  if (parts.length === 0) return t("postpartum.bornToday");
  if (parts.length === 1) return parts[0];
  return t("postpartum.ageJoin", { first: parts[0], second: parts[1] });
}

// Um registo pode ter só a resposta do "bico": sem centímetros não entra nos gráficos.
export function hasDiastasisMeasure(entry: DiastasisAssessment): boolean {
  return entry.supraumbilical_cm != null || entry.umbilical_cm != null || entry.infraumbilical_cm != null;
}

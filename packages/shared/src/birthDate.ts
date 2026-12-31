// Data de nascimento escrita pelo cliente ("15/03/1993") e a idade que resulta dela.

const MIN_YEAR = 1900;
export const MIN_CLIENT_AGE = 10;

// Põe as barras sozinho enquanto o cliente escreve só os números. "5/3/1993" também funciona.
export function formatBirthDateInput(text: string): string {
  const parts = text.replace(/[^\d]+/g, "/").replace(/^\//, "").split("/");
  const digits = parts
    .map((part, index) => (index < 2 && index < parts.length - 1 && part.length === 1 ? `0${part}` : part))
    .join("")
    .slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

// "2026-12-31" no fuso do telemóvel.
function isoDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Anos completos entre a data de nascimento (ISO) e hoje.
export function ageInYears(birthDate: string, today = new Date()): number {
  const now = isoDay(today);
  const years = Number(now.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return now.slice(5) < birthDate.slice(5, 10) ? years - 1 : years;
}

// "15/03/1993" → "1993-03-15"; null se a data não existir (31/02) ou não fizer sentido.
export function parseBirthDate(text: string, today = new Date()): string | null {
  const match = /^(\d{1,2})\D(\d{1,2})\D(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  if (year < MIN_YEAR || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  const iso = isoDay(date);
  return ageInYears(iso, today) >= MIN_CLIENT_AGE ? iso : null;
}

export function birthDateLabel(birthDate: string): string {
  const [year, month, day] = birthDate.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

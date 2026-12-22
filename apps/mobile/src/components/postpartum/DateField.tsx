import { TextField } from "@/components/TextField";

export interface DateFieldProps {
  label: string;
  kind: "date" | "time";
  // "AAAA-MM-DD" ou "HH:MM"; vazio quando ainda não foi escolhido
  value: string;
  onChange: (value: string) => void;
  // Texto mostrado no campo (ex.: "Hoje, 22 dez" ou "Escolher")
  display: string;
  max?: string;
}

// Fora da web escreve-se à mão; na app (web/PWA) usa-se o calendário do telemóvel (DateField.web.tsx).
export function DateField({ label, kind, value, onChange }: DateFieldProps) {
  return (
    <TextField label={label} value={value} onChangeText={onChange} placeholder={kind === "date" ? "AAAA-MM-DD" : "HH:MM"} />
  );
}

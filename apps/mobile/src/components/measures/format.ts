import { formatNumber } from "@/lib/postpartumFormat";

// "▲ 1,5 cm", "▼ 2 cm" ou "= 0 cm". Sempre a dourado: subir ou descer não é bom nem mau.
export function deltaLabel(delta: number, unit: string, language: string): string {
  const arrow = delta > 0 ? "▲" : delta < 0 ? "▼" : "=";
  return `${arrow} ${formatNumber(Math.abs(delta), language)}${unit ? ` ${unit}` : ""}`;
}

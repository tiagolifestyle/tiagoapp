// "Criar o meu prato": calcula os gramas de cada ingrediente para o prato valer o mesmo
// (calorias, proteína, hidratos e gordura) que a refeição do plano que substitui.
// É uma conta matemática (mínimos quadrados com limites de porção), sem inteligência artificial.
import type { DishItem, Food, FoodGroup, MacroTotals } from "./database.types";

export const FOOD_GROUPS: FoodGroup[] = ["protein", "carb", "vegetable", "fruit", "dairy", "fat", "other"];

type Macro = keyof MacroTotals;
const MACROS: Macro[] = ["kcal", "protein", "carbs", "fat"];

// Peso de cada meta na conta: as calorias primeiro (para o total do dia bater certo), depois a proteína.
const WEIGHTS: Record<Macro, number> = { kcal: 4, protein: 1.5, carbs: 1, fat: 1 };
// Puxão suave para porções normais, para a conta não escolher quantidades estranhas.
const PORTION_PULL = 0.02;

export interface DishIssue {
  macro: Macro;
  direction: "low" | "high";
}

export interface SolvedDish {
  items: DishItem[];
  totals: MacroTotals;
  issues: DishIssue[];
}

interface PlanMacros {
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
}

// "~671 kcal" → 671 (as calorias de cada refeição estão escritas nas notas da refeição).
export function parseMealKcal(notes: string | null | undefined): number | null {
  const match = /(\d+(?:[.,]\d+)?)\s*kcal/i.exec(notes ?? "");
  return match ? Number(match[1].replace(",", ".")) : null;
}

// Meta da refeição: as calorias dela e as macros do dia repartidas na mesma proporção.
export function mealTarget(plan: PlanMacros, mealKcal: number): MacroTotals {
  const ratio = plan.calories ? mealKcal / plan.calories : 0;
  const part = (value: number | null) => (value && ratio ? Math.round(value * ratio * 10) / 10 : 0);
  return { kcal: mealKcal, protein: part(plan.protein_g), carbs: part(plan.carbs_g), fat: part(plan.fat_g) };
}

export function sameTarget(a: MacroTotals | null | undefined, b: MacroTotals | null | undefined): boolean {
  if (!a || !b) return false;
  return MACROS.every((macro) => Math.abs(Number(a[macro]) - Number(b[macro])) < 0.6);
}

function perGram(food: Pick<Food, "kcal" | "protein_g" | "carbs_g" | "fat_g">): MacroTotals {
  return {
    kcal: Number(food.kcal) / 100,
    protein: Number(food.protein_g) / 100,
    carbs: Number(food.carbs_g) / 100,
    fat: Number(food.fat_g) / 100,
  };
}

export function totalsOf(foods: Food[], grams: number[]): MacroTotals {
  const totals: MacroTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  foods.forEach((food, i) => {
    const values = perGram(food);
    for (const macro of MACROS) totals[macro] += values[macro] * grams[i];
  });
  return totals;
}

function errorOf(foods: Food[], grams: number[], target: MacroTotals): number {
  const totals = totalsOf(foods, grams);
  let error = 0;
  for (const macro of MACROS) {
    if (target[macro] > 0) error += WEIGHTS[macro] * ((totals[macro] - target[macro]) / target[macro]) ** 2;
  }
  foods.forEach((food, i) => {
    const typical = Math.max(1, Number(food.typical_g));
    error += PORTION_PULL * ((grams[i] - typical) / typical) ** 2;
  });
  return error;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

// Um ingrediente do prato com a quantidade escolhida (cópia do alimento no momento em que se guarda).
export function dishItem(food: Food, grams: number): DishItem {
  return {
    food_id: food.id,
    name_pt: food.name_pt,
    name_es: food.name_es,
    name_en: food.name_en,
    food_group: food.food_group,
    grams,
    unit: food.unit,
    cooked_factor: food.cooked_factor == null ? null : Number(food.cooked_factor),
    is_cooked: Boolean(food.is_cooked),
    ...("barcode" in food && typeof food.barcode === "string" ? { barcode: food.barcode, brand: "brand" in food ? (food.brand as string | null) : null } : {}),
  };
}

// Calcula os gramas (arredondados ao passo de cada alimento) e diz o que ficou longe da meta.
// O que fica fora da meta (calorias: mais de 8% ou 25 kcal; macros: mais de 20% ou 5 g).
export function dishIssues(totals: MacroTotals, target: MacroTotals): DishIssue[] {
  const issues: DishIssue[] = [];
  for (const macro of MACROS) {
    const goal = target[macro];
    if (!(goal > 0)) continue;
    const tolerance = macro === "kcal" ? Math.max(0.08 * goal, 25) : Math.max(0.2 * goal, 5);
    if (totals[macro] < goal - tolerance) issues.push({ macro, direction: "low" });
    else if (totals[macro] > goal + tolerance) issues.push({ macro, direction: "high" });
  }
  return issues;
}

export function solveDish(foods: Food[], target: MacroTotals): SolvedDish {
  const n = foods.length;
  const coef = foods.map(perGram);
  const min = foods.map((food) => Number(food.min_g));
  const max = foods.map((food) => Number(food.max_g));
  const grams = foods.map((food, i) => clamp(Number(food.typical_g), min[i], max[i]));

  // Descida por coordenadas: cada ingrediente vai para o melhor valor (com os outros fixos), dentro dos limites.
  for (let sweep = 0; sweep < 400; sweep++) {
    let moved = 0;
    for (let i = 0; i < n; i++) {
      let numerator = 0;
      let denominator = 0;
      for (const macro of MACROS) {
        const goal = target[macro];
        if (!(goal > 0)) continue;
        let others = 0;
        for (let j = 0; j < n; j++) if (j !== i) others += coef[j][macro] * grams[j];
        const w = WEIGHTS[macro] / (goal * goal);
        numerator += w * coef[i][macro] * (goal - others);
        denominator += w * coef[i][macro] * coef[i][macro];
      }
      const t = Math.max(1, Number(foods[i].typical_g));
      numerator += (PORTION_PULL * t) / (t * t);
      denominator += PORTION_PULL / (t * t);
      const next = clamp(denominator > 0 ? numerator / denominator : grams[i], min[i], max[i]);
      moved = Math.max(moved, Math.abs(next - grams[i]));
      grams[i] = next;
    }
    if (moved < 0.01) break;
  }

  // Arredonda ao passo de cada alimento e afina um passo para cima/baixo se melhorar.
  const steps = foods.map((food) => Math.max(1, Number(food.step_g)));
  const rounded = grams.map((g, i) => clamp(Math.round(g / steps[i]) * steps[i], min[i], max[i]));
  for (let round = 0; round < 60; round++) {
    let best = errorOf(foods, rounded, target);
    let bestMove: [number, number] | null = null;
    for (let i = 0; i < n; i++) {
      for (const delta of [-steps[i], steps[i]]) {
        const value = rounded[i] + delta;
        if (value < min[i] || value > max[i]) continue;
        const trial = [...rounded];
        trial[i] = value;
        const error = errorOf(foods, trial, target);
        if (error < best - 1e-9) {
          best = error;
          bestMove = [i, value];
        }
      }
    }
    if (!bestMove) break;
    rounded[bestMove[0]] = bestMove[1];
  }

  const totals = totalsOf(foods, rounded);
  const issues = dishIssues(totals, target);

  return {
    items: foods.map((food, i) => dishItem(food, rounded[i])),
    totals: {
      kcal: Math.round(totals.kcal),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
    },
    issues,
  };
}

export function pickFoodName(food: Pick<Food, "name_pt" | "name_es" | "name_en">, locale: string): string {
  const value = locale === "es" ? food.name_es : locale === "en" ? food.name_en : food.name_pt;
  return (value && value.trim()) || food.name_pt;
}

// Peso depois de cozinhado (≈, arredondado a 5 g), ou null se não se aplica.
export function cookedGrams(item: Pick<DishItem, "grams" | "cooked_factor" | "is_cooked">): number | null {
  if (item.is_cooked || !item.cooked_factor || item.grams <= 0) return null;
  return Math.round((item.grams * item.cooked_factor) / 5) * 5;
}

// Para as versões "cozinhado/cozido": quanto pesava em cru (≈, arredondado a 5 g), ou null.
export function rawGrams(item: Pick<DishItem, "grams" | "cooked_factor" | "is_cooked">): number | null {
  if (!item.is_cooked || !item.cooked_factor || item.grams <= 0) return null;
  return Math.round(item.grams / item.cooked_factor / 5) * 5;
}

// Sobremesas para a família (ex.: Aletria): os ingredientes são os da receita inteira e o cliente come a sua
// porção, uma parte da travessa (ex.: 1/6 ou 1/8). A app não mexe nos gramas: a porção é fixa e, se passar a
// meta do dia, sugere-se baixar outras refeições (como no hambúrguer).
import type { Food, MacroTotals, SpecialDish } from "./database.types";
import { pickFoodName, totalsOf } from "./dishBuilder";
import { chosenIngredients, specialDishGroups, type SpecialDishIngredient } from "./specialDish";

// Em quantas partes se pode dividir a receita, da maior porção para a mais pequena (ex.: [6, 8]).
export function recipeServings(dish: Pick<SpecialDish, "servings"> | null | undefined): number[] {
  const values = (dish?.servings ?? []).map(Number).filter((value) => Number.isInteger(value) && value > 1);
  return [...new Set(values)].sort((a, b) => a - b);
}

export function isFamilyRecipe(dish: Pick<SpecialDish, "servings"> | null | undefined): boolean {
  return recipeServings(dish).length > 0;
}

const FRACTIONS: Record<number, string> = { 2: "½", 3: "⅓", 4: "¼", 5: "⅕", 6: "⅙", 8: "⅛", 10: "⅒" };

// Nome do alimento sem o que está entre parênteses no fim: "Eritritol/stevia (adoçante)" → "Eritritol/stevia".
export function plainFoodName(food: Pick<Food, "name_pt" | "name_es" | "name_en">, locale: string): string {
  const name = pickFoodName(food, locale);
  return name.replace(/\s*\([^)]*\)\s*$/, "") || name;
}

// 8 → "⅛"
export function servingFraction(servings: number): string {
  return FRACTIONS[servings] ?? `1/${servings}`;
}

function rounded(totals: MacroTotals): MacroTotals {
  return {
    kcal: Math.round(totals.kcal),
    protein: Math.round(totals.protein * 10) / 10,
    carbs: Math.round(totals.carbs * 10) / 10,
    fat: Math.round(totals.fat * 10) / 10,
  };
}

// Calorias e macros de 1 porção (1/servings da receita), com a escolha do cliente em cada alternativa.
export function recipePortion(items: SpecialDishIngredient[], servings: number, choice: Record<string, string> = {}): MacroTotals {
  const chosen = chosenIngredients(items, choice);
  const whole = totalsOf(
    chosen.map((item) => item.food),
    chosen.map((item) => Number(item.grams))
  );
  const parts = Math.max(1, servings);
  return rounded({ kcal: whole.kcal / parts, protein: whole.protein / parts, carbs: whole.carbs / parts, fat: whole.fat / parts });
}

// Tabela "Calorias por porção": uma linha por opção da 1.ª alternativa (ex.: eritritol/stevia, açúcar)
// e uma coluna por porção (ex.: 1/6, 1/8).
export interface PortionTableRow {
  option: SpecialDishIngredient | null;
  kcal: number[];
}

export function recipePortionTable(items: SpecialDishIngredient[], servings: number[]): PortionTableRow[] {
  const group = specialDishGroups(items)[0];
  if (!group) return [{ option: null, kcal: servings.map((value) => recipePortion(items, value).kcal) }];
  return group.options.map((option) => ({
    option,
    kcal: servings.map((value) => recipePortion(items, value, { [group.key]: option.id }).kcal),
  }));
}

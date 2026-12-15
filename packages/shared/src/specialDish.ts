// Pratos especiais → "Quero este prato": a porção de 1 pessoa (ingredientes ligados à lista de Alimentos)
// é ajustada à refeição do cliente. Só os ingredientes marcados "a app ajusta" mudam (ex.: massa, azeite,
// queijo); os outros ficam com a quantidade da receita, para o sabor não mudar.
import type { DishItem, Food, MacroTotals, SpecialDishItem } from "./database.types";
import { dishIssues, dishItem, solveDish, totalsOf, type SolvedDish } from "./dishBuilder";

export interface SpecialDishIngredient extends SpecialDishItem {
  food: Food;
}

export interface LocalizedText {
  pt: string | null;
  es: string | null;
  en: string | null;
}

// Grupo de alternativas (ex.: Queijo → Parmesão ou Burrata): o cliente escolhe uma.
export interface SpecialDishAltGroup {
  key: string;
  label: LocalizedText;
  options: SpecialDishIngredient[];
}

export function pickText(text: LocalizedText | null | undefined, locale: string): string | null {
  if (!text) return null;
  const value = locale === "es" ? text.es : locale === "en" ? text.en : text.pt;
  return (value && value.trim()) || (text.pt && text.pt.trim()) || null;
}

function groupKey(item: SpecialDishItem): string | null {
  const key = item.alt_group_pt?.trim().toLowerCase();
  return key ? key : null;
}

function sorted(items: SpecialDishIngredient[]) {
  return [...items].sort((a, b) => a.order_index - b.order_index);
}

export function specialDishGroups(items: SpecialDishIngredient[]): SpecialDishAltGroup[] {
  const groups: SpecialDishAltGroup[] = [];
  for (const item of sorted(items)) {
    const key = groupKey(item);
    if (!key) continue;
    let group = groups.find((candidate) => candidate.key === key);
    if (!group) {
      group = { key, label: { pt: item.alt_group_pt, es: item.alt_group_es, en: item.alt_group_en }, options: [] };
      groups.push(group);
    }
    group.options.push(item);
  }
  return groups;
}

// Ingredientes da porção com a escolha do cliente em cada grupo (sem escolha → a primeira opção).
export function chosenIngredients(items: SpecialDishIngredient[], choice: Record<string, string> = {}): SpecialDishIngredient[] {
  const groups = specialDishGroups(items);
  return sorted(items).filter((item) => {
    const key = groupKey(item);
    if (!key) return true;
    const group = groups.find((candidate) => candidate.key === key);
    const picked = choice[key] && group?.options.some((option) => option.id === choice[key]) ? choice[key] : group?.options[0]?.id;
    return item.id === picked;
  });
}

function limits(item: SpecialDishIngredient) {
  const grams = Number(item.grams);
  const min = item.min_g != null ? Number(item.min_g) : Math.max(1, Math.round(grams * 0.5));
  const max = item.max_g != null ? Number(item.max_g) : Math.round(grams * 1.6);
  return { grams, min: Math.min(min, grams), max: Math.max(max, grams) };
}

// Alimentos para a calculadora: os ajustáveis entre os seus limites; os outros fixos na quantidade da receita.
export function specialSolverFoods(items: SpecialDishIngredient[]): Food[] {
  return items.map((item) => {
    const { grams, min, max } = limits(item);
    return item.adjustable
      ? { ...item.food, min_g: min, max_g: max, typical_g: grams, step_g: Math.max(1, Number(item.food.step_g) || 5) }
      : { ...item.food, min_g: grams, max_g: grams, typical_g: grams, step_g: Math.max(1, grams) };
  });
}

function withHousehold(items: DishItem[], ingredients: SpecialDishIngredient[]): DishItem[] {
  return items.map((item, index) => {
    const ingredient = ingredients[index];
    const hasHousehold = ingredient && (ingredient.household_pt || ingredient.household_es || ingredient.household_en);
    // A medida de casa só vale se a quantidade ficou igual à da receita.
    if (!hasHousehold || Number(ingredient.grams) !== item.grams) return item;
    return { ...item, household: { pt: ingredient.household_pt, es: ingredient.household_es, en: ingredient.household_en } };
  });
}

export function solveSpecialDish(ingredients: SpecialDishIngredient[], target: MacroTotals): SolvedDish {
  const foods = specialSolverFoods(ingredients);
  let solved = solveDish(foods, target);
  // A receita não muda: se as macros do prato não encaixam na refeição (ex.: prato com muita gordura e poucos
  // hidratos), acertam-se primeiro as calorias e a proteína, em vez de fugir das calorias.
  if (solved.issues.some((issue) => issue.macro === "kcal")) {
    const kcalFirst = solveDish(foods, { kcal: target.kcal, protein: target.protein, carbs: 0, fat: 0 });
    if (Math.abs(kcalFirst.totals.kcal - target.kcal) < Math.abs(solved.totals.kcal - target.kcal)) {
      const totals = totalsOf(
        foods,
        kcalFirst.items.map((item) => item.grams)
      );
      solved = { ...kcalFirst, issues: dishIssues(totals, target) };
    }
  }
  return { ...solved, items: withHousehold(solved.items, ingredients) };
}

// Calorias e macros de 1 porção como está na receita (com a primeira opção de cada alternativa).
export function specialDishPortion(items: SpecialDishIngredient[]): { items: DishItem[]; totals: MacroTotals } {
  const chosen = chosenIngredients(items);
  const grams = chosen.map((item) => Number(item.grams));
  const totals = totalsOf(
    chosen.map((item) => item.food),
    grams
  );
  return {
    items: withHousehold(
      chosen.map((item, index) => dishItem(item.food, grams[index])),
      chosen
    ),
    totals: {
      kcal: Math.round(totals.kcal),
      protein: Math.round(totals.protein * 10) / 10,
      carbs: Math.round(totals.carbs * 10) / 10,
      fat: Math.round(totals.fat * 10) / 10,
    },
  };
}

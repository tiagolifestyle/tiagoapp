import type { TFunction } from "i18next";
import { cookedGrams, pickFoodName, rawGrams, type DishItem, type MealSwap } from "@tiagolifestyle/shared";
import type { PlanMeal } from "@/hooks/useNutritionPlan";

// "≈95g cozinhado" (carne/peixe) ou "≈335g cozido" (arroz, massa…); nas versões cozinhadas "≈115g em cru"; ou null.
export function cookedNote(item: DishItem, t: TFunction): string | null {
  const raw = rawGrams(item);
  if (raw != null) return t("dishBuilder.raw", { grams: raw });
  const grams = cookedGrams(item);
  if (grams == null) return null;
  return t(item.food_group === "protein" ? "dishBuilder.cooked" : "dishBuilder.boiled", { grams });
}

// O prato do cliente no formato de uma refeição do plano, para usar o mesmo cartão.
export function swapAsMeal(meal: PlanMeal, swap: MealSwap, t: TFunction, locale: string): PlanMeal {
  return {
    ...meal,
    items: swap.items.map((item, index) => ({
      id: `${swap.id}-${index}`,
      meal_id: meal.id,
      food_name: pickFoodName(item, locale),
      quantity: item.grams,
      unit: item.unit,
      notes: cookedNote(item, t),
    })),
  };
}

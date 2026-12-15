import i18next, { type TFunction } from "i18next";
import {
  cookedGrams,
  pickFoodName,
  pickText,
  rawGrams,
  scaleApproxNote,
  type DishItem,
  type MealAdjustment,
  type MealSwap,
} from "@tiagolifestyle/shared";
import type { PlanMeal } from "@/hooks/useNutritionPlan";

// "≈95g cozinhado" (carne/peixe) ou "≈335g cozido" (arroz, massa…); nas versões cozinhadas "≈115g em cru"; ou null.
export function cookedNote(item: DishItem, t: TFunction): string | null {
  const raw = rawGrams(item);
  if (raw != null) return t("dishBuilder.raw", { grams: raw });
  const grams = cookedGrams(item);
  if (grams == null) return null;
  return t(item.food_group === "protein" ? "dishBuilder.cooked" : "dishBuilder.boiled", { grams });
}

// Hambúrguer: "1 pão", "2 fatias", "1 ovo", "2 tiras"; ou null.
export function piecesNote(item: DishItem, t: TFunction): string | null {
  return item.pieces && item.pieces.count > 0 ? t(`dishBuilder.piece_${item.pieces.kind}`, { count: item.pieces.count }) : null;
}

// Prato especial: medida de casa ("2 c. chá", "3–4 azeitonas") na língua do cliente; ou null.
export function householdNote(item: DishItem): string | null {
  return item.household ? pickText(item.household, i18next.language) : null;
}

export function itemNote(item: DishItem, t: TFunction): string | null {
  return [piecesNote(item, t), householdNote(item), cookedNote(item, t)].filter(Boolean).join(" · ") || null;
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
      notes: itemNote(item, t),
    })),
  };
}

// O ajuste ainda vale se todos os alimentos ajustados continuam no plano com a mesma quantidade.
export function adjustmentFits(meal: PlanMeal, adjustment: MealAdjustment): boolean {
  return adjustment.items.every((adjusted) => {
    const item = meal.items.find((candidate) => candidate.id === adjusted.item_id);
    return item != null && Number(item.quantity) === Number(adjusted.from);
  });
}

// A refeição do plano com as quantidades reduzidas ("antes 150g").
export function adjustedMeal(meal: PlanMeal, adjustment: MealAdjustment, t: TFunction): PlanMeal {
  return {
    ...meal,
    items: meal.items.map((item) => {
      const adjusted = adjustment.items.find((candidate) => candidate.item_id === item.id);
      if (!adjusted) return item;
      const ratio = Number(adjusted.to) / Number(adjusted.from);
      const was = t("dishBuilder.wasQty", { qty: Number(adjusted.from), unit: adjusted.unit ?? "" });
      return {
        ...item,
        quantity: Number(adjusted.to),
        notes: [was, scaleApproxNote(item.notes, ratio)].filter(Boolean).join(" · "),
      };
    }),
  };
}

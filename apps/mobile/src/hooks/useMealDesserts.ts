import { useCallback, useEffect, useState } from "react";
import type { MealDessert } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// Sobremesas que o cliente juntou a refeições do plano (id da refeição → sobremesa).
export function useMealDesserts(clientId: string | undefined) {
  const [desserts, setDesserts] = useState<Map<string, MealDessert>>(new Map());

  const refresh = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase
      .from("meal_desserts")
      .select("*, special_dish:special_dishes(id, name_pt, name_es, name_en)")
      .eq("client_id", clientId);
    setDesserts(new Map(((data ?? []) as MealDessert[]).map((dessert) => [dessert.meal_id, dessert])));
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // "Tirar a sobremesa": sai a sobremesa e os ajustes que ela causou noutras refeições.
  const removeDesserts = useCallback(
    async (mealIds: string[]) => {
      if (!clientId || mealIds.length === 0) return;
      setDesserts((prev) => {
        const next = new Map(prev);
        mealIds.forEach((id) => next.delete(id));
        return next;
      });
      await supabase.from("meal_desserts").delete().eq("client_id", clientId).in("meal_id", mealIds);
      await supabase
        .from("meal_adjustments")
        .delete()
        .eq("client_id", clientId)
        .eq("source_kind", "dessert")
        .in("source_meal_id", mealIds);
    },
    [clientId]
  );

  return { desserts, refresh, removeDesserts };
}

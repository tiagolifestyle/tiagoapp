import { useCallback, useEffect, useState } from "react";
import type { MealSwap } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// Pratos que o cliente criou ("O meu prato"), por refeição (id da refeição → prato).
export function useMealSwaps(clientId: string | undefined) {
  const [swaps, setSwaps] = useState<Map<string, MealSwap>>(new Map());

  const refresh = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase
      .from("meal_swaps")
      .select("*, special_dish:special_dishes(id, name_pt, name_es, name_en)")
      .eq("client_id", clientId);
    setSwaps(new Map(((data ?? []) as MealSwap[]).map((swap) => [swap.meal_id, swap])));
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // "Voltar ao prato do plano" (e limpeza de pratos que já não batem com o plano atual).
  const removeSwaps = useCallback(
    async (mealIds: string[]) => {
      if (!clientId || mealIds.length === 0) return;
      setSwaps((prev) => {
        const next = new Map(prev);
        mealIds.forEach((id) => next.delete(id));
        return next;
      });
      await supabase.from("meal_swaps").delete().eq("client_id", clientId).in("meal_id", mealIds);
      // Os ajustes que estes pratos causaram noutras refeições também saem.
      await supabase
        .from("meal_adjustments")
        .delete()
        .eq("client_id", clientId)
        .eq("source_kind", "swap")
        .in("source_meal_id", mealIds);
    },
    [clientId]
  );

  return { swaps, refresh, removeSwaps };
}

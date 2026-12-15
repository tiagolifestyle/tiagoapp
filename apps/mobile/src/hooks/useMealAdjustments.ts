import { useCallback, useEffect, useState } from "react";
import type { MealAdjustment } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// Refeições com quantidades reduzidas porque o cliente aceitou o ajuste de um prato que passa a meta
// (id da refeição → ajuste).
export function useMealAdjustments(clientId: string | undefined) {
  const [adjustments, setAdjustments] = useState<Map<string, MealAdjustment>>(new Map());

  const refresh = useCallback(async () => {
    if (!clientId) return;
    const { data } = await supabase.from("meal_adjustments").select("*").eq("client_id", clientId);
    setAdjustments(new Map(((data ?? []) as MealAdjustment[]).map((adjustment) => [adjustment.meal_id, adjustment])));
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // "Voltar ao original" numa refeição ajustada.
  const removeAdjustments = useCallback(
    async (mealIds: string[]) => {
      if (!clientId || mealIds.length === 0) return;
      setAdjustments((prev) => {
        const next = new Map(prev);
        mealIds.forEach((id) => next.delete(id));
        return next;
      });
      await supabase.from("meal_adjustments").delete().eq("client_id", clientId).in("meal_id", mealIds);
    },
    [clientId]
  );

  return { adjustments, refresh, removeAdjustments };
}

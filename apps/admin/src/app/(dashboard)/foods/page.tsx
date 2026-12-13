import type { Food } from "@tiagolifestyle/shared";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { FoodsView } from "./FoodsView";

export default async function FoodsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: foods } = await supabase
    .from("foods")
    .select("*")
    .order("order_index", { ascending: true })
    .order("is_cooked", { ascending: true });

  return <FoodsView initialFoods={(foods ?? []) as Food[]} />;
}

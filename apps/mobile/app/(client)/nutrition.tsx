import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl, Linking } from "react-native";
import { Link, router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { useNutritionPlan, type PlanMeal } from "@/hooks/useNutritionPlan";
import { useDishesAccess } from "@/hooks/useSpecialDishes";
import { supabase } from "@/lib/supabase";
import { StatTile } from "@/components/StatTile";
import { MealCard } from "@/components/MealCard";
import { FoodSwapSheet } from "@/components/FoodSwapSheet";
import { useMealSwaps } from "@/hooks/useMealSwaps";
import { useMealAdjustments } from "@/hooks/useMealAdjustments";
import { useMealDesserts } from "@/hooks/useMealDesserts";
import { DessertBlock } from "@/components/DessertBlock";
import { adjustedMeal, adjustmentFits, swapAsMeal } from "@/lib/dishDisplay";
import {
  adjustmentKcalCut,
  mealTarget,
  parseMealKcal,
  pickText,
  sameTarget,
  swapOptions,
  type Food,
  type PlanItemLike,
  type SwapResult,
} from "@tiagolifestyle/shared";

// Ordem de exibição Segunda→Domingo; os valores são o índice de Date.getDay() (0=Domingo).
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

// Cores por refeição (pequeno-almoço, meio da manhã, almoço, lanche, jantar), na ordem em que aparecem no dia.
const MEAL_COLORS = ["#F97316", "#3B82F6", "#FBBF24", "#3FAE6E", "#C9A227"];

export default function NutritionScreen() {
  const { t, i18n } = useTranslation();
  const { profile } = useAuth();
  const { plan, isLoading, refresh } = useNutritionPlan(profile?.id);
  const { swaps, refresh: refreshSwaps, removeSwaps } = useMealSwaps(profile?.id);
  const { adjustments, refresh: refreshAdjustments, removeAdjustments } = useMealAdjustments(profile?.id);
  const { desserts, refresh: refreshDesserts, removeDesserts } = useMealDesserts(profile?.id);
  const { locked: dishesLocked, pointsRequired: dishesPointsRequired, refresh: refreshDishesAccess } = useDishesAccess(
    profile?.id
  );

  // Ao voltar a este separador (por exemplo depois de resgatar), o cadeado atualiza-se.
  useFocusEffect(
    useCallback(() => {
      refreshDishesAccess();
      refreshSwaps();
      refreshAdjustments();
      refreshDesserts();
    }, [refreshDishesAccess, refreshSwaps, refreshAdjustments, refreshDesserts])
  );
  const weekdayLabels = t("workout.weekdaysShort", { returnObjects: true }) as string[];
  const [selectedWeekday, setSelectedWeekday] = useState(() => new Date().getDay());
  const [downloading, setDownloading] = useState(false);

  async function handleDownloadDocument() {
    if (!plan?.document_url) return;
    setDownloading(true);
    const { data } = await supabase.storage.from("nutrition-documents").createSignedUrl(plan.document_url, 60);
    if (data?.signedUrl) {
      Linking.openURL(data.signedUrl);
    }
    setDownloading(false);
  }

  const mealsByWeekday = useMemo(() => {
    const map = new Map<number, PlanMeal[]>();
    plan?.meals.forEach((meal) => {
      if (meal.weekday === null) return;
      const list = map.get(meal.weekday) ?? [];
      list.push(meal);
      map.set(meal.weekday, list);
    });
    return map;
  }, [plan]);

  const visibleMeals = useMemo(() => mealsByWeekday.get(selectedWeekday) ?? [], [mealsByWeekday, selectedWeekday]);

  // "O meu prato": só conta se ainda bate com a meta atual da refeição; se o plano mudou, sai.
  const validSwapFor = useCallback(
    (meal: PlanMeal) => {
      const swap = swaps.get(meal.id);
      const kcal = parseMealKcal(meal.notes);
      if (!swap || !plan || kcal == null) return null;
      return sameTarget(swap.target, mealTarget(plan, kcal)) ? swap : null;
    },
    [swaps, plan]
  );
  const staleSwapIds = useMemo(() => {
    if (!plan) return [];
    const mealIds = new Set(plan.meals.map((meal) => meal.id));
    return [...swaps.keys()].filter((mealId) => {
      const meal = plan.meals.find((item) => item.id === mealId);
      return mealIds.has(mealId) && meal ? !validSwapFor(meal) : false;
    });
  }, [plan, swaps, validSwapFor]);
  useEffect(() => {
    if (staleSwapIds.length > 0) removeSwaps(staleSwapIds);
  }, [staleSwapIds, removeSwaps]);
  // Ajuste aceite noutra refeição: só vale enquanto o prato (ou a sobremesa) que o causou estiver ativo e o plano não mudou.
  const validAdjustmentFor = useCallback(
    (meal: PlanMeal) => {
      const adjustment = adjustments.get(meal.id);
      if (!adjustment || !plan) return null;
      const source = plan.meals.find((item) => item.id === adjustment.source_meal_id);
      const fromDessert = adjustment.source_kind === "dessert";
      const sourceActive = source ? (fromDessert ? desserts.has(source.id) : !!validSwapFor(source)) : false;
      if (!source || !sourceActive || !adjustmentFits(meal, adjustment)) return null;
      return { adjustment, source, fromDessert };
    },
    [adjustments, plan, validSwapFor, desserts]
  );
  // Alimentos: para contar as calorias das refeições ajustadas e para o "Trocar alimento".
  const [foods, setFoods] = useState<Food[] | null>(null);
  useEffect(() => {
    if (!plan || foods) return;
    supabase
      .from("foods")
      .select("*")
      .then(({ data }) => {
        if (data) setFoods(data as Food[]);
      });
  }, [plan, foods]);

  // Aviso amarelo: total de calorias do dia com os pratos do cliente, comparado com o dia do plano.
  // Só aparece quando o cliente mudou alguma refeição desse dia e a diferença passa 5% (mínimo 100 kcal).
  const dayTotalWarning = useMemo(() => {
    let planKcal = 0;
    let total = 0;
    const swappedNames: string[] = [];
    const dessertNames: string[] = [];
    for (const meal of visibleMeals) {
      const kcal = parseMealKcal(meal.notes);
      if (kcal == null) return null;
      planKcal += kcal;
      // A sobremesa junta-se à refeição: soma-se ao que a refeição já tem.
      const dessert = desserts.get(meal.id);
      if (dessert) {
        total += Number(dessert.totals.kcal);
        dessertNames.push(meal.name);
      }
      const swap = validSwapFor(meal);
      if (swap) {
        total += swap.totals.kcal;
        swappedNames.push(meal.name);
        continue;
      }
      const adjusted = validAdjustmentFor(meal);
      if (adjusted) {
        if (!foods) return null;
        const cut = adjustmentKcalCut(meal, adjusted.adjustment.items, foods);
        if (cut == null) return null;
        total += kcal - cut;
        continue;
      }
      total += kcal;
    }
    if ((swappedNames.length === 0 && dessertNames.length === 0) || planKcal <= 0) return null;
    const diff = Math.round(total - planKcal);
    if (Math.abs(diff) < Math.max(100, 0.05 * planKcal)) return null;
    return { total: Math.round(total), plan: Math.round(planKcal), diff, meals: swappedNames, dessertMeals: dessertNames };
  }, [visibleMeals, validSwapFor, validAdjustmentFor, foods, desserts]);
  const weekdayNames = t("nutrition.dayTotalWeekdays", { returnObjects: true }) as string[];

  // "Trocar alimento" (só para ver): que linhas das refeições do plano têm alternativas.
  // As refeições trocadas pelo cliente ("O meu prato") ficam de fora.
  const swapByItem = useMemo(() => {
    const map = new Map<string, { item: PlanItemLike; result: SwapResult }>();
    if (!foods) return map;
    for (const meal of visibleMeals) {
      if (validSwapFor(meal)) continue;
      const adjusted = validAdjustmentFor(meal);
      const shown = adjusted ? adjustedMeal(meal, adjusted.adjustment, t) : meal;
      for (const item of shown.items) {
        const result = swapOptions(item, foods);
        if (result) map.set(item.id, { item, result });
      }
    }
    return map;
  }, [foods, visibleMeals, validSwapFor, validAdjustmentFor, t]);
  const swappableItemIds = useMemo(() => new Set(swapByItem.keys()), [swapByItem]);
  const [openSwapId, setOpenSwapId] = useState<string | null>(null);
  const openSwap = openSwapId ? swapByItem.get(openSwapId) ?? null : null;
  const formatKcal = (value: number) => String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  // Sobremesa juntada a esta refeição (no fundo do cartão, depois do que já lá está).
  const dessertFooter = (meal: PlanMeal, accentColor: string) => {
    const dessert = desserts.get(meal.id);
    if (!dessert) return null;
    return (
      <DessertBlock
        dessert={dessert}
        accentColor={accentColor}
        onOpenRecipe={() => router.navigate({ pathname: "/(client)/dishes", params: { dish: dessert.special_dish_id } })}
        onRemove={async () => {
          await removeDesserts([meal.id]);
          refreshAdjustments();
        }}
      />
    );
  };
  const withDessert = (meal: PlanMeal, accentColor: string, footer: ReactNode) => {
    const dessert = dessertFooter(meal, accentColor);
    if (!dessert) return footer;
    if (!footer) return dessert;
    return (
      <View className="gap-3">
        {footer}
        {dessert}
      </View>
    );
  };

  const canCreateDish = (plan?.meals ?? []).some((meal) => parseMealKcal(meal.notes) != null);
  const hasShoppingList = (plan?.shopping_list ?? []).some((category) => category.items.length > 0);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        className="flex-1 px-5"
        contentContainerClassName="gap-4 pb-10"
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor="#C9A227" />}
      >
        <View className="mt-4 flex-row items-start justify-between gap-3">
          <Text className="flex-1 text-2xl font-semibold text-foreground">{plan?.name ?? t("dashboard.todayNutrition")}</Text>
          {plan?.document_url ? (
            <Pressable
              onPress={handleDownloadDocument}
              disabled={downloading}
              className="h-10 w-10 items-center justify-center rounded-full border border-accent bg-surface-elevated"
            >
              <Ionicons name="download-outline" size={18} color="#C9A227" />
            </Pressable>
          ) : null}
        </View>

        {plan && (
          <View className="flex-row gap-3">
            <StatTile label={t("nutrition.calories")} value={`${plan.calories ?? "—"}`} accentColor="#F97316" lightInLightMode />
            <StatTile label={t("nutrition.protein")} value={`${plan.protein_g ?? "—"}g`} accentColor="#3B82F6" lightInLightMode />
          </View>
        )}
        {plan && (
          <View className="flex-row gap-3">
            <StatTile label={t("nutrition.carbs")} value={`${plan.carbs_g ?? "—"}g`} accentColor="#FBBF24" lightInLightMode />
            <StatTile label={t("nutrition.fat")} value={`${plan.fat_g ?? "—"}g`} accentColor="#3FAE6E" lightInLightMode />
          </View>
        )}

        {!plan && !isLoading && <Text className="text-base text-muted">—</Text>}

        <Link href={dishesLocked ? "/(client)/rewards" : "/(client)/dishes"}>
          <View className="w-full flex-row items-center gap-3 rounded-3xl border border-accent-muted bg-surface-elevated px-5 py-4">
            <Ionicons name={dishesLocked ? "lock-closed" : "restaurant"} size={22} color="#C9A227" />
            <View className="flex-1">
              <Text className="text-base font-semibold text-foreground">{t("dishes.button")}</Text>
              <Text className="text-xs text-muted">
                {dishesLocked && dishesPointsRequired != null
                  ? t("rewards.unlocksAt", { count: dishesPointsRequired })
                  : t("dishes.subtitle")}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#C9A227" />
          </View>
        </Link>

        {hasShoppingList && (
          <Link href="/(client)/shopping">
            <View className="w-full flex-row items-center gap-3 rounded-3xl border border-accent-muted bg-surface-elevated px-5 py-4">
              <Ionicons name="cart" size={22} color="#C9A227" />
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">{t("shopping.button")}</Text>
                <Text className="text-xs text-muted">{t("shopping.subtitle")}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#C9A227" />
            </View>
          </Link>
        )}

        {plan && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pb-1">
              {WEEKDAY_ORDER.map((weekday) => {
                const dayMeals = mealsByWeekday.get(weekday);
                const isSelected = selectedWeekday === weekday;
                return (
                  <Pressable
                    key={weekday}
                    onPress={() => setSelectedWeekday(weekday)}
                    className={`flex-row items-center gap-2 rounded-full border px-4 py-2 ${
                      isSelected ? "border-accent bg-surface-elevated" : "border-border"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold uppercase tracking-wide ${
                        isSelected ? "text-accent" : "text-muted"
                      }`}
                    >
                      {weekdayLabels[weekday]}
                    </Text>
                    {dayMeals?.length ? (
                      <View className="h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5">
                        <Text className="text-xs font-bold text-background">{dayMeals.length}</Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            {dayTotalWarning ? (
              <View className="gap-1 rounded-2xl border px-3.5 py-3" style={{ borderColor: "rgba(217,164,65,0.55)", backgroundColor: "rgba(217,164,65,0.10)" }}>
                <Text className="text-[13px] leading-[19px] text-foreground">
                  {"⚠️ "}
                  {t(dayTotalWarning.diff > 0 ? "nutrition.dayTotalOver" : "nutrition.dayTotalUnder", {
                    day: selectedWeekday === new Date().getDay() ? t("nutrition.dayTotalToday") : weekdayNames[selectedWeekday],
                    total: formatKcal(dayTotalWarning.total),
                    diff: formatKcal(dayTotalWarning.diff),
                    plan: formatKcal(dayTotalWarning.plan),
                  })}
                </Text>
                {dayTotalWarning.meals.length > 0 ? (
                  <Text className="text-xs leading-[17px] text-muted">
                    {t("nutrition.dayTotalBecause", { meals: dayTotalWarning.meals.join(", ") })}
                  </Text>
                ) : null}
                {dayTotalWarning.dessertMeals.length > 0 ? (
                  <Text className="text-xs leading-[17px] text-muted">
                    {t("dessert.dayTotalBecause", { meals: dayTotalWarning.dessertMeals.join(", ") })}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {canCreateDish ? (
              <Pressable
                onPress={() =>
                  router.navigate({ pathname: "/(client)/dish-builder", params: { weekday: String(selectedWeekday) } })
                }
                className="h-12 flex-row items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-accent active:opacity-70"
              >
                <Ionicons name="add" size={18} color="#C9A227" />
                <Text className="text-[15px] font-bold text-accent">{t("dishBuilder.createButton")}</Text>
              </Pressable>
            ) : null}

            {visibleMeals.length === 0 ? (
              <Text className="text-base text-muted">{t("nutrition.noMealsForDay")}</Text>
            ) : (
              visibleMeals.map((meal, index) => {
                const swap = validSwapFor(meal);
                const adjusted = swap ? null : validAdjustmentFor(meal);
                const mealColor = MEAL_COLORS[index % MEAL_COLORS.length];
                if (adjusted) {
                  return (
                    <MealCard
                      key={meal.id}
                      meal={adjustedMeal(meal, adjusted.adjustment, t)}
                      accentColor={mealColor}
                      badge={t("dishBuilder.adjusted")}
                      swappableItemIds={swappableItemIds}
                      onSwapItem={setOpenSwapId}
                      footer={withDessert(
                        meal,
                        mealColor,
                        <View className="gap-2">
                          <Text className="text-xs text-muted">
                            {t(adjusted.fromDessert ? "dessert.adjustedBecause" : "dishBuilder.adjustedBecause", {
                              meal: adjusted.source.name,
                            })}
                          </Text>
                          <Pressable
                            onPress={() => removeAdjustments([meal.id])}
                            className="flex-row items-center gap-1.5 self-start active:opacity-70"
                          >
                            <Ionicons name="arrow-undo-outline" size={14} color="#9A9AA5" />
                            <Text className="text-[13px] text-muted underline">{t("dishBuilder.undoAdjust")}</Text>
                          </Pressable>
                        </View>
                      )}
                    />
                  );
                }
                if (!swap) {
                  return (
                    <MealCard
                      key={meal.id}
                      meal={meal}
                      accentColor={mealColor}
                      swappableItemIds={swappableItemIds}
                      onSwapItem={setOpenSwapId}
                      footer={withDessert(meal, mealColor, null)}
                    />
                  );
                }
                // Prato especial ("Quero este prato"): o nome do prato e o modo de preparação.
                const special = swap.special_dish ?? null;
                const specialName = special
                  ? pickText({ pt: special.name_pt, es: special.name_es, en: special.name_en }, i18n.language)
                  : null;
                return (
                  <MealCard
                    key={meal.id}
                    meal={swapAsMeal(meal, swap, t, i18n.language)}
                    accentColor="#3FAE6E"
                    badge={specialName ? t("dishBuilder.myDishNamed", { name: specialName }) : t("dishBuilder.myDish")}
                    footer={withDessert(
                      meal,
                      "#3FAE6E",
                      <View className="gap-2">
                        <Text className="text-xs text-muted">
                          {t("dishBuilder.totalsLine", { ...swap.totals })}
                        </Text>
                        {special ? (
                          <Pressable
                            onPress={() => router.navigate({ pathname: "/(client)/dishes", params: { dish: special.id } })}
                            className="flex-row items-center gap-1.5 self-start active:opacity-70"
                          >
                            <Ionicons name="book-outline" size={14} color="#C9A227" />
                            <Text className="text-[13px] font-semibold text-accent underline">{t("dishBuilder.viewPreparation")}</Text>
                          </Pressable>
                        ) : null}
                        <Pressable
                          onPress={() => {
                            removeSwaps([meal.id]);
                            refreshAdjustments();
                          }}
                          className="flex-row items-center gap-1.5 self-start active:opacity-70"
                        >
                          <Ionicons name="arrow-undo-outline" size={14} color="#9A9AA5" />
                          <Text className="text-[13px] text-muted underline">{t("dishBuilder.undo")}</Text>
                        </Pressable>
                      </View>
                    )}
                  />
                );
              })
            )}
          </>
        )}
      </ScrollView>
      <FoodSwapSheet item={openSwap?.item ?? null} result={openSwap?.result ?? null} onClose={() => setOpenSwapId(null)} />
    </SafeAreaView>
  );
}

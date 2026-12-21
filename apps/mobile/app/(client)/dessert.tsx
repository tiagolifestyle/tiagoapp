import { useCallback, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import SvgRoot, { Path as SvgPath } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import {
  chosenIngredients,
  foodEmoji,
  pickText,
  plainFoodName,
  planCompensation,
  recipePortion,
  recipeServings,
  servingFraction,
  specialDishGroups,
  type AdjustedItem,
  type Compensation,
  type Food,
  type MacroTotals,
  type SpecialDish,
  type SpecialDishIngredient,
} from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useNutritionPlan, type PlanMeal } from "@/hooks/useNutritionPlan";
import { useMealSwaps } from "@/hooks/useMealSwaps";
import { useMealAdjustments } from "@/hooks/useMealAdjustments";
import { loadSpecialDishIngredients } from "@/hooks/useSpecialDishes";
import { supabase } from "@/lib/supabase";

// Sobremesa para a família ("Quero esta sobremesa"): o cliente junta a sua porção (ex.: 1/8 da travessa) a uma
// refeição do plano, nos dias que escolher. A refeição fica igual; se o dia passar a meta, a app sugere baixar
// hidratos/gordura noutras refeições (como no hambúrguer).

// Ordem de exibição Segunda→Domingo (valores de Date.getDay(), 0=Domingo).
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const OK_COLOR = "#3FAE6E";
const WARN_COLOR = "#D9A441";
const GOLD = "#C9A227";
// Abaixo disto (kcal a mais no dia) não se sugere mexer noutras refeições.
const OVER_TOLERANCE_KCAL = 15;

interface MealSlot {
  order: number;
  name: string;
  byWeekday: Map<number, PlanMeal>;
}

function Chip({ label, selected, disabled, onPress }: { label: string; selected: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`rounded-full border px-3.5 py-2 ${selected ? "border-accent bg-surface-elevated" : "border-border"} ${
        disabled ? "opacity-35" : ""
      }`}
    >
      <Text className={`text-[13px] ${selected ? "font-bold text-accent" : "text-foreground"}`}>
        {selected ? "✓ " : ""}
        {label}
      </Text>
    </Pressable>
  );
}

function SectionLabel({ children }: { children: string }) {
  return <Text className="mt-2 text-xs font-bold uppercase tracking-widest text-accent">{children}</Text>;
}

// Mesmo truque dos outros desenhos (MuscleBody, WeightTile) para os tipos do react-native-svg.
const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; viewBox: string; children?: ReactNode }>;
const Path = SvgPath as unknown as ComponentType<{ d: string; fill: string; stroke: string; strokeWidth: number }>;

// Travessa dividida em `parts` fatias, com uma fatia pintada.
function PortionPie({ parts, selected }: { parts: number; selected: boolean }) {
  const r = 20;
  const c = 22;
  const slices = Array.from({ length: parts }, (_, index) => {
    const a0 = -Math.PI / 2 + (2 * Math.PI * index) / parts;
    const a1 = -Math.PI / 2 + (2 * Math.PI * (index + 1)) / parts;
    const d = `M${c},${c} L${(c + r * Math.cos(a0)).toFixed(2)},${(c + r * Math.sin(a0)).toFixed(2)} A${r},${r} 0 0 1 ${(
      c +
      r * Math.cos(a1)
    ).toFixed(2)},${(c + r * Math.sin(a1)).toFixed(2)} Z`;
    const fill = index === 0 ? (selected ? GOLD : "#8A8A94") : "rgba(138,138,148,0.18)";
    return <Path key={index} d={d} fill={fill} stroke="rgba(138,138,148,0.55)" strokeWidth={1} />;
  });
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      {slices}
    </Svg>
  );
}

export default function DessertScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { profile } = useAuth();
  const { dish: dishParam } = useLocalSearchParams<{ dish?: string }>();
  const { plan } = useNutritionPlan(profile?.id);
  const { swaps, refresh: refreshSwaps } = useMealSwaps(profile?.id);
  const { adjustments, refresh: refreshAdjustments } = useMealAdjustments(profile?.id);
  const weekdayLabels = t("workout.weekdaysShort", { returnObjects: true }) as string[];

  const [dish, setDish] = useState<SpecialDish | null>(null);
  const [items, setItems] = useState<SpecialDishIngredient[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [slotOrder, setSlotOrder] = useState<number | null>(null);
  const [days, setDays] = useState<number[]>([]);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [servings, setServings] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultDay, setResultDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    supabase
      .from("foods")
      .select("*")
      .eq("active", true)
      .then(({ data }) => setFoods((data ?? []) as Food[]));
  }, []);

  useEffect(() => {
    let active = true;
    setDish(null);
    setItems([]);
    if (!dishParam) return;
    supabase
      .from("special_dishes")
      .select("*")
      .eq("id", dishParam)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setDish((data as SpecialDish | null) ?? null);
      });
    loadSpecialDishIngredients(dishParam).then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, [dishParam]);

  const servingsList = useMemo(() => recipeServings(dish), [dish]);
  // Por defeito, a porção mais pequena (ex.: 1/8).
  const portionServings = servings != null && servingsList.includes(servings) ? servings : servingsList[servingsList.length - 1] ?? null;

  // Cada vez que se entra no ecrã, começa do zero.
  useFocusEffect(
    useCallback(() => {
      setSlotOrder(null);
      setDays([]);
      setChoice({});
      setServings(null);
      setShowResult(false);
      setSaveError(false);
      refreshSwaps();
      refreshAdjustments();
    }, [refreshSwaps, refreshAdjustments])
  );

  // Refeições do plano agrupadas pela posição no dia (pequeno-almoço, meio da manhã, almoço…).
  const slots = useMemo<MealSlot[]>(() => {
    const map = new Map<number, MealSlot>();
    for (const meal of plan?.meals ?? []) {
      if (meal.weekday == null) continue;
      const slot = map.get(meal.order_index) ?? { order: meal.order_index, name: meal.name, byWeekday: new Map() };
      slot.byWeekday.set(meal.weekday, meal);
      map.set(meal.order_index, slot);
    }
    return [...map.values()].sort((a, b) => a.order - b.order);
  }, [plan]);

  const slot = slots.find((item) => item.order === slotOrder) ?? null;
  const chosenDays = useMemo(
    () => (slot ? WEEKDAY_ORDER.filter((day) => days.includes(day) && slot.byWeekday.has(day)) : []),
    [slot, days]
  );

  const groups = useMemo(() => specialDishGroups(items), [items]);
  const chosen = useMemo(() => chosenIngredients(items, choice), [items, choice]);
  const chosenOptions = useMemo(
    () => chosen.filter((item) => groups.some((group) => group.options.some((option) => option.id === item.id))),
    [chosen, groups]
  );
  const portion = useMemo<MacroTotals | null>(
    () => (portionServings != null && items.length > 0 ? recipePortion(items, portionServings, choice) : null),
    [items, portionServings, choice]
  );

  const name = dish ? pickText({ pt: dish.name_pt, es: dish.name_es, en: dish.name_en }, locale) ?? "" : "";
  const optionLabel = chosenOptions.map((item) => plainFoodName(item.food, locale)).join(" · ");
  const fraction = portionServings != null ? servingFraction(portionServings) : "";

  const results = useMemo(
    () => (slot ? chosenDays.map((weekday) => ({ weekday, meal: slot.byWeekday.get(weekday)! })) : []),
    [slot, chosenDays]
  );

  // A porção passa a meta do dia (o plano já bate certo sem ela): sugestão para baixar outras refeições de cada dia.
  const compensations = useMemo<(Compensation | null)[]>(() => {
    if (!showResult || !portion || !plan) return [];
    const resultMealIds = new Set(results.map((result) => result.meal.id));
    return results.map((result) => {
      if (portion.kcal <= OVER_TOLERANCE_KCAL) return null;
      const others = plan.meals.filter((meal) => {
        if (meal.weekday !== result.weekday || meal.id === result.meal.id) return false;
        // Nunca em refeições que o cliente trocou, nem nas que já têm um ajuste de um prato ou de outra sobremesa.
        if (swaps.has(meal.id)) return false;
        const adjustment = adjustments.get(meal.id);
        return !adjustment || ((adjustment.source_kind ?? "swap") === "dessert" && resultMealIds.has(adjustment.source_meal_id));
      });
      return planCompensation(portion.kcal, others, foods);
    });
  }, [showResult, portion, plan, results, swaps, adjustments, foods]);
  const anyAdjust = compensations.some((compensation) => (compensation?.suggestions.length ?? 0) > 0);

  function toggleDay(day: number) {
    setDays((prev) => (prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]));
  }

  async function save(withAdjust: boolean) {
    if (!profile || !dish || !portion || portionServings == null || results.length === 0) return;
    setSaving(true);
    setSaveError(false);
    const fullChoice = Object.fromEntries(
      groups.map((group) => [group.key, chosenOptions.find((item) => group.options.some((option) => option.id === item.id))?.id ?? ""])
    );
    const optionName =
      chosenOptions.length > 0
        ? {
            pt: chosenOptions.map((item) => plainFoodName(item.food, "pt")).join(" · "),
            es: chosenOptions.map((item) => plainFoodName(item.food, "es")).join(" · "),
            en: chosenOptions.map((item) => plainFoodName(item.food, "en")).join(" · "),
          }
        : null;
    const { error } = await supabase.from("meal_desserts").upsert(
      results.map((result) => ({
        client_id: profile.id,
        meal_id: result.meal.id,
        special_dish_id: dish.id,
        servings: portionServings,
        choice: fullChoice,
        option_name: optionName,
        totals: portion,
      })),
      { onConflict: "client_id,meal_id" }
    );
    if (error) {
      setSaving(false);
      setSaveError(true);
      return;
    }
    // Ajustes antigos de uma sobremesa nestas refeições saem (a sobremesa mudou).
    const mealIds = results.map((result) => result.meal.id);
    await supabase
      .from("meal_adjustments")
      .delete()
      .eq("client_id", profile.id)
      .eq("source_kind", "dessert")
      .in("source_meal_id", mealIds);
    if (withAdjust) {
      const rows: { client_id: string; meal_id: string; source_meal_id: string; source_kind: "dessert"; items: AdjustedItem[] }[] = [];
      results.forEach((result, index) => {
        const compensation = compensations[index];
        if (!compensation) return;
        const byMeal = new Map<string, AdjustedItem[]>();
        for (const suggestion of compensation.suggestions) {
          const list = byMeal.get(suggestion.mealId) ?? [];
          list.push({ item_id: suggestion.item.id, from: suggestion.from, to: suggestion.to, unit: suggestion.unit });
          byMeal.set(suggestion.mealId, list);
        }
        byMeal.forEach((list, mealId) =>
          rows.push({ client_id: profile.id, meal_id: mealId, source_meal_id: result.meal.id, source_kind: "dessert", items: list })
        );
      });
      if (rows.length > 0) {
        const { error: adjustError } = await supabase.from("meal_adjustments").upsert(rows, { onConflict: "client_id,meal_id" });
        if (adjustError) {
          setSaving(false);
          setSaveError(true);
          return;
        }
      }
    }
    setSaving(false);
    router.navigate("/(client)/nutrition");
  }

  // ── Resultado ──
  if (showResult && portion && slot && results.length > 0) {
    const currentIndex = Math.max(0, results.findIndex((result) => result.weekday === resultDay));
    const current = results[currentIndex];
    const compensation = compensations[currentIndex] ?? null;
    const tiles: { value: string; label: string }[] = [
      { value: `${portion.kcal}`, label: "kcal" },
      { value: `${Math.round(portion.protein)}g`, label: t("nutrition.protein") },
      { value: `${Math.round(portion.carbs)}g`, label: t("dishBuilder.carbsShort") },
      { value: `${Math.round(portion.fat)}g`, label: t("nutrition.fat") },
    ];
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <ScrollView className="flex-1 px-5" contentContainerClassName="gap-3 pb-28">
          <Pressable onPress={() => setShowResult(false)} className="mt-4 flex-row items-center gap-3 self-start active:opacity-70" hitSlop={8}>
            <Ionicons name="chevron-back" size={22} color={GOLD} />
            <Text className="flex-shrink text-2xl font-semibold text-foreground">{t("dessert.resultTitle", { meal: slot.name })}</Text>
          </Pressable>
          <Text className="-mt-1 text-[15px] font-semibold text-accent">
            {[name, t("dessert.portionOption", { fraction }), optionLabel].filter(Boolean).join(" · ")}
          </Text>

          {results.length > 1 ? (
            <View className="flex-row gap-2">
              {results.map((result) => {
                const isOn = result.weekday === current.weekday;
                return (
                  <Pressable
                    key={result.weekday}
                    onPress={() => setResultDay(result.weekday)}
                    className={`flex-1 items-center rounded-xl border py-2.5 ${isOn ? "border-accent bg-surface-elevated" : "border-border"}`}
                  >
                    <Text className={`text-[13px] font-bold ${isOn ? "text-accent" : "text-muted"}`}>{weekdayLabels[result.weekday]}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View className="gap-2.5 rounded-3xl border border-border bg-surface p-4">
            <Text className="text-[13px] text-muted">
              {t("dessert.resultHint", { days: results.map((result) => weekdayLabels[result.weekday]).join(", "), fraction })}
            </Text>
            <View className="flex-row gap-2">
              {tiles.map((tile) => (
                <View key={tile.label} className="flex-1 items-center rounded-2xl bg-surface-elevated px-1 py-2.5">
                  <Text className="text-base font-extrabold text-foreground">{tile.value}</Text>
                  <Text className="text-[10px] text-muted" numberOfLines={1}>
                    {tile.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {compensation ? (
            <View className="gap-2 rounded-2xl border p-3.5" style={{ borderColor: `${WARN_COLOR}AA`, backgroundColor: `${WARN_COLOR}1F` }}>
              <Text className="text-[15px] font-bold text-foreground">{t("dessert.overTitle", { kcal: compensation.excess })}</Text>
              {compensation.suggestions.length > 0 ? (
                <>
                  <Text className="text-[13px] text-foreground">{t("dishBuilder.overIntro")}</Text>
                  {compensation.suggestions.map((suggestion) => (
                    <View
                      key={`${suggestion.mealId}-${suggestion.item.id}`}
                      className="flex-row items-center gap-2 rounded-xl bg-surface-elevated px-3 py-2.5"
                    >
                      <Text className="text-base">{foodEmoji(suggestion.food)}</Text>
                      <Text className="flex-1 text-[13px] text-foreground" numberOfLines={2}>
                        <Text className="font-bold">{suggestion.mealName}</Text> · {suggestion.item.food_name}
                      </Text>
                      <Text className="text-[13px] text-foreground">
                        <Text className="text-muted line-through">
                          {suggestion.from}
                          {suggestion.unit ?? ""}
                        </Text>
                        {" → "}
                        <Text className="font-bold">
                          {suggestion.to}
                          {suggestion.unit ?? ""}
                        </Text>
                      </Text>
                    </View>
                  ))}
                  <Text className="text-[13px] font-semibold text-foreground">
                    {compensation.remaining > 10
                      ? t("dishBuilder.overLeft", { kcal: compensation.remaining })
                      : t("dishBuilder.overOnTarget")}
                  </Text>
                  <Text className="text-xs leading-[18px] text-muted">{t("dishBuilder.overProtein")}</Text>
                </>
              ) : (
                <Text className="text-[13px] text-foreground">{t("dishBuilder.overNoRoom", { kcal: compensation.excess })}</Text>
              )}
              {results.length > 1 ? <Text className="text-xs text-muted">{t("dishBuilder.overPerDay")}</Text> : null}
            </View>
          ) : null}

          {anyAdjust ? (
            <>
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => save(true)}
                  disabled={saving}
                  className="h-12 flex-1 items-center justify-center rounded-2xl active:opacity-80"
                  style={{ backgroundColor: OK_COLOR }}
                >
                  {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-[15px] font-extrabold text-white">{t("dishBuilder.accept")}</Text>}
                </Pressable>
                <Pressable
                  onPress={() => save(false)}
                  disabled={saving}
                  className="h-12 flex-1 items-center justify-center rounded-2xl border border-border active:opacity-70"
                >
                  <Text className="text-[15px] font-bold text-muted">{t("dishBuilder.decline")}</Text>
                </Pressable>
              </View>
              <Text className="text-xs leading-[18px] text-muted">{t("dessert.overRules")}</Text>
            </>
          ) : null}

          <Text className="text-[13px] leading-5 text-muted">{t("dessert.repeatNote")}</Text>
          {saveError ? <Text className="text-sm text-danger">{t("dishBuilder.saveError")}</Text> : null}
        </ScrollView>

        {!anyAdjust ? (
          <View className="absolute bottom-5 left-5 right-5">
            <Pressable
              onPress={() => save(false)}
              disabled={saving}
              className={`h-[52px] items-center justify-center rounded-2xl bg-accent active:opacity-80 ${saving ? "opacity-60" : ""}`}
            >
              {saving ? (
                <ActivityIndicator color="#0B0B0F" />
              ) : (
                <Text className="text-base font-extrabold" style={{ color: "#0B0B0F" }}>
                  {t("dessert.save")}
                </Text>
              )}
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>
    );
  }

  // ── Escolher refeição, dias, alternativas e a porção ──
  const canShow = slot != null && chosenDays.length > 0 && portion != null;
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-2.5 pb-28">
        <Pressable
          onPress={() =>
            dishParam
              ? router.navigate({ pathname: "/(client)/dishes", params: { dish: dishParam } })
              : router.navigate("/(client)/nutrition")
          }
          className="mt-4 flex-row items-center gap-3 self-start active:opacity-70"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={GOLD} />
          <Text className="flex-shrink text-2xl font-semibold text-foreground">{name}</Text>
        </Pressable>

        <SectionLabel>{t("dessert.stepMeal")}</SectionLabel>
        <View className="flex-row flex-wrap gap-2">
          {slots.map((item) => (
            <Chip key={item.order} label={item.name} selected={slotOrder === item.order} onPress={() => setSlotOrder(item.order)} />
          ))}
        </View>

        <SectionLabel>{t("dessert.stepDays")}</SectionLabel>
        <View className="flex-row flex-wrap gap-2">
          {WEEKDAY_ORDER.map((day) => (
            <Chip
              key={day}
              label={weekdayLabels[day]}
              selected={chosenDays.includes(day) || (!slot && days.includes(day))}
              disabled={slot != null && !slot.byWeekday.has(day)}
              onPress={() => toggleDay(day)}
            />
          ))}
        </View>

        {groups.map((group, index) => {
          const picked = chosenOptions.find((item) => group.options.some((option) => option.id === item.id))?.id;
          return (
            <View key={group.key} className="gap-2.5">
              <SectionLabel>{`${index + 3}. ${pickText(group.label, locale) ?? ""}`}</SectionLabel>
              <View className="flex-row flex-wrap gap-2">
                {group.options.map((option) => (
                  <Chip
                    key={option.id}
                    label={plainFoodName(option.food, locale)}
                    selected={picked === option.id}
                    onPress={() => setChoice((prev) => ({ ...prev, [group.key]: option.id }))}
                  />
                ))}
              </View>
            </View>
          );
        })}

        {servingsList.length > 0 ? (
          <>
            <SectionLabel>{t("dessert.stepPortion", { n: groups.length + 3 })}</SectionLabel>
            <View className="flex-row gap-2.5">
              {servingsList.map((value) => {
                const isOn = value === portionServings;
                const kcal = recipePortion(items, value, choice).kcal;
                return (
                  <Pressable
                    key={value}
                    onPress={() => setServings(value)}
                    className={`flex-1 items-center gap-1 rounded-2xl border-[1.5px] px-2 py-3 active:opacity-80 ${
                      isOn ? "border-accent bg-surface-elevated" : "border-border"
                    }`}
                  >
                    <PortionPie parts={value} selected={isOn} />
                    <Text className={`text-[15px] font-bold ${isOn ? "text-accent" : "text-foreground"}`}>
                      {isOn ? "✓ " : ""}
                      {t("dessert.portionOption", { fraction: servingFraction(value) })}
                    </Text>
                    <Text className="text-xs text-muted">{kcal} kcal</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        <Text className="mt-1 text-[13px] leading-5 text-muted">{t("dessert.joinsNote")}</Text>
      </ScrollView>

      <View className="absolute bottom-5 left-5 right-5">
        <Pressable
          onPress={() => {
            setResultDay(chosenDays[0] ?? null);
            setSaveError(false);
            setShowResult(true);
          }}
          disabled={!canShow}
          className={`h-[52px] items-center justify-center rounded-2xl bg-accent active:opacity-80 ${canShow ? "" : "opacity-40"}`}
        >
          <Text className="text-base font-extrabold" style={{ color: "#0B0B0F" }}>
            {t("dessert.showDay")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

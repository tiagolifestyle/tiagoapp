import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  BURGER_BREADS,
  BURGER_CHEESES,
  BURGER_EXTRAS,
  BURGER_MEATS,
  BURGER_SAUCES,
  DEFAULT_BURGER,
  burgerDrawing,
  burgerParts,
  chosenIngredients,
  dishItem,
  foodEmoji,
  mealTarget,
  parseMealKcal,
  pickFoodName,
  pickText,
  planCompensation,
  solveBurger,
  solveDish,
  solveSpecialDish,
  specialDishGroups,
  totalsOf,
  videoSearchKey,
  withBurgerPieces,
  type AdjustedItem,
  type BurgerConfig,
  type BurgerDrawing as BurgerDrawingSpec,
  type BurgerPart,
  type Compensation,
  type Food,
  type MacroTotals,
  type ScannedFood,
  type SolvedDish,
  type SpecialDish,
  type SpecialDishIngredient,
} from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useNutritionPlan, type PlanMeal } from "@/hooks/useNutritionPlan";
import { useMealSwaps } from "@/hooks/useMealSwaps";
import { useMealAdjustments } from "@/hooks/useMealAdjustments";
import { loadSpecialDishIngredients } from "@/hooks/useSpecialDishes";
import { supabase } from "@/lib/supabase";
import { cookedNote, itemNote } from "@/lib/dishDisplay";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";
import { BurgerDrawing } from "@/components/BurgerDrawing";

// Ordem de exibição Segunda→Domingo (valores de Date.getDay(), 0=Domingo).
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const OK_COLOR = "#3FAE6E";
const WARN_COLOR = "#D9A441";
// Abaixo disto (kcal acima da meta) não se sugere mexer noutras refeições.
const OVER_TOLERANCE_KCAL = 15;

interface MealSlot {
  order: number;
  name: string;
  byWeekday: Map<number, { meal: PlanMeal; kcal: number }>;
}

interface DayResult {
  weekday: number;
  meal: PlanMeal;
  target: MacroTotals;
  solved: SolvedDish;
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

// Desenho a partir das escolhas (no ecrã de montar o hambúrguer).
function drawingFromConfig(config: BurgerConfig): BurgerDrawingSpec {
  return { ...config, cheeseSlices: config.cheese === "none" ? 0 : 1 };
}

function maxGramsFor(part: BurgerPart) {
  if (part.piece) return part.piece.grams * (part.piece.kind === "bun" ? 2 : 4);
  return part.adjustable ? 300 : 200;
}

function StepButton({ icon, onPress, disabled }: { icon: "remove" | "add"; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      className={`h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-accent active:opacity-70 ${disabled ? "opacity-30" : ""}`}
    >
      <Ionicons name={icon} size={16} color="#C9A227" />
    </Pressable>
  );
}

export default function DishBuilderScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { profile } = useAuth();
  const { weekday: weekdayParam, special: specialParam } = useLocalSearchParams<{ weekday?: string; special?: string }>();
  const { plan } = useNutritionPlan(profile?.id);
  const { swaps, refresh: refreshSwaps } = useMealSwaps(profile?.id);
  const { adjustments, refresh: refreshAdjustments } = useMealAdjustments(profile?.id);
  const weekdayLabels = t("workout.weekdaysShort", { returnObjects: true }) as string[];

  const [foods, setFoods] = useState<Food[]>([]);
  const [slotOrder, setSlotOrder] = useState<number | null>(null);
  const [days, setDays] = useState<number[]>([]);
  const [selected, setSelected] = useState<Food[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DayResult[] | null>(null);
  const [resultDay, setResultDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const searchRef = useRef<TextInput>(null);
  // Modelo Hambúrguer
  const [burgerMode, setBurgerMode] = useState(false);
  const [burger, setBurger] = useState<BurgerConfig>(DEFAULT_BURGER);
  const [needMealHint, setNeedMealHint] = useState(false);
  const [resultBurger, setResultBurger] = useState<{ config: BurgerConfig; parts: BurgerPart[] } | null>(null);
  // "Quero outras quantidades": gramas escolhidos pelo cliente (id do alimento → gramas).
  const [custom, setCustom] = useState<Map<string, number> | null>(null);
  // Prato especial ("Quero este prato"): a porção de 1 pessoa e a alternativa escolhida (ex.: Parmesão ou Burrata).
  const [specialDish, setSpecialDish] = useState<SpecialDish | null>(null);
  const [specialItems, setSpecialItems] = useState<SpecialDishIngredient[]>([]);
  const [specialChoice, setSpecialChoice] = useState<Record<string, string>>({});
  const isSpecial = Boolean(specialParam);

  useEffect(() => {
    supabase
      .from("foods")
      .select("*")
      .eq("active", true)
      .order("order_index", { ascending: true })
      .order("is_cooked", { ascending: true })
      .then(({ data }) => setFoods((data ?? []) as Food[]));
  }, []);

  useEffect(() => {
    let active = true;
    setSpecialDish(null);
    setSpecialItems([]);
    if (!specialParam) return;
    supabase
      .from("special_dishes")
      .select("*")
      .eq("id", specialParam)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setSpecialDish((data as SpecialDish | null) ?? null);
      });
    loadSpecialDishIngredients(specialParam).then((items) => {
      if (active) setSpecialItems(items);
    });
    return () => {
      active = false;
    };
  }, [specialParam]);
  const specialGroups = useMemo(() => specialDishGroups(specialItems), [specialItems]);
  const specialChosen = useMemo(() => chosenIngredients(specialItems, specialChoice), [specialItems, specialChoice]);
  const specialName = specialDish ? pickText({ pt: specialDish.name_pt, es: specialDish.name_es, en: specialDish.name_en }, locale) : null;
  const specialSpices = specialDish
    ? pickText({ pt: specialDish.spices_pt, es: specialDish.spices_es, en: specialDish.spices_en }, locale)
    : null;

  // Cada vez que se entra no ecrã, começa do zero (com o dia que estava aberto no Plano alimentar).
  useFocusEffect(
    useCallback(() => {
      setSlotOrder(null);
      setDays(weekdayParam != null ? [Number(weekdayParam)] : []);
      setSelected([]);
      setQuery("");
      setResults(null);
      setSaveError(false);
      setScannerOpen(false);
      setBurgerMode(false);
      setBurger(DEFAULT_BURGER);
      setNeedMealHint(false);
      setResultBurger(null);
      setCustom(null);
      setSpecialChoice({});
      refreshSwaps();
      refreshAdjustments();
    }, [weekdayParam, refreshSwaps, refreshAdjustments])
  );

  // Refeições do plano agrupadas pela posição no dia (pequeno-almoço, meio da manhã, almoço…).
  const slots = useMemo<MealSlot[]>(() => {
    const map = new Map<number, MealSlot>();
    for (const meal of plan?.meals ?? []) {
      if (meal.weekday == null) continue;
      const kcal = parseMealKcal(meal.notes);
      if (kcal == null) continue;
      const slot = map.get(meal.order_index) ?? { order: meal.order_index, name: meal.name, byWeekday: new Map() };
      slot.byWeekday.set(meal.weekday, { meal, kcal });
      map.set(meal.order_index, slot);
    }
    return [...map.values()].sort((a, b) => a.order - b.order);
  }, [plan]);

  const slot = slots.find((item) => item.order === slotOrder) ?? null;
  const chosenDays = slot ? WEEKDAY_ORDER.filter((day) => days.includes(day) && slot.byWeekday.has(day)) : [];

  const searchKey = videoSearchKey(query);
  const searchResults = searchKey
    ? foods
        .filter(
          (food) =>
            !selected.some((item) => item.id === food.id) &&
            (videoSearchKey(pickFoodName(food, locale)).includes(searchKey) || videoSearchKey(food.name_pt).includes(searchKey))
        )
        .slice(0, 8)
    : [];

  const burgerPartsList = useMemo(() => burgerParts(burger, foods), [burger, foods]);

  // Quantidades escolhidas pelo cliente (hambúrguer): os mesmos gramas em todos os dias escolhidos.
  const customItems = useMemo(() => {
    if (!custom || !resultBurger) return null;
    const parts = resultBurger.parts.filter((part) => (custom.get(part.food.id) ?? 0) > 0);
    return withBurgerPieces(
      parts.map((part) => dishItem(part.food, custom.get(part.food.id) ?? 0)),
      resultBurger.parts
    );
  }, [custom, resultBurger]);
  const customTotals = useMemo<MacroTotals | null>(() => {
    if (!custom || !resultBurger) return null;
    const totals = totalsOf(
      resultBurger.parts.map((part) => part.food),
      resultBurger.parts.map((part) => custom.get(part.food.id) ?? 0)
    );
    return {
      kcal: Math.round(totals.kcal),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
    };
  }, [custom, resultBurger]);

  // Se as quantidades escolhidas passam a meta: sugestão para baixar outras refeições de cada dia.
  const compensations = useMemo<(Compensation | null)[]>(() => {
    if (!results || !customTotals || !plan) return [];
    const resultMealIds = new Set(results.map((result) => result.meal.id));
    return results.map((result) => {
      const excess = customTotals.kcal - result.target.kcal;
      if (excess <= OVER_TOLERANCE_KCAL) return null;
      const others = plan.meals.filter((meal) => {
        if (meal.weekday !== result.weekday || meal.id === result.meal.id) return false;
        // Nunca em refeições que o cliente já trocou, nem nas que já têm um ajuste de outro prato.
        if (swaps.has(meal.id)) return false;
        const adjustment = adjustments.get(meal.id);
        return !adjustment || ((adjustment.source_kind ?? "swap") === "swap" && resultMealIds.has(adjustment.source_meal_id));
      });
      return planCompensation(excess, others, foods);
    });
  }, [results, customTotals, plan, swaps, adjustments, foods]);
  const anyAdjust = compensations.some((compensation) => (compensation?.suggestions.length ?? 0) > 0);

  function toggleDay(day: number) {
    setDays((prev) => (prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]));
  }

  function calculate() {
    if (!slot || !plan) return;
    const parts = burgerMode ? burgerPartsList : null;
    if (burgerMode && !parts) return;
    const computed = chosenDays.map((weekday) => {
      const { meal, kcal } = slot.byWeekday.get(weekday)!;
      const target = mealTarget(plan, kcal);
      const solved = isSpecial
        ? solveSpecialDish(specialChosen, target)
        : parts
          ? solveBurger(parts, target)
          : solveDish(selected, target);
      return { weekday, meal, target, solved };
    });
    setResults(computed);
    setResultDay(computed[0]?.weekday ?? null);
    setResultBurger(parts ? { config: burger, parts } : null);
    setCustom(null);
    setSaveError(false);
  }

  async function save(withAdjust = false) {
    if (!results || !profile) return;
    setSaving(true);
    setSaveError(false);
    const useCustom = customItems != null && customTotals != null;
    const { error } = await supabase.from("meal_swaps").upsert(
      results.map((result) => ({
        client_id: profile.id,
        meal_id: result.meal.id,
        items: useCustom ? customItems : result.solved.items,
        totals: useCustom ? customTotals : result.solved.totals,
        target: result.target,
        // Um prato normal por cima de um prato especial apaga a ligação ao prato especial.
        special_dish_id: isSpecial && specialDish ? specialDish.id : null,
      })),
      { onConflict: "client_id,meal_id" }
    );
    if (error) {
      setSaving(false);
      setSaveError(true);
      return;
    }
    // Ajustes antigos ligados a estas refeições saem (a refeição foi trocada, ou o prato que os causou mudou).
    const mealIds = results.map((result) => result.meal.id);
    await supabase.from("meal_adjustments").delete().eq("client_id", profile.id).in("meal_id", mealIds);
    await supabase
      .from("meal_adjustments")
      .delete()
      .eq("client_id", profile.id)
      .eq("source_kind", "swap")
      .in("source_meal_id", mealIds);
    if (withAdjust) {
      const rows: { client_id: string; meal_id: string; source_meal_id: string; items: AdjustedItem[] }[] = [];
      results.forEach((result, index) => {
        const compensation = compensations[index];
        if (!compensation) return;
        const byMeal = new Map<string, AdjustedItem[]>();
        for (const suggestion of compensation.suggestions) {
          const list = byMeal.get(suggestion.mealId) ?? [];
          list.push({ item_id: suggestion.item.id, from: suggestion.from, to: suggestion.to, unit: suggestion.unit });
          byMeal.set(suggestion.mealId, list);
        }
        byMeal.forEach((items, mealId) =>
          rows.push({ client_id: profile.id, meal_id: mealId, source_meal_id: result.meal.id, items })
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
  if (results) {
    const currentIndex = Math.max(0, results.findIndex((result) => result.weekday === resultDay));
    const current = results[currentIndex];
    const isCustom = custom != null && customTotals != null;
    const totals = isCustom ? customTotals : current.solved.totals;
    const issuesByMacro = new Map(current.solved.issues.map((issue) => [issue.macro, issue]));
    const compensation = isCustom ? compensations[currentIndex] ?? null : null;
    const showBottomSave = !(isCustom && anyAdjust);
    const tiles: { key: keyof MacroTotals; label: string; unit: string }[] = [
      { key: "kcal", label: "kcal", unit: "" },
      { key: "protein", label: t("nutrition.protein"), unit: "g" },
      { key: "carbs", label: t("dishBuilder.carbsShort"), unit: "g" },
      { key: "fat", label: t("nutrition.fat"), unit: "g" },
    ];
    const gramsNow = isCustom ? custom : new Map(current.solved.items.map((item) => [item.food_id, item.grams]));
    const adjustableIds = new Set(specialChosen.filter((item) => item.adjustable).map((item) => item.food_id));
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <ScrollView className="flex-1 px-5" contentContainerClassName="gap-3 pb-28">
          <Pressable onPress={() => setResults(null)} className="mt-4 flex-row items-center gap-3 self-start active:opacity-70" hitSlop={8}>
            <Ionicons name="chevron-back" size={22} color="#C9A227" />
            <Text className="text-2xl font-semibold text-foreground">{t("dishBuilder.resultTitle", { meal: slot?.name ?? "" })}</Text>
          </Pressable>
          {isSpecial && specialName ? <Text className="-mt-1 text-[15px] font-semibold text-accent">{specialName}</Text> : null}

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

          {resultBurger ? (
            <View className="items-center rounded-3xl border border-border bg-surface-elevated py-2">
              <BurgerDrawing spec={burgerDrawing(resultBurger.config, resultBurger.parts, gramsNow)} width={190} />
            </View>
          ) : null}

          <View className="gap-2.5 rounded-3xl border border-border bg-surface p-4">
            <Text className="text-[13px] text-muted">
              {t("dishBuilder.dayTarget", { day: weekdayLabels[current.weekday], kcal: Math.round(current.target.kcal) })}
            </Text>
            {isCustom && resultBurger ? (
              <>
                <Text className="text-[13px] text-muted">{t("dishBuilder.customHint")}</Text>
                {resultBurger.parts.map((part) => {
                  const grams = custom.get(part.food.id) ?? 0;
                  const item = dishItem(part.food, grams);
                  const pieces = part.piece ? Math.round(grams / part.piece.grams) : null;
                  const note = grams > 0 ? cookedNote(item, t) : null;
                  const change = (delta: number) =>
                    setCustom((prev) => {
                      const next = new Map(prev ?? []);
                      next.set(part.food.id, Math.min(maxGramsFor(part), Math.max(part.min, grams + delta)));
                      return next;
                    });
                  return (
                    <View key={part.food.id} className="flex-row items-center gap-3">
                      <Text className="text-lg">{foodEmoji(part.food)}</Text>
                      <View className="flex-1">
                        <Text className="text-[14px] text-foreground">{pickFoodName(part.food, locale)}</Text>
                        {note ? <Text className="text-xs text-accent">{note}</Text> : null}
                      </View>
                      <StepButton icon="remove" onPress={() => change(-part.step)} disabled={grams <= part.min} />
                      <View className="min-w-[64px] items-center">
                        <Text className="text-[14px] font-bold text-foreground">
                          {pieces != null && part.piece ? t(`dishBuilder.piece_${part.piece.kind}`, { count: pieces }) : `${grams}${part.food.unit}`}
                        </Text>
                        {pieces != null ? <Text className="text-[10px] text-muted">{`${grams}${part.food.unit}`}</Text> : null}
                      </View>
                      <StepButton icon="add" onPress={() => change(part.step)} disabled={grams >= maxGramsFor(part)} />
                    </View>
                  );
                })}
              </>
            ) : (
              current.solved.items.map((item) => {
                const baseNote = itemNote(item, t);
                // Prato especial: os ingredientes que a app mexe dizem "A app ajustou".
                const note =
                  isSpecial && adjustableIds.has(item.food_id)
                    ? [t("dishBuilder.specialAdjusted"), baseNote].filter(Boolean).join(" · ")
                    : baseNote;
                return (
                  <View key={item.food_id} className="gap-0.5">
                    <View className="flex-row items-center justify-between">
                      <Text className="flex-1 pr-3 text-[15px] text-foreground">{pickFoodName(item, locale)}</Text>
                      <Text className="text-[15px] font-bold text-foreground">
                        {item.grams}
                        {item.unit}
                      </Text>
                    </View>
                    {note ? <Text className="text-xs text-accent">{note}</Text> : null}
                  </View>
                );
              })
            )}
            {isSpecial && specialSpices ? (
              <Text className="text-xs leading-[18px] text-muted">{t("dishBuilder.spicesLine", { text: specialSpices })}</Text>
            ) : null}
            <View className="mt-1 flex-row gap-2">
              {tiles.map((tile) => {
                const ok = !issuesByMacro.has(tile.key);
                return (
                  <View key={tile.key} className="flex-1 items-center rounded-2xl bg-surface-elevated px-1 py-2.5">
                    <Text className="text-base font-extrabold text-foreground">
                      {totals[tile.key]}
                      {tile.unit}
                    </Text>
                    <Text className="text-[10px] text-muted" numberOfLines={1}>
                      {tile.label}
                    </Text>
                    {/* "objetivo" numa linha e o número noutra, para não ficar cortado em ecrãs estreitos. */}
                    <Text
                      className={`mt-0.5 text-[10px] ${isCustom ? "text-muted" : "font-bold"}`}
                      style={isCustom ? undefined : { color: ok ? OK_COLOR : WARN_COLOR }}
                      numberOfLines={1}
                    >
                      {isCustom ? "" : ok ? "✓ " : "⚠ "}
                      {t("dishBuilder.targetLabel")}
                    </Text>
                    <Text
                      className={`text-[10px] ${isCustom ? "text-muted" : "font-bold"}`}
                      style={isCustom ? undefined : { color: ok ? OK_COLOR : WARN_COLOR }}
                      numberOfLines={1}
                    >
                      {Math.round(current.target[tile.key])}
                      {tile.unit}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {!isCustom && current.solved.issues.length > 0 ? (
            <View className="gap-1.5 rounded-2xl border p-3.5" style={{ borderColor: `${WARN_COLOR}88`, backgroundColor: `${WARN_COLOR}14` }}>
              <Text className="text-[13px] font-bold" style={{ color: WARN_COLOR }}>
                {t("dishBuilder.issuesTitle")}
              </Text>
              {current.solved.issues.map((issue) => (
                <Text key={`${issue.macro}-${issue.direction}`} className="text-[13px] text-foreground">
                  • {t(`dishBuilder.${isSpecial ? "specialIssue" : "issue"}_${issue.macro}_${issue.direction}`)}
                </Text>
              ))}
              {isSpecial ? <Text className="text-xs leading-[18px] text-muted">{t("dishBuilder.specialIssueHint")}</Text> : null}
            </View>
          ) : null}

          {isSpecial ? <Text className="text-[13px] leading-5 text-muted">{t("dishBuilder.specialNote")}</Text> : null}

          {resultBurger && !isCustom ? (
            <>
              <Text className="text-[13px] leading-5 text-muted">{t("dishBuilder.burgerMeatNote")}</Text>
              <Pressable
                onPress={() => setCustom(new Map(current.solved.items.map((item) => [item.food_id, item.grams])))}
                className="h-12 items-center justify-center rounded-2xl border-[1.5px] border-accent active:opacity-70"
              >
                <Text className="text-[15px] font-bold text-accent">{t("dishBuilder.customButton")}</Text>
              </Pressable>
            </>
          ) : null}

          {isCustom ? (
            <Pressable onPress={() => setCustom(null)} className="flex-row items-center gap-1.5 self-start active:opacity-70">
              <Ionicons name="arrow-undo-outline" size={14} color="#9A9AA5" />
              <Text className="text-[13px] text-muted underline">{t("dishBuilder.customBack")}</Text>
            </Pressable>
          ) : null}

          {compensation ? (
            <View className="gap-2 rounded-2xl border p-3.5" style={{ borderColor: `${WARN_COLOR}AA`, backgroundColor: `${WARN_COLOR}1F` }}>
              <Text className="text-[15px] font-bold text-foreground">{t("dishBuilder.overTitle", { kcal: compensation.excess })}</Text>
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

          {isCustom && anyAdjust ? (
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
              <Text className="text-xs leading-[18px] text-muted">{t("dishBuilder.overRules")}</Text>
            </>
          ) : null}

          {results.length > 1 ? <Text className="text-[13px] leading-5 text-muted">{t("dishBuilder.perDayNote")}</Text> : null}
          <Text className="text-[13px] leading-5 text-muted">{t("dishBuilder.repeatNote")}</Text>
          {saveError ? <Text className="text-sm text-danger">{t("dishBuilder.saveError")}</Text> : null}
        </ScrollView>

        {showBottomSave ? (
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
                  {t("dishBuilder.save")}
                </Text>
              )}
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>
    );
  }

  // ── Montar o hambúrguer ──
  if (burgerMode) {
    const canCalculateBurger = slot != null && chosenDays.length > 0 && burgerPartsList != null;
    const single = <K extends keyof BurgerConfig>(key: K, value: BurgerConfig[K]) => setBurger((prev) => ({ ...prev, [key]: value }));
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <ScrollView className="flex-1 px-5" contentContainerClassName="gap-2.5 pb-28">
          <Pressable onPress={() => setBurgerMode(false)} className="mt-4 flex-row items-center gap-3 self-start active:opacity-70" hitSlop={8}>
            <Ionicons name="chevron-back" size={22} color="#C9A227" />
            <Text className="text-2xl font-semibold text-foreground">{t("dishBuilder.burgerTitle")}</Text>
          </Pressable>
          {slot ? (
            <Text className="text-[13px] text-muted">
              {slot.name} · {chosenDays.map((day) => weekdayLabels[day]).join(", ")}
            </Text>
          ) : null}

          <View className="items-center rounded-3xl border border-border bg-surface-elevated pb-2 pt-1">
            <BurgerDrawing spec={drawingFromConfig(burger)} width={250} />
            <Text className="text-xs text-muted">{t("dishBuilder.burgerDrawingHint")}</Text>
          </View>
          {burgerPartsList == null && foods.length > 0 ? (
            <Text className="text-[13px]" style={{ color: WARN_COLOR }}>
              {t("dishBuilder.burgerMissing")}
            </Text>
          ) : null}

          <SectionLabel>{t("dishBuilder.burgerBread")}</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {BURGER_BREADS.map((value) => (
              <Chip key={value} label={t(`dishBuilder.bread_${value}`)} selected={burger.bread === value} onPress={() => single("bread", value)} />
            ))}
          </View>
          <SectionLabel>{t("dishBuilder.burgerMeat")}</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {BURGER_MEATS.map((value) => (
              <Chip key={value} label={t(`dishBuilder.meat_${value}`)} selected={burger.meat === value} onPress={() => single("meat", value)} />
            ))}
          </View>
          <SectionLabel>{t("dishBuilder.burgerCheese")}</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {BURGER_CHEESES.map((value) => (
              <Chip key={value} label={t(`dishBuilder.cheese_${value}`)} selected={burger.cheese === value} onPress={() => single("cheese", value)} />
            ))}
          </View>
          <SectionLabel>{t("dishBuilder.burgerExtras")}</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {BURGER_EXTRAS.map((value) => (
              <Chip
                key={value}
                label={t(`dishBuilder.extra_${value}`)}
                selected={burger.extras.includes(value)}
                onPress={() =>
                  setBurger((prev) => ({
                    ...prev,
                    extras: prev.extras.includes(value) ? prev.extras.filter((item) => item !== value) : [...prev.extras, value],
                  }))
                }
              />
            ))}
          </View>
          <SectionLabel>{t("dishBuilder.burgerSauce")}</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {BURGER_SAUCES.map((value) => (
              <Chip key={value} label={t(`dishBuilder.sauce_${value}`)} selected={burger.sauce === value} onPress={() => single("sauce", value)} />
            ))}
          </View>
        </ScrollView>

        <View className="absolute bottom-5 left-5 right-5">
          <Pressable
            onPress={calculate}
            disabled={!canCalculateBurger}
            className={`h-[52px] items-center justify-center rounded-2xl bg-accent active:opacity-80 ${canCalculateBurger ? "" : "opacity-40"}`}
          >
            <Text className="text-base font-extrabold" style={{ color: "#0B0B0F" }}>
              {t("dishBuilder.calculate")}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ── Escolher refeição, dias e ingredientes ──
  const canCalculate = slot != null && chosenDays.length > 0 && (isSpecial ? specialChosen.length > 0 : selected.length > 0);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-2.5 pb-28" keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() =>
            specialParam
              ? router.navigate({ pathname: "/(client)/dishes", params: { dish: specialParam } })
              : router.navigate("/(client)/nutrition")
          }
          className="mt-4 flex-row items-center gap-3 self-start active:opacity-70"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color="#C9A227" />
          <Text className="flex-shrink text-2xl font-semibold text-foreground">
            {isSpecial ? specialName ?? "" : t("dishBuilder.title")}
          </Text>
        </Pressable>

        <SectionLabel>{t("dishBuilder.stepMeal")}</SectionLabel>
        <View className="flex-row flex-wrap gap-2">
          {slots.map((item) => (
            <Chip key={item.order} label={item.name} selected={slotOrder === item.order} onPress={() => setSlotOrder(item.order)} />
          ))}
        </View>

        <SectionLabel>{t("dishBuilder.stepDays")}</SectionLabel>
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

        {isSpecial ? (
          specialGroups.map((group, index) => {
            const picked = specialChosen.find((item) => group.options.some((option) => option.id === item.id))?.id;
            return (
              <Fragment key={group.key}>
                <SectionLabel>{`${index + 3}. ${pickText(group.label, locale) ?? ""}`}</SectionLabel>
                <View className="flex-row flex-wrap gap-2">
                  {group.options.map((option) => (
                    <Chip
                      key={option.id}
                      label={pickFoodName(option.food, locale)}
                      selected={picked === option.id}
                      onPress={() => setSpecialChoice((prev) => ({ ...prev, [group.key]: option.id }))}
                    />
                  ))}
                </View>
              </Fragment>
            );
          })
        ) : (
          <>
          <SectionLabel>{t("dishBuilder.stepIngredients")}</SectionLabel>
          <Pressable
            onPress={() => {
              if (!slot || chosenDays.length === 0) {
                setNeedMealHint(true);
                return;
              }
              setNeedMealHint(false);
              setBurgerMode(true);
            }}
            className="flex-row items-center gap-3.5 rounded-2xl border-2 border-accent px-3.5 py-3 active:opacity-80"
            style={{ backgroundColor: "rgba(201,162,39,0.10)" }}
          >
            <Text style={{ fontSize: 30 }}>🍔</Text>
            <View className="flex-1">
              <Text className="text-base font-bold text-foreground">{t("dishBuilder.modelBurger")}</Text>
              <Text className="text-xs text-muted">{t("dishBuilder.modelBurgerSub")}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#C9A227" />
          </Pressable>
          {needMealHint && (!slot || chosenDays.length === 0) ? (
            <Text className="text-xs" style={{ color: WARN_COLOR }}>
              {t("dishBuilder.modelNeedMeal")}
            </Text>
          ) : null}
          <View className="my-1 flex-row items-center gap-2.5">
            <View className="h-px flex-1 bg-border" />
            <Text className="text-xs text-muted">{t("dishBuilder.orIngredients")}</Text>
            <View className="h-px flex-1 bg-border" />
          </View>
          <View className="flex-row gap-2">
            <View className="h-12 flex-1 flex-row items-center gap-2.5 rounded-2xl border border-border bg-surface-elevated px-3.5">
              <Ionicons name="search" size={18} color="#6B6B76" />
              <TextInput
                ref={searchRef}
                value={query}
                onChangeText={setQuery}
                placeholder={t("dishBuilder.searchFood")}
                placeholderTextColor="#6B6B76"
                className="h-full flex-1 text-base text-foreground"
                style={{ outlineStyle: "none" } as object}
                autoCorrect={false}
              />
              {query ? (
                <Pressable onPress={() => setQuery("")} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color="#6B6B76" />
                </Pressable>
              ) : null}
            </View>
            <Pressable
              onPress={() => setScannerOpen(true)}
              accessibilityLabel={t("dishBuilder.scanTitle")}
              className="h-12 w-12 items-center justify-center rounded-2xl border-[1.5px] border-accent bg-surface-elevated active:opacity-70"
            >
              <Text style={{ fontSize: 20 }}>📷</Text>
            </Pressable>
          </View>

          {searchKey ? (
            searchResults.length === 0 ? (
              <Text className="text-sm text-muted">{t("dishBuilder.noFoodFound")}</Text>
            ) : (
              <View className="overflow-hidden rounded-2xl border border-border">
                {searchResults.map((food) => (
                  <Pressable
                    key={food.id}
                    onPress={() => {
                      setSelected((prev) => [...prev, food]);
                      setQuery("");
                    }}
                    className="flex-row items-center gap-3 border-b border-border bg-surface px-3 py-2.5 active:opacity-70"
                  >
                    <Text className="text-lg">{foodEmoji(food)}</Text>
                    <View className="flex-1">
                      <Text className="text-sm text-foreground">{pickFoodName(food, locale)}</Text>
                      <Text className="text-[11px] text-muted">{t(`dishBuilder.group_${food.food_group}`)}</Text>
                    </View>
                    <Ionicons name="add-circle-outline" size={22} color="#C9A227" />
                  </Pressable>
                ))}
              </View>
            )
          ) : selected.length === 0 ? (
            <Text className="text-[13px] text-muted">{t("dishBuilder.ingredientsHint")}</Text>
          ) : null}

          {selected.map((food) => {
            const scanned = "barcode" in food ? (food as ScannedFood) : null;
            return (
              <View key={food.id} className="flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-2.5">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-surface-elevated">
                  <Text className="text-lg">{foodEmoji(food)}</Text>
                </View>
                <View className="flex-1">
                  <View className="flex-row flex-wrap items-center gap-x-1">
                    <Text className="text-sm font-semibold text-foreground">{pickFoodName(food, locale)}</Text>
                    {scanned ? (
                      <View className="rounded-full border px-1.5" style={{ borderColor: "rgba(201,162,39,0.5)" }}>
                        <Text className="text-[10px] font-bold text-accent">📷{scanned.brand ? ` ${scanned.brand}` : ""}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text className="text-[11px] text-muted">
                    {t(`dishBuilder.group_${food.food_group}`)}
                    {scanned ? ` · ${t("dishBuilder.scanBadge")}` : ""}
                  </Text>
                </View>
                <Pressable onPress={() => setSelected((prev) => prev.filter((item) => item.id !== food.id))} hitSlop={8}>
                  <Ionicons name="close" size={18} color="#9A9AA5" />
                </Pressable>
              </View>
            );
          })}
          </>
        )}
      </ScrollView>

      <BarcodeScannerModal
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onAdd={(food) => {
          setSelected((prev) => (prev.some((item) => item.id === food.id) ? prev : [...prev, food]));
          setScannerOpen(false);
        }}
        onSearchList={() => {
          setScannerOpen(false);
          setQuery("");
          setTimeout(() => searchRef.current?.focus(), 600);
        }}
      />

      <View className="absolute bottom-5 left-5 right-5">
        <Pressable
          onPress={calculate}
          disabled={!canCalculate}
          className={`h-[52px] items-center justify-center rounded-2xl bg-accent active:opacity-80 ${canCalculate ? "" : "opacity-40"}`}
        >
          <Text className="text-base font-extrabold" style={{ color: "#0B0B0F" }}>
            {t("dishBuilder.calculate")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

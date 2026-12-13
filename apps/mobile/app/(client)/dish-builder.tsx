import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  mealTarget,
  parseMealKcal,
  pickFoodName,
  solveDish,
  videoSearchKey,
  type Food,
  type MacroTotals,
  type ScannedFood,
  type SolvedDish,
} from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useNutritionPlan, type PlanMeal } from "@/hooks/useNutritionPlan";
import { supabase } from "@/lib/supabase";
import { cookedNote } from "@/lib/dishDisplay";
import { BarcodeScannerModal, GROUP_EMOJI } from "@/components/BarcodeScannerModal";

// Ordem de exibição Segunda→Domingo (valores de Date.getDay(), 0=Domingo).
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const OK_COLOR = "#3FAE6E";
const WARN_COLOR = "#D9A441";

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

export default function DishBuilderScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { profile } = useAuth();
  const { weekday: weekdayParam } = useLocalSearchParams<{ weekday?: string }>();
  const { plan } = useNutritionPlan(profile?.id);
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

  useEffect(() => {
    supabase
      .from("foods")
      .select("*")
      .eq("active", true)
      .order("order_index", { ascending: true })
      .order("is_cooked", { ascending: true })
      .then(({ data }) => setFoods((data ?? []) as Food[]));
  }, []);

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
    }, [weekdayParam])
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

  function toggleDay(day: number) {
    setDays((prev) => (prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]));
  }

  function calculate() {
    if (!slot || !plan) return;
    const computed = chosenDays.map((weekday) => {
      const { meal, kcal } = slot.byWeekday.get(weekday)!;
      const target = mealTarget(plan, kcal);
      return { weekday, meal, target, solved: solveDish(selected, target) };
    });
    setResults(computed);
    setResultDay(computed[0]?.weekday ?? null);
    setSaveError(false);
  }

  async function save() {
    if (!results || !profile) return;
    setSaving(true);
    setSaveError(false);
    const { error } = await supabase.from("meal_swaps").upsert(
      results.map((result) => ({
        client_id: profile.id,
        meal_id: result.meal.id,
        items: result.solved.items,
        totals: result.solved.totals,
        target: result.target,
      })),
      { onConflict: "client_id,meal_id" }
    );
    setSaving(false);
    if (error) {
      setSaveError(true);
      return;
    }
    router.navigate("/(client)/nutrition");
  }

  // ── Resultado ──
  if (results) {
    const current = results.find((result) => result.weekday === resultDay) ?? results[0];
    const issuesByMacro = new Map(current.solved.issues.map((issue) => [issue.macro, issue]));
    const tiles: { key: keyof MacroTotals; label: string; unit: string }[] = [
      { key: "kcal", label: "kcal", unit: "" },
      { key: "protein", label: t("nutrition.protein"), unit: "g" },
      { key: "carbs", label: t("nutrition.carbs"), unit: "g" },
      { key: "fat", label: t("nutrition.fat"), unit: "g" },
    ];
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <ScrollView className="flex-1 px-5" contentContainerClassName="gap-3 pb-28">
          <Pressable onPress={() => setResults(null)} className="mt-4 flex-row items-center gap-3 self-start active:opacity-70" hitSlop={8}>
            <Ionicons name="chevron-back" size={22} color="#C9A227" />
            <Text className="text-2xl font-semibold text-foreground">{t("dishBuilder.resultTitle", { meal: slot?.name ?? "" })}</Text>
          </Pressable>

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
              {t("dishBuilder.dayTarget", { day: weekdayLabels[current.weekday], kcal: Math.round(current.target.kcal) })}
            </Text>
            {current.solved.items.map((item) => {
              const note = cookedNote(item, t);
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
            })}
            <View className="mt-1 flex-row gap-2">
              {tiles.map((tile) => {
                const ok = !issuesByMacro.has(tile.key);
                return (
                  <View key={tile.key} className="flex-1 items-center rounded-2xl bg-surface-elevated px-1 py-2.5">
                    <Text className="text-base font-extrabold text-foreground">
                      {current.solved.totals[tile.key]}
                      {tile.unit}
                    </Text>
                    <Text className="text-[10px] text-muted" numberOfLines={1}>
                      {tile.label}
                    </Text>
                    <Text className="mt-0.5 text-[10px] font-bold" style={{ color: ok ? OK_COLOR : WARN_COLOR }} numberOfLines={1}>
                      {ok ? "✓ " : "⚠ "}
                      {t("dishBuilder.target", { value: Math.round(current.target[tile.key]) })}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {current.solved.issues.length > 0 ? (
            <View className="gap-1.5 rounded-2xl border p-3.5" style={{ borderColor: `${WARN_COLOR}88`, backgroundColor: `${WARN_COLOR}14` }}>
              <Text className="text-[13px] font-bold" style={{ color: WARN_COLOR }}>
                {t("dishBuilder.issuesTitle")}
              </Text>
              {current.solved.issues.map((issue) => (
                <Text key={`${issue.macro}-${issue.direction}`} className="text-[13px] text-foreground">
                  • {t(`dishBuilder.issue_${issue.macro}_${issue.direction}`)}
                </Text>
              ))}
            </View>
          ) : null}

          {results.length > 1 ? <Text className="text-[13px] leading-5 text-muted">{t("dishBuilder.perDayNote")}</Text> : null}
          <Text className="text-[13px] leading-5 text-muted">{t("dishBuilder.repeatNote")}</Text>
          {saveError ? <Text className="text-sm text-danger">{t("dishBuilder.saveError")}</Text> : null}
        </ScrollView>

        <View className="absolute bottom-5 left-5 right-5">
          <Pressable
            onPress={save}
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
      </SafeAreaView>
    );
  }

  // ── Escolher refeição, dias e ingredientes ──
  const canCalculate = slot != null && chosenDays.length > 0 && selected.length > 0;
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-2.5 pb-28" keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() => router.navigate("/(client)/nutrition")}
          className="mt-4 flex-row items-center gap-3 self-start active:opacity-70"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color="#C9A227" />
          <Text className="text-2xl font-semibold text-foreground">{t("dishBuilder.title")}</Text>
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

        <SectionLabel>{t("dishBuilder.stepIngredients")}</SectionLabel>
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
                  <Text className="text-lg">{GROUP_EMOJI[food.food_group]}</Text>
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
                <Text className="text-lg">{GROUP_EMOJI[food.food_group]}</Text>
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

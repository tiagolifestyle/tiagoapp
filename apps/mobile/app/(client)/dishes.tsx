import { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, RefreshControl, Image, Pressable, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  chosenIngredients,
  isFamilyRecipe,
  parseMealKcal,
  pickFoodName,
  pickText,
  plainFoodName,
  recipePortion,
  recipePortionTable,
  recipeServings,
  servingFraction,
  specialDishGroups,
  specialDishPortion,
  type SpecialDish,
  type SpecialDishCategory,
} from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useSpecialDishes, useSpecialDishIngredients, requestDish } from "@/hooks/useSpecialDishes";
import { useNutritionPlan } from "@/hooks/useNutritionPlan";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatTile } from "@/components/StatTile";

const CATEGORIES: SpecialDishCategory[] = ["breakfast", "lunch_dinner", "snack", "dessert"];

type LocalizedField = "name" | "ingredients" | "preparation" | "notes" | "spices" | "preparation_single";

function pickLocalized(dish: SpecialDish, field: LocalizedField, locale: string): string {
  for (const loc of [locale, "pt", "es", "en"]) {
    const value = dish[`${field}_${loc}` as keyof SpecialDish] as string | null;
    if (value) return value;
  }
  return "";
}

function formatNumber(value: number | null) {
  return value == null ? "—" : `${Number(value)}`;
}

// Cada linha de ingredientes pode ter a quantidade depois de " - " ou " — ", que fica alinhada à direita.
function splitIngredient(line: string): [string, string | null] {
  const match = line.match(/^(.*?)\s+[-–—]\s+(.+)$/);
  return match ? [match[1], match[2]] : [line, null];
}

function lowerFirst(text: string) {
  return text ? text.charAt(0).toLocaleLowerCase() + text.slice(1) : text;
}

// Sobremesa para a família (ex.: Aletria): a receita inteira e a porção do cliente (ex.: 1/6 ou 1/8 da travessa).
function DessertDetail({ dish, onBack }: { dish: SpecialDish; onBack: () => void }) {
  const { t, i18n } = useTranslation();
  const { profile } = useAuth();
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"sent" | "error" | null>(null);

  const locale = i18n.language;
  const { plan } = useNutritionPlan(profile?.id);
  const { ingredients: items } = useSpecialDishIngredients(dish.id);
  const groups = useMemo(() => specialDishGroups(items), [items]);
  const servings = useMemo(() => recipeServings(dish), [dish]);
  const smallest = servings[servings.length - 1];
  const portion = useMemo(() => (items.length > 0 ? recipePortion(items, smallest) : null), [items, smallest]);
  const table = useMemo(() => (items.length > 0 ? recipePortionTable(items, servings) : []), [items, servings]);
  // A sobremesa junta-se a uma refeição do plano: basta o cliente ter refeições com dia da semana.
  const canAddToPlan = items.length > 0 && (plan?.meals ?? []).some((meal) => meal.weekday != null);

  const name = pickLocalized(dish, "name", locale);
  const preparation = pickLocalized(dish, "preparation", locale);
  const notes = pickLocalized(dish, "notes", locale);
  const extras = pickLocalized(dish, "spices", locale);
  const firstOption = chosenIngredients(items).find((item) => groups[0]?.options.some((option) => option.id === item.id));
  const stats = portion
    ? { calories: portion.kcal, protein: portion.protein, carbs: portion.carbs, fat: portion.fat }
    : { calories: dish.calories, protein: dish.protein_g, carbs: dish.carbs_g, fat: dish.fat_g };

  async function handleWant() {
    if (!profile) return;
    if (canAddToPlan) {
      router.navigate({ pathname: "/(client)/dessert", params: { dish: dish.id } });
      return;
    }
    setSending(true);
    const ok = await requestDish(profile.id, t("dishes.wantMessage", { name }));
    setStatus(ok ? "sent" : "error");
    setSending(false);
  }

  return (
    <>
      <Button label={t("common.back")} variant="ghost" onPress={onBack} />
      {dish.image_url ? (
        <Image source={{ uri: dish.image_url }} className="h-56 w-full rounded-3xl bg-surface-elevated" resizeMode="cover" />
      ) : null}
      <View className="gap-1">
        <Text className="text-2xl font-semibold text-foreground">{name}</Text>
        <Text className="text-sm text-muted">{t("dessert.familyNote")}</Text>
      </View>

      <View className="flex-row gap-3">
        <StatTile label={t("nutrition.calories")} value={formatNumber(stats.calories)} accentColor="#F97316" />
        <StatTile label={t("nutrition.protein")} value={`${formatNumber(stats.protein)}g`} accentColor="#3B82F6" />
      </View>
      <View className="flex-row gap-3">
        <StatTile label={t("nutrition.carbs")} value={`${formatNumber(stats.carbs)}g`} accentColor="#FBBF24" />
        <StatTile label={t("nutrition.fat")} value={`${formatNumber(stats.fat)}g`} accentColor="#3FAE6E" />
      </View>
      {portion && smallest ? (
        <Text className="-mt-1 text-xs text-muted">
          {firstOption
            ? t("dessert.valuesNote", { fraction: servingFraction(smallest), option: lowerFirst(plainFoodName(firstOption.food, locale)) })
            : t("dessert.valuesNoteNoOption", { fraction: servingFraction(smallest) })}
        </Text>
      ) : null}

      {notes ? (
        <Card className="flex-row gap-3 border-warning">
          <Ionicons name="warning-outline" size={20} color="#D9A441" />
          <View className="flex-1 gap-1">
            <Text className="text-sm font-semibold text-warning">{t("dishes.notes")}</Text>
            <Text className="text-sm text-foreground">{notes}</Text>
          </View>
        </Card>
      ) : null}

      {table.length > 0 ? (
        <Card className="gap-1">
          <Text className="mb-1 text-base font-semibold text-foreground">{t("dessert.tableTitle")}</Text>
          <View className="flex-row border-b border-border pb-2">
            <View className="flex-1" />
            {servings.map((value) => (
              <Text key={value} className="w-24 text-center text-xs text-muted">
                {t("dessert.tableHeader", { fraction: servingFraction(value) })}
              </Text>
            ))}
          </View>
          {table.map((row, index) => (
            <View key={row.option?.id ?? "all"} className="flex-row items-center border-b border-border py-2">
              <Text className="flex-1 text-sm text-foreground">{row.option ? plainFoodName(row.option.food, locale) : name}</Text>
              {row.kcal.map((kcal, column) => (
                <Text key={servings[column]} className={`w-24 text-center text-sm ${index === 0 ? "font-bold text-foreground" : "text-muted"}`}>
                  {kcal}
                </Text>
              ))}
            </View>
          ))}
        </Card>
      ) : null}

      {items.length > 0 ? (
        <Card className="gap-2.5">
          <Text className="text-base font-semibold text-foreground">
            {servings.length > 1
              ? t("dessert.ingredientsRange", { min: servings[0], max: servings[servings.length - 1] })
              : t("dessert.ingredientsCount", { count: servings[0] })}
          </Text>
          {chosenIngredients(items).map((item) => {
            const group = groups.find((candidate) => candidate.options.some((option) => option.id === item.id));
            const options = group ? group.options : [item];
            const grams = [...new Set(options.map((option) => `${Number(option.grams)}${option.food.unit}`))];
            const household = pickText({ pt: item.household_pt, es: item.household_es, en: item.household_en }, locale);
            return (
              <View key={item.id} className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-sm text-muted">
                    {options
                      .map((option, optionIndex) => (optionIndex === 0 ? plainFoodName(option.food, locale) : lowerFirst(plainFoodName(option.food, locale))))
                      .join(` ${t("dishes.or")} `)}
                  </Text>
                  {!group && household ? <Text className="text-xs text-muted">{household}</Text> : null}
                </View>
                <Text className="text-sm font-bold text-accent">{grams.join(" / ")}</Text>
              </View>
            );
          })}
          {extras ? (
            <Text className="text-xs leading-5 text-muted">
              <Text className="font-semibold">{t("dessert.alsoTakes")}: </Text>
              {extras}
            </Text>
          ) : null}
        </Card>
      ) : null}

      {preparation ? (
        <Card className="gap-2">
          <Text className="text-base font-semibold text-foreground">{t("dishes.preparation")}</Text>
          <Text className="text-sm leading-6 text-muted">{preparation}</Text>
        </Card>
      ) : null}

      {status === "sent" ? (
        <View className="flex-row items-center justify-center gap-2 rounded-2xl border border-success px-5 py-4">
          <Ionicons name="checkmark-circle" size={18} color="#3FAE6E" />
          <Text className="text-sm font-semibold text-success">{t("dishes.wantSent")}</Text>
        </View>
      ) : (
        <Pressable onPress={handleWant} disabled={sending} className="items-center rounded-2xl bg-accent px-6 py-4 active:opacity-80">
          {sending ? (
            <ActivityIndicator color="#0B0B0F" />
          ) : (
            <Text className="text-base font-semibold text-background">{t("dessert.wantButton")}</Text>
          )}
        </Pressable>
      )}
      {canAddToPlan ? <Text className="text-center text-xs text-muted">{t("dessert.wantHint")}</Text> : null}
      {status === "error" && <Text className="text-center text-sm text-danger">{t("dishes.wantError")}</Text>}
    </>
  );
}

function DishDetail({ dish, onBack }: { dish: SpecialDish; onBack: () => void }) {
  const { t, i18n } = useTranslation();
  const { profile } = useAuth();
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"sent" | "error" | null>(null);

  const locale = i18n.language;
  const { plan } = useNutritionPlan(profile?.id);
  // Porção de 1 pessoa ligada à lista de Alimentos (se o coach a preencheu).
  const { ingredients: portionItems, isLoading: portionLoading } = useSpecialDishIngredients(dish.id);
  const hasPortion = portionItems.length > 0;
  const portion = useMemo(() => (hasPortion ? specialDishPortion(portionItems) : null), [hasPortion, portionItems]);
  const groups = useMemo(() => specialDishGroups(portionItems), [portionItems]);
  // Só dá para pôr no plano se o cliente tiver refeições com calorias.
  const canAddToPlan = hasPortion && (plan?.meals ?? []).some((meal) => parseMealKcal(meal.notes) != null);

  const name = pickLocalized(dish, "name", locale);
  const ingredients = pickLocalized(dish, "ingredients", locale)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const singlePreparation = pickLocalized(dish, "preparation_single", locale);
  const preparation = hasPortion && singlePreparation ? singlePreparation : pickLocalized(dish, "preparation", locale);
  const notes = pickLocalized(dish, "notes", locale);
  const spices = pickLocalized(dish, "spices", locale);
  const stats = portion
    ? { calories: portion.totals.kcal, protein: portion.totals.protein, carbs: portion.totals.carbs, fat: portion.totals.fat }
    : { calories: dish.calories, protein: dish.protein_g, carbs: dish.carbs_g, fat: dish.fat_g };

  async function handleWant() {
    if (!profile) return;
    if (canAddToPlan) {
      router.navigate({ pathname: "/(client)/dish-builder", params: { special: dish.id } });
      return;
    }
    setSending(true);
    const ok = await requestDish(profile.id, t("dishes.wantMessage", { name }));
    setStatus(ok ? "sent" : "error");
    setSending(false);
  }

  return (
    <>
      <Button label={t("common.back")} variant="ghost" onPress={onBack} />
      {dish.image_url ? (
        <Image source={{ uri: dish.image_url }} className="h-56 w-full rounded-3xl bg-surface-elevated" resizeMode="cover" />
      ) : null}
      <Text className="text-2xl font-semibold text-foreground">{name}</Text>

      <View className="flex-row gap-3">
        <StatTile label={t("nutrition.calories")} value={formatNumber(stats.calories)} accentColor="#F97316" />
        <StatTile label={t("nutrition.protein")} value={`${formatNumber(stats.protein)}g`} accentColor="#3B82F6" />
      </View>
      <View className="flex-row gap-3">
        <StatTile label={t("nutrition.carbs")} value={`${formatNumber(stats.carbs)}g`} accentColor="#FBBF24" />
        <StatTile label={t("nutrition.fat")} value={`${formatNumber(stats.fat)}g`} accentColor="#3FAE6E" />
      </View>

      {notes ? (
        <Card className="flex-row gap-3 border-warning">
          <Ionicons name="warning-outline" size={20} color="#D9A441" />
          <View className="flex-1 gap-1">
            <Text className="text-sm font-semibold text-warning">{t("dishes.notes")}</Text>
            <Text className="text-sm text-foreground">{notes}</Text>
          </View>
        </Card>
      ) : null}

      {hasPortion ? (
        <Card className="gap-2.5">
          <Text className="text-base font-semibold text-foreground">{t("dishes.ingredientsSingle")}</Text>
          {chosenIngredients(portionItems)
            .map((item) => {
              const group = groups.find((candidate) => candidate.options.some((option) => option.id === item.id));
              const options = group ? group.options : [item];
              return (
                <View key={item.id} className="flex-row items-start justify-between gap-3">
                  <View className="flex-1">
                    <Text className="text-sm text-muted">
                      {options.map((option) => pickFoodName(option.food, locale)).join(` ${t("dishes.or")} `)}
                    </Text>
                    {!group && pickText({ pt: item.household_pt, es: item.household_es, en: item.household_en }, locale) ? (
                      <Text className="text-xs text-muted">
                        {pickText({ pt: item.household_pt, es: item.household_es, en: item.household_en }, locale)}
                      </Text>
                    ) : null}
                  </View>
                  <Text className="text-sm font-bold text-accent">
                    {options.map((option) => `${Number(option.grams)}${option.food.unit}`).join(" / ")}
                  </Text>
                </View>
              );
            })}
          {spices ? (
            <Text className="text-xs leading-5 text-muted">
              <Text className="font-semibold">{t("dishes.spices")}: </Text>
              {spices}
            </Text>
          ) : null}
        </Card>
      ) : !portionLoading && ingredients.length > 0 ? (
        <Card className="gap-2.5">
          <Text className="text-base font-semibold text-foreground">{t("dishes.ingredients")}</Text>
          {ingredients.map((line, index) => {
            const [ingredient, quantity] = splitIngredient(line);
            return (
              <View key={index} className="flex-row items-center justify-between gap-3">
                <Text className="flex-1 text-sm text-muted">{ingredient}</Text>
                {quantity ? <Text className="text-sm font-bold text-accent">{quantity}</Text> : null}
              </View>
            );
          })}
        </Card>
      ) : null}

      {preparation ? (
        <Card className="gap-2">
          <Text className="text-base font-semibold text-foreground">
            {t(hasPortion && singlePreparation ? "dishes.preparationSingle" : "dishes.preparation")}
          </Text>
          <Text className="text-sm leading-6 text-muted">{preparation}</Text>
        </Card>
      ) : null}

      {status === "sent" ? (
        <View className="flex-row items-center justify-center gap-2 rounded-2xl border border-success px-5 py-4">
          <Ionicons name="checkmark-circle" size={18} color="#3FAE6E" />
          <Text className="text-sm font-semibold text-success">{t("dishes.wantSent")}</Text>
        </View>
      ) : (
        <Pressable
          onPress={handleWant}
          disabled={sending}
          className="items-center rounded-2xl bg-accent px-6 py-4 active:opacity-80"
        >
          {sending ? (
            <ActivityIndicator color="#0B0B0F" />
          ) : (
            <Text className="text-base font-semibold text-background">{t("dishes.want")}</Text>
          )}
        </Pressable>
      )}
      {canAddToPlan ? <Text className="text-center text-xs text-muted">{t("dishes.wantHint")}</Text> : null}
      {status === "error" && <Text className="text-center text-sm text-danger">{t("dishes.wantError")}</Text>}
    </>
  );
}

export default function SpecialDishesScreen() {
  const { t, i18n } = useTranslation();
  const { dishes, isLoading, refresh } = useSpecialDishes();
  const [category, setCategory] = useState<SpecialDishCategory | null>(null);
  const [selected, setSelected] = useState<SpecialDish | null>(null);
  const { dish: dishParam } = useLocalSearchParams<{ dish?: string }>();
  useEffect(() => {
    if (!dishParam) return;
    const match = dishes.find((dish) => dish.id === dishParam);
    if (match) setSelected(match);
  }, [dishParam, dishes]);

  const visible = category ? dishes.filter((dish) => dish.category === category) : dishes;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        className="flex-1 px-5"
        contentContainerClassName="gap-4 pb-10"
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor="#C9A227" />}
      >
        {selected ? (
          isFamilyRecipe(selected) ? (
            <DessertDetail
              key={selected.id}
              dish={selected}
              onBack={() => {
                setSelected(null);
                if (dishParam) router.setParams({ dish: "" });
              }}
            />
          ) : (
            <DishDetail
              key={selected.id}
              dish={selected}
              onBack={() => {
                setSelected(null);
                // Veio do Plano alimentar ("Ver modo de preparação"): o prato não volta a abrir sozinho.
                if (dishParam) router.setParams({ dish: "" });
              }}
            />
          )
        ) : (
          <>
            <Button label={t("common.back")} variant="ghost" onPress={() => router.back()} />
            <View className="gap-1">
              <Text className="text-2xl font-semibold text-foreground">{t("dishes.title")}</Text>
              <Text className="text-sm text-muted">{t("dishes.subtitle")}</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pb-1">
              {[null, ...CATEGORIES].map((key) => {
                const isSelected = category === key;
                return (
                  <Pressable
                    key={key ?? "all"}
                    onPress={() => setCategory(key)}
                    className={`rounded-full border px-4 py-2 ${isSelected ? "border-accent bg-surface-elevated" : "border-border"}`}
                  >
                    <Text className={`text-xs font-semibold ${isSelected ? "text-accent" : "text-muted"}`}>
                      {t(key ? `dishes.${key}` : "dishes.all")}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {visible.length === 0 && !isLoading ? (
              <Text className="text-sm text-muted">{t("dishes.empty")}</Text>
            ) : (
              visible.map((dish) => (
                <Pressable key={dish.id} onPress={() => setSelected(dish)} className="active:opacity-80">
                  <Card className="overflow-hidden p-0">
                    {dish.image_url ? (
                      <Image source={{ uri: dish.image_url }} className="h-44 w-full bg-surface-elevated" resizeMode="cover" />
                    ) : (
                      <View className="h-24 w-full items-center justify-center bg-surface-elevated">
                        <Ionicons name="restaurant-outline" size={28} color="#6B6B76" />
                      </View>
                    )}
                    <View className="gap-1 p-4">
                      <View className="flex-row items-center gap-2">
                        <Text className="flex-1 text-base font-semibold text-foreground">
                          {pickLocalized(dish, "name", i18n.language)}
                        </Text>
                        {pickLocalized(dish, "notes", i18n.language) ? (
                          <Ionicons name="warning" size={16} color="#D9A441" />
                        ) : null}
                      </View>
                      <Text className="text-xs text-muted">
                        {t(`dishes.${dish.category}`)} · {formatNumber(dish.calories)} kcal
                      </Text>
                    </View>
                  </Card>
                </Pressable>
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

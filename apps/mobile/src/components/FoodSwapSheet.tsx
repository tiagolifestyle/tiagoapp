import { View, Text, Pressable, Modal, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { pickFoodName, swapBaseName, type PlanItemLike, type SwapOption, type SwapResult } from "@tiagolifestyle/shared";

// "Trocar alimento": só para ver. Mostra alternativas com as mesmas calorias; nada fica guardado.
interface FoodSwapSheetProps {
  item: PlanItemLike | null;
  result: SwapResult | null;
  onClose: () => void;
}

const ORANGE = "#F59E0B";
// Diferenças de macros abaixo disto não aparecem (g).
const MIN_DIFF_G = 3;

function formatNumber(value: number, locale: string) {
  return value.toLocaleString(locale === "en" ? "en-GB" : locale === "es" ? "es-ES" : "pt-PT", { maximumFractionDigits: 1 });
}

function signed(value: number, locale: string) {
  const rounded = Math.round(value);
  return `${rounded > 0 ? "+" : "−"}${formatNumber(Math.abs(rounded), locale)}`;
}

export function FoodSwapSheet({ item, result, onClose }: FoodSwapSheetProps) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const locale = i18n.language;
  const visible = item != null && result != null;

  const sourceLine = (() => {
    if (!result) return "";
    const { source } = result;
    const kcal = Math.round(source.kcal);
    if (result.mode === "grams") return t("nutrition.swapMain_kcal", { kcal });
    const main =
      source.food.food_group === "protein" || source.food.food_group === "dairy"
        ? { key: "protein", grams: source.protein }
        : source.food.food_group === "fat"
          ? { key: "fat", grams: source.fat }
          : source.food.food_group === "fruit"
            ? null
            : { key: "carbs", grams: source.carbs };
    return main
      ? t(`nutrition.swapMain_${main.key}`, { grams: Math.round(main.grams), kcal })
      : t("nutrition.swapMain_kcal", { kcal });
  })();

  function stateLine(option: SwapOption) {
    // Alimentos com versão crua e cozinhada sem fator (batata, batata-doce): só "em cru" / "cozinhado".
    if (option.otherStateGrams == null) {
      if (swapBaseName(option.food.name_pt) === option.food.name_pt) return null;
      return t(option.food.is_cooked ? "nutrition.swapCooked" : "nutrition.swapRaw");
    }
    return option.food.is_cooked
      ? `${t("nutrition.swapCooked")} · ${t("nutrition.swapRawEquivalent", { grams: option.otherStateGrams })}`
      : `${t("nutrition.swapRaw")} · ${t("nutrition.swapCookedEquivalent", { grams: option.otherStateGrams })}`;
  }

  function macroLine(option: SwapOption) {
    const parts: string[] = [];
    if (Math.abs(option.diff.protein) >= MIN_DIFF_G)
      parts.push(t("nutrition.swapProtein", { value: signed(option.diff.protein, locale) }));
    if (Math.abs(option.diff.carbs) >= MIN_DIFF_G) parts.push(t("nutrition.swapCarbs", { value: signed(option.diff.carbs, locale) }));
    if (Math.abs(option.diff.fat) >= MIN_DIFF_G) parts.push(t("nutrition.swapFat", { value: signed(option.diff.fat, locale) }));
    return parts.length > 0 ? parts.join(" · ") : t("nutrition.swapSameMacros");
  }

  const quantityText = item
    ? `${formatNumber(Number(item.quantity), locale)}${item.unit && item.unit !== "g" && item.unit !== "ml" ? " " : ""}${item.unit ?? ""}`
    : "";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-end bg-black/70" style={THEME_VARS[theme]} onPress={onClose}>
        <Pressable className="max-h-[88%] rounded-t-3xl bg-surface p-5" onPress={() => {}}>
          {item && result ? (
            <ScrollView contentContainerClassName="gap-3 pb-2">
              <View className="h-1.5 w-10 self-center rounded-full bg-border" />
              <Text className="text-xl font-semibold text-foreground">{t("nutrition.swapTitle")}</Text>

              <View className="gap-0.5 rounded-2xl bg-surface-elevated px-3.5 py-3">
                <Text className="text-xs text-muted">{t("nutrition.swapInsteadOf")}</Text>
                <Text className="text-[15px] font-semibold text-foreground">
                  {item.food_name} · {quantityText}
                </Text>
                <Text className="text-xs font-semibold text-accent">{sourceLine}</Text>
              </View>
              <Text className="text-xs text-muted">
                {result.mode === "grams"
                  ? t("nutrition.swapSameGrams")
                  : t("nutrition.swapSameKcal", { kcal: Math.round(result.source.kcal) })}
              </Text>

              <View>
                {result.options.map((option, index) => {
                  const state = stateLine(option);
                  const name = swapBaseName(pickFoodName(option.food, locale));
                  return (
                    <View
                      key={option.food.id}
                      className={`flex-row items-start gap-3 py-2.5 ${index < result.options.length - 1 ? "border-b border-border" : ""}`}
                    >
                      <View className="flex-1 gap-0.5">
                        <Text className="text-[15px] text-foreground">{name}</Text>
                        {state ? <Text className="text-xs text-muted">{state}</Text> : null}
                        {result.mode === "kcal" ? (
                          option.lowProtein ? (
                            <Text className="text-xs font-semibold" style={{ color: ORANGE }}>
                              {t("nutrition.swapLowProtein", { value: signed(option.diff.protein, locale) })}
                            </Text>
                          ) : (
                            <Text className="text-xs text-muted">{macroLine(option)}</Text>
                          )
                        ) : null}
                      </View>
                      <View className="items-end">
                        <Text className="text-base font-bold text-accent">
                          {formatNumber(option.grams, locale)} {option.food.unit === "ml" ? "ml" : "g"}
                        </Text>
                        {option.units ? (
                          <Text className="text-xs text-muted">
                            {t(`nutrition.swapUnit_${option.units.kind}`, {
                              count: Math.ceil(option.units.count),
                              value: formatNumber(option.units.count, locale),
                            })}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>

              <View className="flex-row items-center gap-1.5">
                <Ionicons name="information-circle-outline" size={15} color="#9A9AA5" />
                <Text className="flex-1 text-xs text-muted">{t("nutrition.swapOnlyView")}</Text>
              </View>
              <Pressable
                onPress={onClose}
                className="h-12 items-center justify-center rounded-2xl border-[1.5px] border-accent active:opacity-70"
              >
                <Text className="text-base font-bold text-accent">{t("nutrition.swapClose")}</Text>
              </Pressable>
            </ScrollView>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

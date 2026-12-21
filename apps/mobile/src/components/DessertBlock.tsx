import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { pickText, servingFraction, type MealDessert } from "@tiagolifestyle/shared";
import { useTheme } from "@/context/ThemeContext";
import { darkenColor } from "@/lib/darkenColor";

interface DessertBlockProps {
  dessert: MealDessert;
  accentColor: string;
  onOpenRecipe: () => void;
  onRemove: () => void;
}

// A sobremesa que o cliente juntou a esta refeição (no fundo do cartão da refeição, no Plano alimentar).
export function DessertBlock({ dessert, accentColor, onOpenRecipe, onRemove }: DessertBlockProps) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const textColor = theme === "light" ? darkenColor(accentColor) : accentColor;
  const dish = dessert.special_dish;
  const name = dish ? pickText({ pt: dish.name_pt, es: dish.name_es, en: dish.name_en }, i18n.language) : null;
  const option = pickText(dessert.option_name, i18n.language);
  const totals = dessert.totals;

  return (
    <View className="gap-1.5 border-t border-dashed pt-3" style={{ borderColor: `${accentColor}66` }}>
      <View className="self-start rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(201,162,39,0.14)" }}>
        <Text className="text-xs font-bold text-accent">{t("dessert.planBadge")}</Text>
      </View>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-sm font-semibold text-foreground">{name ?? ""}</Text>
          <Text className="text-xs" style={{ color: textColor }}>
            {[t("dessert.portionOption", { fraction: servingFraction(dessert.servings) }), option].filter(Boolean).join(" · ")}
          </Text>
        </View>
        <Text className="text-sm font-bold" style={{ color: textColor }}>
          {Math.round(Number(totals.kcal))} kcal
        </Text>
      </View>
      <Text className="text-xs text-muted">
        {t("dessert.macrosLine", {
          protein: Math.round(Number(totals.protein)),
          carbs: Math.round(Number(totals.carbs)),
          fat: Math.round(Number(totals.fat)),
        })}
      </Text>
      <View className="mt-0.5 flex-row flex-wrap gap-x-4 gap-y-1.5">
        {dish ? (
          <Pressable onPress={onOpenRecipe} className="flex-row items-center gap-1.5 active:opacity-70">
            <Ionicons name="book-outline" size={14} color="#C9A227" />
            <Text className="text-[13px] font-semibold text-accent underline">{t("dessert.viewRecipe")}</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={onRemove} className="flex-row items-center gap-1.5 active:opacity-70">
          <Ionicons name="arrow-undo-outline" size={14} color="#9A9AA5" />
          <Text className="text-[13px] text-muted underline">{t("dessert.remove")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

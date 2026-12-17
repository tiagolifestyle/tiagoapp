import type { ReactNode } from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { PlanMeal } from "@/hooks/useNutritionPlan";
import { useTheme } from "@/context/ThemeContext";
import { darkenColor } from "@/lib/darkenColor";

// Base do "vidro escuro" no modo escuro; no modo claro o cartão fica claro com texto escuro.
const GLASS_BASE = "#1B1B22F2";
const LIGHT_BASE = "#FFFFFF";

function formatTime(time: string | null) {
  return time ? time.slice(0, 5) : null;
}

interface MealCardProps {
  meal: PlanMeal;
  accentColor: string;
  // Só para refeições trocadas pelo cliente ("O meu prato"): etiqueta por baixo do nome e parte de baixo.
  badge?: string;
  footer?: ReactNode;
  // "Trocar alimento" (só para ver): ids das linhas com troca e o que fazer ao tocar no botão ⇄.
  swappableItemIds?: Set<string>;
  onSwapItem?: (itemId: string) => void;
}

export function MealCard({ meal, accentColor, badge, footer, swappableItemIds, onSwapItem }: MealCardProps) {
  const { t } = useTranslation();
  const time = formatTime(meal.time);
  const { theme } = useTheme();
  const isLight = theme === "light";
  const textColor = isLight ? darkenColor(accentColor) : accentColor;

  return (
    <View
      className="rounded-3xl"
      style={{
        shadowColor: accentColor,
        shadowOpacity: 0.35,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 10,
      }}
    >
      <View
        className="overflow-hidden rounded-3xl border"
        style={{ borderColor: `${accentColor}3D` }}
      >
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: isLight ? LIGHT_BASE : GLASS_BASE }} />
        <LinearGradient
          colors={[`${accentColor}29`, `${accentColor}05`, "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <LinearGradient
          colors={[`${accentColor}E6`, `${accentColor}00`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2 }}
        />

        <View className="gap-3 p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold" style={{ color: textColor }}>
              {meal.name}
            </Text>
            {time ? (
              <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: `${accentColor}1F` }}>
                <Text className="text-xs font-semibold" style={{ color: textColor }}>
                  {time}
                </Text>
              </View>
            ) : null}
          </View>

          {badge ? (
            <View className="-mt-1 self-start rounded-full px-2.5 py-1" style={{ backgroundColor: `${accentColor}24` }}>
              <Text className="text-xs font-bold" style={{ color: textColor }}>
                ✓ {badge}
              </Text>
            </View>
          ) : null}

          <View className="gap-2.5">
            {meal.items.map((item) => (
              <View key={item.id} className="gap-0.5">
                <View className="flex-row items-center justify-between">
                  <Text className={`flex-1 pr-3 text-sm ${isLight ? "text-foreground" : "text-muted"}`}>{item.food_name}</Text>
                  {item.quantity ? (
                    <Text className="text-sm font-bold" style={{ color: textColor }}>
                      {item.quantity}
                      {item.unit ?? ""}
                    </Text>
                  ) : null}
                  {onSwapItem && swappableItemIds?.has(item.id) ? (
                    <Pressable
                      onPress={() => onSwapItem(item.id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={t("nutrition.swapButton", { food: item.food_name })}
                      className="ml-2 h-6 w-8 items-center justify-center rounded-full border-[1.5px] active:opacity-70"
                      style={{ borderColor: "#C9A227", backgroundColor: "rgba(201,162,39,0.10)" }}
                    >
                      <Ionicons name="swap-horizontal" size={14} color="#C9A227" />
                    </Pressable>
                  ) : null}
                </View>
                {item.notes ? (
                  <Text className="text-xs" style={{ color: textColor }}>
                    {item.notes}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>

          {footer}
        </View>
      </View>
    </View>
  );
}

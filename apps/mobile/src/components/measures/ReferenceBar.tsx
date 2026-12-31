import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { scaleReference, type ReferencePerson, type ReferenceTone, type ScaleKey } from "@tiagolifestyle/shared";
import { GOLD } from "./colors";

const TONES: Record<ReferenceTone, string> = { below: "#5AA9D6", good: "#3FAE6B", warning: "#E0A93B", alert: "#D2574B" };
const LIMIT_WIDTH = 60;
const DOT = 24;

interface ReferenceBarProps {
  field: ScaleKey;
  unit: string;
  value: number;
  person: ReferencePerson;
  onOpenQuestionnaire: () => void;
}

export function ReferenceBar({ field, unit, value, person, onOpenQuestionnaire }: ReferenceBarProps) {
  const { t } = useTranslation();
  const reference = scaleReference(field, value, person);
  if (!reference) return null;

  if (reference === "missing") {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onOpenQuestionnaire}
        className="flex-row items-center gap-2.5 rounded-2xl border border-accent px-3.5 py-3 active:opacity-70"
      >
        <Text className="flex-1 text-sm text-foreground">{t("progress.refMissing")}</Text>
        <Ionicons name="chevron-forward" size={18} color={GOLD} />
      </Pressable>
    );
  }

  const { zones, limits, current, position } = reference;
  const zoneName = t(`progress.refLevel.${zones[current].level}`);
  const caption =
    field === "body_fat_pct"
      ? t(`progress.refAge.${person.sex}`, { zone: zoneName, age: person.age })
      : field === "water_pct"
        ? t(`progress.refSex.${person.sex}`, { zone: zoneName })
        : zoneName;

  return (
    <View className="gap-3 py-1">
      <View className="gap-1.5">
        <View style={{ height: 16 }}>
          {limits.map((limit, index) => (
            <Text
              key={limit}
              className="absolute text-center text-xs text-muted"
              style={{ width: LIMIT_WIDTH, marginLeft: -LIMIT_WIDTH / 2, left: `${((index + 1) / zones.length) * 100}%` }}
            >
              {`${limit}${unit ? ` ${unit}` : ""}`}
            </Text>
          ))}
        </View>
        <View className="justify-center" style={{ height: DOT }}>
          <View className="flex-row overflow-hidden rounded-full" style={{ gap: 3 }}>
            {zones.map(({ level, tone }, index) => (
              <View key={level} className="flex-1" style={{ height: 9, backgroundColor: TONES[tone], opacity: index === current ? 1 : 0.45 }} />
            ))}
          </View>
          <View
            className="absolute items-center justify-center rounded-full bg-surface"
            style={{ width: DOT, height: DOT, marginLeft: -DOT / 2, left: `${position * 100}%` }}
          >
            <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 5, borderColor: TONES[zones[current].tone], backgroundColor: "#F5F5F2" }} />
          </View>
        </View>
        <View className="flex-row" style={{ gap: 3 }}>
          {zones.map(({ level }, index) => (
            <Text
              key={level}
              numberOfLines={1}
              className={`flex-1 text-center text-xs ${index === current ? "font-bold text-foreground" : "text-muted"}`}
            >
              {t(`progress.refLevel.${level}`)}
            </Text>
          ))}
        </View>
      </View>
      <View>
        <Text className="text-sm font-semibold text-foreground">{caption}</Text>
        <Text className="text-xs text-muted">{t("progress.refNote")}</Text>
      </View>
    </View>
  );
}

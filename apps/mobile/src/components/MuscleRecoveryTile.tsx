import { useMemo, useState } from "react";
import { View, Text, Pressable, Modal, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import type { MuscleKey, MuscleRecovery, RecoveryState } from "@tiagolifestyle/shared";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { MuscleBody, RECOVERY_COLORS } from "@/components/MuscleBody";

interface MuscleRecoveryTileProps {
  muscles: MuscleRecovery[];
  now: Date;
}

const LEGEND: { state: RecoveryState; key: string }[] = [
  { state: "fatigued", key: "workout.recoveryFatigued" },
  { state: "recovering", key: "workout.recoveryRecovering" },
  { state: "recovered", key: "workout.recoveryRecovered" },
];

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

// Quadrado pequeno com o boneco (frente e costas). Ao tocar abre a janela da recuperação muscular.
export function MuscleRecoveryTile({ muscles, now }: MuscleRecoveryTileProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const weekdays = t("workout.recoveryWeekdays", { returnObjects: true }) as string[];

  const states = useMemo(() => {
    const map: Partial<Record<MuscleKey, RecoveryState>> = {};
    for (const item of muscles) map[item.muscle] = item.state;
    return map;
  }, [muscles]);

  const whenLabel = (trainedAt: Date) => {
    const days = Math.round((startOfDay(now) - startOfDay(trainedAt)) / 86_400_000);
    if (days <= 0) return t("workout.recoveryToday");
    if (days === 1) return t("workout.recoveryYesterday");
    if (days < 7) return weekdays[trainedAt.getDay()];
    return t("workout.recoveryDaysAgo", { count: days });
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t("workout.recoveryOpen")}
        className="w-14 flex-row items-center justify-center self-stretch rounded-2xl border-[1.5px] border-accent/60 bg-surface-elevated active:opacity-70"
        style={{ minHeight: 56 }}
      >
        <MuscleBody side="front" states={states} height={46} />
        <MuscleBody side="back" states={states} height={46} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/70" style={THEME_VARS[theme]} onPress={() => setOpen(false)}>
          <Pressable className="max-h-[90%] rounded-t-3xl bg-surface p-5" onPress={() => {}}>
            <ScrollView contentContainerClassName="gap-3 pb-2">
              <View className="h-1.5 w-10 self-center rounded-full bg-border" />
              <View className="gap-0.5">
                <Text className="text-xl font-semibold text-foreground">{t("workout.recoveryTitle")}</Text>
                <Text className="text-xs text-muted">{t("workout.recoverySubtitle")}</Text>
              </View>

              <View className="flex-row justify-center gap-9 pt-1">
                <View className="items-center gap-1">
                  <MuscleBody side="front" states={states} height={210} />
                  <Text className="text-xs text-muted">{t("workout.recoveryFront")}</Text>
                </View>
                <View className="items-center gap-1">
                  <MuscleBody side="back" states={states} height={210} />
                  <Text className="text-xs text-muted">{t("workout.recoveryBack")}</Text>
                </View>
              </View>

              <View className="flex-row flex-wrap justify-center gap-x-4 gap-y-1">
                {LEGEND.map(({ state, key }) => (
                  <View key={state} className="flex-row items-center gap-1.5">
                    <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: RECOVERY_COLORS[state] }} />
                    <Text className="text-xs text-foreground">{t(key)}</Text>
                  </View>
                ))}
              </View>

              {muscles.length === 0 ? (
                <Text className="py-2 text-center text-sm text-muted">{t("workout.recoveryEmpty")}</Text>
              ) : (
                <View>
                  {muscles.map((item, index) => (
                    <View
                      key={item.muscle}
                      className={`flex-row items-center gap-3 py-2 ${index < muscles.length - 1 ? "border-b border-border" : ""}`}
                    >
                      <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: RECOVERY_COLORS[item.state] }} />
                      <Text className="flex-1 text-[15px] text-foreground">
                        {t(`workout.recoveryMuscles.${item.muscle}`)}
                        <Text className="text-xs text-muted"> · {whenLabel(item.trainedAt)}</Text>
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View className="flex-row items-start gap-1.5">
                <Ionicons name="information-circle-outline" size={15} color="#9A9AA5" />
                <Text className="flex-1 text-xs text-muted">{t("workout.recoveryNote")}</Text>
              </View>
              <Pressable
                onPress={() => setOpen(false)}
                className="h-12 items-center justify-center rounded-2xl border-[1.5px] border-accent active:opacity-70"
              >
                <Text className="text-base font-bold text-accent">{t("workout.close")}</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

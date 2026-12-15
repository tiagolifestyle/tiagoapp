import { Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useRestTimer } from "@/hooks/useRestTimer";

// "120s descanso" do exercício, que passa a ser o cronómetro do descanso.
// 1 toque: começa / pausa / continua. 2 toques seguidos: volta ao início.
export function RestTimerChip({ id, seconds }: { id: string; seconds: number }) {
  const { t } = useTranslation();
  const { status, secondsLeft, onPress } = useRestTimer(id, seconds);

  const running = status === "running";
  const done = status === "done";
  const icon = running ? "timer-outline" : status === "paused" ? "pause" : done ? "notifications" : "play";
  const textColor = running ? "#14141A" : done ? "#FFFFFF" : undefined;
  const labelColor = running ? "#14141A" : done ? "#FFFFFF" : "#C9A227";

  return (
    <Text
      onPress={onPress}
      accessibilityRole="button"
      className={running || done ? "" : "bg-surface-elevated"}
      style={{
        borderWidth: 1.5,
        borderColor: done ? "#3FAE6E" : "#C9A227",
        backgroundColor: running ? "#C9A227" : done ? "#3FAE6E" : undefined,
        borderRadius: 999,
        paddingHorizontal: 8,
        paddingVertical: 1,
        userSelect: "none",
        cursor: "pointer",
      } as object}
    >
      <Ionicons name={icon} size={12} color={labelColor} />
      <Text className={textColor ? "" : "text-foreground"} style={textColor ? { color: textColor } : undefined}>
        {" "}
        {secondsLeft}s{" "}
      </Text>
      <Text className="font-semibold" style={{ color: labelColor }}>
        {t("workout.rest")}
      </Text>
    </Text>
  );
}

import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import type { DateFieldProps } from "./DateField";

// Campo com o aspeto dos outros; por cima fica o calendário (ou relógio) do próprio telemóvel, invisível.
export function DateField({ label, kind, value, onChange, display, max }: DateFieldProps) {
  const { theme } = useTheme();
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-muted">{label}</Text>
      <View className="relative flex-row items-center gap-2 rounded-2xl border border-border bg-surface-elevated px-4 py-3.5">
        <Ionicons name={kind === "date" ? "calendar-outline" : "time-outline"} size={18} color="#C9A227" />
        <Text className={`flex-1 text-base ${value ? "text-foreground" : "text-muted"}`} numberOfLines={1}>
          {display}
        </Text>
        <input
          type={kind}
          value={value}
          max={max}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
          onClick={(event) => {
            try {
              event.currentTarget.showPicker?.();
            } catch {
              // o browser já abriu o calendário ou não deixa abri-lo por código
            }
          }}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: 0,
            cursor: "pointer",
            // 16px: abaixo disto o iPhone aproxima o ecrã ao tocar no campo
            fontSize: 16,
            colorScheme: theme,
          }}
        />
      </View>
    </View>
  );
}

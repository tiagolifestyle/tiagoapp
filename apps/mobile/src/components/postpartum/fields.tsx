import { View, Text, Pressable } from "react-native";

export function Pill({ selected, label, onPress }: { selected: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 items-center justify-center rounded-full border px-2 py-2 ${
        selected ? "border-accent bg-surface-elevated" : "border-border"
      }`}
    >
      <Text className={`text-center text-sm font-semibold ${selected ? "text-accent" : "text-muted"}`}>{label}</Text>
    </Pressable>
  );
}

export function YesNoPills({ value, onChange, yesLabel, noLabel }: { value: boolean | null; onChange: (value: boolean) => void; yesLabel: string; noLabel: string }) {
  return (
    <View className="flex-row gap-2">
      <Pill selected={value === true} label={yesLabel} onPress={() => onChange(true)} />
      <Pill selected={value === false} label={noLabel} onPress={() => onChange(false)} />
    </View>
  );
}

// Pergunta numa linha: texto à esquerda e respostas à direita. Em ecrãs estreitos as respostas passam para baixo.
export function PillRow<T extends string | boolean>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1.5" accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text className="text-sm text-foreground">{label}</Text>
      <View className="flex-row gap-1.5">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option.value)}
              className={`rounded-full border px-3 py-2 ${selected ? "border-accent bg-surface-elevated" : "border-border"}`}
            >
              <Text className={`text-xs font-semibold ${selected ? "text-accent" : "text-muted"}`}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const NOTICE_COLORS = {
  green: { border: "rgba(63,174,110,0.55)", background: "rgba(63,174,110,0.12)" },
  yellow: { border: "rgba(201,162,39,0.6)", background: "rgba(201,162,39,0.12)" },
  red: { border: "rgba(224,87,76,0.6)", background: "rgba(224,87,76,0.12)" },
} as const;

export function Notice({ tone, icon, title, text }: { tone: keyof typeof NOTICE_COLORS; icon: string; title: string; text: string }) {
  const colors = NOTICE_COLORS[tone];
  return (
    <View
      className="flex-row items-center gap-3 rounded-2xl border px-4 py-3.5"
      style={{ borderColor: colors.border, backgroundColor: colors.background }}
    >
      <Text style={{ fontSize: 24 }}>{icon}</Text>
      <View className="flex-1 gap-0.5">
        <Text className="text-sm font-bold text-foreground">{title}</Text>
        <Text className="text-xs text-muted">{text}</Text>
      </View>
    </View>
  );
}

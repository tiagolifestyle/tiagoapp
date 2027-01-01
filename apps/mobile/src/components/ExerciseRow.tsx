import { useEffect, useState } from "react";
import { View, Text, Image, TextInput, Pressable, Modal, ScrollView, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { localizeExercise, type Exercise } from "@tiagolifestyle/shared";
import type { PlanExercise } from "@/hooks/useWorkoutPlan";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { RestTimerChip } from "@/components/RestTimerChip";
import { StrengthButton } from "@/components/StrengthButton";
import { GuidedCardio } from "@/components/cardio/GuidedCardio";
import type { StrengthPoint } from "@tiagolifestyle/shared";

interface ExerciseRowProps {
  item: PlanExercise;
  index: number;
  loads: string[];
  onSaveLoad: (setIndex: number, value: string) => void;
  // Exercícios que o coach indicou como alternativa (Biblioteca de exercícios).
  alternatives?: Exercise[];
  // Um só peso por alternativa (id do exercício → kg), à parte dos pesos do plano.
  alternativeLoads?: Record<string, string>;
  onSaveAlternativeLoad?: (exerciseId: string, value: string) => void;
  onOpenAlternatives?: () => void;
  // Evolução de força (uma semana por ponto).
  strength?: StrengthPoint[];
}

function ExerciseThumb({ exercise, size }: { exercise: Exercise; size: number }) {
  return exercise.image_url ? (
    <Image
      source={{ uri: exercise.image_url }}
      className="rounded-xl bg-surface-elevated"
      style={{ width: size, height: size }}
    />
  ) : (
    <View className="items-center justify-center rounded-xl bg-surface-elevated" style={{ width: size, height: size }}>
      <Ionicons name="barbell-outline" size={size * 0.4} color="#6B6B76" />
    </View>
  );
}

function SetLoadBox({
  label,
  value,
  onSave,
  accessibilityLabel,
}: {
  label: string | number;
  value: string;
  onSave: (value: string) => void;
  accessibilityLabel?: string;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <View className="items-center gap-1">
      <Text className="text-xs text-muted">{label}</Text>
      <TextInput
        value={draft}
        accessibilityLabel={accessibilityLabel}
        onChangeText={setDraft}
        onBlur={() => {
          if (draft !== value) onSave(draft);
        }}
        keyboardType="numeric"
        placeholder="—"
        placeholderTextColor="#6B6B76"
        className="w-16 rounded-lg border border-border bg-surface-elevated px-2 py-1 text-center text-sm text-foreground"
      />
    </View>
  );
}

export function ExerciseRow({
  item,
  index,
  loads,
  onSaveLoad,
  alternatives: libraryAlternatives = [],
  alternativeLoads = {},
  onSaveAlternativeLoad,
  onOpenAlternatives,
  strength = [],
}: ExerciseRowProps) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const exercise = localizeExercise(item.exercise, i18n.language);
  const alternatives = libraryAlternatives.map((alternative) => localizeExercise(alternative, i18n.language));
  const [imageExpanded, setImageExpanded] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [alternativesOpen, setAlternativesOpen] = useState(false);
  const [expandedAlternative, setExpandedAlternative] = useState<Exercise | null>(null);

  const hasDetails = exercise.video_url || exercise.instructions || exercise.common_mistakes || exercise.tips;

  return (
    <View className="flex-row gap-3 border-b border-border py-4 last:border-b-0">
      <View className="items-center gap-2">
        {exercise.image_url ? (
          <Pressable onPress={() => setImageExpanded(true)}>
            <Image source={{ uri: exercise.image_url }} className="h-14 w-14 rounded-xl bg-surface-elevated" />
          </Pressable>
        ) : (
          <View className="h-14 w-14 items-center justify-center rounded-xl bg-surface-elevated">
            <Ionicons name="barbell-outline" size={22} color="#6B6B76" />
          </View>
        )}
        {alternatives.length > 0 ? (
          // Mais largo do que a imagem (sai para a margem do cartão e para o espaço livre) para não mexer no resto do exercício.
          <Pressable
            onPress={() => {
              onOpenAlternatives?.();
              setAlternativesOpen(true);
            }}
            accessibilityRole="button"
            className="flex-row items-center justify-center gap-1 rounded-full border border-accent bg-surface-elevated py-1 active:opacity-70"
            style={{ width: 80, marginLeft: -16, marginRight: -8 }}
          >
            <Ionicons name="swap-horizontal" size={11} color="#C9A227" />
            <Text className="text-[9.5px] font-bold text-accent" numberOfLines={1}>
              {t("workout.alternatives")}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {alternatives.length > 0 && (
        <Modal visible={alternativesOpen} transparent animationType="fade" onRequestClose={() => setAlternativesOpen(false)}>
          <Pressable className="flex-1 justify-end bg-black/70" style={THEME_VARS[theme]} onPress={() => setAlternativesOpen(false)}>
            <Pressable className="max-h-[85%] rounded-t-3xl bg-surface p-5" onPress={() => {}}>
              <ScrollView contentContainerClassName="gap-3 pb-2">
                <View className="h-1.5 w-10 self-center rounded-full bg-border" />
                <Text className="text-xl font-semibold text-foreground">{t("workout.alternatives")}</Text>
                <Text className="text-sm text-muted">{t("workout.alternativesHint")}</Text>

                <View className="flex-row items-center gap-3 rounded-2xl bg-surface-elevated p-2.5">
                  <ExerciseThumb exercise={exercise} size={44} />
                  <View className="flex-1">
                    <Text className="text-xs text-muted">{t("workout.insteadOf")}</Text>
                    <Text className="text-sm font-semibold text-foreground">{exercise.name}</Text>
                  </View>
                </View>

                {alternatives.map((alternative) => (
                  <View key={alternative.id} className="flex-row items-center gap-3 rounded-2xl border border-border p-2.5">
                    <Pressable
                      onPress={() => setExpandedAlternative(alternative)}
                      disabled={!alternative.image_url}
                      accessibilityRole="imagebutton"
                      accessibilityLabel={alternative.name}
                    >
                      <ExerciseThumb exercise={alternative} size={56} />
                    </Pressable>
                    <Text numberOfLines={2} className="flex-1 text-[15px] font-semibold text-foreground">
                      {alternative.name}
                    </Text>
                    <SetLoadBox
                      label="kg"
                      value={alternativeLoads[alternative.id] ?? ""}
                      onSave={(value) => onSaveAlternativeLoad?.(alternative.id, value)}
                      accessibilityLabel={`${alternative.name} (kg)`}
                    />
                    {alternative.video_url ? (
                      <Pressable
                        onPress={() => Linking.openURL(alternative.video_url!)}
                        accessibilityRole="button"
                        accessibilityLabel={t("workout.watchVideo")}
                        className="h-9 w-9 items-center justify-center rounded-full border border-accent active:opacity-70"
                      >
                        <Ionicons name="play" size={14} color="#C9A227" style={{ marginLeft: 2 }} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}

                <Text className="text-sm text-muted">{t("workout.alternativesLoadNote")}</Text>
                <Pressable
                  onPress={() => setAlternativesOpen(false)}
                  className="mt-1 h-12 items-center justify-center rounded-2xl bg-accent active:opacity-80"
                >
                  <Text className="text-base font-bold" style={{ color: "#0B0B0F" }}>
                    {t("workout.close")}
                  </Text>
                </Pressable>
              </ScrollView>
            </Pressable>
          </Pressable>

          <Modal visible={!!expandedAlternative} transparent animationType="fade" onRequestClose={() => setExpandedAlternative(null)}>
            <Pressable
              className="flex-1 items-center justify-center gap-4 bg-black/90 p-6"
              onPress={() => setExpandedAlternative(null)}
            >
              {expandedAlternative?.image_url ? (
                <>
                  <Image
                    source={{ uri: expandedAlternative.image_url }}
                    className="w-full rounded-2xl"
                    style={{ aspectRatio: 1, maxWidth: 480 }}
                    resizeMode="contain"
                  />
                  <Text className="text-center text-lg font-semibold" style={{ color: "#F5F5F2" }}>
                    {expandedAlternative.name}
                  </Text>
                </>
              ) : null}
            </Pressable>
          </Modal>
        </Modal>
      )}

      {exercise.image_url && (
        <Modal visible={imageExpanded} transparent animationType="fade" onRequestClose={() => setImageExpanded(false)}>
          <Pressable
            className="flex-1 items-center justify-center bg-black/90 p-6"
            onPress={() => setImageExpanded(false)}
          >
            <Image
              source={{ uri: exercise.image_url }}
              className="h-full w-full"
              resizeMode="contain"
            />
          </Pressable>
        </Modal>
      )}

      <View className="flex-1 gap-1">
        <Pressable onPress={() => setDetailsOpen(true)}>
          <Text className="text-base font-medium text-foreground">
            {index + 1}. {exercise.name}
          </Text>
        </Pressable>

        <Modal visible={detailsOpen} transparent animationType="fade" onRequestClose={() => setDetailsOpen(false)}>
          <Pressable className="flex-1 justify-end bg-black/70" style={THEME_VARS[theme]} onPress={() => setDetailsOpen(false)}>
            <Pressable className="max-h-[80%] rounded-t-3xl bg-surface p-5" onPress={() => {}}>
              <ScrollView contentContainerClassName="gap-4 pb-6">
                <Text className="text-lg font-semibold text-foreground">{exercise.name}</Text>

                {exercise.video_url ? (
                  <Pressable
                    onPress={() => Linking.openURL(exercise.video_url!)}
                    className="flex-row items-center gap-2 self-start rounded-full border border-accent px-4 py-2"
                  >
                    <Ionicons name="play-circle-outline" size={18} color="#C9A227" />
                    <Text className="text-sm font-semibold text-accent">{t("workout.watchVideo")}</Text>
                  </Pressable>
                ) : null}

                {exercise.instructions ? (
                  <View className="gap-1">
                    <Text className="text-sm font-semibold text-accent">{t("workout.instructions")}</Text>
                    <Text className="text-sm text-foreground">{exercise.instructions}</Text>
                  </View>
                ) : null}

                {exercise.common_mistakes ? (
                  <View className="gap-1">
                    <Text className="text-sm font-semibold text-accent">{t("workout.commonMistakes")}</Text>
                    <Text className="text-sm text-foreground">{exercise.common_mistakes}</Text>
                  </View>
                ) : null}

                {exercise.tips ? (
                  <View className="gap-1">
                    <Text className="text-sm font-semibold text-accent">{t("workout.tips")}</Text>
                    <Text className="text-sm text-foreground">{exercise.tips}</Text>
                  </View>
                ) : null}

                {!hasDetails ? <Text className="text-sm text-muted">{t("workout.noDetails")}</Text> : null}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
        <Text className="text-sm text-muted">
          <Text className="text-foreground">{item.sets} </Text>
          <Text className="font-semibold text-accent">{t("workout.sets")}</Text>
          <Text> · </Text>
          <Text className="text-foreground">{item.reps} </Text>
          <Text className="font-semibold text-accent">{t("workout.reps")}</Text>
          {item.rest_seconds ? (
            <>
              <Text> · </Text>
              <RestTimerChip id={item.id} seconds={item.rest_seconds} />
            </>
          ) : null}
          {item.rir ? (
            <>
              <Text> · </Text>
              <Text className="font-semibold text-accent">RIR </Text>
              <Text className="text-foreground">{item.rir}</Text>
            </>
          ) : null}
          {item.tempo ? (
            <>
              <Text> · </Text>
              <Text className="font-semibold text-accent">{t("workout.tempo")} </Text>
              <Text className="text-foreground">{item.tempo}</Text>
            </>
          ) : null}
        </Text>
        <GuidedCardio id={item.id} name={exercise.name} cardio={item.guided_cardio} />
        {item.notes ? (
          <View className="mt-1 rounded-lg border border-accent-muted bg-surface-elevated px-3 py-2">
            <Text className="text-sm italic text-accent">&quot;{item.notes}&quot;</Text>
          </View>
        ) : null}

        <View className="mt-2 gap-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-muted">{t("workout.load")} (kg):</Text>
            <StrengthButton exerciseName={exercise.name} points={strength} />
          </View>
          <View className="flex-row flex-wrap gap-2">
            {Array.from({ length: item.sets ?? 0 }).map((_, setIndex) => (
              <SetLoadBox
                key={setIndex}
                label={setIndex + 1}
                value={loads[setIndex] ?? ""}
                onSave={(value) => onSaveLoad(setIndex, value)}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

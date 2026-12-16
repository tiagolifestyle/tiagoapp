import { useEffect, useState } from "react";
import { Text, Pressable, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { formatVideoDuration, pickVideoText, type TrainingVideo } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// "Hoje não podes ir ao ginásio? Faz este treino rápido em casa!" — no fim do treino do dia, abre o vídeo que o
// coach escolheu para esse dia (só aparece se houver vídeo e estiver publicado).
export function HomeWorkoutBar({ videoId }: { videoId: string | null | undefined }) {
  const { t, i18n } = useTranslation();
  const [video, setVideo] = useState<TrainingVideo | null>(null);

  useEffect(() => {
    let cancelled = false;
    setVideo(null);
    if (!videoId) return;
    supabase
      .from("training_videos")
      .select("*")
      .eq("id", videoId)
      .eq("published", true)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setVideo((data as TrainingVideo | null) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [videoId]);

  if (!video) return null;
  const duration = formatVideoDuration(video.duration_seconds);
  const title = pickVideoText(video, "title", i18n.language);

  return (
    <Pressable
      onPress={() => router.navigate({ pathname: "/(client)/video", params: { id: video.id, from: "workout" } })}
      className="mt-3 active:opacity-80"
    >
      <View
        className="flex-row items-center gap-3 overflow-hidden rounded-2xl border-[1.5px] px-3.5 py-3"
        style={{ borderColor: "rgba(201,162,39,0.55)" }}
      >
        <LinearGradient
          colors={["rgba(201,162,39,0.18)", "rgba(201,162,39,0.04)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <Ionicons name="play-circle" size={30} color="#C9A227" />
        <View className="flex-1">
          <Text className="text-sm font-bold leading-5 text-foreground">{t("workout.homeWorkout")}</Text>
          <Text className="mt-0.5 text-xs text-muted" numberOfLines={1}>
            {duration ? `${title} · ${duration}` : title}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#C9A227" />
      </View>
    </Pressable>
  );
}

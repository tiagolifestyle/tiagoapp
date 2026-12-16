import { useCallback } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { pickVideoText } from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useTrainingVideos } from "@/hooks/useTrainingVideos";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { VideoRow } from "@/components/VideoRow";

function Pill({ label, color }: { label: string; color?: string }) {
  return (
    <View
      className="rounded-full border px-2.5 py-1"
      style={color ? { borderColor: `${color}66`, backgroundColor: `${color}14` } : undefined}
    >
      <Text className={`text-xs ${color ? "" : "text-muted"}`} style={color ? { color } : undefined}>
        {label}
      </Text>
    </View>
  );
}

export default function VideoScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { profile } = useAuth();
  // from=workout: veio da barra "Treino rápido em casa" → o botão de voltar regressa ao Treino.
  const { id, from } = useLocalSearchParams<{ id?: string; from?: string }>();
  const fromWorkout = from === "workout";
  const { videos, categories, favorites, isLoading, refresh, toggleFavorite } = useTrainingVideos(profile?.id);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const video = videos.find((item) => item.id === id);
  const category = video?.category_id ? categories.find((item) => item.id === video.category_id) : undefined;
  const isFavorite = video ? favorites.has(video.id) : false;
  const more = video
    ? videos.filter((item) => item.id !== video.id && (item.category_id ?? null) === (video.category_id ?? null))
    : [];
  const categoryName = category ? pickVideoText(category, "name", locale) : t("videos.other");

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView key={id} className="flex-1" contentContainerClassName="pb-10">
        <Pressable
          onPress={() => router.navigate(fromWorkout ? "/(client)/workout" : "/(client)/videos")}
          className="mx-5 mb-3 mt-4 flex-row items-center gap-3 self-start active:opacity-70"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color="#C9A227" />
          <Text className="text-lg font-medium text-muted">{t(fromWorkout ? "dashboard.todayWorkout" : "videos.title")}</Text>
        </Pressable>

        {!video ? (
          <View className="px-5 pt-6">
            {isLoading ? <ActivityIndicator color="#C9A227" /> : <Text className="text-base text-muted">{t("videos.notFound")}</Text>}
          </View>
        ) : (
          <>
            <YouTubePlayer key={video.youtube_id} videoId={video.youtube_id} title={pickVideoText(video, "title", locale)} />

            <View className="gap-3 px-5 pt-4">
              <Text className="text-[22px] font-semibold leading-7 text-foreground">{pickVideoText(video, "title", locale)}</Text>

              <View className="flex-row flex-wrap gap-2">
                <Pill label={categoryName} color={category?.color ?? "#C9A227"} />
                {video.duration_seconds ? (
                  <Pill label={t("videos.minutes", { count: Math.max(1, Math.floor(video.duration_seconds / 60)) })} />
                ) : null}
                {video.level ? <Pill label={t(`videos.level_${video.level}`)} /> : null}
              </View>

              {pickVideoText(video, "description", locale) ? (
                <Text className="text-[15px] leading-6 text-foreground">{pickVideoText(video, "description", locale)}</Text>
              ) : null}

              <Pressable
                onPress={() => toggleFavorite(video.id)}
                className={`mt-1 h-[52px] flex-row items-center justify-center gap-2 rounded-2xl active:opacity-80 ${
                  isFavorite ? "bg-accent" : "border border-accent"
                }`}
              >
                <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={20} color={isFavorite ? "#0B0B0F" : "#C9A227"} />
                <Text className="text-base font-bold" style={{ color: isFavorite ? "#0B0B0F" : "#C9A227" }}>
                  {isFavorite ? t("videos.inFavorites") : t("videos.addFavorite")}
                </Text>
              </Pressable>

              {more.length > 0 ? (
                <View className="mt-3 gap-2.5">
                  <Text className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {t("videos.moreFrom", { category: categoryName })}
                  </Text>
                  {more.map((item) => (
                    <VideoRow
                      key={item.id}
                      video={item}
                      category={category}
                      onPress={() => router.navigate({ pathname: "/(client)/video", params: { id: item.id } })}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

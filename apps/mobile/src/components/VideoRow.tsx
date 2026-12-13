import { useState } from "react";
import { View, Text, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import {
  formatVideoDuration,
  pickVideoText,
  youtubeThumbnail,
  type TrainingVideo,
  type VideoCategory,
} from "@tiagolifestyle/shared";

const HEART = "#F472B6";

// Capa do vídeo (do YouTube) com o botão play e a duração no canto.
export function VideoThumb({ video, color }: { video: TrainingVideo; color: string }) {
  const [failed, setFailed] = useState(false);
  const duration = formatVideoDuration(video.duration_seconds);
  return (
    <View
      className="items-center justify-center overflow-hidden rounded-xl"
      style={{ width: 128, height: 72, backgroundColor: `${color}55` }}
    >
      {!failed ? (
        <Image
          source={{ uri: youtubeThumbnail(video.youtube_id, "mq") }}
          style={{ position: "absolute", top: 0, left: 0, width: 128, height: 72 }}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      ) : null}
      <View
        className="h-[30px] w-[30px] items-center justify-center rounded-full"
        style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
      >
        <Ionicons name="play" size={14} color="#FFFFFF" style={{ marginLeft: 2 }} />
      </View>
      {duration ? (
        <View className="absolute bottom-1.5 right-1.5 rounded-md px-1.5 py-0.5" style={{ backgroundColor: "rgba(0,0,0,0.75)" }}>
          <Text className="text-[11px] font-semibold" style={{ color: "#FFFFFF" }}>
            {duration}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface VideoRowProps {
  video: TrainingVideo;
  category: VideoCategory | undefined;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

// Uma linha da lista: capa, título, "Categoria · Nível" e o coração dos favoritos.
export function VideoRow({ video, category, isFavorite, onPress, onToggleFavorite }: VideoRowProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const subtitle = [category ? pickVideoText(category, "name", locale) : "", video.level ? t(`videos.level_${video.level}`) : ""]
    .filter(Boolean)
    .join(" · ");

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl border border-border bg-surface p-2.5 active:opacity-80"
    >
      <VideoThumb video={video} color={category?.color ?? "#C9A227"} />
      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-[15px] font-semibold leading-5 text-foreground" numberOfLines={3}>
          {pickVideoText(video, "title", locale)}
        </Text>
        {subtitle ? <Text className="text-xs text-muted">{subtitle}</Text> : null}
      </View>
      {onToggleFavorite ? (
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={10}
          className="px-1 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? t("videos.inFavorites") : t("videos.addFavorite")}
        >
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={22} color={isFavorite ? HEART : "#9A9AA5"} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

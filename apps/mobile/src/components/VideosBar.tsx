import { useCallback, useState } from "react";
import { Text, Pressable, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fetchPublishedVideoCount } from "@/hooks/useTrainingVideos";

// Barra fina "Vídeos de treino" no separador Treino (só aparece quando há vídeos publicados).
export function VideosBar() {
  const { t } = useTranslation();
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      fetchPublishedVideoCount().then((value) => {
        if (!cancelled) setCount(value);
      });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (count === 0) return null;

  return (
    <Pressable onPress={() => router.navigate("/(client)/videos")} className="active:opacity-80">
      <View
        className="h-[38px] flex-row items-center gap-2.5 overflow-hidden rounded-full border px-3.5"
        style={{ borderColor: "rgba(201,162,39,0.45)" }}
      >
        <LinearGradient
          colors={["rgba(201,162,39,0.16)", "rgba(201,162,39,0.04)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <Ionicons name="play-circle" size={20} color="#C9A227" />
        <Text className="flex-1 text-sm font-semibold text-foreground" numberOfLines={1}>
          {t("videos.title")}
        </Text>
        <Text className="text-xs text-muted">{t("videos.count", { count })}</Text>
        <Ionicons name="chevron-forward" size={16} color="#C9A227" />
      </View>
    </Pressable>
  );
}

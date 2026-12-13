import { useCallback, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, RefreshControl } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { pickVideoText, videoSearchKey, type TrainingVideo, type VideoCategory } from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useTrainingVideos } from "@/hooks/useTrainingVideos";
import { VideoRow } from "@/components/VideoRow";

const OTHER = "__other__";
type Filter = "all" | "favorites" | string; // string = id de uma categoria

interface Section {
  key: string;
  title: string;
  category: VideoCategory | undefined;
  videos: TrainingVideo[];
}

export default function VideosScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { profile } = useAuth();
  const { videos, categories, favorites, isLoading, refresh, toggleFavorite } = useTrainingVideos(profile?.id);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // Ao voltar a este ecrã (ex.: depois de abrir um vídeo), os favoritos ficam atualizados.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  // Só mostra botões de categorias que têm vídeos.
  const usedCategories = useMemo(
    () => categories.filter((category) => videos.some((video) => video.category_id === category.id)),
    [categories, videos]
  );

  const sections = useMemo<Section[]>(() => {
    const key = videoSearchKey(query);
    const matches = videos.filter((video) => {
      if (filter === "favorites" && !favorites.has(video.id)) return false;
      if (filter !== "all" && filter !== "favorites" && video.category_id !== filter) return false;
      if (!key) return true;
      const category = video.category_id ? categoryById.get(video.category_id) : undefined;
      return [
        pickVideoText(video, "title", locale),
        pickVideoText(video, "description", locale),
        category ? pickVideoText(category, "name", locale) : "",
      ].some((text) => videoSearchKey(text).includes(key));
    });

    const result: Section[] = usedCategories
      .map((category) => ({
        key: category.id,
        title: pickVideoText(category, "name", locale),
        category,
        videos: matches.filter((video) => video.category_id === category.id),
      }))
      .filter((section) => section.videos.length > 0);

    const others = matches.filter((video) => !video.category_id || !categoryById.has(video.category_id));
    if (others.length > 0) result.push({ key: OTHER, title: t("videos.other"), category: undefined, videos: others });
    return result;
  }, [videos, favorites, filter, query, usedCategories, categoryById, locale, t]);

  const chips: { key: Filter; label: string; icon?: keyof typeof Ionicons.glyphMap }[] = [
    { key: "all", label: t("videos.all") },
    { key: "favorites", label: t("videos.favorites"), icon: "heart" },
    ...usedCategories.map((category) => ({ key: category.id, label: pickVideoText(category, "name", locale) })),
  ];

  const emptyText =
    filter === "favorites" && !query.trim() && favorites.size === 0 ? t("videos.noFavorites") : t("videos.noResults");

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        className="flex-1 px-5"
        contentContainerClassName="gap-3.5 pb-10"
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor="#C9A227" />}
      >
        <Pressable
          onPress={() => router.navigate("/(client)/workout")}
          className="mt-4 flex-row items-center gap-3 self-start active:opacity-70"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color="#C9A227" />
          <Text className="text-2xl font-semibold text-foreground">{t("videos.title")}</Text>
        </Pressable>

        <View className="h-12 flex-row items-center gap-2.5 rounded-2xl border border-border bg-surface-elevated px-3.5">
          <Ionicons name="search" size={18} color="#6B6B76" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("videos.search")}
            placeholderTextColor="#6B6B76"
            className="h-full flex-1 text-base text-foreground"
            // Na versão web tira a moldura do browser à volta da caixa de pesquisa.
            style={{ outlineStyle: "none" } as object}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query ? (
            <Pressable onPress={() => setQuery("")} hitSlop={8} className="active:opacity-70">
              <Ionicons name="close-circle" size={18} color="#6B6B76" />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pb-1">
          {chips.map((chip) => {
            const isSelected = filter === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setFilter(chip.key)}
                className={`flex-row items-center gap-1.5 rounded-full border px-3.5 py-2 ${
                  isSelected ? "border-accent bg-surface-elevated" : "border-border"
                }`}
              >
                {chip.icon ? <Ionicons name={chip.icon} size={13} color={isSelected ? "#C9A227" : "#F472B6"} /> : null}
                <Text className={`text-[13px] ${isSelected ? "font-semibold text-accent" : "text-foreground"}`}>{chip.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {!isLoading && sections.length === 0 ? <Text className="mt-2 text-sm text-muted">{emptyText}</Text> : null}

        {sections.map((section) => (
          <View key={section.key} className="mt-1.5 gap-2.5">
            <Text className="text-xs font-semibold uppercase tracking-widest text-accent">{section.title}</Text>
            {section.videos.map((video) => (
              <VideoRow
                key={video.id}
                video={video}
                category={section.category}
                isFavorite={favorites.has(video.id)}
                onPress={() => router.navigate({ pathname: "/(client)/video", params: { id: video.id } })}
                onToggleFavorite={() => toggleFavorite(video.id)}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

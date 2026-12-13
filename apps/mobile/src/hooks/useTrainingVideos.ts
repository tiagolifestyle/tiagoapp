import { useCallback, useEffect, useState } from "react";
import type { TrainingVideo, VideoCategory } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// Vídeos de treino publicados, categorias e os favoritos deste cliente.
export function useTrainingVideos(clientId: string | undefined) {
  const [videos, setVideos] = useState<TrainingVideo[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    const [videosResult, categoriesResult, favoritesResult] = await Promise.all([
      supabase
        .from("training_videos")
        .select("*")
        .eq("published", true)
        .order("order_index", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase.from("video_categories").select("*").order("order_index", { ascending: true }),
      supabase.from("video_favorites").select("video_id").eq("client_id", clientId),
    ]);
    setVideos((videosResult.data ?? []) as TrainingVideo[]);
    setCategories((categoriesResult.data ?? []) as VideoCategory[]);
    setFavorites(new Set((favoritesResult.data ?? []).map((row) => row.video_id as string)));
    setIsLoading(false);
  }, [clientId]);

  useEffect(() => {
    load();
  }, [load]);

  // Marca/desmarca logo no ecrã e grava; se falhar, volta atrás.
  const toggleFavorite = useCallback(
    async (videoId: string) => {
      if (!clientId) return;
      const isFavorite = favorites.has(videoId);
      const apply = (add: boolean) =>
        setFavorites((prev) => {
          const next = new Set(prev);
          if (add) next.add(videoId);
          else next.delete(videoId);
          return next;
        });

      apply(!isFavorite);
      const { error } = isFavorite
        ? await supabase.from("video_favorites").delete().eq("client_id", clientId).eq("video_id", videoId)
        : await supabase.from("video_favorites").insert({ client_id: clientId, video_id: videoId });
      if (error) apply(isFavorite);
    },
    [clientId, favorites]
  );

  return { videos, categories, favorites, isLoading, refresh: load, toggleFavorite };
}

// Só o número de vídeos publicados (para a barra no Treino).
export async function fetchPublishedVideoCount(): Promise<number> {
  const { count } = await supabase
    .from("training_videos")
    .select("id", { count: "exact", head: true })
    .eq("published", true);
  return count ?? 0;
}

import type { TrainingVideo, VideoCategory } from "@tiagolifestyle/shared";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { VideosView } from "./VideosView";

export default async function VideosPage() {
  const supabase = await createServerSupabaseClient();
  const [{ data: categories }, { data: videos }] = await Promise.all([
    supabase.from("video_categories").select("*").order("order_index", { ascending: true }),
    supabase
      .from("training_videos")
      .select("*")
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  return (
    <VideosView initialCategories={(categories ?? []) as VideoCategory[]} initialVideos={(videos ?? []) as TrainingVideo[]} />
  );
}

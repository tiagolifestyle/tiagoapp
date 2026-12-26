import { View, Linking } from "react-native";
import { parseYouTubeId } from "@tiagolifestyle/shared";
import { YouTubePlayer } from "@/components/YouTubePlayer";

// Os vídeos do YouTube abrem dentro da app; outro endereço abre no browser.
export function canPlayInline(url: string): boolean {
  return parseYouTubeId(url) != null;
}

export function openVideo(url: string) {
  Linking.openURL(url).catch(() => undefined);
}

export function InlineVideo({ url, title }: { url: string; title: string }) {
  const videoId = parseYouTubeId(url);
  if (!videoId) return null;
  return (
    <View className="overflow-hidden rounded-2xl">
      <YouTubePlayer videoId={videoId} title={title} />
    </View>
  );
}

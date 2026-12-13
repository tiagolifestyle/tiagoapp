import { View, Image, Pressable, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { youtubeThumbnail } from "@tiagolifestyle/shared";

// Versão para a app nativa (iOS/Android): mostra a capa e abre o vídeo no YouTube.
// A versão usada na app web/PWA é YouTubePlayer.web.tsx, que toca o vídeo dentro da app.
export function YouTubePlayer({ videoId }: { videoId: string; title: string }) {
  return (
    <View style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000000" }}>
      <Pressable
        onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${videoId}`)}
        className="flex-1 items-center justify-center active:opacity-90"
      >
        <Image
          source={{ uri: youtubeThumbnail(videoId, "hq") }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          resizeMode="cover"
        />
        <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(201,162,39,0.95)" }}>
          <Ionicons name="play" size={28} color="#0B0B0F" style={{ marginLeft: 3 }} />
        </View>
      </Pressable>
    </View>
  );
}

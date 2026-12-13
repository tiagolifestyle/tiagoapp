import { useState } from "react";
import { View, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { youtubeThumbnail } from "@tiagolifestyle/shared";

// Leitor do vídeo dentro da app (versão web/PWA): capa com o play dourado; ao tocar,
// o vídeo do YouTube (modo de privacidade reforçada) começa a tocar ali mesmo.
export function YouTubePlayer({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <View style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000000" }}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          style={{ border: 0, width: "100%", height: "100%" }}
        />
      ) : (
        <Pressable onPress={() => setPlaying(true)} className="flex-1 items-center justify-center active:opacity-90">
          <Image
            source={{ uri: youtubeThumbnail(videoId, "hq") }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
            resizeMode="cover"
          />
          <View
            className="h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: "rgba(201,162,39,0.95)" }}
          >
            <Ionicons name="play" size={28} color="#0B0B0F" style={{ marginLeft: 3 }} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

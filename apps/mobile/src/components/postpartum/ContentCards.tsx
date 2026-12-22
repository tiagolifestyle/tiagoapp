import { View, Text, Pressable, Image, Linking } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import type { PostpartumContentCard } from "@tiagolifestyle/shared";
import { Card } from "@/components/Card";

function pickLocalized(card: PostpartumContentCard, field: "title" | "body", locale: string): string {
  const order = [locale, "pt", "es", "en"];
  for (const loc of order) {
    const value = card[`${field}_${loc}` as keyof PostpartumContentCard] as string | null;
    if (value) return value;
  }
  return "";
}

function ContentCardView({ card }: { card: PostpartumContentCard }) {
  const { t, i18n } = useTranslation();
  const title = pickLocalized(card, "title", i18n.language);
  const body = pickLocalized(card, "body", i18n.language);
  return (
    <Card className="gap-3">
      {card.image_url ? (
        <Image source={{ uri: card.image_url }} className="h-40 w-full rounded-xl bg-surface-elevated" resizeMode="cover" />
      ) : null}
      <Text className="text-base font-semibold text-foreground">{title}</Text>
      {body ? <Text className="text-sm text-muted">{body}</Text> : null}
      {card.video_url ? (
        <Pressable
          onPress={() => Linking.openURL(card.video_url!)}
          className="flex-row items-center gap-2 self-start rounded-full border border-accent px-4 py-2"
        >
          <Ionicons name="play-circle-outline" size={18} color="#C9A227" />
          <Text className="text-sm font-semibold text-accent">{t("workout.watchVideo")}</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

// Cartões escritos pelo coach no admin (Informação, Hipopressivos e massagem da cicatriz).
export function ContentCards({ cards }: { cards: PostpartumContentCard[] }) {
  const { t } = useTranslation();
  if (cards.length === 0) return <Text className="text-sm text-muted">{t("postpartum.noContent")}</Text>;
  return (
    <View className="gap-4">
      {cards.map((card) => (
        <ContentCardView key={card.id} card={card} />
      ))}
    </View>
  );
}

import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import type { WorkoutShareData } from "@/hooks/useWorkoutShare";
import { CARD_HEIGHT, CARD_WIDTH, type BodyArt, type ShareCard, type ShareStat } from "@/lib/shareCard/draw";
import { canShareFile, createShareImage, loadPhoto, pickPhoto, shareImage, type ShareImage } from "@/lib/shareCard/image";

const GOLD = "#C9A227";
const INK = "#0B0B0F";
const GAP = 14;

// Janela que abre ao marcar o treino como concluído: recorde (se houver), músculos ou cardio, e a foto do cliente.
export function WorkoutShare({ data, onClose }: { data: WorkoutShareData; onClose: () => void }) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { width: windowWidth, height } = useWindowDimensions();
  const width = Math.min(windowWidth, 480);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const scroller = useRef<ScrollView>(null);

  const cards = useShareCards(data);
  const fixed = useShareImages(cards?.fixed ?? null);
  const photoCards = useMemo(() => (cards ? [{ ...cards.photo, photo }] : null), [cards, photo]);
  const withPhoto = useShareImages(photoCards);

  // O cartão encolhe nos ecrãs baixos, para os botões ficarem sempre à vista.
  const cardHeight = Math.max(220, Math.min(560, height - 300, ((width - 104) * CARD_HEIGHT) / CARD_WIDTH));
  const cardWidth = (cardHeight * CARD_WIDTH) / CARD_HEIGHT;
  const step = cardWidth + GAP;

  const images = fixed.images && withPhoto.images ? [...fixed.images, ...withPhoto.images] : null;
  const current = images?.[index] ?? null;
  const isPhoto = !!images && index === images.length - 1;
  const askPhoto = isPhoto && !photo;
  const canShare = !!current && (!isPhoto || withPhoto.isReady);

  function goTo(next: number) {
    scroller.current?.scrollTo({ x: next * step, animated: true });
  }

  function choose() {
    setPhotoFailed(false);
    pickPhoto(async (file) => {
      try {
        setPhoto(await loadPhoto(file));
      } catch {
        setPhotoFailed(true);
      }
    });
  }

  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-background" style={THEME_VARS[theme]}>
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
          <View className="flex-1 self-center" style={{ width, paddingTop: 16, paddingBottom: 20 }}>
            <View className="h-11 flex-row items-center px-5">
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={t("workout.share.close")}
                className="h-11 w-11 items-center justify-center rounded-full bg-surface-elevated active:opacity-70"
              >
                <Ionicons name="close" size={22} color="#9A9AA5" />
              </Pressable>
              <Text className={`flex-1 text-center font-bold text-foreground ${width < 380 ? "text-base" : "text-lg"}`} numberOfLines={2}>
                {t("workout.share.windowTitle")}
              </Text>
              <View className="w-11" />
            </View>

            <View className="flex-1 justify-center">
              {images ? (
                <ScrollView
                  ref={scroller}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ flexGrow: 0, height: cardHeight + 12, scrollSnapType: "x mandatory" } as unknown as ViewStyle}
                  contentContainerStyle={{ paddingHorizontal: (width - cardWidth) / 2, gap: GAP, alignItems: "center" }}
                  scrollEventThrottle={16}
                  onScroll={(event) => {
                    const next = Math.round(event.nativeEvent.contentOffset.x / step);
                    setIndex(Math.max(0, Math.min(images.length - 1, next)));
                  }}
                >
                  {images.map((image, i) => (
                    <Pressable
                      key={i}
                      onPress={() => goTo(i)}
                      accessibilityRole="image"
                      accessibilityLabel={t("workout.share.image", { index: i + 1, total: images.length })}
                      style={
                        {
                          width: cardWidth,
                          height: cardHeight,
                          borderRadius: 22,
                          overflow: "hidden",
                          borderWidth: 1,
                          borderColor: "rgba(201,162,39,0.45)",
                          backgroundColor: INK,
                          scrollSnapAlign: "center",
                          opacity: i === index ? 1 : 0.5,
                        } as unknown as ViewStyle
                      }
                    >
                      {image ? <Image source={{ uri: image.url }} style={{ width: "100%", height: "100%" }} resizeMode="cover" /> : null}
                    </Pressable>
                  ))}
                </ScrollView>
              ) : (
                <View className="items-center justify-center" style={{ height: cardHeight + 12 }}>
                  <ActivityIndicator color={GOLD} size="large" />
                </View>
              )}

              <View className="mt-3 h-4 flex-row items-center justify-center gap-2">
                {images?.map((_, i) => (
                  <Pressable
                    key={i}
                    onPress={() => goTo(i)}
                    hitSlop={8}
                    className={`h-2 rounded-full ${i === index ? "bg-accent" : "bg-muted opacity-40"}`}
                    style={{ width: i === index ? 22 : 8 }}
                  />
                ))}
              </View>
              <Text className="mt-2 px-5 text-center text-sm text-muted" numberOfLines={2}>
                {photoFailed && isPhoto
                  ? t("workout.share.photoError")
                  : images && !current
                    ? t("workout.share.error")
                    : images
                      ? t("workout.share.swipe")
                      : " "}
              </Text>
            </View>

            <View className="gap-3 px-5" style={{ height: 118 }}>
              {askPhoto ? (
                <View className="flex-row">
                  <ShareButton icon="camera-outline" label={t("workout.share.choosePhoto")} onPress={choose} />
                </View>
              ) : (
                <View className="flex-row">
                  <ShareButton
                    icon="share-outline"
                    label={current && !canShareFile(current.file) ? t("workout.share.save") : t("workout.share.share")}
                    onPress={() => {
                      if (current) shareImage(current);
                    }}
                    disabled={!canShare}
                  />
                </View>
              )}
              {isPhoto && photo ? (
                <View className="flex-row">
                  <ShareButton outline icon="camera-outline" label={t("workout.share.changePhoto")} onPress={choose} />
                </View>
              ) : null}
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

interface ShareButtonProps {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  outline?: boolean;
}

function ShareButton({ icon, label, onPress, disabled, outline }: ShareButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl px-2 active:opacity-80 ${
        outline ? "border border-accent" : "bg-accent"
      } ${disabled ? "opacity-50" : ""}`}
      style={{ height: outline ? 50 : 54 }}
    >
      <Ionicons name={icon} size={20} color={outline ? GOLD : INK} />
      <Text
        className={`shrink text-base font-bold ${outline ? "text-foreground" : ""}`}
        style={outline ? undefined : { color: INK }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const release = (images: (ShareImage | null)[]) => images.forEach((image) => image && URL.revokeObjectURL(image.url));

// Desenha as imagens. Enquanto as novas não estão prontas ficam as anteriores (`isReady` a false).
function useShareImages(cards: ShareCard[] | null) {
  const [drawn, setDrawn] = useState<{ cards: ShareCard[]; images: (ShareImage | null)[] } | null>(null);
  const shown = useRef<(ShareImage | null)[]>([]);

  useEffect(() => {
    if (!cards) return;
    let cancelled = false;
    (async () => {
      const images: (ShareImage | null)[] = [];
      for (const card of cards) images.push(await createShareImage(card).catch(() => null));
      if (cancelled) {
        release(images);
        return;
      }
      release(shown.current);
      shown.current = images;
      setDrawn({ cards, images });
    })();
    return () => {
      cancelled = true;
    };
  }, [cards]);

  useEffect(() => () => release(shown.current), []);

  return { images: drawn?.images ?? null, isReady: !!drawn && drawn.cards === cards };
}

// O que se escreve em cada imagem, na língua do cliente.
function useShareCards(data: WorkoutShareData) {
  const { t, i18n } = useTranslation();
  return useMemo(() => {
    const { summary, extra, dayName } = data;
    if (!extra) return null;
    const english = i18n.language.startsWith("en");
    const kilos = (value: number) => {
      const text = String(Math.round(value * 100) / 100);
      return english ? text : text.replace(".", ",");
    };
    const word = (key: "exercises" | "sets" | "workouts", count: number): ShareStat => ({
      value: String(count),
      label: t(`workout.share.${key}`, { count }),
    });
    const total = extra.workouts != null ? [word("workouts", extra.workouts)] : [];
    const { groups, muscles, figure, cardio } = summary;

    let title: string;
    if (cardio) title = t("workout.share.cardioTitle");
    else if (typeof groups === "string") title = t(`workout.share.${groups}`);
    // Sem músculos na biblioteca (ex.: "Natação"): o nome que o coach deu ao dia.
    else if (groups.length === 0) title = dayName.replace(/[\s!.]+$/, "");
    else {
      const [a, b, c] = groups.map((group) => t(`workout.share.groups.${group}`));
      title = t(`workout.share.${(["one", "two", "three"] as const)[groups.length - 1]}`, { a, b, c });
      title = title.charAt(0).toUpperCase() + title.slice(1);
    }

    const incline = cardio?.parts ? Math.max(0, ...cardio.parts.map((part) => part.percent ?? 0)) : 0;
    const stats: ShareStat[] = cardio?.parts
      ? [
          { value: String(cardio.parts.length), label: t("workout.share.parts") },
          ...(incline > 0
            ? [{ value: `${kilos(incline)}${english ? "" : "\u00A0"}%`, label: t("workout.share.maxIncline") }]
            : []),
          ...total,
        ]
      : [word("exercises", summary.exercises), ...(summary.sets > 0 ? [word("sets", summary.sets)] : []), ...total];

    const body: BodyArt = { sex: extra.sex, muscles, figure };
    const base = { label: t("workout.share.done"), title, stats };
    const main: ShareCard = cardio
      ? { kind: "cardio", ...base, cardio, minutesLabel: t("workout.share.minutes") }
      : { kind: "muscles", ...base, body };
    const record: ShareCard | null = extra.record && {
      kind: "record",
      label: t("workout.share.record"),
      title: extra.record.name.trim(),
      load: kilos(extra.record.load),
      stats: [
        { value: `${kilos(extra.record.previous)}\u00A0kg`, label: t("workout.share.before") },
        { value: `+${kilos(extra.record.load - extra.record.previous)}\u00A0kg`, label: t("workout.share.today") },
        ...total,
      ],
    };
    return {
      fixed: record ? [record, main] : [main],
      photo: {
        kind: "photo" as const,
        ...base,
        body: muscles.length > 0 ? body : null,
        photo: null,
        placeholder: t("workout.share.photoHere"),
      },
    };
  }, [data, t, i18n.language]);
}

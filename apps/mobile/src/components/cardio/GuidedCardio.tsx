import { useMemo, useState } from "react";
import { View, Text, Pressable, Modal, ScrollView, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { cardioClock, playableCardio, type CardioDirection, type CardioPart, type GuidedCardio as GuidedCardioPlan } from "@tiagolifestyle/shared";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { useGuidedCardio } from "@/hooks/useGuidedCardio";
import { useKeepScreenOn } from "@/hooks/useKeepScreenOn";
import { Button } from "@/components/Button";
import { CardioRing, RING_VIEW } from "@/components/cardio/CardioRing";

const GOLD = "#C9A227";
const INK = "#0B0B0F";
// Quanto tempo a bola fica dourada depois de uma mudança, e quanto tempo antes avisa.
const CHANGE_SECONDS = 8;
const READY_SECONDS = 10;

const ARROWS = { up: "arrow-up", down: "arrow-down" } as const;

// Botão "Começar" no exercício da passadeira. Não aparece se o plano não tiver cardio guiado.
export function GuidedCardio({ id, name, cardio }: { id: string; name: string; cardio: GuidedCardioPlan | null | undefined }) {
  const parts = useMemo(() => playableCardio(cardio), [cardio]);
  return parts ? <GuidedCardioButton id={id} name={name} parts={parts} /> : null;
}

function GuidedCardioButton({ id, name, parts }: { id: string; name: string; parts: CardioPart[] }) {
  const { t } = useTranslation();
  const timer = useGuidedCardio(id, parts);
  const [open, setOpen] = useState(false);
  const inProgress = timer.started && !timer.finished;

  return (
    <>
      <Pressable
        onPress={() => {
          if (!timer.started) timer.play();
          setOpen(true);
        }}
        accessibilityRole="button"
        className="mb-1 mt-2 h-[50px] flex-row items-center justify-center gap-1.5 rounded-2xl bg-accent px-1.5 active:opacity-80"
      >
        <Ionicons name="play" size={17} color={INK} />
        <Text className="text-[15px] font-bold" style={{ color: INK }} numberOfLines={1}>
          {inProgress
            ? t("workout.cardio.resume", { time: cardioClock(timer.elapsed) })
            : t("workout.cardio.start", { minutes: timer.total / 60 })}
        </Text>
      </Pressable>
      {open ? <CardioScreen name={name} parts={parts} timer={timer} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function CardioScreen({
  name,
  parts,
  timer,
  onClose,
}: {
  name: string;
  parts: CardioPart[];
  timer: ReturnType<typeof useGuidedCardio>;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const [askStop, setAskStop] = useState(false);
  useKeepScreenOn(!timer.finished);

  const { moment, elapsed, total, running, finished } = timer;
  const part = parts[moment.index];
  const changing = !finished && running && moment.index > 0 && moment.since < CHANGE_SECONDS;
  const ready = !finished && running && !changing && moment.left <= READY_SECONDS;

  // A bola encolhe nos ecrãs baixos, para o botão de pausa ficar sempre à vista (o resto ocupa uns 390).
  const size = Math.min(RING_VIEW, width - 44, Math.max(210, height - 390));
  const scale = size / RING_VIEW;
  const left = cardioClock(Math.ceil(moment.left));
  const label = !running ? t("workout.cardio.paused") : ready ? t("workout.cardio.ready") : t("workout.cardio.left");

  const number = (value: number) => (i18n.language.startsWith("en") ? String(value) : String(value).replace(".", ","));
  const percent = (value: number) => `${number(value)}${i18n.language.startsWith("en") ? "" : "\u00A0"}%`;
  const speed = (value: number) => `${number(value)}\u00A0km/h`;

  // Sair: a meio pergunta primeiro, para um toque sem querer não deitar o treino fora.
  function requestClose() {
    if (finished) {
      timer.reset();
      onClose();
    } else {
      setAskStop(true);
    }
  }

  const speedText =
    moment.index === 0
      ? part.kmh != null
        ? speed(part.kmh)
        : t("workout.cardio.easyPace")
      : directionText(part.speed, part.kmh != null ? speed(part.kmh) : null, "Speed");
  const inclineText =
    moment.index === 0 ? percent(part.percent ?? 0) : directionText(part.incline, part.percent != null ? percent(part.percent) : null, "");

  function directionText(direction: CardioDirection, value: string | null, kind: "Speed" | "") {
    return value ? t(`workout.cardio.${direction}To${kind}`, { value }) : t(`workout.cardio.${direction}`);
  }

  return (
    <Modal visible animationType="fade" onRequestClose={requestClose}>
      <View className="flex-1 bg-background" style={THEME_VARS[theme]}>
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1, width: "100%", maxWidth: 480, alignSelf: "center", paddingHorizontal: 22, paddingTop: 16, paddingBottom: 24 }}
          >
            <View className="h-11 flex-row items-center justify-between">
              <Pressable
                onPress={requestClose}
                accessibilityRole="button"
                accessibilityLabel={t("workout.close")}
                className="h-11 w-11 items-center justify-center rounded-full bg-surface active:opacity-70"
              >
                <Ionicons name="close" size={22} color="#9A9AA5" />
              </Pressable>
              <View className="flex-1 items-center px-2">
                <Text className="text-[17px] font-bold text-foreground" numberOfLines={1}>
                  {name}
                </Text>
                {!finished ? (
                  <Text className="text-[13px] text-muted">
                    {t("workout.cardio.part", { current: moment.index + 1, total: parts.length })}
                  </Text>
                ) : null}
              </View>
              <View className="w-11" />
            </View>

            <View style={{ height: 26 * scale }} />
            <CardioRing parts={parts} minutes={elapsed / 60} size={size} theme={theme} highlight={changing}>
              {finished ? (
                <>
                  <Ionicons name="checkmark" size={76 * scale} color={GOLD} />
                  <Clock text={cardioClock(total)} size={52 * scale} />
                </>
              ) : changing ? (
                <>
                  <Text style={{ fontSize: 29 * scale, lineHeight: 34 * scale, fontWeight: "800", letterSpacing: -0.6, color: INK }}>
                    {t("workout.cardio.changeNow")}
                  </Text>
                  <View style={{ height: 8 * scale }} />
                  <Clock text={left} size={56 * scale} color={INK} />
                  {part.rpe != null ? (
                    <View style={{ marginTop: 12 * scale, backgroundColor: INK, borderRadius: 999, paddingHorizontal: 17 * scale, paddingVertical: 6 * scale }}>
                      <Text style={{ fontSize: 17 * scale, fontWeight: "700", color: "#E6C250" }}>
                        {t("workout.rpe")} {number(part.rpe)}
                      </Text>
                    </View>
                  ) : null}
                </>
              ) : (
                <>
                  <Text
                    className={ready ? "" : "text-muted"}
                    style={{ fontSize: 13 * scale, fontWeight: "600", letterSpacing: 2.2, textTransform: "uppercase", ...(ready ? { color: GOLD } : null) }}
                  >
                    {label}
                  </Text>
                  <View style={{ height: 4 * scale }} />
                  <Clock text={left} size={(left.length > 5 ? 56 : left.length > 4 ? 70 : 78) * scale} />
                  <Text className="text-muted" style={{ fontSize: 15 * scale, marginTop: 6 * scale, fontVariant: ["tabular-nums"] }}>
                    {t("workout.cardio.of", { elapsed: cardioClock(elapsed), total: cardioClock(total) })}
                  </Text>
                  {part.rpe != null ? (
                    <View style={{ marginTop: 12 * scale, borderWidth: 1.5, borderColor: GOLD, borderRadius: 999, paddingHorizontal: 15 * scale, paddingVertical: 5 * scale }}>
                      <Text style={{ fontSize: 16 * scale, fontWeight: "700", color: GOLD }}>
                        {t("workout.rpe")} {number(part.rpe)}
                      </Text>
                    </View>
                  ) : null}
                </>
              )}
            </CardioRing>
            <View style={{ height: 26 * scale }} />

            {finished ? (
              <CardioDone parts={parts} percent={percent} />
            ) : (
              <>
                <View className="flex-row gap-3">
                  <ChangeTile label={t("workout.cardio.speed")} text={speedText} direction={moment.index === 0 ? null : part.speed} highlight={changing} startIcon="walk" />
                  <ChangeTile label={t("workout.cardio.incline")} text={inclineText} direction={moment.index === 0 ? null : part.incline} highlight={changing} startIcon="trending-up" />
                </View>
                <NextChange next={parts[moment.index + 1] ?? null} total={total} percent={percent} speed={speed} number={number} />
              </>
            )}

            <View className="flex-1 justify-end pt-4">
              {finished ? (
                <Button label={t("workout.cardio.back")} onPress={requestClose} />
              ) : (
                <Pressable
                  onPress={running ? timer.pause : timer.play}
                  accessibilityRole="button"
                  accessibilityLabel={running ? t("workout.cardio.pause") : t("workout.cardio.play")}
                  className="h-[76px] w-[76px] items-center justify-center self-center rounded-full bg-accent active:opacity-80"
                >
                  <Ionicons name={running ? "pause" : "play"} size={32} color={INK} style={running ? undefined : { marginLeft: 4 }} />
                </Pressable>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>

        {askStop && !finished ? (
          <View className="absolute inset-0 items-center justify-center bg-black/70 p-6">
            <View className="w-full gap-4 rounded-3xl border border-border bg-surface p-5" style={{ maxWidth: 400 }}>
              <View className="gap-1">
                <Text className="text-center text-xl font-semibold text-foreground">{t("workout.cardio.stopTitle")}</Text>
                <Text className="text-center text-sm text-muted">{t("workout.cardio.stopText")}</Text>
              </View>
              <Button label={t("workout.cardio.keepGoing")} onPress={() => setAskStop(false)} />
              <Button
                label={t("workout.cardio.stop")}
                variant="secondary"
                onPress={() => {
                  timer.reset();
                  onClose();
                }}
              />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

function Clock({ text, size, color }: { text: string; size: number; color?: string }) {
  return (
    <Text
      className={color ? "" : "text-foreground"}
      style={{ fontSize: size, lineHeight: size * 1.12, fontWeight: "700", letterSpacing: size * -0.035, fontVariant: ["tabular-nums"], ...(color ? { color } : null) }}
    >
      {text}
    </Text>
  );
}

// O que fazer agora na velocidade ou na inclinação.
function ChangeTile({
  label,
  text,
  direction,
  highlight,
  startIcon,
}: {
  label: string;
  text: string;
  // null na primeira parte, em que ainda não há mudança.
  direction: CardioDirection | null;
  highlight: boolean;
  startIcon: "walk" | "trending-up";
}) {
  const moves = direction === "up" || direction === "down";
  return (
    <View
      className={`flex-1 rounded-[22px] bg-surface px-3.5 py-4 ${highlight && moves ? "" : "border-border"}`}
      style={{ borderWidth: 1.5, ...(highlight && moves ? { borderColor: GOLD } : null) }}
    >
      <View className="flex-row items-center gap-2">
        <View
          className={`h-[34px] w-[34px] items-center justify-center rounded-full ${moves ? "bg-accent" : "border border-border bg-surface-elevated"}`}
        >
          <Ionicons
            name={moves ? ARROWS[direction] : direction === null ? startIcon : "reorder-two"}
            size={20}
            color={moves ? INK : GOLD}
          />
        </View>
        <Text className="flex-1 text-sm text-muted" numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text className="mt-2.5 text-xl font-bold text-foreground" style={{ letterSpacing: -0.3 }}>
        {text}
      </Text>
    </View>
  );
}

// "A seguir 25:00 ——— ↑ Velocidade ↓ 1 %"
function NextChange({
  next,
  total,
  percent,
  speed,
  number,
}: {
  next: CardioPart | null;
  total: number;
  percent: (value: number) => string;
  speed: (value: number) => string;
  number: (value: number) => string;
}) {
  const { t } = useTranslation();
  const changes: { icon: "arrow-up" | "arrow-down" | null; text: string }[] = [];
  if (!next) {
    changes.push({ icon: null, text: t("workout.cardio.finish") });
  } else {
    if (next.speed !== "same") changes.push({ icon: ARROWS[next.speed], text: next.kmh != null ? speed(next.kmh) : t("workout.cardio.speed") });
    if (next.incline !== "same") changes.push({ icon: ARROWS[next.incline], text: next.percent != null ? percent(next.percent) : t("workout.cardio.incline") });
    if (changes.length === 0) changes.push({ icon: null, text: next.rpe != null ? `${t("workout.rpe")} ${number(next.rpe)}` : t("workout.cardio.same") });
  }

  return (
    <View className="mt-3.5 flex-row items-center gap-3 px-1">
      <Text className="text-sm text-muted">
        {t("workout.cardio.next")}{" "}
        <Text className="font-semibold text-foreground">{cardioClock(next ? next.start * 60 : total)}</Text>
      </Text>
      <View className="h-px min-w-2 flex-1 bg-border" />
      <View className="shrink flex-row flex-wrap items-center justify-end gap-x-3 gap-y-1">
        {changes.map((change) => (
          <View key={change.text} className="flex-row items-center gap-1">
            {change.icon ? <Ionicons name={change.icon} size={16} color={GOLD} /> : null}
            <Text className="text-[15px] font-semibold text-foreground">{change.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function CardioDone({ parts, percent }: { parts: CardioPart[]; percent: (value: number) => string }) {
  const { t } = useTranslation();
  const steepest = Math.max(0, ...parts.map((part) => part.percent ?? 0));
  const stats = [
    { value: `${parts[parts.length - 1].end} min`, label: t("workout.cardio.time") },
    { value: `${parts.length} / ${parts.length}`, label: t("workout.cardio.parts") },
    ...(steepest > 0 ? [{ value: percent(steepest), label: t("workout.cardio.maxIncline") }] : []),
  ];
  return (
    <>
      <Text className="text-center text-foreground" style={{ fontSize: 29, lineHeight: 36, fontWeight: "800", letterSpacing: -0.6 }}>
        {t("workout.cardio.done")}
      </Text>
      <View className="mt-5 flex-row rounded-[22px] border border-border bg-surface py-4">
        {stats.map((stat, index) => (
          <View key={stat.label} className={`flex-1 items-center px-1 ${index > 0 ? "border-l border-border" : ""}`}>
            <Text className="text-[22px] font-bold text-foreground">{stat.value}</Text>
            <Text className="mt-0.5 text-center text-[13px] text-muted">{stat.label}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

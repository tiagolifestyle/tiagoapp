import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { View, Text, Pressable, type ViewStyle } from "react-native";
import { useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import SvgRoot, { Circle as SvgCircle } from "react-native-svg";
import type { PelvicFloorAssessment } from "@tiagolifestyle/shared";
import type { KegelLevel } from "@/hooks/usePelvicExercises";
import { kegelAt, kegelHold, kegelMinutes, kegelPhases, kegelSeconds } from "@/lib/kegel";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Notice, Pill } from "@/components/postpartum/fields";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; style?: ViewStyle; children?: ReactNode }>;
const Circle = SvgCircle as unknown as ComponentType<{
  cx: number;
  cy: number;
  r: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: string;
  strokeDasharray?: string;
  transform?: string;
  opacity?: number;
}>;

const LEVELS: KegelLevel[] = [1, 2, 3];
const SIZE = 236;
const RING = 100;
const RING_LENGTH = 2 * Math.PI * RING;
const SMALL = 46;
const LARGE = 78;

type WakeLock = { release: () => Promise<void> };

// Sem isto o telemóvel apaga o ecrã a meio do exercício.
async function keepScreenOn(): Promise<WakeLock | null> {
  try {
    const nav = navigator as unknown as { wakeLock?: { request: (type: "screen") => Promise<WakeLock> } };
    return (await nav.wakeLock?.request("screen")) ?? null;
  } catch {
    return null;
  }
}

// Cartão no Soalho Pélvico que abre os exercícios.
export function PelvicExercisesCard({ level, doneToday, onOpen }: { level: KegelLevel; doneToday: number; onOpen: () => void }) {
  const { t } = useTranslation();
  return (
    <Card className="gap-3" style={{ borderColor: "#C9A227" }}>
      <View className="gap-1">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.tabPelvicExercises")}</Text>
        <Text className="text-sm text-muted">
          {[
            t("postpartum.kegelLevel", { level }),
            t("postpartum.kegelMinutes", { count: kegelMinutes(level) }),
            t("postpartum.kegelToday", { done: doneToday }),
          ].join(" · ")}
        </Text>
      </View>
      <Button label={t("postpartum.kegelStart")} onPress={onOpen} />
    </Card>
  );
}

// Exercícios guiados: o círculo cresce para contrair e encolhe para relaxar.
export function PelvicExercises({
  latest,
  lastLevel,
  doneToday,
  add,
}: {
  latest: PelvicFloorAssessment | null;
  lastLevel: KegelLevel | null;
  doneToday: number;
  add: (level: KegelLevel) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<KegelLevel | null>(null);
  const level = chosen ?? lastLevel ?? 1;
  const phases = useMemo(() => kegelPhases(level), [level]);
  const total = kegelSeconds(level);

  // startedAt: hora em que (re)começou; before: segundos já feitos antes da última pausa.
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [before, setBefore] = useState(0);
  const [now, setNow] = useState(0);
  const [finished, setFinished] = useState(false);
  const [failed, setFailed] = useState(false);
  const saved = useRef(false);

  const running = startedAt != null;
  const elapsed = Math.min(total, before + (startedAt != null ? Math.max(0, now - startedAt) / 1000 : 0));
  const current = kegelAt(phases, elapsed);
  const started = running || before > 0;

  const pause = useCallback(() => {
    if (startedAt == null) return;
    setBefore((value) => value + (Date.now() - startedAt) / 1000);
    setStartedAt(null);
  }, [startedAt]);

  const play = () => {
    const time = Date.now();
    setNow(time);
    setStartedAt(time);
  };

  const restart = () => {
    setStartedAt(null);
    setBefore(0);
    setFinished(false);
    setFailed(false);
    saved.current = false;
  };

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setNow(Date.now()), 50);
    let lock: WakeLock | null = null;
    let cancelled = false;
    keepScreenOn().then((value) => {
      if (cancelled) value?.release().catch(() => undefined);
      else lock = value;
    });
    return () => {
      clearInterval(interval);
      cancelled = true;
      lock?.release().catch(() => undefined);
    };
  }, [running]);

  // Só conta quando chega ao fim.
  useEffect(() => {
    if (!running || elapsed < total || saved.current) return;
    saved.current = true;
    setStartedAt(null);
    setBefore(0);
    setFinished(true);
    add(level).then((ok) => setFailed(!ok));
  }, [running, elapsed, total, add, level]);

  // Ao sair deste ecrã (os separadores ficam abertos por trás) fica em pausa.
  const pauseRef = useRef(pause);
  pauseRef.current = pause;
  useFocusEffect(useCallback(() => () => pauseRef.current(), []));

  if (latest?.pelvic_pain) {
    return <Notice tone="red" icon="⚠️" title={t("postpartum.kegelPainTitle")} text={t("postpartum.kegelPainText")} />;
  }

  const phase = current?.phase ?? null;
  const into = current ? current.into / current.phase.seconds : 0;
  const radius =
    !started || !phase || phase.kind === "ready" ? SMALL : phase.kind === "squeeze" ? SMALL + (LARGE - SMALL) * into : LARGE - (LARGE - SMALL) * into;
  const phaseLabel =
    phase?.kind === "squeeze" ? t("postpartum.kegelSqueeze") : phase?.kind === "relax" ? t("postpartum.kegelRelax") : t("postpartum.kegelReady");
  const secondsLeft = current ? Math.ceil(current.phase.seconds - current.into) : 0;

  return (
    <>
      <View className="flex-row gap-2">
        {LEVELS.map((value) => (
          <Pill
            key={value}
            selected={level === value}
            label={t("postpartum.kegelLevel", { level: value })}
            onPress={() => {
              restart();
              setChosen(value);
            }}
          />
        ))}
      </View>

      {finished ? (
        <Card className="items-center gap-3">
          <Text style={{ fontSize: 40 }}>✅</Text>
          <View className="items-center gap-1">
            <Text className="text-xl font-semibold text-foreground">{t("postpartum.kegelDoneTitle")}</Text>
            {failed ? (
              <Text className="text-center text-sm text-danger">{t("common.error")}</Text>
            ) : (
              <Text className="text-center text-sm text-muted">{t("postpartum.kegelDoneText", { done: doneToday })}</Text>
            )}
          </View>
          <Button label={t("postpartum.kegelAgain")} variant="ghost" onPress={restart} />
        </Card>
      ) : (
        <Card className="items-center gap-3">
          <View style={{ width: SIZE, height: SIZE }} className="items-center justify-center">
            <Svg width={SIZE} height={SIZE} style={{ position: "absolute" }}>
              <Circle cx={SIZE / 2} cy={SIZE / 2} r={RING} fill="none" stroke="rgba(154,154,165,0.22)" strokeWidth={10} />
              {elapsed > 0 ? (
                <Circle
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RING}
                  fill="none"
                  stroke="#C9A227"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeDasharray={`${(RING_LENGTH * elapsed) / total} ${RING_LENGTH}`}
                  transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                />
              ) : null}
              <Circle cx={SIZE / 2} cy={SIZE / 2} r={radius + 10} fill="#C9A227" opacity={0.16} />
              <Circle cx={SIZE / 2} cy={SIZE / 2} r={radius} fill="#C9A227" opacity={0.28} />
            </Svg>
            {started ? (
              <View className="items-center" accessibilityLiveRegion="polite">
                <Text className="text-lg font-extrabold text-foreground">{phaseLabel}</Text>
                <Text className="text-3xl font-extrabold text-accent">{secondsLeft}</Text>
              </View>
            ) : (
              <Text className="text-lg font-extrabold text-foreground">
                {t("postpartum.kegelMinutes", { count: kegelMinutes(level) })}
              </Text>
            )}
          </View>
          <View className="items-center gap-0.5">
            <Text className="text-base font-semibold text-foreground">
              {phase
                ? t(phase.quick ? "postpartum.kegelQuickRep" : "postpartum.kegelRep", { rep: phase.rep, total: phase.total })
                : null}
            </Text>
            <Text className="text-center text-sm text-muted">
              {phase?.quick ? t("postpartum.kegelQuickPace") : t("postpartum.kegelPace", { seconds: kegelHold(level) })}
            </Text>
          </View>
          {started ? (
            <Pressable
              accessibilityRole="button"
              onPress={running ? pause : play}
              className="rounded-full border border-accent px-6 py-2.5 active:opacity-80"
            >
              <Text className="text-sm font-semibold text-accent">{t(running ? "postpartum.kegelPause" : "postpartum.kegelResume")}</Text>
            </Pressable>
          ) : (
            <View className="self-stretch">
              <Button label={t("postpartum.kegelStart")} onPress={play} />
            </View>
          )}
        </Card>
      )}

      <Card className="gap-1.5">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.kegelHowTitle")}</Text>
        <Text className="text-sm text-muted">{t("postpartum.kegelHowText")}</Text>
      </Card>

      <Card className="gap-1">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.kegelLevelsTitle")}</Text>
        {LEVELS.map((value) => (
          <View key={value} className="flex-row gap-3 border-b border-border py-2.5">
            <Text className="w-4 text-sm font-bold text-accent">{value}</Text>
            <Text className="flex-1 text-sm text-muted">{t(`postpartum.kegelLevel_${value}`)}</Text>
          </View>
        ))}
        <Text className="pt-2 text-xs text-muted">{t("postpartum.kegelLevelNote")}</Text>
      </Card>
    </>
  );
}

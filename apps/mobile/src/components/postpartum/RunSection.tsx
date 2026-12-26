import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  RUN_RETRY_DAYS,
  RUN_TESTS,
  addDaysToDate,
  daysBetweenDates,
  isRunSymptom,
  runClearance,
  runTestResult,
  runTestsFrom,
  todayDate,
  type DiastasisAssessment,
  type PelvicFloorAssessment,
  type PostpartumProfile,
  type RunAnswers,
  type RunReadinessTest,
  type RunReason,
  type RunTestAnswer,
  type RunTestKey,
  type RunTestResult,
  type RunTestSymptom,
  type ScarAssessment,
} from "@tiagolifestyle/shared";
import { shortDate } from "@/lib/postpartumFormat";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Notice } from "@/components/postpartum/fields";
import { InlineVideo, canPlayInline, openVideo } from "@/components/postpartum/InlineVideo";

const RESULT_ICONS: Record<RunTestResult, string> = { green: "🟢", yellow: "🟡", red: "🔴" };
const SYMPTOMS: RunTestSymptom[] = ["leak", "heaviness", "pain"];
const TONES = {
  ok: { border: "#3FAE6E", background: "rgba(63,174,110,0.12)", text: "#3FAE6E" },
  felt: { border: "#E0574C", background: "rgba(224,87,76,0.12)", text: "#E0574C" },
  cant: { border: "#C9A227", background: "rgba(201,162,39,0.12)", text: "#C9A227" },
} as const;

// "felt": marcou "Senti algo", mas ainda não disse o quê.
type DraftAnswer = RunTestAnswer | "felt";
type Draft = Partial<Record<RunTestKey, DraftAnswer>>;

function Choice({ label, tone, selected, onPress }: { label: string; tone: keyof typeof TONES; selected: boolean; onPress: () => void }) {
  const colors = TONES[tone];
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className="flex-1 items-center justify-center rounded-full border border-border px-1 py-2"
      style={selected ? { borderColor: colors.border, backgroundColor: colors.background } : undefined}
    >
      <Text className={`text-center text-xs font-semibold ${selected ? "" : "text-muted"}`} style={selected ? { color: colors.text } : undefined}>
        {label}
      </Text>
    </Pressable>
  );
}

function TestRow({
  index,
  test,
  answer,
  videoUrl,
  last,
  onChange,
}: {
  index: number;
  test: RunTestKey;
  answer: DraftAnswer | undefined;
  videoUrl: string | undefined;
  last: boolean;
  onChange: (answer: DraftAnswer) => void;
}) {
  const { t } = useTranslation();
  const [showVideo, setShowVideo] = useState(false);
  const title = t(`postpartum.runTest_${test}`);
  const felt = answer === "felt" || isRunSymptom(answer as RunTestAnswer);
  return (
    <View className={`gap-2.5 py-3.5 ${last ? "" : "border-b border-border"}`}>
      <View className="flex-row items-start gap-3">
        <View className="h-7 w-7 items-center justify-center rounded-full bg-surface-elevated">
          <Text className="text-xs font-extrabold text-accent">{index + 1}</Text>
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="text-sm font-semibold text-foreground">{title}</Text>
          <Text className="text-xs text-muted">{t(`postpartum.runHow_${test}`)}</Text>
        </View>
        {videoUrl ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t("postpartum.runVideo")}: ${title}`}
            onPress={() => (canPlayInline(videoUrl) ? setShowVideo((value) => !value) : openVideo(videoUrl))}
            className="flex-row items-center gap-1 rounded-full border border-accent px-2.5 py-1.5 active:opacity-80"
          >
            <Ionicons name={showVideo ? "close" : "play"} size={11} color="#C9A227" />
            <Text className="text-xs font-semibold text-accent">{t("postpartum.runVideo")}</Text>
          </Pressable>
        ) : null}
      </View>
      {showVideo && videoUrl ? <InlineVideo url={videoUrl} title={title} /> : null}
      <View className="flex-row gap-1.5" accessibilityRole="radiogroup" accessibilityLabel={title}>
        <Choice label={t("postpartum.runOk")} tone="ok" selected={answer === "ok"} onPress={() => onChange("ok")} />
        <Choice label={t("postpartum.runFelt")} tone="felt" selected={felt} onPress={() => (felt ? undefined : onChange("felt"))} />
        <Choice label={t("postpartum.runCant")} tone="cant" selected={answer === "cant"} onPress={() => onChange("cant")} />
      </View>
      {felt ? (
        <View className="gap-2 rounded-2xl bg-surface-elevated px-3 py-2.5">
          <Text className="text-xs text-foreground">{t("postpartum.runWhatFelt")}</Text>
          <View className="flex-row gap-1.5" accessibilityRole="radiogroup" accessibilityLabel={`${title}: ${t("postpartum.runWhatFelt")}`}>
            {SYMPTOMS.map((symptom) => (
              <Choice
                key={symptom}
                label={t(`postpartum.runSymptom_${symptom}`)}
                tone="felt"
                selected={answer === symptom}
                onPress={() => onChange(symptom)}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Reasons({ reasons }: { reasons: RunReason[] }) {
  const { t, i18n } = useTranslation();
  const outside = reasons.filter((reason) => reason.kind !== "test");
  const where = [
    outside.some((reason) => ["heaviness", "stress", "urgency", "pelvicPain"].includes(reason.kind)) ? t("postpartum.tabPelvicFloor") : null,
    outside.some((reason) => reason.kind === "doming") ? t("postpartum.tabDiastasis") : null,
    outside.some((reason) => reason.kind === "scar") ? t("postpartum.tabScar") : null,
  ].filter(Boolean);
  if (reasons.length === 0) return null;
  return (
    <Card className="gap-1.5">
      <Text className="text-base font-semibold text-foreground">{t("postpartum.runWhy")}</Text>
      {reasons.map((reason) => {
        const text =
          reason.kind === "test"
            ? t("postpartum.runReasonTest", {
                symptom: t(`postpartum.runSymptom_${reason.symptom}`),
                test: t(`postpartum.runTest_${reason.test}`),
              })
            : t(`postpartum.runReason_${reason.kind}`, { date: shortDate(reason.date, i18n.language) });
        return (
          <Text key={text} className="text-sm text-foreground">
            • {text}
          </Text>
        );
      })}
      {where.length > 0 ? <Text className="pt-1 text-xs text-muted">{t("postpartum.runUpdateHint", { where: where.join(" · ") })}</Text> : null}
    </Card>
  );
}

// 07 · Pronta para correr?: 7 testes, a partir das 12 semanas. É um conselho; o plano continua a ser do coach.
export function RunSection({
  clientId,
  pp,
  tests,
  videos,
  pelvicFloor,
  diastasis,
  scars,
  save,
  onOpenBirth,
}: {
  clientId: string | undefined;
  pp: PostpartumProfile | null;
  tests: RunReadinessTest[];
  videos: Partial<Record<RunTestKey, string>>;
  pelvicFloor: PelvicFloorAssessment[];
  diastasis: DiastasisAssessment[];
  scars: ScarAssessment[];
  save: (answers: RunAnswers) => Promise<boolean>;
  onOpenBirth: () => void;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const today = todayDate();
  const birthDate = pp?.birth_date ?? null;
  const draftKey = `run-readiness-draft.${clientId}`;
  const [draft, setDraft] = useState<Draft>({});
  const [repeating, setRepeating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Os testes podem levar vários dias: as respostas ficam no telemóvel até ver o resultado.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(draftKey)
      .then((raw) => {
        if (cancelled || !raw) return;
        const stored = JSON.parse(raw) as Draft;
        setDraft(stored);
        setRepeating(Object.keys(stored).length > 0);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [draftKey]);

  function answerTest(test: RunTestKey, answer: DraftAnswer) {
    const next = { ...draft, [test]: answer };
    setDraft(next);
    setError(null);
    AsyncStorage.setItem(draftKey, JSON.stringify(next)).catch(() => undefined);
  }

  const clearance = useMemo(
    () => runClearance({ birthDate, today, tests, pelvicFloor, diastasis, scars }),
    [birthDate, today, tests, pelvicFloor, diastasis, scars]
  );

  if (!birthDate || !clearance) {
    return (
      <Card className="gap-3">
        <Text className="text-sm text-muted">{t("postpartum.runNoBirthDate")}</Text>
        <Button label={t("postpartum.runGoBirth")} onPress={onOpenBirth} />
      </Card>
    );
  }

  if (clearance.level === "early") {
    const from = runTestsFrom(birthDate);
    return (
      <Card className="gap-1.5" style={{ borderColor: "#C9A227" }}>
        <Text className="text-xs font-semibold uppercase tracking-wide text-accent">{t("postpartum.runEarlyLabel")}</Text>
        <Text className="text-base font-semibold text-foreground">{t("postpartum.runEarlyTitle", { date: shortDate(from, language) })}</Text>
        <Text className="text-sm text-muted">{t("postpartum.runEarlyWeeks", { count: Math.ceil(daysBetweenDates(today, from) / 7) })}</Text>
      </Card>
    );
  }

  const answered = RUN_TESTS.filter((test) => draft[test]).length;
  const hasSymptom = RUN_TESTS.some((test) => draft[test] === "felt" || isRunSymptom(draft[test] as RunTestAnswer));
  const ownTests = tests.filter((entry) => daysBetweenDates(birthDate, entry.tested_on) >= 0);

  async function handleSubmit() {
    if (RUN_TESTS.some((test) => draft[test] === "felt")) {
      setError(t("postpartum.runMissingSymptom"));
      return;
    }
    const answers = draft as RunAnswers;
    if (!runTestResult(answers)) {
      setError(t("postpartum.runIncomplete"));
      return;
    }
    setSaving(true);
    const saved = await save(answers);
    setSaving(false);
    if (!saved) {
      setError(t("common.error"));
      return;
    }
    setDraft({});
    setRepeating(false);
    setError(null);
    AsyncStorage.removeItem(draftKey).catch(() => undefined);
  }

  // Com sinais noutro ponto (peso, perdas, dor, cicatriz), primeiro resolve-se isso: não se fazem os testes.
  const blocked = clearance.level === "red" && clearance.reasons.some((reason) => reason.kind !== "test" && reason.kind !== "doming");
  const showTests = !blocked && (clearance.level === "untested" || repeating);
  const level = clearance.level;

  let resultText = "";
  if (level === "green") resultText = t("postpartum.run_greenText");
  else if (level === "yellow") {
    resultText =
      clearance.failed > 0 && clearance.test
        ? t("postpartum.run_yellowText", {
            count: clearance.failed,
            date: shortDate(addDaysToDate(clearance.test.tested_on, RUN_RETRY_DAYS), language),
          })
        : t("postpartum.runYellowDoming");
  } else if (level === "red") {
    const onlyScar = clearance.reasons.every((reason) => reason.kind === "scar" || reason.kind === "doming");
    resultText = t(onlyScar ? "postpartum.runRedScar" : clearance.test ? "postpartum.run_redText" : "postpartum.runRedFirst");
  }

  function historyLabel(entry: RunReadinessTest) {
    const symptom = RUN_TESTS.find((test) => isRunSymptom(entry[test]));
    if (!symptom) return t("postpartum.runHistoryPassed", { passed: RUN_TESTS.filter((test) => entry[test] === "ok").length });
    return t("postpartum.runReasonTest", {
      symptom: t(`postpartum.runSymptom_${entry[symptom]}`),
      test: t(`postpartum.runTest_${symptom}`),
    });
  }

  return (
    <>
      {showTests ? (
        <>
          <Text className="-mt-2 text-sm text-muted">{t("postpartum.runIntro")}</Text>
          <Card className="gap-2.5 py-4">
            <View className="flex-row justify-between gap-3">
              <Text className="text-xs text-muted">{t("postpartum.runProgress", { done: answered })}</Text>
              <Text className="text-xs text-muted">{t("postpartum.runSeveralDays")}</Text>
            </View>
            <View className="h-1.5 overflow-hidden rounded-full bg-surface-elevated">
              <View className="h-full rounded-full bg-accent" style={{ width: `${(answered / RUN_TESTS.length) * 100}%` }} />
            </View>
          </Card>
          <Card className="px-4 py-1">
            {RUN_TESTS.map((test, index) => (
              <TestRow
                key={test}
                index={index}
                test={test}
                answer={draft[test]}
                videoUrl={videos[test]}
                last={index === RUN_TESTS.length - 1}
                onChange={(answer) => answerTest(test, answer)}
              />
            ))}
          </Card>
          {hasSymptom && answered < RUN_TESTS.length ? (
            <Notice tone="red" icon="✋" title={t("postpartum.runStopTitle")} text={t("postpartum.runStopText")} />
          ) : null}
          {error ? <Text className="text-sm text-danger">{error}</Text> : null}
          <Button label={t("postpartum.runSubmit")} onPress={handleSubmit} loading={saving} />
          <Text className="text-center text-xs text-muted">{t("postpartum.runRedNote")}</Text>
        </>
      ) : level !== "untested" ? (
        <>
          <Notice tone={level} icon={RESULT_ICONS[level]} title={t(`postpartum.run_${level}Title`)} text={resultText} />
          <Reasons reasons={clearance.reasons} />
          {blocked ? null : <Button label={t("postpartum.runAgain")} variant="ghost" onPress={() => setRepeating(true)} />}
        </>
      ) : null}

      {ownTests.length > 0 ? (
        <Card className="gap-1">
          <Text className="text-base font-semibold text-foreground">{t("postpartum.runHistory")}</Text>
          {ownTests.map((entry, index) => (
            <View key={entry.id} className={`flex-row items-start justify-between gap-3 py-2.5 ${index < ownTests.length - 1 ? "border-b border-border" : ""}`}>
              <Text className="text-sm font-semibold text-foreground">{shortDate(entry.tested_on, language)}</Text>
              <Text className="flex-1 text-right text-sm text-muted">
                {RESULT_ICONS[entry.result]} {historyLabel(entry)}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}
      <Text className="text-center text-xs text-muted">{t("postpartum.runDisclaimer")}</Text>
    </>
  );
}

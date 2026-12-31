import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  measureSummary,
  OLD_MEASURE_KEYS,
  SCALE_KEYS,
  scaleSeries,
  type BodyView,
  type BodyZone,
  type ScaleKey,
} from "@tiagolifestyle/shared";
import { formatNumber, shortDate } from "@/lib/postpartumFormat";
import { useBodyMeasures } from "@/hooks/useBodyMeasures";
import { Card } from "@/components/Card";
import { BodyFigure } from "./BodyFigure";
import { ScaleSheet, ZoneSheet } from "./MeasureSheets";
import { deltaLabel } from "./format";
import { SCALE_FIELDS } from "./zones";

const VIEWS: { key: BodyView; labelKey: string }[] = [
  { key: "front", labelKey: "progress.angleFront" },
  { key: "back", labelKey: "progress.angleBack" },
];

export function MeasuresSection({ clientId }: { clientId: string | undefined }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const { metrics, sex, person, isLoaded, save } = useBodyMeasures(clientId);
  const [view, setView] = useState<BodyView>("front");
  const [figureWidth, setFigureWidth] = useState(0);
  const [zone, setZone] = useState<BodyZone | null>(null);
  const [scaleKey, setScaleKey] = useState<ScaleKey | null>(null);

  const oldEntries = metrics
    .filter((metric) => OLD_MEASURE_KEYS.some((key) => metric.measurements?.[key] != null))
    .sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));

  return (
    <>
      <Card className="gap-3 px-2 py-4">
        <View className="flex-row justify-center gap-2">
          {VIEWS.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setView(option.key)}
              className={`w-28 items-center rounded-full border px-3 py-2 ${view === option.key ? "border-accent bg-surface-elevated" : "border-border"}`}
            >
              <Text className={`text-sm font-semibold ${view === option.key ? "text-accent" : "text-muted"}`}>{t(option.labelKey)}</Text>
            </Pressable>
          ))}
        </View>
        <View onLayout={(event) => setFigureWidth(Math.floor(event.nativeEvent.layout.width))} className="items-center">
          {figureWidth > 0 && isLoaded ? (
            <BodyFigure sex={sex} view={view} width={Math.min(figureWidth, 420)} metrics={metrics} onSelect={setZone} />
          ) : (
            <View style={{ height: Math.min(figureWidth, 420) * 1.464 }} />
          )}
        </View>
        <Text className="text-center text-xs text-muted">{t("progress.tapZone")}</Text>
      </Card>

      <Card className="gap-3 p-4">
        <View className="flex-row items-center justify-between gap-3">
          <Text className="flex-1 text-base font-semibold text-foreground">⚖️ {t("progress.scaleTitle")}</Text>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setScaleKey("body_fat_pct")}>
            <Text className="text-sm font-bold text-accent">+ {t("progress.scaleAdd")}</Text>
          </Pressable>
        </View>
        <View className="flex-row flex-wrap gap-2.5">
          {SCALE_KEYS.map((key) => {
            const summary = measureSummary(scaleSeries(metrics, key));
            const { labelKey, unit } = SCALE_FIELDS[key];
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                onPress={() => setScaleKey(key)}
                className="min-w-[44%] flex-1 rounded-2xl bg-surface-elevated px-3 py-2.5 active:opacity-70"
              >
                <Text className="text-xs text-muted">{t(labelKey)}</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {summary ? `${formatNumber(summary.last.value, language)}${unit ? ` ${unit}` : ""}` : "—"}
                </Text>
                {summary?.delta != null ? (
                  <Text className="text-xs font-bold text-accent">{deltaLabel(summary.delta, unit, language)}</Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <Text className="text-xs text-muted">{t("progress.scaleNote")}</Text>
      </Card>

      {oldEntries.length > 0 ? (
        <Card className="gap-2 p-4">
          <Text className="text-sm font-semibold text-foreground">{t("progress.oldMeasures")}</Text>
          {oldEntries.map((metric) => (
            <View key={metric.id} className="flex-row justify-between gap-3">
              <Text className="text-sm text-muted">{shortDate(metric.recorded_at, language, true)}</Text>
              <Text className="flex-1 text-right text-sm text-foreground">
                {OLD_MEASURE_KEYS.filter((key) => metric.measurements[key] != null)
                  .map((key) => `${t(`progress.${key}`)} ${formatNumber(metric.measurements[key], language)} cm`)
                  .join(" · ")}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      {zone ? <ZoneSheet zone={zone} sex={sex} metrics={metrics} onSave={save} onClose={() => setZone(null)} /> : null}
      {scaleKey ? (
        <ScaleSheet
          initialKey={scaleKey}
          metrics={metrics}
          person={person}
          onSave={save}
          onClose={() => setScaleKey(null)}
          onOpenQuestionnaire={() => {
            setScaleKey(null);
            router.push({ pathname: "/(client)/questionnaire", params: { kind: "training", from: "progress" } });
          }}
        />
      ) : null}
    </>
  );
}

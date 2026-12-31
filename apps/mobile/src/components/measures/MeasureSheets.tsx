import { useState, type ReactNode } from "react";
import { View, Text, Modal, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import {
  isPairedZone,
  isValidMeasure,
  measureKey,
  measureSeries,
  measureSummary,
  roundTenth,
  SCALE_KEYS,
  scaleSeries,
  type BodyMetric,
  type BodySide,
  type BodyZone,
  type ClientSex,
  type MeasureSummary,
  type ReferencePerson,
  type ScaleKey,
} from "@tiagolifestyle/shared";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { formatNumber, parseDecimal, shortDate } from "@/lib/postpartumFormat";
import type { BodyEntry } from "@/hooks/useBodyMeasures";
import { Card } from "@/components/Card";
import { TextField } from "@/components/TextField";
import { Button } from "@/components/Button";
import { ZoneFigure } from "./BodyFigure";
import { MeasureChart } from "./MeasureChart";
import { ReferenceBar } from "./ReferenceBar";
import { GOLD, MEASURE_COLORS } from "./colors";
import { deltaLabel } from "./format";
import { SCALE_FIELDS, ZONE_DETAILS } from "./zones";

type SaveEntry = (entry: BodyEntry) => Promise<boolean>;

function FullScreen({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-background" style={THEME_VARS[theme]}>
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
          <View className="flex-row items-center px-5 py-3">
            <Pressable accessibilityRole="button" accessibilityLabel={t("common.back")} hitSlop={10} onPress={onClose} className="h-10 w-10 justify-center">
              <Ionicons name="close" size={24} color="#9A9AA5" />
            </Pressable>
            <Text className="flex-1 text-center text-lg font-semibold text-foreground">{title}</Text>
            <View className="w-10" />
          </View>
          <ScrollView className="flex-1 px-5" contentContainerClassName="gap-4 pb-10" keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function SummaryHeader({ summary, unit, caption }: { summary: MeasureSummary; unit: string; caption?: string }) {
  const { t, i18n } = useTranslation();
  return (
    <View className="flex-row items-end justify-between gap-3">
      <View>
        {caption ? <Text className="text-sm text-muted">{caption}</Text> : null}
        <Text className="text-3xl font-bold text-foreground">
          {formatNumber(summary.last.value, i18n.language)}
          {unit ? <Text className="text-base font-bold text-muted"> {unit}</Text> : null}
        </Text>
      </View>
      {summary.delta != null ? (
        <View className="items-end">
          <Text className="text-xl font-bold text-accent">{deltaLabel(summary.delta, unit, i18n.language)}</Text>
          <Text className="text-xs text-muted">{t("progress.since", { date: shortDate(summary.first.date, i18n.language) })}</Text>
        </View>
      ) : null}
    </View>
  );
}

interface ZoneSheetProps {
  zone: BodyZone;
  sex: ClientSex;
  metrics: BodyMetric[];
  onSave: SaveEntry;
  onClose: () => void;
}

export function ZoneSheet({ zone, sex, metrics, onSave, onClose }: ZoneSheetProps) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const language = i18n.language;
  const [figureWidth, setFigureWidth] = useState(0);
  const [inputs, setInputs] = useState<Partial<Record<BodySide, string>>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const detail = ZONE_DETAILS[zone];
  const paired = isPairedZone(zone);
  const sides: BodySide[] = paired ? ["right", "left"] : ["right"];
  const rows = sides.map((side) => {
    const points = measureSeries(metrics, measureKey(zone, side));
    return { side, points, summary: measureSummary(points), color: side === "left" ? MEASURE_COLORS[theme].left : GOLD };
  });
  const [right, left] = rows;
  const hasChart = rows.some((row) => row.points.length >= 2);
  const example = formatNumber(right.summary?.last.value ?? left?.summary?.last.value ?? 84.5, language);

  async function handleSave() {
    const measurements: Record<string, number> = {};
    for (const side of sides) {
      const value = parseDecimal(inputs[side] ?? "");
      if (value == null) continue;
      if (!isValidMeasure(value, "cm")) {
        setError(t("progress.invalidMeasure", { example }));
        return;
      }
      measurements[measureKey(zone, side)] = roundTenth(value);
    }
    if (Object.keys(measurements).length === 0) {
      setError(t("progress.invalidMeasure", { example }));
      return;
    }
    setError("");
    setSaving(true);
    const saved = await onSave({ measurements });
    setSaving(false);
    if (saved) setInputs({});
    else setError(t("common.error"));
  }

  const field = (side: BodySide, label: string) => (
    <TextField
      label={label}
      keyboardType="decimal-pad"
      value={inputs[side] ?? ""}
      onChangeText={(text) => setInputs((prev) => ({ ...prev, [side]: text }))}
      placeholder={formatNumber(rows.find((row) => row.side === side)?.summary?.last.value ?? 0, language)}
    />
  );

  return (
    <FullScreen title={t(detail.titleKey)} onClose={onClose}>
      <Card className="gap-3 p-4">
        <View onLayout={(event) => setFigureWidth(Math.floor(event.nativeEvent.layout.width))} className="items-center">
          {figureWidth > 0 ? <ZoneFigure sex={sex} zone={zone} width={Math.min(figureWidth, 420)} /> : null}
        </View>
        <Text className="text-sm text-muted">{t(detail.howKey)}</Text>
      </Card>

      {rows.some((row) => row.summary) ? (
        <Card className="gap-3 p-4">
          {paired ? (
            <>
              <View className="flex-row gap-2.5">
                {rows.map((row) => (
                  <View key={row.side} className="flex-1 rounded-2xl bg-surface-elevated px-3 py-2.5">
                    <View className="flex-row items-center gap-1.5">
                      <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                      <Text className="text-sm text-muted">{t(`progress.${row.side}`)}</Text>
                    </View>
                    <Text className="text-2xl font-bold text-foreground">
                      {row.summary ? `${formatNumber(row.summary.last.value, language)} cm` : "—"}
                    </Text>
                    {row.summary?.delta != null ? (
                      <Text className="text-sm font-bold text-accent">{deltaLabel(row.summary.delta, "cm", language)}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
              {right.summary && left.summary ? (
                <Text className="text-sm text-muted">
                  {t("progress.sideDifference")}{" "}
                  <Text className="font-bold text-foreground">
                    {formatNumber(Math.abs(roundTenth(right.summary.last.value - left.summary.last.value)), language)} cm
                  </Text>
                </Text>
              ) : null}
            </>
          ) : right.summary ? (
            <SummaryHeader
              summary={right.summary}
              unit="cm"
              caption={t("progress.lastMeasure", { date: shortDate(right.summary.last.date, language) })}
            />
          ) : null}
          {hasChart ? (
            <MeasureChart
              series={rows.map((row) => ({
                id: row.side,
                color: row.color,
                points: row.points,
                endLabel: paired ? t(`progress.${row.side}Short`) : formatNumber(row.summary?.last.value ?? 0, language),
              }))}
            />
          ) : (
            <Text className="text-xs text-muted">{t("progress.chartFromTwo")}</Text>
          )}
        </Card>
      ) : null}

      <Card className="gap-3 p-4">
        {paired ? (
          <>
            <View className="flex-row gap-3">
              <View className="flex-1">{field("right", `${t("progress.right")} (cm)`)}</View>
              <View className="flex-1">{field("left", `${t("progress.left")} (cm)`)}</View>
            </View>
            <Button label={t("common.save")} onPress={handleSave} loading={saving} />
          </>
        ) : (
          <View className="flex-row gap-3">
            <View className="flex-1">{field("right", t("progress.newMeasure"))}</View>
            <View className="justify-end">
              <Button label={t("common.save")} onPress={handleSave} loading={saving} />
            </View>
          </View>
        )}
        {error ? <Text className="text-sm text-danger">{error}</Text> : null}
      </Card>
    </FullScreen>
  );
}

interface ScaleSheetProps {
  initialKey: ScaleKey;
  metrics: BodyMetric[];
  person: ReferencePerson | null;
  onSave: SaveEntry;
  onClose: () => void;
  onOpenQuestionnaire: () => void;
}

export function ScaleSheet({ initialKey, metrics, person, onSave, onClose, onOpenQuestionnaire }: ScaleSheetProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const [selected, setSelected] = useState<ScaleKey>(initialKey);
  const [inputs, setInputs] = useState<Partial<Record<ScaleKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const points = scaleSeries(metrics, selected);
  const summary = measureSummary(points);

  async function handleSave() {
    const scale: Partial<Record<ScaleKey, number>> = {};
    for (const key of SCALE_KEYS) {
      const value = parseDecimal(inputs[key] ?? "");
      if (value == null) continue;
      if (!isValidMeasure(value, key)) {
        setError(`${t(SCALE_FIELDS[key].labelKey)}: ${t("progress.invalidMeasure", { example: key === "visceral_fat" ? 6 : 20 })}`);
        return;
      }
      scale[key] = roundTenth(value);
    }
    const savedKeys = SCALE_KEYS.filter((key) => scale[key] != null);
    if (savedKeys.length === 0) {
      setError(t("progress.invalidMeasure", { example: 20 }));
      return;
    }
    setError("");
    setSaving(true);
    const saved = await onSave({ scale });
    setSaving(false);
    if (saved) {
      setInputs({});
      if (scale[selected] == null) setSelected(savedKeys[0]);
    } else setError(t("common.error"));
  }

  const field = (key: ScaleKey) => {
    const { labelKey, unit } = SCALE_FIELDS[key];
    return (
      <View className="flex-1">
        <TextField
          label={`${t(labelKey)}${unit ? ` (${unit})` : ""}`}
          keyboardType="decimal-pad"
          value={inputs[key] ?? ""}
          onChangeText={(text) => setInputs((prev) => ({ ...prev, [key]: text }))}
          placeholder={formatNumber(measureSummary(scaleSeries(metrics, key))?.last.value ?? 0, language)}
        />
      </View>
    );
  };

  return (
    <FullScreen title={t("progress.scaleTitle")} onClose={onClose}>
      <Card className="gap-3 p-4">
        <View className="flex-row gap-3">
          {field("body_fat_pct")}
          {field("muscle_pct")}
        </View>
        <View className="flex-row gap-3">
          {field("water_pct")}
          {field("visceral_fat")}
        </View>
        <Text className="text-sm text-muted">{t("progress.scaleHint")}</Text>
        {error ? <Text className="text-sm text-danger">{error}</Text> : null}
        <Button label={t("common.save")} onPress={handleSave} loading={saving} />
      </Card>

      <Card className="gap-3 p-4">
        <View className="flex-row gap-1.5">
          {SCALE_KEYS.map((key) => (
            <Pressable
              key={key}
              onPress={() => setSelected(key)}
              className={`flex-1 items-center rounded-full border px-1 py-2 ${selected === key ? "border-accent bg-surface-elevated" : "border-border"}`}
            >
              <Text numberOfLines={1} className={`text-xs font-semibold ${selected === key ? "text-accent" : "text-muted"}`}>
                {t(SCALE_FIELDS[key].shortKey)}
              </Text>
            </Pressable>
          ))}
        </View>
        {summary ? (
          <>
            <SummaryHeader summary={summary} unit={SCALE_FIELDS[selected].unit} />
            {person ? (
              <ReferenceBar
                field={selected}
                unit={SCALE_FIELDS[selected].unit}
                value={summary.last.value}
                person={person}
                onOpenQuestionnaire={onOpenQuestionnaire}
              />
            ) : null}
            {points.length >= 2 ? (
              <MeasureChart
                series={[{ id: selected, color: GOLD, points, endLabel: formatNumber(summary.last.value, language) }]}
              />
            ) : (
              <Text className="text-xs text-muted">{t("progress.chartFromTwo")}</Text>
            )}
          </>
        ) : (
          <Text className="text-sm text-muted">{t("progress.noRecordsYet")}</Text>
        )}
      </Card>
    </FullScreen>
  );
}

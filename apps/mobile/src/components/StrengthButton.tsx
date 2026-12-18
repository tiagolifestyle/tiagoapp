import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import { View, Text, Pressable, Modal, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import SvgRoot, {
  Circle as SvgCircle,
  Defs as SvgDefs,
  G as SvgG,
  Line as SvgLine,
  LinearGradient as SvgLinearGradient,
  Polygon as SvgPolygon,
  Polyline as SvgPolyline,
  Stop as SvgStop,
  Text as SvgText,
} from "react-native-svg";
import {
  strengthHasOneRm,
  strengthSummary,
  strengthValue,
  type StrengthMetric,
  type StrengthPoint,
} from "@tiagolifestyle/shared";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; children?: ReactNode }>;
const Defs = SvgDefs as unknown as ComponentType<{ children?: ReactNode }>;
const G = SvgG as unknown as ComponentType<{ children?: ReactNode }>;
const LinearGradient = SvgLinearGradient as unknown as ComponentType<{
  id: string;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  children?: ReactNode;
}>;
const Stop = SvgStop as unknown as ComponentType<{ offset: string; stopColor: string; stopOpacity: number }>;
const Line = SvgLine as unknown as ComponentType<{ x1: number; x2: number; y1: number; y2: number; stroke: string }>;
const Polygon = SvgPolygon as unknown as ComponentType<{ points: string; fill: string }>;
const Polyline = SvgPolyline as unknown as ComponentType<{
  points: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeLinejoin: "round";
}>;
const Circle = SvgCircle as unknown as ComponentType<{
  cx: number;
  cy: number;
  r: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}>;
const TextSvg = SvgText as unknown as ComponentType<{
  x: number;
  y: number;
  fill: string;
  fontSize: number;
  fontWeight?: string;
  textAnchor?: "start" | "middle" | "end";
  children?: ReactNode;
}>;

const GOLD = "#C9A227";
const UP = "#3FAE6E";
const DOWN = "#E0574C";
const CHART_HEIGHT = 170;
const PAD = { left: 30, right: 12, top: 18, bottom: 22 };

interface StrengthButtonProps {
  exerciseName: string;
  points: StrengthPoint[];
}

function localeTag(language: string) {
  return language === "en" ? "en-GB" : language === "es" ? "es-ES" : "pt-PT";
}

function formatKg(value: number, language: string) {
  return value.toLocaleString(localeTag(language), { maximumFractionDigits: 1 });
}

function niceTicks(min: number, max: number): number[] {
  const range = Math.max(max - min, 1);
  const rough = range / 3;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const ticks: number[] = [];
  for (let v = Math.floor(min / step) * step; v <= max + step * 0.01; v += step) ticks.push(Number(v.toFixed(2)));
  return ticks;
}

function StrengthChart({
  points,
  metric,
  width,
  language,
  bestIndex,
}: {
  points: StrengthPoint[];
  metric: StrengthMetric;
  width: number;
  language: string;
  bestIndex: number;
}) {
  const { theme } = useTheme();
  const grid = theme === "dark" ? "#26262E" : "#E2DFD5";
  const muted = theme === "dark" ? "#9A9AA5" : "#6B6B76";
  const dotFill = theme === "dark" ? "#16161D" : "#FFFFFF";

  const values = points.map((point) => strengthValue(point, metric));
  const low = Math.min(...values);
  const high = Math.max(...values);
  const ticks = niceTicks(low * 0.95, high * 1.05);
  const yMin = Math.min(ticks[0], low);
  const yMax = Math.max(ticks[ticks.length - 1], high);
  const plotW = width - PAD.left - PAD.right;
  const plotH = CHART_HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (points.length === 1 ? plotW / 2 : (index * plotW) / (points.length - 1));
  const y = (value: number) => PAD.top + ((yMax - value) * plotH) / Math.max(yMax - yMin, 1);
  const line = values.map((value, index) => `${x(index)},${y(value)}`).join(" ");
  const area = `${x(0)},${PAD.top + plotH} ${line} ${x(values.length - 1)},${PAD.top + plotH}`;
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const last = values.length - 1;

  return (
    <Svg width={width} height={CHART_HEIGHT}>
      <Defs>
        <LinearGradient id="strengthArea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GOLD} stopOpacity={0.35} />
          <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      {ticks.map((tick) => (
        <G key={`t${tick}`}>
          <Line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke={grid} />
          <TextSvg x={0} y={y(tick) + 4} fill={muted} fontSize={10}>
            {formatKg(tick, language)}
          </TextSvg>
        </G>
      ))}
      <Polygon points={area} fill="url(#strengthArea)" />
      <Polyline points={line} fill="none" stroke={GOLD} strokeWidth={2.5} strokeLinejoin="round" />
      {values.map((value, index) => (
        <Circle
          key={`p${index}`}
          cx={x(index)}
          cy={y(value)}
          r={index === bestIndex ? 5 : 3.5}
          fill={index === bestIndex ? GOLD : dotFill}
          stroke={GOLD}
          strokeWidth={2}
        />
      ))}
      {points.map((point, index) =>
        index % labelEvery === 0 || index === last ? (
          <TextSvg key={`x${index}`} x={x(index)} y={CHART_HEIGHT - 6} fill={muted} fontSize={10} textAnchor="middle">
            {`${String(point.date.getDate()).padStart(2, "0")}/${String(point.date.getMonth() + 1).padStart(2, "0")}`}
          </TextSvg>
        ) : null
      )}
      <TextSvg
        x={x(last) - 4}
        y={y(values[last]) - 10}
        fill={GOLD}
        fontSize={11}
        fontWeight="700"
        textAnchor="end"
      >
        {`${formatKg(Math.round(values[last] * 10) / 10, language)} kg`}
      </TextSvg>
    </Svg>
  );
}

// Botão "📈 Evolução" ao lado de "Carga (kg)". Só aparece com pesos registados em 2 semanas ou mais.
export function StrengthButton({ exerciseName, points }: StrengthButtonProps) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const language = i18n.language;
  const [open, setOpen] = useState(false);
  const hasOneRm = strengthHasOneRm(points);
  // Começa sempre em "Força (1RM)"; sem repetições no plano, mostra o peso máximo.
  const [metric, setMetric] = useState<StrengthMetric>("oneRm");
  const [chartWidth, setChartWidth] = useState(0);
  const activeMetric: StrengthMetric = hasOneRm ? metric : "load";
  const summary = useMemo(() => strengthSummary(points, activeMetric), [points, activeMetric]);

  if (points.length < 2 || !summary) return null;

  const best = points[summary.bestIndex];
  const percent = Math.round(summary.percent);
  const percentColor = percent > 0 ? UP : percent < 0 ? DOWN : undefined;
  const rows = [...points.keys()].reverse();
  const dateLabel = (date: Date) => date.toLocaleDateString(localeTag(language), { day: "numeric", month: "short" });
  const setLabel = (point: StrengthPoint) =>
    activeMetric === "oneRm" && point.best.reps != null
      ? `${formatKg(point.best.load, language)} kg × ${point.best.reps}`
      : `${formatKg(point.maxLoad, language)} kg`;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t("workout.strengthOpen")}
        hitSlop={8}
        className="flex-row items-center gap-1 rounded-full border-[1.5px] border-accent bg-accent/10 px-2.5 py-1 active:opacity-70"
      >
        <Ionicons name="trending-up" size={13} color={GOLD} />
        <Text className="text-xs font-bold text-accent">{t("workout.strengthButton")}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/70" style={THEME_VARS[theme]} onPress={() => setOpen(false)}>
          <Pressable className="max-h-[90%] rounded-t-3xl bg-surface p-5" onPress={() => {}}>
            <ScrollView contentContainerClassName="gap-3 pb-2">
              <View className="h-1.5 w-10 self-center rounded-full bg-border" />
              <View className="gap-0.5">
                <Text className="text-xl font-semibold text-foreground">{t("workout.strengthTitle")}</Text>
                <Text className="text-xs text-muted">{exerciseName}</Text>
              </View>

              <View className="flex-row gap-2.5">
                <View className="flex-1 rounded-2xl bg-surface-elevated px-3 py-2.5">
                  <Text className="text-2xl font-bold text-foreground" style={percentColor ? { color: percentColor } : undefined}>
                    {percent > 0 ? "+" : percent < 0 ? "−" : ""}
                    {Math.abs(percent)}%
                  </Text>
                  <Text className="text-xs text-muted">
                    {t(activeMetric === "oneRm" ? "workout.strengthGain" : "workout.strengthGainLoad", {
                      count: summary.weeks,
                    })}
                  </Text>
                </View>
                <View className="flex-1 rounded-2xl bg-surface-elevated px-3 py-2.5">
                  <Text className="text-2xl font-bold text-foreground">
                    {formatKg(activeMetric === "oneRm" ? best.best.load : best.maxLoad, language)} kg
                  </Text>
                  <Text className="text-xs text-muted">
                    {activeMetric === "oneRm" && best.best.reps != null
                      ? t("workout.strengthBestReps", { reps: best.best.reps })
                      : t("workout.strengthBest")}
                  </Text>
                </View>
              </View>

              {hasOneRm ? (
                <View className="flex-row gap-1.5">
                  {(["oneRm", "load"] as const).map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => setMetric(option)}
                      className={`rounded-full border px-3 py-1.5 ${metric === option ? "border-accent" : "border-border"}`}
                    >
                      <Text className={`text-xs font-bold ${metric === option ? "text-accent" : "text-muted"}`}>
                        {t(option === "oneRm" ? "workout.strengthTabOneRm" : "workout.strengthTabLoad")}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <View onLayout={(event) => setChartWidth(Math.floor(event.nativeEvent.layout.width))}>
                {chartWidth > 0 ? (
                  <StrengthChart
                    points={points}
                    metric={activeMetric}
                    width={chartWidth}
                    language={language}
                    bestIndex={summary.bestIndex}
                  />
                ) : (
                  <View style={{ height: CHART_HEIGHT }} />
                )}
              </View>

              <View>
                {rows.map((index, position) => {
                  const point = points[index];
                  const isBest = index === summary.bestIndex;
                  return (
                    <View
                      key={point.weekStart.getTime()}
                      className={`flex-row items-center justify-between py-2 ${position < rows.length - 1 ? "border-b border-border" : ""}`}
                    >
                      <Text className="text-sm text-foreground">{dateLabel(point.date)}</Text>
                      <Text className={`text-sm ${isBest ? "font-bold text-accent" : "text-foreground"}`}>
                        {setLabel(point)}
                        {isBest ? " 🏆" : ""}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {hasOneRm ? (
                <View className="flex-row items-start gap-1.5">
                  <Ionicons name="information-circle-outline" size={15} color="#9A9AA5" />
                  <Text className="flex-1 text-xs text-muted">{t("workout.strengthNote")}</Text>
                </View>
              ) : null}
              <Pressable
                onPress={() => setOpen(false)}
                className="h-12 items-center justify-center rounded-2xl border-[1.5px] border-accent active:opacity-70"
              >
                <Text className="text-base font-bold text-accent">{t("workout.close")}</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

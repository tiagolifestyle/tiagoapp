import { useState, type ComponentType, type ReactNode } from "react";
import { View, Text } from "react-native";
import SvgRoot, { Circle as SvgCircle, G as SvgG, Line as SvgLine, Polyline as SvgPolyline, Text as SvgText } from "react-native-svg";
import { useTheme } from "@/context/ThemeContext";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; children?: ReactNode }>;
const G = SvgG as unknown as ComponentType<{ children?: ReactNode }>;
const Line = SvgLine as unknown as ComponentType<{ x1: number; x2: number; y1: number; y2: number; stroke: string }>;
const Polyline = SvgPolyline as unknown as ComponentType<{
  points: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeLinejoin: "round";
  strokeLinecap: "round";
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

export interface TrendSeries {
  label?: string;
  color: string;
  // x em dias, para as distâncias no gráfico serem as distâncias reais no tempo
  points: { x: number; y: number }[];
}

interface LineTrendProps {
  series: TrendSeries[];
  xLabels: { x: number; label: string }[];
  formatValue: (value: number) => string;
  unit?: string;
  // Escala fixa (ex.: dor de 0 a 10); sem isto, ajusta-se aos valores
  yTicks?: number[];
  fromZero?: boolean;
  height?: number;
}

const PAD = { left: 30, top: 12, bottom: 22 };
const LABEL_GAP_Y = 13;
const LABEL_GAP_X = 36;

function niceTicks(min: number, max: number): number[] {
  const range = Math.max(max - min, 0.5);
  const rough = range / 2;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const ticks: number[] = [];
  for (let value = Math.floor(min / step) * step; ; value += step) {
    ticks.push(Number(value.toFixed(3)));
    if (value >= max) break;
  }
  return ticks;
}

export function LineTrend({ series: allSeries, xLabels, formatValue, unit = "", yTicks, fromZero, height = 150 }: LineTrendProps) {
  const { theme } = useTheme();
  const [width, setWidth] = useState(0);
  const grid = theme === "dark" ? "#2A2A35" : "#DCDCD6";
  const muted = theme === "dark" ? "#9A9AA5" : "#6B6B76";
  const ink = theme === "dark" ? "#F5F5F2" : "#14141A";
  const ring = theme === "dark" ? "#16161D" : "#EFEFEA";

  const series = allSeries.filter((item) => item.points.length > 0);
  const xs = series.flatMap((item) => item.points.map((point) => point.x));
  const ys = series.flatMap((item) => item.points.map((point) => point.y));
  if (xs.length === 0) return null;

  const ticks = yTicks ?? niceTicks(fromZero ? 0 : Math.min(...ys), Math.max(...ys));
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const withUnit = (value: number) => `${formatValue(value)}${unit ? ` ${unit}` : ""}`;
  const ends = series.map((item) => item.points[item.points.length - 1]);
  // Espaço à direita para o valor que fica no fim da linha.
  const right = 14 + Math.max(...ends.map((end) => withUnit(end.y).length)) * 7;
  const plotW = Math.max(width - PAD.left - right, 1);
  const plotH = height - PAD.top - PAD.bottom;
  const x = (value: number) => PAD.left + (xMax === xMin ? plotW / 2 : ((value - xMin) * plotW) / (xMax - xMin));
  const y = (value: number) => PAD.top + ((yMax - value) * plotH) / (yMax - yMin);

  // Valor no fim de cada linha. Se ficassem uns em cima dos outros, os valores passam para a legenda.
  const endsFit = ends.every((end, i) => ends.every((other, j) => i === j || Math.abs(y(end.y) - y(other.y)) >= LABEL_GAP_Y));

  // Etiquetas do eixo da direita para a esquerda, sem se sobreporem (a última fica sempre).
  const shownLabels: { x: number; label: string }[] = [];
  for (const item of [...xLabels].sort((a, b) => b.x - a.x)) {
    const previous = shownLabels[shownLabels.length - 1];
    if (!previous || x(previous.x) - x(item.x) >= LABEL_GAP_X) shownLabels.push(item);
  }

  return (
    <View className="gap-1.5">
      <View onLayout={(event) => setWidth(Math.floor(event.nativeEvent.layout.width))} style={{ height }}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            {ticks.map((tick) => (
              <G key={`t${tick}`}>
                <Line x1={PAD.left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke={grid} />
                <TextSvg x={PAD.left - 7} y={y(tick) + 4} fill={muted} fontSize={11} textAnchor="end">
                  {formatValue(tick)}
                </TextSvg>
              </G>
            ))}
            {shownLabels.map((item) => (
              <TextSvg key={`x${item.x}`} x={x(item.x)} y={height - 4} fill={muted} fontSize={11} textAnchor="middle">
                {item.label}
              </TextSvg>
            ))}
            {series.map((item, index) => {
              const end = ends[index];
              return (
                <G key={`s${index}`}>
                  <Polyline
                    points={item.points.map((point) => `${x(point.x)},${y(point.y)}`).join(" ")}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {item.points.map((point, position) => (
                    <Circle key={position} cx={x(point.x)} cy={y(point.y)} r={4} fill={item.color} stroke={ring} strokeWidth={2} />
                  ))}
                  {endsFit ? (
                    <TextSvg x={x(end.x) + 9} y={y(end.y) + 4} fill={ink} fontSize={12} fontWeight="700">
                      {withUnit(end.y)}
                    </TextSvg>
                  ) : null}
                </G>
              );
            })}
          </Svg>
        ) : null}
      </View>
      {series.length > 1 ? (
        <View className="flex-row flex-wrap gap-x-4 gap-y-1">
          {series.map((item, index) => (
            <View key={item.label} className="flex-row items-center gap-1.5">
              <View className="h-[3px] w-3.5 rounded-full" style={{ backgroundColor: item.color }} />
              <Text className="text-xs text-muted">
                {item.label}
                {endsFit ? "" : ` ${withUnit(ends[index].y)}`}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

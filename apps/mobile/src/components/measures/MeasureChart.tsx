import { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import type { MeasurePoint } from "@tiagolifestyle/shared";
import { useTheme } from "@/context/ThemeContext";
import { formatNumber, shortDate } from "@/lib/postpartumFormat";
import { Circle, G, Line, Polyline, Svg, TextSvg } from "./svg";
import { MEASURE_COLORS } from "./colors";

export interface ChartSeries {
  id: string;
  color: string;
  points: MeasurePoint[];
  endLabel: string;
}

const HEIGHT = 150;
const PAD = { left: 34, right: 48, top: 12, bottom: 24 };
const STEPS = [0.5, 1, 2, 5, 10, 20, 50];
const LABEL_GAP = 14;

function ticksFor(min: number, max: number): number[] {
  const step = STEPS.find((option) => Math.ceil(max / option) - Math.floor(min / option) <= 4) ?? 100;
  let from = Math.floor(min / step);
  let to = Math.ceil(max / step);
  // Tudo igual: a linha fica a meio.
  if (from === to) {
    from -= 1;
    to += 1;
  }
  return Array.from({ length: to - from + 1 }, (_, i) => (from + i) * step);
}

export function MeasureChart({ series }: { series: ChartSeries[] }) {
  const { i18n } = useTranslation();
  const { theme } = useTheme();
  const colors = MEASURE_COLORS[theme];
  const [width, setWidth] = useState(0);

  const drawn = series.filter((item) => item.points.length > 0);
  const dates = [...new Set(drawn.flatMap((item) => item.points.map((point) => point.date)))].sort();
  const values = drawn.flatMap((item) => item.points.map((point) => point.value));
  const ticks = ticksFor(Math.min(...values), Math.max(...values));
  const bottom = ticks[0];
  const top = ticks[ticks.length - 1];
  const plotWidth = width - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (date: string) =>
    PAD.left + (dates.length === 1 ? plotWidth / 2 : (dates.indexOf(date) * plotWidth) / (dates.length - 1));
  const y = (value: number) => PAD.top + ((top - value) * plotHeight) / (top - bottom);

  // Datas espaçadas a contar da última, para não ficarem umas por cima das outras.
  const every = Math.max(1, Math.ceil((dates.length * 46) / Math.max(plotWidth + 46, 1)));
  const shownDates = dates.filter((_, index) => (dates.length - 1 - index) % every === 0);
  const radius = dates.length > 14 ? 2.5 : 4;

  const ends = drawn
    .map((item) => {
      const last = item.points[item.points.length - 1];
      return { id: item.id, text: item.endLabel, x: x(last.date) + 9, y: y(last.value) + 4 };
    })
    .sort((a, b) => a.y - b.y);
  if (ends.length === 2 && ends[1].y - ends[0].y < LABEL_GAP) {
    const middle = (ends[0].y + ends[1].y) / 2;
    ends[0].y = middle - LABEL_GAP / 2;
    ends[1].y = middle + LABEL_GAP / 2;
  }

  return (
    <View onLayout={(event) => setWidth(Math.floor(event.nativeEvent.layout.width))} style={{ height: HEIGHT }}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {ticks.map((tick) => (
            <G key={tick}>
              <Line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke={colors.grid} />
              <TextSvg x={PAD.left - 7} y={y(tick) + 4} fill={colors.muted} fontSize={11} textAnchor="end">
                {formatNumber(tick, i18n.language)}
              </TextSvg>
            </G>
          ))}
          {shownDates.map((date) => (
            <TextSvg key={date} x={x(date)} y={HEIGHT - 5} fill={colors.muted} fontSize={11} textAnchor="middle">
              {shortDate(date, i18n.language)}
            </TextSvg>
          ))}
          {drawn.map((item) => (
            <G key={item.id}>
              <Polyline
                points={item.points.map((point) => `${x(point.date)},${y(point.value)}`).join(" ")}
                fill="none"
                stroke={item.color}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {item.points.map((point) => (
                <Circle key={point.date} cx={x(point.date)} cy={y(point.value)} r={radius} fill={item.color} stroke={colors.card} strokeWidth={2} />
              ))}
            </G>
          ))}
          {ends.map((end) => (
            <TextSvg key={end.id} x={end.x} y={end.y} fill={colors.text} fontSize={12} fontWeight="700">
              {end.text}
            </TextSvg>
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

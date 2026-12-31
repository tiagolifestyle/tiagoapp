import type { ReactNode } from "react";
import { View } from "react-native";
import type { CardioPart } from "@tiagolifestyle/shared";
import type { ThemeMode } from "@/context/ThemeContext";
import { Circle, Defs, Line, Path, RadialGradient, Stop, Svg } from "@/components/measures/svg";

const GOLD = "#C9A227";
export const RING_VIEW = 348;
const CENTER = RING_VIEW / 2;
const RING = 146;
const RING_WIDTH = 11;
const BALL = 126;
// Espaço entre as partes, em fração da volta.
const GAP = 0.0105;

const COLORS = {
  dark: { ballFrom: "#24242F", ballTo: "#101016", border: "#2A2A35", off: "#2A2A35", tick: "#3A3A47", mark: "#9A9AA5" },
  light: { ballFrom: "#FFFFFF", ballTo: "#ECECE6", border: "#DCDCD6", off: "#DCDCD6", tick: "#C4C4BC", mark: "#6B6B76" },
};

const point = (turn: number, radius: number) => {
  const angle = turn * 2 * Math.PI - Math.PI / 2;
  return [CENTER + radius * Math.cos(angle), CENTER + radius * Math.sin(angle)] as const;
};

function arc(from: number, to: number) {
  const [x1, y1] = point(from, RING);
  const [x2, y2] = point(to, RING);
  return `M${x1},${y1} A${RING},${RING} 0 ${to - from > 0.5 ? 1 : 0} 1 ${x2},${y2}`;
}

// Bola grande com o tempo lá dentro e um anel dividido nas partes do treino, que se enche a dourado.
export function CardioRing({
  parts,
  minutes,
  size,
  theme,
  highlight,
  children,
}: {
  parts: CardioPart[];
  // Minutos já feitos.
  minutes: number;
  size: number;
  theme: ThemeMode;
  // Hora de mudar: a bola fica dourada.
  highlight: boolean;
  children: ReactNode;
}) {
  const colors = COLORS[theme];
  const total = parts[parts.length - 1].end;
  const done = Math.min(1, minutes / total);
  // Um traço por minuto; nos treinos muito longos, um a cada 5.
  const every = total > 90 ? 5 : 1;
  const starts = new Set(parts.map((part) => part.start));
  const ticks = [...new Set([...Array.from({ length: Math.ceil(total / every) }, (_, i) => i * every), ...starts])];
  const [headX, headY] = point(done, RING);

  return (
    <View style={{ width: size, height: size, alignSelf: "center" }}>
      <View style={{ position: "absolute", top: 0, left: 0 }}>
        <Svg width={size} height={size} viewBox={`0 0 ${RING_VIEW} ${RING_VIEW}`}>
          <Defs>
            <RadialGradient id={`cardio-ball-${theme}`} gradientUnits="userSpaceOnUse" cx={CENTER - 30} cy={CENTER - 55} r={215}>
              <Stop offset="0" stopColor={colors.ballFrom} />
              <Stop offset="1" stopColor={colors.ballTo} />
            </RadialGradient>
            <RadialGradient id="cardio-ball-gold" gradientUnits="userSpaceOnUse" cx={CENTER - 30} cy={CENTER - 55} r={215}>
              <Stop offset="0" stopColor="#E6C250" />
              <Stop offset="1" stopColor="#B8921D" />
            </RadialGradient>
            <RadialGradient id="cardio-head" gradientUnits="userSpaceOnUse" cx={headX} cy={headY} r={20}>
              <Stop offset="0" stopColor={GOLD} stopOpacity={0.55} />
              <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
            </RadialGradient>
          </Defs>

          {ticks.map((minute) => {
            const isStart = starts.has(minute);
            const [x1, y1] = point(minute / total, 160);
            const [x2, y2] = point(minute / total, isStart ? 169 : 164);
            const color = isStart ? (minute <= minutes ? GOLD : colors.mark) : colors.tick;
            return (
              <Line key={minute} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={isStart ? 2 : 1.5} strokeLinecap="round" />
            );
          })}

          {parts.map((part) => {
            const length = (part.end - part.start) / total;
            const gap = parts.length === 1 ? 0.0001 : Math.min(GAP, length * 0.3);
            const from = part.start / total + gap;
            const to = part.end / total - gap;
            const filled = Math.min(to, done);
            return [
              <Path key={`${part.start}-off`} d={arc(from, to)} fill="none" stroke={colors.off} strokeWidth={RING_WIDTH} strokeLinecap="round" />,
              filled > from ? (
                <Path key={`${part.start}-on`} d={arc(from, filled)} fill="none" stroke={GOLD} strokeWidth={RING_WIDTH} strokeLinecap="round" />
              ) : null,
            ];
          })}

          <Circle cx={CENTER} cy={CENTER} r={BALL} fill={highlight ? "url(#cardio-ball-gold)" : `url(#cardio-ball-${theme})`} stroke={highlight ? undefined : colors.border} strokeWidth={1} />

          {done < 1 && !highlight ? (
            <>
              <Circle cx={headX} cy={headY} r={20} fill="url(#cardio-head)" />
              <Circle cx={headX} cy={headY} r={9} fill="#FFFFFF" stroke={GOLD} strokeWidth={4} />
            </>
          ) : null}
        </Svg>
      </View>
      <View className="flex-1 items-center justify-center">{children}</View>
    </View>
  );
}

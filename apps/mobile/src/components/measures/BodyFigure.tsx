import { View, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import {
  measureKey,
  measureSeries,
  measureSummary,
  type BodyMetric,
  type BodyView,
  type BodyZone,
  type ClientSex,
} from "@tiagolifestyle/shared";
import { useTheme } from "@/context/ThemeContext";
import { bodyMesh, tapePaths } from "@/lib/bodyMesh";
import { formatNumber } from "@/lib/postpartumFormat";
import { Circle, Defs, G, Path, RadialGradient, Stop, Svg, TextSvg } from "./svg";
import { GOLD, MEASURE_COLORS } from "./colors";
import { FIGURE_LABELS, ZONE_DETAILS, type ZoneLabel } from "./zones";
import { deltaLabel } from "./format";

const BOX = { x: -140, y: -2, width: 280, height: 410 };
const EDGE = 139;
const LINE_END = 76;

function BodyMesh({ sex, view, fillId }: { sex: ClientSex; view: BodyView; fillId: string }) {
  const { theme } = useTheme();
  const colors = MEASURE_COLORS[theme];
  return (
    <>
      <Defs>
        <RadialGradient id={fillId} gradientUnits="userSpaceOnUse" cx={0} cy={130} r={230}>
          <Stop offset="0" stopColor={colors.bodyIn} />
          <Stop offset="1" stopColor={colors.bodyOut} />
        </RadialGradient>
      </Defs>
      {bodyMesh(sex, view).map((part) => (
        <G key={part.id}>
          <Path d={part.fill} fill={`url(#${fillId})`} />
          <Path d={part.mesh} fill="none" stroke={colors.mesh} strokeWidth={0.38} opacity={0.62} />
          <Path d={part.outline} fill="none" stroke={colors.mesh} strokeWidth={0.8} strokeLinecap="round" />
        </G>
      ))}
    </>
  );
}

interface BodyFigureProps {
  sex: ClientSex;
  view: BodyView;
  width: number;
  metrics: BodyMetric[];
  onSelect: (zone: BodyZone) => void;
}

// Boneco inteiro, com a última medida de cada zona e a seta da evolução.
export function BodyFigure({ sex, view, width, metrics, onSelect }: BodyFigureProps) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const colors = MEASURE_COLORS[theme];
  const scale = width / BOX.width;
  const labels = FIGURE_LABELS[view];

  const area = (x: number, y: number, w: number, h: number) => ({
    position: "absolute" as const,
    left: (x - BOX.x) * scale,
    top: (y - BOX.y) * scale,
    width: w * scale,
    height: h * scale,
  });

  function renderLabel(label: ZoneLabel) {
    const sign = label.column === "left" ? -1 : 1;
    const x = sign * EDGE;
    const anchor = label.column === "left" ? "start" : "end";
    const [px, py] = label.marker[sex];
    const summary = measureSummary(measureSeries(metrics, measureKey(label.zone, label.side)));
    const lineY = label.y + 3.5;
    return (
      <G key={label.labelKey}>
        <Path d={`M${x},${lineY}L${sign * LINE_END},${lineY}L${px},${py}`} fill="none" stroke={GOLD} strokeWidth={0.6} opacity={0.85} />
        <Circle cx={px} cy={py} r={2.4} fill={GOLD} stroke={colors.card} strokeWidth={0.7} />
        <TextSvg x={x} y={label.y} fill={colors.muted} fontSize={9} textAnchor={anchor}>
          {t(label.labelKey)}
        </TextSvg>
        <TextSvg x={x} y={label.y + 15.5} fill={summary ? colors.text : GOLD} fontSize={summary ? 12 : 10.5} fontWeight="700" textAnchor={anchor}>
          {summary ? `${formatNumber(summary.last.value, i18n.language)} cm` : t("progress.measure")}
        </TextSvg>
        {summary?.delta != null ? (
          <TextSvg x={x} y={label.y + 27} fill={GOLD} fontSize={9.6} fontWeight="700" textAnchor={anchor}>
            {deltaLabel(summary.delta, "cm", i18n.language)}
          </TextSvg>
        ) : null}
      </G>
    );
  }

  return (
    <View style={{ width, height: BOX.height * scale }}>
      <Svg width={width} height={BOX.height * scale} viewBox={`${BOX.x} ${BOX.y} ${BOX.width} ${BOX.height}`}>
        <BodyMesh sex={sex} view={view} fillId="measureBody" />
        {labels.map(renderLabel)}
      </Svg>
      {labels.map((label) => (
        <Pressable
          key={`touch-${label.labelKey}`}
          accessible={false}
          onPress={() => onSelect(label.zone)}
          style={area(...label.touch)}
        />
      ))}
      {labels.map((label) => (
        <Pressable
          key={label.labelKey}
          accessibilityRole="button"
          accessibilityLabel={t(label.labelKey)}
          onPress={() => onSelect(label.zone)}
          style={area(label.column === "left" ? BOX.x : LINE_END - 8, label.y - 11, BOX.width / 2 - LINE_END + 8, 42)}
        />
      ))}
    </View>
  );
}

// Zona vista de perto, com a fita no sítio de medir (direito dourado, esquerdo na outra cor).
export function ZoneFigure({ sex, zone, width }: { sex: ClientSex; zone: BodyZone; width: number }) {
  const { theme } = useTheme();
  const colors = MEASURE_COLORS[theme];
  const { view, viewBox, tapes, tapeHeight } = ZONE_DETAILS[zone];
  const height = (width * viewBox[3]) / viewBox[2];
  return (
    <View className="overflow-hidden rounded-2xl" style={{ width, height }}>
      <Svg width={width} height={height} viewBox={viewBox.join(" ")}>
        <BodyMesh sex={sex} view={view} fillId="measureZone" />
        {tapes.map(({ spot, side }) => {
          const { band, ticks } = tapePaths(sex, view, spot, tapeHeight);
          return (
            <G key={side ?? "one"}>
              <Path d={band} fill={side === "left" ? colors.left : GOLD} stroke="#0B0B0F" strokeWidth={0.5} opacity={0.95} />
              {side ? null : <Path d={ticks} fill="none" stroke="#0B0B0F" strokeWidth={0.35} />}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

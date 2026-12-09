import { useState, type ComponentType, type ReactNode } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SvgRoot, {
  Path as SvgPath,
  Circle as SvgCircle,
  Defs as SvgDefs,
  LinearGradient as SvgLinearGradient,
  Stop as SvgStop,
} from "react-native-svg";
import { Card } from "./Card";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; children?: ReactNode }>;
const Defs = SvgDefs as unknown as ComponentType<{ children?: ReactNode }>;
const LinearGradient = SvgLinearGradient as unknown as ComponentType<{
  id: string;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  children?: ReactNode;
}>;
const Stop = SvgStop as unknown as ComponentType<{ offset: string; stopColor: string; stopOpacity: number }>;
const Path = SvgPath as unknown as ComponentType<{
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round";
  strokeLinejoin?: "round";
}>;
const Circle = SvgCircle as unknown as ComponentType<{ cx: number; cy: number; r: number; fill: string }>;

const GOLD = "#C9A227";
const UP = "#3FAE6E"; // subiu → verde
const DOWN = "#E0574C"; // desceu → vermelho
const SAME = "#9A9AA5"; // igual (ou só um registo) → cinzento
const LINE_HEIGHT = 20; // linha baixa, no fundo do cartão: o cartão mantém a altura de antes
const LABEL_BADGE_GAP = 6;

interface WeightTileProps {
  label: string;
  weights: number[]; // do mais antigo para o mais recente
  onPress?: () => void;
}

function formatKg(value: number) {
  return `${Number(value.toFixed(1))}`;
}

function weightChange(weights: number[]) {
  const diff = weights.length >= 2 ? Math.round((weights[weights.length - 1] - weights[weights.length - 2]) * 10) / 10 : 0;
  return {
    color: diff > 0 ? UP : diff < 0 ? DOWN : SAME,
    icon: diff > 0 ? ("trending-up" as const) : diff < 0 ? ("trending-down" as const) : null,
    number: diff > 0 ? `+${formatKg(diff)}` : diff < 0 ? `-${formatKg(Math.abs(diff))}` : "= 0",
  };
}

// Etiqueta pequena: verde se subiu, vermelho se desceu, cinzento se igual / só um registo.
// "full" = seta + "-1.4 kg"; "noKg" = seta + "-1.4"; "bare" = só "-1.4" (para caber em telemóveis estreitos).
type BadgeSize = "full" | "noKg" | "bare";

function TrendBadge({ weights, size }: { weights: number[]; size: BadgeSize }) {
  const change = weightChange(weights);
  return (
    <View
      className="flex-row items-center rounded-md px-1 py-0.5"
      style={{ backgroundColor: `${change.color}26`, gap: 2 }}
    >
      {change.icon && size !== "bare" ? <Ionicons name={change.icon} size={10} color={change.color} /> : null}
      <Text className="text-[10px] font-semibold" style={{ color: change.color }}>
        {size === "full" ? `${change.number} kg` : change.number}
      </Text>
    </View>
  );
}

// Linha dourada com sombra, como no Progresso. Com 0 ou 1 registo fica reta (decoração).
function Sparkline({ weights, width }: { weights: number[]; width: number }) {
  const pad = 4;
  const usable = width - pad * 2;
  const values = weights.length >= 2 ? weights : [0, 0];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;

  const points = values.map((value, index) => ({
    x: pad + (usable * index) / (values.length - 1),
    y: range === 0 ? LINE_HEIGHT / 2 : pad + (LINE_HEIGHT - pad * 2) * (1 - (value - min) / range),
  }));

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const area = `${line} L${last.x.toFixed(1)},${LINE_HEIGHT} L${points[0].x.toFixed(1)},${LINE_HEIGHT} Z`;

  return (
    <Svg width={width} height={LINE_HEIGHT}>
      <Defs>
        <LinearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GOLD} stopOpacity={0.35} />
          <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={area} fill="url(#weightFill)" />
      <Path d={line} stroke={GOLD} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={last.x} cy={last.y} r={3} fill={GOLD} />
    </Svg>
  );
}

const BADGE_SIZES: BadgeSize[] = ["full", "noKg", "bare"];
const BADGE_RIGHT = 10; // a etiqueta encosta ao canto direito (usa parte da margem do cartão)
const CARD_PADDING = 20;

// Cartão "Peso atual" do Início, com a mesma altura de antes: título, etiqueta no canto, peso e a linha no fundo.
export function WeightTile({ label, weights, onPress }: WeightTileProps) {
  const [rowWidth, setRowWidth] = useState(0);
  const [labelWidth, setLabelWidth] = useState(0);
  const [badgeWidths, setBadgeWidths] = useState<Partial<Record<BadgeSize, number>>>({});
  const [lineWidth, setLineWidth] = useState(0);
  const latest = weights.length > 0 ? weights[weights.length - 1] : null;
  const hasBadge = weights.length > 0;

  // Espaço livre à direita do título; escolhe a etiqueta mais completa que lá cabe.
  const available = rowWidth + (CARD_PADDING - BADGE_RIGHT) - labelWidth - LABEL_BADGE_GAP;
  const measured = rowWidth > 0 && labelWidth > 0 && BADGE_SIZES.every((size) => badgeWidths[size] != null);
  const badgeSize: BadgeSize = measured
    ? (BADGE_SIZES.find((size) => (badgeWidths[size] ?? 0) <= available) ?? "bare")
    : "full";
  // Último recurso (telemóvel muito estreito): o título encurta com "…" para não ficar por baixo da etiqueta.
  const labelMaxWidth =
    hasBadge && measured && (badgeWidths.bare ?? 0) > available
      ? Math.max(0, rowWidth + (CARD_PADDING - BADGE_RIGHT) - LABEL_BADGE_GAP - (badgeWidths.bare ?? 0))
      : undefined;

  return (
    <Pressable onPress={onPress} className="flex-1 active:opacity-80">
      <Card className="flex-1 gap-1.5">
        <View className="flex-row items-center" onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}>
          <Text
            className="text-xs uppercase tracking-wide text-muted"
            numberOfLines={1}
            style={labelMaxWidth != null ? { maxWidth: labelMaxWidth } : undefined}
          >
            {label}
          </Text>
          {/* Cópia invisível só para medir a largura natural do título. */}
          <Text
            className="text-xs uppercase tracking-wide"
            style={{ position: "absolute", top: 0, left: 0, opacity: 0, pointerEvents: "none" }}
            onLayout={(event) => setLabelWidth(event.nativeEvent.layout.width)}
          >
            {label}
          </Text>
        </View>
        <Text className="text-2xl font-semibold text-foreground">{latest != null ? `${formatKg(latest)} kg` : "—"}</Text>

        {hasBadge ? (
          <View pointerEvents="none" style={{ position: "absolute", top: 19, right: BADGE_RIGHT, opacity: measured ? 1 : 0 }}>
            <TrendBadge weights={weights} size={badgeSize} />
          </View>
        ) : null}
        {/* Cópias invisíveis só para medir a largura de cada versão da etiqueta. */}
        {hasBadge
          ? BADGE_SIZES.map((size) => (
              <View
                key={size}
                pointerEvents="none"
                style={{ position: "absolute", top: 0, left: 0, opacity: 0 }}
                onLayout={(event) => {
                  const width = event.nativeEvent.layout.width;
                  setBadgeWidths((prev) => (prev[size] === width ? prev : { ...prev, [size]: width }));
                }}
              >
                <TrendBadge weights={weights} size={size} />
              </View>
            ))
          : null}

        <View
          pointerEvents="none"
          style={{ position: "absolute", left: CARD_PADDING, right: CARD_PADDING, bottom: 8, height: LINE_HEIGHT }}
          onLayout={(event) => setLineWidth(Math.floor(event.nativeEvent.layout.width))}
        >
          {lineWidth > 0 ? <Sparkline weights={weights} width={lineWidth} /> : null}
        </View>
      </Card>
    </Pressable>
  );
}

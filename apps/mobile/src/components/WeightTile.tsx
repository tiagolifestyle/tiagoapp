import { useState, type ComponentType, type ReactNode } from "react";
import { View, Text, Pressable, type LayoutChangeEvent } from "react-native";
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
const LINE_HEIGHT = 40;

interface WeightTileProps {
  label: string;
  weights: number[]; // do mais antigo para o mais recente
  onPress?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
}

function formatKg(value: number) {
  return `${Number(value.toFixed(1))}`;
}

// Diferença entre o último peso e o anterior: verde se subiu, vermelho se desceu, cinzento se igual / só um registo.
function TrendBadge({ weights }: { weights: number[] }) {
  if (weights.length === 0) return null;
  const diff = weights.length >= 2 ? Math.round((weights[weights.length - 1] - weights[weights.length - 2]) * 10) / 10 : 0;
  const color = diff > 0 ? UP : diff < 0 ? DOWN : SAME;
  const icon = diff > 0 ? "trending-up" : diff < 0 ? "trending-down" : null;
  const text = diff > 0 ? `+${formatKg(diff)} kg` : diff < 0 ? `-${formatKg(Math.abs(diff))} kg` : "= 0 kg";

  return (
    <View className="flex-row items-center gap-1 rounded-md px-1.5 py-0.5" style={{ backgroundColor: `${color}26` }}>
      {icon ? <Ionicons name={icon} size={12} color={color} /> : null}
      <Text className="text-xs font-semibold" style={{ color }}>
        {text}
      </Text>
    </View>
  );
}

// Linha dourada com sombra, como no Progresso. Com 0 ou 1 registo fica reta (decoração).
function Sparkline({ weights, width }: { weights: number[]; width: number }) {
  const pad = 5;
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
      <Path d={line} stroke={GOLD} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={last.x} cy={last.y} r={4} fill={GOLD} />
    </Svg>
  );
}

// Cartão "Peso atual" do Início: último peso, diferença para o registo anterior e linha dos últimos registos.
export function WeightTile({ label, weights, onPress, onLayout }: WeightTileProps) {
  const [width, setWidth] = useState(0);
  const latest = weights.length > 0 ? weights[weights.length - 1] : null;

  return (
    <Pressable onPress={onPress} onLayout={onLayout} className="flex-1 active:opacity-80">
      <Card className="flex-1 gap-1.5">
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <Text className="text-xs uppercase tracking-wide text-muted">{label}</Text>
          <TrendBadge weights={weights} />
        </View>
        <Text className="text-2xl font-semibold text-foreground">{latest != null ? `${formatKg(latest)} kg` : "—"}</Text>
        <View className="mt-1" onLayout={(event) => setWidth(Math.floor(event.nativeEvent.layout.width))}>
          {width > 0 ? <Sparkline weights={weights} width={width} /> : <View style={{ height: LINE_HEIGHT }} />}
        </View>
      </Card>
    </Pressable>
  );
}

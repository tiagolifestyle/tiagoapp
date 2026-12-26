import type { ComponentType, ReactNode } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import SvgRoot, { Circle as SvgCircle, Path as SvgPath } from "react-native-svg";
import type { DiastasisDoming } from "@tiagolifestyle/shared";
import { Card } from "@/components/Card";
import { Notice, Pill } from "@/components/postpartum/fields";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
interface StrokeProps {
  fill?: string;
  stroke: string;
  strokeWidth: number;
  strokeLinecap?: string;
  strokeLinejoin?: string;
  opacity?: number;
}
const Svg = SvgRoot as unknown as ComponentType<{ width: string; height: number; viewBox: string; children?: ReactNode }>;
const Circle = SvgCircle as unknown as ComponentType<StrokeProps & { cx: number; cy: number; r: number }>;
const Path = SvgPath as unknown as ComponentType<StrokeProps & { d: string }>;

const OPTIONS: DiastasisDoming[] = ["no", "little", "a_lot"];
const FLAT = "M58 62 C76 50 88 47 102 47 C118 47 130 52 142 60";
const PEAK = "M58 62 C72 50 84 46 94 45 L103 28 L112 45 C124 47 132 53 142 60";

// Mulher deitada com os joelhos dobrados, de lado: a barriga lisa ou com "bico".
function LyingDrawing({ peak }: { peak: boolean }) {
  const line = "#9A9AA5";
  return (
    <Svg width="100%" height={76} viewBox="0 0 170 92">
      <Path d="M6 82 L164 82" stroke={line} strokeWidth={2} opacity={0.45} />
      <Circle cx={26} cy={46} r={12} fill="none" stroke={line} strokeWidth={2.6} />
      <Path
        d="M37 53 L58 62 M34 58 C46 74 60 80 78 80 L142 80 M142 60 L156 44 L164 80"
        fill="none"
        stroke={line}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d={peak ? PEAK : FLAT}
        fill="none"
        stroke={peak ? "#E0574C" : "#3FAE6E"}
        strokeWidth={3.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// "A barriga faz bico?": guarda-se junto com as medidas da Diástase.
export function DomingCheck({ value, latest, onChange }: { value: DiastasisDoming | null; latest: DiastasisDoming | null; onChange: (value: DiastasisDoming) => void }) {
  const { t } = useTranslation();
  return (
    <>
      <Card className="gap-3">
        <View className="gap-1">
          <Text className="text-base font-semibold text-foreground">{t("postpartum.domingTitle")}</Text>
          <Text className="text-sm text-muted">{t("postpartum.domingHow")}</Text>
        </View>
        <View className="flex-row gap-2.5">
          {[false, true].map((peak) => (
            <View key={String(peak)} className="flex-1 items-center gap-1 rounded-2xl bg-surface-elevated px-2 py-2.5">
              <LyingDrawing peak={peak} />
              <Text className="text-xs font-semibold" style={{ color: peak ? "#E0574C" : "#3FAE6E" }}>
                {t(peak ? "postpartum.domingPeak" : "postpartum.domingFlat")}
              </Text>
            </View>
          ))}
        </View>
        <View className="flex-row gap-2" accessibilityRole="radiogroup" accessibilityLabel={t("postpartum.domingTitle")}>
          {OPTIONS.map((option) => (
            <Pill key={option} selected={value === option} label={t(`postpartum.doming_${option}`)} onPress={() => onChange(option)} />
          ))}
        </View>
      </Card>
      {(value ?? latest) === "a_lot" ? (
        <Notice tone="yellow" icon="⚠️" title={t("postpartum.domingAlertTitle")} text={t("postpartum.domingAlertText")} />
      ) : null}
    </>
  );
}

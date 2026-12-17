import type { ComponentType, ReactNode } from "react";
import SvgRoot, { Ellipse as SvgEllipse, G as SvgG, Path as SvgPath, Rect as SvgRect } from "react-native-svg";
import type { MuscleKey, RecoveryState } from "@tiagolifestyle/shared";
import { useTheme } from "@/context/ThemeContext";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
interface ShapeStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
}
const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; viewBox: string; children?: ReactNode }>;
const G = SvgG as unknown as ComponentType<{ transform: string; children?: ReactNode }>;
const Ellipse = SvgEllipse as unknown as ComponentType<
  ShapeStyle & { cx: number; cy: number; rx: number; ry: number; transform?: string }
>;
const Rect = SvgRect as unknown as ComponentType<
  ShapeStyle & { x: number; y: number; width: number; height: number; rx: number }
>;
const Path = SvgPath as unknown as ComponentType<ShapeStyle & { d: string }>;

// Boneco da recuperação muscular (frente ou costas). Músculos não treinados ficam com a cor do boneco.
export const RECOVERY_COLORS: Record<RecoveryState, string> = {
  fatigued: "#EF4444",
  recovering: "#F59E0B",
  recovered: "#22C55E",
};

const BODY_COLORS = {
  dark: { base: "#2C2C35", stroke: "#3D3D48" },
  light: { base: "#DDD9CC", stroke: "#C9C4B4" },
};

type Shape =
  | { kind: "ellipse"; muscle: MuscleKey | null; cx: number; cy: number; rx: number; ry: number; rotate?: number }
  | { kind: "rect"; muscle: MuscleKey | null; x: number; y: number; width: number; height: number }
  | { kind: "path"; muscle: MuscleKey | null; d: string };

const ell = (muscle: MuscleKey | null, cx: number, cy: number, rx: number, ry: number, rotate?: number): Shape => ({
  kind: "ellipse",
  muscle,
  cx,
  cy,
  rx,
  ry,
  rotate,
});
const rect = (muscle: MuscleKey | null, x: number, y: number, width: number, height: number): Shape => ({
  kind: "rect",
  muscle,
  x,
  y,
  width,
  height,
});
const path = (muscle: MuscleKey | null, d: string): Shape => ({ kind: "path", muscle, d });

const FOREARM = "M24,66 Q19,73 19.5,84 Q20,90 22,92 L27,92 Q30,80 30.5,68 Z";

// Lado esquerdo do desenho; o lado direito é o mesmo em espelho.
const FRONT_SIDE: Shape[] = [
  ell("shoulders", 30, 39, 7, 8),
  path("chest", "M49,33 L39,33 Q32,36 32,44 Q33,51 40,53 Q46,54 49,51 Z"),
  ell("biceps", 27.5, 55, 5, 9.5, 8),
  path("forearms", FOREARM),
  ell(null, 22.5, 98, 3.6, 5.5),
  path("abs", "M40.5,56 Q36,65 37,77 Q38,87 41,92 L42,92 L42,56 Z"),
  path("quads", "M37.5,96 Q31,110 32,128 Q33,142 37,148 L45,148 Q48,135 48.5,120 Q49,106 48,100 Q43,104 37.5,96 Z"),
  ell(null, 41, 152, 4.5, 3.8),
  path("calves", "M36.5,156 Q33,170 35,186 Q36,192 38,195 L43,195 Q46,180 45.5,166 Q45,159 45,156 Z"),
  ell(null, 40.5, 200, 5, 3),
];

const FRONT_CENTER: Shape[] = [
  ell(null, 50, 12.5, 8.5, 10.5),
  rect(null, 45.5, 22, 9, 10),
  ...[56, 65.5, 75].flatMap((y) => [rect("abs", 43, y, 6.4, 8.5), rect("abs", 50.6, y, 6.4, 8.5)]),
  rect("abs", 43, 84.5, 6.4, 7.5),
  rect("abs", 50.6, 84.5, 6.4, 7.5),
  path(null, "M37,93 L63,93 Q60,103 50,107 Q40,103 37,93 Z"),
];

const BACK_SIDE: Shape[] = [
  ell("shoulders", 30, 39, 7, 8),
  path("back", "M44,38 Q36,40 34,48 Q35,60 41,70 Q45,75 49,76 L49,54 Z"),
  ell("triceps", 27.5, 55, 5, 9.5, 8),
  path("forearms", FOREARM),
  ell(null, 22.5, 98, 3.6, 5.5),
  path("glutes", "M49,94 L40,94 Q34,98 35,106 Q37,114 44,114 Q49,113 49,108 Z"),
  path("hamstrings", "M36,117 Q32,129 34,142 Q35.5,148 38,148 L45,148 Q48,136 48,125 Q48,119 47,117 Z"),
  ell(null, 41, 152, 4.5, 3.8),
  path("calves", "M36,156 Q32,165 34,176 Q36,186 40,188 Q44,186 45.5,176 Q46,165 44,156 Z"),
  path(null, "M37.5,189 L42.5,189 L42,196 L38,196 Z"),
  ell(null, 40.5, 200, 5, 3),
];

const BACK_CENTER: Shape[] = [
  ell(null, 50, 12.5, 8.5, 10.5),
  rect(null, 45.5, 22, 9, 6),
  path("back", "M50,25 L43,29 L37,33 L44,37 L50,52 L56,37 L63,33 L57,29 Z"),
  path("back", "M42,78 Q50,82 58,78 L58,91 L42,91 Z"),
];

interface MuscleBodyProps {
  side: "front" | "back";
  states: Partial<Record<MuscleKey, RecoveryState>>;
  height: number;
}

export function MuscleBody({ side, states, height }: MuscleBodyProps) {
  const { theme } = useTheme();
  const { base, stroke } = BODY_COLORS[theme];
  const mirrored = side === "front" ? FRONT_SIDE : BACK_SIDE;
  const center = side === "front" ? FRONT_CENTER : BACK_CENTER;

  const render = (shape: Shape, key: string) => {
    const state = shape.muscle ? states[shape.muscle] : undefined;
    const common = { fill: state ? RECOVERY_COLORS[state] : base, stroke, strokeWidth: 0.6 };
    if (shape.kind === "ellipse") {
      return (
        <Ellipse
          key={key}
          cx={shape.cx}
          cy={shape.cy}
          rx={shape.rx}
          ry={shape.ry}
          transform={shape.rotate ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})` : undefined}
          {...common}
        />
      );
    }
    if (shape.kind === "rect") {
      return <Rect key={key} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={2} {...common} />;
    }
    return <Path key={key} d={shape.d} {...common} />;
  };

  return (
    <Svg width={(height * 68) / 206} height={height} viewBox="16 0 68 206">
      {mirrored.map((shape, index) => render(shape, `l${index}`))}
      <G transform="translate(100,0) scale(-1,1)">{mirrored.map((shape, index) => render(shape, `r${index}`))}</G>
      {center.map((shape, index) => render(shape, `c${index}`))}
    </Svg>
  );
}

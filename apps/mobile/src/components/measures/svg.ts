import type { ComponentType, ReactNode } from "react";
import SvgRoot, {
  Circle as SvgCircle,
  Defs as SvgDefs,
  G as SvgG,
  Line as SvgLine,
  Path as SvgPath,
  Polyline as SvgPolyline,
  RadialGradient as SvgRadialGradient,
  Stop as SvgStop,
  Text as SvgText,
} from "react-native-svg";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
interface Stroke {
  stroke?: string;
  strokeWidth?: number;
  strokeLinejoin?: "round";
  strokeLinecap?: "round";
  opacity?: number;
}
export const Svg = SvgRoot as unknown as ComponentType<{ width: number; height: number; viewBox?: string; children?: ReactNode }>;
export const Defs = SvgDefs as unknown as ComponentType<{ children?: ReactNode }>;
export const G = SvgG as unknown as ComponentType<{ children?: ReactNode }>;
export const RadialGradient = SvgRadialGradient as unknown as ComponentType<{
  id: string;
  gradientUnits: "userSpaceOnUse";
  cx: number;
  cy: number;
  r: number;
  children?: ReactNode;
}>;
export const Stop = SvgStop as unknown as ComponentType<{ offset: string; stopColor: string; stopOpacity?: number }>;
export const Path = SvgPath as unknown as ComponentType<Stroke & { d: string; fill: string }>;
export const Polyline = SvgPolyline as unknown as ComponentType<Stroke & { points: string; fill: string }>;
export const Line = SvgLine as unknown as ComponentType<Stroke & { x1: number; x2: number; y1: number; y2: number }>;
export const Circle = SvgCircle as unknown as ComponentType<Stroke & { cx: number; cy: number; r: number; fill: string }>;
export const TextSvg = SvgText as unknown as ComponentType<{
  x: number;
  y: number;
  fill: string;
  fontSize: number;
  fontWeight?: string;
  textAnchor?: "start" | "middle" | "end";
  children?: ReactNode;
}>;

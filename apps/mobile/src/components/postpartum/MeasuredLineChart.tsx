import { cloneElement, type ComponentType, type ReactElement } from "react";
import { LineChart } from "react-native-chart-kit";
import { Circle as SvgCircle, Line as SvgLine, Path as SvgPath } from "react-native-svg";
import { dashFor, splitOverlaps } from "@/lib/measuredLines";

// O react-native-svg traz os tipos de outra versão do React (monorepo); aqui ficam só os tipos que usamos.
const Circle = SvgCircle as unknown as ComponentType<{ cx: number; cy: number; r: number; fill: string }>;
const Path = SvgPath as unknown as ComponentType<{ d: string; fill: string }>;
const Line = SvgLine as unknown as ComponentType<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
  strokeLinecap?: "butt" | "round";
  strokeDasharray?: number[];
  strokeDashoffset?: number;
}>;

type LinePoints = LineChart["getBezierLinePoints"];
type LineDataset = Parameters<LinePoints>[0];
// A biblioteca passa sempre estes valores ao desenhar.
type LineConfig = Required<Parameters<LinePoints>[1]>;

// Espaço à esquerda para os valores (o da biblioteca).
export const CHART_LEFT = 64;
const DOT = 3;
const SHARED_DOT = 5;

const isMeasured = (value: number | null | undefined) => typeof value === "number";

// Fatia de um ponto partilhado por várias zonas, a começar em cima.
function slicePath(cx: number, cy: number, slice: number, slices: number): string {
  const at = (n: number) => {
    const angle = (n / slices) * 2 * Math.PI - Math.PI / 2;
    return `${cx + SHARED_DOT * Math.cos(angle)},${cy + SHARED_DOT * Math.sin(angle)}`;
  };
  return `M${cx},${cy} L${at(slice)} A${SHARED_DOT},${SHARED_DOT} 0 0 1 ${at(slice + 1)} Z`;
}

// Gráfico de várias zonas com linhas retas, só com o que foi medido:
// - sem medida (null) não há ponto nesse dia e a linha liga as medidas que existem (o LineChart desenharia 0);
// - onde duas ou mais linhas passam no mesmo sítio, as cores alternam, para nenhuma ficar tapada.
// A posição de cada medida é a da biblioteca. Usa-se com "bezier", para a sombra seguir estas linhas.
export class MeasuredLineChart extends LineChart {
  constructor(props: LineChart["props"]) {
    super(props);

    const placer = ({ width, height, paddingRight, paddingTop, data }: LineConfig) => {
      const values = this.getDatas(data);
      const baseHeight = this.calcBaseHeight(values, height) as number;
      const xMax = this.getXMaxValues(data);
      return (index: number, value: number) => ({
        x: paddingRight + (index * (width - paddingRight)) / xMax,
        y: ((baseHeight - (this.calcHeight(value, values, height) as number)) / 4) * 3 + paddingTop,
      });
    };

    const measuredPoints = (dataset: LineDataset, config: LineConfig) => {
      const place = placer(config);
      return dataset.data
        .map((value, index) => ({ value, index }))
        .filter((point) => isMeasured(point.value))
        .map(({ value, index }) => place(index, value));
    };

    this.getBezierLinePoints = (dataset, config) => {
      const points = measuredPoints(dataset, config as LineConfig);
      return points.length === 0 ? "M0,0" : `M${points.map((point) => `${point.x},${point.y}`).join(" L")}`;
    };

    // A sombra fecha debaixo da primeira e da última medida, e não das pontas do gráfico.
    const drawShadow = this.renderBezierShadow;
    this.renderBezierShadow = (config) =>
      drawShadow(config).map((shadow, index) => {
        const lineConfig = config as unknown as LineConfig;
        const dataset = lineConfig.data[index];
        if (dataset.data.every(isMeasured)) return shadow;
        const points = measuredPoints(dataset, lineConfig);
        const floor = (lineConfig.height / 4) * 3 + lineConfig.paddingTop;
        const d =
          points.length < 2
            ? "M0,0"
            : `${this.getBezierLinePoints(dataset, lineConfig)} L${points[points.length - 1].x},${floor} L${points[0].x},${floor} Z`;
        return cloneElement(shadow as ReactElement<{ d: string }>, { d }) as typeof shadow;
      });

    // As linhas são desenhadas com os pontos, por cima da sombra, para as cores ficarem iguais às da legenda.
    this.renderBezierLine = () => [];
    this.renderDots = (config) => {
      const lineConfig = config as unknown as LineConfig;
      const { data } = lineConfig;
      const place = placer(lineConfig);
      const { pieces, dots } = splitOverlaps(data.map((dataset) => dataset.data));
      const colorOf = (series: number) => this.getColor(data[series], 1);

      const lines = pieces.flatMap((piece) => {
        const start = place(piece.index, piece.from);
        const end = place(piece.index + 1, piece.to);
        const position = { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
        const colors = piece.series.length;
        const dash = dashFor(Math.hypot(end.x - start.x, end.y - start.y), colors);
        return piece.series.map((series, turn) => (
          <Line
            key={`line-${piece.index}-${series}`}
            {...position}
            stroke={colorOf(series)}
            strokeWidth={this.getStrokeWidth(data[series])}
            {...(colors > 1
              ? { strokeDasharray: [dash, dash * (colors - 1)], strokeDashoffset: -turn * dash }
              : { strokeLinecap: "round" as const })}
          />
        ));
      });

      const points = dots.flatMap((dot) => {
        const { x, y } = place(dot.index, dot.value);
        return dot.series.map((series, slice) =>
          dot.series.length === 1 ? (
            <Circle key={`dot-${dot.index}-${series}`} cx={x} cy={y} r={DOT} fill={colorOf(series)} />
          ) : (
            <Path key={`dot-${dot.index}-${series}`} d={slicePath(x, y, slice, dot.series.length)} fill={colorOf(series)} />
          ),
        );
      });

      return [...lines, ...points];
    };
  }
}

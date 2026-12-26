import { cloneElement, type ReactElement } from "react";
import { LineChart } from "react-native-chart-kit";

type LinePoints = LineChart["getBezierLinePoints"];
type LineDataset = Parameters<LinePoints>[0];
// A biblioteca passa sempre estes valores ao desenhar.
type LineConfig = Required<Parameters<LinePoints>[1]>;

const isMeasured = (value: number | null | undefined) => typeof value === "number";

// O LineChart desenha uma medida em falta (null) como 0. Aqui não há ponto nesse dia e a linha liga as medidas que existem.
// As contas são as da biblioteca: com todas as medidas preenchidas, o gráfico fica igual.
export class MeasuredLineChart extends LineChart {
  constructor(props: LineChart["props"]) {
    super(props);

    const measuredPoints = (dataset: LineDataset, { width, height, paddingRight, paddingTop, data }: LineConfig) => {
      const values = this.getDatas(data);
      const baseHeight = this.calcBaseHeight(values, height) as number;
      const xMax = this.getXMaxValues(data);
      return dataset.data
        .map((value, index) => ({ value, index }))
        .filter((point) => isMeasured(point.value))
        .map(({ value, index }) => ({
          x: Math.floor(paddingRight + (index * (width - paddingRight)) / xMax),
          y: Math.floor(((baseHeight - (this.calcHeight(value, values, height) as number)) / 4) * 3 + paddingTop),
        }));
    };

    this.getBezierLinePoints = (dataset, config) => {
      const points = measuredPoints(dataset, config as LineConfig);
      if (points.length === 0) return "M0,0";
      const curves = points.slice(0, -1).map((from, i) => {
        const to = points[i + 1];
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        return `Q ${(midX + from.x) / 2}, ${from.y}, ${midX}, ${midY} Q ${(midX + to.x) / 2}, ${to.y}, ${to.x}, ${to.y}`;
      });
      return [`M${points[0].x},${points[0].y}`, ...curves].join(" ");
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

    // As chaves dos pontos acabam em "-série-posição".
    const drawDots = this.renderDots;
    this.renderDots = (config) =>
      drawDots(config).filter((dot) => {
        const [series, position] = String((dot as ReactElement).key).split("-").slice(-2).map(Number);
        return isMeasured((config as unknown as LineConfig).data[series].data[position]);
      });
  }
}

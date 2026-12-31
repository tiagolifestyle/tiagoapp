// Linhas de um gráfico que passam no mesmo sítio: diz que zonas estão juntas em cada troço e em cada ponto.
export interface LinePiece {
  // Troço entre duas datas seguidas (index e index + 1)
  index: number;
  from: number;
  to: number;
  series: number[];
}

export interface LineDot {
  index: number;
  value: number;
  series: number[];
}

const keyOf = (value: number) => value.toFixed(3);

function group<T extends { series: number[] }>(groups: Map<string, T>, key: string, item: T) {
  const existing = groups.get(key);
  if (existing) existing.series.push(...item.series);
  else groups.set(key, item);
}

// null = sem medida nessa data: não há ponto, e a linha segue direita até à medida seguinte.
export function splitOverlaps(series: (number | null | undefined)[][]): { pieces: LinePiece[]; dots: LineDot[] } {
  const pieces = new Map<string, LinePiece>();
  const dots = new Map<string, LineDot>();

  series.forEach((values, seriesIndex) => {
    let previous: { index: number; value: number } | null = null;
    values.forEach((value, index) => {
      if (typeof value !== "number") return;
      group(dots, `${index}|${keyOf(value)}`, { index, value, series: [seriesIndex] });
      if (previous) {
        const start = previous;
        const step = (value - start.value) / (index - start.index);
        for (let i = start.index; i < index; i++) {
          const from = start.value + step * (i - start.index);
          const to = start.value + step * (i + 1 - start.index);
          group(pieces, `${i}|${keyOf(from)}|${keyOf(to)}`, { index: i, from, to, series: [seriesIndex] });
        }
      }
      previous = { index, value };
    });
  });

  return { pieces: [...pieces.values()], dots: [...dots.values()] };
}

// Tamanho de cada cor num troço partilhado: perto do ideal, mas de forma a cada cor aparecer o mesmo número de vezes.
export function dashFor(length: number, colors: number, ideal = 9): number {
  return length / (colors * Math.max(1, Math.round(length / (colors * ideal))));
}

// Datas por baixo do gráfico: se não couberem lado a lado, mostra uma sim, uma não (a última fica sempre).
export function labelsThatFit(labels: string[], spacing: number): string[] {
  const widest = Math.max(...labels.map((label) => label.length)) * 6 + 4;
  const every = Math.max(1, Math.ceil(widest / spacing));
  return labels.map((label, index) => ((labels.length - 1 - index) % every === 0 ? label : ""));
}

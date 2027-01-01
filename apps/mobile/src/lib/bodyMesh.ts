import type { BodyView, ClientSex } from "@tiagolifestyle/shared";

// Boneco em rede das Medidas. Cada parte do corpo é um tubo: [centro x, y, meia largura].
type Knot = [number, number, number];
export type BodyPart = "head" | "neck" | "torso" | "arm" | "leg";

const MALE: Record<BodyPart, Knot[]> = {
  head: [[0, 3, 1], [0, 3.8, 6.5], [0, 6, 11.5], [0, 10, 15.6], [0, 17, 18.6], [0, 27, 19], [0, 38, 15.5], [0, 46, 10], [0, 50, 5]],
  neck: [[0, 42, 9.5], [0, 52, 10], [0, 60, 12], [0, 66, 20]],
  torso: [
    [0, 60, 13], [0, 66, 27], [0, 72, 39], [0, 80, 45], [0, 92, 45.5], [0, 106, 43.5], [0, 122, 40.5],
    [0, 138, 37], [0, 152, 35], [0, 166, 35], [0, 180, 37.2], [0, 194, 39], [0, 204, 39.6],
  ],
  arm: [
    [39, 75.5, 5], [43.5, 80, 11], [47.5, 90, 13.6], [50, 104, 12.6], [52, 120, 11.4], [54, 136, 9.2], [55.5, 148, 9.2], [57.5, 162, 9.5],
    [60, 180, 7.6], [62, 197, 5.4], [62.8, 208, 6.4], [63.4, 221, 6.6], [63.8, 231, 4.8], [63.9, 236, 2.6], [63.9, 238, 0.8],
  ],
  leg: [
    [20, 198, 19], [20.1, 206, 19.4], [20.5, 222, 18.6], [20.5, 244, 16.4], [20, 266, 13.4], [19.5, 284, 11.8], [19.8, 298, 11.6],
    [20.8, 316, 13.2], [20.6, 332, 12], [19.8, 350, 9], [19.4, 370, 6.8], [19.6, 382, 7], [21, 392, 9.4], [22, 398, 9.6],
  ],
};

const FEMALE: Record<BodyPart, Knot[]> = {
  head: [[0, 4, 1], [0, 4.8, 6], [0, 7, 10.6], [0, 11, 14.4], [0, 18, 17], [0, 28, 17], [0, 38, 13.5], [0, 46, 8.5], [0, 50, 4]],
  neck: [[0, 42, 7.5], [0, 52, 7.8], [0, 60, 9.5], [0, 66, 16]],
  torso: [
    [0, 61, 10], [0, 67, 22], [0, 73, 33], [0, 81, 37.5], [0, 93, 37], [0, 107, 36.5], [0, 122, 32.5],
    [0, 138, 28], [0, 150, 27], [0, 164, 31], [0, 178, 37], [0, 191, 41], [0, 203, 41.6],
  ],
  arm: [
    [33.5, 75.5, 4.5], [37, 80, 8.8], [40, 91, 10.6], [42.5, 105, 9.6], [45.5, 120, 8.8], [48.5, 135, 7.3], [51, 148, 7.5], [54, 162, 7.6],
    [57.5, 180, 6.2], [60, 196, 4.4], [61, 207, 5.2], [61.8, 219, 5.4], [62.3, 228, 4], [62.5, 233, 2.2], [62.5, 235, 0.7],
  ],
  leg: [
    [21, 197, 20], [21.1, 206, 20.4], [21, 222, 19.4], [20.4, 244, 16.6], [19.2, 266, 13], [18.4, 284, 11], [18.4, 298, 10.8],
    [19.2, 316, 12.4], [19, 332, 11], [18.2, 350, 8], [17.8, 370, 6], [18, 382, 6.2], [19.2, 392, 8.2], [20, 398, 8.4],
  ],
};

// Densidade da rede: distância entre anéis e número de linhas verticais.
const DENSITY: Record<BodyPart, { step: number; lines: number }> = {
  head: { step: 4.6, lines: 10 },
  neck: { step: 4, lines: 8 },
  torso: { step: 4.8, lines: 18 },
  arm: { step: 4.6, lines: 7 },
  leg: { step: 5.2, lines: 9 },
};

type Point = [number, number];
const ACROSS = Array.from({ length: 41 }, (_, i) => (i - 20) / 20);

const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
const bump = (x: number, middle: number, spread: number) => Math.exp(-((x - middle) ** 2) / (2 * spread * spread));
const toLine = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L")}`;

function sample(knots: Knot[], y: number): { center: number; half: number } {
  let i = 0;
  while (i < knots.length - 2 && knots[i + 1][1] < y) i++;
  const p = knots[Math.max(0, i - 1)];
  const q = knots[i];
  const r = knots[i + 1];
  const s = knots[Math.min(knots.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (y - q[1]) / (r[1] - q[1])));
  return { center: spline(p[0], q[0], r[0], s[0], t), half: Math.max(0.8, spline(p[2], q[2], r[2], s[2], t)) };
}

// Relevo: quanto cada anel desce ao centro, para o corpo parecer redondo.
function relief(part: BodyPart, view: BodyView, sex: ClientSex, u: number, y: number, half: number): number {
  const roundness = part === "torso" ? 0.17 : part === "head" ? 0.2 : part === "neck" ? 0.22 : 0.3;
  let depth = half * roundness * Math.cos((u * Math.PI) / 2);
  const twice = (middle: number, spread: number) => bump(u, middle, spread) + bump(u, -middle, spread);
  const female = sex === "female";
  if (part === "torso" && view === "front") {
    depth += (female ? 5.4 : 3) * twice(0.46, 0.21) * bump(y, female ? 106 : 103, female ? 8 : 10);
  } else if (part === "torso") {
    depth += (female ? 6.6 : 5) * twice(0.44, 0.26) * bump(y, 190, 11);
    depth -= 2 * bump(u, 0, 0.13) * bump(y, 140, 50);
    depth += 2 * twice(0.5, 0.2) * bump(y, 94, 12);
  } else if (part === "leg") {
    depth += view === "back" ? 3.2 * bump(u, 0, 0.4) * bump(y, 314, 14) : 2 * bump(u, 0, 0.35) * bump(y, 289, 8);
  }
  return depth;
}

export interface MeshPart {
  id: string;
  fill: string;
  mesh: string;
  outline: string;
}

export interface TapeSpot {
  // "shoulders" vai de um braço ao outro, por cima do tronco.
  part: "torso" | "arm" | "leg" | "shoulders";
  side?: 1 | -1;
  y: number;
}

function tubePoint(knots: Knot[], part: BodyPart, view: BodyView, sex: ClientSex, side: 1 | -1, u: number, y: number): Point {
  const { center, half } = sample(knots, y);
  const s = Math.sin((u * Math.PI) / 2);
  return [side * (center + half * s), y + relief(part, view, sex, side * s, y, half)];
}

function buildPart(id: string, part: BodyPart, view: BodyView, sex: ClientSex, side: 1 | -1): MeshPart {
  const knots = (sex === "female" ? FEMALE : MALE)[part];
  const { step, lines } = DENSITY[part];
  const top = knots[0][1];
  const bottom = knots[knots.length - 1][1];
  const at = (u: number, y: number) => tubePoint(knots, part, view, sex, side, u, y);
  const heights = Array.from({ length: 71 }, (_, i) => top + ((bottom - top) * i) / 70);
  const edge = (sign: 1 | -1): Point[] =>
    heights.map((y) => {
      const { center, half } = sample(knots, y);
      return [side * (center + sign * half), y];
    });
  const inner = edge(-1);
  const outer = edge(1).reverse();

  let mesh = "";
  for (let y = top + step * 0.6; y < bottom; y += step) mesh += toLine(ACROSS.map((u) => at(u, y)));
  for (let i = 1; i < lines; i++) mesh += toLine(heights.map((y) => at(-1 + (2 * i) / lines, y)));

  return {
    id,
    fill: `${toLine([...inner, ...ACROSS.map((u) => at(u, bottom)), ...outer])}Z`,
    mesh,
    outline: `${toLine(inner)}${toLine(outer)}`,
  };
}

const cache = new Map<string, MeshPart[]>();

export function bodyMesh(sex: ClientSex, view: BodyView): MeshPart[] {
  const key = `${sex}-${view}`;
  let parts = cache.get(key);
  if (!parts) {
    parts = [
      buildPart("head", "head", view, sex, 1),
      buildPart("neck", "neck", view, sex, 1),
      buildPart("leg-", "leg", view, sex, -1),
      buildPart("leg+", "leg", view, sex, 1),
      buildPart("arm-", "arm", view, sex, -1),
      buildPart("arm+", "arm", view, sex, 1),
      buildPart("torso", "torso", view, sex, 1),
    ];
    cache.set(key, parts);
  }
  return parts;
}

// Fita métrica: faixa entre dois anéis, com os risquinhos da fita.
export function tapePaths(sex: ClientSex, view: BodyView, spot: TapeSpot, height: number): { band: string; ticks: string } {
  const body = sex === "female" ? FEMALE : MALE;
  const at = (u: number, y: number): Point => {
    if (spot.part !== "shoulders") return tubePoint(body[spot.part], spot.part, view, sex, spot.side ?? 1, u, y);
    const arm = sample(body.arm, spot.y);
    const s = Math.sin((u * Math.PI) / 2);
    return [(arm.center + arm.half) * s, y + (arm.center + arm.half) * 0.13 * Math.cos((s * Math.PI) / 2)];
  };
  const upper = ACROSS.map((u) => at(u, spot.y - height / 2));
  const lower = ACROSS.map((u) => at(u, spot.y + height / 2)).reverse();
  let ticks = "";
  for (let i = -9; i <= 9; i++) {
    const [x, y] = at(i / 10, spot.y + height / 2);
    ticks += toLine([[x, y], [x, y - height * (i % 3 === 0 ? 0.33 : 0.18)]]);
  }
  return { band: `${toLine([...upper, ...lower])}Z`, ticks };
}

// Ponto do corpo em posição relativa (u: -1 por dentro, 1 por fora; y: altura), para desenhar por cima do boneco.
export function bodyPoint(sex: ClientSex, part: BodyPart, side: 1 | -1, u: number, y: number): [number, number] {
  const knots = (sex === "female" ? FEMALE : MALE)[part];
  const { center, half } = sample(knots, Math.min(knots[knots.length - 1][1], Math.max(knots[0][1], y)));
  return [side * (center + half * u), y];
}

import type { BodyView, ClientSex, MuscleKey } from "@tiagolifestyle/shared";
import { bodyPoint } from "@/lib/bodyMesh";

// Músculos do boneco das imagens partilhadas, por cima do corpo das Medidas. Cada ponto é relativo ao corpo
// ([u, y]), por isso o mesmo músculo adapta-se ao homem e à mulher. O lado direito é o espelho do esquerdo.
type Point = [number, number];
interface Shape {
  muscle: MuscleKey | null;
  part: "torso" | "arm" | "leg";
  points: Point[];
}

// prettier-ignore
const FRONT: Shape[] = [
  { muscle: null, part: "torso", points: [[0.1, 67], [0.3, 68], [0.62, 76], [0.3, 79], [0.08, 77]] },
  { muscle: "chest", part: "torso", points: [[0.035, 84], [0.3, 79.5], [0.62, 82], [0.84, 91], [0.84, 104], [0.66, 113.5], [0.36, 117], [0.1, 114], [0.035, 108]] },
  { muscle: "abs", part: "torso", points: [[0.04, 121], [0.16, 119.5], [0.3, 122], [0.31, 135], [0.17, 137], [0.04, 136]] },
  { muscle: "abs", part: "torso", points: [[0.04, 139], [0.17, 139.5], [0.32, 139], [0.33, 151], [0.18, 153], [0.04, 152.5]] },
  { muscle: "abs", part: "torso", points: [[0.04, 155.5], [0.18, 156], [0.33, 155], [0.33, 168], [0.19, 170], [0.04, 169.5]] },
  { muscle: "abs", part: "torso", points: [[0.04, 172.5], [0.18, 173], [0.33, 172], [0.3, 188], [0.16, 203], [0.04, 206]] },
  { muscle: "abs", part: "torso", points: [[0.42, 122], [0.66, 118], [0.86, 121], [0.88, 140], [0.84, 160], [0.78, 176], [0.56, 186], [0.44, 176], [0.42, 150]] },
  { muscle: "biceps", part: "arm", points: [[-0.6, 108], [-0.1, 104], [0.42, 110], [0.56, 124], [0.4, 138], [-0.1, 147], [-0.6, 141], [-0.86, 126]] },
  { muscle: "triceps", part: "arm", points: [[0.68, 111], [0.95, 114], [1, 126], [0.92, 139], [0.7, 142], [0.64, 128]] },
  { muscle: "shoulders", part: "arm", points: [[-0.75, 82], [-0.1, 76.5], [0.6, 80], [1.02, 92], [1, 105], [0.66, 114], [0.3, 107], [-0.35, 102], [-1, 97], [-1.15, 89]] },
  { muscle: "forearms", part: "arm", points: [[0.05, 148], [0.55, 145], [0.97, 156], [0.95, 172], [0.72, 188], [0.45, 199], [0.2, 185], [0.02, 166]] },
  { muscle: "forearms", part: "arm", points: [[-0.8, 151], [-0.35, 150], [-0.1, 166], [0.02, 186], [0.15, 200], [-0.35, 199], [-0.75, 184], [-0.98, 166]] },
  { muscle: null, part: "leg", points: [[-0.9, 207], [-0.55, 206], [-0.3, 218], [-0.45, 236], [-0.78, 250], [-0.95, 236]] },
  { muscle: "quads", part: "leg", points: [[-0.2, 214], [0.15, 203], [0.42, 214], [0.48, 240], [0.38, 262], [0.12, 277], [-0.16, 264], [-0.34, 240]] },
  { muscle: "quads", part: "leg", points: [[0.5, 206], [0.84, 206], [0.98, 224], [0.98, 248], [0.9, 268], [0.64, 281], [0.44, 272], [0.56, 246]] },
  { muscle: "quads", part: "leg", points: [[-0.42, 246], [-0.24, 262], [-0.1, 277], [-0.3, 288], [-0.66, 286], [-0.92, 272], [-0.88, 256], [-0.68, 246]] },
  { muscle: null, part: "leg", points: [[-0.5, 290], [0, 284], [0.5, 289], [0.52, 298], [0, 304], [-0.5, 299]] },
  { muscle: "calves", part: "leg", points: [[-0.62, 304], [-0.42, 314], [-0.36, 332], [-0.5, 350], [-0.82, 342], [-0.98, 322], [-0.9, 308]] },
  { muscle: "calves", part: "leg", points: [[0.66, 302], [0.9, 308], [0.98, 322], [0.88, 344], [0.62, 354], [0.5, 334], [0.52, 314]] },
  { muscle: null, part: "leg", points: [[-0.1, 308], [0.3, 308], [0.36, 330], [0.34, 352], [0.1, 372], [-0.24, 354], [-0.22, 328]] },
];

// prettier-ignore
const BACK: Shape[] = [
  { muscle: "back", part: "torso", points: [[0.03, 62], [0.2, 66], [0.5, 72], [0.8, 80], [0.5, 88], [0.26, 100], [0.12, 118], [0.03, 132]] },
  { muscle: "back", part: "torso", points: [[0.3, 101], [0.52, 90.5], [0.84, 90], [0.86, 101], [0.62, 108], [0.34, 111]] },
  { muscle: "back", part: "torso", points: [[0.18, 118], [0.34, 114.5], [0.66, 111], [0.9, 105], [0.95, 122], [0.9, 140], [0.66, 158], [0.36, 170], [0.14, 172], [0.07, 146]] },
  { muscle: "back", part: "torso", points: [[0.05, 176], [0.28, 175], [0.46, 168], [0.5, 176], [0.26, 186], [0.05, 196]] },
  { muscle: "triceps", part: "arm", points: [[-0.72, 107], [-0.3, 104], [0, 110], [0.02, 128], [-0.14, 142], [-0.5, 147], [-0.86, 134], [-0.92, 118]] },
  { muscle: "triceps", part: "arm", points: [[0.16, 110], [0.6, 108], [0.95, 116], [0.98, 130], [0.72, 142], [0.3, 145], [0.12, 130]] },
  { muscle: "shoulders", part: "arm", points: [[-0.85, 82], [-0.1, 76.5], [0.6, 80], [1.02, 92], [1, 104], [0.6, 109], [0.1, 106], [-0.5, 101], [-1.1, 95], [-1.2, 88]] },
  { muscle: "forearms", part: "arm", points: [[0.05, 150], [0.55, 146], [0.97, 156], [0.95, 172], [0.72, 188], [0.45, 199], [0.2, 185], [0.02, 166]] },
  { muscle: "forearms", part: "arm", points: [[-0.8, 151], [-0.35, 151], [-0.1, 166], [0.02, 186], [0.15, 200], [-0.35, 199], [-0.75, 184], [-0.98, 166]] },
  { muscle: "glutes", part: "torso", points: [[0.05, 196], [0.24, 187], [0.55, 182], [0.86, 190], [0.97, 206], [0.9, 222], [0.62, 232], [0.28, 231], [0.06, 221]] },
  { muscle: "hamstrings", part: "leg", points: [[0.08, 239], [0.5, 236], [0.9, 232], [0.96, 250], [0.88, 272], [0.7, 290], [0.4, 284], [0.12, 266]] },
  { muscle: "hamstrings", part: "leg", points: [[-0.82, 237], [-0.4, 239], [-0.06, 241], [-0.04, 264], [-0.28, 284], [-0.66, 290], [-0.9, 272], [-0.95, 252]] },
  { muscle: "calves", part: "leg", points: [[-0.72, 302], [-0.3, 300], [-0.05, 310], [-0.06, 334], [-0.34, 348], [-0.76, 342], [-0.97, 324]] },
  { muscle: "calves", part: "leg", points: [[0.7, 302], [0.3, 300], [0.05, 310], [0.06, 330], [0.34, 343], [0.76, 337], [0.97, 320]] },
  { muscle: "calves", part: "leg", points: [[-0.5, 352], [0, 343], [0.5, 347], [0.5, 364], [0.2, 378], [-0.2, 378], [-0.5, 366]] },
];

export interface MusclePath {
  muscle: MuscleKey | null;
  d: string;
  box: { x: number; y: number; width: number; height: number };
}

const SMOOTH = 0.17;

// Linha fechada e arredondada que passa por todos os pontos.
function closedCurve(points: Point[]): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  const f = (value: number) => value.toFixed(2);
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) * SMOOTH)},${f(b[1] + (c[1] - a[1]) * SMOOTH)} ${f(c[0] - (e[0] - b[0]) * SMOOTH)},${f(c[1] - (e[1] - b[1]) * SMOOTH)} ${f(c[0])},${f(c[1])}`;
  }
  return `${d}Z`;
}

export function bodyMuscles(sex: ClientSex, view: BodyView): MusclePath[] {
  return (view === "front" ? FRONT : BACK).flatMap(({ muscle, part, points }) =>
    ([1, -1] as const).map((side) => {
      const placed = points.map(([u, y]) => bodyPoint(sex, part, side, u, y));
      const xs = placed.map(([x]) => x);
      const ys = placed.map(([, y]) => y);
      const [x, y] = [Math.min(...xs), Math.min(...ys)];
      return { muscle, d: closedCurve(placed), box: { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y } };
    })
  );
}

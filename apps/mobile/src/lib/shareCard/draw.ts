import type { BodyView, ClientSex, MuscleKey, ShareCardio, ShareFigure } from "@tiagolifestyle/shared";
import { bodyMesh } from "@/lib/bodyMesh";
import { bodyMuscles } from "./bodyMuscles";

// Desenha a imagem que o cliente partilha, no tamanho das histórias do Instagram.
// Em cima e em baixo fica espaço livre: o Instagram tapa essas zonas com o nome e a caixa de resposta.
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

// Instagram do coach, por baixo do nome ("@…"). Vazio: aparece só o nome.
const INSTAGRAM = "";
const BRAND = "TiagoLifeStyle";

const INK = "#0B0B0F";
const WHITE = "#F7F5EE";
const GOLD = "#D9B544";
const MUTED = "#B9B6AB";
const LEFT = 80;
const RIGHT = CARD_WIDTH - LEFT;
const CENTER = CARD_WIDTH / 2;

export const SHARE_FONTS = { display: "ShareDisplay", semi: "ShareSemiBold", text: "ShareMedium" } as const;
const FALLBACK = "system-ui, -apple-system, sans-serif";
const font = (family: keyof typeof SHARE_FONTS, size: number) => `${size}px ${SHARE_FONTS[family]}, ${FALLBACK}`;

type Ctx = CanvasRenderingContext2D;
export interface ShareStat {
  value: string;
  label: string;
}

interface CardBase {
  label: string; // "Treino concluído"
  title: string;
  stats: ShareStat[];
}
export interface BodyArt {
  sex: ClientSex;
  muscles: MuscleKey[]; // vazio: o corpo todo
  figure: ShareFigure;
}
export type ShareCard =
  | (CardBase & { kind: "muscles"; body: BodyArt })
  | (CardBase & { kind: "cardio"; cardio: ShareCardio; minutesLabel: string })
  | (CardBase & { kind: "record"; load: string })
  | (CardBase & { kind: "photo"; body: BodyArt | null; photo: HTMLCanvasElement | null; placeholder: string });

// --- texto ---

// Letra a letra, para o espaço apertado ficar igual em todos os telemóveis.
function measure(ctx: Ctx, text: string, spacing = 0): number {
  return ctx.measureText(text).width + spacing * Math.max(0, text.length - 1);
}

function write(ctx: Ctx, text: string, x: number, y: number, spacing = 0, align: "left" | "center" = "left") {
  const start = align === "center" ? x - measure(ctx, text, spacing) / 2 : x;
  ctx.textAlign = "left";
  if (!spacing) {
    ctx.fillText(text, start, y);
    return;
  }
  [...text].forEach((char, i, all) => {
    const before = all.slice(0, i + 1).join("");
    ctx.fillText(char, start + ctx.measureText(before).width - ctx.measureText(char).width + spacing * i, y);
  });
}

// Tamanho de letra que cabe na largura.
function fitSize(ctx: Ctx, text: string, family: keyof typeof SHARE_FONTS, size: number, width: number, tight = 0): number {
  let current = size;
  for (; current > 20; current -= 2) {
    ctx.font = font(family, current);
    if (measure(ctx, text, current * tight) <= width) break;
  }
  return current;
}

const TIGHT = -0.035;
const LINE = 0.97;

function wrap(ctx: Ctx, text: string, size: number, width: number): string[] {
  ctx.font = font("display", size);
  const lines: string[] = [];
  for (const block of text.split("\n")) {
    let line = "";
    for (const word of block.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(ctx, next, size * TIGHT) > width) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

// Título encostado ao fundo da sua zona, com "Treino concluído" por cima.
function drawHeading(ctx: Ctx, label: string, title: string, box: { bottom: number; width: number; height: number; size: number }) {
  let size = box.size;
  let lines = wrap(ctx, title, size, box.width);
  const fits = () =>
    lines.length * size * LINE <= box.height && lines.every((line) => measure(ctx, line, size * TIGHT) <= box.width);
  while (!fits() && size > 44) {
    size -= 2;
    lines = wrap(ctx, title, size, box.width);
  }
  ctx.fillStyle = WHITE;
  const first = box.bottom - (lines.length - 1) * size * LINE - size * 0.2;
  lines.forEach((line, i) => write(ctx, line, LEFT - size * 0.04, first + i * size * LINE, size * TIGHT));
  ctx.fillStyle = GOLD;
  ctx.font = font("semi", 38);
  write(ctx, label, LEFT, first - size * 0.74 - 34);
}

// --- peças ---

function goldGradient(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): CanvasGradient {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  gradient.addColorStop(0, "#FBE9A8");
  gradient.addColorStop(0.45, "#D4AC31");
  gradient.addColorStop(1, "#94710F");
  return gradient;
}

function drawBackground(ctx: Ctx) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  const glow = ctx.createRadialGradient(CENTER, 950, 0, CENTER, 950, 500);
  glow.addColorStop(0, "rgba(201,162,39,0.24)");
  glow.addColorStop(1, "rgba(201,162,39,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
}

function drawStats(ctx: Ctx, stats: ShareStat[]) {
  ctx.fillStyle = "rgba(217,181,68,0.45)";
  ctx.fillRect(LEFT, 1345, RIGHT - LEFT, 2);
  const column = (RIGHT - LEFT) / 3;
  stats.forEach(({ value, label }, i) => {
    const x = LEFT + column * i;
    const size = fitSize(ctx, value, "display", 80, column - 24, -0.03);
    ctx.fillStyle = WHITE;
    write(ctx, value, x, 1447, size * -0.03);
    fitSize(ctx, label, "text", 32, column - 14);
    ctx.fillStyle = MUTED;
    write(ctx, label, x, 1499);
  });
}

function drawBrand(ctx: Ctx, logo: HTMLImageElement | null) {
  const height = 92;
  let x = LEFT;
  if (logo) {
    const width = (height * logo.naturalWidth) / logo.naturalHeight;
    ctx.drawImage(logo, x, 1560, width, height);
    x += width + 26;
  }
  ctx.fillStyle = WHITE;
  ctx.font = font("semi", 38);
  write(ctx, BRAND, x, INSTAGRAM ? 1598 : 1619);
  if (INSTAGRAM) {
    ctx.fillStyle = GOLD;
    ctx.font = font("text", 32);
    write(ctx, INSTAGRAM, x, 1640);
  }
}

// Parte do corpo que aparece e por onde se desvanece (em unidades do boneco).
const CROPS: Record<ShareFigure, { top: number; bottom: number; fade: "top" | "bottom" | null }> = {
  upper: { top: -2, bottom: 222, fade: "bottom" },
  lower: { top: 138, bottom: 403, fade: "top" },
  core: { top: 92, bottom: 403, fade: "top" },
  full: { top: -2, bottom: 403, fade: null },
};
const BODY_WIDTH = 148;

function bodySize(figure: ShareFigure, height: number) {
  const { top, bottom } = CROPS[figure];
  const scale = height / (bottom - top);
  return { scale, width: BODY_WIDTH * scale };
}

function drawBody(target: Ctx, { sex, muscles, figure }: BodyArt, view: BodyView, left: number, top: number, height: number) {
  const crop = CROPS[figure];
  const { scale, width } = bodySize(figure, height);
  const margin = 40; // para o brilho não ficar cortado
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width + margin * 2);
  canvas.height = Math.ceil(height + margin * 2);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.save();
  ctx.translate(margin + width / 2, margin);
  ctx.scale(scale, scale);
  ctx.translate(0, -crop.top);

  const skin = ctx.createLinearGradient(-60, 0, 60, 260);
  skin.addColorStop(0, "#24242D");
  skin.addColorStop(1, "#131319");
  for (const part of bodyMesh(sex, view)) {
    ctx.fillStyle = skin;
    ctx.fill(new Path2D(part.fill));
    ctx.strokeStyle = "#4A4A56";
    ctx.lineWidth = 0.7;
    ctx.stroke(new Path2D(part.outline));
  }

  const shapes = bodyMuscles(sex, view).map((shape) => ({ ...shape, path: new Path2D(shape.d) }));
  const isLit = (muscle: MuscleKey | null) => muscle != null && (muscles.length === 0 || muscles.includes(muscle));
  const paint = (shape: (typeof shapes)[number], stops: [number, string][], stroke: string, lineWidth: number) => {
    const { x, y, width: w, height: h } = shape.box;
    ctx.save();
    ctx.clip(shape.path);
    ctx.translate(x, y);
    ctx.scale(w, h);
    const gradient = ctx.createRadialGradient(0.37, 0.23, 0, 0.37, 0.23, 0.95);
    stops.forEach(([at, color]) => gradient.addColorStop(at, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(-0.5, -0.5, 2, 2);
    ctx.restore();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke(shape.path);
  };

  shapes.filter(({ muscle }) => !isLit(muscle)).forEach((shape) => paint(shape, [[0, "#40404C"], [1, "#21212A"]], "#4B4B57", 0.4));
  const lit = shapes.filter(({ muscle }) => isLit(muscle));
  ctx.save();
  ctx.shadowColor = "rgba(230,188,69,0.55)";
  ctx.shadowBlur = 6.4 * scale;
  ctx.fillStyle = "#C79C2A";
  lit.forEach(({ path }) => ctx.fill(path));
  ctx.restore();
  lit.forEach((shape) => paint(shape, [[0, "#FCEBA9"], [0.42, "#DDB53B"], [1, "#8F6C12"]], "#FBE9A8", 0.55));
  ctx.restore();

  if (crop.fade) {
    const fromTop = crop.fade === "top";
    const edge = fromTop ? margin : margin + height;
    const mask = ctx.createLinearGradient(0, edge, 0, edge + (fromTop ? 0.2 : -0.22) * height);
    mask.addColorStop(0, "rgba(0,0,0,0)");
    mask.addColorStop(1, "#000");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  target.drawImage(canvas, left - margin, top - margin);
}

function drawBodies(ctx: Ctx, body: BodyArt) {
  const height = 790;
  const { width } = bodySize(body.figure, height);
  const gap = body.figure === "upper" ? 0 : 30;
  const left = CENTER - width - gap / 2;
  drawBody(ctx, body, "front", left, 548, height);
  drawBody(ctx, body, "back", left + width + gap, 548, height);
}

// Disco de ginásio com o peso ao centro (serve para barra, halteres e máquinas).
function drawDisc(ctx: Ctx, load: string) {
  const y = 932;
  const ring = (radius: number, fill: string | CanvasGradient, width: number) => {
    ctx.beginPath();
    ctx.arc(CENTER, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = goldGradient(ctx, CENTER - radius * 0.7, y - radius * 0.7, CENTER + radius * 0.7, y + radius * 0.7);
    ctx.lineWidth = width;
    ctx.stroke();
  };
  const rubber = ctx.createRadialGradient(CENTER - 70, y - 140, 0, CENTER - 70, y - 140, 560);
  rubber.addColorStop(0, "#33333D");
  rubber.addColorStop(1, "#131319");
  ring(353, rubber, 15);
  ring(267, "#0E0E13", 6);

  for (let i = 0; i < 72; i++) {
    const long = i % 6 === 0;
    const angle = (i * 5 * Math.PI) / 180;
    ctx.strokeStyle = long ? "rgba(217,181,68,0.9)" : "rgba(217,181,68,0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CENTER + 280 * Math.cos(angle), y + 280 * Math.sin(angle));
    const end = long ? 299 : 290;
    ctx.lineTo(CENTER + end * Math.cos(angle), y + end * Math.sin(angle));
    ctx.stroke();
  }

  // Nome à volta do disco.
  ctx.font = font("semi", 31);
  ctx.fillStyle = GOLD;
  const radius = 314;
  const spacing = 9;
  const name = [...BRAND.toUpperCase()];
  const widths = name.map((char) => ctx.measureText(char).width);
  let position = -(widths.reduce((total, w) => total + w, 0) + spacing * (name.length - 1)) / 2;
  ctx.textAlign = "center";
  name.forEach((char, i) => {
    const angle = (position + widths[i] / 2) / radius;
    ctx.save();
    ctx.translate(CENTER + radius * Math.sin(angle), y - radius * Math.cos(angle));
    ctx.rotate(angle);
    ctx.fillText(char, 0, 0);
    ctx.restore();
    position += widths[i] + spacing;
  });

  const size = fitSize(ctx, load, "display", 272, 450, -0.02);
  ctx.fillStyle = goldGradient(ctx, CENTER - 160, y - 120, CENTER + 160, y + 110);
  write(ctx, load, CENTER, y + 20 + size * 0.2, size * -0.02, "center");
  ctx.fillStyle = WHITE;
  ctx.font = font("display", 66);
  write(ctx, "kg", CENTER, y + 158, -2, "center");
}

function drawCardio(ctx: Ctx, { minutes, parts }: ShareCardio, minutesLabel: string) {
  const y = 945;
  ctx.beginPath();
  ctx.arc(CENTER, y, 290, 0, Math.PI * 2);
  ctx.fillStyle = "#15151B";
  ctx.fill();
  ctx.strokeStyle = "#34343E";
  ctx.lineWidth = 2;
  ctx.stroke();

  const ends = parts ? parts.map((part) => part.end / parts[parts.length - 1].end) : [1];
  const gap = ends.length > 1 ? Math.min(0.045, (Math.PI * 2) / ends.length / 4) : 0;
  ctx.strokeStyle = goldGradient(ctx, CENTER - 250, y - 250, CENTER + 250, y + 250);
  ctx.lineWidth = ends.length > 16 ? 14 : 26;
  ctx.lineCap = ends.length > 16 ? "butt" : "round";
  ends.forEach((end, i) => {
    const from = (ends[i - 1] ?? 0) * Math.PI * 2 + gap;
    const to = Math.max(from + 0.01, end * Math.PI * 2 - gap);
    ctx.beginPath();
    ctx.arc(CENTER, y, 345, from - Math.PI / 2, to - Math.PI / 2);
    ctx.stroke();
  });
  ctx.lineCap = "butt";

  const size = fitSize(ctx, String(minutes), "display", 290, 440, -0.02);
  ctx.fillStyle = WHITE;
  write(ctx, String(minutes), CENTER, y + 14 + size * 0.19, size * -0.02, "center");
  ctx.fillStyle = GOLD;
  ctx.font = font("semi", 58);
  write(ctx, minutesLabel, CENTER, y + 158, 0, "center");
}

function drawPhoto(ctx: Ctx, card: Extract<ShareCard, { kind: "photo" }>) {
  const { photo, body } = card;
  if (photo) {
    ctx.drawImage(photo, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  } else {
    const empty = ctx.createRadialGradient(594, 650, 0, 594, 650, 1000);
    empty.addColorStop(0, "#6F6A61");
    empty.addColorStop(0.6, "#38353A");
    empty.addColorStop(1, "#1C1B20");
    ctx.fillStyle = empty;
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = font("text", 46);
    card.placeholder.split("\n").forEach((line, i) => write(ctx, line, CENTER, 590 + i * 62, 0, "center"));
  }
  const shade = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  shade.addColorStop(0.42, "rgba(11,11,15,0)");
  shade.addColorStop(0.66, "rgba(11,11,15,0.9)");
  shade.addColorStop(0.8, "rgba(11,11,15,0.97)");
  shade.addColorStop(1, "rgba(11,11,15,0.97)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const height = 430;
  const width = body ? bodySize(body.figure, height).width : 0;
  if (body) {
    // O lado (frente ou costas) onde se veem mais músculos treinados.
    const seen = (view: BodyView) =>
      new Set(bodyMuscles(body.sex, view).flatMap(({ muscle }) => (muscle && body.muscles.includes(muscle) ? [muscle] : []))).size;
    drawBody(ctx, body, seen("back") > seen("front") ? "back" : "front", CARD_WIDTH - 56 - width, 890, height);
  }
  drawHeading(ctx, card.label, card.title, { bottom: 1318, width: body ? 920 - width + 20 : 920, height: 300, size: 96 });
}

export function drawShareCard(card: ShareCard, logo: HTMLImageElement | null): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.textBaseline = "alphabetic";
  drawBackground(ctx);
  if (card.kind === "photo") {
    drawPhoto(ctx, card);
  } else {
    drawHeading(ctx, card.label, card.title, { bottom: 530, width: 930, height: 236, size: 118 });
    if (card.kind === "muscles") drawBodies(ctx, card.body);
    else if (card.kind === "record") drawDisc(ctx, card.load);
    else drawCardio(ctx, card.cardio, card.minutesLabel);
  }
  drawStats(ctx, card.stats);
  drawBrand(ctx, logo);
  return canvas;
}

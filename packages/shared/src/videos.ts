// Vídeos de treino: ajudas partilhadas pela app do cliente e pelo admin.
import type { TrainingVideo, VideoCategory, VideoLevel } from "./database.types";

export const VIDEO_LEVELS: VideoLevel[] = ["beginner", "intermediate", "advanced"];

// Cores que o coach pode escolher para cada categoria.
export const VIDEO_CATEGORY_COLORS = [
  { value: "#C9A227", label: "Dourado" },
  { value: "#F472B6", label: "Rosa" },
  { value: "#3B82F6", label: "Azul" },
  { value: "#3FAE6E", label: "Verde" },
  { value: "#A78BFA", label: "Roxo" },
  { value: "#F97316", label: "Laranja" },
] as const;

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

// Aceita o link do YouTube em qualquer formato (watch, youtu.be, shorts, embed, live) ou só o código do vídeo.
export function parseYouTubeId(input: string): string | null {
  const value = input.trim();
  if (YOUTUBE_ID.test(value)) return value;
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/")[1] ?? "";
      return YOUTUBE_ID.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const fromQuery = url.searchParams.get("v");
      if (fromQuery && YOUTUBE_ID.test(fromQuery)) return fromQuery;
      const [, kind, id] = url.pathname.split("/");
      if (["embed", "shorts", "live", "v"].includes(kind ?? "") && id && YOUTUBE_ID.test(id)) return id;
    }
  } catch {
    // não é um link válido
  }
  return null;
}

// Capa do vídeo no YouTube: "mq" = 320×180 (16:9, para listas); "hq" = 480×360 (para o leitor).
export function youtubeThumbnail(youtubeId: string, quality: "mq" | "hq" = "mq"): string {
  return `https://i.ytimg.com/vi/${youtubeId}/${quality}default.jpg`;
}

// 750 → "12:30"; 3723 → "1:02:03".
export function formatVideoDuration(seconds: number | null | undefined): string {
  if (seconds == null || seconds <= 0) return "";
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// "12:30" ou "1:02:03" → segundos (null se não for válido).
export function parseVideoDuration(text: string): number | null {
  const parts = text.trim().split(":").map((part) => part.trim());
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) return null;
  const numbers = parts.map(Number);
  const [h, m, s] = numbers.length === 3 ? numbers : [0, numbers[0], numbers[1]];
  if (s >= 60 || (numbers.length === 3 && m >= 60)) return null;
  return h * 3600 + m * 60 + s;
}

// Texto na língua da app, com o português como alternativa quando falta a tradução.
export function pickVideoText(
  row: TrainingVideo | VideoCategory,
  field: "title" | "description" | "name",
  locale: string
): string {
  const record = row as unknown as Record<string, string | null | undefined>;
  for (const loc of [locale, "pt"]) {
    const value = record[`${field}_${loc}`];
    if (value && value.trim()) return value.trim();
  }
  return "";
}

// Para procurar sem ligar a maiúsculas nem acentos ("diastase" encontra "Diástase").
export function videoSearchKey(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

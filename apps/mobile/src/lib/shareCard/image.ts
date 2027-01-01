import * as Font from "expo-font";
import { Asset } from "expo-asset";
import logo from "../../../assets/logo.png";
import displayFont from "../../../assets/fonts/ShareDisplay.otf";
import semiFont from "../../../assets/fonts/ShareSemiBold.otf";
import mediumFont from "../../../assets/fonts/ShareMedium.otf";
import { CARD_HEIGHT, CARD_WIDTH, drawShareCard, SHARE_FONTS, type ShareCard } from "./draw";

export interface ShareImage {
  url: string;
  file: File;
}

const FONT_WAIT_MS = 4000;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = url;
  });
}

// A foto escolhida, já cortada ao tamanho da imagem (as do telemóvel são muito maiores).
export async function loadPhoto(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const photo = await loadImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const scale = Math.max(CARD_WIDTH / photo.naturalWidth, CARD_HEIGHT / photo.naturalHeight);
    const width = photo.naturalWidth * scale;
    const height = photo.naturalHeight * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx || !(scale > 0) || !Number.isFinite(scale)) throw new Error("photo");
    ctx.drawImage(photo, (CARD_WIDTH - width) / 2, (CARD_HEIGHT - height) / 2, width, height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

let ready: Promise<HTMLImageElement | null> | null = null;

// Letras e logótipo, só na primeira vez. Se as letras falharem, usa as do telemóvel.
function prepare(): Promise<HTMLImageElement | null> {
  ready ??= (async () => {
    const fonts = Font.loadAsync({
      [SHARE_FONTS.display]: displayFont,
      [SHARE_FONTS.semi]: semiFont,
      [SHARE_FONTS.text]: mediumFont,
    })
      .then(() => Promise.all(Object.values(SHARE_FONTS).map((family) => document.fonts.load(`20px ${family}`))))
      .catch(() => undefined);
    const [image] = await Promise.all([
      loadImage(Asset.fromModule(logo as unknown as number).uri).catch(() => null),
      Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))]),
    ]);
    return image;
  })();
  return ready;
}

export async function createShareImage(card: ShareCard): Promise<ShareImage | null> {
  const canvas = drawShareCard(card, await prepare());
  if (!canvas) return null;
  // JPEG só com foto: nas outras, o PNG mantém o degradé limpo.
  const type = card.kind === "photo" ? "image/jpeg" : "image/png";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));
  // Liberta já a memória (o iPhone tem um limite apertado).
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) return null;
  const file = new File([blob], type === "image/png" ? "tiagolifestyle.png" : "tiagolifestyle.jpg", { type });
  return { url: URL.createObjectURL(blob), file };
}

// O telemóvel deixa tirar uma foto na hora ou escolher uma já tirada. A foto nunca sai do telemóvel: só entra na imagem.
// O segundo tipo não existe: nos Android recentes, só com "image/*" o Chrome deixa de mostrar a câmara.
const PHOTO_TYPES = () => (/android/i.test(navigator.userAgent) ? "image/*,android/allowCamera" : "image/*");

export function pickPhoto(onPick: (file: File) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = PHOTO_TYPES();
  input.style.display = "none";
  input.onchange = () => {
    const file = input.files?.[0];
    input.remove();
    if (file) onPick(file);
  };
  document.body.appendChild(input);
  input.click();
}

export function canShareFile(file: File): boolean {
  return typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [file] });
}

// Menu de partilha do telemóvel; onde não existe (computador), guarda a imagem.
export async function shareImage({ file, url }: ShareImage) {
  if (canShareFile(file)) {
    // Fechar o menu sem escolher também dá erro: não é preciso avisar.
    await navigator.share({ files: [file] }).catch(() => undefined);
    return;
  }
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

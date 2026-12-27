import type { BodySide, BodyView, BodyZone, ClientSex, ScaleKey } from "@tiagolifestyle/shared";
import type { TapeSpot } from "@/lib/bodyMesh";

type Box = [x: number, y: number, width: number, height: number];

// Onde fica cada etiqueta do boneco e o sítio do corpo que ela aponta (coordenadas do desenho).
export interface ZoneLabel {
  zone: BodyZone;
  side?: BodySide;
  labelKey: string;
  column: "left" | "right";
  y: number;
  marker: Record<ClientSex, [number, number]>;
  // Área do corpo que também abre a zona ao tocar.
  touch: Box;
}

const same = (x: number, y: number): Record<ClientSex, [number, number]> => ({ male: [x, y], female: [x, y] });

// De frente, o lado direito do corpo aparece à esquerda; de costas, à direita.
export const FIGURE_LABELS: Record<BodyView, ZoneLabel[]> = {
  front: [
    { zone: "shoulders", labelKey: "progress.shoulders", column: "left", y: 40, marker: { male: [-47, 88], female: [-39, 88] }, touch: [-60, 70, 120, 22] },
    { zone: "chest", labelKey: "progress.chest", column: "right", y: 40, marker: same(22, 106), touch: [-36, 92, 72, 36] },
    { zone: "arm", side: "right", labelKey: "progress.armRight", column: "left", y: 96, marker: { male: [-51, 110], female: [-43.5, 110] }, touch: [-66, 92, 30, 50] },
    { zone: "arm", side: "left", labelKey: "progress.armLeft", column: "right", y: 96, marker: { male: [51, 110], female: [43.5, 110] }, touch: [36, 92, 30, 50] },
    { zone: "waist", labelKey: "progress.waist", column: "left", y: 152, marker: { male: [-30, 154], female: [-22, 152] }, touch: [-36, 128, 72, 33] },
    { zone: "abdomen", labelKey: "progress.abdomen", column: "right", y: 152, marker: same(26, 172), touch: [-40, 161, 80, 38] },
    { zone: "thigh", side: "right", labelKey: "progress.thighRight", column: "left", y: 246, marker: same(-24, 232), touch: [-42, 204, 41, 74] },
    { zone: "thigh", side: "left", labelKey: "progress.thighLeft", column: "right", y: 246, marker: same(24, 232), touch: [1, 204, 41, 74] },
  ],
  back: [
    { zone: "hips", labelKey: "progress.hips", column: "left", y: 168, marker: same(-26, 192), touch: [-42, 168, 84, 42] },
    { zone: "calf", side: "left", labelKey: "progress.calfLeft", column: "left", y: 300, marker: same(-20, 318), touch: [-38, 292, 37, 60] },
    { zone: "calf", side: "right", labelKey: "progress.calfRight", column: "right", y: 300, marker: same(20, 318), touch: [1, 292, 37, 60] },
  ],
};

// Ao tocar numa zona: parte do boneco que se vê de perto e onde passa a fita.
export interface ZoneDetail {
  titleKey: string;
  howKey: string;
  view: BodyView;
  viewBox: Box;
  tapeHeight: number;
  tapes: { spot: TapeSpot; side?: BodySide }[];
}

export const ZONE_DETAILS: Record<BodyZone, ZoneDetail> = {
  shoulders: { titleKey: "progress.shoulders", howKey: "progress.howShoulders", view: "front", viewBox: [-76, 42, 152, 114], tapeHeight: 6, tapes: [{ spot: { part: "shoulders", y: 88 } }] },
  chest: { titleKey: "progress.chest", howKey: "progress.howChest", view: "front", viewBox: [-70, 56, 140, 105], tapeHeight: 6, tapes: [{ spot: { part: "torso", y: 104 } }] },
  arm: {
    titleKey: "progress.arm", howKey: "progress.howArm", view: "front", viewBox: [-76, 62, 152, 114], tapeHeight: 5,
    tapes: [{ spot: { part: "arm", side: -1, y: 112 }, side: "right" }, { spot: { part: "arm", side: 1, y: 112 }, side: "left" }],
  },
  waist: { titleKey: "progress.waist", howKey: "progress.howWaist", view: "front", viewBox: [-62, 92, 124, 93], tapeHeight: 6, tapes: [{ spot: { part: "torso", y: 150 } }] },
  abdomen: { titleKey: "progress.abdomen", howKey: "progress.howAbdomen", view: "front", viewBox: [-62, 122, 124, 93], tapeHeight: 6, tapes: [{ spot: { part: "torso", y: 170 } }] },
  thigh: {
    titleKey: "progress.thigh", howKey: "progress.howThigh", view: "front", viewBox: [-62, 192, 124, 93], tapeHeight: 5,
    tapes: [{ spot: { part: "leg", side: -1, y: 238 }, side: "right" }, { spot: { part: "leg", side: 1, y: 238 }, side: "left" }],
  },
  hips: { titleKey: "progress.hips", howKey: "progress.howHips", view: "back", viewBox: [-66, 140, 132, 99], tapeHeight: 6, tapes: [{ spot: { part: "torso", y: 190 } }] },
  calf: {
    titleKey: "progress.calf", howKey: "progress.howCalf", view: "back", viewBox: [-56, 274, 112, 84], tapeHeight: 5,
    tapes: [{ spot: { part: "leg", side: -1, y: 316 }, side: "left" }, { spot: { part: "leg", side: 1, y: 316 }, side: "right" }],
  },
};

export const SCALE_FIELDS: Record<ScaleKey, { labelKey: string; shortKey: string; unit: "%" | "" }> = {
  body_fat_pct: { labelKey: "progress.bodyFat", shortKey: "progress.bodyFat", unit: "%" },
  muscle_pct: { labelKey: "progress.muscle", shortKey: "progress.muscleShort", unit: "%" },
  water_pct: { labelKey: "progress.water", shortKey: "progress.water", unit: "%" },
  visceral_fat: { labelKey: "progress.visceral", shortKey: "progress.visceralShort", unit: "" },
};

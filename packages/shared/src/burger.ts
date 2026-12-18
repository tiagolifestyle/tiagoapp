// "Criar o meu prato" → modelo Hambúrguer: o cliente escolhe pão, carne, queijo, extras e molho.
// O pão, o queijo, os extras e o molho ficam em quantidades normais (1 pão, 1 fatia…);
// a calculadora ajusta a carne para o hambúrguer caber na refeição.
import type { DishItem, Food, MacroTotals } from "./database.types";
import { dishItem, totalsOf, type DishIssue, type SolvedDish } from "./dishBuilder";

export type BurgerBread = "brioche" | "sesame" | "wholewheat" | "glutenfree" | "none";
export type BurgerMeat = "beef5" | "beef15" | "chicken" | "turkey" | "veggie";
export type BurgerCheese = "none" | "cheddar" | "mozzarella" | "light";
export type BurgerExtra = "lettuce" | "tomato" | "pickles" | "onion" | "egg" | "bacon";
export type BurgerSauce = "none" | "ketchup" | "mustard" | "mayo";
export type BurgerPieceKind = NonNullable<DishItem["pieces"]>["kind"];

export interface BurgerConfig {
  bread: BurgerBread;
  meat: BurgerMeat;
  cheese: BurgerCheese;
  extras: BurgerExtra[];
  sauce: BurgerSauce;
}

export const BURGER_BREADS: BurgerBread[] = ["brioche", "sesame", "wholewheat", "glutenfree", "none"];
export const BURGER_MEATS: BurgerMeat[] = ["beef5", "beef15", "chicken", "turkey", "veggie"];
export const BURGER_CHEESES: BurgerCheese[] = ["none", "cheddar", "mozzarella", "light"];
export const BURGER_EXTRAS: BurgerExtra[] = ["lettuce", "tomato", "pickles", "onion", "egg", "bacon"];
export const BURGER_SAUCES: BurgerSauce[] = ["none", "ketchup", "mustard", "mayo"];

export const DEFAULT_BURGER: BurgerConfig = {
  bread: "brioche",
  meat: "beef5",
  cheese: "cheddar",
  extras: ["lettuce", "tomato"],
  sauce: "ketchup",
};

interface PartSpec {
  food: string; // name_pt do alimento na lista
  aliases?: string[]; // nomes antigos do mesmo alimento (ex.: antes de mudar o nome na lista)
  grams: number; // quantidade normal
  step: number; // passo do − / + em "Quero outras quantidades"
  min: number;
  piece?: BurgerPieceKind; // conta-se em peças (o passo é uma peça)
}

const BREAD: Record<Exclude<BurgerBread, "none">, PartSpec> = {
  brioche: { food: "Pão de hambúrguer brioche", grams: 70, step: 70, min: 70, piece: "bun" },
  sesame: { food: "Pão de hambúrguer com sésamo", grams: 60, step: 60, min: 60, piece: "bun" },
  wholewheat: { food: "Pão de hambúrguer integral", grams: 60, step: 60, min: 60, piece: "bun" },
  glutenfree: { food: "Pão de hambúrguer sem glúten", grams: 60, step: 60, min: 60, piece: "bun" },
};
// Sem pão: folhas de alface a fazer de pão.
const LETTUCE_BUN: PartSpec = { food: "Alface", grams: 60, step: 10, min: 0 };

const MEAT: Record<BurgerMeat, string> = {
  beef5: "Carne picada de novilho 5% gordura (crua)",
  beef15: "Carne picada de novilho 15% gordura (crua)",
  chicken: "Peito de frango (cru)",
  turkey: "Peito de peru (cru)",
  veggie: "Hambúrguer vegetal",
};
// Limites da carne para a calculadora (e passo do − / +).
export const BURGER_MEAT_BOUNDS = { min: 80, max: 220, typical: 130, step: 10, customMin: 50 };

const CHEESE: Record<Exclude<BurgerCheese, "none">, PartSpec> = {
  cheddar: { food: "Queijo cheddar (fatias)", grams: 20, step: 20, min: 0, piece: "slice" },
  mozzarella: { food: "Mozzarella fresca", grams: 25, step: 25, min: 0, piece: "slice" },
  light: { food: "Queijo flamengo light (fatias)", grams: 20, step: 20, min: 0, piece: "slice" },
};

const EXTRA: Record<BurgerExtra, PartSpec> = {
  lettuce: { food: "Alface", grams: 20, step: 10, min: 0 },
  tomato: { food: "Tomate", grams: 40, step: 10, min: 0 },
  pickles: { food: "Pepino de conserva (pickles)", grams: 20, step: 10, min: 0 },
  onion: { food: "Cebola", grams: 20, step: 10, min: 0 },
  egg: { food: "Ovo inteiro", grams: 55, step: 55, min: 0, piece: "egg" },
  bacon: { food: "Bacon (cru)", grams: 20, step: 10, min: 0, piece: "strip" },
};

const SAUCE: Record<Exclude<BurgerSauce, "none">, PartSpec> = {
  ketchup: { food: "Ketchup 0% (sem açúcar adicionado)", aliases: ["Ketchup"], grams: 15, step: 5, min: 0 },
  mustard: { food: "Mostarda", grams: 10, step: 5, min: 0 },
  mayo: { food: "Maionese light", grams: 15, step: 5, min: 0 },
};

function specFood(spec: PartSpec, byName: Map<string, Food>): Food | undefined {
  for (const name of [spec.food, ...(spec.aliases ?? [])]) {
    const food = byName.get(name);
    if (food) return food;
  }
  return undefined;
}

export interface BurgerPart {
  food: Food;
  grams: number;
  adjustable: boolean; // só a carne
  step: number;
  min: number;
  piece?: { kind: BurgerPieceKind; grams: number };
}

// Alimentos do hambúrguer (pela ordem em que se montam), ou null se faltar o pão ou a carne na lista.
export function burgerParts(config: BurgerConfig, foods: Food[]): BurgerPart[] | null {
  const byName = new Map(foods.map((food) => [food.name_pt, food]));
  const parts: BurgerPart[] = [];
  const add = (spec: PartSpec) => {
    const food = specFood(spec, byName);
    if (!food) return false;
    const same = parts.find((part) => part.food.id === food.id);
    if (same) {
      // Ex.: sem pão (alface) + alface nos extras → uma só linha de alface.
      same.grams += spec.grams;
      return true;
    }
    parts.push({
      food,
      grams: spec.grams,
      adjustable: false,
      step: spec.step,
      min: spec.min,
      ...(spec.piece ? { piece: { kind: spec.piece, grams: spec.grams } } : {}),
    });
    return true;
  };

  if (!add(config.bread === "none" ? LETTUCE_BUN : BREAD[config.bread])) return null;
  const meat = byName.get(MEAT[config.meat]);
  if (!meat) return null;
  parts.push({
    food: meat,
    grams: BURGER_MEAT_BOUNDS.typical,
    adjustable: true,
    step: BURGER_MEAT_BOUNDS.step,
    min: BURGER_MEAT_BOUNDS.customMin,
  });
  if (config.cheese !== "none") add(CHEESE[config.cheese]);
  for (const extra of BURGER_EXTRAS) if (config.extras.includes(extra)) add(EXTRA[extra]);
  if (config.sauce !== "none") add(SAUCE[config.sauce]);
  return parts;
}

// Os alimentos com os limites certos para a calculadora: só a carne muda; o resto fica fixo.
export function burgerSolverFoods(parts: BurgerPart[]): Food[] {
  return parts.map((part) =>
    part.adjustable
      ? {
          ...part.food,
          min_g: BURGER_MEAT_BOUNDS.min,
          max_g: BURGER_MEAT_BOUNDS.max,
          typical_g: BURGER_MEAT_BOUNDS.typical,
          step_g: BURGER_MEAT_BOUNDS.step,
        }
      : { ...part.food, min_g: part.grams, max_g: part.grams, typical_g: part.grams, step_g: Math.max(1, part.grams) }
  );
}

// Calcula o hambúrguer: o pão, o queijo, os extras e o molho ficam como estão e a carne
// acerta as calorias da refeição (dentro de 80–220 g). Um hambúrguer tem sempre mais
// proteína e gordura e menos hidratos do que um prato de arroz, por isso só avisa quando
// as calorias ficam longe da meta ou quando falta proteína.
export function solveBurger(parts: BurgerPart[], target: MacroTotals): SolvedDish {
  const foods = burgerSolverFoods(parts);
  const grams = foods.map((food) => Number(food.typical_g));
  const meatIndex = parts.findIndex((part) => part.adjustable);
  if (meatIndex >= 0 && target.kcal > 0) {
    const meat = foods[meatIndex];
    const fixedKcal = totalsOf(foods, grams.map((value, i) => (i === meatIndex ? 0 : value))).kcal;
    const kcalPerGram = Number(meat.kcal) / 100;
    if (kcalPerGram > 0) {
      const step = BURGER_MEAT_BOUNDS.step;
      const ideal = Math.round((target.kcal - fixedKcal) / kcalPerGram / step) * step;
      grams[meatIndex] = Math.min(BURGER_MEAT_BOUNDS.max, Math.max(BURGER_MEAT_BOUNDS.min, ideal));
    }
  }
  const totals = totalsOf(foods, grams);
  const issues: DishIssue[] = [];
  const kcalTolerance = Math.max(0.08 * target.kcal, 25);
  if (totals.kcal < target.kcal - kcalTolerance) issues.push({ macro: "kcal", direction: "low" });
  else if (totals.kcal > target.kcal + kcalTolerance) issues.push({ macro: "kcal", direction: "high" });
  if (target.protein > 0 && totals.protein < target.protein - Math.max(0.2 * target.protein, 5)) {
    issues.push({ macro: "protein", direction: "low" });
  }
  return {
    items: withBurgerPieces(
      foods.map((food, i) => dishItem(food, grams[i])),
      parts
    ),
    totals: {
      kcal: Math.round(totals.kcal),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
    },
    issues,
  };
}

// Junta a contagem de peças (1 pão, 2 fatias…) aos ingredientes guardados.
export function withBurgerPieces(items: DishItem[], parts: BurgerPart[]): DishItem[] {
  return items.map((item) => {
    const part = parts.find((candidate) => candidate.food.id === item.food_id);
    if (!part?.piece) return item;
    return { ...item, pieces: { kind: part.piece.kind, count: Math.round(item.grams / part.piece.grams) } };
  });
}

// O que o desenho mostra, a partir das quantidades (ex.: 2 fatias de queijo → 2 camadas; 0 g de bacon → sem bacon).
export interface BurgerDrawing {
  bread: BurgerBread;
  meat: BurgerMeat;
  cheese: BurgerCheese;
  cheeseSlices: number;
  extras: BurgerExtra[];
  sauce: BurgerSauce;
}

export function burgerDrawing(config: BurgerConfig, parts: BurgerPart[], grams?: Map<string, number>): BurgerDrawing {
  const amount = (spec: PartSpec) => {
    const names = [spec.food, ...(spec.aliases ?? [])];
    const part = parts.find((candidate) => names.includes(candidate.food.name_pt));
    if (!part) return 0;
    return grams?.get(part.food.id) ?? part.grams;
  };
  const cheeseSpec = config.cheese === "none" ? null : CHEESE[config.cheese];
  const cheeseSlices = cheeseSpec ? Math.round(amount(cheeseSpec) / cheeseSpec.grams) : 0;
  const breadGrams = config.bread === "none" ? amount(LETTUCE_BUN) : amount(BREAD[config.bread]);
  return {
    bread: breadGrams > 0 ? config.bread : "none",
    meat: config.meat,
    cheese: cheeseSlices > 0 ? config.cheese : "none",
    cheeseSlices,
    extras: config.extras.filter((extra) => {
      // A alface pode estar junta com o "pão" de alface: conta a parte dos extras.
      if (extra === "lettuce" && config.bread === "none") return amount(EXTRA.lettuce) > LETTUCE_BUN.grams;
      return amount(EXTRA[extra]) > 0;
    }),
    sauce: config.sauce !== "none" && amount(SAUCE[config.sauce]) > 0 ? config.sauce : "none",
  };
}

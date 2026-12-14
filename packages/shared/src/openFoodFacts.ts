// Leitor de código de barras do "Criar o meu prato": valida o código e transforma um produto da
// Open Food Facts (base gratuita, valores do rótulo europeu) num alimento que a calculadora usa.
// O produto lido fica só no prato do cliente; não entra na lista de alimentos do coach.
import type { Food, FoodGroup } from "./database.types";

export const OPEN_FOOD_FACTS_FIELDS = [
  "product_name",
  "product_name_pt",
  "product_name_es",
  "product_name_en",
  "brands",
  "nutriments",
  "categories_tags",
  "image_front_small_url",
  "quantity",
].join(",");

export function openFoodFactsUrl(code: string): string {
  return `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${OPEN_FOOD_FACTS_FIELDS}`;
}

// Alimento lido pelo código de barras (id "off:<código>").
export interface ScannedFood extends Food {
  barcode: string;
  brand: string | null;
  image_url: string | null;
  // Ícone pelas categorias da Open Food Facts (ex.: peixe 🐟); null = escolhido pelo nome.
  emoji: string | null;
}

export type ScannedProductResult = { status: "ok"; food: ScannedFood } | { status: "not_found" } | { status: "no_values" };

// EAN-13, EAN-8, UPC-A (12) e GTIN-14, com o dígito de controlo certo.
export function isValidBarcode(code: string): boolean {
  if (!/^\d+$/.test(code) || ![8, 12, 13, 14].includes(code.length)) return false;
  const digits = code.split("").map(Number);
  const check = digits.pop()!;
  const sum = digits.reverse().reduce((total, digit, i) => total + digit * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

export function cleanBarcode(text: string): string {
  return text.replace(/\D/g, "");
}

type Bounds = Pick<Food, "min_g" | "typical_g" | "max_g" | "step_g">;

// Porções para produtos lidos (os alimentos da lista têm porções próprias, definidas pelo coach).
function boundsFor(group: FoodGroup, unit: "g" | "ml", kcal: number): Bounds {
  if (unit === "ml") {
    return group === "dairy"
      ? { min_g: 100, typical_g: 250, max_g: 500, step_g: 10 }
      : { min_g: 0, typical_g: 200, max_g: 500, step_g: 10 };
  }
  switch (group) {
    case "protein":
      return { min_g: 30, typical_g: 120, max_g: 250, step_g: 5 };
    case "carb":
      return kcal >= 250
        ? { min_g: 20, typical_g: 80, max_g: 200, step_g: 5 }
        : { min_g: 30, typical_g: 150, max_g: 300, step_g: 5 };
    case "vegetable":
      return { min_g: 50, typical_g: 150, max_g: 300, step_g: 10 };
    case "fruit":
      return { min_g: 50, typical_g: 120, max_g: 300, step_g: 10 };
    case "dairy":
      return { min_g: 60, typical_g: 125, max_g: 300, step_g: 5 };
    case "fat":
      return kcal >= 800
        ? { min_g: 3, typical_g: 10, max_g: 20, step_g: 1 }
        : { min_g: 5, typical_g: 20, max_g: 50, step_g: 5 };
    default:
      return { min_g: 0, typical_g: 15, max_g: 50, step_g: 5 };
  }
}

const DAIRY = ["en:dairies", "en:milks", "en:yogurts", "en:cheeses", "en:fermented-milk-products", "en:milk-substitutes", "en:plant-based-milk-alternatives"];
const BEVERAGES = ["en:beverages"];
const FRUITS = ["en:fruits", "en:fresh-fruits", "en:frozen-fruits"];
const VEGETABLES = ["en:vegetables", "en:fresh-vegetables", "en:frozen-vegetables", "en:canned-vegetables", "en:leaf-vegetables"];
const PROTEINS = ["en:meats", "en:poultries", "en:fishes", "en:seafood", "en:eggs", "en:tunas", "en:canned-fishes"];
const CARBS = ["en:cereals-and-potatoes", "en:cereals-and-their-products", "en:breads", "en:pastas", "en:rices", "en:breakfast-cereals", "en:potatoes"];
const FATS = ["en:fats", "en:vegetable-oils", "en:olive-oils", "en:butters", "en:nuts", "en:nut-butters"];

function hasAny(tags: string[], list: string[]) {
  return list.some((tag) => tags.includes(tag));
}

// Tipo do produto, detetado pelas categorias e, se não chegarem, pela proporção das macros.
export function detectFoodGroup(tags: string[], macros: { kcal: number; protein: number; carbs: number; fat: number }): FoodGroup {
  const energy = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9;
  const share = (value: number) => (energy > 0 ? value / energy : 0);
  const proteinShare = share(macros.protein * 4);
  const carbShare = share(macros.carbs * 4);
  const fatShare = share(macros.fat * 9);

  if (hasAny(tags, DAIRY)) return "dairy";
  if (hasAny(tags, BEVERAGES)) return "other";
  if (hasAny(tags, FRUITS) && !tags.includes("en:dried-fruits")) return "fruit";
  if (hasAny(tags, VEGETABLES) && macros.kcal <= 150) return "vegetable";
  if (proteinShare >= 0.4) return "protein";
  if (hasAny(tags, PROTEINS)) return "protein";
  if (fatShare >= 0.6) return "fat";
  if (carbShare >= 0.5 || hasAny(tags, CARBS)) return "carb";
  if (hasAny(tags, FATS)) return "fat";
  return "other";
}

const CATEGORY_EMOJI: [string[], string][] = [
  [["en:shrimps", "en:prawns", "en:crustaceans"], "🦐"],
  [["en:fishes", "en:fatty-fishes", "en:lean-fishes", "en:tunas", "en:canned-fishes", "en:salmons", "en:smoked-fishes"], "🐟"],
  [["en:seafood"], "🦐"],
  [["en:eggs"], "🥚"],
  [["en:sausages"], "🌭"],
  [["en:hams"], "🍖"],
  [["en:poultries", "en:chickens", "en:turkeys"], "🍗"],
  [["en:meats"], "🥩"],
  [["en:cheeses"], "🧀"],
  [["en:milks", "en:milk-substitutes", "en:yogurts", "en:fermented-milk-products"], "🥛"],
  [["en:breads"], "🍞"],
  [["en:pastas"], "🍝"],
  [["en:rices"], "🍚"],
  [["en:breakfast-cereals"], "🥣"],
  [["en:chocolates", "en:chocolate-spreads"], "🍫"],
  [["en:nuts", "en:nut-butters", "en:peanut-butters"], "🥜"],
  [["en:olive-oils", "en:vegetable-oils"], "🫒"],
  [["en:coffees"], "☕"],
  [["en:beverages"], "🥤"],
];

function categoryEmoji(tags: string[]): string | null {
  for (const [list, emoji] of CATEGORY_EMOJI) if (hasAny(tags, list)) return emoji;
  return null;
}

function numberOrNull(value: unknown): number | null {
  const parsed = typeof value === "string" ? Number(value.replace(",", ".")) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  return text || null;
}

interface OpenFoodFactsResponse {
  status?: number;
  product?: Record<string, unknown>;
}

// Resposta da API → alimento para a calculadora, ou o motivo de não dar (sem produto / sem valores).
export function parseOpenFoodFactsProduct(code: string, response: OpenFoodFactsResponse | null, fallbackName: string): ScannedProductResult {
  const product = response?.status === 1 ? response.product : undefined;
  if (!product) return { status: "not_found" };

  const nutriments = (product.nutriments ?? {}) as Record<string, unknown>;
  const protein = numberOrNull(nutriments.proteins_100g);
  const carbs = numberOrNull(nutriments.carbohydrates_100g);
  const fat = numberOrNull(nutriments.fat_100g);
  if (protein == null || carbs == null || fat == null) return { status: "no_values" };

  const kj = numberOrNull(nutriments["energy-kj_100g"]) ?? numberOrNull(nutriments.energy_100g);
  const kcal = numberOrNull(nutriments["energy-kcal_100g"]) ?? (kj != null ? kj / 4.184 : protein * 4 + carbs * 4 + fat * 9);
  // Valores impossíveis (erro de quem os escreveu na base): melhor não usar.
  if (protein + carbs + fat > 105 || kcal > 950) return { status: "no_values" };

  const tags = Array.isArray(product.categories_tags) ? (product.categories_tags as unknown[]).filter((tag): tag is string => typeof tag === "string") : [];
  const values = { kcal: round1(kcal), protein: round1(protein), carbs: round1(carbs), fat: round1(fat) };
  const group = detectFoodGroup(tags, values);
  // Líquidos (leite, bebidas) medem-se em ml: pela embalagem ("1 L", "250 g") ou, sem ela, pelas categorias.
  const quantity = (cleanText(product.quantity) ?? "").toLowerCase();
  const byQuantity = /\d\s*(ml|cl|l)\b/.test(quantity) ? "ml" : /\d\s*(g|kg)\b/.test(quantity) ? "g" : null;
  const drinkTags = (hasAny(tags, BEVERAGES) || tags.includes("en:milks")) && !tags.includes("en:beverage-preparations");
  const liquid = (group === "dairy" || group === "other") && (byQuantity ? byQuantity === "ml" : drinkTags);
  const unit = liquid ? "ml" : "g";

  const main = cleanText(product.product_name);
  const pt = cleanText(product.product_name_pt);
  const es = cleanText(product.product_name_es);
  const en = cleanText(product.product_name_en);
  const firstBrand = cleanText(String(product.brands ?? "").split(",")[0]);
  // "MERCADONA" → "Mercadona"
  const brand =
    firstBrand && firstBrand.length > 3 && firstBrand === firstBrand.toUpperCase()
      ? firstBrand.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (letter) => letter.toUpperCase())
      : firstBrand;

  return {
    status: "ok",
    food: {
      id: `off:${code}`,
      name_pt: pt ?? main ?? es ?? en ?? fallbackName,
      name_es: es ?? main ?? pt ?? en ?? fallbackName,
      name_en: en ?? main ?? pt ?? es ?? fallbackName,
      food_group: group,
      kcal: values.kcal,
      protein_g: values.protein,
      carbs_g: values.carbs,
      fat_g: values.fat,
      cooked_factor: null,
      is_cooked: false,
      unit,
      ...boundsFor(group, unit, values.kcal),
      active: true,
      order_index: 0,
      created_at: "",
      updated_at: "",
      barcode: code,
      brand,
      image_url: cleanText(product.image_front_small_url),
      emoji: categoryEmoji(tags),
    },
  };
}

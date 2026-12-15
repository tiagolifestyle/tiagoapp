// Quando o prato do cliente passa a meta da refeição (por exemplo um hambúrguer com quantidades escolhidas por ele),
// sugere baixar outras refeições do mesmo dia para o total do dia bater certo.
// Regras: só alimentos de hidratos ou gordura (arroz, massa, pão, batata, aveia, tortitas, azeite, frutos secos…);
// a proteína, os lacticínios, a fruta e os legumes nunca mudam; cada alimento baixa no máximo 40%.
import type { Food } from "./database.types";

export const MAX_CUT_RATIO = 0.4;
// Abaixo disto já não vale a pena mexer em mais nada.
const CLOSE_ENOUGH_KCAL = 10;

export interface PlanItemLike {
  id: string;
  food_name: string;
  quantity: number | string | null;
  unit: string | null;
  notes: string | null;
}

export interface PlanMealLike {
  id: string;
  name: string;
  items: PlanItemLike[];
}

export interface AdjustSuggestion {
  mealId: string;
  mealName: string;
  item: PlanItemLike;
  food: Food;
  from: number;
  to: number;
  unit: string | null;
  kcalCut: number;
}

export interface Compensation {
  excess: number; // kcal acima da meta da refeição
  suggestions: AdjustSuggestion[];
  remaining: number; // kcal que ainda ficam acima depois do ajuste (≤ 0 = na meta)
}

function normalize(text: string | null | undefined) {
  return (text ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Alimentos que se podem baixar, pelo nome que o coach escreveu (pt/es/en).
// raw/cooked: o mesmo alimento pesado em cru ou já cozinhado; "hint" = só se o nome ou a nota disserem qual é.
interface Rule {
  test: RegExp;
  any?: string;
  raw?: string;
  cooked?: string;
  needsHint?: boolean;
}

const RULES: Rule[] = [
  { test: /tortitas?\b.*\b(milho|maiz)|corn cake/, any: "Tortitas de milho" },
  { test: /tortitas?\b|rice cake/, any: "Tortitas de arroz" },
  { test: /batata-doce|batata doce|boniato|sweet potato/, raw: "Batata-doce (crua)", cooked: "Batata-doce (cozida)" },
  { test: /\bbatatas?\b|\bpatatas?\b|\bpotato/, raw: "Batata (crua)", cooked: "Batata (cozida)" },
  { test: /arroz integral|brown rice/, raw: "Arroz integral (cru)", cooked: "Arroz integral (cozido)", needsHint: true },
  { test: /basmati/, raw: "Arroz basmati (cru)", cooked: "Arroz basmati (cozido)", needsHint: true },
  { test: /\barroz\b|\brice\b/, raw: "Arroz branco (cru)", cooked: "Arroz branco (cozido)", needsHint: true },
  {
    test: /(\bmassa\b|\bpasta\b|esparguete|espagueti|spaghetti).*integral|whole.?wheat pasta/,
    raw: "Massa integral (crua)",
    cooked: "Massa integral (cozida)",
    needsHint: true,
  },
  {
    test: /\bmassa\b|\bpasta\b|esparguete|espagueti|spaghetti|macarr|\bpenne\b|fusilli|tagliatelle|talharim|tallarin/,
    raw: "Massa / esparguete (crua)",
    cooked: "Massa / esparguete (cozida)",
    needsHint: true,
  },
  { test: /cuscuz|cuscus|couscous/, raw: "Cuscuz (cru)", cooked: "Cuscuz (cozido)", needsHint: true },
  { test: /quinoa/, raw: "Quinoa (crua)", cooked: "Quinoa (cozida)", needsHint: true },
  { test: /nhoque|noqui|gnocchi/, any: "Nhoque de batata" },
  { test: /muesli|granola/, any: "Muesli crunchy sem açúcar" },
  { test: /aveia|avena|\boats?\b/, any: "Aveia em flocos" },
  { test: /tortilha|tortilla de trigo|\bwraps?\b/, any: "Tortilha de trigo (wrap)" },
  { test: /\b(pao|pan)\b.*hamburg|burger bun/, any: "Pão de hambúrguer com sésamo" },
  { test: /pao de forma|pan de molde|\b(pao|pan)\b.*integral|integral.*\b(pao|pan)\b|wholemeal bread|whole.?wheat bread/, any: "Pão de forma integral" },
  { test: /\bpao\b|\bpan\b|\bbread\b|baguete|baguette/, any: "Pão branco (barra)" },
  { test: /azeite|aceite|olive oil/, any: "Azeite" },
  {
    test: /manteiga de amendoim|creme de amendoim|crema de cacahuete|mantequilla de cacahuete|peanut butter/,
    any: "Manteiga de amendoim 100%",
  },
  { test: /\bmanteiga\b|mantequilla|\bbutter\b/, any: "Manteiga" },
  { test: /abacate|aguacate|avocado/, any: "Abacate" },
  { test: /amendoas?|almendras?|almonds?/, any: "Amêndoas" },
  { test: /\bnoz\b|\bnozes\b|\bnuez\b|nueces|walnuts?/, any: "Nozes" },
  { test: /chocolate negro|chocolate preto|dark chocolate/, any: "Chocolate negro 85%" },
];

// A quantidade está em cru (false), já cozinhada (true) ou não se sabe (null)?
function cookedState(name: string, notes: string): boolean | null {
  if (/\bcrus?\b|\bcruas?\b|em cru|en crudo|\bcrud[oa]s?\b|\braw\b|em seco|en seco/.test(name)) return false;
  if (/cozid|cocid|assad|asad|cozinhad|cocinad|grelhad|\bboiled\b|\bcooked\b|\bbaked\b/.test(name)) return true;
  if (/peso ya|ja cozid|ya cocid|peso cozid|peso cocid|peso cozinhad/.test(notes)) return true;
  if (/em cru|en crudo|\braw\b/.test(notes)) return true; // "≈175 g em cru" → a quantidade é a cozinhada
  if (/cozid|cocid|cozinhad|cocinad|\bcooked\b/.test(notes)) return false; // "≈430g cozido" → a quantidade é a crua
  return null;
}

// O alimento da lista que corresponde a um alimento do plano (só hidratos e gorduras), ou null.
export function matchPlanFood(item: PlanItemLike, foods: Food[]): Food | null {
  const name = normalize(item.food_name);
  const notes = normalize(item.notes);
  const rule = RULES.find((candidate) => candidate.test.test(name));
  if (!rule) return null;
  let foodName = rule.any;
  if (!foodName) {
    const cooked = cookedState(name, notes);
    if (cooked == null && rule.needsHint) return null;
    foodName = cooked ? rule.cooked : rule.raw;
  }
  const food = foods.find((candidate) => candidate.name_pt === foodName);
  if (!food || (food.food_group !== "carb" && food.food_group !== "fat")) return null;
  return food;
}

function stepFor(quantity: number) {
  return quantity >= 20 ? 5 : 1;
}

// Sugestão para tirar `excessKcal` às outras refeições do dia (as maiores primeiro, cada alimento até −40%).
export function planCompensation(excessKcal: number, meals: PlanMealLike[], foods: Food[]): Compensation {
  const candidates: { meal: PlanMealLike; item: PlanItemLike; food: Food; quantity: number; kcal: number }[] = [];
  for (const meal of meals) {
    for (const item of meal.items) {
      const quantity = Number(item.quantity);
      if (!(quantity > 0) || normalize(item.unit) !== "g") continue;
      const food = matchPlanFood(item, foods);
      if (!food) continue;
      candidates.push({ meal, item, food, quantity, kcal: (quantity * Number(food.kcal)) / 100 });
    }
  }
  candidates.sort((a, b) => b.kcal - a.kcal);

  let need = excessKcal;
  const suggestions: AdjustSuggestion[] = [];
  for (const candidate of candidates) {
    if (need <= CLOSE_ENOUGH_KCAL) break;
    const perGram = Number(candidate.food.kcal) / 100;
    if (!(perGram > 0)) continue;
    const step = stepFor(candidate.quantity);
    const lowest = candidate.quantity * (1 - MAX_CUT_RATIO);
    let to = Math.round(Math.max(candidate.quantity - need / perGram, lowest) / step) * step;
    if (to < lowest) to += step;
    if (to >= candidate.quantity) continue;
    const kcalCut = (candidate.quantity - to) * perGram;
    need -= kcalCut;
    suggestions.push({
      mealId: candidate.meal.id,
      mealName: candidate.meal.name,
      item: candidate.item,
      food: candidate.food,
      from: candidate.quantity,
      to,
      unit: candidate.item.unit,
      kcalCut: Math.round(kcalCut),
    });
  }
  return { excess: Math.round(excessKcal), suggestions, remaining: Math.round(need) };
}

// "≈430g cozido" → "≈300g cozido" e "≈6 tortitas" → "≈4 tortitas" quando a quantidade muda na mesma proporção.
export function scaleApproxNote(note: string | null, ratio: number): string | null {
  if (!note || ratio === 1) return note;
  return note.replace(/≈\s?(\d+(?:[.,]\d+)?)(\s?g\b)?/g, (_match, value: string, grams: string | undefined) => {
    const scaled = Number(value.replace(",", ".")) * ratio;
    const rounded = grams ? Math.round(scaled / 5) * 5 : Math.max(1, Math.round(scaled));
    return `≈${rounded}${grams ?? ""}`;
  });
}

// Calorias que um ajuste aceite tirou a uma refeição do plano (para o total do dia).
// Devolve null se algum alimento já não for reconhecido.
export function adjustmentKcalCut(
  meal: PlanMealLike,
  items: { item_id: string; from: number; to: number }[],
  foods: Food[]
): number | null {
  let cut = 0;
  for (const adjusted of items) {
    const item = meal.items.find((candidate) => candidate.id === adjusted.item_id);
    const food = item ? matchPlanFood(item, foods) : null;
    if (!food) return null;
    cut += ((Number(adjusted.from) - Number(adjusted.to)) * Number(food.kcal)) / 100;
  }
  return cut;
}

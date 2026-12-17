// "Trocar alimento" (só para ver): o cliente toca num alimento do plano e vê alternativas do mesmo tipo
// com as MESMAS calorias. O plano não muda e nada fica guardado.
// Regras: as calorias mandam (gramas calculados para dar as mesmas kcal); a diferença de macros aparece só
// para informar e, se a proteína cair muito (mais de 25%), a alternativa fica marcada.
// Os legumes trocam por outros legumes com os mesmos gramas.
import type { Food, FoodGroup } from "./database.types";
import type { PlanItemLike } from "./mealAdjust";

// Proteína mínima da linha original para o aviso "menos proteína" fazer sentido (g).
const PROTEIN_FLAG_MIN_G = 8;
const PROTEIN_FLAG_RATIO = 0.75;
const MAX_OPTIONS = 18;

function normalize(text: string | null | undefined) {
  return (text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// Linhas genéricas do plano ("Salada", "Legumes salteados", "Proteína à escolha"…): ficam sem troca.
const GENERIC =
  /legumes|verduras|salada|ensalada|\bsopa\b|a escolha|a eleccion|habitual|hidratos:|proteina grelhada|proteina a la plancha|^fruta\b|fruta picada|omelete de|tortilla de \d|papas de aveia|tomate e abacate|espinafres e cogumelos/;

interface Rule {
  test: RegExp;
  any?: string;
  raw?: string;
  cooked?: string;
}

// Do nome que o coach escreveu (pt/es/en) para o alimento da lista. A ordem importa: o mais específico primeiro.
const RULES: Rule[] = [
  // Proteína
  { test: /fiambre|jamon de (pavo|pollo)|cold cuts?|deli (turkey|chicken)/, any: "Fiambre de peito de peru/frango" },
  { test: /\bwhey\b|proteina em po|proteina en polvo|protein powder/, any: "Proteína whey (pó)" },
  { test: /\bclaras?\b|egg whites?/, any: "Claras de ovo" },
  { test: /\bovos?\b|\bhuevos?\b|\beggs?\b/, any: "Ovo inteiro" },
  { test: /(atum|atun|tuna).*(fresco|grelhad|plancha|steak)|(fresco|grelhad).*(atum|atun)/, raw: "Atum fresco (cru)", cooked: "Atum fresco (cozinhado)" },
  { test: /\batum\b|\batun\b|\btuna\b/, any: "Atum ao natural (lata, escorrido)" },
  { test: /salmao|salmon/, raw: "Salmão (cru)", cooked: "Salmão (cozinhado)" },
  { test: /pescada|merluza|\bhake\b/, raw: "Pescada (crua)", cooked: "Pescada (cozinhada)" },
  { test: /bacalhau|bacalao|\bcod\b/, raw: "Bacalhau fresco (cru)", cooked: "Bacalhau fresco (cozinhado)" },
  { test: /dourada|robalo|dorada|lubina|sea ?bream|sea ?bass/, raw: "Dourada / robalo (cru)", cooked: "Dourada / robalo (cozinhado)" },
  { test: /camarao|gambas?|langostinos?|shrimps?|prawns?/, raw: "Camarão (cru)", cooked: "Camarão (cozinhado)" },
  { test: /hamburguer vegetal|hamburguesa vegetal|veggie burger/, any: "Hambúrguer vegetal" },
  { test: /\bperu\b|\bpavo\b|turkey/, raw: "Peito de peru (cru)", cooked: "Peito de peru (cozinhado)" },
  { test: /coxa de frango|muslo de pollo|chicken thigh/, raw: "Coxa de frango sem pele (crua)", cooked: "Coxa de frango sem pele (cozinhada)" },
  { test: /frango|pollo|chicken/, raw: "Peito de frango (cru)", cooked: "Peito de frango (cozinhado)" },
  {
    test: /(carne picada|picada|mince|ground beef).*15 ?%/,
    any: "Carne picada de novilho 15% gordura (crua)",
  },
  {
    test: /(carne picada|picada|mince|ground beef).*10 ?%/,
    raw: "Carne picada de novilho 10% gordura (crua)",
    cooked: "Carne picada de novilho 10% gordura (cozinhada)",
  },
  {
    test: /carne picada|\bpicada\b|mince|ground beef/,
    raw: "Carne picada de novilho 5% gordura (crua)",
    cooked: "Carne picada de novilho 5% gordura (cozinhada)",
  },
  { test: /\bbife\b|\bvaca\b|ternera|novilho|\bbeef\b|\bsteak\b|filete de/, raw: "Bife de vaca magro (cru)", cooked: "Bife de vaca magro (cozinhado)" },
  { test: /lombo|\blomo\b|porco|cerdo|\bpork\b/, raw: "Lombo de porco (cru)", cooked: "Lombo de porco (cozinhado)" },
  { test: /\btofu\b/, any: "Tofu firme" },

  // Legumes (antes do feijão e do pão por causa de "feijão-verde" e "judías verdes")
  { test: /feijao-verde|feijao verde|judias verdes|green beans/, any: "Feijão-verde" },
  { test: /brocol|broccoli/, any: "Brócolos" },
  { test: /curgete|courgette|calabacin|zucchini/, any: "Curgete" },
  { test: /cenoura|zanahoria|carrot/, any: "Cenoura" },
  { test: /espinafre|espinaca|spinach/, any: "Espinafres" },
  { test: /pimento|pimiento|bell pepper/, any: "Pimento" },
  { test: /\btomates?\b|tomato/, any: "Tomate" },
  { test: /alface|lechuga|lettuce/, any: "Alface" },
  { test: /rucula|rocket|arugula/, any: "Rúcula" },
  { test: /\bpepino\b|cucumber/, any: "Pepino" },
  { test: /cebola|cebolla|\bonions?\b/, any: "Cebola" },
  { test: /cogumelo|champinon|seta|mushroom/, any: "Cogumelos" },
  { test: /couve-flor|couve flor|coliflor|cauliflower/, any: "Couve-flor" },
  { test: /espargo|esparrago|asparagus/, any: "Espargos" },
  { test: /beringela|berenjena|aubergine|eggplant/, any: "Beringela" },
  { test: /abobora|calabaza|pumpkin/, any: "Abóbora" },

  // Hidratos
  { test: /tortitas?\b.*\b(milho|maiz)|tortas? de milho|corn cakes?/, any: "Tortitas de milho" },
  { test: /tortitas?\b|rice cakes?/, any: "Tortitas de arroz" },
  { test: /batata-doce|batata doce|boniato|sweet potato/, raw: "Batata-doce (crua)", cooked: "Batata-doce (cozida)" },
  { test: /nhoque|noqui|gnocchi/, any: "Nhoque de batata" },
  { test: /\bbatatas?\b|\bpatatas?\b|\bpotato/, raw: "Batata (crua)", cooked: "Batata (cozida)" },
  { test: /arroz integral|brown rice/, raw: "Arroz integral (cru)", cooked: "Arroz integral (cozido)" },
  { test: /basmati/, raw: "Arroz basmati (cru)", cooked: "Arroz basmati (cozido)" },
  { test: /\barroz\b|\brice\b/, raw: "Arroz branco (cru)", cooked: "Arroz branco (cozido)" },
  {
    test: /(\bmassa\b|\bpasta\b|esparguete|espagueti|spaghetti).*integral|whole.?wheat pasta/,
    raw: "Massa integral (crua)",
    cooked: "Massa integral (cozida)",
  },
  {
    test: /\bmassa\b|\bpasta\b|esparguete|espagueti|spaghetti|macarr|\bpenne\b|fusilli|tagliatelle|talharim|tallarin/,
    raw: "Massa / esparguete (crua)",
    cooked: "Massa / esparguete (cozida)",
  },
  { test: /cuscuz|cuscus|couscous/, raw: "Cuscuz (cru)", cooked: "Cuscuz (cozido)" },
  { test: /quinoa/, raw: "Quinoa (crua)", cooked: "Quinoa (cozida)" },
  { test: /lentilha|lenteja|lentil/, any: "Lentilhas cozidas" },
  { test: /grao-de-bico|grao de bico|garbanzo|chickpea/, any: "Grão-de-bico cozido (frasco)" },
  { test: /feijao|alubias|judias|\bbeans\b/, any: "Feijão cozido (frasco)" },
  { test: /milho doce|maiz dulce|sweet ?corn/, any: "Milho doce (lata, escorrido)" },
  { test: /granola/, any: "Granola" },
  { test: /muesli/, any: "Muesli crunchy sem açúcar" },
  { test: /aveia|avena|\boats?\b/, any: "Aveia em flocos" },
  { test: /tortilha|tortilla de trigo|\bwraps?\b/, any: "Tortilha de trigo (wrap)" },
  { test: /\b(pao|pan)\b.*hamburg|burger bun/, any: "Pão de hambúrguer com sésamo" },
  {
    test: /pao de forma|pan de molde|torradas? integra|\b(pao|pan)\b.*integral|integral.*\b(pao|pan)\b|wholemeal bread|whole.?wheat bread/,
    any: "Pão de forma integral",
  },
  { test: /\bpao\b|\bpan\b|\bbread\b|baguete|baguette|torrada|tostada/, any: "Pão branco (barra)" },

  // Fruta
  { test: /frutos vermelhos|frutos rojos|frutos del bosque|\bberries\b/, any: "Frutos vermelhos" },
  { test: /banana|platano/, any: "Banana" },
  { test: /\bmaca\b|manzana|\bapple/, any: "Maçã" },
  { test: /\bkiwi/, any: "Kiwi" },
  { test: /laranja|naranja|\borange/, any: "Laranja" },
  { test: /\bperas?\b|\bpears?\b/, any: "Pera" },
  { test: /morango|fresas?\b|strawberr/, any: "Morangos" },
  { test: /\buvas?\b|grapes?/, any: "Uvas" },
  { test: /mirtilo|arandano|blueberr/, any: "Mirtilos" },
  { test: /ananas|\bpina\b|pineapple/, any: "Ananás" },
  { test: /\bmanga\b|\bmango\b/, any: "Manga" },

  // Lacticínios
  { test: /bebida de soja|leche de soja|soy milk/, any: "Bebida de soja sem açúcar" },
  { test: /(leite|leche|milk).*(magro|desnatad|skim)/, any: "Leite magro" },
  { test: /\bleite\b|\bleche\b|\bmilk\b/, any: "Leite meio-gordo" },
  { test: /\bskyr\b/, any: "Skyr natural" },
  { test: /(iogurte|yogur|yoghurt|yogurt).*(soja|soy)/, any: "Iogurte de soja natural" },
  { test: /(iogurte|yogur|yoghurt|yogurt).*(proteic|proteina|protein)/, any: "Iogurte proteico sem lactose" },
  { test: /(iogurte|yogur|yoghurt|yogurt).*(grego|griego|greek)/, any: "Iogurte grego natural 0%" },
  { test: /(iogurte|yogur|yoghurt|yogurt).*(magro|desnatad|0 ?%|low.?fat)/, any: "Iogurte natural magro" },
  { test: /iogurte|yogur|yoghurt|yogurt/, any: "Iogurte natural" },
  { test: /queijo fresco batido|queso fresco batido|quark/, any: "Queijo fresco batido 0%" },
  { test: /cottage/, any: "Queijo cottage" },
  { test: /burrata/, any: "Burrata" },
  { test: /mozzarella/, any: "Mozzarella fresca" },
  { test: /parmes|parmigiano/, any: "Parmesão ralado" },
  { test: /cheddar/, any: "Queijo cheddar (fatias)" },
  { test: /edam|flamengo/, any: "Queijo Edam / flamengo" },

  // Gorduras
  { test: /azeite|aceite|olive oil/, any: "Azeite" },
  {
    test: /manteiga de amendoim|creme de amendoim|crema de cacahuete|mantequilla de cacahuete|peanut butter/,
    any: "Manteiga de amendoim 100%",
  },
  { test: /\bmanteiga\b|mantequilla|\bbutter\b/, any: "Manteiga" },
  { test: /abacate|aguacate|avocado/, any: "Abacate" },
  { test: /frutos secos|nueces variadas|mixed nuts/, any: "Frutos secos mistos (sem sal)" },
  { test: /amendoas?|almendras?|almonds?/, any: "Amêndoas" },
  { test: /\bnoz\b|\bnozes\b|\bnuez\b|nueces|walnuts?/, any: "Nozes" },
  { test: /chocolate negro|chocolate preto|dark chocolate/, any: "Chocolate negro 85%" },
  { test: /azeitona|aceituna|\bolives\b/, any: "Azeitonas kalamata" },
  { test: /\bchia\b/, any: "Sementes de chia" },
];

// A quantidade está em cru (false) ou já cozinhada (true)? Sem pista, conta como cozinhada.
function isCookedQuantity(name: string, notes: string): boolean {
  if (/\bcrus?\b|\bcruas?\b|em cru|en crudo|\bcrud[oa]s?\b|\braw\b|em seco|en seco/.test(name)) return false;
  if (/cozid|cocid|assad|asad|cozinhad|cocinad|grelhad|estufad|desfiad|\bpure\b|\bboiled\b|\bcooked\b|\bbaked\b/.test(name)) return true;
  if (/peso ya|ja cozid|ya cocid|peso cozid|peso cocid|peso cozinhad/.test(notes)) return true;
  if (/em cru|en crudo|\braw\b|em seco|en seco|\bsecas?\b/.test(notes)) {
    // "≈ 175 g em cru" → a quantidade é a cozinhada; "Peso em seco" → a quantidade é a crua.
    return !/^peso em seco|^peso en seco/.test(notes);
  }
  if (/cozid|cocid|cozinhad|cocinad|\bcooked\b/.test(notes)) return false; // "≈430g cozido" → a quantidade é a crua
  return true;
}

// Peso de 1 unidade (g, parte comestível) para linhas em "un", "fatias", "colher"…
const UNIT_WEIGHT: Record<string, number> = {
  "Ovo inteiro": 55,
  "Claras de ovo": 33,
  Banana: 120,
  "Maçã": 150,
  Kiwi: 75,
  Laranja: 140,
  Pera: 150,
  "Tortitas de milho": 8,
  "Tortitas de arroz": 8,
  "Atum ao natural (lata, escorrido)": 56,
  "Iogurte natural": 125,
  "Iogurte natural magro": 125,
  "Iogurte grego natural 0%": 125,
  "Iogurte de soja natural": 125,
  "Proteína whey (pó)": 30,
  "Fiambre de peito de peru/frango": 10,
  "Pão de forma integral": 30,
  "Pão branco (barra)": 30,
};

// Alimentos que se contam às unidades: na lista de alternativas aparece "≈ 2 ovos".
export type SwapUnitKind = "egg" | "eggWhite" | "can" | "yogurt" | "piece";
const COUNTABLE: Record<string, { grams: number; kind: SwapUnitKind }> = {
  "Ovo inteiro": { grams: 55, kind: "egg" },
  "Claras de ovo": { grams: 33, kind: "eggWhite" },
  "Atum ao natural (lata, escorrido)": { grams: 56, kind: "can" },
  "Iogurte natural": { grams: 125, kind: "yogurt" },
  "Iogurte natural magro": { grams: 125, kind: "yogurt" },
  "Iogurte grego natural 0%": { grams: 125, kind: "yogurt" },
  "Iogurte de soja natural": { grams: 125, kind: "yogurt" },
  Banana: { grams: 120, kind: "piece" },
  "Maçã": { grams: 150, kind: "piece" },
  Kiwi: { grams: 75, kind: "piece" },
  Laranja: { grams: 140, kind: "piece" },
  Pera: { grams: 150, kind: "piece" },
  "Tortitas de milho": { grams: 8, kind: "piece" },
  "Tortitas de arroz": { grams: 8, kind: "piece" },
};

// Tipos dentro de cada grupo: o arroz troca por massa ou batata, não por pão; o azeite por abacate ou frutos secos…
type Subgroup =
  | "mainProtein"
  | "coldCut"
  | "proteinPowder"
  | "side"
  | "bread"
  | "oil"
  | "wholeFat"
  | "fruit"
  | "milk"
  | "yogurt"
  | "cheese"
  | "vegetable";

const BREAD = /^(pao|tortilha|tortitas|aveia|muesli|granola)/;
const SIDE = /^(arroz|massa|cuscuz|quinoa|batata|nhoque|grao|lentilhas|feijao cozido|milho doce)/;
// Nunca aparecem como alternativa (ingredientes de prato, conservas, temperos).
const NOT_AN_ALTERNATIVE =
  /^(tagliarini|anchovas|bacon|pepino de conserva|alcaparras|tomate em conserva|rabanete|milho doce|cebola)/;
// Em vez de azeite: gorduras de cozinhar, abacate, azeitonas e frutos secos (chocolate e chia não).
const NOT_FOR_OIL = /^(chocolate|sementes de chia)/;
const BURGER_BUN = /^pao de hamburguer/;

function subgroupOf(food: Food): Subgroup | null {
  const name = normalize(food.name_pt);
  switch (food.food_group as FoodGroup) {
    case "protein":
      if (name.startsWith("fiambre")) return "coldCut";
      if (name.startsWith("proteina whey")) return "proteinPowder";
      return "mainProtein";
    case "carb":
      if (BREAD.test(name)) return "bread";
      if (SIDE.test(name)) return "side";
      return null;
    case "fat":
      if (/^(azeite|manteiga$|maionese)/.test(name)) return "oil";
      if (/^bacon/.test(name)) return null;
      return "wholeFat";
    case "fruit":
      return "fruit";
    case "dairy":
      if (/^(leite|bebida)/.test(name)) return "milk";
      if (/^(iogurte|skyr|queijo fresco|queijo cottage)/.test(name)) return "yogurt";
      return "cheese";
    case "vegetable":
      return "vegetable";
    default:
      return null;
  }
}

// Que tipos aparecem como alternativa de cada tipo.
const ALLOWED: Record<Subgroup, Subgroup[]> = {
  mainProtein: ["mainProtein"],
  coldCut: ["coldCut", "mainProtein"],
  proteinPowder: ["proteinPowder", "yogurt"],
  side: ["side"],
  bread: ["bread"],
  oil: ["oil", "wholeFat"],
  wholeFat: ["wholeFat"],
  fruit: ["fruit"],
  milk: ["milk"],
  yogurt: ["yogurt"],
  cheese: ["cheese"],
  vegetable: ["vegetable"],
};
// Fiambre: só as proteínas "de sandes" (atum, ovo, frango e peru já cozinhados).
const COLD_CUT_ALTERNATIVES = new Set([
  "Atum ao natural (lata, escorrido)",
  "Ovo inteiro",
  "Claras de ovo",
  "Peito de frango (cozinhado)",
  "Peito de peru (cozinhado)",
]);

export interface SwapSource {
  food: Food;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SwapOption {
  food: Food;
  grams: number;
  // Peso na outra forma: para alimentos crus, quanto fica cozinhado; para cozinhados, quanto pesava em cru.
  otherStateGrams: number | null;
  units: { count: number; kind: SwapUnitKind } | null;
  diff: { protein: number; carbs: number; fat: number };
  lowProtein: boolean;
}

export interface SwapResult {
  source: SwapSource;
  // "kcal" = mesmas calorias; "grams" = legumes, mesmos gramas.
  mode: "kcal" | "grams";
  options: SwapOption[];
}

function per100(food: Food, grams: number) {
  const factor = grams / 100;
  return {
    kcal: Number(food.kcal) * factor,
    protein: Number(food.protein_g) * factor,
    carbs: Number(food.carbs_g) * factor,
    fat: Number(food.fat_g) * factor,
  };
}

function approxGramsFromNote(notes: string): number | null {
  if (/cozid|cocid|cozinhad|cocinad|cru\b|crudo|\braw\b|cooked/.test(notes)) return null;
  const match = notes.match(/≈\s*(\d+(?:[.,]\d+)?)\s*g\b/);
  return match ? Number(match[1].replace(",", ".")) : null;
}

// O alimento da lista e os gramas de uma linha do plano, ou null se a linha não se reconhece.
export function matchSwapSource(item: PlanItemLike, foods: Food[]): SwapSource | null {
  const quantity = Number(item.quantity);
  if (!(quantity > 0)) return null;
  const name = normalize(item.food_name);
  const notes = normalize(item.notes);
  const unit = normalize(item.unit);
  if (!name || GENERIC.test(name)) return null;

  // "2 fatias de peito de peru/frango" é fiambre.
  const isSlices = /fatia|loncha|slice/.test(unit);
  const rule =
    isSlices && /peru|frango|pavo|pollo|turkey|chicken/.test(name)
      ? RULES[0]
      : RULES.find((candidate) => candidate.test.test(name));
  if (!rule) return null;
  const foodName = rule.any ?? (isCookedQuantity(name, notes) ? rule.cooked : rule.raw);
  const food = foods.find((candidate) => candidate.active !== false && candidate.name_pt === foodName);
  if (!food) return null;

  let grams: number | null = null;
  if (unit === "g" || unit === "ml" || unit === "gr" || unit === "gramas") grams = quantity;
  else if (/colher de cha|cucharadita|teaspoon|c\. cha/.test(unit)) grams = quantity * 5;
  else if (/colher de sopa|cucharada|tablespoon|c\. sopa/.test(unit)) grams = quantity * 10;
  else if (/^(un|und|ud|uds|unidades?|units?|pcs|scoops?|latas?|cans?)$/.test(unit) || isSlices) {
    grams = approxGramsFromNote(notes);
    if (grams == null) {
      const weight = UNIT_WEIGHT[food.name_pt];
      if (!weight) return null;
      const small = /pequen|small/.test(name) ? 0.75 : 1;
      grams = quantity * weight * small;
    }
  }
  if (!grams || grams <= 0) return null;
  return { food, grams, ...per100(food, grams) };
}

function roundGrams(grams: number) {
  return grams < 30 ? Math.max(1, Math.round(grams)) : Math.round(grams / 5) * 5;
}

function otherState(food: Food, grams: number): number | null {
  const factor = Number(food.cooked_factor);
  if (!(factor > 0)) return null;
  const value = food.is_cooked ? grams / factor : grams * factor;
  return Math.round(value / 5) * 5;
}

// Mesmo alimento noutra forma ("Arroz basmati (cru)" e "(cozido)") → mesma base.
export function swapBaseName(name: string): string {
  return name.replace(/\s*\((crua?s?|cozid[oa]s?|cozinhad[oa]s?|crud[oa]s?|cocid[oa]s?|cocinad[oa]s?|raw|cooked)\)\s*$/i, "").trim();
}

// As alternativas de uma linha do plano, ou null se não há troca para ela.
export function swapOptions(item: PlanItemLike, foods: Food[]): SwapResult | null {
  const source = matchSwapSource(item, foods);
  if (!source) return null;
  const subgroup = subgroupOf(source.food);
  if (!subgroup) return null;
  const allowed = ALLOWED[subgroup];
  const sourceBase = swapBaseName(source.food.name_pt);
  const mode: SwapResult["mode"] = subgroup === "vegetable" ? "grams" : "kcal";
  // Cru com cru, cozinhado com cozinhado. Atum de lata ou leguminosas de frasco contam como "já cozinhados".
  const targetCooked = source.food.is_cooked || isSourceCookedLike(source.food);

  const eligible = foods.filter((food) => {
    if (food.active === false || food.id === source.food.id) return false;
    if (swapBaseName(food.name_pt) === sourceBase) return false;
    const name = normalize(food.name_pt);
    if (NOT_AN_ALTERNATIVE.test(name)) return false;
    if (subgroup === "oil" && NOT_FOR_OIL.test(name)) return false;
    // Pão de hambúrguer só aparece quando a linha também é pão de hambúrguer.
    if (BURGER_BUN.test(name) && !BURGER_BUN.test(normalize(source.food.name_pt))) return false;
    const group = subgroupOf(food);
    if (!group || !allowed.includes(group)) return false;
    if (subgroup === "coldCut" && group !== "coldCut" && !COLD_CUT_ALTERNATIVES.has(food.name_pt)) return false;
    return Number(food.kcal) > 0;
  });
  // Um só por alimento: das duas formas ("Batata (crua)" / "(cozida)"), a que bate com a linha do plano.
  const byBase = new Map<string, Food>();
  for (const food of eligible) {
    const base = swapBaseName(food.name_pt);
    const current = byBase.get(base);
    if (!current || (current.is_cooked !== targetCooked && food.is_cooked === targetCooked)) byBase.set(base, food);
  }
  const candidates = [...byBase.values()];

  // Quantidades absurdas (por ex. 15 claras em vez de um peixe) não aparecem: no máximo 1,5× a porção máxima
  // do alimento (proporcionalmente mais se a linha do plano também já for grande).
  const sourceScale = Math.max(1, source.grams / Math.max(1, Number(source.food.max_g) || source.grams));
  const fits = (food: Food, grams: number) => !(Number(food.max_g) > 0) || grams <= 1.5 * Number(food.max_g) * sourceScale;

  const options: SwapOption[] = candidates.flatMap((food): SwapOption[] => {
    const rawGrams = mode === "grams" ? source.grams : (source.kcal / Number(food.kcal)) * 100;
    if (!fits(food, rawGrams)) return [];
    const grams = roundGrams(rawGrams);
    const totals = per100(food, rawGrams);
    const diff = {
      protein: totals.protein - source.protein,
      carbs: totals.carbs - source.carbs,
      fat: totals.fat - source.fat,
    };
    const countable = COUNTABLE[food.name_pt];
    const count = countable ? Math.round((rawGrams / countable.grams) * 2) / 2 : 0;
    return [
      {
        food,
        grams,
        otherStateGrams: otherState(food, rawGrams),
        units: countable && count >= 0.5 ? { count, kind: countable.kind } : null,
        diff,
        lowProtein:
          mode === "kcal" && source.protein >= PROTEIN_FLAG_MIN_G && totals.protein < source.protein * PROTEIN_FLAG_RATIO,
      },
    ];
  });

  // As mais parecidas primeiro; as que ficam com pouca proteína no fim.
  const score = (option: SwapOption) =>
    (option.lowProtein ? 1000 : 0) +
    2 * Math.abs(option.diff.protein) +
    Math.abs(option.diff.carbs) +
    2 * Math.abs(option.diff.fat);
  options.sort((a, b) => (mode === "grams" ? a.food.order_index - b.food.order_index : score(a) - score(b)));
  return options.length > 0 ? { source, mode, options: options.slice(0, MAX_OPTIONS) } : null;
}

// Atum de lata e leguminosas de frasco já vêm prontos: as alternativas aparecem na forma cozinhada.
function isSourceCookedLike(food: Food): boolean {
  return /\b(frasco|lata)\b|lentilhas cozidas/.test(normalize(food.name_pt));
}

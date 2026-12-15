// Ícone de cada alimento no "Criar o meu prato", escolhido pelo nome (pt/es/en).
// A ordem conta: as regras mais específicas vêm primeiro (ex.: "batata-doce" antes de "batata").
// Se nenhuma regra reconhecer o nome, fica o ícone do tipo do alimento.
import type { FoodGroup } from "./database.types";

export const FOOD_GROUP_EMOJI: Record<FoodGroup, string> = {
  protein: "🍗",
  carb: "🍚",
  vegetable: "🥦",
  fruit: "🍎",
  dairy: "🥛",
  fat: "🫒",
  other: "🍯",
};

const RULES: [RegExp, string][] = [
  // Hambúrguer: pão e hambúrguer vegetal antes da carne e do pão
  [/\b(pao|pan) de hamburg|burger bun/, "🍔"],
  [/hamburguer vegetal|hamburguesa vegetal|plant-based burger|veggie burger/, "🌱"],
  // Molhos antes de tomate
  [/ketchup|\bmolho|\bsalsa\b|tomate frito|tomato sauce|mostarda|mostaza|mustard|maionese|mayonesa|mayonnaise/, "🥫"],
  // Marisco e peixe
  [/camara|gamba|langostino|shrimp|prawn|marisco|seafood/, "🦐"],
  [/salmao|salmon|pescada|merluza|\bhake|bacalhau|bacalao|\bcod\b|\batum|\batun|\btuna|peixe|pescado|\bfish|sardinh|sardina|sardine|dourada|dorada|robalo|lubina|\btruta|trucha|trout|cavala|caballa|mackerel|linguado|lenguado|\bpanga|tilapia|anchova|anchoa|boqueron/, "🐟"],
  // Ovos
  [/\bovos?\b|huevo|\beggs?\b|\bclaras?\b|egg white/, "🥚"],
  // Proteína em pó e tofu
  [/whey|proteina em po|proteina en polvo|protein powder/, "🥤"],
  [/\btofu/, "🫘"],
  // Enchidos e fiambre de porco
  [/bacon|panceta|toucinho/, "🥓"],
  [/salsicha|salchicha|sausage|longaniza|chourico|chorizo/, "🌭"],
  [/presunto|jamon|\bham\b/, "🍖"],
  // Aves (inclui fiambre de peru/frango)
  [/frango|pollo|chicken|\bperu\b|\bpavo\b|turkey/, "🍗"],
  // Carne vermelha
  [/picada|\bbife|novilho|ternera|\bvaca\b|\bbeef|porco|cerdo|\bpork|\blombo\b|\blomo\b|steak|hamburguer|hamburguesa|burger|\bcarne\b|\bmeat\b/, "🥩"],
  // Hidratos
  [/tortitas?|rice cake|corn cake/, "🍘"],
  [/nhoque|noqui|gnocchi/, "🍝"],
  [/batata-doce|batata doce|boniato|sweet potato/, "🍠"],
  [/batata|patata|potato/, "🥔"],
  [/arroz|\brice\b/, "🍚"],
  [/\bmassa\b|esparguete|espagueti|spaghetti|\bpasta\b|macarra|macarron|tallarin|noodle/, "🍝"],
  [/muesli|granola|cereais|cereales|cereal/, "🥣"],
  [/aveia|avena|\boats?\b|quinoa|cuscuz|cuscus|couscous/, "🌾"],
  [/tortilha|tortilla|\bwrap\b|\bpita\b/, "🫓"],
  [/\bpao\b|\bpan\b|\bbread\b|tostas?\b|toast|bagel|baguete|baguette/, "🍞"],
  [/feijao-verde|feijao verde|judia verde|judias verdes|green beans?|ervilha|guisante|\bpeas?\b/, "🫛"],
  [/grao|garbanzo|chickpea|lentilha|lenteja|lentil|feijao|alubia|judia|\bbeans?\b|\bhumus|hummus/, "🫘"],
  [/milho|\bmaiz|\bcorn\b|sweetcorn/, "🌽"],
  // Lacticínios
  [/queijo fresco batido|queso fresco batido|queso batido|whipped cheese/, "🥛"],
  [/queijo|queso|cheese|mozzarella|parmesa|cottage|\bedam\b|requeijao/, "🧀"],
  [/leite|leche|\bmilk|bebida|\bdrink|iogurte|yogur|yogurt|skyr|kefir/, "🥛"],
  // Gorduras
  [/amendoim|cacahuete|peanut|amendoa|almendra|almond|\bnoz\b|\bnozes\b|\bnuez|nueces|walnut|avela|avellana|hazelnut|\bcaju|anacardo|cashew|pistach|pistacio|frutos secos|\bnuts?\b/, "🥜"],
  [/manteiga|mantequilla|butter/, "🧈"],
  [/abacate|aguacate|avocado/, "🥑"],
  [/azeite|aceite|\boil\b|azeitona|aceituna|olive/, "🫒"],
  [/chocolate|\bcacau|\bcacao|cocoa/, "🍫"],
  [/\bchia\b|linhaca|linaza|flax|sementes|semillas|seeds/, "🌱"],
  // Fruta
  [/banana|platano/, "🍌"],
  [/\bmaca\b|\bmacas\b|manzana|\bapple/, "🍎"],
  [/\bkiwi/, "🥝"],
  [/laranja|naranja|\borange|tangerina|mandarina/, "🍊"],
  [/morango|\bfresas?\b|strawberr/, "🍓"],
  [/\buvas?\b|grape/, "🍇"],
  [/mirtilo|arandano|blueberr|frutos vermelhos|frutos rojos|berries/, "🫐"],
  [/\bperas?\b|\bpears?\b/, "🍐"],
  [/ananas|anana|\bpina\b|pineapple/, "🍍"],
  [/\bmangas?\b|\bmangos?\b/, "🥭"],
  [/melancia|sandia|watermelon/, "🍉"],
  [/\bmelao|\bmelon/, "🍈"],
  [/pessego|melocoton|\bpeach/, "🍑"],
  [/cereja|cereza|cherr/, "🍒"],
  [/\blimao|\blimon|\blemon|\blima\b|\blime\b/, "🍋"],
  // Legumes
  [/couve-flor|couve flor|coliflor|cauliflower/, "🥦"],
  [/brocolo|brocoli|broccoli/, "🥦"],
  [/curgete|calabacin|zucchini|courgette|pepino|cucumber/, "🥒"],
  [/cenoura|zanahoria|carrot/, "🥕"],
  [/espinafre|espinaca|spinach|alface|lechuga|lettuce|rucula|arugula|rocket|\bcouve|\bcol\b|\bkale|acelga|chard/, "🥬"],
  [/pimento|pimiento|bell pepper|\bpepper/, "🫑"],
  [/tomate|tomato/, "🍅"],
  [/cebola|cebolla|\bonion/, "🧅"],
  [/cogumelo|champinon|\bseta|mushroom/, "🍄"],
  [/espargo|esparrago|asparagus/, "🌿"],
  [/beringela|berenjena|eggplant|aubergine/, "🍆"],
  [/abobora|calabaza|pumpkin/, "🎃"],
  [/alho|\bajo\b|garlic/, "🧄"],
  // Outros
  [/\bmel\b|\bmiel\b|honey/, "🍯"],
  [/\bcafe\b|coffee|espresso/, "☕"],
];

function normalize(text: string | null | undefined) {
  return (text ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export interface FoodEmojiInput {
  name_pt: string;
  name_es: string | null;
  name_en: string | null;
  food_group: FoodGroup;
  emoji?: string | null;
}

export function foodEmoji(food: FoodEmojiInput): string {
  if (food.emoji) return food.emoji;
  // Português primeiro; depois espanhol e inglês (produtos lidos pelo código de barras vêm muitas vezes em espanhol).
  for (const name of [food.name_pt, food.name_es, food.name_en]) {
    const text = normalize(name);
    if (!text) continue;
    for (const [pattern, emoji] of RULES) if (pattern.test(text)) return emoji;
  }
  return FOOD_GROUP_EMOJI[food.food_group];
}

/**
 * Tipos da base de dados espelhando supabase/migrations/0001_init_schema.sql.
 *
 * Em produção, regenerar com:
 *   supabase gen types typescript --project-id <id> > src/database.types.ts
 * (mantido manual aqui porque ainda não existe projeto Supabase ligado).
 */
import type { GuidedCardio } from "./guidedCardio";

export type UserRole = "admin" | "coach" | "client";
export type AppLocale = "pt" | "es" | "en";
export type ClientStatus = "active" | "inactive" | "paused";
export type SubscriptionTier = "free" | "premium" | "vip";
export type PlanStatus = "draft" | "active" | "completed" | "archived";
export type CheckinStatus = "pending" | "reviewed";
export type PhotoAngle = "front" | "side" | "back";
export type ExerciseDifficulty = "iniciante" | "intermedio" | "avancado";
export type DeliveryType = "vaginal" | "cesarean";
export type BabySex = "boy" | "girl" | "twins";
export type PostpartumContentCategory = "info" | "hypopressive" | "scar";
export type ScarPulling = "none" | "little" | "a_lot";
export type PelvicHeaviness = "no" | "sometimes" | "yes";
export type DiastasisDoming = "no" | "little" | "a_lot";
export type RunTestKey = "walk" | "balance" | "squat" | "jog" | "bounds" | "hops" | "strides";
export type RunTestSymptom = "leak" | "heaviness" | "pain";
export type RunTestAnswer = "ok" | "cant" | RunTestSymptom;
export type RunTestResult = "green" | "yellow" | "red";
export type WellbeingSleep = "bad" | "ok" | "good";
export type WellbeingEnergy = "low" | "medium" | "high";
export type WellbeingPain = "none" | "little" | "a_lot";
export type WellbeingLevel = "green" | "yellow" | "red";
export type ClientSex = "male" | "female";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  locale: AppLocale;
  show_in_ranking: boolean;
  ranking_nickname: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  coach_id: string | null;
  goal: string | null;
  birth_date: string | null;
  height_cm: number | null;
  starting_weight_kg: number | null;
  status: ClientStatus;
  active_until: string | null;
  subscription_tier: SubscriptionTier;
  notes_private: string | null;
  sex: ClientSex | null;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: string | null;
  muscle_group: string | null;
  equipment: string | null;
  difficulty: ExerciseDifficulty | null;
  image_url: string | null;
  video_url: string | null;
  instructions: string | null;
  common_mistakes: string | null;
  tips: string | null;
  // Os textos acima estão em espanhol. Sem tradução, o cliente vê o espanhol.
  name_pt?: string | null;
  name_en?: string | null;
  instructions_pt?: string | null;
  instructions_en?: string | null;
  common_mistakes_pt?: string | null;
  common_mistakes_en?: string | null;
  tips_pt?: string | null;
  tips_en?: string | null;
  // Só a passadeira: deixa montar o cardio guiado no plano.
  has_guided_cardio?: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutPlan {
  id: string;
  client_id: string | null;
  is_template: boolean;
  name: string;
  start_date: string | null;
  end_date: string | null;
  status: PlanStatus;
  version: number;
  parent_plan_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutDay {
  id: string;
  plan_id: string;
  name: string;
  day_order: number;
  weekday: number | null;
  // Vídeo "Treino rápido em casa" deste dia (Vídeos de treino), ou null.
  home_video_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutExercise {
  id: string;
  day_id: string;
  exercise_id: string;
  order_index: number;
  sets: number | null;
  reps: string | null;
  load: string | null;
  rest_seconds: number | null;
  rir: number | null;
  rpe: number | null;
  tempo: string | null;
  notes: string | null;
  guided_cardio?: GuidedCardio | null;
  created_at: string;
  updated_at: string;
}

export interface ExerciseLog {
  id: string;
  client_id: string;
  workout_exercise_id: string | null;
  performed_at: string;
  sets_completed: Array<{ reps: number; load: string; rir?: number }>;
  notes: string | null;
  created_at: string;
}

export interface NutritionPlan {
  id: string;
  client_id: string;
  name: string;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  water_ml: number | null;
  version: number;
  parent_plan_id: string | null;
  status: PlanStatus;
  document_url: string | null;
  document_name: string | null;
  shopping_list: ShoppingListCategory[] | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShoppingListCategory {
  category: string;
  items: string[];
}

export interface Meal {
  id: string;
  nutrition_plan_id: string;
  name: string;
  time: string | null;
  weekday: number | null;
  order_index: number;
  notes: string | null;
}

export interface MealItem {
  id: string;
  meal_id: string;
  food_name: string;
  quantity: number | null;
  unit: string | null;
  notes: string | null;
}

export interface ProgressMetric {
  id: string;
  client_id: string;
  recorded_at: string;
  weight_kg: number | null;
  body_fat_pct: number | null;
  muscle_pct: number | null;
  water_pct: number | null;
  visceral_fat: number | null;
  measurements: Record<string, number>;
  energy_level: number | null;
  sleep_hours: number | null;
  perceived_effort: number | null;
  notes: string | null;
  created_at: string;
}

export interface ProgressPhoto {
  id: string;
  client_id: string;
  angle: PhotoAngle;
  storage_path: string;
  taken_at: string;
  created_at: string;
}

export interface Checkin {
  id: string;
  client_id: string;
  week_start: string;
  answers: {
    feeling?: string;
    workouts_completed?: number;
    nutrition_rating?: number;
    sleep_rating?: number;
    energy_level?: number;
    difficulties?: string;
    observations?: string;
  };
  coach_response: string | null;
  status: CheckinStatus;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface PostpartumProfile {
  client_id: string;
  birth_date: string | null;
  delivery_type: DeliveryType | null;
  gestational_weeks: number | null;
  first_child: boolean | null;
  baby_sex: BabySex | null;
  breastfeeding: boolean | null;
  complications: string | null;
  supraumbilical_functional: boolean | null;
  umbilical_functional: boolean | null;
  infraumbilical_functional: boolean | null;
  scar_massage_cleared: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface PelvicFloorAssessment {
  id: string;
  client_id: string;
  assessed_at: string;
  stress_incontinence: boolean;
  urgency_incontinence: boolean;
  pelvic_pain: boolean;
  // Peso ou "bola" na vagina; null nos registos antigos.
  heaviness: PelvicHeaviness | null;
  notes: string | null;
  created_at: string;
}

export interface DiastasisAssessment {
  id: string;
  client_id: string;
  assessed_at: string;
  supraumbilical_cm: number | null;
  umbilical_cm: number | null;
  infraumbilical_cm: number | null;
  // A barriga faz "bico" no esforço; null nos registos antigos.
  doming: DiastasisDoming | null;
  notes: string | null;
  created_at: string;
}

export interface ScarAssessment {
  id: string;
  client_id: string;
  assessed_at: string;
  pain: number;
  pulling: ScarPulling;
  numbness: boolean;
  red_or_swollen: boolean;
  discharge: boolean;
  notes: string | null;
  created_at: string;
}

// "Pronta para correr?": null num teste = não o fez, porque parou ao sentir algo. O resultado vem da base de dados.
export interface RunReadinessTest extends Record<RunTestKey, RunTestAnswer | null> {
  id: string;
  client_id: string;
  tested_on: string;
  result: RunTestResult;
  created_at: string;
}

export interface RunTestVideo {
  test: RunTestKey;
  video_url: string;
  updated_at: string;
}

export interface PelvicExerciseLog {
  id: string;
  client_id: string;
  done_on: string;
  level: 1 | 2 | 3;
  created_at: string;
}

// "Como estás hoje?": 1 resposta por dia. A cor (level) é calculada pela base de dados.
export interface WellbeingCheckin {
  id: string;
  client_id: string;
  checked_on: string;
  sleep: WellbeingSleep;
  energy: WellbeingEnergy;
  pain: WellbeingPain;
  leakage: boolean;
  level: WellbeingLevel;
  created_at: string;
  updated_at: string;
}

// "O meu bebé": só a mãe lê e escreve (o coach não tem acesso). baby_number 2 só existe com gémeos.
export interface Baby {
  client_id: string;
  baby_number: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface BabyGrowthLog {
  id: string;
  client_id: string;
  baby_number: number;
  recorded_at: string;
  weight_kg: number | null;
  length_cm: number | null;
  created_at: string;
}

export interface BabyVaccine {
  id: string;
  client_id: string;
  baby_number: number;
  name: string;
  due_date: string;
  due_time: string | null;
  done_at: string | null;
  reminded_at: string | null;
  created_at: string;
}

export interface WorkoutCompletion {
  id: string;
  client_id: string;
  completed_at: string;
  created_at: string;
  workout_day_id: string | null;
}

export interface PostpartumContentCard {
  id: string;
  category: PostpartumContentCategory;
  title_pt: string;
  title_es: string;
  title_en: string;
  body_pt: string | null;
  body_es: string | null;
  body_en: string | null;
  image_url: string | null;
  video_url: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Reward {
  id: string;
  title_pt: string;
  title_es: string;
  title_en: string;
  description_pt: string | null;
  description_es: string | null;
  description_en: string | null;
  points_required: number;
  unlocks_special_dishes: boolean;
  promo_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface RewardRedemption {
  id: string;
  reward_id: string;
  client_id: string;
  redeemed_at: string;
  delivered_at: string | null;
}

export type SpecialDishCategory = "breakfast" | "lunch_dinner" | "snack" | "dessert";

export interface SpecialDish {
  id: string;
  category: SpecialDishCategory;
  name_pt: string;
  name_es: string;
  name_en: string;
  ingredients_pt: string | null;
  ingredients_es: string | null;
  ingredients_en: string | null;
  preparation_pt: string | null;
  preparation_es: string | null;
  preparation_en: string | null;
  notes_pt: string | null;
  notes_es: string | null;
  notes_en: string | null;
  image_url: string | null;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  // Temperos de 1 porção (texto, não contam para as calorias).
  spices_pt: string | null;
  spices_es: string | null;
  spices_en: string | null;
  // Modo de preparação para 1 pessoa (a receita original fica em preparation_*).
  preparation_single_pt: string | null;
  preparation_single_es: string | null;
  preparation_single_en: string | null;
  // Sobremesa para a família: em quantas partes se divide a receita (ex.: [6, 8]); vazio = prato de 1 pessoa.
  servings?: number[] | null;
  created_at: string;
  updated_at: string;
}

// Ingrediente de 1 porção de um prato especial, ligado à lista de Alimentos.
export interface SpecialDishItem {
  id: string;
  dish_id: string;
  food_id: string;
  grams: number;
  household_pt: string | null;
  household_es: string | null;
  household_en: string | null;
  // A app pode ajustar os gramas à refeição do cliente (entre min_g e max_g).
  adjustable: boolean;
  min_g: number | null;
  max_g: number | null;
  // Alternativas: o mesmo grupo (ex.: "Queijo") → o cliente escolhe um.
  alt_group_pt: string | null;
  alt_group_es: string | null;
  alt_group_en: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Habit {
  id: string;
  title_pt: string;
  title_es: string;
  title_en: string;
  icon: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

// Uma linha do ranking (função get_ranking): só nome curto e pontos, nunca dados privados.
export interface RankingRow {
  rank: number;
  display_name: string;
  points: number;
  total_points: number;
  is_me: boolean;
}

// Recorde de um exercício (definido pelo coach), por sexo.
export interface ExerciseRecord {
  id: string;
  exercise_id: string;
  gender: ClientSex;
  order_index: number;
  holder_client_id: string | null;
  weight_kg: number | null;
  created_at: string;
  updated_at: string;
}

// O que a app do cliente recebe de get_records(): só nome curto/alcunha, peso e pontos.
export interface RecordRow {
  id: string;
  gender: ClientSex;
  order_index: number;
  exercise_name: string;
  exercise_name_pt?: string | null;
  exercise_name_en?: string | null;
  image_url: string | null;
  weight_kg: number | null;
  holder_name: string | null;
  holder_hidden: boolean;
  holder_points: number | null;
}

export interface Conversation {
  id: string;
  client_id: string;
  coach_id: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
  edited_at?: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type:
    | "new_workout"
    | "plan_updated"
    | "new_nutrition_plan"
    | "checkin_pending"
    | "message"
    | "achievement";
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string | null;
}

export interface ClientBadge {
  id: string;
  client_id: string;
  badge_id: string;
  earned_at: string;
  meta: Record<string, unknown>;
}

// ─── Vídeos de treino (YouTube não listado) ───────────────────

export type VideoLevel = "beginner" | "intermediate" | "advanced";

export interface VideoCategory {
  id: string;
  name_pt: string;
  name_es: string | null;
  name_en: string | null;
  color: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface TrainingVideo {
  id: string;
  category_id: string | null;
  youtube_id: string;
  title_pt: string;
  title_es: string | null;
  title_en: string | null;
  description_pt: string | null;
  description_es: string | null;
  description_en: string | null;
  level: VideoLevel | null;
  duration_seconds: number | null;
  order_index: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface VideoFavorite {
  client_id: string;
  video_id: string;
  created_at: string;
}

// ─── "Criar o meu prato" ──────────────────────────────────────

export type FoodGroup = "protein" | "carb" | "vegetable" | "fruit" | "dairy" | "fat" | "other";

// Valores por 100 g (ou 100 ml), tal como o alimento se pesa (carne, peixe, arroz, massa e batata em cru).
export interface Food {
  id: string;
  name_pt: string;
  name_es: string | null;
  name_en: string | null;
  food_group: FoodGroup;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  cooked_factor: number | null;
  // true = versão "cozinhado/cozido": pesa-se já cozinhado (cooked_factor continua a ser cozinhado ÷ cru).
  is_cooked: boolean;
  unit: "g" | "ml";
  min_g: number;
  max_g: number;
  typical_g: number;
  step_g: number;
  active: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface MacroTotals {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Um ingrediente do prato do cliente (cópia do alimento no momento em que guardou).
export interface DishItem {
  food_id: string;
  name_pt: string;
  name_es: string | null;
  name_en: string | null;
  food_group: FoodGroup;
  grams: number;
  unit: "g" | "ml";
  cooked_factor: number | null;
  is_cooked?: boolean;
  // Produto lido pelo código de barras (fica só no prato do cliente).
  barcode?: string;
  brand?: string | null;
  // Hambúrguer: quantidade em peças (1 pão, 2 fatias, 1 ovo, 2 tiras).
  pieces?: { kind: "bun" | "slice" | "egg" | "strip"; count: number };
  // Prato especial: medida de casa de um ingrediente que ficou com a quantidade da receita.
  household?: { pt: string | null; es: string | null; en: string | null };
}

export interface MealSwap {
  id: string;
  client_id: string;
  meal_id: string;
  items: DishItem[];
  totals: MacroTotals;
  target: MacroTotals;
  // O prato veio de um Prato especial ("Quero este prato").
  special_dish_id?: string | null;
  special_dish?: Pick<SpecialDish, "id" | "name_pt" | "name_es" | "name_en"> | null;
  created_at: string;
  updated_at: string;
}

// Quantidade reduzida de um alimento de outra refeição (ajuste aceite pelo cliente).
export interface AdjustedItem {
  item_id: string;
  from: number;
  to: number;
  unit: string | null;
}

// Outra refeição do mesmo dia com hidratos/gordura reduzidos por causa de um prato do cliente que passa a meta.
export interface MealAdjustment {
  id: string;
  client_id: string;
  meal_id: string;
  source_meal_id: string;
  // O ajuste veio de um prato trocado ("swap") ou de uma sobremesa ("dessert").
  source_kind?: "swap" | "dessert";
  items: AdjustedItem[];
  created_at: string;
  updated_at: string;
}

// Sobremesa (receita para a família) que o cliente junta a uma refeição do plano: come 1/servings da receita.
export interface MealDessert {
  id: string;
  client_id: string;
  meal_id: string;
  special_dish_id: string;
  servings: number;
  choice: Record<string, string>;
  option_name: { pt: string | null; es: string | null; en: string | null } | null;
  totals: MacroTotals;
  special_dish?: Pick<SpecialDish, "id" | "name_pt" | "name_es" | "name_en"> | null;
  created_at: string;
  updated_at: string;
}

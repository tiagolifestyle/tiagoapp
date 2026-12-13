-- ─────────────────────────────────────────────────────────────
-- "Criar o meu prato": o cliente troca uma refeição do plano por um
-- prato feito por ele; a app calcula os gramas para bater as calorias
-- e macros dessa refeição em cada dia escolhido.
--   · foods: lista de alimentos (PT/ES/EN), valores por 100 g (ou 100 ml)
--     tal como se pesam (carne, peixe, arroz, massa e batata em cru),
--     aproximados das tabelas USDA FoodData Central / BEDCA / INSA.
--     O coach pode acrescentar, corrigir ou esconder alimentos no admin.
--   · meal_swaps: o prato do cliente numa refeição (um dia da semana);
--     só o próprio cliente o vê e altera.
-- ─────────────────────────────────────────────────────────────

create table foods (
  id uuid primary key default gen_random_uuid (),
  name_pt text not null,
  name_es text,
  name_en text,
  food_group text not null check (food_group in ('protein', 'carb', 'vegetable', 'fruit', 'dairy', 'fat', 'other')),
  kcal numeric(6, 1) not null check (kcal >= 0),
  protein_g numeric(5, 1) not null check (protein_g >= 0),
  carbs_g numeric(5, 1) not null check (carbs_g >= 0),
  fat_g numeric(5, 1) not null check (fat_g >= 0),
  cooked_factor numeric(4, 2) check (cooked_factor is null or cooked_factor > 0),
  unit text not null default 'g' check (unit in ('g', 'ml')),
  min_g int not null default 0 check (min_g >= 0),
  max_g int not null default 300,
  typical_g int not null default 100,
  step_g int not null default 5 check (step_g > 0),
  active boolean not null default true,
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_g <= typical_g and typical_g <= max_g)
);

create trigger set_updated_at before update on foods
for each row execute function set_updated_at ();

alter table foods enable row level security;

create policy "foods_select_authenticated" on foods
for select using (auth.uid () is not null);

create policy "foods_write_staff" on foods
for all using (is_staff ())
with check (is_staff ());

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, order_index)
values
  ('Peito de frango (cru)', 'Pechuga de pollo (cruda)', 'Chicken breast (raw)', 'protein', 120, 22.5, 0, 2.6, 0.75, 'g', 50, 250, 120, 5, 0),
  ('Peito de peru (cru)', 'Pechuga de pavo (cruda)', 'Turkey breast (raw)', 'protein', 112, 24, 0, 1.5, 0.75, 'g', 50, 250, 120, 5, 1),
  ('Coxa de frango sem pele (crua)', 'Muslo de pollo sin piel (crudo)', 'Chicken thigh, skinless (raw)', 'protein', 121, 19.7, 0, 4.1, 0.72, 'g', 50, 250, 120, 5, 2),
  ('Carne picada de novilho 5% gordura (crua)', 'Carne picada de vacuno 5% grasa (cruda)', 'Lean ground beef 5% fat (raw)', 'protein', 137, 21.4, 0, 5, 0.75, 'g', 50, 250, 120, 5, 3),
  ('Carne picada de novilho 10% gordura (crua)', 'Carne picada de vacuno 10% grasa (cruda)', 'Ground beef 10% fat (raw)', 'protein', 176, 20, 0, 10, 0.75, 'g', 50, 250, 120, 5, 4),
  ('Bife de vaca magro (cru)', 'Filete de ternera magro (crudo)', 'Lean beef steak (raw)', 'protein', 131, 22, 0, 4.5, 0.75, 'g', 50, 250, 120, 5, 5),
  ('Lombo de porco (cru)', 'Lomo de cerdo (crudo)', 'Pork loin (raw)', 'protein', 143, 21.4, 0, 5.7, 0.75, 'g', 50, 250, 120, 5, 6),
  ('Salmão (cru)', 'Salmón (crudo)', 'Salmon (raw)', 'protein', 208, 20.4, 0, 13.4, 0.8, 'g', 50, 250, 120, 5, 7),
  ('Pescada (crua)', 'Merluza (cruda)', 'Hake (raw)', 'protein', 86, 17.5, 0, 1.8, 0.85, 'g', 50, 250, 120, 5, 8),
  ('Bacalhau fresco (cru)', 'Bacalao fresco (crudo)', 'Fresh cod (raw)', 'protein', 82, 17.8, 0, 0.7, 0.85, 'g', 50, 250, 120, 5, 9),
  ('Atum fresco (cru)', 'Atún fresco (crudo)', 'Fresh tuna (raw)', 'protein', 109, 24.4, 0, 0.5, 0.8, 'g', 50, 250, 120, 5, 10),
  ('Atum ao natural (lata, escorrido)', 'Atún al natural (lata, escurrido)', 'Tuna in water (can, drained)', 'protein', 116, 25.5, 0, 0.8, null, 'g', 40, 200, 80, 5, 11),
  ('Camarão (cru)', 'Gambas (crudas)', 'Shrimp (raw)', 'protein', 85, 20.1, 0, 0.5, 0.85, 'g', 50, 250, 120, 5, 12),
  ('Ovo inteiro', 'Huevo entero', 'Whole egg', 'protein', 143, 12.6, 0.7, 9.5, null, 'g', 50, 240, 120, 5, 13),
  ('Claras de ovo', 'Claras de huevo', 'Egg whites', 'protein', 52, 10.9, 0.7, 0.2, null, 'g', 60, 300, 150, 10, 14),
  ('Fiambre de peito de peru/frango', 'Fiambre de pechuga de pavo/pollo', 'Turkey/chicken breast ham', 'protein', 100, 19, 2, 1.5, null, 'g', 20, 120, 40, 5, 15),
  ('Tofu firme', 'Tofu firme', 'Firm tofu', 'protein', 144, 16, 3, 8.7, null, 'g', 50, 250, 150, 10, 16),
  ('Proteína whey (pó)', 'Proteína whey (polvo)', 'Whey protein (powder)', 'protein', 375, 75, 8, 5, null, 'g', 15, 60, 30, 5, 17),
  ('Arroz branco (cru)', 'Arroz blanco (crudo)', 'White rice (raw)', 'carb', 360, 6.7, 79, 0.6, 2.9, 'g', 30, 200, 80, 5, 18),
  ('Arroz basmati (cru)', 'Arroz basmati (crudo)', 'Basmati rice (raw)', 'carb', 356, 8, 78, 0.9, 2.9, 'g', 30, 200, 80, 5, 19),
  ('Arroz integral (cru)', 'Arroz integral (crudo)', 'Brown rice (raw)', 'carb', 362, 7.5, 76, 2.7, 2.6, 'g', 30, 200, 80, 5, 20),
  ('Massa / esparguete (crua)', 'Pasta / espaguetis (cruda)', 'Pasta / spaghetti (raw)', 'carb', 371, 13, 75, 1.5, 2.3, 'g', 30, 200, 80, 5, 21),
  ('Massa integral (crua)', 'Pasta integral (cruda)', 'Whole-wheat pasta (raw)', 'carb', 352, 13.5, 70, 2.5, 2.3, 'g', 30, 200, 80, 5, 22),
  ('Cuscuz (cru)', 'Cuscús (crudo)', 'Couscous (raw)', 'carb', 376, 12.8, 77.4, 0.6, 2.5, 'g', 30, 200, 80, 5, 23),
  ('Quinoa (crua)', 'Quinoa (cruda)', 'Quinoa (raw)', 'carb', 368, 14.1, 64.2, 6.1, 2.7, 'g', 30, 200, 80, 5, 24),
  ('Batata (crua)', 'Patata (cruda)', 'Potato (raw)', 'carb', 77, 2, 17.5, 0.1, null, 'g', 80, 600, 250, 10, 25),
  ('Batata-doce (crua)', 'Boniato (crudo)', 'Sweet potato (raw)', 'carb', 86, 1.6, 20.1, 0.1, null, 'g', 80, 600, 250, 10, 26),
  ('Nhoque de batata', 'Ñoquis de patata', 'Potato gnocchi', 'carb', 172, 4.5, 37, 0.4, null, 'g', 80, 350, 200, 10, 27),
  ('Aveia em flocos', 'Copos de avena', 'Rolled oats', 'carb', 389, 16.9, 66, 6.9, null, 'g', 20, 120, 50, 5, 28),
  ('Muesli crunchy sem açúcar', 'Muesli crunchy sin azúcar', 'Crunchy muesli, no added sugar', 'carb', 398, 8.8, 57, 13, null, 'g', 20, 120, 50, 5, 29),
  ('Pão de forma integral', 'Pan de molde integral', 'Whole-wheat sliced bread', 'carb', 250, 10, 41, 3.5, null, 'g', 30, 200, 80, 5, 30),
  ('Pão branco (barra)', 'Pan blanco (barra)', 'White bread (baguette)', 'carb', 265, 9, 51, 3, null, 'g', 30, 200, 80, 5, 31),
  ('Tortilha de trigo (wrap)', 'Tortilla de trigo (wrap)', 'Wheat tortilla (wrap)', 'carb', 310, 8.5, 52, 7.5, null, 'g', 30, 150, 60, 5, 32),
  ('Tortitas de arroz', 'Tortitas de arroz', 'Rice cakes', 'carb', 387, 8, 81, 2.8, null, 'g', 10, 80, 30, 5, 33),
  ('Tortitas de milho', 'Tortitas de maíz', 'Corn cakes', 'carb', 380, 8, 80, 3, null, 'g', 10, 80, 30, 5, 34),
  ('Grão-de-bico cozido (frasco)', 'Garbanzos cocidos (bote)', 'Cooked chickpeas (jar)', 'carb', 139, 7, 22.5, 2.5, null, 'g', 50, 300, 150, 10, 35),
  ('Lentilhas cozidas', 'Lentejas cocidas', 'Cooked lentils', 'carb', 116, 9, 20, 0.4, null, 'g', 50, 300, 150, 10, 36),
  ('Feijão cozido (frasco)', 'Alubias cocidas (bote)', 'Cooked beans (jar)', 'carb', 120, 8, 20, 0.5, null, 'g', 50, 300, 150, 10, 37),
  ('Milho doce (lata, escorrido)', 'Maíz dulce (lata, escurrido)', 'Sweet corn (can, drained)', 'carb', 82, 2.7, 16, 1.2, null, 'g', 30, 200, 80, 10, 38),
  ('Brócolos', 'Brócoli', 'Broccoli', 'vegetable', 34, 2.8, 6.6, 0.4, null, 'g', 50, 300, 150, 10, 39),
  ('Curgete', 'Calabacín', 'Zucchini', 'vegetable', 17, 1.2, 3.1, 0.3, null, 'g', 50, 300, 150, 10, 40),
  ('Cenoura', 'Zanahoria', 'Carrot', 'vegetable', 41, 0.9, 9.6, 0.2, null, 'g', 50, 300, 150, 10, 41),
  ('Espinafres', 'Espinacas', 'Spinach', 'vegetable', 23, 2.9, 3.6, 0.4, null, 'g', 50, 300, 150, 10, 42),
  ('Feijão-verde', 'Judías verdes', 'Green beans', 'vegetable', 31, 1.8, 7, 0.2, null, 'g', 50, 300, 150, 10, 43),
  ('Pimento', 'Pimiento', 'Bell pepper', 'vegetable', 31, 1, 6, 0.3, null, 'g', 50, 300, 150, 10, 44),
  ('Tomate', 'Tomate', 'Tomato', 'vegetable', 18, 0.9, 3.9, 0.2, null, 'g', 50, 300, 150, 10, 45),
  ('Alface', 'Lechuga', 'Lettuce', 'vegetable', 15, 1.4, 2.9, 0.2, null, 'g', 50, 300, 150, 10, 46),
  ('Rúcula', 'Rúcula', 'Arugula', 'vegetable', 25, 2.6, 3.7, 0.7, null, 'g', 50, 300, 150, 10, 47),
  ('Pepino', 'Pepino', 'Cucumber', 'vegetable', 15, 0.7, 3.6, 0.1, null, 'g', 50, 300, 150, 10, 48),
  ('Cebola', 'Cebolla', 'Onion', 'vegetable', 40, 1.1, 9.3, 0.1, null, 'g', 20, 150, 50, 10, 49),
  ('Cogumelos', 'Champiñones', 'Mushrooms', 'vegetable', 22, 3.1, 3.3, 0.3, null, 'g', 50, 300, 150, 10, 50),
  ('Couve-flor', 'Coliflor', 'Cauliflower', 'vegetable', 25, 1.9, 5, 0.3, null, 'g', 50, 300, 150, 10, 51),
  ('Espargos', 'Espárragos', 'Asparagus', 'vegetable', 20, 2.2, 3.9, 0.1, null, 'g', 50, 300, 150, 10, 52),
  ('Beringela', 'Berenjena', 'Eggplant', 'vegetable', 25, 1, 5.9, 0.2, null, 'g', 50, 300, 150, 10, 53),
  ('Abóbora', 'Calabaza', 'Pumpkin', 'vegetable', 26, 1, 6.5, 0.1, null, 'g', 50, 300, 150, 10, 54),
  ('Banana', 'Plátano', 'Banana', 'fruit', 89, 1.1, 22.8, 0.3, null, 'g', 50, 300, 120, 10, 55),
  ('Maçã', 'Manzana', 'Apple', 'fruit', 52, 0.3, 13.8, 0.2, null, 'g', 50, 300, 120, 10, 56),
  ('Kiwi', 'Kiwi', 'Kiwi', 'fruit', 61, 1.1, 14.7, 0.5, null, 'g', 50, 300, 120, 10, 57),
  ('Laranja', 'Naranja', 'Orange', 'fruit', 47, 0.9, 11.8, 0.1, null, 'g', 50, 300, 120, 10, 58),
  ('Morangos', 'Fresas', 'Strawberries', 'fruit', 32, 0.7, 7.7, 0.3, null, 'g', 50, 300, 120, 10, 59),
  ('Uvas', 'Uvas', 'Grapes', 'fruit', 69, 0.7, 18.1, 0.2, null, 'g', 50, 300, 120, 10, 60),
  ('Mirtilos', 'Arándanos', 'Blueberries', 'fruit', 57, 0.7, 14.5, 0.3, null, 'g', 50, 300, 120, 10, 61),
  ('Pera', 'Pera', 'Pear', 'fruit', 57, 0.4, 15.2, 0.1, null, 'g', 50, 300, 120, 10, 62),
  ('Ananás', 'Piña', 'Pineapple', 'fruit', 50, 0.5, 13.1, 0.1, null, 'g', 50, 300, 120, 10, 63),
  ('Manga', 'Mango', 'Mango', 'fruit', 60, 0.8, 15, 0.4, null, 'g', 50, 300, 120, 10, 64),
  ('Leite meio-gordo', 'Leche semidesnatada', 'Semi-skimmed milk', 'dairy', 46, 3.3, 4.8, 1.6, null, 'ml', 100, 500, 250, 10, 65),
  ('Leite magro', 'Leche desnatada', 'Skimmed milk', 'dairy', 35, 3.4, 4.9, 0.1, null, 'ml', 100, 500, 250, 10, 66),
  ('Bebida de soja sem açúcar', 'Bebida de soja sin azúcar', 'Unsweetened soy drink', 'dairy', 33, 3.3, 0.7, 1.8, null, 'ml', 100, 500, 250, 10, 67),
  ('Iogurte natural', 'Yogur natural', 'Plain yogurt', 'dairy', 61, 3.5, 4.7, 3.3, null, 'g', 60, 300, 125, 5, 68),
  ('Iogurte natural magro', 'Yogur natural desnatado', 'Low-fat plain yogurt', 'dairy', 40, 4.5, 5.5, 0.1, null, 'g', 60, 300, 125, 5, 69),
  ('Iogurte grego natural 0%', 'Yogur griego natural 0%', 'Greek yogurt 0%', 'dairy', 59, 10.3, 3.6, 0.4, null, 'g', 60, 300, 125, 5, 70),
  ('Skyr natural', 'Skyr natural', 'Plain skyr', 'dairy', 63, 11, 4, 0.2, null, 'g', 60, 300, 125, 5, 71),
  ('Queijo fresco batido 0%', 'Queso fresco batido 0%', 'Quark 0%', 'dairy', 46, 8, 3.6, 0.1, null, 'g', 60, 300, 125, 5, 72),
  ('Queijo cottage', 'Queso cottage', 'Cottage cheese', 'dairy', 98, 11.1, 3.4, 4.3, null, 'g', 60, 300, 125, 5, 73),
  ('Queijo Edam / flamengo', 'Queso Edam', 'Edam cheese', 'dairy', 357, 25, 1.4, 28, null, 'g', 10, 80, 30, 5, 74),
  ('Mozzarella fresca', 'Mozzarella fresca', 'Fresh mozzarella', 'dairy', 240, 18, 1, 18, null, 'g', 20, 125, 60, 5, 75),
  ('Parmesão ralado', 'Parmesano rallado', 'Grated parmesan', 'dairy', 431, 38, 4.1, 29, null, 'g', 5, 30, 10, 5, 76),
  ('Azeite', 'Aceite de oliva', 'Olive oil', 'fat', 884, 0, 0, 100, null, 'g', 0, 20, 8, 1, 77),
  ('Manteiga', 'Mantequilla', 'Butter', 'fat', 717, 0.9, 0.1, 81, null, 'g', 0, 20, 8, 1, 78),
  ('Abacate', 'Aguacate', 'Avocado', 'fat', 160, 2, 8.5, 14.7, null, 'g', 20, 150, 60, 5, 79),
  ('Manteiga de amendoim 100%', 'Crema de cacahuete 100%', 'Peanut butter 100%', 'fat', 588, 25, 20, 50, null, 'g', 5, 40, 15, 5, 80),
  ('Amêndoas', 'Almendras', 'Almonds', 'fat', 579, 21.2, 21.6, 49.9, null, 'g', 5, 40, 15, 5, 81),
  ('Nozes', 'Nueces', 'Walnuts', 'fat', 654, 15.2, 13.7, 65.2, null, 'g', 5, 40, 15, 5, 82),
  ('Chocolate negro 85%', 'Chocolate negro 85%', 'Dark chocolate 85%', 'fat', 590, 11, 19, 50, null, 'g', 5, 30, 15, 5, 83),
  ('Sementes de chia', 'Semillas de chía', 'Chia seeds', 'fat', 486, 16.5, 42, 30.7, null, 'g', 5, 30, 10, 5, 84),
  ('Mel', 'Miel', 'Honey', 'other', 304, 0.3, 82, 0, null, 'g', 0, 30, 10, 1, 85),
  ('Ketchup', 'Kétchup', 'Ketchup', 'other', 112, 1.7, 26, 0.1, null, 'g', 0, 30, 15, 5, 86),
  ('Molho de tomate (tomate frito)', 'Tomate frito', 'Tomato sauce', 'other', 80, 1.5, 10, 3.6, null, 'g', 0, 100, 30, 5, 87),
  ('Húmus', 'Hummus', 'Hummus', 'other', 166, 7.9, 14.3, 9.6, null, 'g', 20, 100, 40, 5, 88);

create table meal_swaps (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references profiles (id) on delete cascade,
  meal_id uuid not null references meals (id) on delete cascade,
  items jsonb not null,
  totals jsonb not null,
  target jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, meal_id)
);

create trigger set_updated_at before update on meal_swaps
for each row execute function set_updated_at ();

alter table meal_swaps enable row level security;

-- Só o próprio cliente, e só em refeições do seu plano.
create policy "meal_swaps_own" on meal_swaps
for all using (client_id = auth.uid ())
with check (
  client_id = auth.uid ()
  and exists (
    select 1
    from meals m
    join nutrition_plans np on np.id = m.nutrition_plan_id
    where m.id = meal_id and np.client_id = auth.uid ()
  )
);

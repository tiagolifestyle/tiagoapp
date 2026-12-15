-- ─────────────────────────────────────────────────────────────
-- Pratos especiais → "Quero este prato" põe o prato no plano do cliente.
--   · Cada prato passa a ter os ingredientes de 1 porção, escolhidos da
--     lista de Alimentos (special_dish_items), com gramas, medida de casa,
--     se a app os pode ajustar (e entre que limites) e alternativas
--     ("Parmesão ou Burrata": o mesmo alt_group, o cliente escolhe um).
--   · Temperos (texto, não contam para as calorias) e modo de preparação
--     para 1 pessoa. A receita original (ingredientes/preparação) fica igual.
--   · meal_swaps.special_dish_id: o prato do cliente veio de um prato especial.
--   · Alimentos novos para os pratos que já existem (valores por 100 g,
--     hidratos sem fibra como nos rótulos europeus).
-- ─────────────────────────────────────────────────────────────

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, order_index)
values
  ('Tagliarini seco (cru)', 'Tagliarini seco (crudo)', 'Dried tagliarini (raw)', 'carb', 357, 12.5, 70.5, 1.5, 2.3, 'g', 40, 160, 90, 5, 101),
  ('Tomate em conserva picado', 'Tomate triturado en conserva', 'Canned chopped tomatoes', 'vegetable', 21, 1.1, 3.3, 0.2, null, 'g', 50, 300, 100, 10, 102),
  ('Azeitonas kalamata', 'Aceitunas kalamata', 'Kalamata olives', 'fat', 230, 1.3, 2.5, 24, null, 'g', 5, 50, 15, 5, 103),
  ('Anchovas em azeite (escorridas)', 'Anchoas en aceite (escurridas)', 'Anchovies in oil (drained)', 'protein', 210, 28.9, 0, 9.7, null, 'g', 3, 40, 8, 1, 104),
  ('Alcaparras', 'Alcaparras', 'Capers', 'vegetable', 23, 2.4, 1.7, 0.9, null, 'g', 1, 20, 5, 1, 105),
  ('Concentrado de tomate', 'Concentrado de tomate', 'Tomato paste', 'other', 82, 4.3, 14.8, 0.5, null, 'g', 1, 40, 10, 1, 106),
  ('Burrata', 'Burrata', 'Burrata', 'dairy', 227, 11, 1.5, 19.8, null, 'g', 20, 125, 60, 5, 107),
  ('Rabanete', 'Rábano', 'Radish', 'vegetable', 16, 0.7, 1.8, 0.1, null, 'g', 10, 150, 30, 5, 108),
  ('Chutney de pimenta vermelha', 'Chutney de pimiento rojo', 'Red pepper chutney', 'other', 200, 0.6, 48, 0.3, null, 'g', 2, 40, 10, 1, 109);

alter table special_dishes
  add column spices_pt text,
  add column spices_es text,
  add column spices_en text,
  add column preparation_single_pt text,
  add column preparation_single_es text,
  add column preparation_single_en text;

create table special_dish_items (
  id uuid primary key default gen_random_uuid (),
  dish_id uuid not null references special_dishes (id) on delete cascade,
  food_id uuid not null references foods (id) on delete restrict,
  -- Gramas de 1 porção (o que o prato leva para 1 pessoa).
  grams numeric(7, 1) not null check (grams > 0),
  -- Medida de casa (ex.: "2 c. chá", "3–4 azeitonas").
  household_pt text,
  household_es text,
  household_en text,
  -- A app pode ajustar os gramas deste ingrediente à refeição do cliente (dentro de min_g–max_g).
  adjustable boolean not null default false,
  min_g numeric(7, 1),
  max_g numeric(7, 1),
  -- Alternativas: ingredientes com o mesmo grupo (ex.: "Queijo") — o cliente escolhe um.
  alt_group_pt text,
  alt_group_es text,
  alt_group_en text,
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index special_dish_items_dish_idx on special_dish_items (dish_id, order_index);

create trigger set_updated_at before update on special_dish_items
for each row execute function set_updated_at ();

alter table special_dish_items enable row level security;

-- Quem vê o prato (já desbloqueado) vê os ingredientes; só o coach altera.
create policy "special_dish_items_select" on special_dish_items
for select using (exists (select 1 from special_dishes d where d.id = dish_id));

create policy "special_dish_items_write_staff" on special_dish_items
for all using (is_staff ())
with check (is_staff ());

alter table meal_swaps add column special_dish_id uuid references special_dishes (id) on delete set null;

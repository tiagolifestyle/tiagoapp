-- ─────────────────────────────────────────────────────────────
-- Sobremesas para a família (ex.: Aletria): a receita é inteira e o
-- cliente come a sua porção (1/6 ou 1/8 da travessa).
--   · special_dishes.servings: em quantas partes se divide a receita
--     (ex.: {6,8}). Vazio = prato normal de 1 pessoa (como até agora).
--     Nestes pratos, os ingredientes (special_dish_items) são os da
--     receita inteira e a app não ajusta os gramas.
--   · meal_desserts: a sobremesa que o cliente junta a uma refeição do
--     plano (não tira nada à refeição). Só o próprio cliente a vê e altera.
--   · meal_adjustments.source_kind: o ajuste noutra refeição veio de um
--     prato trocado ("swap", como até agora) ou de uma sobremesa ("dessert").
--   · Alimentos novos (valores por 100 g, hidratos sem fibra como nos
--     rótulos europeus). O eritritol/stevia conta 0 kcal e 0 hidratos
--     (o corpo quase não o aproveita).
-- ─────────────────────────────────────────────────────────────

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, order_index)
values
  ('Aletria (crua)', 'Fideos finos (crudos)', 'Vermicelli (raw)', 'carb', 371, 13, 72, 1.5, null, 'g', 30, 200, 80, 5, 117),
  ('Gema de ovo', 'Yema de huevo', 'Egg yolk', 'protein', 322, 15.9, 3.6, 26.5, null, 'g', 10, 100, 17, 1, 118),
  ('Eritritol/stevia (adoçante)', 'Eritritol/stevia (edulcorante)', 'Erythritol/stevia (sweetener)', 'other', 0, 0, 0, 0, null, 'g', 0, 100, 10, 1, 119),
  ('Açúcar', 'Azúcar', 'Sugar', 'other', 400, 0, 100, 0, null, 'g', 0, 100, 10, 1, 120);

alter table special_dishes
  add column servings smallint[] check (servings is null or (cardinality(servings) between 1 and 4 and 1 < all (servings)));

alter table meal_adjustments
  add column source_kind text not null default 'swap' check (source_kind in ('swap', 'dessert'));

create table meal_desserts (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references profiles (id) on delete cascade,
  -- Refeição do plano a que a sobremesa se junta.
  meal_id uuid not null references meals (id) on delete cascade,
  special_dish_id uuid not null references special_dishes (id) on delete cascade,
  -- A porção: 1/servings da receita (ex.: 8 → 1/8 da travessa).
  servings smallint not null check (servings > 1),
  -- Alternativas escolhidas (grupo → ingrediente) e o nome da escolhida (pt/es/en), para mostrar no plano.
  choice jsonb not null default '{}'::jsonb,
  option_name jsonb,
  -- Calorias e macros de 1 porção (kcal, protein, carbs, fat).
  totals jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, meal_id)
);

create trigger set_updated_at before update on meal_desserts
for each row execute function set_updated_at ();

alter table meal_desserts enable row level security;

-- Só o próprio cliente, e só em refeições do seu plano.
create policy "meal_desserts_own" on meal_desserts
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

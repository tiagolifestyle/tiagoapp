-- ─────────────────────────────────────────────────────────────
-- "Criar o meu prato" → modelo Hambúrguer.
--   · Alimentos novos para montar o hambúrguer (valores por 100 g,
--     hidratos sem fibra como nos rótulos europeus; USDA FoodData
--     Central e rótulos de supermercado).
--   · meal_adjustments: quando o cliente escolhe quantidades que passam a
--     meta e aceita o ajuste, guarda as quantidades reduzidas (só
--     hidratos e gordura) das outras refeições desse dia. Fica até o
--     cliente voltar ao original/trocar o prato, ou o coach mudar o plano.
--     Só o próprio cliente o vê e altera.
-- ─────────────────────────────────────────────────────────────

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, order_index)
values
  ('Pão de hambúrguer brioche', 'Pan de hamburguesa brioche', 'Brioche burger bun', 'carb', 300, 8.5, 49, 7.5, null, 'g', 50, 90, 70, 5, 89),
  ('Pão de hambúrguer com sésamo', 'Pan de hamburguesa con sésamo', 'Sesame burger bun', 'carb', 270, 9, 47, 4.5, null, 'g', 45, 90, 60, 5, 90),
  ('Pão de hambúrguer integral', 'Pan de hamburguesa integral', 'Whole-wheat burger bun', 'carb', 250, 10, 40, 4, null, 'g', 45, 90, 60, 5, 91),
  ('Pão de hambúrguer sem glúten', 'Pan de hamburguesa sin gluten', 'Gluten-free burger bun', 'carb', 265, 3.5, 45, 7, null, 'g', 45, 90, 60, 5, 92),
  ('Carne picada de novilho 15% gordura (crua)', 'Carne picada de vacuno 15% grasa (cruda)', 'Ground beef 15% fat (raw)', 'protein', 215, 18.6, 0, 15, 0.75, 'g', 50, 250, 120, 5, 93),
  ('Hambúrguer vegetal', 'Hamburguesa vegetal', 'Plant-based burger', 'protein', 200, 16, 5, 12, null, 'g', 60, 220, 110, 5, 94),
  ('Queijo cheddar (fatias)', 'Queso cheddar (lonchas)', 'Cheddar cheese (slices)', 'dairy', 403, 24.9, 1.3, 33.1, null, 'g', 10, 60, 20, 5, 95),
  ('Queijo flamengo light (fatias)', 'Queso light (lonchas)', 'Light cheese (slices)', 'dairy', 245, 27, 0.5, 15, null, 'g', 10, 60, 20, 5, 96),
  ('Bacon (cru)', 'Beicon (crudo)', 'Bacon (raw)', 'fat', 417, 12.6, 1.4, 40, null, 'g', 10, 60, 20, 5, 97),
  ('Pepino de conserva (pickles)', 'Pepinillos en vinagre', 'Pickles', 'vegetable', 12, 0.5, 1.4, 0.2, null, 'g', 10, 80, 20, 5, 98),
  ('Mostarda', 'Mostaza', 'Mustard', 'other', 66, 4, 3.5, 3.5, null, 'g', 0, 30, 10, 5, 99),
  ('Maionese light', 'Mayonesa light', 'Light mayonnaise', 'fat', 263, 0.6, 6.6, 26, null, 'g', 0, 30, 15, 5, 100);

create table meal_adjustments (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references profiles (id) on delete cascade,
  -- Refeição cujas quantidades ficam reduzidas.
  meal_id uuid not null references meals (id) on delete cascade,
  -- Refeição trocada pelo cliente (o hambúrguer) que causou o ajuste.
  source_meal_id uuid not null references meals (id) on delete cascade,
  -- [{ item_id, from, to, unit }]
  items jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, meal_id)
);

create index meal_adjustments_source_idx on meal_adjustments (client_id, source_meal_id);

create trigger set_updated_at before update on meal_adjustments
for each row execute function set_updated_at ();

alter table meal_adjustments enable row level security;

-- Só o próprio cliente, e só em refeições do seu plano.
create policy "meal_adjustments_own" on meal_adjustments
for all using (client_id = auth.uid ())
with check (
  client_id = auth.uid ()
  and exists (
    select 1
    from meals m
    join nutrition_plans np on np.id = m.nutrition_plan_id
    where m.id = meal_id and np.client_id = auth.uid ()
  )
  and exists (
    select 1
    from meals m
    join nutrition_plans np on np.id = m.nutrition_plan_id
    where m.id = source_meal_id and np.client_id = auth.uid ()
  )
);

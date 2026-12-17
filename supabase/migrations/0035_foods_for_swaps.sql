-- ─────────────────────────────────────────────────────────────
-- "Trocar alimento": alimentos que já aparecem nos planos dos clientes e
-- ainda não estavam na lista de Alimentos (valores por 100 g, hidratos sem
-- fibra como nos rótulos europeus). Também ficam disponíveis no
-- "Criar o meu prato" e na página Alimentos do admin.
-- A dourada/robalo tem as duas formas (cru e cozinhado), como os outros peixes.
-- ─────────────────────────────────────────────────────────────

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, is_cooked, order_index)
values
  ('Dourada / robalo (cru)', 'Dorada / lubina (cruda)', 'Sea bream / sea bass (raw)', 'protein', 125, 19.5, 0, 5.2, 0.8, 'g', 50, 250, 150, 5, false, 110),
  ('Dourada / robalo (cozinhado)', 'Dorada / lubina (cocinada)', 'Sea bream / sea bass (cooked)', 'protein', 156, 24.4, 0, 6.5, 0.8, 'g', 40, 200, 120, 5, true, 111),
  ('Frutos vermelhos', 'Frutos rojos', 'Mixed berries', 'fruit', 42, 1.0, 6.8, 0.3, null, 'g', 50, 300, 125, 10, false, 112),
  ('Granola', 'Granola', 'Granola', 'carb', 440, 9.5, 61, 16, null, 'g', 15, 120, 40, 5, false, 113),
  ('Frutos secos mistos (sem sal)', 'Frutos secos variados (sin sal)', 'Mixed nuts (unsalted)', 'fat', 610, 18, 10, 54, null, 'g', 5, 50, 25, 5, false, 114),
  ('Iogurte de soja natural', 'Yogur de soja natural', 'Plain soy yogurt', 'dairy', 49, 4.2, 2.0, 2.4, null, 'g', 60, 300, 125, 5, false, 115),
  ('Iogurte proteico sem lactose', 'Yogur proteico sin lactosa', 'Lactose-free high-protein yogurt', 'dairy', 60, 10, 4.5, 0.2, null, 'g', 60, 300, 150, 5, false, 116);

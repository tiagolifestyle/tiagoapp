-- ─────────────────────────────────────────────────────────────
-- Alimentos em modo europeu e versões cozinhadas.
--   · Hidratos sem fibra (como nos rótulos europeus e nos planos do coach).
--   · Grão e feijão de frasco com valores de rótulo (escorridos).
--   · Versões "cozinhado/cozido" (valores por 100 g já cozinhado = valores em cru ÷ fator),
--     para o cliente poder pesar depois de cozinhar. is_cooked marca essas versões.
-- ─────────────────────────────────────────────────────────────

alter table foods add column is_cooked boolean not null default false;

update foods set carbs_g = 73 where name_pt = 'Arroz integral (cru)';
update foods set carbs_g = 72 where name_pt = 'Massa / esparguete (crua)';
update foods set carbs_g = 64 where name_pt = 'Massa integral (crua)';
update foods set carbs_g = 72 where name_pt = 'Cuscuz (cru)';
update foods set carbs_g = 57 where name_pt = 'Quinoa (crua)';
update foods set carbs_g = 15.4 where name_pt = 'Batata (crua)';
update foods set carbs_g = 17.1 where name_pt = 'Batata-doce (crua)';
update foods set carbs_g = 58 where name_pt = 'Aveia em flocos';
update foods set carbs_g = 49 where name_pt = 'Tortilha de trigo (wrap)';
update foods set carbs_g = 78 where name_pt = 'Tortitas de arroz';
update foods set carbs_g = 77 where name_pt = 'Tortitas de milho';
update foods set carbs_g = 12.2 where name_pt = 'Lentilhas cozidas';
update foods set carbs_g = 14 where name_pt = 'Milho doce (lata, escorrido)';
update foods set carbs_g = 1 where name_pt = 'Tofu firme';
update foods set carbs_g = 4 where name_pt = 'Brócolos';
update foods set carbs_g = 2.1 where name_pt = 'Curgete';
update foods set carbs_g = 6.8 where name_pt = 'Cenoura';
update foods set carbs_g = 1.4 where name_pt = 'Espinafres';
update foods set carbs_g = 4.3 where name_pt = 'Feijão-verde';
update foods set carbs_g = 3.9 where name_pt = 'Pimento';
update foods set carbs_g = 2.7 where name_pt = 'Tomate';
update foods set carbs_g = 1.6 where name_pt = 'Alface';
update foods set carbs_g = 2.1 where name_pt = 'Rúcula';
update foods set carbs_g = 3.1 where name_pt = 'Pepino';
update foods set carbs_g = 7.6 where name_pt = 'Cebola';
update foods set carbs_g = 2.3 where name_pt = 'Cogumelos';
update foods set carbs_g = 3 where name_pt = 'Couve-flor';
update foods set carbs_g = 1.8 where name_pt = 'Espargos';
update foods set carbs_g = 2.9 where name_pt = 'Beringela';
update foods set carbs_g = 6 where name_pt = 'Abóbora';
update foods set carbs_g = 20.2 where name_pt = 'Banana';
update foods set carbs_g = 11.4 where name_pt = 'Maçã';
update foods set carbs_g = 11.7 where name_pt = 'Kiwi';
update foods set carbs_g = 9.4 where name_pt = 'Laranja';
update foods set carbs_g = 5.7 where name_pt = 'Morangos';
update foods set carbs_g = 17.2 where name_pt = 'Uvas';
update foods set carbs_g = 12.1 where name_pt = 'Mirtilos';
update foods set carbs_g = 12.1 where name_pt = 'Pera';
update foods set carbs_g = 11.7 where name_pt = 'Ananás';
update foods set carbs_g = 13.4 where name_pt = 'Manga';
update foods set carbs_g = 1.8 where name_pt = 'Abacate';
update foods set carbs_g = 14 where name_pt = 'Manteiga de amendoim 100%';
update foods set carbs_g = 9.1 where name_pt = 'Amêndoas';
update foods set carbs_g = 7 where name_pt = 'Nozes';
update foods set carbs_g = 7.7 where name_pt = 'Sementes de chia';
update foods set carbs_g = 8.3 where name_pt = 'Húmus';
update foods set kcal = 115, protein_g = 6.8, carbs_g = 13.7, fat_g = 2.6 where name_pt = 'Grão-de-bico cozido (frasco)';
update foods set kcal = 90, protein_g = 6.2, carbs_g = 11.6, fat_g = 0.5 where name_pt = 'Feijão cozido (frasco)';

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, is_cooked, order_index)
values
  ('Peito de frango (cozinhado)', 'Pechuga de pollo (cocinada)', 'Chicken breast (cooked)', 'protein', 160, 30.0, 0.0, 3.5, 0.75, 'g', 40, 190, 90, 5, true, 0),{chr(10)}  ('Peito de peru (cozinhado)', 'Pechuga de pavo (cocinada)', 'Turkey breast (cooked)', 'protein', 149, 32.0, 0.0, 2.0, 0.75, 'g', 40, 190, 90, 5, true, 1),{chr(10)}  ('Coxa de frango sem pele (cozinhada)', 'Muslo de pollo sin piel (cocinado)', 'Chicken thigh, skinless (cooked)', 'protein', 168, 27.4, 0.0, 5.7, 0.72, 'g', 35, 180, 85, 5, true, 2),{chr(10)}  ('Carne picada de novilho 5% gordura (cozinhada)', 'Carne picada de vacuno 5% grasa (cocinada)', 'Lean ground beef 5% fat (cooked)', 'protein', 183, 28.5, 0.0, 6.7, 0.75, 'g', 40, 190, 90, 5, true, 3),{chr(10)}  ('Carne picada de novilho 10% gordura (cozinhada)', 'Carne picada de vacuno 10% grasa (cocinada)', 'Ground beef 10% fat (cooked)', 'protein', 235, 26.7, 0.0, 13.3, 0.75, 'g', 40, 190, 90, 5, true, 4),{chr(10)}  ('Bife de vaca magro (cozinhado)', 'Filete de ternera magro (cocinado)', 'Lean beef steak (cooked)', 'protein', 175, 29.3, 0.0, 6.0, 0.75, 'g', 40, 190, 90, 5, true, 5),{chr(10)}  ('Lombo de porco (cozinhado)', 'Lomo de cerdo (cocinado)', 'Pork loin (cooked)', 'protein', 191, 28.5, 0.0, 7.6, 0.75, 'g', 40, 190, 90, 5, true, 6),{chr(10)}  ('Salmão (cozinhado)', 'Salmón (cocinado)', 'Salmon (cooked)', 'protein', 260, 25.5, 0.0, 16.8, 0.8, 'g', 40, 200, 95, 5, true, 7),{chr(10)}  ('Pescada (cozinhada)', 'Merluza (cocinada)', 'Hake (cooked)', 'protein', 101, 20.6, 0.0, 2.1, 0.85, 'g', 40, 210, 100, 5, true, 8),{chr(10)}  ('Bacalhau fresco (cozinhado)', 'Bacalao fresco (cocinado)', 'Fresh cod (cooked)', 'protein', 96, 20.9, 0.0, 0.8, 0.85, 'g', 40, 210, 100, 5, true, 9),{chr(10)}  ('Atum fresco (cozinhado)', 'Atún fresco (cocinado)', 'Fresh tuna (cooked)', 'protein', 136, 30.5, 0.0, 0.6, 0.8, 'g', 40, 200, 95, 5, true, 10),{chr(10)}  ('Camarão (cozinhado)', 'Gambas (crudas)', 'Shrimp (cooked)', 'protein', 100, 23.6, 0.0, 0.6, 0.85, 'g', 40, 210, 100, 5, true, 12),{chr(10)}  ('Arroz branco (cozido)', 'Arroz blanco (cocido)', 'White rice (cooked)', 'carb', 124, 2.3, 27.2, 0.2, 2.9, 'g', 90, 580, 230, 10, true, 18),{chr(10)}  ('Arroz basmati (cozido)', 'Arroz basmati (cocido)', 'Basmati rice (cooked)', 'carb', 123, 2.8, 26.9, 0.3, 2.9, 'g', 90, 580, 230, 10, true, 19),{chr(10)}  ('Arroz integral (cozido)', 'Arroz integral (cocido)', 'Brown rice (cooked)', 'carb', 139, 2.9, 28.1, 1.0, 2.6, 'g', 80, 520, 210, 10, true, 20),{chr(10)}  ('Massa / esparguete (cozida)', 'Pasta / espaguetis (cocida)', 'Pasta / spaghetti (cooked)', 'carb', 161, 5.7, 31.3, 0.7, 2.3, 'g', 70, 460, 180, 10, true, 21),{chr(10)}  ('Massa integral (cozida)', 'Pasta integral (cocida)', 'Whole-wheat pasta (cooked)', 'carb', 153, 5.9, 27.8, 1.1, 2.3, 'g', 70, 460, 180, 10, true, 22),{chr(10)}  ('Cuscuz (cozido)', 'Cuscús (cocido)', 'Couscous (cooked)', 'carb', 150, 5.1, 28.8, 0.2, 2.5, 'g', 80, 500, 200, 10, true, 23),{chr(10)}  ('Quinoa (cozida)', 'Quinoa (cocida)', 'Quinoa (cooked)', 'carb', 136, 5.2, 21.1, 2.3, 2.7, 'g', 80, 540, 220, 10, true, 24),{chr(10)}  ('Batata (cozida)', 'Patata (cocida)', 'Potato (boiled)', 'carb', 77, 2, 15.4, 0.1, null, 'g', 80, 600, 250, 10, true, 25),{chr(10)}  ('Batata-doce (cozida)', 'Boniato (cocido)', 'Sweet potato (boiled)', 'carb', 86, 1.6, 17.1, 0.1, null, 'g', 80, 600, 250, 10, true, 26);

-- ─────────────────────────────────────────────────────────────
-- Os 2 pratos especiais que já existem: ingredientes de 1 porção,
-- temperos e modo de preparação para 1 pessoa (escritos a partir da
-- receita original, que fica igual). As calorias e macros do prato passam
-- a ser as da porção de 1 pessoa (com a 1.ª opção de cada alternativa).
-- ─────────────────────────────────────────────────────────────

-- Tagliarini à puttanesca (receita para 4 → 1 porção).
insert into special_dish_items (dish_id, food_id, grams, household_pt, household_es, household_en, adjustable, min_g, max_g, alt_group_pt, alt_group_es, alt_group_en, order_index)
values
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Tagliarini seco (cru)'), 90, null, null, null, true, 70, 130, null, null, null, 0),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Azeite'), 10, '2 c. chá', '2 cdtas.', '2 tsp', true, 5, 15, null, null, null, 1),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Parmesão ralado'), 15, '3 c. sopa', '3 cdas.', '3 tbsp', true, 10, 25, 'Queijo', 'Queso', 'Cheese', 2),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Burrata'), 60, '½ burrata', '½ burrata', '½ burrata', true, 30, 75, 'Queijo', 'Queso', 'Cheese', 3),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Tomate em conserva picado'), 100, null, null, null, false, null, null, null, null, null, 4),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Azeitonas kalamata'), 12, '3–4 azeitonas', '3–4 aceitunas', '3–4 olives', false, null, null, null, null, null, 5),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Anchovas em azeite (escorridas)'), 6, '1–2 anchovas', '1–2 anchoas', '1–2 anchovies', false, null, null, null, null, null, 6),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Alcaparras'), 3, '1 c. chá rasa', '1 cdta. rasa', '1 level tsp', false, null, null, null, null, null, 7),
  ('10a19474-c057-4020-858b-9bbb6d9aac0c', (select id from foods where name_pt = 'Concentrado de tomate'), 5, '1 c. chá', '1 cdta.', '1 tsp', false, null, null, null, null, null, 8);

update special_dishes
set
  spices_pt = '1 dente de alho pequeno · uma pitada de flocos de malagueta · algumas folhas de manjericão · sal e pimenta preta',
  spices_es = '1 diente de ajo pequeño · una pizca de copos de guindilla · unas hojas de albahaca · sal y pimienta negra',
  spices_en = '1 small garlic clove · a pinch of chilli flakes · a few basil leaves · salt and black pepper',
  preparation_single_pt = $prep$1. Pese a massa (em cru), o azeite e o queijo com as quantidades que a app indicou.

2. Numa frigideira pequena, aqueça o azeite em lume médio e refogue o alho picado e a malagueta durante 1 a 2 minutos, sem deixar queimar. Junte as anchovas e as alcaparras e mexa até as anchovas se desfazerem no azeite.

3. Junte o concentrado de tomate e cozinhe 2 a 3 minutos, mexendo de vez em quando. Junte o tomate picado e as azeitonas e deixe cozinhar 8 a 10 minutos em lume brando, até o molho engrossar. Com pouca quantidade o molho reduz mais depressa: se ficar seco, junte uma colher de água.

4. Entretanto, coza o tagliarini em água a ferver com sal, seguindo as instruções da embalagem. Guarde 2 a 3 colheres de sopa da água da cozedura.

5. Junte a massa ao molho com um pouco da água da cozedura e o manjericão, e envolva bem. Tempere a gosto com sal e pimenta preta moída na hora.

6. Sirva quente, com a burrata por cima ou com o parmesão ralado.$prep$,
  preparation_single_es = $prep$1. Pese la pasta (en crudo), el aceite y el queso con las cantidades que indicó la app.

2. En una sartén pequeña, caliente el aceite a fuego medio y sofría el ajo picado y la guindilla durante 1 o 2 minutos, sin que se queme. Añada las anchoas y las alcaparras y remueva hasta que las anchoas se deshagan en el aceite.

3. Añada el concentrado de tomate y cocine 2 o 3 minutos, removiendo de vez en cuando. Añada el tomate picado y las aceitunas y deje cocinar de 8 a 10 minutos a fuego lento, hasta que la salsa espese. Con poca cantidad la salsa reduce más rápido: si se seca, añada una cucharada de agua.

4. Mientras tanto, cueza los tagliarini en agua hirviendo con sal, siguiendo las instrucciones del envase. Reserve 2 o 3 cucharadas del agua de cocción.

5. Añada la pasta a la salsa con un poco del agua de cocción y la albahaca, y mezcle bien. Sazone al gusto con sal y pimienta negra recién molida.

6. Sirva caliente, con la burrata por encima o con el parmesano rallado.$prep$,
  preparation_single_en = $prep$1. Weigh the pasta (raw), the olive oil and the cheese using the amounts the app gave you.

2. In a small frying pan, heat the olive oil over medium heat and sauté the chopped garlic and chilli for 1 to 2 minutes, without letting them burn. Add the anchovies and capers and stir until the anchovies melt into the oil.

3. Add the tomato paste and cook for 2 to 3 minutes, stirring occasionally. Add the chopped tomatoes and olives and simmer over low heat for 8 to 10 minutes, until the sauce thickens. A small amount of sauce reduces faster: if it gets dry, add a spoonful of water.

4. Meanwhile, cook the tagliarini in boiling salted water, following the package instructions. Keep 2 to 3 tablespoons of the cooking water.

5. Add the pasta to the sauce with a little of the cooking water and the basil, and toss well. Season to taste with salt and freshly ground black pepper.

6. Serve hot, topped with the burrata or the grated Parmesan.$prep$
where id = '10a19474-c057-4020-858b-9bbb6d9aac0c';

-- Abacate recheado com queijo cottage (receita para 2 → 1 porção = meio abacate).
insert into special_dish_items (dish_id, food_id, grams, household_pt, household_es, household_en, adjustable, min_g, max_g, alt_group_pt, alt_group_es, alt_group_en, order_index)
values
  ('64384685-9fba-4363-b127-a52dbe62439a', (select id from foods where name_pt = 'Abacate'), 100, '½ abacate grande', '½ aguacate grande', '½ large avocado', true, 60, 150, null, null, null, 0),
  ('64384685-9fba-4363-b127-a52dbe62439a', (select id from foods where name_pt = 'Queijo cottage'), 110, null, null, null, true, 80, 200, null, null, null, 1),
  ('64384685-9fba-4363-b127-a52dbe62439a', (select id from foods where name_pt = 'Chutney de pimenta vermelha'), 8, '½ c. sopa', '½ cda.', '½ tbsp', false, null, null, null, null, null, 2),
  ('64384685-9fba-4363-b127-a52dbe62439a', (select id from foods where name_pt = 'Rabanete'), 20, '2 rabanetes', '2 rábanos', '2 radishes', false, null, null, null, null, null, 3);

update special_dishes
set
  spices_pt = 'Uma pitada de sal · ¼ c. chá de vinagre de vinho branco · cebolinho picado · furikake (opcional)',
  spices_es = 'Una pizca de sal · ¼ cdta. de vinagre de vino blanco · cebolleta picada · furikake (opcional)',
  spices_en = 'A pinch of salt · ¼ tsp white wine vinegar · chopped spring onion · furikake (optional)',
  preparation_single_pt = $prep$1. Corte o abacate ao meio e retire a casca e o caroço. Use metade, com a quantidade que a app indicou.

2. Coloque a metade do abacate num prato com o lado plano para cima e polvilhe com uma pitada de sal. Coloque o queijo cottage por cima com uma colher.

3. Numa tigela pequena, misture bem o chutney e o vinagre e regue por cima do queijo cottage.

4. Espalhe os rabanetes cortados em fatias finas e o cebolinho picado, e polvilhe com furikake, se desejar.$prep$,
  preparation_single_es = $prep$1. Corte el aguacate por la mitad y retire la piel y el hueso. Use una mitad, con la cantidad que indicó la app.

2. Coloque la mitad del aguacate en un plato, con el lado plano hacia arriba, y espolvoree con una pizca de sal. Coloque el queso cottage por encima con una cuchara.

3. En un bol pequeño, mezcle bien el chutney y el vinagre, y vierta la mezcla sobre el queso cottage.

4. Distribuya por encima los rábanos en rodajas finas y la cebolleta picada, y espolvoree con furikake, si lo desea.$prep$,
  preparation_single_en = $prep$1. Halve the avocado and remove the skin and pit. Use one half, with the amount the app gave you.

2. Place the avocado half on a plate, flat side up, and sprinkle with a pinch of salt. Spoon the cottage cheese on top.

3. In a small bowl, mix the chutney and vinegar thoroughly, then drizzle over the cottage cheese.

4. Scatter the thinly sliced radishes and chopped spring onion over the top and sprinkle with furikake, if desired.$prep$
where id = '64384685-9fba-4363-b127-a52dbe62439a';

-- Calorias e macros do prato = 1 porção (1.ª opção de cada alternativa), como o admin passa a calcular.
with ranked as (
  select
    i.dish_id,
    i.grams,
    f.kcal,
    f.protein_g,
    f.carbs_g,
    f.fat_g,
    row_number() over (
      partition by i.dish_id, coalesce(nullif(lower(trim(i.alt_group_pt)), ''), i.id::text)
      order by i.order_index
    ) as rn
  from special_dish_items i
  join foods f on f.id = i.food_id
  where i.dish_id in ('10a19474-c057-4020-858b-9bbb6d9aac0c', '64384685-9fba-4363-b127-a52dbe62439a')
),
totals as (
  select
    dish_id,
    round(sum(kcal * grams / 100)) as kcal,
    round(sum(protein_g * grams / 100), 1) as protein,
    round(sum(carbs_g * grams / 100), 1) as carbs,
    round(sum(fat_g * grams / 100), 1) as fat
  from ranked
  where rn = 1
  group by dish_id
)
update special_dishes d
set calories = t.kcal, protein_g = t.protein, carbs_g = t.carbs, fat_g = t.fat
from totals t
where d.id = t.dish_id;

-- Observação: o prato passa a ser de 1 pessoa (só mudam as frases das quantidades; o resto do texto fica igual).
update special_dishes
set
  notes_pt = replace(notes_pt, 'Aproximadamente 4 pessoas.', '1 porção (1 pessoa).'),
  notes_es = replace(notes_es, 'Aproximadamente 4 personas.', '1 ración (1 persona).'),
  notes_en = replace(notes_en, 'Approximately 4 people.', '1 portion (1 person).')
where id = '10a19474-c057-4020-858b-9bbb6d9aac0c';

update special_dishes
set
  notes_pt = replace(notes_pt, 'Substitui os 225 g por queijo cottage sem lactose.', 'Substitui o queijo cottage pela mesma quantidade de queijo cottage sem lactose.'),
  notes_es = replace(notes_es, 'Sustituye los 225 g por queso cottage sin lactosa', 'Sustituye el queso cottage por la misma cantidad de queso cottage sin lactosa'),
  notes_en = replace(notes_en, 'Replace the 225 g with lactose-free cottage cheese', 'Replace the cottage cheese with the same amount of lactose-free cottage cheese')
where id = '64384685-9fba-4363-b127-a52dbe62439a';

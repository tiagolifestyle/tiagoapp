-- ─────────────────────────────────────────────────────────────
-- Mais 3 sobremesas para a família (6 a 8 porções), com eritritol/stevia
-- ou açúcar: Arroz doce, Leite-creme e Farófias. Só com leite magro.
-- As fotos são postas depois pelo coach no admin.
-- As calorias e macros do prato são as de 1/8 com eritritol/stevia.
-- As dicas ficam no fim do modo de preparação.
-- Alimento novo: Amido de milho (valores por 100 g).
-- ─────────────────────────────────────────────────────────────

insert into foods (name_pt, name_es, name_en, food_group, kcal, protein_g, carbs_g, fat_g, cooked_factor, unit, min_g, max_g, typical_g, step_g, order_index)
values ('Amido de milho', 'Almidón de maíz (maicena)', 'Cornstarch', 'carb', 350, 0.3, 87, 0.1, null, 'g', 5, 100, 20, 5, 121);

-- Arroz doce
with dish as (
  insert into special_dishes (
    category, servings, image_url, calories, protein_g, carbs_g, fat_g,
    name_pt, name_es, name_en,
    ingredients_pt, ingredients_es, ingredients_en,
    spices_pt, spices_es, spices_en,
    preparation_pt, preparation_es, preparation_en
  )
  values (
    'dessert', '{6,8}', null, 80, 2.7, 16.5, 0.1,
    'Arroz doce', 'Arroz con leche', 'Arroz doce (Portuguese rice pudding)',
    $ing$Leite magro - 400 ml
Água - 300 ml
Arroz - 120 g
Amido de milho - 20 g
Eritritol/stevia ou açúcar - 40 g
1 pau de canela, raspa de limão e canela em pó$ing$,
    $ing$Leche desnatada - 400 ml
Agua - 300 ml
Arroz - 120 g
Almidón de maíz - 20 g
Eritritol/stevia o azúcar - 40 g
1 rama de canela, ralladura de limón y canela en polvo$ing$,
    $ing$Skimmed milk - 400 ml
Water - 300 ml
Rice - 120 g
Cornstarch - 20 g
Erythritol/stevia or sugar - 40 g
1 cinnamon stick, lemon zest and ground cinnamon$ing$,
    '300 ml de água · 1 pau de canela · raspa de limão · canela em pó para enfeitar',
    '300 ml de agua · 1 rama de canela · ralladura de limón · canela en polvo para decorar',
    '300 ml water · 1 cinnamon stick · lemon zest · ground cinnamon to decorate',
    $prep$1. Coze o arroz na água, em lume brando, até a água quase desaparecer.

2. Noutro tacho, aquece metade do leite com o pau de canela e a raspa de limão. Quando ferver, junta-o ao arroz.

3. Desfaz o amido de milho no resto do leite, ainda frio, e junta o eritritol/stevia (ou o açúcar). Deita esta mistura no tacho do arroz.

4. Mexe sempre em lume brando até ficar cremoso. Tira o pau de canela.

5. Divide por 6 ou 8 taças iguais e enfeita com canela em pó.

💡 Dica: o amido de milho dá a cremosidade que normalmente vem das gemas.$prep$,
    $prep$1. Cuece el arroz en el agua, a fuego lento, hasta que el agua casi desaparezca.

2. En otra olla, calienta la mitad de la leche con la rama de canela y la ralladura de limón. Cuando hierva, añádela al arroz.

3. Disuelve el almidón de maíz en el resto de la leche, todavía fría, y añade el eritritol/stevia (o el azúcar). Vierte esta mezcla en la olla del arroz.

4. Remueve sin parar a fuego lento hasta que quede cremoso. Retira la rama de canela.

5. Reparte en 6 u 8 cuencos iguales y decora con canela en polvo.

💡 Consejo: el almidón de maíz da la cremosidad que normalmente aportan las yemas.$prep$,
    $prep$1. Cook the rice in the water over low heat until the water has almost gone.

2. In another pan, heat half of the milk with the cinnamon stick and the lemon zest. When it boils, add it to the rice.

3. Dissolve the cornstarch in the rest of the milk, still cold, and add the erythritol/stevia (or the sugar). Pour this mixture into the rice pan.

4. Stir constantly over low heat until creamy. Remove the cinnamon stick.

5. Divide into 6 or 8 equal bowls and decorate with ground cinnamon.

💡 Tip: the cornstarch gives the creaminess that usually comes from egg yolks.$prep$
  )
  returning id
)
insert into special_dish_items (dish_id, food_id, grams, household_pt, household_es, household_en, adjustable, min_g, max_g, alt_group_pt, alt_group_es, alt_group_en, order_index)
select dish.id, (select id from foods where name_pt = v.food), v.grams, v.h_pt, v.h_es, v.h_en, false, null, null, v.alt_pt, v.alt_es, v.alt_en, v.ord
from dish
cross join (
  values
    ('Leite magro', 400, null, null, null, null, null, null, 0),
    ('Arroz branco (cru)', 120, null, null, null, null, null, null, 1),
    ('Amido de milho', 20, null, null, null, null, null, null, 2),
    ('Eritritol/stevia (adoçante)', 40, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 3),
    ('Açúcar', 40, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 4)
) as v (food, grams, h_pt, h_es, h_en, alt_pt, alt_es, alt_en, ord);

-- Leite-creme
with dish as (
  insert into special_dishes (
    category, servings, image_url, calories, protein_g, carbs_g, fat_g,
    name_pt, name_es, name_en,
    ingredients_pt, ingredients_es, ingredients_en,
    spices_pt, spices_es, spices_en,
    preparation_pt, preparation_es, preparation_en
  )
  values (
    'dessert', '{6,8}', null, 73, 4.0, 10.0, 1.8,
    'Leite-creme', 'Leite-creme (crema portuguesa)', 'Leite-creme (Portuguese custard)',
    $ing$Leite magro - 700 ml
Gemas de ovo - 3
Amido de milho - 50 g
Eritritol/stevia ou açúcar - 80 g
Casca de limão, 1 pau de canela e canela em pó$ing$,
    $ing$Leche desnatada - 700 ml
Yemas de huevo - 3
Almidón de maíz - 50 g
Eritritol/stevia o azúcar - 80 g
Piel de limón, 1 rama de canela y canela en polvo$ing$,
    $ing$Skimmed milk - 700 ml
Egg yolks - 3
Cornstarch - 50 g
Erythritol/stevia or sugar - 80 g
Lemon peel, 1 cinnamon stick and ground cinnamon$ing$,
    'Casca de limão · 1 pau de canela · canela em pó a gosto',
    'Piel de limón · 1 rama de canela · canela en polvo al gusto',
    'Lemon peel · 1 cinnamon stick · ground cinnamon to taste',
    $prep$1. Num tacho, junta o leite frio, as gemas, o amido de milho e o eritritol/stevia (ou o açúcar) e mexe bem. Junta a casca de limão e o pau de canela.

2. Leva a lume brando e mexe sempre com uma vara de arames até o creme engrossar.

3. Tira a casca de limão e o pau de canela.

4. Divide por 6 ou 8 taças iguais e polvilha com canela em pó.

💡 Dica: o eritritol não carameliza. Se quiseres a crosta queimada, polvilha 1 colher de chá de açúcar por taça e queima (cerca de 20 kcal a mais).$prep$,
    $prep$1. En una olla, junta la leche fría, las yemas, el almidón de maíz y el eritritol/stevia (o el azúcar) y mezcla bien. Añade la piel de limón y la rama de canela.

2. Ponlo a fuego lento y remueve sin parar con unas varillas hasta que la crema espese.

3. Retira la piel de limón y la rama de canela.

4. Reparte en 6 u 8 cuencos iguales y espolvorea con canela en polvo.

💡 Consejo: el eritritol no carameliza. Si quieres la costra quemada, espolvorea 1 cucharadita de azúcar por cuenco y quémala (unas 20 kcal más).$prep$,
    $prep$1. In a pan, combine the cold milk, the yolks, the cornstarch and the erythritol/stevia (or the sugar) and mix well. Add the lemon peel and the cinnamon stick.

2. Put it over low heat and whisk constantly until the cream thickens.

3. Remove the lemon peel and the cinnamon stick.

4. Divide into 6 or 8 equal bowls and sprinkle with ground cinnamon.

💡 Tip: erythritol does not caramelise. For a burnt top, sprinkle 1 teaspoon of sugar per bowl and torch it (about 20 kcal more).$prep$
  )
  returning id
)
insert into special_dish_items (dish_id, food_id, grams, household_pt, household_es, household_en, adjustable, min_g, max_g, alt_group_pt, alt_group_es, alt_group_en, order_index)
select dish.id, (select id from foods where name_pt = v.food), v.grams, v.h_pt, v.h_es, v.h_en, false, null, null, v.alt_pt, v.alt_es, v.alt_en, v.ord
from dish
cross join (
  values
    ('Leite magro', 700, null, null, null, null, null, null, 0),
    ('Gema de ovo', 51, '3 gemas', '3 yemas', '3 egg yolks', null, null, null, 1),
    ('Amido de milho', 50, null, null, null, null, null, null, 2),
    ('Eritritol/stevia (adoçante)', 80, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 3),
    ('Açúcar', 80, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 4)
) as v (food, grams, h_pt, h_es, h_en, alt_pt, alt_es, alt_en, ord);

-- Farófias
with dish as (
  insert into special_dishes (
    category, servings, image_url, calories, protein_g, carbs_g, fat_g,
    name_pt, name_es, name_en,
    ingredients_pt, ingredients_es, ingredients_en,
    spices_pt, spices_es, spices_en,
    preparation_pt, preparation_es, preparation_en
  )
  values (
    'dessert', '{6,8}', null, 64, 5.2, 3.7, 3.0,
    'Farófias', 'Farófias (huevos nevados)', 'Farófias (Portuguese floating islands)',
    $ing$Ovos - 5
Eritritol/stevia ou açúcar - 30 g
Leite magro - 300 ml
Amido de milho - 15 g
Casca de limão e canela em pó$ing$,
    $ing$Huevos - 5
Eritritol/stevia o azúcar - 30 g
Leche desnatada - 300 ml
Almidón de maíz - 15 g
Piel de limón y canela en polvo$ing$,
    $ing$Eggs - 5
Erythritol/stevia or sugar - 30 g
Skimmed milk - 300 ml
Cornstarch - 15 g
Lemon peel and ground cinnamon$ing$,
    'Casca de limão · canela em pó',
    'Piel de limón · canela en polvo',
    'Lemon peel · ground cinnamon',
    $prep$1. Aquece o forno a 180 °C. Separa as claras das gemas.

2. Bate as claras em castelo bem firme e junta metade do eritritol/stevia (ou do açúcar). Guarda a outra metade para o creme.

3. Põe colheradas das claras num tabuleiro com papel vegetal e leva ao forno durante 7 minutos. Retira e reserva.

4. Aquece o leite com o resto do eritritol/stevia e a casca de limão até ferver. Tira a casca.

5. Numa taça, bate as gemas com o amido de milho e junta o leite quente aos poucos, sempre a mexer.

6. Volta a pôr o creme ao lume, sempre a mexer, até engrossar, e deita-o por cima das farófias.

7. Deixa arrefecer, polvilha com canela e divide em 6 ou 8 porções iguais.$prep$,
    $prep$1. Calienta el horno a 180 °C. Separa las claras de las yemas.

2. Monta las claras a punto de nieve bien firme y añade la mitad del eritritol/stevia (o del azúcar). Guarda la otra mitad para la crema.

3. Pon cucharadas de las claras en una bandeja con papel de horno y hornéalas 7 minutos. Retíralas y resérvalas.

4. Calienta la leche con el resto del eritritol/stevia y la piel de limón hasta que hierva. Retira la piel.

5. En un bol, bate las yemas con el almidón de maíz y añade la leche caliente poco a poco, sin dejar de remover.

6. Vuelve a poner la crema al fuego, sin dejar de remover, hasta que espese, y viértela sobre las farófias.

7. Deja enfriar, espolvorea con canela y reparte en 6 u 8 porciones iguales.$prep$,
    $prep$1. Heat the oven to 180 °C. Separate the whites from the yolks.

2. Whisk the whites until very stiff and add half of the erythritol/stevia (or the sugar). Keep the other half for the cream.

3. Place spoonfuls of the whites on a tray lined with baking paper and bake for 7 minutes. Take them out and set aside.

4. Heat the milk with the rest of the erythritol/stevia and the lemon peel until it boils. Remove the peel.

5. In a bowl, whisk the yolks with the cornstarch and add the hot milk little by little, stirring constantly.

6. Put the cream back on the heat, stirring constantly, until it thickens, and pour it over the farófias.

7. Let it cool, sprinkle with cinnamon and divide into 6 or 8 equal portions.$prep$
  )
  returning id
)
insert into special_dish_items (dish_id, food_id, grams, household_pt, household_es, household_en, adjustable, min_g, max_g, alt_group_pt, alt_group_es, alt_group_en, order_index)
select dish.id, (select id from foods where name_pt = v.food), v.grams, v.h_pt, v.h_es, v.h_en, false, null, null, v.alt_pt, v.alt_es, v.alt_en, v.ord
from dish
cross join (
  values
    ('Ovo inteiro', 250, '5 ovos', '5 huevos', '5 eggs', null, null, null, 0),
    ('Eritritol/stevia (adoçante)', 30, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 1),
    ('Açúcar', 30, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 2),
    ('Leite magro', 300, null, null, null, null, null, null, 3),
    ('Amido de milho', 15, null, null, null, null, null, null, 4)
) as v (food, grams, h_pt, h_es, h_en, alt_pt, alt_es, alt_en, ord);

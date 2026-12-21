-- ─────────────────────────────────────────────────────────────
-- Primeira sobremesa: Aletria (receita para a família, 6 a 8 porções),
-- com eritritol/stevia ou açúcar. A foto é posta depois pelo coach no admin.
-- As calorias e macros do prato são as de 1/8 da travessa com eritritol/stevia.
-- ─────────────────────────────────────────────────────────────

with dish as (
  insert into special_dishes (
    category, servings, image_url, calories, protein_g, carbs_g, fat_g,
    name_pt, name_es, name_en,
    ingredients_pt, ingredients_es, ingredients_en,
    spices_pt, spices_es, spices_en,
    preparation_pt, preparation_es, preparation_en
  )
  values (
    'dessert', '{6,8}', null, 78, 4.0, 11.6, 1.4,
    'Aletria', 'Aletria (fideos dulces)', 'Aletria (sweet vermicelli)',
    $ing$Aletria - 100 g
Leite magro - 400 ml
Eritritol/stevia ou açúcar - 50 g
Gemas de ovo - 2
Casca de limão, 1 pau de canela e canela em pó$ing$,
    $ing$Fideos finos - 100 g
Leche desnatada - 400 ml
Eritritol/stevia o azúcar - 50 g
Yemas de huevo - 2
Piel de limón, 1 rama de canela y canela en polvo$ing$,
    $ing$Vermicelli - 100 g
Skimmed milk - 400 ml
Erythritol/stevia or sugar - 50 g
Egg yolks - 2
Lemon peel, 1 cinnamon stick and ground cinnamon$ing$,
    'Casca de limão · 1 pau de canela · canela em pó para decorar',
    'Piel de limón · 1 rama de canela · canela en polvo para decorar',
    'Lemon peel · 1 cinnamon stick · ground cinnamon to decorate',
    $prep$1. Põe o leite ao lume com a casca de limão, o pau de canela e o eritritol/stevia (ou o açúcar).

2. Quando ferver, desliga o lume, junta a aletria e solta os fios com um garfo.

3. Mistura as gemas com umas colheres do leite quente e junta tudo ao tacho, sempre a mexer.

4. Em lume brando, mexe até a aletria cozer e o creme engrossar. Retira a casca de limão e o pau de canela.

5. Passa para uma travessa, deixa arrefecer e desenha com canela em pó. Corta em 6 ou 8 partes iguais.$prep$,
    $prep$1. Pon la leche al fuego con la piel de limón, la rama de canela y el eritritol/stevia (o el azúcar).

2. Cuando hierva, apaga el fuego, añade los fideos y sepáralos con un tenedor.

3. Mezcla las yemas con unas cucharadas de la leche caliente y añádelo todo a la olla, sin dejar de remover.

4. A fuego lento, remueve hasta que los fideos estén cocidos y la crema espese. Retira la piel de limón y la rama de canela.

5. Pásalo a una fuente, deja enfriar y dibuja con canela en polvo. Corta en 6 u 8 partes iguales.$prep$,
    $prep$1. Heat the milk with the lemon peel, the cinnamon stick and the erythritol/stevia (or the sugar).

2. When it boils, turn off the heat, add the vermicelli and loosen the strands with a fork.

3. Mix the yolks with a few spoonfuls of the hot milk and add it all to the pan, stirring constantly.

4. Over low heat, stir until the vermicelli is cooked and the cream thickens. Remove the lemon peel and the cinnamon stick.

5. Pour into a dish, let it cool and draw a pattern with ground cinnamon. Cut into 6 or 8 equal pieces.$prep$
  )
  returning id
)
insert into special_dish_items (dish_id, food_id, grams, household_pt, household_es, household_en, adjustable, min_g, max_g, alt_group_pt, alt_group_es, alt_group_en, order_index)
select dish.id, (select id from foods where name_pt = v.food), v.grams, v.h_pt, v.h_es, v.h_en, false, null, null, v.alt_pt, v.alt_es, v.alt_en, v.ord
from dish
cross join (
  values
    ('Aletria (crua)', 100, null, null, null, null, null, null, 0),
    ('Leite magro', 400, null, null, null, null, null, null, 1),
    ('Eritritol/stevia (adoçante)', 50, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 2),
    ('Açúcar', 50, null, null, null, 'Adoçante', 'Endulzante', 'Sweetener', 3),
    ('Gema de ovo', 34, '2 gemas', '2 yemas', '2 egg yolks', null, null, null, 4)
) as v (food, grams, h_pt, h_es, h_en, alt_pt, alt_es, alt_en, ord);

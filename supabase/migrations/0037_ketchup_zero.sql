-- ─────────────────────────────────────────────────────────────
-- O ketchup da lista de Alimentos passa a ser o ketchup 0% (sem açúcar
-- adicionado), mais saudável. Valores por 100 g do rótulo do Heinz Ketchup
-- Zero vendido em Portugal e Espanha (Open Food Facts 8715700120799).
-- Mesmo registo (mesmo id): o hambúrguer e os pratos continuam a encontrá-lo.
-- ─────────────────────────────────────────────────────────────

update foods
set name_pt = 'Ketchup 0% (sem açúcar adicionado)',
    name_es = 'Kétchup 0% (sin azúcar añadido)',
    name_en = 'Ketchup 0% (no added sugar)',
    kcal = 44,
    protein_g = 1.6,
    carbs_g = 5.4,
    fat_g = 0.1
where name_pt = 'Ketchup';

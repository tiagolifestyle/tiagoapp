-- "Isometría de cuádriceps en pared": os erros comuns em espanhol tinham uma conversa colada.
-- Ficam só os 8 erros, com o mesmo texto que já lá estava no fim.
update exercises
set common_mistakes = btrim(split_part(common_mistakes, 'Errores comunes:', 2), E' \r\n\t')
where id = 'a83bc140-3c2c-43a6-b673-43686ecbfb24'
and common_mistakes like 'He creado una app%';

-- Pós-parto → Informação: títulos corrigidos
--   · o prolapso é dos órgãos pélvicos (o texto do cartão já o dizia; só o título dizia "perineais", em português e espanhol)
--   · o título em espanhol dos benefícios dos hipopressivos estava meio em português

update postpartum_content_cards
set title_pt = 'Prolapso dos órgãos pélvicos (POP)'
where category = 'info' and title_pt = 'Prolapso dos órgãos perineais (POP)';

update postpartum_content_cards
set title_es = 'Prolapso de los órganos pélvicos (POP)'
where category = 'info' and title_es = 'Prolapso de los órganos perineales (POP)';

update postpartum_content_cards
set title_es = '¡Beneficios de los Hipopresivos en el Posparto!'
where category = 'info' and title_es = 'Benefícios do Hipopresivos en Post Parto!';

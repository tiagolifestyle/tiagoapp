-- A data de nascimento do questionário passa para a ficha do cliente, para a app saber sempre
-- a idade certa. Ao contrário do sexo e da altura, uma data corrigida pelo cliente substitui a anterior.
-- O resto da função fica igual a 0025.

-- "15/03/1993" → data; null se não existir ou não fizer sentido (antes de 1900 ou menos de 10 anos).
create or replace function parse_birth_date (answer text)
returns date
language plpgsql
stable
set search_path = public
as $$
declare
  parts text[] := regexp_match(btrim(coalesce(answer, '')), '^(\d{1,2})\D(\d{1,2})\D(\d{4})$');
  result date;
begin
  if parts is null then return null; end if;
  result := make_date(parts[3]::int, parts[2]::int, parts[1]::int);
  if result < date '1900-01-01' or result > current_date - interval '10 years' then return null; end if;
  return result;
exception when others then
  return null;
end;
$$;

create or replace function sync_questionnaire_to_client ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_height text := replace(btrim(coalesce(new.answers ->> 'height', '')), ',', '.');
  raw_weight text := replace(btrim(coalesce(new.answers ->> 'weight', '')), ',', '.');
  sex_answer text := new.answers ->> 'sex';
  v_birth_date date := parse_birth_date(new.answers ->> 'birthDate');
  v_height numeric;
  v_weight numeric;
begin
  if sex_answer in ('male', 'female') then
    update clients set sex = sex_answer::client_sex where id = new.client_id and sex is null;
  end if;

  if v_birth_date is not null then
    update clients set birth_date = v_birth_date where id = new.client_id and birth_date is distinct from v_birth_date;
  end if;

  if raw_height ~ '^\d+(\.\d+)?$' then
    v_height := raw_height::numeric;
    if v_height <= 3 then v_height := v_height * 100; end if;
    if v_height between 100 and 250 then
      update clients set height_cm = round(v_height, 1) where id = new.client_id and clients.height_cm is null;
    end if;
  end if;

  if raw_weight ~ '^\d+(\.\d+)?$' then
    v_weight := raw_weight::numeric;
    if v_weight between 30 and 300
      and not exists (
        select 1 from progress_metrics pm where pm.client_id = new.client_id and pm.weight_kg is not null
      ) then
      insert into progress_metrics (client_id, weight_kg) values (new.client_id, round(v_weight, 1));
    end if;
  end if;

  return new;
end;
$$;

-- Quem já tinha escrito a data num questionário: passa para a ficha, se estiver vazia.
update clients c
set birth_date = answered.birth_date
from (
  select distinct on (client_id) client_id, parse_birth_date(answers ->> 'birthDate') as birth_date
  from questionnaire_responses
  where parse_birth_date(answers ->> 'birthDate') is not null
  order by client_id, updated_at desc
) answered
where answered.client_id = c.id and c.birth_date is null;

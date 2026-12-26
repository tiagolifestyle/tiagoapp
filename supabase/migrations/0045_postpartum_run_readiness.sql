-- Pós-parto: "Pronta para correr?", peso ou "bola", "bico" na barriga e exercícios do soalho pélvico
--   · run_readiness_tests: os 7 testes antes de correr e saltar (a mãe responde, o coach vê; é um conselho, não bloqueia nada)
--   · run_test_videos: vídeo de cada teste, posto pelo coach no admin
--   · pelvic_floor_assessments.heaviness e diastasis_assessments.doming: perguntas novas (nulo nos registos antigos)
--   · pelvic_exercise_logs: exercícios (Kegel) feitos em cada dia
--   · o coach só recebe notificação quando algo não está bem, e não se repete com a mesma resposta
--   · textos dos hipopressivos: "Nível" com acento e o Nível 3 em português (estava em espanhol)

-- ─── Perguntas novas ─────────────────────────────────────────────

alter table pelvic_floor_assessments add column heaviness text check (heaviness in ('no', 'sometimes', 'yes'));
alter table diastasis_assessments add column doming text check (doming in ('no', 'little', 'a_lot'));

-- ─── Pronta para correr? ─────────────────────────────────────────

-- Cada teste: ok, o que sentiu (perdas, peso, dor) ou não conseguiu. Nulo = não fez, porque parou ao sentir algo.
create table run_readiness_tests (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references clients (id) on delete cascade,
  tested_on date not null default current_date,
  walk text check (walk in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  balance text check (balance in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  squat text check (squat in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  jog text check (jog in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  bounds text check (bounds in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  hops text check (hops in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  strides text check (strides in ('ok', 'leak', 'heaviness', 'pain', 'cant')),
  -- vermelho: sentiu algo em algum teste; amarelo: não conseguiu algum; verde: fez os 7 bem
  result text not null generated always as (
    case
      when array[walk, balance, squat, jog, bounds, hops, strides] && array['leak', 'heaviness', 'pain'] then 'red'
      when array[walk, balance, squat, jog, bounds, hops, strides] && array['cant'] then 'yellow'
      else 'green'
    end
  ) stored,
  created_at timestamptz not null default now(),
  -- Só se pode parar a meio quando se sentiu algo.
  constraint run_readiness_tests_complete check (
    num_nulls(walk, balance, squat, jog, bounds, hops, strides) = 0 or result = 'red'
  )
);
create index run_readiness_tests_client_idx on run_readiness_tests (client_id, tested_on desc, created_at desc);

alter table run_readiness_tests enable row level security;
create policy "run_readiness_tests_select" on run_readiness_tests
for select using (client_id = auth.uid () or manages_client (client_id));
create policy "run_readiness_tests_insert_self" on run_readiness_tests
for insert with check (client_id = auth.uid ());

create table run_test_videos (
  test text primary key check (test in ('walk', 'balance', 'squat', 'jog', 'bounds', 'hops', 'strides')),
  video_url text not null check (char_length(video_url) between 1 and 500),
  updated_at timestamptz not null default now()
);
create trigger set_updated_at before update on run_test_videos
for each row execute function set_updated_at ();

alter table run_test_videos enable row level security;
create policy "run_test_videos_select" on run_test_videos for select using (can_read_content ());
create policy "run_test_videos_write_staff" on run_test_videos for all using (is_staff ()) with check (is_staff ());

-- ─── Exercícios do soalho pélvico ────────────────────────────────

create table pelvic_exercise_logs (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references clients (id) on delete cascade,
  done_on date not null default current_date,
  level smallint not null check (level between 1 and 3),
  created_at timestamptz not null default now()
);
create index pelvic_exercise_logs_client_idx on pelvic_exercise_logs (client_id, done_on desc);

alter table pelvic_exercise_logs enable row level security;
create policy "pelvic_exercise_logs_select" on pelvic_exercise_logs
for select using (client_id = auth.uid () or manages_client (client_id));
create policy "pelvic_exercise_logs_insert_self" on pelvic_exercise_logs
for insert with check (client_id = auth.uid ());

-- ─── Notificação para o coach, só quando algo não está bem ───────

-- Compara com o registo anterior: a mesma resposta má não volta a avisar; uma pior avisa.
create or replace function notify_postpartum_alert ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text;
  v_previous text;
  v_red boolean;
  v_discharge boolean;
begin
  if tg_table_name = 'pelvic_floor_assessments' then
    if new.heaviness in ('sometimes', 'yes') then
      select heaviness into v_previous from pelvic_floor_assessments
      where client_id = new.client_id and id <> new.id and heaviness is not null
      order by assessed_at desc, created_at desc limit 1;
      if coalesce(v_previous, 'no') = 'no' or (v_previous = 'sometimes' and new.heaviness = 'yes') then
        v_kind := 'pelvic';
      end if;
    end if;
  elsif tg_table_name = 'diastasis_assessments' then
    if new.doming = 'a_lot' then
      select doming into v_previous from diastasis_assessments
      where client_id = new.client_id and id <> new.id and doming is not null
      order by assessed_at desc, created_at desc limit 1;
      if v_previous is distinct from 'a_lot' then
        v_kind := 'diastasis';
      end if;
    end if;
  elsif tg_table_name = 'scar_assessments' then
    if new.red_or_swollen or new.discharge then
      select red_or_swollen, discharge into v_red, v_discharge from scar_assessments
      where client_id = new.client_id and id <> new.id
      order by assessed_at desc, created_at desc limit 1;
      if (new.red_or_swollen and not coalesce(v_red, false)) or (new.discharge and not coalesce(v_discharge, false)) then
        v_kind := 'scar';
      end if;
    end if;
  elsif tg_table_name = 'run_readiness_tests' then
    if new.result = 'red' then
      select result into v_previous from run_readiness_tests
      where client_id = new.client_id and id <> new.id
      order by tested_on desc, created_at desc limit 1;
      if v_previous is distinct from 'red' then
        v_kind := 'run';
      end if;
    end if;
  end if;

  if v_kind is not null then
    perform invoke_push(jsonb_build_object('type', 'postpartum_alert', 'kind', v_kind, 'client_id', new.client_id));
  end if;
  return new;
end;
$$;
revoke execute on function notify_postpartum_alert () from public, anon, authenticated;

create trigger postpartum_alert_push after insert on pelvic_floor_assessments
for each row execute function notify_postpartum_alert ();
create trigger postpartum_alert_push after insert on diastasis_assessments
for each row execute function notify_postpartum_alert ();
create trigger postpartum_alert_push after insert on scar_assessments
for each row execute function notify_postpartum_alert ();
create trigger postpartum_alert_push after insert on run_readiness_tests
for each row execute function notify_postpartum_alert ();

-- ─── Textos dos hipopressivos ────────────────────────────────────

update postpartum_content_cards
set body_pt = '1. Em pé, com os braços em posição neutra: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

2. Em pé, com os braços na 1.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

3. Em pé, com os braços na 2.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

4. Em pé, com os braços na 3.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

5. Em pé, com apoios e coluna em posição neutra: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

6. Em pé, com apoios e coluna em flexão: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

7. De joelhos, com os braços na 1.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

8. De joelhos, com os braços na 2.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

9. De joelhos, com os braços na 3.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

10. Sobre os antebraços, com as costas em flexão: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

11. Sobre os antebraços, com as costas em posição neutra: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

12. Em quatro apoios, com as costas em posição neutra: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

13. Em quatro apoios, com as costas em flexão: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

14. Sentado em posição de alfaiate, com os braços na 1.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

15. Sentado em posição de alfaiate, com os braços na 2.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

16. Sentado em posição de alfaiate, com os braços na 3.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

17. Sentado, com as pernas fletidas e os braços na 1.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

18. Sentado, com as pernas fletidas e os braços na 2.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

19. Sentado, com as pernas fletidas e os braços na 3.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

20. Deitado de costas, com as pernas fletidas e os braços na 1.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

21. Deitado de costas, com as pernas fletidas e os braços na 2.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

22. Deitado de costas, com as pernas fletidas e os braços na 3.ª posição: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Sem pausa: a transição faz-se no 1.º ciclo respiratório do exercício seguinte.

23. Deitado de costas, com as pernas estendidas e os braços para trás: Três repetições e três ciclos em 2/4/15, sem pausas entre eles e sem perder os princípios posturais. Faz-se duas vezes, para trocar o cruzamento das pernas e dos braços.'
where category = 'hypopressive' and title_pt = 'Nivel 3' and body_pt like '1. Bipedestación%';

update postpartum_content_cards
set title_pt = replace(title_pt, 'Nivel ', 'Nível ')
where category = 'hypopressive' and title_pt like 'Nivel %';

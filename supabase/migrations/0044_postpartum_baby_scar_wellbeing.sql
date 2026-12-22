-- Pós-parto novo:
--   · babies / baby_growth_logs / baby_vaccines: "O meu bebé" (peso, tamanho e vacinas). Só a mãe lê e escreve:
--     o coach não tem acesso. O lembrete da vacina é enviado pela função "push" (servidor).
--   · scar_assessments + postpartum_profiles.scar_massage_cleared: ponto "Cicatriz" (a mãe regista, o coach vê)
--   · wellbeing_checkins: "Como estás hoje?" (1 resposta por dia; a cor é calculada aqui)
--   · categoria "scar" no conteúdo de Pós-parto (vídeos e conselhos de massagem)

-- ─── O meu bebé (só a mãe) ───────────────────────────────────────

-- baby_number: 1, ou 1 e 2 quando são gémeos. O nome é opcional.
create table babies (
  client_id uuid not null references clients (id) on delete cascade,
  baby_number smallint not null default 1 check (baby_number in (1, 2)),
  name text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (client_id, baby_number)
);

create table baby_growth_logs (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references clients (id) on delete cascade,
  baby_number smallint not null default 1 check (baby_number in (1, 2)),
  recorded_at date not null default current_date,
  weight_kg numeric(5, 2) check (weight_kg between 0.3 and 40),
  length_cm numeric(4, 1) check (length_cm between 20 and 150),
  created_at timestamptz not null default now(),
  check (weight_kg is not null or length_cm is not null)
);
create index baby_growth_logs_client_idx on baby_growth_logs (client_id, baby_number, recorded_at);

create table baby_vaccines (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references clients (id) on delete cascade,
  baby_number smallint not null default 1 check (baby_number in (1, 2)),
  name text not null check (char_length(name) between 1 and 80),
  due_date date not null,
  due_time time,
  done_at date,
  reminded_at timestamptz,
  created_at timestamptz not null default now()
);
create index baby_vaccines_client_idx on baby_vaccines (client_id, baby_number, due_date);
create index baby_vaccines_reminder_idx on baby_vaccines (due_date) where done_at is null and reminded_at is null;

create trigger set_updated_at before update on babies
for each row execute function set_updated_at ();

alter table babies enable row level security;
alter table baby_growth_logs enable row level security;
alter table baby_vaccines enable row level security;

create policy "babies_own" on babies
for all using (client_id = auth.uid ()) with check (client_id = auth.uid ());
create policy "baby_growth_logs_own" on baby_growth_logs
for all using (client_id = auth.uid ()) with check (client_id = auth.uid ());
create policy "baby_vaccines_own" on baby_vaccines
for all using (client_id = auth.uid ()) with check (client_id = auth.uid ());

-- ─── Cicatriz (a mãe regista, o coach vê) ────────────────────────

create table scar_assessments (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references clients (id) on delete cascade,
  assessed_at date not null default current_date,
  pain smallint not null check (pain between 0 and 10),
  pulling text not null check (pulling in ('none', 'little', 'a_lot')),
  numbness boolean not null,
  red_or_swollen boolean not null,
  discharge boolean not null,
  notes text,
  created_at timestamptz not null default now()
);
create index scar_assessments_client_idx on scar_assessments (client_id, assessed_at desc);

alter table scar_assessments enable row level security;
create policy "scar_assessments_select" on scar_assessments
for select using (client_id = auth.uid () or manages_client (client_id));
create policy "scar_assessments_insert_self" on scar_assessments
for insert with check (client_id = auth.uid ());

-- "O meu médico já me deu autorização" para a massagem da cicatriz.
alter table postpartum_profiles add column scar_massage_cleared boolean;

-- ─── Como estás hoje? ────────────────────────────────────────────

create table wellbeing_checkins (
  id uuid primary key default gen_random_uuid (),
  client_id uuid not null references clients (id) on delete cascade,
  checked_on date not null default current_date,
  sleep text not null check (sleep in ('bad', 'ok', 'good')),
  energy text not null check (energy in ('low', 'medium', 'high')),
  pain text not null check (pain in ('none', 'little', 'a_lot')),
  leakage boolean not null,
  -- vermelho: muita dor, ou alguma dor com pouca energia e má noite
  -- amarelo: alguma dor, perdas de urina, pouca energia, ou má noite sem energia alta
  level text not null generated always as (
    case
      when pain = 'a_lot' or (pain = 'little' and sleep = 'bad' and energy = 'low') then 'red'
      when pain = 'little' or leakage or energy = 'low' or (sleep = 'bad' and energy <> 'high') then 'yellow'
      else 'green'
    end
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, checked_on)
);

create trigger set_updated_at before update on wellbeing_checkins
for each row execute function set_updated_at ();

alter table wellbeing_checkins enable row level security;
create policy "wellbeing_checkins_select" on wellbeing_checkins
for select using (client_id = auth.uid () or manages_client (client_id));
create policy "wellbeing_checkins_insert_self" on wellbeing_checkins
for insert with check (client_id = auth.uid ());
create policy "wellbeing_checkins_update_self" on wellbeing_checkins
for update using (client_id = auth.uid ()) with check (client_id = auth.uid ());

-- Resposta vermelha → notificação para o coach (não repete se já estava vermelha).
create or replace function notify_wellbeing_red ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.level = 'red' and (tg_op = 'INSERT' or old.level is distinct from 'red') then
    perform invoke_push(jsonb_build_object('type', 'wellbeing_red', 'checkin_id', new.id));
  end if;
  return new;
end;
$$;
revoke execute on function notify_wellbeing_red () from public, anon, authenticated;

create trigger wellbeing_red_push
after insert or update on wellbeing_checkins
for each row execute function notify_wellbeing_red ();

-- ─── Conteúdo: massagem da cicatriz ──────────────────────────────

alter type postpartum_content_category add value if not exists 'scar';

-- ─── Lembrete da vacina, 3 dias antes ────────────────────────────

-- 09:00 e 10:00 UTC = 10:00 em Lisboa no verão e no inverno; a função só envia quando são 10h em Lisboa.
select cron.schedule('push-vaccine-reminders', '0 9,10 * * *', $$select public.invoke_push('{"type":"vaccines"}'::jsonb)$$);

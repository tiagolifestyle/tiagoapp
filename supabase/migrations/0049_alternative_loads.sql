-- Peso que o cliente aponta nas alternativas (um só valor por exercício).
-- Fica à parte de exercise_logs para não mexer nos pesos do plano nem na evolução de força.
create table alternative_loads (
  client_id uuid not null references clients (id) on delete cascade,
  exercise_id uuid not null references exercises (id) on delete cascade,
  load text not null check (char_length(load) <= 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (client_id, exercise_id)
);

create index alternative_loads_exercise_id_idx on alternative_loads (exercise_id);

create trigger alternative_loads_updated_at before update on alternative_loads
for each row execute function set_updated_at();

alter table alternative_loads enable row level security;

create policy "alternative_loads_select" on alternative_loads
for select using (client_id = auth.uid() or manages_client(client_id));

create policy "alternative_loads_insert_self" on alternative_loads
for insert with check (client_id = auth.uid());

create policy "alternative_loads_update_self" on alternative_loads
for update using (client_id = auth.uid()) with check (client_id = auth.uid());

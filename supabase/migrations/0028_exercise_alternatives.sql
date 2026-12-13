-- ─────────────────────────────────────────────────────────────
-- Alternativas de exercícios: o coach escolhe, na Biblioteca de
-- exercícios, outros exercícios que podem substituir um exercício
-- (ex.: se a máquina estiver ocupada). Aparecem em todos os planos
-- e clientes, no botão "Alternativas" do Treino. Só informativo:
-- as cargas continuam a ser registadas no exercício do plano.
-- ─────────────────────────────────────────────────────────────

create table exercise_alternatives (
  exercise_id uuid not null references exercises (id) on delete cascade,
  alternative_id uuid not null references exercises (id) on delete cascade,
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  primary key (exercise_id, alternative_id),
  check (exercise_id <> alternative_id)
);

create index exercise_alternatives_exercise_idx on exercise_alternatives (exercise_id, order_index);

alter table exercise_alternatives enable row level security;

create policy "exercise_alternatives_select_authenticated" on exercise_alternatives
for select using (auth.uid () is not null);

create policy "exercise_alternatives_write_staff" on exercise_alternatives
for all using (is_staff ())
with check (is_staff ());

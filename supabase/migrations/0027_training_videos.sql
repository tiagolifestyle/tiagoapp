-- ─────────────────────────────────────────────────────────────
-- Vídeos de treino: vídeos do YouTube (não listados) que o coach
-- organiza por categorias; o cliente vê-os dentro da app, procura
-- pelo nome e guarda os seus favoritos.
--   · video_categories: nome PT/ES/EN, cor e ordem
--   · training_videos: id do vídeo no YouTube, título/descrição PT/ES/EN,
--     nível, duração, ordem e se está publicado
--   · video_favorites: os favoritos de cada cliente (só ele os vê)
-- ─────────────────────────────────────────────────────────────

create table video_categories (
  id uuid primary key default gen_random_uuid (),
  name_pt text not null,
  name_es text,
  name_en text,
  color text not null default '#C9A227',
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_updated_at before update on video_categories
for each row execute function set_updated_at ();

alter table video_categories enable row level security;

create policy "video_categories_select_authenticated" on video_categories
for select using (auth.uid () is not null);

create policy "video_categories_write_staff" on video_categories
for all using (is_staff ())
with check (is_staff ());

create table training_videos (
  id uuid primary key default gen_random_uuid (),
  category_id uuid references video_categories (id) on delete set null,
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title_pt text not null,
  title_es text,
  title_en text,
  description_pt text,
  description_es text,
  description_en text,
  level text check (level in ('beginner', 'intermediate', 'advanced')),
  duration_seconds int check (duration_seconds is null or duration_seconds >= 0),
  order_index int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index training_videos_category_idx on training_videos (category_id, order_index);

create trigger set_updated_at before update on training_videos
for each row execute function set_updated_at ();

alter table training_videos enable row level security;

-- Clientes só veem os publicados; o coach vê todos.
create policy "training_videos_select" on training_videos
for select using (auth.uid () is not null and (published or is_staff ()));

create policy "training_videos_write_staff" on training_videos
for all using (is_staff ())
with check (is_staff ());

create table video_favorites (
  client_id uuid not null references profiles (id) on delete cascade,
  video_id uuid not null references training_videos (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (client_id, video_id)
);

alter table video_favorites enable row level security;

-- Cada pessoa só vê e mexe nos seus próprios favoritos.
create policy "video_favorites_own" on video_favorites
for all using (client_id = auth.uid ())
with check (client_id = auth.uid ());

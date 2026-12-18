-- ─────────────────────────────────────────────────────────────
-- Contas novas começam inativas.
--
-- 1. Quem cria conta (na app ou por convite do admin) fica "inactive"
--    até o coach o ativar na ficha do cliente.
-- 2. Quando alguém cria conta sozinho na app (sem convite), o coach
--    recebe uma notificação "Nova conta" no telemóvel.
-- 3. Os conteúdos iguais para todos (vídeos, exercícios, alimentos,
--    pós-parto, hábitos, recompensas, medalhas, pratos especiais) só
--    podem ser lidos pelo coach e por clientes que não estão inativos,
--    também por fora da app. Os dados pessoais de cada cliente não mudam.
-- ─────────────────────────────────────────────────────────────

alter table clients alter column status set default 'inactive';

create or replace function handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, locale)
  values (
    new.id,
    'client',
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data ->> 'locale')::app_locale, 'pt')
  );

  insert into public.clients (id, coach_id, status)
  values (new.id, (new.raw_user_meta_data ->> 'coach_id')::uuid, 'inactive');

  insert into public.conversations (client_id, coach_id)
  values (new.id, (new.raw_user_meta_data ->> 'coach_id')::uuid);

  -- Conta criada na app (sem convite do coach): avisa o coach.
  -- invoke_push nunca falha o registo (apanha os próprios erros).
  if new.raw_user_meta_data ->> 'coach_id' is null then
    perform invoke_push(jsonb_build_object('type', 'new_account', 'user_id', new.id));
  end if;

  return new;
end;
$$;

-- true para o coach e para clientes que não estão inativos.
create or replace function can_read_content ()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    is_staff ()
    or exists (
      select 1 from clients
      where id = auth.uid () and status <> 'inactive'
    );
$$;

alter policy "badges_select_authenticated" on badges using (can_read_content ());
alter policy "exercise_alternatives_select_authenticated" on exercise_alternatives using (can_read_content ());
alter policy "exercises_select_authenticated" on exercises using (can_read_content ());
alter policy "foods_select_authenticated" on foods using (can_read_content ());
alter policy "habits_select_authenticated" on habits using (can_read_content ());
alter policy "postpartum_content_cards_select_authenticated" on postpartum_content_cards using (can_read_content ());
alter policy "rewards_select_authenticated" on rewards using (can_read_content ());
alter policy "video_categories_select_authenticated" on video_categories using (can_read_content ());

alter policy "training_videos_select" on training_videos
using (can_read_content () and (published or is_staff ()));

alter policy "special_dishes_select_unlocked" on special_dishes
using (
  can_read_content ()
  and (
    is_staff ()
    or not exists (select 1 from rewards r where r.unlocks_special_dishes)
    or exists (
      select 1
      from reward_redemptions rr
      join rewards r on r.id = rr.reward_id
      where r.unlocks_special_dishes and rr.client_id = auth.uid ()
    )
  )
);

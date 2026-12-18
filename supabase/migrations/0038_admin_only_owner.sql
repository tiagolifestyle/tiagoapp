-- ─────────────────────────────────────────────────────────────
-- Segurança: só a conta do dono da app pode ser administrador.
--
-- 1. Contas novas (criadas na app ou convidadas pelo admin) são
--    sempre "client", diga o que disser o pedido de registo.
-- 2. O papel de uma conta não pode ser mudado pela app
--    (nem pelo próprio cliente, nem por pedidos diretos à API).
-- 3. As permissões de administrador/coach (is_admin, is_staff,
--    manages_client) só valem para a conta do dono, mesmo que
--    outra conta tenha o papel mudado por outra via.
-- ─────────────────────────────────────────────────────────────

-- A conta do dono (a única com acesso de administrador).
create or replace function app_owner_id ()
returns uuid
language sql
immutable
as $$
  select 'dbdb19da-783a-4d1d-bea1-765dea6ec6ad'::uuid;
$$;

-- 1. Registo: o papel é sempre "client". O nome, a língua e o coach
--    (convites do admin) continuam a vir de raw_user_meta_data.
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

  insert into public.clients (id, coach_id)
  values (new.id, (new.raw_user_meta_data ->> 'coach_id')::uuid);

  insert into public.conversations (client_id, coach_id)
  values (new.id, (new.raw_user_meta_data ->> 'coach_id')::uuid);

  return new;
end;
$$;

-- 2. Guarda do papel em profiles.
--    (security invoker de propósito: current_user é quem fez o pedido)
create or replace function guard_profile_role ()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role in ('admin', 'coach') and new.id <> app_owner_id () then
    raise exception 'Só a conta do coach pode ter acesso de administrador.'
      using errcode = '42501';
  end if;

  if tg_op = 'UPDATE'
     and new.role is distinct from old.role
     and current_user in ('anon', 'authenticated') then
    raise exception 'O papel da conta não pode ser mudado pela app.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_profile_role on profiles;
create trigger guard_profile_role
before insert or update on profiles
for each row execute function guard_profile_role ();

-- 3. Permissões presas à conta do dono.
create or replace function is_admin ()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.uid () = app_owner_id (), false) and auth_role () = 'admin';
$$;

create or replace function is_staff ()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.uid () = app_owner_id (), false) and auth_role () in ('admin', 'coach');
$$;

create or replace function manages_client (p_client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    is_admin ()
    or (
      coalesce(auth.uid () = app_owner_id (), false)
      and exists (
        select 1 from clients
        where id = p_client_id and coach_id = auth.uid ()
      )
    );
$$;

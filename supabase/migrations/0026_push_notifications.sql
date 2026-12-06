-- Notificações no telemóvel (Web Push).
--   · push_subscriptions: os aparelhos (cliente ou coach) que aceitaram notificações
--   · push_config: segredo interno + chaves VAPID (só o servidor lê; criadas pela função "push")
--   · renewal_reminders: avisos de renovação já enviados (um por cliente e por data "Ativo até")
--   · cada mensagem nova no chat chama a função "push" (pg_net)
--   · todos os dias às 10:00 de Lisboa a função avisa quem tem o "Ativo até" a ≤3 dias (pg_cron)

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

create table push_config (
  id boolean primary key default true check (id),
  webhook_secret text not null,
  vapid_public_key text,
  vapid_private_jwk jsonb,
  vapid_subject text,
  created_at timestamptz not null default now()
);
alter table push_config enable row level security;
revoke all on push_config from anon, authenticated;
insert into push_config (webhook_secret) values (replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));

create table push_subscriptions (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references profiles (id) on delete cascade,
  app text not null check (app in ('client', 'coach')),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  locale text check (locale in ('pt', 'es', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on push_subscriptions (user_id, app);
alter table push_subscriptions enable row level security;
create policy "push_subscriptions_select_own" on push_subscriptions
  for select using (user_id = auth.uid());

create table renewal_reminders (
  client_id uuid not null references clients (id) on delete cascade,
  active_until date not null,
  sent_at timestamptz not null default now(),
  primary key (client_id, active_until)
);
alter table renewal_reminders enable row level security;
create policy "renewal_reminders_select_staff" on renewal_reminders
  for select using (is_staff());

-- Chave pública VAPID (o browser precisa dela para se inscrever).
create or replace function get_push_public_key ()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select vapid_public_key from push_config where id;
$$;
revoke execute on function get_push_public_key () from public, anon;
grant execute on function get_push_public_key () to authenticated;

-- Guarda (ou reatribui) o aparelho à pessoa com sessão iniciada.
create or replace function save_push_subscription (p_app text, p_endpoint text, p_p256dh text, p_auth text, p_locale text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if p_app not in ('client', 'coach') then
    raise exception 'invalid app';
  end if;
  if p_app = 'coach' and not is_staff() then
    raise exception 'not staff';
  end if;

  insert into push_subscriptions (user_id, app, endpoint, p256dh, auth, locale)
  values (auth.uid(), p_app, p_endpoint, p_p256dh, p_auth, case when p_locale in ('pt', 'es', 'en') then p_locale end)
  on conflict (endpoint) do update
    set user_id = excluded.user_id,
        app = excluded.app,
        p256dh = excluded.p256dh,
        auth = excluded.auth,
        locale = excluded.locale,
        updated_at = now();
end;
$$;
revoke execute on function save_push_subscription (text, text, text, text, text) from public, anon;
grant execute on function save_push_subscription (text, text, text, text, text) to authenticated;

-- Chama a Edge Function "push" (assíncrono; nunca faz falhar quem a chamou).
create or replace function invoke_push (payload jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_secret text;
begin
  select webhook_secret into v_secret from push_config where id;
  perform net.http_post(
    url := 'https://iaomncixumeazxbuzzjw.supabase.co/functions/v1/push',
    body := payload,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', v_secret),
    timeout_milliseconds := 15000
  );
exception when others then
  raise warning 'invoke_push: %', sqlerrm;
end;
$$;
revoke execute on function invoke_push (jsonb) from public, anon, authenticated;

create or replace function notify_message_push ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform invoke_push(jsonb_build_object('type', 'message', 'message_id', new.id));
  return new;
end;
$$;

create trigger messages_push_notification
after insert on messages
for each row execute function notify_message_push ();

-- 09:00 e 10:00 UTC = 10:00 em Lisboa no verão e no inverno; a função só envia quando são 10h em Lisboa.
select cron.schedule('push-renewal-reminders', '0 9,10 * * *', $$select public.invoke_push('{"type":"renewals"}'::jsonb)$$);

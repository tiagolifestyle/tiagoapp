-- ─────────────────────────────────────────────────────────────
-- Mensagens: cada pessoa pode editar e apagar as suas próprias
-- mensagens (o coach as dele, o cliente as dele).
--
-- - Apagar: a mensagem desaparece para os dois, sem deixar rasto.
-- - Editar: só o texto; fica marcada como "editada" (edited_at).
-- - A outra pessoa da conversa continua a poder marcar como lida
--   (read_at), mas não pode mudar o texto de uma mensagem que não é dela.
-- ─────────────────────────────────────────────────────────────

alter table messages add column if not exists edited_at timestamptz;

create or replace function guard_message_update ()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- pedidos vindos da app / admin (não do servidor)
  if current_user in ('anon', 'authenticated') then
    if new.sender_id is distinct from old.sender_id
       or new.conversation_id is distinct from old.conversation_id
       or new.created_at is distinct from old.created_at then
      raise exception 'Não é possível mudar esta mensagem.' using errcode = '42501';
    end if;

    if new.body is distinct from old.body then
      if auth.uid () is distinct from old.sender_id then
        raise exception 'Só quem escreveu a mensagem a pode editar.' using errcode = '42501';
      end if;
      if btrim(coalesce(new.body, '')) = '' then
        raise exception 'A mensagem não pode ficar vazia.' using errcode = '23514';
      end if;
    end if;
  end if;

  if new.body is distinct from old.body then
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;

  return new;
end;
$$;

drop trigger if exists guard_message_update on messages;
create trigger guard_message_update
before update on messages
for each row execute function guard_message_update ();

drop policy if exists "messages_delete_own" on messages;
create policy "messages_delete_own" on messages
for delete using (
  sender_id = auth.uid ()
  and exists (
    select 1 from conversations c
    where c.id = conversation_id and (c.client_id = auth.uid () or manages_client (c.client_id))
  )
);

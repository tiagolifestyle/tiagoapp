"use client";

import { useEffect, useState } from "react";
import type { Message } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export function MessagesTab({ clientId }: { clientId: string }) {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [coachId, setCoachId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  // Mensagem minha tocada (mostra Editar / Apagar), a confirmar apagar, ou a ser editada.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function load() {
    const supabase = createBrowserSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setCoachId(user?.id ?? null);

    const { data: conversation } = await supabase
      .from("conversations")
      .select("id")
      .eq("client_id", clientId)
      .maybeSingle();

    if (conversation?.id) {
      setConversationId(conversation.id);
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversation.id)
        .order("created_at", { ascending: true });
      setMessages((data ?? []) as Message[]);

      const unreadIds = (data ?? [])
        .filter((message) => message.sender_id !== user?.id && !message.read_at)
        .map((message) => message.id);
      if (unreadIds.length > 0) {
        await supabase.from("messages").update({ read_at: new Date().toISOString() }).in("id", unreadIds);
      }
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  async function send() {
    if (!conversationId || !coachId || !draft.trim()) return;
    const supabase = createBrowserSupabaseClient();
    const text = draft;
    setDraft("");
    if (editingId) {
      const id = editingId;
      setEditingId(null);
      await supabase.from("messages").update({ body: text.trim() }).eq("id", id);
    } else {
      await supabase.from("messages").insert({ conversation_id: conversationId, sender_id: coachId, body: text.trim() });
    }
    await load();
  }

  function startEdit(message: Message) {
    setSelectedId(null);
    setConfirmDeleteId(null);
    setEditingId(message.id);
    setDraft(message.body);
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft("");
  }

  async function remove(messageId: string) {
    const supabase = createBrowserSupabaseClient();
    setSelectedId(null);
    setConfirmDeleteId(null);
    if (editingId === messageId) cancelEdit();
    await supabase.from("messages").delete().eq("id", messageId);
    await load();
  }

  return (
    <div className="flex h-[60vh] max-w-2xl flex-col rounded-2xl border border-border bg-surface">
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.map((message) => {
          const isMine = message.sender_id === coachId;
          const bubbleClass = `max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
            isMine ? "ml-auto bg-accent text-background" : "bg-surface-elevated text-foreground"
          }`;
          const edited = message.edited_at ? (
            <span className={`mt-0.5 block text-right text-[11px] ${isMine ? "opacity-70" : "text-muted"}`}>editada</span>
          ) : null;
          if (!isMine) {
            return (
              <div key={message.id} className={bubbleClass}>
                {message.body}
                {edited}
              </div>
            );
          }
          return (
            <div key={message.id} className="flex flex-col items-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedId(selectedId === message.id ? null : message.id);
                  setConfirmDeleteId(null);
                }}
                className={`${bubbleClass} block text-left ${editingId === message.id ? "opacity-60" : "hover:opacity-90"}`}
              >
                {message.body}
                {edited}
              </button>
              {selectedId === message.id && confirmDeleteId !== message.id && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(message)}
                    className="rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-foreground hover:border-accent"
                  >
                    ✏️ Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(message.id)}
                    className="rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-danger hover:border-danger"
                  >
                    🗑️ Apagar
                  </button>
                </div>
              )}
              {confirmDeleteId === message.id && (
                <div className="flex flex-wrap items-center justify-end gap-2 rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs">
                  <span className="text-foreground">
                    <b>Apagar esta mensagem?</b> <span className="text-muted">Vai desaparecer para os dois.</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(message.id)}
                    className="rounded-lg bg-danger px-3 py-1.5 font-semibold text-white hover:opacity-90"
                  >
                    Apagar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setSelectedId(null);
                    }}
                    className="rounded-lg px-2 py-1.5 font-semibold text-muted hover:text-foreground"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {messages.length === 0 && <p className="text-sm text-muted">Ainda não há mensagens nesta conversa.</p>}
      </div>
      {editingId && (
        <div className="flex items-center gap-2 border-t border-border px-4 pt-3 text-xs font-semibold">
          <span className="flex-1 text-accent">✏️ A editar a mensagem</span>
          <button type="button" onClick={cancelEdit} className="text-muted hover:text-foreground">
            Cancelar
          </button>
        </div>
      )}
      <div className={`flex items-center gap-2 p-4 ${editingId ? "" : "border-t border-border"}`}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && send()}
          placeholder="Escreve uma mensagem…"
          className="flex-1 rounded-2xl border border-border bg-surface-elevated px-4 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />
        <button onClick={send} className="rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90">
          {editingId ? "Guardar" : "Enviar"}
        </button>
      </div>
    </div>
  );
}

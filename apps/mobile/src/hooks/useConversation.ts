import { useCallback, useEffect, useState } from "react";
import type { Message } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// Mostra as mensagens mais recentes; "Ver mensagens anteriores" carrega mais 100.
const PAGE_SIZE = 100;

export function useConversation(clientId: string | undefined) {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [hasOlder, setHasOlder] = useState(false);

  const load = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);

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
        .order("created_at", { ascending: false })
        .limit(limit + 1);
      const rows = (data ?? []) as Message[];
      const recent = rows.slice(0, limit);
      setHasOlder(rows.length > limit);
      // Vêm das mais recentes para as mais antigas; no ecrã mostram-se por ordem.
      setMessages([...recent].reverse());

      const unreadIds = recent
        .filter((message) => message.sender_id !== clientId && !message.read_at)
        .map((message) => message.id);
      if (unreadIds.length > 0) {
        await supabase.from("messages").update({ read_at: new Date().toISOString() }).in("id", unreadIds);
      }
    }

    setIsLoading(false);
  }, [clientId, limit]);

  function loadOlder() {
    setLimit((current) => current + PAGE_SIZE);
  }

  useEffect(() => {
    load();
  }, [load]);

  async function sendMessage(body: string) {
    if (!conversationId || !clientId || !body.trim()) return;
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: clientId,
      body: body.trim(),
    });
    await load();
  }

  // Só as próprias mensagens (a base de dados também o garante).
  async function editMessage(messageId: string, body: string) {
    if (!body.trim()) return;
    await supabase.from("messages").update({ body: body.trim() }).eq("id", messageId);
    await load();
  }

  async function deleteMessage(messageId: string) {
    await supabase.from("messages").delete().eq("id", messageId);
    await load();
  }

  return { messages, isLoading, hasOlder, loadOlder, refresh: load, sendMessage, editMessage, deleteMessage };
}

import Link from "next/link";
import { Users, UserCheck, UserX, ClipboardList, MessageCircle } from "lucide-react";
import { daysUntil } from "@tiagolifestyle/shared";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/StatCard";
import { Card } from "@/components/Card";
import { PushToggle } from "@/components/PushToggle";

const ENDING_SOON_DAYS = 7;

// Data de hoje em Lisboa (o servidor corre em UTC).
function lisbonToday(): Date {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" })
    .format(new Date())
    .split("-")
    .map(Number);
  return new Date(year, month - 1, day);
}

function isoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function endingLabel(endDate: string, daysLeft: number): string {
  if (daysLeft <= 0) return "Termina hoje";
  if (daysLeft === 1) return "Termina amanhã";
  const [, month, day] = endDate.split("-");
  return `Termina a ${day}/${month} · faltam ${daysLeft} dias`;
}

export default async function OverviewPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = lisbonToday();
  const endingLimit = new Date(today);
  endingLimit.setDate(endingLimit.getDate() + ENDING_SOON_DAYS);

  const [total, active, inactive, pendingCheckinRows, unreadRows, endingRows] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("status", "inactive"),
    supabase.from("checkins").select("id, client_id").eq("status", "pending"),
    supabase.from("messages").select("conversation_id").is("read_at", null).neq("sender_id", user?.id ?? ""),
    supabase
      .from("clients")
      .select("id, active_until")
      .eq("status", "active")
      .gte("active_until", isoDate(today))
      .lte("active_until", isoDate(endingLimit))
      .order("active_until", { ascending: true }),
  ]);

  let endingSoon: { clientId: string; name: string; endDate: string; daysLeft: number }[] = [];
  if ((endingRows.data ?? []).length > 0) {
    const { data: endingProfiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", (endingRows.data ?? []).map((row) => row.id));
    const endingNameById = new Map((endingProfiles ?? []).map((p) => [p.id, p.full_name]));
    endingSoon = (endingRows.data ?? []).map((row) => ({
      clientId: row.id,
      name: endingNameById.get(row.id) ?? "—",
      endDate: row.active_until as string,
      daysLeft: daysUntil(row.active_until as string, today),
    }));
  }

  const unreadByConversation = new Map<string, number>();
  for (const row of unreadRows.data ?? []) {
    unreadByConversation.set(row.conversation_id, (unreadByConversation.get(row.conversation_id) ?? 0) + 1);
  }

  let unreadByClient: { clientId: string; name: string; count: number }[] = [];
  if (unreadByConversation.size > 0) {
    const { data: conversations } = await supabase
      .from("conversations")
      .select("id, client_id")
      .in("id", [...unreadByConversation.keys()]);

    const clientIds = [...new Set((conversations ?? []).map((c) => c.client_id))];
    const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", clientIds);
    const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

    unreadByClient = (conversations ?? [])
      .map((conversation) => ({
        clientId: conversation.client_id,
        name: nameById.get(conversation.client_id) ?? "—",
        count: unreadByConversation.get(conversation.id) ?? 0,
      }))
      .sort((a, b) => b.count - a.count);
  }

  const unreadTotal = unreadByClient.reduce((sum, row) => sum + row.count, 0);

  const pendingCheckinByConversationClient = new Map<string, number>();
  for (const row of pendingCheckinRows.data ?? []) {
    pendingCheckinByConversationClient.set(
      row.client_id,
      (pendingCheckinByConversationClient.get(row.client_id) ?? 0) + 1
    );
  }

  let pendingCheckinByClient: { clientId: string; name: string; count: number }[] = [];
  if (pendingCheckinByConversationClient.size > 0) {
    const { data: checkinProfiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", [...pendingCheckinByConversationClient.keys()]);
    const checkinNameById = new Map((checkinProfiles ?? []).map((p) => [p.id, p.full_name]));

    pendingCheckinByClient = [...pendingCheckinByConversationClient.entries()]
      .map(([clientId, count]) => ({
        clientId,
        name: checkinNameById.get(clientId) ?? "—",
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Visão geral</h1>
        <p className="mt-1 text-sm text-muted">O estado dos teus clientes, num relance.</p>
      </div>

      <PushToggle />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total de clientes" value={total.count ?? 0} icon={Users} />
        <StatCard label="Clientes ativos" value={active.count ?? 0} icon={UserCheck} />
        <StatCard label="Clientes inativos" value={inactive.count ?? 0} icon={UserX} tone="warning" />
        <StatCard
          label="Check-ins pendentes"
          value={pendingCheckinRows.data?.length ?? 0}
          icon={ClipboardList}
          tone={(pendingCheckinRows.data?.length ?? 0) > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Mensagens por ler"
          value={unreadTotal}
          icon={MessageCircle}
          tone={unreadTotal > 0 ? "warning" : "default"}
        />
      </div>

      <Card className="gap-3">
        <p className="text-sm font-medium text-foreground">Planos a terminar (próximos {ENDING_SOON_DAYS} dias)</p>
        {endingSoon.length === 0 ? (
          <p className="text-sm text-muted">Nenhum cliente com o «Ativo até» a terminar nos próximos {ENDING_SOON_DAYS} dias.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {endingSoon.map((row) => (
              <Link
                key={row.clientId}
                href={`/clients/${row.clientId}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-2.5 hover:bg-surface-elevated"
              >
                <span className="text-sm text-foreground">{row.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    row.daysLeft <= 3 ? "bg-warning text-background" : "bg-surface-elevated text-muted"
                  }`}
                >
                  {endingLabel(row.endDate, row.daysLeft)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {unreadByClient.length > 0 && (
        <Card className="gap-3">
          <p className="text-sm font-medium text-foreground">Mensagens por ler, por cliente</p>
          <div className="flex flex-col gap-2">
            {unreadByClient.map((row) => (
              <Link
                key={row.clientId}
                href={`/clients/${row.clientId}?tab=messages`}
                className="flex items-center justify-between rounded-xl border border-border px-4 py-2.5 hover:bg-surface-elevated"
              >
                <span className="text-sm text-foreground">{row.name}</span>
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-background">{row.count}</span>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {pendingCheckinByClient.length > 0 && (
        <Card className="gap-3">
          <p className="text-sm font-medium text-foreground">Check-ins pendentes, por cliente</p>
          <div className="flex flex-col gap-2">
            {pendingCheckinByClient.map((row) => (
              <Link
                key={row.clientId}
                href={`/clients/${row.clientId}?tab=checkins`}
                className="flex items-center justify-between rounded-xl border border-border px-4 py-2.5 hover:bg-surface-elevated"
              >
                <span className="text-sm text-foreground">{row.name}</span>
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-background">{row.count}</span>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

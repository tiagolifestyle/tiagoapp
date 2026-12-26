// Notificações no telemóvel (Web Push) da TiagoLifeStyle.
// Chamada só pela própria base de dados (trigger das mensagens e tarefa diária das 10:00),
// com o segredo guardado em push_config — não é uma API pública.
//
//   { type: "message", message_id }        → avisa quem recebeu uma mensagem no chat
//   { type: "renewals", dry_run?, force? }  → avisa clientes cujo "Ativo até" acaba em ≤3 dias (+ o coach)
//   { type: "new_account", user_id }        → avisa o coach que alguém criou conta (fica à espera de ativação)
//   { type: "vaccines", dry_run?, force? }  → avisa a mãe 3 dias antes da vacina do bebé (Pós-parto → O meu bebé)
//   { type: "wellbeing_red", checkin_id }   → avisa o coach que uma cliente respondeu "vermelho" em "Como estás hoje?"
//   { type: "postpartum_alert", kind, client_id } → avisa o coach de um sinal no Pós-parto (correr, soalho pélvico, diástase, cicatriz)
//   { type: "test", user_id }               → notificação de teste para todos os aparelhos dessa pessoa
//   { type: "setup" }                       → cria as chaves VAPID se ainda não existirem

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.47.10";
import { generateVapidKeys, sendWebPush, type VapidKeys } from "./webpush.ts";
import {
  messageForClient,
  messageForCoach,
  newAccountForCoach,
  pickLocale,
  postpartumAlertForCoach,
  type PostpartumAlertKind,
  renewalForClient,
  renewalForCoach,
  testNotification,
  vaccineForClient,
  wellbeingRedForCoach,
} from "./texts.ts";

type App = "client" | "coach";

interface Subscription {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  locale: string | null;
}

interface NotificationPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
  actions?: { action: string; title: string; url: string }[];
}

const RENEWAL_DAYS_BEFORE = 3;
const RENEWAL_HOUR_LISBON = 10;
const VACCINE_DAYS_BEFORE = 3;
const VAPID_SUBJECT = "https://tiagoapp-admin.vercel.app";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function lisbonNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Lisbon",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value])
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

function firstName(fullName: string | null | undefined) {
  return (fullName ?? "").trim().split(/\s+/)[0] || "Tiago";
}

async function loadConfig(db: SupabaseClient): Promise<{ secret: string; vapid: VapidKeys }> {
  const { data, error } = await db.from("push_config").select("*").eq("id", true).single();
  if (error || !data) throw new Error(`push_config: ${error?.message ?? "sem linha"}`);

  if (!data.vapid_public_key) {
    const keys = await generateVapidKeys(VAPID_SUBJECT);
    await db
      .from("push_config")
      .update({ vapid_public_key: keys.publicKey, vapid_private_jwk: keys.privateJwk, vapid_subject: keys.subject })
      .eq("id", true)
      .is("vapid_public_key", null);
    return loadConfig(db);
  }

  return {
    secret: data.webhook_secret as string,
    vapid: {
      publicKey: data.vapid_public_key as string,
      privateJwk: data.vapid_private_jwk as JsonWebKey,
      subject: (data.vapid_subject as string | null) ?? VAPID_SUBJECT,
    },
  };
}

// Envia para todos os aparelhos de uma pessoa (na app indicada). Apaga subscrições que já não existem.
async function sendToUser(
  db: SupabaseClient,
  vapid: VapidKeys,
  userId: string,
  app: App,
  build: (subscription: Subscription) => NotificationPayload
) {
  const { data: subscriptions } = await db
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth, locale")
    .eq("user_id", userId)
    .eq("app", app);

  let sent = 0;
  for (const subscription of (subscriptions ?? []) as Subscription[]) {
    try {
      const result = await sendWebPush(subscription, build(subscription), vapid, { urgency: "high" });
      if (result.ok) sent++;
      else if (result.gone) await db.from("push_subscriptions").delete().eq("id", subscription.id);
      else console.warn("push falhou", result.status, subscription.endpoint.slice(0, 40));
    } catch (error) {
      console.warn("push erro", String(error));
    }
  }
  return sent;
}

async function staffRecipients(db: SupabaseClient, coachId: string | null): Promise<string[]> {
  if (coachId) return [coachId];
  const { data } = await db.from("profiles").select("id").eq("role", "admin");
  return (data ?? []).map((row) => row.id as string);
}

async function handleMessage(db: SupabaseClient, vapid: VapidKeys, messageId: string) {
  const { data: message } = await db
    .from("messages")
    .select("id, sender_id, conversation_id, conversations(client_id, coach_id)")
    .eq("id", messageId)
    .maybeSingle();
  if (!message) return { sent: 0, reason: "message not found" };

  const conversation = (Array.isArray(message.conversations) ? message.conversations[0] : message.conversations) as {
    client_id: string;
    coach_id: string | null;
  } | null;
  if (!conversation) return { sent: 0, reason: "conversation not found" };

  const { data: sender } = await db.from("profiles").select("full_name").eq("id", message.sender_id).maybeSingle();
  let sent = 0;

  if (message.sender_id === conversation.client_id) {
    const text = messageForCoach((sender?.full_name as string | undefined) ?? "cliente");
    for (const staffId of await staffRecipients(db, conversation.coach_id)) {
      sent += await sendToUser(db, vapid, staffId, "coach", () => ({
        ...text,
        url: `/clients/${conversation.client_id}?tab=messages`,
        tag: `msg-${conversation.client_id}`,
      }));
    }
  } else {
    const { data: client } = await db.from("profiles").select("locale").eq("id", conversation.client_id).maybeSingle();
    sent += await sendToUser(db, vapid, conversation.client_id, "client", (subscription) => ({
      ...messageForClient(pickLocale(subscription.locale ?? (client?.locale as string | undefined)), firstName(sender?.full_name as string)),
      url: "/coach",
      tag: "msg",
    }));
  }
  return { sent };
}

async function handleNewAccount(db: SupabaseClient, vapid: VapidKeys, userId: string) {
  const { data: client } = await db
    .from("clients")
    .select("id, coach_id, status, profiles!clients_id_fkey(full_name)")
    .eq("id", userId)
    .maybeSingle();
  if (!client) return { sent: 0, reason: "client not found" };
  if (client.status !== "inactive") return { sent: 0, reason: "already active" };

  const profile = (Array.isArray(client.profiles) ? client.profiles[0] : client.profiles) as {
    full_name: string | null;
  } | null;
  const text = newAccountForCoach(profile?.full_name?.trim() || "—");
  let sent = 0;
  for (const staffId of await staffRecipients(db, client.coach_id as string | null)) {
    sent += await sendToUser(db, vapid, staffId, "coach", () => ({
      ...text,
      url: `/clients/${client.id}`,
      tag: `new-account-${client.id}`,
    }));
  }
  return { sent };
}

async function handleRenewals(db: SupabaseClient, vapid: VapidKeys, dryRun: boolean, force: boolean) {
  const now = lisbonNow();
  if (!force && now.hour !== RENEWAL_HOUR_LISBON) return { skipped: `hora em Lisboa: ${now.hour}` };

  const { data: clients } = await db
    .from("clients")
    .select("id, active_until, sex, coach_id, profiles!clients_id_fkey(full_name, locale)")
    .eq("status", "active")
    .gte("active_until", now.date)
    .lte("active_until", addDays(now.date, RENEWAL_DAYS_BEFORE));

  const due: { id: string; name: string; endDate: string; daysLeft: number }[] = [];
  for (const client of clients ?? []) {
    const profile = (Array.isArray(client.profiles) ? client.profiles[0] : client.profiles) as {
      full_name: string | null;
      locale: string | null;
    } | null;
    const endDate = client.active_until as string;
    const daysLeft = daysBetween(now.date, endDate);
    const name = profile?.full_name ?? "—";

    if (dryRun) {
      const { data: already } = await db
        .from("renewal_reminders")
        .select("client_id")
        .eq("client_id", client.id)
        .eq("active_until", endDate)
        .maybeSingle();
      if (!already) due.push({ id: client.id as string, name, endDate, daysLeft });
      continue;
    }

    // Marca primeiro como enviado: se a tarefa correr duas vezes, só a primeira envia.
    const { data: inserted } = await db
      .from("renewal_reminders")
      .upsert({ client_id: client.id, active_until: endDate }, { onConflict: "client_id,active_until", ignoreDuplicates: true })
      .select("client_id");
    if (!inserted || inserted.length === 0) continue;

    due.push({ id: client.id as string, name, endDate, daysLeft });

    await sendToUser(db, vapid, client.id as string, "client", (subscription) => {
      const text = renewalForClient(pickLocale(subscription.locale ?? profile?.locale), daysLeft);
      return {
        title: text.title,
        body: text.body,
        url: "/",
        tag: "renewal",
        actions: [{ action: "renew", title: text.renewLabel, url: text.whatsappUrl }],
      };
    });

    const coachText = renewalForCoach(name, client.sex as string | null, endDate, daysLeft);
    for (const staffId of await staffRecipients(db, client.coach_id as string | null)) {
      await sendToUser(db, vapid, staffId, "coach", () => ({
        ...coachText,
        url: `/clients/${client.id}`,
        tag: `renewal-${client.id}`,
      }));
    }
  }

  return { today: now.date, dryRun, clients: due };
}

async function handleVaccines(db: SupabaseClient, vapid: VapidKeys, dryRun: boolean, force: boolean) {
  const now = lisbonNow();
  if (!force && now.hour !== RENEWAL_HOUR_LISBON) return { skipped: `hora em Lisboa: ${now.hour}` };

  const { data: vaccines, error } = await db
    .from("baby_vaccines")
    .select("id, client_id, baby_number, name, due_date, due_time, clients!inner(status, profiles!clients_id_fkey(locale))")
    .eq("clients.status", "active")
    .is("done_at", null)
    .is("reminded_at", null)
    .gte("due_date", now.date)
    .lte("due_date", addDays(now.date, VACCINE_DAYS_BEFORE));
  if (error) throw new Error(`baby_vaccines: ${error.message}`);
  if (dryRun) return { today: now.date, dryRun, due: (vaccines ?? []).length };

  let sent = 0;
  let reminded = 0;
  for (const vaccine of vaccines ?? []) {
    // Marca primeiro como avisada: se a tarefa correr duas vezes, só a primeira envia.
    const { data: claimed } = await db
      .from("baby_vaccines")
      .update({ reminded_at: new Date().toISOString() })
      .eq("id", vaccine.id)
      .is("reminded_at", null)
      .select("id");
    if (!claimed || claimed.length === 0) continue;
    reminded++;

    const client = (Array.isArray(vaccine.clients) ? vaccine.clients[0] : vaccine.clients) as {
      profiles: { locale: string | null } | { locale: string | null }[] | null;
    } | null;
    const profile = Array.isArray(client?.profiles) ? client?.profiles[0] : client?.profiles;

    // O nome do bebé só faz falta quando são gémeos.
    const { data: babies } = await db.from("babies").select("baby_number, name").eq("client_id", vaccine.client_id);
    const babyName =
      (babies ?? []).length > 1
        ? ((babies ?? []).find((baby) => baby.baby_number === vaccine.baby_number)?.name as string | undefined)
        : undefined;

    sent += await sendToUser(db, vapid, vaccine.client_id as string, "client", (subscription) => ({
      ...vaccineForClient(pickLocale(subscription.locale ?? profile?.locale), {
        name: vaccine.name as string,
        dueDate: vaccine.due_date as string,
        dueTime: vaccine.due_time as string | null,
        daysLeft: daysBetween(now.date, vaccine.due_date as string),
        babyName: babyName ?? null,
      }),
      url: "/postpartum-section?section=baby&view=vaccines",
      tag: `vaccine-${vaccine.id}`,
    }));
  }
  return { today: now.date, reminded, sent };
}

async function handleWellbeingRed(db: SupabaseClient, vapid: VapidKeys, checkinId: string) {
  const { data: checkin } = await db
    .from("wellbeing_checkins")
    .select("client_id, level, clients(coach_id, profiles!clients_id_fkey(full_name))")
    .eq("id", checkinId)
    .maybeSingle();
  if (!checkin || checkin.level !== "red") return { sent: 0, reason: "not red" };

  const client = (Array.isArray(checkin.clients) ? checkin.clients[0] : checkin.clients) as {
    coach_id: string | null;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  } | null;
  const profile = Array.isArray(client?.profiles) ? client?.profiles[0] : client?.profiles;
  const text = wellbeingRedForCoach(profile?.full_name?.trim() || "Uma cliente");
  let sent = 0;
  for (const staffId of await staffRecipients(db, client?.coach_id ?? null)) {
    sent += await sendToUser(db, vapid, staffId, "coach", () => ({
      ...text,
      url: `/clients/${checkin.client_id}?tab=postpartum`,
      tag: `wellbeing-${checkin.client_id}`,
    }));
  }
  return { sent };
}

const POSTPARTUM_ALERTS: PostpartumAlertKind[] = ["run", "pelvic", "diastasis", "scar"];

async function handlePostpartumAlert(db: SupabaseClient, vapid: VapidKeys, kind: PostpartumAlertKind, clientId: string) {
  if (!POSTPARTUM_ALERTS.includes(kind)) return { sent: 0, reason: "unknown kind" };
  const { data: client } = await db
    .from("clients")
    .select("id, coach_id, profiles!clients_id_fkey(full_name)")
    .eq("id", clientId)
    .maybeSingle();
  if (!client) return { sent: 0, reason: "client not found" };

  const profile = (Array.isArray(client.profiles) ? client.profiles[0] : client.profiles) as {
    full_name: string | null;
  } | null;
  const text = postpartumAlertForCoach(kind, profile?.full_name?.trim() || "Uma cliente");
  let sent = 0;
  for (const staffId of await staffRecipients(db, client.coach_id as string | null)) {
    sent += await sendToUser(db, vapid, staffId, "coach", () => ({
      ...text,
      url: `/clients/${client.id}?tab=postpartum`,
      tag: `postpartum-${kind}-${client.id}`,
    }));
  }
  return { sent };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let config: Awaited<ReturnType<typeof loadConfig>>;
  try {
    config = await loadConfig(db);
  } catch (error) {
    console.error(String(error));
    return json({ error: "config" }, 500);
  }

  if (req.headers.get("x-push-secret") !== config.secret) return json({ error: "unauthorized" }, 401);

  const body = await req.json().catch(() => ({}));
  try {
    switch (body.type) {
      case "setup":
        return json({ ok: true, publicKey: config.vapid.publicKey });
      case "message":
        return json(await handleMessage(db, config.vapid, String(body.message_id)));
      case "renewals":
        return json(await handleRenewals(db, config.vapid, Boolean(body.dry_run), Boolean(body.force)));
      case "new_account":
        return json(await handleNewAccount(db, config.vapid, String(body.user_id)));
      case "vaccines":
        return json(await handleVaccines(db, config.vapid, Boolean(body.dry_run), Boolean(body.force)));
      case "wellbeing_red":
        return json(await handleWellbeingRed(db, config.vapid, String(body.checkin_id)));
      case "postpartum_alert":
        return json(await handlePostpartumAlert(db, config.vapid, body.kind as PostpartumAlertKind, String(body.client_id)));
      case "test": {
        const { data: profile } = await db.from("profiles").select("locale, role").eq("id", body.user_id).maybeSingle();
        const apps: App[] = ["client", "coach"];
        let sent = 0;
        for (const app of apps) {
          sent += await sendToUser(db, config.vapid, String(body.user_id), app, (subscription) => ({
            ...testNotification(pickLocale(subscription.locale ?? (profile?.locale as string | undefined))),
            url: "/",
            tag: "test",
          }));
        }
        return json({ sent });
      }
      default:
        return json({ error: "unknown type" }, 400);
    }
  } catch (error) {
    console.error(String(error));
    return json({ error: String(error) }, 500);
  }
});

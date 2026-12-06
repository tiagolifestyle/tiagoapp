// Notificações no telemóvel (Web Push) — usado pela app do cliente (PWA) e pelo admin.
// O service worker é o ficheiro /sw.js de cada app; o envio é feito pela Edge Function "push".
import type { SupabaseClient } from "@supabase/supabase-js";

export type PushApp = "client" | "coach";
// "ios-install": iPhone/iPad a usar a app no Safari — só recebe notificações depois de a adicionar ao ecrã principal.
export type PushSupport = "supported" | "ios-install" | "unsupported";
export type PushPermission = "default" | "granted" | "denied";

export const COACH_WHATSAPP = "351966530401";
// O aviso de renovação aparece a partir de 3 dias antes do "Ativo até".
export const RENEWAL_NOTICE_DAYS = 3;

export function whatsAppUrl(text: string): string {
  return `https://wa.me/${COACH_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

// Dias de hoje até à data (AAAA-MM-DD), pelo calendário local: 0 = hoje, 1 = amanhã, negativo = já passou.
export function daysUntil(date: string, today: Date = new Date()): number {
  const [year, month, day] = date.split("-").map(Number);
  const end = Date.UTC(year, month - 1, day);
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((end - start) / 86_400_000);
}

function hasWindow() {
  return typeof window !== "undefined" && typeof navigator !== "undefined";
}

export function webPushSupport(): PushSupport {
  if (!hasWindow()) return "unsupported";
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "supported";
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return isIOS ? "ios-install" : "unsupported";
}

export function webPushPermission(): PushPermission {
  if (!hasWindow() || !("Notification" in window)) return "default";
  return Notification.permission as PushPermission;
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function serviceWorker(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw.js");
  return navigator.serviceWorker.ready;
}

async function subscribeAndSave(supabase: SupabaseClient, app: PushApp, locale: string | null) {
  const registration = await serviceWorker();
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    const { data: publicKey, error } = await supabase.rpc("get_push_public_key");
    if (error || typeof publicKey !== "string" || !publicKey) throw new Error("push public key unavailable");
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToBytes(publicKey),
    });
  }
  const json = subscription.toJSON();
  const { error } = await supabase.rpc("save_push_subscription", {
    p_app: app,
    p_endpoint: json.endpoint,
    p_p256dh: json.keys?.p256dh,
    p_auth: json.keys?.auth,
    p_locale: locale,
  });
  if (error) throw new Error(error.message);
}

// Pede autorização e inscreve este aparelho. Tem de ser chamado logo a seguir a um toque num botão.
export async function enableWebPush(supabase: SupabaseClient, app: PushApp, locale: string | null): Promise<PushPermission> {
  if (webPushSupport() !== "supported") return webPushPermission();
  const permission = (await Notification.requestPermission()) as PushPermission;
  if (permission === "granted") await subscribeAndSave(supabase, app, locale);
  return permission;
}

// Quando a autorização já foi dada: volta a guardar o aparelho (ex.: depois de outro login ou de mudar de língua).
export async function syncWebPush(supabase: SupabaseClient, app: PushApp, locale: string | null): Promise<void> {
  if (webPushSupport() !== "supported" || webPushPermission() !== "granted") return;
  await subscribeAndSave(supabase, app, locale);
}

// Ao terminar sessão: este aparelho deixa de receber notificações desta conta.
export async function disableWebPush(): Promise<void> {
  if (webPushSupport() !== "supported") return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    await subscription?.unsubscribe();
  } catch {
    // sem service worker ou sem subscrição: nada a fazer
  }
}

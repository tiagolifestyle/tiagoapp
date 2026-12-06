"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing } from "lucide-react";
import {
  enableWebPush,
  syncWebPush,
  webPushPermission,
  webPushSupport,
  type PushPermission,
  type PushSupport,
} from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { Card } from "@/components/Card";

// "Ativar notificações" para o coach: avisos de mensagens novas e de planos a terminar neste aparelho.
export function PushToggle() {
  const [support, setSupport] = useState<PushSupport | null>(null);
  const [permission, setPermission] = useState<PushPermission>("default");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSupport(webPushSupport());
    setPermission(webPushPermission());
    syncWebPush(createBrowserSupabaseClient(), "coach", "pt").catch(() => undefined);
  }, []);

  async function handleEnable() {
    setBusy(true);
    setFailed(false);
    try {
      setPermission(await enableWebPush(createBrowserSupabaseClient(), "coach", "pt"));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  if (support === null) return null;

  let icon = <Bell size={20} className="text-accent" />;
  let text = "Recebe no telemóvel um aviso quando um cliente te escrever ou quando um plano estiver a 3 dias de terminar.";
  let action: React.ReactNode = (
    <button
      onClick={handleEnable}
      disabled={busy}
      className="shrink-0 rounded-2xl bg-accent px-4 py-2 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
    >
      {busy ? "A ativar…" : "Ativar notificações"}
    </button>
  );

  if (support === "ios-install") {
    icon = <BellOff size={20} className="text-muted" />;
    text = "No iPhone, adiciona primeiro o admin ao ecrã principal (Partilhar → «Adicionar ao ecrã principal») e abre-o a partir daí.";
    action = null;
  } else if (support === "unsupported") {
    icon = <BellOff size={20} className="text-muted" />;
    text = "Este browser não suporta notificações. Usa o Chrome (Android/computador) ou o admin instalado no ecrã principal.";
    action = null;
  } else if (permission === "granted" && !failed) {
    icon = <BellRing size={20} className="text-success" />;
    text = "Notificações ativas neste aparelho.";
    action = null;
  } else if (permission === "denied") {
    icon = <BellOff size={20} className="text-warning" />;
    text = "As notificações estão bloqueadas neste aparelho. Ativa-as nas definições do browser para este site.";
    action = null;
  } else if (failed) {
    text = "Não foi possível ativar as notificações. Tenta outra vez.";
  }

  return (
    <Card className="flex flex-wrap items-center gap-4 py-4">
      {icon}
      <p className="min-w-0 flex-1 text-sm text-foreground">{text}</p>
      {action}
    </Card>
  );
}

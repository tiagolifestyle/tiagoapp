import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import { useTranslation } from "react-i18next";
import {
  enableWebPush,
  syncWebPush,
  webPushPermission,
  webPushSupport,
  type PushPermission,
  type PushSupport,
} from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

// Estado das notificações no telemóvel (só na versão web/PWA) e ação para as ativar.
export function usePushNotifications() {
  const { profile } = useAuth();
  const { i18n } = useTranslation();
  const [support, setSupport] = useState<PushSupport>("unsupported");
  const [permission, setPermission] = useState<PushPermission>("default");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const locale = i18n.language;

  useEffect(() => {
    if (Platform.OS !== "web") return;
    setSupport(webPushSupport());
    setPermission(webPushPermission());
  }, []);

  // Se já autorizou, volta a ligar este aparelho a esta conta (e à língua atual).
  useEffect(() => {
    if (Platform.OS !== "web" || !profile) return;
    syncWebPush(supabase, "client", locale).catch(() => undefined);
  }, [profile, locale]);

  const enable = useCallback(async () => {
    setBusy(true);
    setFailed(false);
    try {
      setPermission(await enableWebPush(supabase, "client", locale));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }, [locale]);

  return { support, permission, busy, failed, enable };
}

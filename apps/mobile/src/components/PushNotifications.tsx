import { useEffect, useState } from "react";
import { View, Text, Platform } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";

const PROMPT_DISMISSED_KEY = "push-prompt-dismissed";

// Cartão no Início a convidar a ativar as notificações. Desaparece depois de ativar ou de tocar em "Agora não".
export function PushPromptCard() {
  const { t } = useTranslation();
  const { support, permission, busy, failed, enable } = usePushNotifications();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(PROMPT_DISMISSED_KEY)
      .then((value) => setDismissed(value === "1"))
      .catch(() => setDismissed(false));
  }, []);

  function dismiss() {
    setDismissed(true);
    AsyncStorage.setItem(PROMPT_DISMISSED_KEY, "1").catch(() => undefined);
  }

  if (Platform.OS !== "web" || dismissed) return null;
  const canAsk = support === "supported" && permission === "default";
  const needsInstall = support === "ios-install";
  if (!canAsk && !needsInstall) return null;

  return (
    <Card className="gap-3 border-accent-muted bg-surface-elevated">
      <View className="flex-row items-start gap-3">
        <Ionicons name="notifications-outline" size={22} color="#C9A227" />
        <View className="flex-1 gap-1">
          <Text className="text-base font-semibold text-foreground">{t("notifications.promptTitle")}</Text>
          <Text className="text-sm text-muted">{needsInstall ? t("notifications.iosInstall") : t("notifications.promptText")}</Text>
          {failed ? <Text className="text-sm text-danger">{t("notifications.failed")}</Text> : null}
        </View>
      </View>
      <View className="flex-row gap-3">
        {canAsk ? (
          <View className="flex-1">
            <Button label={t("notifications.enable")} onPress={enable} loading={busy} />
          </View>
        ) : null}
        <View className="flex-1">
          <Button label={t("notifications.notNow")} variant="ghost" onPress={dismiss} />
        </View>
      </View>
    </Card>
  );
}

// Linha "Notificações" no Perfil: mostra o estado e permite ativar mais tarde.
export function NotificationsSettingCard() {
  const { t } = useTranslation();
  const { support, permission, busy, failed, enable } = usePushNotifications();

  if (Platform.OS !== "web") return null;

  let status: string | null = null;
  if (support === "ios-install") status = t("notifications.iosInstall");
  else if (support === "unsupported") status = t("notifications.unsupported");
  else if (permission === "granted" && !failed) status = t("notifications.enabled");
  else if (permission === "denied") status = t("notifications.blocked");

  const enabled = support === "supported" && permission === "granted" && !failed;

  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-3">
        <Ionicons name={enabled ? "notifications" : "notifications-outline"} size={20} color="#C9A227" />
        <Text className="flex-1 text-base font-medium text-foreground">{t("notifications.title")}</Text>
      </View>
      {status ? (
        <Text className={`text-sm ${enabled ? "font-semibold text-success" : "text-muted"}`}>{status}</Text>
      ) : (
        <>
          <Text className="text-sm text-muted">{t("notifications.promptText")}</Text>
          {failed ? <Text className="text-sm text-danger">{t("notifications.failed")}</Text> : null}
          <Button label={t("notifications.enable")} onPress={enable} loading={busy} />
        </>
      )}
    </Card>
  );
}

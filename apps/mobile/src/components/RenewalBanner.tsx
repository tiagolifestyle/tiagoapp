import { useEffect, useState } from "react";
import { View, Text, Pressable, Linking } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { RENEWAL_NOTICE_DAYS, daysUntil, whatsAppUrl } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/Card";

// Aviso no Início desde 3 dias antes do "Ativo até" até esse dia, com o botão Renovar (WhatsApp do Tiago).
export function RenewalBanner() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [activeUntil, setActiveUntil] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("clients")
      .select("active_until")
      .eq("id", profile.id)
      .maybeSingle()
      .then(({ data }) => setActiveUntil((data?.active_until as string | null | undefined) ?? null));
  }, [profile]);

  if (!activeUntil) return null;
  const daysLeft = daysUntil(activeUntil);
  if (daysLeft < 0 || daysLeft > RENEWAL_NOTICE_DAYS) return null;
  const [, month, day] = activeUntil.split("-");

  return (
    <Card className="gap-3 border-accent bg-surface-elevated">
      <View className="flex-row items-center gap-3">
        <Ionicons name="time-outline" size={24} color="#C9A227" />
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-foreground">
            {t("renewal.title", { count: daysLeft, date: `${day}/${month}` })}
          </Text>
          <Text className="text-sm text-muted">{t("renewal.text")}</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => Linking.openURL(whatsAppUrl(t("renewal.whatsapp")))}
        className="flex-row items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 active:opacity-80"
      >
        <Ionicons name="logo-whatsapp" size={20} color="#0B0B0F" />
        <Text className="text-base font-semibold" style={{ color: "#0B0B0F" }}>
          {t("renewal.button")}
        </Text>
      </Pressable>
    </Card>
  );
}

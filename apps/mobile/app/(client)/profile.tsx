import { useCallback, useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, Linking, Switch, TextInput } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  QUESTIONNAIRE_KINDS,
  supportedLocales,
  type QuestionnaireKind,
  type SupportedLocale,
  type SubscriptionTier,
} from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { useTheme, type ThemeMode } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { NotificationsSettingCard } from "@/components/PushNotifications";

const localeLabels: Record<SupportedLocale, string> = {
  pt: "Português",
  es: "Español",
  en: "English",
};

const THEME_MODES: ThemeMode[] = ["dark", "light"];

const QUESTIONNAIRE_ICONS: Record<QuestionnaireKind, keyof typeof Ionicons.glyphMap> = {
  training: "barbell-outline",
  postpartum: "heart-outline",
  nutrition: "nutrition-outline",
};

// O mesmo nome curto que o ranking mostra quando o cliente não tem alcunha ("Tiago C.").
function shortName(fullName: string | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "";
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

const WEBSITE_URL = "https://www.tiagolifestyle.com/";
const INSTAGRAM_POSTPARTUM_URL = "https://www.instagram.com/tiagolifestyle_93/";
const INSTAGRAM_HYPERTROPHY_URL = "https://www.instagram.com/tiagolifestyle_100/";

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tier, setTier] = useState<SubscriptionTier | null>(null);
  const [activeUntil, setActiveUntil] = useState<string | null>(null);
  const [showInRanking, setShowInRanking] = useState(profile?.show_in_ranking ?? true);
  const [savedNickname, setSavedNickname] = useState(profile?.ranking_nickname ?? "");
  const [nickname, setNickname] = useState(profile?.ranking_nickname ?? "");
  const [nicknameStatus, setNicknameStatus] = useState<"saving" | "saved" | "taken" | "invalid" | "error" | null>(null);
  const [filledQuestionnaires, setFilledQuestionnaires] = useState<QuestionnaireKind[]>([]);

  // Estado dos questionários (preenchido / por preencher), atualizado ao voltar a este separador.
  useFocusEffect(
    useCallback(() => {
      if (!profile) return;
      supabase
        .from("questionnaire_responses")
        .select("kind")
        .eq("client_id", profile.id)
        .then(({ data }) => setFilledQuestionnaires((data ?? []).map((row) => row.kind as QuestionnaireKind)));
    }, [profile])
  );

  useEffect(() => {
    if (profile) {
      setShowInRanking(profile.show_in_ranking ?? true);
      setSavedNickname(profile.ranking_nickname ?? "");
      setNickname(profile.ranking_nickname ?? "");
    }
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("clients")
      .select("subscription_tier, active_until")
      .eq("id", profile.id)
      .single()
      .then(({ data }) => {
        setTier(data?.subscription_tier ?? null);
        setActiveUntil(data?.active_until ?? null);
      });
  }, [profile]);

  async function changeLocale(locale: SupportedLocale) {
    await i18n.changeLanguage(locale);
    if (profile) {
      await supabase.from("profiles").update({ locale }).eq("id", profile.id);
    }
  }

  async function changeShowInRanking(value: boolean) {
    setShowInRanking(value);
    if (profile) {
      const { error } = await supabase.from("profiles").update({ show_in_ranking: value }).eq("id", profile.id);
      if (error) setShowInRanking(!value);
    }
  }

  async function saveNickname() {
    if (!profile) return;
    const value = nickname.trim();
    if (value && (value.length < 2 || value.length > 20)) {
      setNicknameStatus("invalid");
      return;
    }
    setNicknameStatus("saving");
    const { error } = await supabase
      .from("profiles")
      .update({ ranking_nickname: value || null })
      .eq("id", profile.id);
    if (!error) {
      setSavedNickname(value);
      setNickname(value);
      setNicknameStatus("saved");
    } else if (error.code === "23505") {
      setNicknameStatus("taken");
    } else if (error.code === "23514") {
      setNicknameStatus("invalid");
    } else {
      setNicknameStatus("error");
    }
  }

  const nicknameMessage =
    nicknameStatus === "saved"
      ? t("profile.saved")
      : nicknameStatus === "taken"
        ? t("profile.nicknameTaken")
        : nicknameStatus === "invalid"
          ? t("profile.nicknameInvalid")
          : nicknameStatus === "error"
            ? t("profile.nicknameError")
            : t("profile.rankingNicknameHint", { name: shortName(profile?.full_name) });

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-4 pb-10">
        <View className="mt-4 flex-row items-center justify-between">
          <Text className="text-2xl font-semibold text-foreground">{t("profile.title")}</Text>
          {tier ? (
            <View className="items-end gap-1">
              <View className="rounded-full border border-accent bg-surface-elevated px-3 py-1.5">
                <Text className="text-xs font-bold uppercase tracking-wide text-accent">
                  {t(`profile.tier${tier === "free" ? "Basic" : tier === "premium" ? "Premium" : "Vip"}`)}
                </Text>
              </View>
              {activeUntil ? (
                <Text className="text-xs text-muted">{t("profile.validUntil", { date: activeUntil })}</Text>
              ) : null}
            </View>
          ) : null}
        </View>

        <Card className="gap-1">
          <Text className="text-lg font-medium text-foreground">{profile?.full_name}</Text>
          <Text className="text-sm text-muted">{profile?.role === "client" ? "Cliente" : profile?.role}</Text>
        </Card>

        <Card className="gap-1">
          <Text className="mb-1 text-base font-medium text-foreground">{t("questionnaires.title")}</Text>
          {QUESTIONNAIRE_KINDS.map((kind) => {
            const filled = filledQuestionnaires.includes(kind);
            return (
              <Pressable
                key={kind}
                onPress={() => router.push({ pathname: "/(client)/questionnaire", params: { kind, from: "profile" } })}
                className="flex-row items-center gap-3 py-3 active:opacity-70"
              >
                <Ionicons name={QUESTIONNAIRE_ICONS[kind]} size={20} color="#C9A227" />
                <Text className="flex-1 text-base text-foreground">{t(`questionnaires.${kind}`)}</Text>
                <Text className={`text-xs ${filled ? "font-semibold text-success" : "text-muted"}`}>
                  {filled ? t("questionnaires.done") : t("questionnaires.pending")}
                </Text>
                <Ionicons name="chevron-forward" size={16} color="#9A9AA5" />
              </Pressable>
            );
          })}
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-medium text-foreground">{t("profile.language")}</Text>
          <View className="flex-row gap-3">
            {supportedLocales.map((locale) => (
              <Pressable
                key={locale}
                onPress={() => changeLocale(locale)}
                className={`flex-1 items-center rounded-2xl border px-4 py-3 ${
                  i18n.language === locale ? "border-accent bg-surface-elevated" : "border-border"
                }`}
              >
                <Text className="text-foreground">{localeLabels[locale]}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-medium text-foreground">{t("profile.theme")}</Text>
          <View className="flex-row gap-3">
            {THEME_MODES.map((mode) => (
              <Pressable
                key={mode}
                onPress={() => setTheme(mode)}
                className={`flex-1 items-center rounded-2xl border px-4 py-3 ${
                  theme === mode ? "border-accent bg-surface-elevated" : "border-border"
                }`}
              >
                <Text className="text-foreground">{t(`profile.theme${mode === "dark" ? "Dark" : "Light"}`)}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <NotificationsSettingCard />

        <Card className="gap-2">
          <View className="flex-row items-center justify-between gap-3">
            <Text className="flex-1 text-base font-medium text-foreground">{t("profile.showInRanking")}</Text>
            <Switch
              value={showInRanking}
              onValueChange={changeShowInRanking}
              trackColor={{ false: "#6B6B76", true: "#C9A227" }}
              thumbColor="#F5F5F2"
              // Na versão web a bolinha ligada usa activeThumbColor (prop só do react-native-web).
              {...({ activeThumbColor: "#F5F5F2" } as object)}
            />
          </View>
          <Text className="text-xs text-muted">{t("profile.showInRankingHint")}</Text>

          <Text className="mt-2 text-sm font-medium text-foreground">{t("profile.rankingNickname")}</Text>
          <View className="flex-row items-center gap-2">
            <TextInput
              value={nickname}
              onChangeText={(value) => {
                setNickname(value);
                setNicknameStatus(null);
              }}
              placeholder={shortName(profile?.full_name)}
              placeholderTextColor="#6B6B76"
              maxLength={20}
              className="min-w-0 flex-1 rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-base text-foreground"
            />
            <Pressable
              onPress={saveNickname}
              disabled={nicknameStatus === "saving" || nickname.trim() === savedNickname}
              className={`shrink-0 rounded-2xl bg-accent px-4 py-3 active:opacity-80 ${
                nicknameStatus === "saving" || nickname.trim() === savedNickname ? "opacity-50" : ""
              }`}
            >
              <Text className="font-semibold text-background">{t("profile.save")}</Text>
            </Pressable>
          </View>
          <Text
            className={`text-xs ${
              nicknameStatus === "saved"
                ? "text-success"
                : nicknameStatus === "taken" || nicknameStatus === "invalid" || nicknameStatus === "error"
                  ? "text-danger"
                  : "text-muted"
            }`}
          >
            {nicknameMessage}
          </Text>
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-medium text-foreground">TiagoLifeStyle</Text>
          <Pressable
            onPress={() => Linking.openURL(WEBSITE_URL)}
            className="flex-row items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 active:opacity-80"
          >
            <Ionicons name="globe-outline" size={18} color="#C9A227" />
            <Text className="text-foreground">{t("profile.website")}</Text>
          </Pressable>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => Linking.openURL(INSTAGRAM_POSTPARTUM_URL)}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 active:opacity-80"
            >
              <Ionicons name="logo-instagram" size={18} color="#C9A227" />
              <Text className="text-foreground">{t("profile.instagramPostpartum")}</Text>
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL(INSTAGRAM_HYPERTROPHY_URL)}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 active:opacity-80"
            >
              <Ionicons name="logo-instagram" size={18} color="#C9A227" />
              <Text className="text-foreground">{t("profile.instagramHypertrophy")}</Text>
            </Pressable>
          </View>
        </Card>

        <Button label={t("auth.logout")} variant="secondary" onPress={signOut} />
      </ScrollView>
    </SafeAreaView>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";
import { usePostpartum } from "@/hooks/usePostpartum";
import { useWellbeing } from "@/hooks/useWellbeing";
import { BABY_SEX_COLORS } from "@/lib/postpartumFormat";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { WellbeingCard } from "@/components/postpartum/Wellbeing";

// Os pontos do Pós-parto, pela ordem da lista. Cada um abre em postpartum-section.
const SECTIONS: { key: string; title: string; subtitle: string; isNew?: boolean }[] = [
  { key: "birth", title: "postpartum.tabBirth", subtitle: "postpartum.menuBirth" },
  { key: "pelvicFloor", title: "postpartum.tabPelvicFloor", subtitle: "postpartum.menuPelvicFloor" },
  { key: "diastasis", title: "postpartum.tabDiastasis", subtitle: "postpartum.menuDiastasis" },
  { key: "baby", title: "postpartum.tabBaby", subtitle: "postpartum.menuBaby", isNew: true },
  { key: "scar", title: "postpartum.tabScar", subtitle: "postpartum.menuScar", isNew: true },
  { key: "hypopressive", title: "postpartum.tabHypopressive", subtitle: "postpartum.menuHypopressive" },
  { key: "run", title: "postpartum.tabRun", subtitle: "postpartum.menuRun", isNew: true },
  { key: "evolution", title: "postpartum.tabEvolution", subtitle: "postpartum.menuEvolution", isNew: true },
  { key: "info", title: "postpartum.tabInfo", subtitle: "postpartum.menuInfo" },
];

// Pontos novos que a mãe já abriu: a etiqueta "Novo" desaparece.
const SEEN_KEY = "postpartum-seen-sections";

export default function PostpartumScreen() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { profile: pp, refresh } = usePostpartum(profile?.id);
  const { today, refresh: refreshWellbeing } = useWellbeing(profile?.id);
  const [seen, setSeen] = useState<string[] | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(SEEN_KEY)
      .then((value) => setSeen(value ? (JSON.parse(value) as string[]) : []))
      .catch(() => setSeen([]));
  }, []);

  // Ao voltar de um ponto, os dados podem ter mudado (a primeira leitura já é feita pelo usePostpartum).
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      refreshWellbeing();
      if (firstFocus.current) firstFocus.current = false;
      else refresh();
    }, [refresh, refreshWellbeing])
  );

  const weeksPostpartum = useMemo(() => {
    if (!pp?.birth_date) return null;
    const birth = new Date(pp.birth_date);
    const diffMs = Date.now() - birth.getTime();
    if (diffMs < 0) return null;
    return Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
  }, [pp?.birth_date]);

  const recoveryPhase = useMemo(() => {
    if (weeksPostpartum == null) return null;
    if (weeksPostpartum <= 6) return "initial";
    if (weeksPostpartum <= 12) return "reintroduction";
    if (weeksPostpartum <= 24) return "building";
    return "returning";
  }, [weeksPostpartum]);

  function openSection(section: string) {
    if (seen && !seen.includes(section)) {
      const next = [...seen, section];
      setSeen(next);
      AsyncStorage.setItem(SEEN_KEY, JSON.stringify(next)).catch(() => undefined);
    }
    router.navigate({ pathname: "/(client)/postpartum-section", params: { section, view: "" } });
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-4 pb-10">
        <Button label={t("common.back")} variant="ghost" onPress={() => router.back()} />
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-semibold text-foreground">{t("postpartum.tileLabel")}</Text>
          {weeksPostpartum != null ? (
            <View className="rounded-full border border-accent bg-surface-elevated px-3 py-1.5">
              <Text className="text-xs font-bold uppercase tracking-wide text-accent">
                {t("postpartum.weeksPostpartum", { count: weeksPostpartum })}
              </Text>
            </View>
          ) : null}
        </View>

        {pp?.baby_sex ? (
          <Text className="text-base font-medium" style={{ color: BABY_SEX_COLORS[pp.baby_sex] }}>
            {t(`postpartum.greeting${pp.baby_sex === "boy" ? "Boy" : pp.baby_sex === "girl" ? "Girl" : "Twins"}`)}
          </Text>
        ) : null}

        {recoveryPhase ? (
          <Card className="gap-1.5" style={{ borderColor: "#C9A227" }}>
            <Text className="text-xs font-semibold uppercase tracking-wide text-accent">{t("postpartum.phaseLabel")}</Text>
            <Text className="text-base font-semibold text-foreground">{t(`postpartum.phase${recoveryPhase[0].toUpperCase()}${recoveryPhase.slice(1)}Title`)}</Text>
            <Text className="text-sm text-muted">{t(`postpartum.phase${recoveryPhase[0].toUpperCase()}${recoveryPhase.slice(1)}Text`)}</Text>
          </Card>
        ) : null}

        <WellbeingCard today={today} onOpen={() => openSection("wellbeing")} />

        <Card className="py-1.5">
          {SECTIONS.map((section, index) => (
            <Pressable
              key={section.key}
              accessibilityRole="button"
              onPress={() => openSection(section.key)}
              className={`flex-row items-center gap-3.5 py-3.5 active:opacity-70 ${index < SECTIONS.length - 1 ? "border-b border-border" : ""}`}
            >
              <Text className="w-8 text-xl font-extrabold text-accent">{String(index + 1).padStart(2, "0")}</Text>
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text className="text-base font-semibold text-foreground">{t(section.title)}</Text>
                  {section.isNew && seen && !seen.includes(section.key) ? (
                    <View className="rounded-md bg-accent px-1.5 py-0.5">
                      <Text className="font-extrabold uppercase" style={{ color: "#0B0B0F", fontSize: 9 }}>
                        {t("postpartum.new")}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text className="text-xs text-muted">{t(section.subtitle)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#C9A227" />
            </Pressable>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

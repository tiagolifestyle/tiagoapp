import { useCallback, useState } from "react";
import { Text, ScrollView } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { usePostpartum } from "@/hooks/usePostpartum";
import { usePostpartumContent } from "@/hooks/usePostpartumContent";
import { useWellbeing } from "@/hooks/useWellbeing";
import { Button } from "@/components/Button";
import { BabySection } from "@/components/postpartum/BabySection";
import { BirthSection } from "@/components/postpartum/BirthSection";
import { ContentCards } from "@/components/postpartum/ContentCards";
import { DiastasisSection } from "@/components/postpartum/DiastasisSection";
import { EvolutionSection } from "@/components/postpartum/EvolutionSection";
import { PelvicFloorSection } from "@/components/postpartum/PelvicFloorSection";
import { ScarSection } from "@/components/postpartum/ScarSection";
import { WellbeingSection } from "@/components/postpartum/Wellbeing";

const TITLES: Record<string, string> = {
  birth: "postpartum.tabBirth",
  pelvicFloor: "postpartum.tabPelvicFloor",
  diastasis: "postpartum.tabDiastasis",
  baby: "postpartum.tabBaby",
  scar: "postpartum.tabScar",
  hypopressive: "postpartum.tabHypopressive",
  evolution: "postpartum.tabEvolution",
  info: "postpartum.tabInfo",
  wellbeing: "postpartum.wellbeingTitle",
};

// Um ponto do Pós-parto (?section=). O aviso da vacina abre aqui em ?section=baby&view=vaccines.
export default function PostpartumSectionScreen() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { section: sectionParam, view } = useLocalSearchParams<{ section?: string; view?: string }>();
  const section = sectionParam && TITLES[sectionParam] ? sectionParam : "birth";
  const postpartum = usePostpartum(profile?.id);
  const { cards } = usePostpartumContent();
  const { checkins, today, refresh: refreshWellbeing, save: saveWellbeing } = useWellbeing(profile?.id);
  const [visit, setVisit] = useState(0);
  const pp = postpartum.profile;
  const cardsOf = (category: string) => cards.filter((card) => card.category === category);

  useFocusEffect(
    useCallback(() => {
      refreshWellbeing();
      setVisit((value) => value + 1);
    }, [refreshWellbeing])
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* A key faz cada ponto abrir do início, no topo. */}
      <ScrollView key={`${section}-${view ?? ""}`} className="flex-1 px-5" contentContainerClassName="gap-4 pb-10" keyboardShouldPersistTaps="handled">
        <Button label={t("common.back")} variant="ghost" onPress={() => router.navigate("/(client)/postpartum")} />
        <Text className="text-2xl font-semibold text-foreground">{t(TITLES[section])}</Text>

        {section === "wellbeing" ? <WellbeingSection key={visit} today={today} save={saveWellbeing} /> : null}
        {section === "birth" ? <BirthSection pp={pp} saveProfile={postpartum.saveProfile} /> : null}
        {section === "pelvicFloor" ? (
          <PelvicFloorSection pelvicFloor={postpartum.pelvicFloor} addPelvicFloorAssessment={postpartum.addPelvicFloorAssessment} />
        ) : null}
        {section === "diastasis" ? (
          <DiastasisSection pp={pp} diastasis={postpartum.diastasis} addDiastasisAssessment={postpartum.addDiastasisAssessment} />
        ) : null}
        {section === "baby" ? <BabySection clientId={profile?.id} pp={pp} initialView={view} /> : null}
        {section === "scar" ? (
          <ScarSection
            pp={pp}
            scars={postpartum.scars}
            massageCards={cardsOf("scar")}
            addScarAssessment={postpartum.addScarAssessment}
            setScarMassageCleared={postpartum.setScarMassageCleared}
          />
        ) : null}
        {section === "evolution" ? (
          <EvolutionSection
            clientId={profile?.id}
            pp={pp}
            diastasis={postpartum.diastasis}
            pelvicFloor={postpartum.pelvicFloor}
            checkins={checkins}
          />
        ) : null}
        {section === "hypopressive" || section === "info" ? <ContentCards cards={cardsOf(section)} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

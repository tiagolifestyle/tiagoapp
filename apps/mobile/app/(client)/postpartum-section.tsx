import { useCallback, useState } from "react";
import { ActivityIndicator, Text, ScrollView } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { usePostpartum } from "@/hooks/usePostpartum";
import { usePelvicExercises } from "@/hooks/usePelvicExercises";
import { usePostpartumContent } from "@/hooks/usePostpartumContent";
import { useRunReadiness } from "@/hooks/useRunReadiness";
import { useWellbeing } from "@/hooks/useWellbeing";
import { Button } from "@/components/Button";
import { BabySection } from "@/components/postpartum/BabySection";
import { BirthSection } from "@/components/postpartum/BirthSection";
import { ContentCards } from "@/components/postpartum/ContentCards";
import { DiastasisSection } from "@/components/postpartum/DiastasisSection";
import { EvolutionSection } from "@/components/postpartum/EvolutionSection";
import { PelvicExercises, PelvicExercisesCard } from "@/components/postpartum/PelvicExercises";
import { PelvicFloorSection } from "@/components/postpartum/PelvicFloorSection";
import { RunSection } from "@/components/postpartum/RunSection";
import { ScarSection } from "@/components/postpartum/ScarSection";
import { WellbeingSection } from "@/components/postpartum/Wellbeing";

const TITLES: Record<string, string> = {
  birth: "postpartum.tabBirth",
  pelvicFloor: "postpartum.tabPelvicFloor",
  pelvicExercises: "postpartum.tabPelvicExercises",
  diastasis: "postpartum.tabDiastasis",
  baby: "postpartum.tabBaby",
  scar: "postpartum.tabScar",
  hypopressive: "postpartum.tabHypopressive",
  run: "postpartum.tabRun",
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
  const run = useRunReadiness(profile?.id);
  const exercises = usePelvicExercises(profile?.id);
  const runFailed = run.loadFailed || postpartum.loadFailed;
  const runReady = !run.isLoading && !postpartum.isLoading;
  const [visit, setVisit] = useState(0);
  const pp = postpartum.profile;
  const openSection = (next: string) => router.navigate({ pathname: "/(client)/postpartum-section", params: { section: next, view: "" } });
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
        <Button
          label={t("common.back")}
          variant="ghost"
          onPress={() => (section === "pelvicExercises" ? openSection("pelvicFloor") : router.navigate("/(client)/postpartum"))}
        />
        <Text className="text-2xl font-semibold text-foreground">{t(TITLES[section])}</Text>

        {section === "wellbeing" ? <WellbeingSection key={visit} today={today} save={saveWellbeing} /> : null}
        {section === "birth" ? <BirthSection pp={pp} saveProfile={postpartum.saveProfile} /> : null}
        {section === "pelvicFloor" ? (
          <>
            <PelvicExercisesCard
              level={exercises.lastLevel ?? 1}
              doneToday={exercises.doneToday}
              onOpen={() => openSection("pelvicExercises")}
            />
            <PelvicFloorSection pelvicFloor={postpartum.pelvicFloor} addPelvicFloorAssessment={postpartum.addPelvicFloorAssessment} />
          </>
        ) : null}
        {section === "pelvicExercises" ? (
          <PelvicExercises
            latest={postpartum.pelvicFloor[0] ?? null}
            lastLevel={exercises.lastLevel}
            doneToday={exercises.doneToday}
            add={exercises.add}
          />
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
        {/* Sem todos os dados não se diz se pode ou não correr. */}
        {section === "run" && runFailed ? (
          <Text className="text-sm text-danger">{t("common.error")}</Text>
        ) : null}
        {section === "run" && !runReady && !runFailed ? <ActivityIndicator color="#C9A227" /> : null}
        {section === "run" && runReady && !runFailed ? (
          <RunSection
            clientId={profile?.id}
            pp={pp}
            tests={run.tests}
            videos={run.videos}
            pelvicFloor={postpartum.pelvicFloor}
            diastasis={postpartum.diastasis}
            scars={postpartum.scars}
            save={run.save}
            onOpenBirth={() => openSection("birth")}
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

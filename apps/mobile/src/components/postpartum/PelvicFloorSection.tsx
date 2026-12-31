import { useState } from "react";
import { View, Text, TextInput } from "react-native";
import { useTranslation } from "react-i18next";
import type { PelvicFloorAssessment, PelvicHeaviness } from "@tiagolifestyle/shared";
import type { PelvicFloorInput } from "@/hooks/usePostpartum";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Notice, Pill, YesNoPills } from "@/components/postpartum/fields";
import { shortDate } from "@/lib/postpartumFormat";

const HEAVINESS: PelvicHeaviness[] = ["no", "sometimes", "yes"];

// 02 · Soalho Pélvico: sintomas e histórico.
export function PelvicFloorSection({ pelvicFloor, addPelvicFloorAssessment }: {
  pelvicFloor: PelvicFloorAssessment[];
  addPelvicFloorAssessment: (values: PelvicFloorInput) => Promise<void>;
}) {
  const { t, i18n } = useTranslation();
  const [stressIncontinence, setStressIncontinence] = useState<boolean | null>(null);
  const [urgencyIncontinence, setUrgencyIncontinence] = useState<boolean | null>(null);
  const [pelvicPain, setPelvicPain] = useState<boolean | null>(null);
  const [heaviness, setHeaviness] = useState<PelvicHeaviness | null>(null);
  const [pelvicNotes, setPelvicNotes] = useState("");
  const [savingPelvic, setSavingPelvic] = useState(false);

  async function handleSavePelvicFloor() {
    setSavingPelvic(true);
    await addPelvicFloorAssessment({
      stress_incontinence: stressIncontinence ?? false,
      urgency_incontinence: urgencyIncontinence ?? false,
      pelvic_pain: pelvicPain ?? false,
      heaviness,
      notes: pelvicNotes || null,
    });
    setPelvicNotes("");
    setSavingPelvic(false);
  }

  // O aviso aparece logo que marca e fica enquanto a última resposta o tiver.
  const currentHeaviness = heaviness ?? pelvicFloor[0]?.heaviness ?? null;

  return (
    <>
      <Card className="gap-4">
        <View className="gap-2">
          <Text className="text-sm font-medium text-muted">{t("postpartum.stressIncontinence")}</Text>
          <YesNoPills value={stressIncontinence} onChange={setStressIncontinence} yesLabel={t("postpartum.yes")} noLabel={t("postpartum.no")} />
        </View>
        <View className="gap-2">
          <Text className="text-sm font-medium text-muted">{t("postpartum.urgencyIncontinence")}</Text>
          <YesNoPills value={urgencyIncontinence} onChange={setUrgencyIncontinence} yesLabel={t("postpartum.yes")} noLabel={t("postpartum.no")} />
        </View>
        <View className="gap-2">
          <Text className="text-sm font-medium text-muted">{t("postpartum.pelvicPain")}</Text>
          <YesNoPills value={pelvicPain} onChange={setPelvicPain} yesLabel={t("postpartum.yes")} noLabel={t("postpartum.no")} />
        </View>
        <View className="gap-2">
          <Text className="text-sm font-medium text-muted">{t("postpartum.heaviness")}</Text>
          <View className="flex-row gap-2" accessibilityRole="radiogroup" accessibilityLabel={t("postpartum.heaviness")}>
            {HEAVINESS.map((value) => (
              <Pill key={value} selected={heaviness === value} label={t(`postpartum.heaviness_${value}`)} onPress={() => setHeaviness(value)} />
            ))}
          </View>
        </View>
        <View className="gap-2">
          <Text className="text-sm font-medium text-muted">{t("postpartum.notes")}</Text>
          <TextInput
            value={pelvicNotes}
            onChangeText={setPelvicNotes}
            multiline
            numberOfLines={2}
            placeholderTextColor="#6B6B76"
            className="min-h-16 rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-base text-foreground"
          />
        </View>
        <Button label={t("common.save")} onPress={handleSavePelvicFloor} loading={savingPelvic} />
      </Card>

      {currentHeaviness === "sometimes" || currentHeaviness === "yes" ? (
        <Notice tone="red" icon="⚠️" title={t("postpartum.heavinessAlertTitle")} text={t("postpartum.heavinessAlertText")} />
      ) : null}

      {pelvicFloor.length === 0 ? (
        <Text className="text-sm text-muted">{t("postpartum.noPelvicFloorHistory")}</Text>
      ) : (
        pelvicFloor.map((entry) => (
          <Card key={entry.id} className="gap-2">
            <Text className="text-sm font-medium text-muted">{shortDate(entry.assessed_at, i18n.language, true)}</Text>
            <View className="flex-row flex-wrap gap-x-6 gap-y-1">
              <Text className="text-sm text-foreground">
                {t("postpartum.stressIncontinence")} <Text className="font-medium">{entry.stress_incontinence ? t("postpartum.yes") : t("postpartum.no")}</Text>
              </Text>
              <Text className="text-sm text-foreground">
                {t("postpartum.urgencyIncontinence")} <Text className="font-medium">{entry.urgency_incontinence ? t("postpartum.yes") : t("postpartum.no")}</Text>
              </Text>
              <Text className="text-sm text-foreground">
                {t("postpartum.pelvicPain")} <Text className="font-medium">{entry.pelvic_pain ? t("postpartum.yes") : t("postpartum.no")}</Text>
              </Text>
              {entry.heaviness ? (
                <Text className="text-sm text-foreground">
                  {t("postpartum.heaviness")} <Text className="font-medium">{t(`postpartum.heaviness_${entry.heaviness}`)}</Text>
                </Text>
              ) : null}
            </View>
            {entry.notes ? <Text className="text-sm text-muted">{entry.notes}</Text> : null}
          </Card>
        ))
      )}
    </>
  );
}

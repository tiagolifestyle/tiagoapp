import { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import type { WellbeingCheckin, WellbeingEnergy, WellbeingLevel, WellbeingPain, WellbeingSleep } from "@tiagolifestyle/shared";
import type { WellbeingInput } from "@/hooks/useWellbeing";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Notice, PillRow } from "@/components/postpartum/fields";

export const LEVEL_ICONS: Record<WellbeingLevel, string> = { green: "🟢", yellow: "🟡", red: "🔴" };

const SLEEP: WellbeingSleep[] = ["bad", "ok", "good"];
const ENERGY: WellbeingEnergy[] = ["low", "medium", "high"];
const PAIN: WellbeingPain[] = ["none", "little", "a_lot"];

function LevelNotice({ level }: { level: WellbeingLevel }) {
  const { t } = useTranslation();
  return (
    <Notice
      tone={level}
      icon={LEVEL_ICONS[level]}
      title={t(`postpartum.wellbeing_${level}Title`)}
      text={t(`postpartum.wellbeing_${level}Text`)}
    />
  );
}

// Cartão no ecrã do Pós-parto: convida a responder ou mostra a resposta de hoje.
export function WellbeingCard({ today, onOpen }: { today: WellbeingCheckin | null; onOpen: () => void }) {
  const { t } = useTranslation();
  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="flex-1 text-base font-semibold text-foreground">💛 {t("postpartum.wellbeingTitle")}</Text>
        {today ? null : <Text className="text-xs text-muted">{t("postpartum.wellbeingTime")}</Text>}
      </View>
      {today ? <LevelNotice level={today.level} /> : <Text className="text-sm text-muted">{t("postpartum.wellbeingHint")}</Text>}
      <Button
        label={t(today ? "postpartum.wellbeingChange" : "postpartum.wellbeingAnswer")}
        variant={today ? "ghost" : "primary"}
        onPress={onOpen}
      />
    </Card>
  );
}

// As 4 perguntas e, depois de responder, o semáforo do dia.
export function WellbeingSection({
  today,
  save,
}: {
  today: WellbeingCheckin | null;
  save: (values: WellbeingInput) => Promise<WellbeingCheckin | null>;
}) {
  const { t } = useTranslation();
  const [sleep, setSleep] = useState<WellbeingSleep | null>(null);
  const [energy, setEnergy] = useState<WellbeingEnergy | null>(null);
  const [pain, setPain] = useState<WellbeingPain | null>(null);
  const [leakage, setLeakage] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<WellbeingCheckin | null>(null);

  useEffect(() => {
    if (!today) return;
    setSleep(today.sleep);
    setEnergy(today.energy);
    setPain(today.pain);
    setLeakage(today.leakage);
  }, [today]);

  async function handleSave() {
    setTried(true);
    setFailed(false);
    if (!sleep || !energy || !pain || leakage == null) return;
    setSaving(true);
    const saved = await save({ sleep, energy, pain, leakage });
    setSaving(false);
    if (saved) setResult(saved);
    else setFailed(true);
  }

  const incomplete = !sleep || !energy || !pain || leakage == null;
  const error = failed ? t("common.error") : tried && incomplete ? t("postpartum.answerAll") : null;

  if (result) {
    return (
      <>
        <LevelNotice level={result.level} />
        <Button label={t("postpartum.wellbeingChange")} variant="ghost" onPress={() => setResult(null)} />
      </>
    );
  }

  return (
    <>
      <Card className="gap-3.5">
        <PillRow
          label={t("postpartum.wellbeingSleep")}
          value={sleep}
          onChange={setSleep}
          options={SLEEP.map((value) => ({ value, label: t(`postpartum.wellbeingSleep_${value}`) }))}
        />
        <PillRow
          label={t("postpartum.wellbeingEnergy")}
          value={energy}
          onChange={setEnergy}
          options={ENERGY.map((value) => ({ value, label: t(`postpartum.wellbeingEnergy_${value}`) }))}
        />
        <PillRow
          label={t("postpartum.wellbeingPain")}
          value={pain}
          onChange={setPain}
          options={PAIN.map((value) => ({ value, label: t(`postpartum.wellbeingPain_${value}`) }))}
        />
        <PillRow
          label={t("postpartum.wellbeingLeakage")}
          value={leakage}
          onChange={setLeakage}
          options={[
            { value: false, label: t("postpartum.no") },
            { value: true, label: t("postpartum.yes") },
          ]}
        />
        {error ? <Text className="text-sm text-danger">{error}</Text> : null}
        <Button label={t("postpartum.wellbeingSubmit")} onPress={handleSave} loading={saving} />
      </Card>
      <Text className="text-center text-xs text-muted">{t("postpartum.wellbeingRedNote")}</Text>
    </>
  );
}

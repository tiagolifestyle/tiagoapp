import { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import {
  daysBetweenDates,
  scarNeedsDoctor,
  todayDate,
  weeksSinceBirth,
  type PostpartumContentCard,
  type PostpartumProfile,
  type ScarAssessment,
  type ScarPulling,
} from "@tiagolifestyle/shared";
import type { ScarInput } from "@/hooks/usePostpartum";
import { formatNumber, shortDate } from "@/lib/postpartumFormat";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Notice, PillRow } from "@/components/postpartum/fields";
import { ContentCards } from "@/components/postpartum/ContentCards";
import { LineTrend } from "@/components/postpartum/LineTrend";

const PULLING: ScarPulling[] = ["none", "little", "a_lot"];
const PAIN_SCALE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// 05 · Cicatriz: registo semanal, sinais de alerta e massagem (só depois da autorização do médico).
export function ScarSection({
  pp,
  scars,
  massageCards,
  addScarAssessment,
  setScarMassageCleared,
}: {
  pp: PostpartumProfile | null;
  scars: ScarAssessment[];
  massageCards: PostpartumContentCard[];
  addScarAssessment: (values: ScarInput) => Promise<boolean>;
  setScarMassageCleared: (cleared: boolean) => Promise<boolean>;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const [pain, setPain] = useState<number | null>(null);
  const [pulling, setPulling] = useState<ScarPulling | null>(null);
  const [numbness, setNumbness] = useState<boolean | null>(null);
  const [red, setRed] = useState<boolean | null>(null);
  const [discharge, setDischarge] = useState<boolean | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);

  const yesNo = [
    { value: false, label: t("postpartum.no") },
    { value: true, label: t("postpartum.yes") },
  ];
  const birthDate = pp?.birth_date ?? null;
  const weeks = weeksSinceBirth(birthDate, todayDate());
  const heading = [
    pp?.delivery_type === "cesarean" ? t("postpartum.deliveryCesarean") : pp?.delivery_type ? t("postpartum.scarVaginal") : null,
    weeks != null ? t("postpartum.scarWeeks", { count: weeks }) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const chart = useMemo(() => {
    const ordered = [...scars].reverse().slice(-12);
    if (ordered.length < 2) return null;
    const x = (entry: ScarAssessment) => daysBetweenDates(ordered[0].assessed_at, entry.assessed_at);
    return {
      points: ordered.map((entry) => ({ x: x(entry), y: entry.pain })),
      labels: ordered.map((entry) => {
        const week = weeksSinceBirth(birthDate, entry.assessed_at);
        return { x: x(entry), label: week != null ? t("postpartum.weekShort", { week }) : shortDate(entry.assessed_at, language) };
      }),
    };
  }, [scars, birthDate, language, t]);

  async function handleSave() {
    setTried(true);
    setFailed(false);
    if (pain == null || !pulling || numbness == null || red == null || discharge == null) return;
    setSaving(true);
    const saved = await addScarAssessment({ pain, pulling, numbness, red_or_swollen: red, discharge, notes: notes.trim() || null });
    setSaving(false);
    if (!saved) {
      setFailed(true);
      return;
    }
    setTried(false);
    setPain(null);
    setPulling(null);
    setNumbness(null);
    setRed(null);
    setDischarge(null);
    setNotes("");
  }

  function entryLabel(entry: ScarAssessment) {
    return [
      t("postpartum.scarEntryPain", { pain: entry.pain }),
      t(`postpartum.scarEntryPulling_${entry.pulling}`),
      entry.numbness ? t("postpartum.scarEntryNumbness") : null,
      entry.red_or_swollen ? t("postpartum.scarEntryRed") : null,
      entry.discharge ? t("postpartum.scarEntryDischarge") : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  const incomplete = pain == null || !pulling || numbness == null || red == null || discharge == null;
  const error = failed ? t("common.error") : tried && incomplete ? t("postpartum.answerAll") : null;

  // O aviso aparece logo que marca o sinal e fica enquanto o último registo o tiver.
  const alert = red === true || discharge === true || (scars[0] != null && scarNeedsDoctor(scars[0]));

  return (
    <>
      <Card className="gap-1.5" style={{ borderColor: "#C9A227" }}>
        {heading ? <Text className="text-xs font-semibold uppercase tracking-wide text-accent">{heading}</Text> : null}
        <Text className="text-sm text-muted">
          {t(pp?.delivery_type === "vaginal" ? "postpartum.scarHintVaginal" : "postpartum.scarHint")}
        </Text>
      </Card>

      {alert ? <Notice tone="red" icon="⚠️" title={t("postpartum.scarAlertTitle")} text={t("postpartum.scarAlertText")} /> : null}

      <Card className="gap-3.5">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.scarQuestion")}</Text>
        <View className="gap-2">
          <Text className="text-xs text-muted">{t("postpartum.scarPain")}</Text>
          <View className="flex-row gap-1" accessibilityRole="radiogroup" accessibilityLabel={t("postpartum.scarPain")}>
            {PAIN_SCALE.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: pain === value }}
                onPress={() => setPain(value)}
                className={`h-10 flex-1 items-center justify-center rounded-lg ${pain === value ? "bg-accent" : "bg-surface-elevated"}`}
              >
                <Text className={`text-xs font-bold ${pain === value ? "" : "text-muted"}`} style={pain === value ? { color: "#0B0B0F" } : undefined}>
                  {value}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <PillRow
          label={t("postpartum.scarPulling")}
          value={pulling}
          onChange={setPulling}
          options={PULLING.map((value) => ({ value, label: t(`postpartum.scarPulling_${value}`) }))}
        />
        <PillRow label={t("postpartum.scarNumbness")} value={numbness} onChange={setNumbness} options={yesNo} />
        <PillRow label={t("postpartum.scarRed")} value={red} onChange={setRed} options={yesNo} />
        <PillRow label={t("postpartum.scarDischarge")} value={discharge} onChange={setDischarge} options={yesNo} />
        <View className="gap-2">
          <Text className="text-xs text-muted">{t("postpartum.notes")}</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={2}
            placeholderTextColor="#6B6B76"
            className="min-h-16 rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-base text-foreground"
          />
        </View>
        {error ? <Text className="text-sm text-danger">{error}</Text> : null}
        <Button label={t("common.save")} onPress={handleSave} loading={saving} />
      </Card>

      <Card className="gap-2">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.scarMassage")}</Text>
        <PillRow
          label={t("postpartum.scarMassageCleared")}
          value={pp?.scar_massage_cleared ?? null}
          onChange={setScarMassageCleared}
          options={yesNo}
        />
        {pp?.scar_massage_cleared ? null : <Text className="text-xs text-muted">{t("postpartum.scarMassageLocked")}</Text>}
      </Card>
      {pp?.scar_massage_cleared ? <ContentCards cards={massageCards} /> : null}

      {chart ? (
        <Card className="gap-2">
          <View>
            <Text className="text-base font-semibold text-foreground">{t("postpartum.scarChart")}</Text>
            <Text className="text-xs text-muted">{t("postpartum.scarChartUnit")}</Text>
          </View>
          <LineTrend
            series={[{ color: "#C9A227", points: chart.points }]}
            xLabels={chart.labels}
            yTicks={[0, 5, 10]}
            formatValue={(value) => formatNumber(value, language)}
          />
        </Card>
      ) : null}

      <Card className="gap-1">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.history")}</Text>
        {scars.length === 0 ? (
          <Text className="text-sm text-muted">{t("postpartum.scarNoHistory")}</Text>
        ) : (
          scars.map((entry, index) => (
            <View key={entry.id} className={`gap-0.5 py-2.5 ${index < scars.length - 1 ? "border-b border-border" : ""}`}>
              <View className="flex-row items-start justify-between gap-3">
                <Text className="text-sm font-semibold text-foreground">{shortDate(entry.assessed_at, language)}</Text>
                <Text className="flex-1 text-right text-sm text-muted">{entryLabel(entry)}</Text>
              </View>
              {entry.notes ? <Text className="text-xs text-muted">{entry.notes}</Text> : null}
            </View>
          ))
        )}
      </Card>
    </>
  );
}

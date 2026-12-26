import { useEffect, useMemo, useState } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import {
  addDaysToDate,
  daysBetweenDates,
  todayDate,
  weeksSinceBirth,
  type DiastasisAssessment,
  type PelvicFloorAssessment,
  type PostpartumProfile,
  type WellbeingCheckin,
} from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";
import { formatNumber, hasDiastasisMeasure, shortDate } from "@/lib/postpartumFormat";
import { Card } from "@/components/Card";
import { LineTrend } from "@/components/postpartum/LineTrend";
import { LEVEL_ICONS } from "@/components/postpartum/Wellbeing";

type DiastasisField = "umbilical_cm" | "supraumbilical_cm" | "infraumbilical_cm";

// As mesmas cores do gráfico da Diástase.
const DIASTASIS_SERIES: { field: DiastasisField; label: string; color: string }[] = [
  { field: "umbilical_cm", label: "postpartum.legendUmbilical", color: "#F472B6" },
  { field: "supraumbilical_cm", label: "postpartum.legendSupra", color: "#C9A227" },
  { field: "infraumbilical_cm", label: "postpartum.legendInfra", color: "#3FAE6E" },
];

function Tile({ label, value, unit, detail, arrow, arrowColor }: { label: string; value: string; unit: string; detail: string; arrow?: string; arrowColor?: string }) {
  return (
    <View className="flex-1 gap-0.5 rounded-2xl border border-border bg-surface px-3.5 py-3">
      <Text className="text-xs text-muted">{label}</Text>
      <Text className="text-2xl font-bold text-foreground">
        {value} <Text className="text-sm font-medium text-muted">{unit}</Text>
      </Text>
      <Text className="text-xs text-muted">
        {arrow ? <Text style={arrowColor ? { color: arrowColor } : undefined}>{arrow} </Text> : null}
        {detail}
      </Text>
    </View>
  );
}

function SymptomMark({ present }: { present: boolean }) {
  return (
    <View
      className="h-6 w-6 items-center justify-center rounded-full"
      style={{ backgroundColor: present ? "rgba(224,87,76,0.2)" : "rgba(63,174,110,0.2)" }}
    >
      <Text className="text-xs font-bold" style={{ color: present ? "#E0574C" : "#3FAE6E" }}>
        {present ? "!" : "✓"}
      </Text>
    </View>
  );
}

// 08 · Evolução: junta o que a mãe já regista nos outros pontos. Aqui não se preenche nada.
export function EvolutionSection({
  clientId,
  pp,
  diastasis,
  pelvicFloor,
  checkins,
}: {
  clientId: string | undefined;
  pp: PostpartumProfile | null;
  diastasis: DiastasisAssessment[];
  pelvicFloor: PelvicFloorAssessment[];
  checkins: WellbeingCheckin[];
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const birthDate = pp?.birth_date ?? null;
  const [weights, setWeights] = useState<{ recorded_at: string; weight_kg: number }[]>([]);

  useEffect(() => {
    if (!clientId) return;
    let query = supabase.from("progress_metrics").select("recorded_at, weight_kg").eq("client_id", clientId).not("weight_kg", "is", null);
    if (birthDate) query = query.gte("recorded_at", birthDate);
    query
      .order("recorded_at", { ascending: true })
      .then(({ data }) => setWeights((data ?? []) as { recorded_at: string; weight_kg: number }[]));
  }, [clientId, birthDate]);

  // "S17" quando se sabe a data do parto; senão, o dia.
  const dateLabel = (date: string) => {
    const week = weeksSinceBirth(birthDate, date);
    return week != null ? t("postpartum.weekShort", { week }) : shortDate(date, language);
  };

  // As colunas do soalho pélvico são estreitas: sem data do parto, "30/9".
  const pelvicLabel = (date: string) => (birthDate ? dateLabel(date) : `${Number(date.slice(8, 10))}/${Number(date.slice(5, 7))}`);

  function change(first: number, last: number, unit: string, since: string, betterIsLower: boolean) {
    const delta = Math.round((last - first) * 10) / 10;
    if (delta === 0) return { arrow: "=", detail: t("postpartum.evolutionSince", { delta: `0 ${unit}`, when: since }) };
    return {
      arrow: delta < 0 ? "▼" : "▲",
      arrowColor: betterIsLower ? (delta < 0 ? "#3FAE6E" : "#E0574C") : undefined,
      detail: t("postpartum.evolutionSince", { delta: `${formatNumber(Math.abs(delta), language)} ${unit}`, when: since }),
    };
  }

  const ordered = useMemo(() => diastasis.filter(hasDiastasisMeasure).reverse(), [diastasis]);
  const umbilical = ordered.filter((entry) => entry.umbilical_cm != null);
  const firstUmbilical = umbilical[0];
  const lastUmbilical = umbilical[umbilical.length - 1];
  const firstWeight = weights[0];
  const lastWeight = weights[weights.length - 1];

  const base = ordered[0]?.assessed_at;
  const pelvic = [...pelvicFloor].reverse().slice(-5);
  const today = todayDate();
  const levelByDay = new Map(checkins.map((checkin) => [checkin.checked_on, checkin.level]));
  const days = Array.from({ length: 14 }, (_, index) => addDaysToDate(today, index - 13));
  const hasMood = days.some((day) => levelByDay.has(day));

  if (!lastUmbilical && !lastWeight && ordered.length === 0 && pelvic.length === 0 && !hasMood) {
    return <Text className="text-sm text-muted">{t("postpartum.evolutionEmpty")}</Text>;
  }

  return (
    <>
      <Text className="-mt-2 text-sm text-muted">{t("postpartum.evolutionIntro")}</Text>

      {lastUmbilical || lastWeight ? (
        <View className="flex-row gap-2.5">
          {lastUmbilical ? (
            <Tile
              label={t("postpartum.evolutionUmbilical")}
              value={formatNumber(lastUmbilical.umbilical_cm!, language)}
              unit="cm"
              {...(umbilical.length > 1
                ? change(firstUmbilical.umbilical_cm!, lastUmbilical.umbilical_cm!, "cm", dateLabel(firstUmbilical.assessed_at), true)
                : { detail: t("postpartum.evolutionFirst") })}
            />
          ) : null}
          {lastWeight ? (
            <Tile
              label={t("postpartum.evolutionWeight")}
              value={formatNumber(lastWeight.weight_kg, language)}
              unit="kg"
              {...(weights.length > 1
                ? change(firstWeight.weight_kg, lastWeight.weight_kg, "kg", dateLabel(firstWeight.recorded_at), false)
                : { detail: t("postpartum.evolutionFirst") })}
            />
          ) : null}
        </View>
      ) : null}

      {ordered.length > 0 ? (
        <Card className="gap-2">
          <View>
            <Text className="text-base font-semibold text-foreground">{t("postpartum.tabDiastasis")}</Text>
            <Text className="text-xs text-muted">{t("postpartum.evolutionDiastasisUnit")}</Text>
          </View>
          <LineTrend
            fromZero
            height={170}
            unit="cm"
            formatValue={(value) => formatNumber(value, language)}
            series={DIASTASIS_SERIES.map((item) => ({
              label: t(item.label),
              color: item.color,
              points: ordered
                .filter((entry) => entry[item.field] != null)
                .map((entry) => ({ x: daysBetweenDates(base, entry.assessed_at), y: entry[item.field] as number })),
            }))}
            xLabels={ordered.map((entry) => ({ x: daysBetweenDates(base, entry.assessed_at), label: dateLabel(entry.assessed_at) }))}
          />
        </Card>
      ) : null}

      {pelvic.length > 0 ? (
        <Card className="gap-2.5">
          <Text className="text-base font-semibold text-foreground">{t("postpartum.tabPelvicFloor")}</Text>
          <View className="flex-row items-center">
            <View className="flex-1" />
            {pelvic.map((entry) => (
              <Text key={entry.id} className="w-9 shrink-0 text-center text-muted" style={{ fontSize: 11 }} numberOfLines={1}>
                {pelvicLabel(entry.assessed_at)}
              </Text>
            ))}
          </View>
          {(
            [
              ["stress_incontinence", "postpartum.evolutionStress"],
              ["urgency_incontinence", "postpartum.evolutionUrgency"],
              ["pelvic_pain", "postpartum.evolutionPain"],
            ] as const
          ).map(([field, label]) => (
            <View key={field} className="flex-row items-center">
              <Text className="flex-1 pr-1 text-xs text-foreground">{t(label)}</Text>
              {pelvic.map((entry) => (
                <View key={entry.id} className="w-9 shrink-0 items-center">
                  <SymptomMark present={entry[field]} />
                </View>
              ))}
            </View>
          ))}
          <Text className="text-xs text-muted">
            ✓ {t("postpartum.evolutionLegendOk")} · ! {t("postpartum.evolutionLegendBad")}
          </Text>
        </Card>
      ) : null}

      {hasMood ? (
        <Card className="gap-2.5">
          <View>
            <Text className="text-base font-semibold text-foreground">{t("postpartum.evolutionMood")}</Text>
            <Text className="text-xs text-muted">{t("postpartum.evolutionMoodDays")}</Text>
          </View>
          <View className="flex-row">
            {days.map((day) => {
              const level = levelByDay.get(day);
              return (
                <View key={day} className="flex-1 items-center gap-1">
                  <Text style={{ fontSize: 14, lineHeight: 18 }} className="text-muted">
                    {level ? LEVEL_ICONS[level] : "·"}
                  </Text>
                  <Text className="text-muted" style={{ fontSize: 10 }}>
                    {Number(day.slice(8))}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>
      ) : null}
    </>
  );
}

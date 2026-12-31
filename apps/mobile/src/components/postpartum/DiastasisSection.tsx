import { useMemo, useState } from "react";
import { View, Text, TextInput, Dimensions } from "react-native";
import { useTranslation } from "react-i18next";
import type { DiastasisAssessment, DiastasisDoming, PostpartumProfile } from "@tiagolifestyle/shared";
import { useTheme } from "@/context/ThemeContext";
import type { DiastasisInput } from "@/hooks/usePostpartum";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { DomingCheck } from "@/components/postpartum/DomingCheck";
import { CHART_LEFT, MeasuredLineChart } from "@/components/postpartum/MeasuredLineChart";
import { labelsThatFit } from "@/lib/measuredLines";
import { hasDiastasisMeasure, shortDate } from "@/lib/postpartumFormat";

const screenWidth = Dimensions.get("window").width;

// O fundo do gráfico segue o cartão nos dois temas.
const CHART_COLORS = {
  dark: { background: "#16161D", label: "#9A9AA5" },
  light: { background: "#EFEFEA", label: "#6B6B76" },
} as const;

// 03 · Diástase: medidas, gráfico e avaliação do coach.
export function DiastasisSection({ pp, diastasis, addDiastasisAssessment }: {
  pp: PostpartumProfile | null;
  diastasis: DiastasisAssessment[];
  addDiastasisAssessment: (values: DiastasisInput) => Promise<void>;
}) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const chartColors = CHART_COLORS[theme];
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const chartWidth = measuredWidth > 0 ? measuredWidth : screenWidth - 82;
  const [supraumbilical, setSupraumbilical] = useState("");
  const [umbilical, setUmbilical] = useState("");
  const [infraumbilical, setInfraumbilical] = useState("");
  const [doming, setDoming] = useState<DiastasisDoming | null>(null);
  const [diastasisNotes, setDiastasisNotes] = useState("");
  const [savingDiastasis, setSavingDiastasis] = useState(false);

  const diastasisChartData = useMemo(() => diastasis.filter(hasDiastasisMeasure).reverse().slice(-6), [diastasis]);
  // null = sem medida nesse dia; o gráfico salta-a (o tipo da biblioteca só prevê números).
  const valuesOf = (field: "supraumbilical_cm" | "umbilical_cm" | "infraumbilical_cm") =>
    diastasisChartData.map((entry) => entry[field]) as number[];

  async function handleSaveDiastasis() {
    setSavingDiastasis(true);
    await addDiastasisAssessment({
      supraumbilical_cm: supraumbilical ? Number(supraumbilical.replace(",", ".")) : null,
      umbilical_cm: umbilical ? Number(umbilical.replace(",", ".")) : null,
      infraumbilical_cm: infraumbilical ? Number(infraumbilical.replace(",", ".")) : null,
      doming,
      notes: diastasisNotes || null,
    });
    setSupraumbilical("");
    setUmbilical("");
    setInfraumbilical("");
    setDoming(null);
    setDiastasisNotes("");
    setSavingDiastasis(false);
  }

  return (
    <>
      <Card className="gap-2">
        <Text className="text-sm font-medium text-foreground">{t("postpartum.functional")}</Text>
        <View className="gap-1">
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">{t("postpartum.supraumbilical")}</Text>
            <Text className="text-sm font-medium text-foreground">
              {pp?.supraumbilical_functional == null
                ? t("postpartum.notAssessed")
                : pp.supraumbilical_functional
                  ? t("postpartum.yes")
                  : t("postpartum.no")}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">{t("postpartum.umbilical")}</Text>
            <Text className="text-sm font-medium text-foreground">
              {pp?.umbilical_functional == null
                ? t("postpartum.notAssessed")
                : pp.umbilical_functional
                  ? t("postpartum.yes")
                  : t("postpartum.no")}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">{t("postpartum.infraumbilical")}</Text>
            <Text className="text-sm font-medium text-foreground">
              {pp?.infraumbilical_functional == null
                ? t("postpartum.notAssessed")
                : pp.infraumbilical_functional
                  ? t("postpartum.yes")
                  : t("postpartum.no")}
            </Text>
          </View>
        </View>
      </Card>

      {diastasisChartData.length >= 2 && (
        <Card className="gap-3">
          <View
            onLayout={(event) => {
              const width = Math.floor(event.nativeEvent.layout.width);
              if (width > 0 && width !== measuredWidth) setMeasuredWidth(width);
            }}
          >
            <MeasuredLineChart
              data={{
                labels: labelsThatFit(
                  diastasisChartData.map((entry) => shortDate(entry.assessed_at, i18n.language)),
                  (chartWidth - CHART_LEFT) / diastasisChartData.length,
                ),
                datasets: [
                  { data: valuesOf("supraumbilical_cm"), color: () => "#C9A227", strokeWidth: 2.5 },
                  { data: valuesOf("umbilical_cm"), color: () => "#F472B6", strokeWidth: 2.5 },
                  { data: valuesOf("infraumbilical_cm"), color: () => "#3FAE6E", strokeWidth: 2.5 },
                ],
              }}
              width={chartWidth}
              height={200}
              withInnerLines={false}
              chartConfig={{
                backgroundColor: chartColors.background,
                backgroundGradientFrom: chartColors.background,
                backgroundGradientTo: chartColors.background,
                decimalPlaces: 1,
                color: () => chartColors.label,
                labelColor: () => chartColors.label,
              }}
              bezier
              style={{ borderRadius: 16 }}
            />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center gap-2">
              <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#C9A227" }} />
              <Text className="text-xs text-muted">{t("postpartum.supraumbilical")}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#F472B6" }} />
              <Text className="text-xs text-muted">{t("postpartum.umbilical")}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#3FAE6E" }} />
              <Text className="text-xs text-muted">{t("postpartum.infraumbilical")}</Text>
            </View>
          </View>
        </Card>
      )}

      <DomingCheck value={doming} latest={diastasis.find((entry) => entry.doming)?.doming ?? null} onChange={setDoming} />

      <Card className="gap-4">
        <TextField
          label={`${t("postpartum.supraumbilical")} (cm)`}
          keyboardType="decimal-pad"
          value={supraumbilical}
          onChangeText={setSupraumbilical}
          placeholder="0"
        />
        <TextField
          label={`${t("postpartum.umbilical")} (cm)`}
          keyboardType="decimal-pad"
          value={umbilical}
          onChangeText={setUmbilical}
          placeholder="0"
        />
        <TextField
          label={`${t("postpartum.infraumbilical")} (cm)`}
          keyboardType="decimal-pad"
          value={infraumbilical}
          onChangeText={setInfraumbilical}
          placeholder="0"
        />
        <View className="gap-2">
          <Text className="text-sm font-medium text-muted">{t("postpartum.notes")}</Text>
          <TextInput
            value={diastasisNotes}
            onChangeText={setDiastasisNotes}
            multiline
            numberOfLines={2}
            placeholderTextColor="#6B6B76"
            className="min-h-16 rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-base text-foreground"
          />
        </View>
        <Button label={t("common.save")} onPress={handleSaveDiastasis} loading={savingDiastasis} />
      </Card>

      {diastasis.length === 0 ? (
        <Text className="text-sm text-muted">{t("postpartum.noDiastasisHistory")}</Text>
      ) : (
        diastasis.map((entry) => (
          <Card key={entry.id} className="gap-2">
            <Text className="text-sm font-medium text-muted">{shortDate(entry.assessed_at, i18n.language, true)}</Text>
            <View className="flex-row flex-wrap gap-x-6 gap-y-1">
              {entry.supraumbilical_cm != null ? (
                <Text className="text-sm text-foreground">
                  {t("postpartum.supraumbilical")}: <Text className="font-medium">{entry.supraumbilical_cm} cm</Text>
                </Text>
              ) : null}
              {entry.umbilical_cm != null ? (
                <Text className="text-sm text-foreground">
                  {t("postpartum.umbilical")}: <Text className="font-medium">{entry.umbilical_cm} cm</Text>
                </Text>
              ) : null}
              {entry.infraumbilical_cm != null ? (
                <Text className="text-sm text-foreground">
                  {t("postpartum.infraumbilical")}: <Text className="font-medium">{entry.infraumbilical_cm} cm</Text>
                </Text>
              ) : null}
              {entry.doming ? (
                <Text className="text-sm text-foreground">
                  {t("postpartum.domingEntry")}: <Text className="font-medium">{t(`postpartum.doming_${entry.doming}`)}</Text>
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

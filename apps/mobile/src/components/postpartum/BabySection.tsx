import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import {
  babyAge,
  daysBetweenDates,
  nextVaccine,
  sortVaccines,
  todayDate,
  vaccineReminderDate,
  type BabyGrowthLog,
  type PostpartumProfile,
} from "@tiagolifestyle/shared";
import { useBaby } from "@/hooks/useBaby";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { BABY_SEX_COLORS, ageLabel, formatNumber, parseDecimal, shortDate, weekdayName } from "@/lib/postpartumFormat";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { Pill } from "@/components/postpartum/fields";
import { DateField } from "@/components/postpartum/DateField";
import { LineTrend } from "@/components/postpartum/LineTrend";

type BabyData = ReturnType<typeof useBaby>;
type GrowthField = "weight_kg" | "length_cm";

const DAYS_PER_MONTH = 30.4375;

// Caixote do lixo que pergunta antes de apagar.
function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Pressable onPress={() => setAsking(true)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("common.delete")}>
        <Ionicons name="trash-outline" size={17} color="#9A9AA5" />
      </Pressable>
    );
  }
  return (
    <View className="flex-row items-center gap-3">
      <Text className="text-xs text-muted">{t("postpartum.deleteAsk")}</Text>
      <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button">
        <Text className="text-sm font-bold text-danger">{t("postpartum.yes")}</Text>
      </Pressable>
      <Pressable onPress={() => setAsking(false)} hitSlop={8} accessibilityRole="button">
        <Text className="text-sm font-bold text-foreground">{t("postpartum.no")}</Text>
      </Pressable>
    </View>
  );
}

function GrowthTile({ label, unit, logs, field }: { label: string; unit: string; logs: BabyGrowthLog[]; field: GrowthField }) {
  const { t, i18n } = useTranslation();
  const values = logs.filter((log) => log[field] != null);
  const last = values[values.length - 1];
  const previous = values[values.length - 2];
  const digits = field === "weight_kg" ? 2 : 1;
  let detail = last ? shortDate(last.recorded_at, i18n.language) : "—";
  if (last && previous) {
    const delta = Math.round((last[field]! - previous[field]!) * 100) / 100;
    detail = t("postpartum.evolutionSince", {
      delta: `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${formatNumber(Math.abs(delta), i18n.language, digits)} ${unit}`,
      when: shortDate(previous.recorded_at, i18n.language),
    });
  }
  return (
    <View className="flex-1 gap-0.5 rounded-2xl border border-border bg-surface px-3.5 py-3">
      <Text className="text-xs text-muted">{label}</Text>
      <Text className="text-2xl font-bold text-foreground">
        {last ? formatNumber(last[field]!, i18n.language, digits) : "—"} <Text className="text-sm font-medium text-muted">{unit}</Text>
      </Text>
      <Text className="text-xs text-muted">{detail}</Text>
    </View>
  );
}

function GrowthChart({ title, unit, logs, field, birthDate, color }: { title: string; unit: string; logs: BabyGrowthLog[]; field: GrowthField; birthDate: string | null; color: string }) {
  const { t, i18n } = useTranslation();
  const values = logs.filter((log) => log[field] != null);
  if (values.length < 2) return null;

  const base = birthDate ?? values[0].recorded_at;
  const points = values.map((log) => ({ x: daysBetweenDates(base, log.recorded_at), y: log[field]! }));
  const first = points[0].x;
  const last = points[points.length - 1].x;
  // Eixo por idade ("Nasceu", "1 m", "2 m"…); sem data de parto ou com pouco tempo entre registos, mostra os dias.
  const months: { x: number; label: string }[] = [];
  if (birthDate) {
    for (let month = 0; month * DAYS_PER_MONTH <= last; month++) {
      const x = month * DAYS_PER_MONTH;
      if (x >= first) months.push({ x, label: month === 0 ? t("postpartum.babyBorn") : t("postpartum.babyMonthShort", { month }) });
    }
  }
  const labels =
    months.length >= 2
      ? months
      : values.map((log) => ({ x: daysBetweenDates(base, log.recorded_at), label: shortDate(log.recorded_at, i18n.language) }));

  return (
    <Card className="gap-2">
      <View>
        <Text className="text-base font-semibold text-foreground">{title}</Text>
        <Text className="text-xs text-muted">{unit}</Text>
      </View>
      <LineTrend
        height={136}
        series={[{ color, points }]}
        xLabels={labels}
        unit={unit}
        formatValue={(value) => formatNumber(value, i18n.language, field === "weight_kg" ? 2 : 1)}
      />
    </Card>
  );
}

function GrowthView({ data, babyNumber, birthDate, color }: { data: BabyData; babyNumber: number; birthDate: string | null; color: string }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const today = todayDate();
  const [weight, setWeight] = useState("");
  const [length, setLength] = useState("");
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const logs = data.growth.filter((log) => log.baby_number === babyNumber);

  async function handleSave() {
    const weightKg = parseDecimal(weight);
    const lengthCm = parseDecimal(length);
    if (weightKg == null && lengthCm == null) return setError(t("postpartum.babyEmptyError"));
    // Os mesmos limites da base de dados: apanham gramas em vez de kg e metros em vez de cm.
    if (weightKg != null && !(weightKg >= 0.3 && weightKg <= 40)) return setError(t("postpartum.babyWeightError"));
    if (lengthCm != null && !(lengthCm >= 20 && lengthCm <= 150)) return setError(t("postpartum.babyLengthError"));
    setError(null);
    setSaving(true);
    const saved = await data.addGrowth(babyNumber, { recorded_at: date || today, weight_kg: weightKg, length_cm: lengthCm });
    setSaving(false);
    if (!saved) return setError(t("common.error"));
    setWeight("");
    setLength("");
    setDate(today);
  }

  return (
    <>
      <View className="flex-row gap-2.5">
        <GrowthTile label={t("postpartum.babyWeight")} unit="kg" logs={logs} field="weight_kg" />
        <GrowthTile label={t("postpartum.babyLength")} unit="cm" logs={logs} field="length_cm" />
      </View>

      <Card className="gap-3.5">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.babyNewEntry")}</Text>
        <View className="flex-row gap-2.5">
          <View className="flex-1">
            <TextField label={t("postpartum.babyWeightKg")} keyboardType="decimal-pad" value={weight} onChangeText={setWeight} placeholder="0" />
          </View>
          <View className="flex-1">
            <TextField label={t("postpartum.babyLengthCm")} keyboardType="decimal-pad" value={length} onChangeText={setLength} placeholder="0" />
          </View>
        </View>
        <DateField
          label={t("postpartum.babyDate")}
          kind="date"
          value={date}
          max={today}
          onChange={setDate}
          display={date === today ? t("postpartum.todayDate", { date: shortDate(date, language) }) : date ? shortDate(date, language, true) : t("postpartum.choose")}
        />
        {error ? <Text className="text-sm text-danger">{error}</Text> : null}
        <Button label={t("common.save")} onPress={handleSave} loading={saving} />
      </Card>

      <GrowthChart title={t("postpartum.babyWeight")} unit="kg" logs={logs} field="weight_kg" birthDate={birthDate} color={color} />
      <GrowthChart title={t("postpartum.babyLength")} unit="cm" logs={logs} field="length_cm" birthDate={birthDate} color={color} />

      {logs.length === 0 ? (
        <Text className="text-sm text-muted">{t("postpartum.babyNoGrowth")}</Text>
      ) : (
        <Card className="gap-1">
          <Text className="text-base font-semibold text-foreground">{t("postpartum.babyEntries")}</Text>
          {[...logs].reverse().map((log, index) => (
            <View key={log.id} className={`flex-row items-center justify-between gap-3 py-2.5 ${index < logs.length - 1 ? "border-b border-border" : ""}`}>
              <Text className="text-sm font-semibold text-foreground">{shortDate(log.recorded_at, language, true)}</Text>
              <Text className="flex-1 text-right text-sm text-muted">
                {[
                  log.weight_kg != null ? `${formatNumber(log.weight_kg, language, 2)} kg` : null,
                  log.length_cm != null ? `${formatNumber(log.length_cm, language)} cm` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              <DeleteButton onDelete={() => data.removeGrowth(log.id)} />
            </View>
          ))}
        </Card>
      )}
    </>
  );
}

function VaccinesView({ data, babyNumber }: { data: BabyData; babyNumber: number }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const { permission } = usePushNotifications();
  const today = todayDate();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const vaccines = sortVaccines(data.vaccines.filter((vaccine) => vaccine.baby_number === babyNumber));
  const next = nextVaccine(vaccines, today);
  const daysLeft = next ? daysBetweenDates(today, next.due_date) : 0;
  const reminder = next ? vaccineReminderDate(next, today) : null;

  async function handleSave() {
    if (!name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError(t("postpartum.vaccineError"));
    setError(null);
    setSaving(true);
    const saved = await data.addVaccine(babyNumber, { name: name.trim(), due_date: date, due_time: time || null });
    setSaving(false);
    if (!saved) return setError(t("common.error"));
    setName("");
    setDate("");
    setTime("");
  }

  return (
    <>
      {next ? (
        <Card className="gap-1" style={{ borderColor: "#C9A227" }}>
          <Text className="text-xs font-semibold uppercase tracking-wide text-accent">{t("postpartum.vaccineNext")}</Text>
          <Text className="text-base font-semibold text-foreground">{next.name}</Text>
          <Text className="text-sm text-muted">
            {[
              `${weekdayName(next.due_date, language)}, ${shortDate(next.due_date, language)}`,
              next.due_time?.slice(0, 5),
              daysLeft === 0
                ? t("postpartum.vaccineToday")
                : daysLeft === 1
                  ? t("postpartum.vaccineTomorrow")
                  : t("postpartum.vaccineDaysLeft", { count: daysLeft }),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          {permission !== "granted" ? (
            <Pressable onPress={() => router.navigate("/(client)/profile")} accessibilityRole="link">
              <Text className="text-sm text-muted">{t("postpartum.vaccineNoPush")}</Text>
            </Pressable>
          ) : reminder ? (
            <Text className="text-sm text-muted">{t("postpartum.vaccineReminder", { date: shortDate(reminder, language) })}</Text>
          ) : null}
        </Card>
      ) : null}

      <Card className="gap-3.5">
        <Text className="text-base font-semibold text-foreground">{t("postpartum.vaccineAdd")}</Text>
        <TextField
          label={t("postpartum.vaccineName")}
          value={name}
          onChangeText={setName}
          maxLength={80}
          placeholder={t("postpartum.vaccineNamePlaceholder")}
        />
        <View className="flex-row gap-2.5">
          <View className="flex-1">
            <DateField
              label={t("postpartum.babyDate")}
              kind="date"
              value={date}
              onChange={setDate}
              display={date ? shortDate(date, language, true) : t("postpartum.choose")}
            />
          </View>
          <View className="flex-1">
            <DateField
              label={t("postpartum.vaccineTime")}
              kind="time"
              value={time}
              onChange={setTime}
              display={time || t("postpartum.choose")}
            />
          </View>
        </View>
        {error ? <Text className="text-sm text-danger">{error}</Text> : null}
        <Button label={t("common.save")} onPress={handleSave} loading={saving} />
      </Card>

      {vaccines.length === 0 ? (
        <Text className="text-sm text-muted">{t("postpartum.vaccineNone")}</Text>
      ) : (
        <Card className="py-1.5">
          {vaccines.map((vaccine, index) => {
            const overdue = !vaccine.done_at && vaccine.due_date < today;
            return (
              <View key={vaccine.id} className={`flex-row items-center gap-3 py-3 ${index < vaccines.length - 1 ? "border-b border-border" : ""}`}>
                <View className="flex-1 gap-0.5">
                  <Text className="text-sm font-semibold text-foreground">💉 {vaccine.name}</Text>
                  <Text className={`text-xs ${overdue ? "text-warning" : "text-muted"}`}>
                    {[
                      shortDate(vaccine.due_date, language, true),
                      vaccine.done_at ? null : vaccine.due_time?.slice(0, 5),
                      overdue ? t("postpartum.vaccineOverdue") : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
                <Pressable
                  onPress={() => data.setVaccineDone(vaccine.id, !vaccine.done_at)}
                  accessibilityRole="button"
                  hitSlop={6}
                  className={vaccine.done_at ? "py-1.5" : "rounded-full border border-accent px-3 py-1.5"}
                >
                  <Text className={`text-xs font-bold ${vaccine.done_at ? "text-success" : "text-accent"}`}>
                    {t(vaccine.done_at ? "postpartum.vaccineDone" : "postpartum.vaccineMarkDone")}
                  </Text>
                </Pressable>
                <DeleteButton onDelete={() => data.removeVaccine(vaccine.id)} />
              </View>
            );
          })}
        </Card>
      )}
      <Text className="text-center text-xs text-muted">{t("postpartum.vaccineNote")}</Text>
    </>
  );
}

// Nome (opcional) e idade, com o lápis para mudar o nome.
function BabyHeader({ data, babyNumber, birthDate, color }: { data: BabyData; babyNumber: number; birthDate: string | null; color: string }) {
  const { t } = useTranslation();
  const name = data.babies.find((baby) => baby.baby_number === babyNumber)?.name ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const age = birthDate ? babyAge(birthDate, todayDate()) : null;

  async function handleSave() {
    setSaving(true);
    const saved = await data.saveName(babyNumber, draft ?? "");
    setSaving(false);
    setFailed(!saved);
    if (saved) setDraft(null);
  }

  if (draft != null) {
    return (
      <Card className="gap-3">
        <TextField label={t("postpartum.babyName")} value={draft} onChangeText={setDraft} maxLength={40} autoFocus error={failed ? t("common.error") : undefined} />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button label={t("common.save")} onPress={handleSave} loading={saving} />
          </View>
          <View className="flex-1">
            <Button label={t("common.cancel")} variant="ghost" onPress={() => setDraft(null)} />
          </View>
        </View>
      </Card>
    );
  }

  return (
    <View className="-mt-2 gap-1">
      <Pressable onPress={() => setDraft(name)} accessibilityRole="button" className="flex-row items-center gap-2 self-start">
        <Text className="text-base font-medium" style={{ color }}>
          {[name || t("postpartum.babyAddName"), age ? ageLabel(age, t) : null].filter(Boolean).join(" · ")}
        </Text>
        <Ionicons name="pencil-outline" size={14} color={color} />
      </Pressable>
      {age ? null : <Text className="text-xs text-muted">{t("postpartum.babyNoBirthDate")}</Text>}
    </View>
  );
}

// 04 · O meu bebé: peso, tamanho e vacinas. Só a mãe vê; o aviso da vacina chega 3 dias antes.
export function BabySection({ clientId, pp, initialView }: { clientId: string | undefined; pp: PostpartumProfile | null; initialView?: string }) {
  const { t } = useTranslation();
  const data = useBaby(clientId);
  const [view, setView] = useState<"growth" | "vaccines">(initialView === "vaccines" ? "vaccines" : "growth");
  const [selectedBaby, setSelectedBaby] = useState(1);
  const twins = pp?.baby_sex === "twins";
  const babyNumber = twins ? selectedBaby : 1;
  const birthDate = pp?.birth_date ?? null;
  const color = pp?.baby_sex ? BABY_SEX_COLORS[pp.baby_sex] : "#C9A227";
  const babyLabel = (number: number) =>
    data.babies.find((baby) => baby.baby_number === number)?.name ?? t("postpartum.babyNumber", { number });

  return (
    <>
      {twins ? (
        <View className="flex-row gap-2">
          {[1, 2].map((number) => (
            <Pill key={number} selected={babyNumber === number} label={babyLabel(number)} onPress={() => setSelectedBaby(number)} />
          ))}
        </View>
      ) : null}
      <BabyHeader key={`name-${babyNumber}`} data={data} babyNumber={babyNumber} birthDate={birthDate} color={color} />
      <View className="flex-row gap-2">
        <Pill selected={view === "growth"} label={t("postpartum.babyTabGrowth")} onPress={() => setView("growth")} />
        <Pill selected={view === "vaccines"} label={t("postpartum.babyTabVaccines")} onPress={() => setView("vaccines")} />
      </View>

      {view === "growth" ? (
        <GrowthView key={`growth-${babyNumber}`} data={data} babyNumber={babyNumber} birthDate={birthDate} color={color} />
      ) : (
        <VaccinesView key={`vaccines-${babyNumber}`} data={data} babyNumber={babyNumber} />
      )}

      <Card className="gap-1">
        <Text className="text-sm font-semibold text-foreground">{t("postpartum.babyPrivateTitle")}</Text>
        <Text className="text-xs text-muted">{t("postpartum.babyPrivateText")}</Text>
      </Card>
    </>
  );
}

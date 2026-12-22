import { useEffect, useState } from "react";
import { View, Text, TextInput } from "react-native";
import { useTranslation } from "react-i18next";
import type { BabySex, DeliveryType, PostpartumProfile } from "@tiagolifestyle/shared";
import type { PostpartumProfileInput } from "@/hooks/usePostpartum";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { Pill, YesNoPills } from "@/components/postpartum/fields";

// 01 · Parto: dados do parto, preenchidos pela mãe.
export function BirthSection({ pp, saveProfile }: {
  pp: PostpartumProfile | null;
  saveProfile: (values: PostpartumProfileInput) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [birthDate, setBirthDate] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType | null>(null);
  const [gestationalWeeks, setGestationalWeeks] = useState("");
  const [firstChild, setFirstChild] = useState<boolean | null>(null);
  const [babySex, setBabySex] = useState<BabySex | null>(null);
  const [breastfeeding, setBreastfeeding] = useState<boolean | null>(null);
  const [complications, setComplications] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!pp) return;
    setBirthDate(pp.birth_date ?? "");
    setDeliveryType(pp.delivery_type);
    setGestationalWeeks(pp.gestational_weeks != null ? String(pp.gestational_weeks) : "");
    setFirstChild(pp.first_child);
    setBabySex(pp.baby_sex);
    setBreastfeeding(pp.breastfeeding);
    setComplications(pp.complications ?? "");
  }, [pp]);

  async function handleSaveProfile() {
    setSavingProfile(true);
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(birthDate);
    await saveProfile({
      birth_date: isValidDate ? birthDate : null,
      delivery_type: deliveryType,
      gestational_weeks: gestationalWeeks ? Number(gestationalWeeks) : null,
      first_child: firstChild,
      baby_sex: babySex,
      breastfeeding,
      complications: complications || null,
    });
    setSavingProfile(false);
  }

  return (
    <Card className="gap-4">
      <View className="gap-2">
        <Text className="text-sm font-medium text-muted">{t("postpartum.birthDate")}</Text>
        <TextInput
          value={birthDate}
          onChangeText={setBirthDate}
          placeholder={t("postpartum.birthDatePlaceholder")}
          placeholderTextColor="#6B6B76"
          className="rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-base text-foreground"
        />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-muted">{t("postpartum.deliveryType")}</Text>
        <View className="flex-row gap-2">
          <Pill selected={deliveryType === "vaginal"} label={t("postpartum.deliveryVaginal")} onPress={() => setDeliveryType("vaginal")} />
          <Pill selected={deliveryType === "cesarean"} label={t("postpartum.deliveryCesarean")} onPress={() => setDeliveryType("cesarean")} />
        </View>
      </View>

      <TextField
        label={t("postpartum.gestationalWeeks")}
        keyboardType="number-pad"
        value={gestationalWeeks}
        onChangeText={setGestationalWeeks}
        placeholder="40"
      />

      <View className="gap-2">
        <Text className="text-sm font-medium text-muted">{t("postpartum.firstChild")}</Text>
        <YesNoPills value={firstChild} onChange={setFirstChild} yesLabel={t("postpartum.yes")} noLabel={t("postpartum.no")} />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-muted">{t("postpartum.babySex")}</Text>
        <View className="flex-row gap-2">
          <Pill selected={babySex === "boy"} label={t("postpartum.babyBoy")} onPress={() => setBabySex("boy")} />
          <Pill selected={babySex === "girl"} label={t("postpartum.babyGirl")} onPress={() => setBabySex("girl")} />
          <Pill selected={babySex === "twins"} label={t("postpartum.babyTwins")} onPress={() => setBabySex("twins")} />
        </View>
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-muted">{t("postpartum.breastfeeding")}</Text>
        <YesNoPills value={breastfeeding} onChange={setBreastfeeding} yesLabel={t("postpartum.yes")} noLabel={t("postpartum.no")} />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-muted">{t("postpartum.complications")}</Text>
        <TextInput
          value={complications}
          onChangeText={setComplications}
          multiline
          numberOfLines={3}
          placeholderTextColor="#6B6B76"
          className="min-h-20 rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-base text-foreground"
        />
      </View>

      <Button label={t("common.save")} onPress={handleSaveProfile} loading={savingProfile} />
    </Card>
  );
}

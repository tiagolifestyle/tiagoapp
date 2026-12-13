import { useEffect, useState } from "react";
import { View, Text, Pressable, Modal, TextInput, Image, ActivityIndicator, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cleanBarcode, isValidBarcode, pickFoodName, type FoodGroup, type ScannedFood } from "@tiagolifestyle/shared";
import { BarcodeCamera } from "@/components/BarcodeCamera";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { lookupBarcode } from "@/lib/openFoodFacts";

const GOLD = "#C9A227";
const OK_COLOR = "#3FAE6E";
const WARN_COLOR = "#D9A441";
const RED_LINE = "#E8384F";

export const GROUP_EMOJI: Record<FoodGroup, string> = {
  protein: "🍗",
  carb: "🍚",
  vegetable: "🥦",
  fruit: "🍎",
  dairy: "🥛",
  fat: "🫒",
  other: "🍯",
};

type Mode = "camera" | "manual" | "loading" | "found" | "not_found" | "no_values" | "error";

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (food: ScannedFood) => void;
  onSearchList: () => void;
}

function formatValue(value: number, locale: string) {
  return value.toLocaleString(locale === "en" ? "en-GB" : locale === "es" ? "es-ES" : "pt-PT", { maximumFractionDigits: 1 });
}

const CORNERS = {
  tl: { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: 20 },
  tr: { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: 20 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: 20 },
  br: { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: 20 },
} as const;

function Corner({ position }: { position: keyof typeof CORNERS }) {
  return <View style={[{ position: "absolute", width: 42, height: 42, borderColor: GOLD }, CORNERS[position]]} />;
}

// "Ler código de barras": câmara → Open Food Facts → "Produto encontrado" → entra no prato do cliente.
export function BarcodeScannerModal({ visible, onClose, onAdd, onSearchList }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState<Mode>("camera");
  const [cameraError, setCameraError] = useState(false);
  const [code, setCode] = useState("");
  const [manualText, setManualText] = useState("");
  const [manualInvalid, setManualInvalid] = useState(false);
  const [product, setProduct] = useState<ScannedFood | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setMode("camera");
    setCameraError(false);
    setCode("");
    setManualText("");
    setManualInvalid(false);
    setProduct(null);
  }, [visible]);

  async function search(value: string) {
    setCode(value);
    setMode("loading");
    const result = await lookupBarcode(value, t("dishBuilder.scanUnnamed", { code: value }));
    if (result.status === "ok") {
      setProduct(result.food);
      setImageFailed(false);
      setMode("found");
    } else {
      setMode(result.status);
    }
  }

  function submitManual() {
    const value = cleanBarcode(manualText);
    if (!isValidBarcode(value)) {
      setManualInvalid(true);
      return;
    }
    setManualInvalid(false);
    search(value);
  }

  const boxWidth = Math.min(width - 100, 320);
  const sheetOpen = mode === "found" || mode === "loading";
  const cardOpen = mode === "not_found" || mode === "no_values" || mode === "error";

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1" style={[THEME_VARS[theme], { backgroundColor: "#18181C" }]}>
        <BarcodeCamera active={visible && mode === "camera"} onDetected={search} onError={() => setCameraError(true)} />

        {/* Barra de cima */}
        <View className="absolute left-5 right-5 flex-row items-center justify-between" style={{ top: insets.top + 20 }}>
          <Pressable
            onPress={onClose}
            accessibilityLabel={t("common.back")}
            className="h-10 w-10 items-center justify-center rounded-full active:opacity-70"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >
            <Ionicons name="close" size={20} color="#FFFFFF" />
          </Pressable>
          <Text className="text-base font-bold" style={{ color: "#FFFFFF" }}>
            {t("dishBuilder.scanTitle")}
          </Text>
          <View className="h-10 w-10" />
        </View>

        {/* Moldura dourada + texto */}
        {mode === "camera" ? (
          <View className="absolute left-0 right-0 items-center" style={{ top: "33%" }} pointerEvents="none">
            <View style={{ width: boxWidth, height: 190 }}>
              <Corner position="tl" />
              <Corner position="tr" />
              <Corner position="bl" />
              <Corner position="br" />
              {!cameraError ? (
                <View
                  style={{
                    position: "absolute",
                    left: 24,
                    right: 24,
                    top: 94,
                    height: 2,
                    backgroundColor: RED_LINE,
                    shadowColor: RED_LINE,
                    shadowOpacity: 1,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 0 },
                  }}
                />
              ) : null}
            </View>
            <View className="mt-8 items-center px-8">
              {cameraError ? (
                <Text className="text-center text-[15px] leading-6" style={{ color: "#FFFFFF" }}>
                  {t("dishBuilder.scanNoCamera")}
                </Text>
              ) : (
                <>
                  <Text className="text-center text-base font-semibold" style={{ color: "#FFFFFF" }}>
                    {t("dishBuilder.scanHint")}
                  </Text>
                  <Text className="mt-1.5 text-center text-[13px]" style={{ color: "#C8C8CF" }}>
                    {t("dishBuilder.scanHintSub")}
                  </Text>
                </>
              )}
            </View>
          </View>
        ) : null}

        {mode === "camera" ? (
          <Pressable
            onPress={() => setMode("manual")}
            className="absolute h-12 flex-row items-center justify-center gap-2 rounded-[14px] border active:opacity-80"
            style={{ left: 60, right: 60, bottom: insets.bottom + 60, borderColor: "rgba(255,255,255,0.35)", backgroundColor: "rgba(0,0,0,0.35)" }}
          >
            <Ionicons name="keypad-outline" size={18} color="#FFFFFF" />
            <Text className="text-sm font-semibold" style={{ color: "#FFFFFF" }}>
              {t("dishBuilder.scanManual")}
            </Text>
          </Pressable>
        ) : null}

        {/* Escrever o código à mão (em cima, para o teclado não o tapar) */}
        {mode === "manual" ? (
          <View className="absolute left-5 right-5 gap-3 rounded-3xl border border-border bg-surface p-5" style={{ top: insets.top + 80 }}>
            <Text className="text-base font-bold text-foreground">{t("dishBuilder.scanManual")}</Text>
            <TextInput
              value={manualText}
              onChangeText={(text) => {
                setManualText(cleanBarcode(text));
                setManualInvalid(false);
              }}
              onSubmitEditing={submitManual}
              placeholder={t("dishBuilder.scanManualPlaceholder")}
              placeholderTextColor="#6B6B76"
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={14}
              autoFocus
              className="h-12 rounded-2xl border border-border bg-surface-elevated px-3.5 text-lg tracking-widest text-foreground"
              style={{ outlineStyle: "none" } as object}
            />
            {manualInvalid ? <Text className="text-sm text-danger">{t("dishBuilder.scanInvalid")}</Text> : null}
            <Pressable
              onPress={submitManual}
              disabled={manualText.length < 8}
              className={`h-12 items-center justify-center rounded-2xl bg-accent active:opacity-80 ${manualText.length < 8 ? "opacity-40" : ""}`}
            >
              <Text className="text-base font-extrabold" style={{ color: "#0B0B0F" }}>
                {t("dishBuilder.scanSearch")}
              </Text>
            </Pressable>
            <Pressable onPress={() => setMode("camera")} className="items-center py-1 active:opacity-70">
              <Text className="text-sm text-muted">{t("dishBuilder.scanBackToCamera")}</Text>
            </Pressable>
          </View>
        ) : null}

        {sheetOpen || cardOpen ? <View className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} /> : null}

        {/* Produto encontrado */}
        {sheetOpen ? (
          <View
            className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-border bg-surface px-5 pt-3.5"
            style={{ paddingBottom: insets.bottom + 26 }}
          >
            <View className="mb-3.5 h-[5px] w-10 self-center rounded-full bg-border" />
            {mode === "loading" || !product ? (
              <View className="items-center gap-3 py-8">
                <ActivityIndicator color={GOLD} />
                <Text className="text-sm text-muted">{t("dishBuilder.scanLoading")}</Text>
              </View>
            ) : (
              <>
                <Text className="text-xs font-bold" style={{ color: OK_COLOR }}>
                  {t("dishBuilder.scanFound")}
                </Text>
                <View className="mt-2.5 flex-row items-center gap-3.5">
                  <View className="h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-[14px]" style={{ backgroundColor: "#EAEAEA" }}>
                    {product.image_url && !imageFailed ? (
                      <Image
                        source={{ uri: product.image_url }}
                        style={{ width: 72, height: 72 }}
                        resizeMode="contain"
                        onError={() => setImageFailed(true)}
                      />
                    ) : (
                      <Text style={{ fontSize: 30 }}>{GROUP_EMOJI[product.food_group]}</Text>
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-[17px] font-bold leading-6 text-foreground" numberOfLines={3}>
                      {pickFoodName(product, locale)}
                    </Text>
                    <Text className="mt-0.5 text-[13px] text-muted" numberOfLines={1}>
                      {product.brand ? `${product.brand} · ` : ""}
                      {code}
                    </Text>
                  </View>
                </View>
                <View className="mt-3.5 flex-row gap-2">
                  {[
                    { value: product.kcal, unit: "", label: "kcal" },
                    { value: product.protein_g, unit: "g", label: t("nutrition.protein") },
                    { value: product.carbs_g, unit: "g", label: t("nutrition.carbs") },
                    { value: product.fat_g, unit: "g", label: t("nutrition.fat") },
                  ].map((tile) => (
                    <View key={tile.label} className="flex-1 items-center rounded-[14px] bg-surface-elevated px-1 py-2.5">
                      <Text className="text-base font-extrabold text-foreground">
                        {formatValue(tile.value, locale)}
                        {tile.unit}
                      </Text>
                      <Text className="text-[10px] text-muted" numberOfLines={1}>
                        {tile.label}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text className="mt-1.5 text-center text-[11px] text-muted">{t("dishBuilder.scanPer100", { unit: product.unit })}</Text>
                <View className="mt-3 flex-row flex-wrap items-center gap-2">
                  <Text className="text-[13px] text-muted">{t("dishBuilder.scanType")}</Text>
                  <View className="rounded-full border border-accent bg-surface-elevated px-2.5 py-1">
                    <Text className="text-[13px] font-bold text-accent">{t(`dishBuilder.group_${product.food_group}`)}</Text>
                  </View>
                  <Text className="text-xs text-muted">{t("dishBuilder.scanTypeAuto")}</Text>
                </View>
                <View className="mt-3 rounded-xl border px-3 py-2.5" style={{ borderColor: `${WARN_COLOR}80`, backgroundColor: `${WARN_COLOR}14` }}>
                  <Text className="text-xs leading-[18px] text-foreground">{t("dishBuilder.scanCheck")}</Text>
                </View>
                <Pressable onPress={() => onAdd(product)} className="mt-3.5 h-[52px] items-center justify-center rounded-2xl bg-accent active:opacity-80">
                  <Text className="text-base font-extrabold" style={{ color: "#0B0B0F" }}>
                    {t("dishBuilder.scanAdd")}
                  </Text>
                </Pressable>
                <Pressable onPress={() => setMode("camera")} className="mt-2.5 items-center py-1 active:opacity-70">
                  <Text className="text-sm text-muted">{t("common.cancel")}</Text>
                </Pressable>
              </>
            )}
          </View>
        ) : null}

        {/* Não encontrado / sem valores / sem internet */}
        {cardOpen ? (
          <View className="absolute left-5 right-5 items-center rounded-[20px] border border-border bg-surface p-5" style={{ top: "34%" }}>
            <Text style={{ fontSize: 28 }}>{mode === "error" ? "📶" : "🔍"}</Text>
            <Text className="mt-1.5 text-base font-bold text-foreground">
              {t(mode === "error" ? "dishBuilder.scanErrorTitle" : mode === "no_values" ? "dishBuilder.scanNoValuesTitle" : "dishBuilder.scanNotFoundTitle")}
            </Text>
            <Text className="mt-1.5 text-center text-[13px] leading-5 text-muted">
              {t(mode === "error" ? "dishBuilder.scanErrorText" : mode === "no_values" ? "dishBuilder.scanNoValuesText" : "dishBuilder.scanNotFoundText")}
            </Text>
            <Pressable
              onPress={mode === "error" ? () => search(code) : onSearchList}
              className="mt-3 h-11 w-full items-center justify-center rounded-[14px] border border-accent active:opacity-70"
            >
              <Text className="text-sm font-bold text-accent">{t(mode === "error" ? "dishBuilder.scanRetry" : "dishBuilder.scanSearchList")}</Text>
            </Pressable>
            <Pressable onPress={() => setMode("camera")} className="mt-2.5 items-center py-1 active:opacity-70">
              <Text className="text-sm text-muted">{t("dishBuilder.scanAgain")}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

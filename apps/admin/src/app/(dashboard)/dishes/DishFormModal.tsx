"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Food, SpecialDish, SpecialDishCategory, SpecialDishItem } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { DishPortionEditor, portionTotals, rowFromItem, rowsToItems, type PortionRow } from "./DishPortionEditor";

export const DISH_CATEGORY_LABELS: Record<SpecialDishCategory, string> = {
  breakfast: "Pequeno-almoço",
  lunch_dinner: "Almoço / Jantar",
  snack: "Lanche",
  dessert: "Sobremesa",
};

type Lang = "pt" | "es" | "en";

const LANGS: { key: Lang; label: string }[] = [
  { key: "pt", label: "Português" },
  { key: "es", label: "Español" },
  { key: "en", label: "English" },
];

interface LocalizedTexts {
  name: string;
  ingredients: string;
  preparation: string;
  notes: string;
  spices: string;
  preparation_single: string;
}

function initialTexts(dish: SpecialDish | null, lang: Lang): LocalizedTexts {
  return {
    name: dish?.[`name_${lang}`] ?? "",
    ingredients: dish?.[`ingredients_${lang}`] ?? "",
    preparation: dish?.[`preparation_${lang}`] ?? "",
    notes: dish?.[`notes_${lang}`] ?? "",
    spices: dish?.[`spices_${lang}`] ?? "",
    preparation_single: dish?.[`preparation_single_${lang}`] ?? "",
  };
}

// Porções da receita para a família (ex.: "6, 8"): 1 a 4 números inteiros maiores que 1, do menor para o maior.
function parseServings(value: string): number[] | null {
  const parts = value.split(/[\s,;/]+/).filter(Boolean);
  const numbers = parts.map((part) => Number(part));
  if (numbers.length === 0 || numbers.some((n) => !Number.isInteger(n) || n < 2 || n > 50)) return null;
  const unique = [...new Set(numbers)].sort((a, b) => a - b);
  return unique.length <= 4 ? unique : null;
}

function parseOptionalNumber(value: string) {
  const trimmed = value.trim().replace(",", ".");
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
}

interface DishFormModalProps {
  dish: SpecialDish | null;
  onClose: () => void;
  onSaved: (dish: SpecialDish) => void;
}

export function DishFormModal({ dish, onClose, onSaved }: DishFormModalProps) {
  const [category, setCategory] = useState<SpecialDishCategory>(dish?.category ?? "lunch_dinner");
  const [texts, setTexts] = useState<Record<Lang, LocalizedTexts>>({
    pt: initialTexts(dish, "pt"),
    es: initialTexts(dish, "es"),
    en: initialTexts(dish, "en"),
  });
  const [imageUrl, setImageUrl] = useState(dish?.image_url ?? "");
  const [calories, setCalories] = useState(dish?.calories?.toString() ?? "");
  const [protein, setProtein] = useState(dish?.protein_g?.toString() ?? "");
  const [carbs, setCarbs] = useState(dish?.carbs_g?.toString() ?? "");
  const [fat, setFat] = useState(dish?.fat_g?.toString() ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Ingredientes de 1 porção (ligados à lista de Alimentos).
  const [foods, setFoods] = useState<Food[]>([]);
  const [rows, setRows] = useState<PortionRow[]>([]);
  const [rowsLoaded, setRowsLoaded] = useState(false);
  // Receita para a família (sobremesas grandes): ingredientes da receita inteira e porções (ex.: 1/6 ou 1/8).
  const [familyRecipe, setFamilyRecipe] = useState((dish?.servings?.length ?? 0) > 0);
  const [servingsText, setServingsText] = useState(dish?.servings?.length ? dish.servings.join(", ") : "6, 8");

  useEffect(() => {
    let active = true;
    const supabase = createBrowserSupabaseClient();
    const foodsQuery = supabase.from("foods").select("*").order("name_pt", { ascending: true });
    const itemsQuery = dish
      ? supabase.from("special_dish_items").select("*").eq("dish_id", dish.id).order("order_index", { ascending: true })
      : Promise.resolve({ data: [], error: null });
    Promise.all([foodsQuery, itemsQuery]).then(([foodsResult, itemsResult]) => {
      if (!active) return;
      setFoods((foodsResult.data ?? []) as Food[]);
      if (itemsResult.error) {
        setError(itemsResult.error.message);
        return;
      }
      setRows(((itemsResult.data ?? []) as SpecialDishItem[]).map(rowFromItem));
      setRowsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [dish]);

  const isFamily = category === "dessert" && familyRecipe;
  const servings = isFamily ? parseServings(servingsText) : null;
  const familyServings = servings ? servings[servings.length - 1] : null;

  // Com ingredientes, as calorias e macros do prato são calculadas sozinhas.
  // Receita para a família: a receita inteira a dividir pela porção mais pequena.
  const computed = isFamily ? (familyServings != null ? portionTotals(rows, foods, familyServings) : null) : portionTotals(rows, foods);

  function updateText(lang: Lang, field: keyof LocalizedTexts, value: string) {
    setTexts((prev) => ({ ...prev, [lang]: { ...prev[lang], [field]: value } }));
  }

  async function handleUploadImage(file: File) {
    setUploading(true);
    setError(null);
    const supabase = createBrowserSupabaseClient();
    const safeName = file.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `dishes/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("exercise-media").upload(path, file);
    if (uploadError) {
      setError(uploadError.message);
    } else {
      const { data } = supabase.storage.from("exercise-media").getPublicUrl(path);
      setImageUrl(data.publicUrl);
    }
    setUploading(false);
  }

  async function handleSave() {
    if (isFamily && !servings) {
      setError("Porções: escreve de 1 a 4 números maiores que 1 (ex.: 6, 8).");
      return;
    }
    // Na receita para a família a app não ajusta os gramas: a porção é fixa.
    const portion = rowsToItems(isFamily ? rows.map((row) => ({ ...row, adjustable: false })) : rows);
    if (portion.error) {
      setError(portion.error);
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createBrowserSupabaseClient();
    const caloriesValue = parseOptionalNumber(calories);

    const payload = {
      category,
      image_url: imageUrl || null,
      servings: isFamily ? servings : null,
      ...(computed
        ? { calories: computed.kcal, protein_g: computed.protein, carbs_g: computed.carbs, fat_g: computed.fat }
        : {
            calories: caloriesValue == null ? null : Math.round(caloriesValue),
            protein_g: parseOptionalNumber(protein),
            carbs_g: parseOptionalNumber(carbs),
            fat_g: parseOptionalNumber(fat),
          }),
      ...Object.fromEntries(
        LANGS.flatMap(({ key }) => [
          [`name_${key}`, texts[key].name.trim()],
          [`ingredients_${key}`, texts[key].ingredients.trim() || null],
          [`preparation_${key}`, texts[key].preparation.trim() || null],
          [`notes_${key}`, texts[key].notes.trim() || null],
          [`spices_${key}`, texts[key].spices.trim() || null],
          [`preparation_single_${key}`, texts[key].preparation_single.trim() || null],
        ])
      ),
    };

    const query = dish
      ? supabase.from("special_dishes").update(payload).eq("id", dish.id).select().single()
      : supabase.from("special_dishes").insert(payload).select().single();

    const { data, error: saveError } = await query;
    if (saveError || !data) {
      setSaving(false);
      setError(saveError?.message ?? "Erro ao guardar.");
      return;
    }
    const saved = data as SpecialDish;
    // Os ingredientes de 1 porção são substituídos pelos da tabela.
    const { error: deleteError } = await supabase.from("special_dish_items").delete().eq("dish_id", saved.id);
    if (deleteError) {
      setSaving(false);
      setError(deleteError.message);
      return;
    }
    if (portion.items.length > 0) {
      const { error: insertError } = await supabase
        .from("special_dish_items")
        .insert(portion.items.map((item) => ({ ...item, dish_id: saved.id })));
      if (insertError) {
        setSaving(false);
        setError(insertError.message);
        return;
      }
    }
    setSaving(false);
    onSaved(saved);
  }

  const canSave = LANGS.every(({ key }) => texts[key].name.trim()) && !uploading && rowsLoaded;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-surface p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{dish ? "Editar prato" : "Novo prato"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Foto do prato">
            <div className="flex items-center gap-3">
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0])}
                className="text-sm text-muted"
              />
              {uploading && <span className="text-xs text-muted">A carregar…</span>}
            </div>
          </Field>

          <Field label="Categoria">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SpecialDishCategory)}
              className={inputClass}
            >
              {(Object.keys(DISH_CATEGORY_LABELS) as SpecialDishCategory[]).map((key) => (
                <option key={key} value={key}>
                  {DISH_CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </Field>

          {category === "dessert" ? (
            <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={familyRecipe} onChange={(e) => setFamilyRecipe(e.target.checked)} />
                Receita para a família (sobremesa)
              </label>
              <p className="text-xs leading-5 text-muted">
                Para doces grandes: escreves os ingredientes da receita inteira e o cliente escolhe a sua porção da travessa. A sobremesa junta-se a
                uma refeição dele (não a troca).
              </p>
              {familyRecipe ? (
                <Field label="Porções da travessa (ex.: 6, 8)">
                  <input value={servingsText} onChange={(e) => setServingsText(e.target.value)} className={inputClass} />
                </Field>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Calorias">
              <input
                inputMode="numeric"
                value={computed ? String(computed.kcal) : calories}
                onChange={(e) => setCalories(e.target.value)}
                disabled={computed != null}
                className={`${inputClass} disabled:opacity-60`}
              />
            </Field>
            <Field label="Proteína (g)">
              <input
                inputMode="decimal"
                value={computed ? String(computed.protein) : protein}
                onChange={(e) => setProtein(e.target.value)}
                disabled={computed != null}
                className={`${inputClass} disabled:opacity-60`}
              />
            </Field>
            <Field label="Hidratos (g)">
              <input
                inputMode="decimal"
                value={computed ? String(computed.carbs) : carbs}
                onChange={(e) => setCarbs(e.target.value)}
                disabled={computed != null}
                className={`${inputClass} disabled:opacity-60`}
              />
            </Field>
            <Field label="Gordura (g)">
              <input
                inputMode="decimal"
                value={computed ? String(computed.fat) : fat}
                onChange={(e) => setFat(e.target.value)}
                disabled={computed != null}
                className={`${inputClass} disabled:opacity-60`}
              />
            </Field>
          </div>
          {computed ? (
            <p className="-mt-2 text-xs text-muted">
              {isFamily && familyServings != null
                ? `Calculadas sozinhas: receita inteira ÷ ${familyServings} porções (a porção mais pequena).`
                : "Calculadas sozinhas a partir dos ingredientes de 1 porção."}
            </p>
          ) : null}

          {rowsLoaded ? (
            <DishPortionEditor rows={rows} foods={foods} onChange={setRows} familyServings={isFamily ? familyServings : null} />
          ) : (
            <p className="text-xs text-muted">A carregar os ingredientes…</p>
          )}

          {LANGS.map(({ key, label }) => (
            <div key={key} className="flex flex-col gap-3 rounded-xl border border-border p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">{label}</p>
              <Field label="Nome do prato">
                <input value={texts[key].name} onChange={(e) => updateText(key, "name", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Ingredientes (um por linha, ex: Peito de frango - 150 g)">
                <textarea
                  rows={5}
                  value={texts[key].ingredients}
                  onChange={(e) => updateText(key, "ingredients", e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Modo de preparação (opcional)">
                <textarea
                  rows={4}
                  value={texts[key].preparation}
                  onChange={(e) => updateText(key, "preparation", e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Temperos de 1 porção (opcional, não contam para as calorias, ex: 1 dente de alho · manjericão)">
                <input value={texts[key].spices} onChange={(e) => updateText(key, "spices", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Modo de preparação para 1 pessoa (opcional; com ingredientes de 1 porção, é este que o cliente vê)">
                <textarea
                  rows={4}
                  value={texts[key].preparation_single}
                  onChange={(e) => updateText(key, "preparation_single", e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Observação (opcional, ex: não apto para pós-parto ou intolerância à lactose)">
                <textarea
                  rows={2}
                  value={texts[key].notes}
                  onChange={(e) => updateText(key, "notes", e.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
          ))}

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            onClick={handleSave}
            disabled={saving || !canSave}
            className="mt-2 rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "A guardar…" : "Guardar prato"}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted">{label}</label>
      {children}
    </div>
  );
}

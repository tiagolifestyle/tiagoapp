"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { FOOD_GROUPS, type Food, type FoodGroup } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export const GROUP_LABELS: Record<FoodGroup, string> = {
  protein: "Proteína",
  carb: "Hidratos",
  vegetable: "Legumes",
  fruit: "Fruta",
  dairy: "Lacticínios",
  fat: "Gordura",
  other: "Outros",
};

// Limites de porção sugeridos para cada tipo (o coach pode mudar).
const GROUP_DEFAULTS: Record<FoodGroup, { min: number; max: number; typical: number; step: number }> = {
  protein: { min: 50, max: 250, typical: 120, step: 5 },
  carb: { min: 30, max: 200, typical: 80, step: 5 },
  vegetable: { min: 50, max: 300, typical: 150, step: 10 },
  fruit: { min: 50, max: 300, typical: 120, step: 10 },
  dairy: { min: 60, max: 300, typical: 125, step: 5 },
  fat: { min: 0, max: 20, typical: 8, step: 1 },
  other: { min: 0, max: 100, typical: 30, step: 5 },
};

interface FoodFormModalProps {
  food: Food | null;
  nextOrderIndex: number;
  onClose: () => void;
  onSaved: (food: Food) => void;
}

const toText = (value: number | null | undefined) => (value == null ? "" : String(Number(value)));
const toNumber = (value: string) => Number(value.replace(",", "."));

export function FoodFormModal({ food, nextOrderIndex, onClose, onSaved }: FoodFormModalProps) {
  const [namePt, setNamePt] = useState(food?.name_pt ?? "");
  const [nameEs, setNameEs] = useState(food?.name_es ?? "");
  const [nameEn, setNameEn] = useState(food?.name_en ?? "");
  const [group, setGroup] = useState<FoodGroup>(food?.food_group ?? "protein");
  const [unit, setUnit] = useState<"g" | "ml">(food?.unit ?? "g");
  const [kcal, setKcal] = useState(toText(food?.kcal));
  const [protein, setProtein] = useState(toText(food?.protein_g));
  const [carbs, setCarbs] = useState(toText(food?.carbs_g));
  const [fat, setFat] = useState(toText(food?.fat_g));
  const [cookedFactor, setCookedFactor] = useState(toText(food?.cooked_factor));
  const [isCooked, setIsCooked] = useState(food?.is_cooked ?? false);
  const [minG, setMinG] = useState(toText(food?.min_g ?? GROUP_DEFAULTS.protein.min));
  const [maxG, setMaxG] = useState(toText(food?.max_g ?? GROUP_DEFAULTS.protein.max));
  const [typicalG, setTypicalG] = useState(toText(food?.typical_g ?? GROUP_DEFAULTS.protein.typical));
  const [stepG, setStepG] = useState(toText(food?.step_g ?? GROUP_DEFAULTS.protein.step));
  const [active, setActive] = useState(food?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changeGroup(next: FoodGroup) {
    setGroup(next);
    // Num alimento novo, os limites de porção acompanham o tipo escolhido.
    if (!food) {
      const defaults = GROUP_DEFAULTS[next];
      setMinG(String(defaults.min));
      setMaxG(String(defaults.max));
      setTypicalG(String(defaults.typical));
      setStepG(String(defaults.step));
    }
  }

  const numbers = [kcal, protein, carbs, fat, minG, maxG, typicalG, stepG].map(toNumber);
  const numbersValid = [kcal, protein, carbs, fat, minG, maxG, typicalG, stepG].every((value) => value.trim() !== "") &&
    numbers.every((value) => Number.isFinite(value) && value >= 0);
  const factorValid = cookedFactor.trim() === "" || (Number.isFinite(toNumber(cookedFactor)) && toNumber(cookedFactor) > 0);
  const [k, p, c, f, lo, hi, typ, step] = numbers;
  const boundsValid = lo <= typ && typ <= hi && step > 0;
  const isValid = Boolean(namePt.trim()) && numbersValid && factorValid && boundsValid;
  const estimated = 4 * p + 4 * c + 9 * f;
  const kcalMismatch = numbersValid && Math.abs(estimated - k) > Math.max(12, 0.25 * k);

  async function handleSave() {
    setSaving(true);
    setError(null);
    const supabase = createBrowserSupabaseClient();
    const payload = {
      name_pt: namePt.trim(),
      name_es: nameEs.trim() || null,
      name_en: nameEn.trim() || null,
      food_group: group,
      unit,
      kcal: k,
      protein_g: p,
      carbs_g: c,
      fat_g: f,
      cooked_factor: cookedFactor.trim() ? toNumber(cookedFactor) : null,
      is_cooked: isCooked,
      min_g: Math.round(lo),
      max_g: Math.round(hi),
      typical_g: Math.round(typ),
      step_g: Math.max(1, Math.round(step)),
      active,
    };
    const query = food
      ? supabase.from("foods").update(payload).eq("id", food.id).select().single()
      : supabase
          .from("foods")
          .insert({ ...payload, order_index: nextOrderIndex })
          .select()
          .single();
    const { data, error: saveError } = await query;
    setSaving(false);
    if (saveError) setError(saveError.message);
    else if (data) onSaved(data as Food);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{food ? "Editar alimento" : "Novo alimento"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Nome em português">
            <input value={namePt} onChange={(e) => setNamePt(e.target.value)} placeholder="Ex: Peito de frango (cru)" className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Español (opcional)">
              <input value={nameEs} onChange={(e) => setNameEs(e.target.value)} placeholder="Ej: Pechuga de pollo (cruda)" className={inputClass} />
            </Field>
            <Field label="English (opcional)">
              <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="E.g. Chicken breast (raw)" className={inputClass} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Tipo">
              <select value={group} onChange={(e) => changeGroup(e.target.value as FoodGroup)} className={inputClass}>
                {FOOD_GROUPS.map((key) => (
                  <option key={key} value={key}>
                    {GROUP_LABELS[key]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Unidade">
              <select value={unit} onChange={(e) => setUnit(e.target.value as "g" | "ml")} className={inputClass}>
                <option value="g">gramas (g)</option>
                <option value="ml">mililitros (ml)</option>
              </select>
            </Field>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Valores por 100 {unit} (como se pesa)</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Calorias (kcal)">
                <input value={kcal} onChange={(e) => setKcal(e.target.value)} inputMode="decimal" className={inputClass} />
              </Field>
              <Field label="Proteína (g)">
                <input value={protein} onChange={(e) => setProtein(e.target.value)} inputMode="decimal" className={inputClass} />
              </Field>
              <Field label="Hidratos (g)">
                <input value={carbs} onChange={(e) => setCarbs(e.target.value)} inputMode="decimal" className={inputClass} />
              </Field>
              <Field label="Gordura (g)">
                <input value={fat} onChange={(e) => setFat(e.target.value)} inputMode="decimal" className={inputClass} />
              </Field>
            </div>
            {kcalMismatch && (
              <p className="text-xs text-warning">
                Atenção: as calorias não batem com a proteína, os hidratos e a gordura (dariam ≈{Math.round(estimated)} kcal).
                Confirma os valores no rótulo.
              </p>
            )}
          </div>

          <Field label="Cozinhado (opcional): quanto pesa depois de cozinhar, por cada 1 g em cru">
            <input value={cookedFactor} onChange={(e) => setCookedFactor(e.target.value)} placeholder="Ex: frango 0,75 · arroz 2,9 · massa 2,3" className={inputClass} />
            <span className="text-xs text-muted">Serve para mostrar ao cliente &quot;≈ X g cozinhado&quot;. Deixa vazio se não se aplica.</span>
          </Field>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
            <input type="checkbox" checked={isCooked} onChange={(e) => setIsCooked(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#C9A227]" />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">Pesa-se já cozinhado</span>
              <span className="text-xs text-muted">
                Para as versões &quot;(cozido)&quot; / &quot;(cozinhado)&quot;: os valores são por 100 g já cozinhado e o cliente vê &quot;≈ X g em cru&quot;.
              </span>
            </span>
          </label>

          <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Porções que a calculadora pode usar</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Mínimo">
                <input value={minG} onChange={(e) => setMinG(e.target.value)} inputMode="numeric" className={inputClass} />
              </Field>
              <Field label="Máximo">
                <input value={maxG} onChange={(e) => setMaxG(e.target.value)} inputMode="numeric" className={inputClass} />
              </Field>
              <Field label="Porção normal">
                <input value={typicalG} onChange={(e) => setTypicalG(e.target.value)} inputMode="numeric" className={inputClass} />
              </Field>
              <Field label="Arredondar a">
                <input value={stepG} onChange={(e) => setStepG(e.target.value)} inputMode="numeric" className={inputClass} />
              </Field>
            </div>
            {numbersValid && !boundsValid && (
              <p className="text-xs text-danger">O mínimo tem de ser ≤ porção normal ≤ máximo.</p>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#C9A227]" />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">Visível para os clientes</span>
              <span className="text-xs text-muted">Se desmarcares, deixa de aparecer na pesquisa do &quot;Criar o meu prato&quot;.</span>
            </span>
          </label>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            onClick={handleSave}
            disabled={saving || !isValid}
            className="mt-2 rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "A guardar…" : "Guardar alimento"}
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

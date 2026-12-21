"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  FOOD_GROUPS,
  recipePortion,
  servingFraction,
  specialDishPortion,
  type Food,
  type SpecialDishIngredient,
  type SpecialDishItem,
} from "@tiagolifestyle/shared";
import { GROUP_LABELS } from "../foods/FoodFormModal";

type Lang = "pt" | "es" | "en";
const LANGS: Lang[] = ["pt", "es", "en"];

// Uma linha da tabela "Ingredientes de 1 porção" (os números ficam em texto enquanto o coach escreve).
export interface PortionRow {
  key: string;
  food_id: string;
  grams: string;
  household: Record<Lang, string>;
  adjustable: boolean;
  min: string;
  max: string;
  alt: Record<Lang, string>;
}

let rowCounter = 0;
function newKey() {
  rowCounter += 1;
  return `row-${Date.now()}-${rowCounter}`;
}

export function emptyRow(): PortionRow {
  return {
    key: newKey(),
    food_id: "",
    grams: "",
    household: { pt: "", es: "", en: "" },
    adjustable: false,
    min: "",
    max: "",
    alt: { pt: "", es: "", en: "" },
  };
}

export function rowFromItem(item: SpecialDishItem): PortionRow {
  return {
    key: newKey(),
    food_id: item.food_id,
    grams: String(Number(item.grams)),
    household: { pt: item.household_pt ?? "", es: item.household_es ?? "", en: item.household_en ?? "" },
    adjustable: item.adjustable,
    min: item.min_g != null ? String(Number(item.min_g)) : "",
    max: item.max_g != null ? String(Number(item.max_g)) : "",
    alt: { pt: item.alt_group_pt ?? "", es: item.alt_group_es ?? "", en: item.alt_group_en ?? "" },
  };
}

function parseNumber(value: string) {
  const trimmed = value.trim().replace(",", ".");
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

// Linhas → dados para guardar (sem dish_id). Devolve um erro em português se faltar alguma coisa.
export function rowsToItems(rows: PortionRow[]): { items: Omit<SpecialDishItem, "id" | "dish_id" | "created_at" | "updated_at">[]; error: string | null } {
  const items: Omit<SpecialDishItem, "id" | "dish_id" | "created_at" | "updated_at">[] = [];
  for (const [index, row] of rows.entries()) {
    const line = `Ingrediente ${index + 1}`;
    if (!row.food_id) return { items: [], error: `${line}: escolhe o alimento.` };
    const grams = parseNumber(row.grams);
    if (grams == null || grams <= 0) return { items: [], error: `${line}: escreve os gramas.` };
    const min = row.adjustable ? parseNumber(row.min) : null;
    const max = row.adjustable ? parseNumber(row.max) : null;
    if (min != null && min > grams) return { items: [], error: `${line}: o mínimo não pode ser maior do que os gramas.` };
    if (max != null && max < grams) return { items: [], error: `${line}: o máximo não pode ser menor do que os gramas.` };
    items.push({
      food_id: row.food_id,
      grams,
      household_pt: row.household.pt.trim() || null,
      household_es: row.household.es.trim() || null,
      household_en: row.household.en.trim() || null,
      adjustable: row.adjustable,
      min_g: min,
      max_g: max,
      alt_group_pt: row.alt.pt.trim() || null,
      alt_group_es: row.alt.es.trim() || null,
      alt_group_en: row.alt.en.trim() || null,
      order_index: index,
    });
  }
  return { items, error: null };
}

// Calorias e macros de 1 porção (com a 1.ª opção de cada alternativa), ou null se ainda faltar algo.
// Receita para a família: os ingredientes são da receita inteira e a porção é a mais pequena (receita ÷ porções).
export function portionTotals(rows: PortionRow[], foods: Food[], familyServings: number | null = null) {
  const { items, error } = rowsToItems(rows);
  if (error || items.length === 0) return null;
  const byId = new Map(foods.map((food) => [food.id, food]));
  const ingredients = items.map((item, index) => ({
    ...item,
    id: `tmp-${index}`,
    dish_id: "",
    created_at: "",
    updated_at: "",
    food: byId.get(item.food_id)!,
  })) as SpecialDishIngredient[];
  if (ingredients.some((item) => !item.food)) return null;
  if (familyServings != null) return recipePortion(ingredients, familyServings);
  return specialDishPortion(ingredients).totals;
}

const smallInput =
  "rounded-lg border border-border bg-surface-elevated px-2 py-1.5 text-xs text-foreground outline-none focus:border-accent";

interface DishPortionEditorProps {
  rows: PortionRow[];
  foods: Food[];
  onChange: (rows: PortionRow[]) => void;
  // Receita para a família: número de porções da porção mais pequena (ex.: 8). Sem isto, é 1 porção.
  familyServings?: number | null;
}

export function DishPortionEditor({ rows, foods, onChange, familyServings = null }: DishPortionEditorProps) {
  const sortedFoods = [...foods].sort((a, b) => a.name_pt.localeCompare(b.name_pt, "pt"));
  const family = familyServings != null;
  const totals = portionTotals(rows, foods, familyServings);

  function update(key: string, patch: Partial<PortionRow>) {
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function move(index: number, delta: number) {
    const next = [...rows];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          {family ? "Ingredientes da receita inteira" : "Ingredientes de 1 porção"}
        </p>
        {family ? (
          <p className="mt-1 text-xs leading-5 text-muted">
            Escolhidos da lista de Alimentos. Escreve as quantidades da receita inteira (a travessa toda). A app divide pelas porções e o
            cliente junta a sua porção a uma refeição. Ingredientes com a mesma alternativa (ex.: Adoçante) são opções: o cliente escolhe uma.
          </p>
        ) : (
          <p className="mt-1 text-xs leading-5 text-muted">
            Escolhidos da lista de Alimentos. Com ingredientes, o cliente pode pôr o prato no plano dele e a app ajusta os gramas. As calorias e
            macros do prato passam a ser calculadas sozinhas. Só mudam os ingredientes marcados &quot;A app ajusta&quot;. Ingredientes com a mesma
            alternativa (ex.: Queijo) são opções: o cliente escolhe uma.
          </p>
        )}
      </div>

      {rows.map((row, index) => {
        const food = foods.find((item) => item.id === row.food_id);
        return (
          <div key={row.key} className="flex flex-col gap-2 rounded-xl border border-border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-5 text-xs font-semibold text-muted">{index + 1}.</span>
              <select
                value={row.food_id}
                onChange={(e) => update(row.key, { food_id: e.target.value })}
                className={`${smallInput} min-w-[200px] flex-1`}
                aria-label="Alimento"
              >
                <option value="">Escolhe o alimento…</option>
                {FOOD_GROUPS.map((group) => (
                  <optgroup key={group} label={GROUP_LABELS[group]}>
                    {sortedFoods
                      .filter((item) => item.food_group === group)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name_pt}
                          {item.active ? "" : " (escondido)"}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
              <div className="flex items-center gap-1">
                <input
                  inputMode="decimal"
                  value={row.grams}
                  onChange={(e) => update(row.key, { grams: e.target.value })}
                  className={`${smallInput} w-16 text-right`}
                  aria-label={family ? "Gramas (receita inteira)" : "Gramas (1 pessoa)"}
                />
                <span className="text-xs text-muted">{food?.unit ?? "g"}</span>
              </div>
              {family ? null : (
                <label className="flex items-center gap-1.5 text-xs text-foreground">
                  <input type="checkbox" checked={row.adjustable} onChange={(e) => update(row.key, { adjustable: e.target.checked })} />
                  A app ajusta
                </label>
              )}
              {row.adjustable && !family ? (
                <div className="flex items-center gap-1 text-xs text-muted">
                  <input
                    inputMode="decimal"
                    value={row.min}
                    onChange={(e) => update(row.key, { min: e.target.value })}
                    placeholder="mín"
                    className={`${smallInput} w-14 text-right`}
                    aria-label="Mínimo"
                  />
                  –
                  <input
                    inputMode="decimal"
                    value={row.max}
                    onChange={(e) => update(row.key, { max: e.target.value })}
                    placeholder="máx"
                    className={`${smallInput} w-14 text-right`}
                    aria-label="Máximo"
                  />
                  {food?.unit ?? "g"}
                </div>
              ) : null}
              <div className="ml-auto flex items-center gap-1 text-muted">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="p-1 hover:text-foreground disabled:opacity-30" aria-label="Subir">
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === rows.length - 1}
                  className="p-1 hover:text-foreground disabled:opacity-30"
                  aria-label="Descer"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(rows.filter((item) => item.key !== row.key))}
                  className="p-1 hover:text-danger"
                  aria-label="Tirar ingrediente"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted">Medida de casa (opcional, ex.: 2 c. chá)</span>
                <div className="grid grid-cols-3 gap-1">
                  {LANGS.map((lang) => (
                    <input
                      key={lang}
                      value={row.household[lang]}
                      onChange={(e) => update(row.key, { household: { ...row.household, [lang]: e.target.value } })}
                      placeholder={lang.toUpperCase()}
                      className={`${smallInput} w-full min-w-0`}
                      aria-label={`Medida de casa ${lang.toUpperCase()}`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted">Alternativa (opcional, ex.: Queijo)</span>
                <div className="grid grid-cols-3 gap-1">
                  {LANGS.map((lang) => (
                    <input
                      key={lang}
                      value={row.alt[lang]}
                      onChange={(e) => update(row.key, { alt: { ...row.alt, [lang]: e.target.value } })}
                      placeholder={lang.toUpperCase()}
                      className={`${smallInput} w-full min-w-0`}
                      aria-label={`Alternativa ${lang.toUpperCase()}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => onChange([...rows, emptyRow()])}
        className="flex items-center gap-2 self-start rounded-xl border border-dashed border-accent px-3 py-2 text-xs font-semibold text-accent hover:opacity-80"
      >
        <Plus size={14} />
        Juntar ingrediente
      </button>

      {totals ? (
        <p className="text-xs text-foreground">
          <span className="font-semibold">{family ? `1 porção (${servingFraction(familyServings)} da travessa):` : "1 porção:"}</span>{" "}
          {totals.kcal} kcal · P {totals.protein} g · HC {totals.carbs} g · G {totals.fat} g
          <span className="text-muted"> (com a 1.ª opção de cada alternativa)</span>
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Search, Info } from "lucide-react";
import { FOOD_GROUPS, videoSearchKey, type Food, type FoodGroup } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { FoodFormModal, GROUP_LABELS } from "./FoodFormModal";

const n = (value: number) => Number(value).toLocaleString("pt-PT", { maximumFractionDigits: 1 });

export function FoodsView({ initialFoods }: { initialFoods: Food[] }) {
  const [foods, setFoods] = useState(initialFoods);
  const [editing, setEditing] = useState<Food | null | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FoodGroup | "">("");

  const key = videoSearchKey(query);
  const visible = foods.filter(
    (food) =>
      (!group || food.food_group === group) &&
      (!key || [food.name_pt, food.name_es ?? "", food.name_en ?? ""].some((name) => videoSearchKey(name).includes(key)))
  );
  const nextOrderIndex = foods.reduce((max, food) => Math.max(max, food.order_index), -1) + 1;

  function upsert(saved: Food) {
    setFoods((prev) => (prev.some((food) => food.id === saved.id) ? prev.map((food) => (food.id === saved.id ? saved : food)) : [...prev, saved]));
  }

  async function toggleActive(food: Food) {
    const supabase = createBrowserSupabaseClient();
    const { data, error } = await supabase.from("foods").update({ active: !food.active }).eq("id", food.id).select().single();
    if (!error && data) upsert(data as Food);
  }

  async function handleDelete(food: Food) {
    if (!confirm(`Eliminar "${food.name_pt}"? Os pratos que os clientes já guardaram não mudam.`)) return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("foods").delete().eq("id", food.id);
    if (!error) setFoods((prev) => prev.filter((item) => item.id !== food.id));
    // Faz parte dos ingredientes de 1 porção de um Prato especial: não se pode eliminar.
    else if (error.code === "23503")
      alert(`"${food.name_pt}" faz parte de um Prato especial. Tira-o primeiro do prato, ou usa "Esconder".`);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Alimentos</h1>
          <p className="mt-1 text-sm text-muted">
            {foods.length} alimentos que os clientes podem escolher no &quot;Criar o meu prato&quot; (Plano alimentar).
          </p>
        </div>
        <button
          onClick={() => setEditing(null)}
          className="flex items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90"
        >
          <Plus size={16} />
          Novo alimento
        </button>
      </div>

      <div className="flex gap-3 rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
        <Info size={18} className="mt-0.5 shrink-0 text-accent" />
        <p>
          Valores por 100 g (ou 100 ml) tal como o alimento se pesa: carne, peixe, arroz, massa e batata em cru. A calculadora
          usa estes valores e os limites de porção para ajustar os gramas do prato às calorias e macros de cada refeição.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar alimento…"
            className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-9 pr-3 text-sm text-foreground outline-none focus:border-accent"
          />
        </div>
        <select
          value={group}
          onChange={(e) => setGroup(e.target.value as FoodGroup | "")}
          className="rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        >
          <option value="">Todos os tipos</option>
          {FOOD_GROUPS.map((key) => (
            <option key={key} value={key}>
              {GROUP_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        {visible.length === 0 && (
          <p className="rounded-2xl border border-border bg-surface p-5 text-center text-sm text-muted">Nenhum alimento encontrado.</p>
        )}
        {visible.map((food) => (
          <div
            key={food.id}
            className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-surface px-4 py-3 ${food.active ? "" : "opacity-60"}`}
          >
            <div className="min-w-[220px] flex-1">
              <p className="font-medium text-foreground">{food.name_pt}</p>
              <p className="mt-0.5 text-xs text-muted">
                ES: {food.name_es || "—"} · EN: {food.name_en || "—"}
              </p>
            </div>
            <span className="rounded-full bg-surface-elevated px-2.5 py-1 text-xs text-muted">{GROUP_LABELS[food.food_group]}</span>
            {food.is_cooked && <span className="rounded-full bg-surface-elevated px-2.5 py-1 text-xs text-accent">Cozinhado</span>}
            <span className="text-xs text-foreground">
              {n(food.kcal)} kcal · P {n(food.protein_g)} · HC {n(food.carbs_g)} · G {n(food.fat_g)}
              <span className="text-muted"> / 100 {food.unit}</span>
            </span>
            {!food.active && <span className="text-xs font-semibold text-warning">Escondido</span>}
            <div className="flex items-center gap-3 text-xs text-muted">
              <button
                onClick={() => toggleActive(food)}
                className="flex items-center gap-1 hover:text-foreground"
                title={food.active ? "Esconder dos clientes" : "Mostrar aos clientes"}
              >
                {food.active ? <Eye size={14} /> : <EyeOff size={14} />}
                {food.active ? "Visível" : "Escondido"}
              </button>
              <button onClick={() => setEditing(food)} className="flex items-center gap-1 hover:text-foreground">
                <Pencil size={14} /> Editar
              </button>
              <button onClick={() => handleDelete(food)} className="flex items-center gap-1 hover:text-danger">
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing !== undefined && (
        <FoodFormModal
          food={editing}
          nextOrderIndex={nextOrderIndex}
          onClose={() => setEditing(undefined)}
          onSaved={(saved) => {
            upsert(saved);
            setEditing(undefined);
          }}
        />
      )}
    </div>
  );
}

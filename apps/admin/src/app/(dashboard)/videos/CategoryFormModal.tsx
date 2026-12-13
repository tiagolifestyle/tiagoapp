"use client";

import { useState } from "react";
import { X, Check } from "lucide-react";
import { VIDEO_CATEGORY_COLORS, type VideoCategory } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { Field, inputClass } from "./VideoFormModal";

interface CategoryFormModalProps {
  category: VideoCategory | null;
  nextOrderIndex: number;
  onClose: () => void;
  onSaved: (category: VideoCategory) => void;
}

export function CategoryFormModal({ category, nextOrderIndex, onClose, onSaved }: CategoryFormModalProps) {
  const [namePt, setNamePt] = useState(category?.name_pt ?? "");
  const [nameEs, setNameEs] = useState(category?.name_es ?? "");
  const [nameEn, setNameEn] = useState(category?.name_en ?? "");
  const [color, setColor] = useState(category?.color ?? VIDEO_CATEGORY_COLORS[0].value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    const supabase = createBrowserSupabaseClient();
    const payload = {
      name_pt: namePt.trim(),
      name_es: nameEs.trim() || null,
      name_en: nameEn.trim() || null,
      color,
    };

    const query = category
      ? supabase.from("video_categories").update(payload).eq("id", category.id).select().single()
      : supabase
          .from("video_categories")
          .insert({ ...payload, order_index: nextOrderIndex })
          .select()
          .single();

    const { data, error: saveError } = await query;
    setSaving(false);
    if (saveError) setError(saveError.message);
    else if (data) onSaved(data as VideoCategory);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{category ? "Editar categoria" : "Nova categoria"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Português">
            <input value={namePt} onChange={(e) => setNamePt(e.target.value)} placeholder="Ex: Diástase" className={inputClass} />
          </Field>
          <Field label="Español (opcional)">
            <input value={nameEs} onChange={(e) => setNameEs(e.target.value)} placeholder="Ej: Diástasis" className={inputClass} />
          </Field>
          <Field label="English (opcional)">
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="E.g. Diastasis" className={inputClass} />
          </Field>

          <Field label="Cor">
            <div className="flex flex-wrap gap-2">
              {VIDEO_CATEGORY_COLORS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setColor(option.value)}
                  title={option.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2"
                  style={{ backgroundColor: option.value, borderColor: color === option.value ? "#F5F5F2" : "transparent" }}
                >
                  {color === option.value && <Check size={16} className="text-background" />}
                </button>
              ))}
            </div>
          </Field>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            onClick={handleSave}
            disabled={saving || !namePt.trim()}
            className="mt-2 rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "A guardar…" : "Guardar categoria"}
          </button>
        </div>
      </div>
    </div>
  );
}

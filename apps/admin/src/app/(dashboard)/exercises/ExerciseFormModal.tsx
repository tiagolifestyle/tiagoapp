"use client";

import { useEffect, useState } from "react";
import { X, Search } from "lucide-react";
import { videoSearchKey, type Exercise, type ExerciseDifficulty } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

const EXERCISE_CATEGORIES = ["Suelo Pélvico", "Diastasis", "Perder grasa", "Hipertrofia"];
const MUSCLE_GROUPS = [
  "Pecho",
  "Espalda",
  "Hombros",
  "Bíceps",
  "Tríceps",
  "Antebrazo",
  "Abdominales",
  "Cuádriceps",
  "Isquiotibiales",
  "Glúteos",
  "Gemelos",
  "Cuerpo completo",
];

interface ExerciseFormModalProps {
  exercise: Exercise | null;
  // Toda a biblioteca, para escolher as alternativas.
  allExercises: Exercise[];
  onClose: () => void;
  onSaved: (exercise: Exercise) => void;
}

export function ExerciseFormModal({ exercise, allExercises, onClose, onSaved }: ExerciseFormModalProps) {
  const [name, setName] = useState(exercise?.name ?? "");
  const [category, setCategory] = useState(exercise?.category ?? "");
  const [muscleGroup, setMuscleGroup] = useState(exercise?.muscle_group ?? "");
  const [equipment, setEquipment] = useState(exercise?.equipment ?? "");
  const [difficulty, setDifficulty] = useState<ExerciseDifficulty | "">(exercise?.difficulty ?? "");
  const [imageUrl, setImageUrl] = useState(exercise?.image_url ?? "");
  const [videoUrl, setVideoUrl] = useState(exercise?.video_url ?? "");
  const [instructions, setInstructions] = useState(exercise?.instructions ?? "");
  const [commonMistakes, setCommonMistakes] = useState(exercise?.common_mistakes ?? "");
  const [tips, setTips] = useState(exercise?.tips ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alternativeIds, setAlternativeIds] = useState<string[]>([]);
  const [savedAlternativeIds, setSavedAlternativeIds] = useState<string[]>([]);
  const [alternativeSearch, setAlternativeSearch] = useState("");
  const [alternativesError, setAlternativesError] = useState<string | null>(null);

  // Alternativas já guardadas deste exercício.
  useEffect(() => {
    if (!exercise) return;
    const supabase = createBrowserSupabaseClient();
    supabase
      .from("exercise_alternatives")
      .select("alternative_id, order_index")
      .eq("exercise_id", exercise.id)
      .order("order_index", { ascending: true })
      .then(({ data }) => {
        const ids = (data ?? []).map((row) => row.alternative_id as string);
        setAlternativeIds(ids);
        setSavedAlternativeIds(ids);
      });
  }, [exercise]);

  const exerciseById = new Map(allExercises.map((item) => [item.id, item]));
  const searchKey = videoSearchKey(alternativeSearch);
  const alternativeResults = searchKey
    ? allExercises
        .filter(
          (item) =>
            item.id !== exercise?.id && !alternativeIds.includes(item.id) && videoSearchKey(item.name).includes(searchKey)
        )
        .slice(0, 8)
    : [];

  // Grava as alternativas: tira as que foram removidas e guarda as escolhidas pela ordem em que aparecem.
  async function saveAlternatives(exerciseId: string): Promise<string | null> {
    const supabase = createBrowserSupabaseClient();
    const removed = savedAlternativeIds.filter((id) => !alternativeIds.includes(id));
    if (removed.length > 0) {
      const { error } = await supabase
        .from("exercise_alternatives")
        .delete()
        .eq("exercise_id", exerciseId)
        .in("alternative_id", removed);
      if (error) return error.message;
    }
    if (alternativeIds.length > 0) {
      const { error } = await supabase.from("exercise_alternatives").upsert(
        alternativeIds.map((alternativeId, index) => ({
          exercise_id: exerciseId,
          alternative_id: alternativeId,
          order_index: index,
        })),
        { onConflict: "exercise_id,alternative_id" }
      );
      if (error) return error.message;
    }
    return null;
  }

  async function handleUploadImage(file: File) {
    setUploading(true);
    const supabase = createBrowserSupabaseClient();
    const path = `${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("exercise-media").upload(path, file);
    if (!error) {
      const { data } = supabase.storage.from("exercise-media").getPublicUrl(path);
      setImageUrl(data.publicUrl);
    }
    setUploading(false);
  }

  async function handleSave() {
    setSaving(true);
    const supabase = createBrowserSupabaseClient();

    const payload = {
      name,
      category: category || null,
      muscle_group: muscleGroup || null,
      equipment: equipment || null,
      difficulty: difficulty || null,
      image_url: imageUrl || null,
      video_url: videoUrl || null,
      instructions: instructions || null,
      common_mistakes: commonMistakes || null,
      tips: tips || null,
    };

    const query = exercise
      ? supabase.from("exercises").update(payload).eq("id", exercise.id).select().single()
      : supabase.from("exercises").insert(payload).select().single();

    const { data, error } = await query;
    if (!error && data) {
      const alternativesFailed = await saveAlternatives((data as Exercise).id);
      setSaving(false);
      if (alternativesFailed) {
        setAlternativesError(`O exercício foi guardado, mas as alternativas não: ${alternativesFailed}`);
        return;
      }
      onSaved(data as Exercise);
      return;
    }
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{exercise ? "Editar exercício" : "Novo exercício"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Nome"><input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Categoria">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                <option value="">—</option>
                {EXERCISE_CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Grupo muscular">
              <select value={muscleGroup} onChange={(e) => setMuscleGroup(e.target.value)} className={inputClass}>
                <option value="">—</option>
                {MUSCLE_GROUPS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Equipamento"><input value={equipment} onChange={(e) => setEquipment(e.target.value)} className={inputClass} /></Field>
            <Field label="Dificuldade">
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as ExerciseDifficulty)} className={inputClass}>
                <option value="">—</option>
                <option value="iniciante">Iniciante</option>
                <option value="intermedio">Intermédio</option>
                <option value="avancado">Avançado</option>
              </select>
            </Field>
          </div>

          <Field label="Imagem/GIF">
            <div className="flex items-center gap-3">
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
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

          <Field label="URL do vídeo (opcional)"><input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className={inputClass} /></Field>
          <Field label="Instruções"><textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} className={inputClass} /></Field>
          <Field label="Erros comuns"><textarea rows={2} value={commonMistakes} onChange={(e) => setCommonMistakes(e.target.value)} className={inputClass} /></Field>
          <Field label="Dicas"><textarea rows={2} value={tips} onChange={(e) => setTips(e.target.value)} className={inputClass} /></Field>

          <Field label="Alternativas (aparecem em todos os planos e clientes)">
            {alternativeIds.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {alternativeIds.map((id) => (
                  <span
                    key={id}
                    className="flex items-center gap-1.5 rounded-full border border-accent-muted bg-surface-elevated px-3 py-1.5 text-sm text-foreground"
                  >
                    {exerciseById.get(id)?.name ?? "—"}
                    <button
                      type="button"
                      onClick={() => setAlternativeIds((prev) => prev.filter((item) => item !== id))}
                      className="text-muted hover:text-danger"
                      title="Tirar"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={alternativeSearch}
                onChange={(e) => setAlternativeSearch(e.target.value)}
                placeholder="Procurar exercício na biblioteca para adicionar…"
                className={`${inputClass} pl-9`}
              />
            </div>
            {alternativeResults.length > 0 && (
              <div className="flex flex-col overflow-hidden rounded-xl border border-border">
                {alternativeResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAlternativeIds((prev) => [...prev, item.id]);
                      setAlternativeSearch("");
                    }}
                    className="flex items-center gap-3 border-b border-border px-3 py-2 text-left text-sm text-foreground last:border-b-0 hover:bg-surface-elevated"
                  >
                    {item.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image_url} alt="" className="h-8 w-8 rounded-md object-cover" />
                    ) : (
                      <span className="h-8 w-8 rounded-md bg-surface-elevated" />
                    )}
                    {item.name}
                  </button>
                ))}
              </div>
            )}
            {searchKey && alternativeResults.length === 0 && (
              <span className="text-xs text-muted">Nenhum exercício encontrado com esse nome.</span>
            )}
            <span className="text-xs text-muted">
              Escolhe os exercícios da tua biblioteca que podem substituir este (ex.: se a máquina estiver ocupada).
            </span>
          </Field>

          {alternativesError && <p className="text-sm text-danger">{alternativesError}</p>}

          <button
            onClick={handleSave}
            disabled={saving || !name}
            className="mt-2 rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "A guardar…" : "Guardar exercício"}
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

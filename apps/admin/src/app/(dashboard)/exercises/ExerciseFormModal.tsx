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

// O espanhol é o texto original; o português e o inglês podem ficar vazios.
const LANGUAGES = [
  { key: "es", label: "Español", suffix: "em espanhol" },
  { key: "pt", label: "Português", suffix: "em português" },
  { key: "en", label: "English", suffix: "em inglês" },
] as const;
type Language = (typeof LANGUAGES)[number]["key"];
type Texts = Record<"name" | "instructions" | "common_mistakes" | "tips", string>;

function exerciseTexts(exercise: Exercise | null): Record<Language, Texts> {
  return {
    es: {
      name: exercise?.name ?? "",
      instructions: exercise?.instructions ?? "",
      common_mistakes: exercise?.common_mistakes ?? "",
      tips: exercise?.tips ?? "",
    },
    pt: {
      name: exercise?.name_pt ?? "",
      instructions: exercise?.instructions_pt ?? "",
      common_mistakes: exercise?.common_mistakes_pt ?? "",
      tips: exercise?.tips_pt ?? "",
    },
    en: {
      name: exercise?.name_en ?? "",
      instructions: exercise?.instructions_en ?? "",
      common_mistakes: exercise?.common_mistakes_en ?? "",
      tips: exercise?.tips_en ?? "",
    },
  };
}

interface ExerciseFormModalProps {
  exercise: Exercise | null;
  // Toda a biblioteca, para escolher as alternativas.
  allExercises: Exercise[];
  onClose: () => void;
  onSaved: (exercise: Exercise) => void;
}

export function ExerciseFormModal({ exercise, allExercises, onClose, onSaved }: ExerciseFormModalProps) {
  const [language, setLanguage] = useState<Language>("es");
  const [texts, setTexts] = useState(() => exerciseTexts(exercise));
  const [category, setCategory] = useState(exercise?.category ?? "");
  const [muscleGroup, setMuscleGroup] = useState(exercise?.muscle_group ?? "");
  const [equipment, setEquipment] = useState(exercise?.equipment ?? "");
  const [difficulty, setDifficulty] = useState<ExerciseDifficulty | "">(exercise?.difficulty ?? "");
  const [imageUrl, setImageUrl] = useState(exercise?.image_url ?? "");
  const [videoUrl, setVideoUrl] = useState(exercise?.video_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alternativeIds, setAlternativeIds] = useState<string[]>([]);
  const [savedAlternativeIds, setSavedAlternativeIds] = useState<string[]>([]);
  const [alternativeSearch, setAlternativeSearch] = useState("");
  const [alternativesError, setAlternativesError] = useState<string | null>(null);

  // Nome, instruções, erros comuns e dicas da língua escolhida em cima; o resto é igual para todas.
  const current = texts[language];
  const suffix = LANGUAGES.find((item) => item.key === language)!.suffix;
  const setText = (field: keyof Texts, value: string) =>
    setTexts((prev) => ({ ...prev, [language]: { ...prev[language], [field]: value } }));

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
      name: texts.es.name,
      name_pt: texts.pt.name || null,
      name_en: texts.en.name || null,
      category: category || null,
      muscle_group: muscleGroup || null,
      equipment: equipment || null,
      difficulty: difficulty || null,
      image_url: imageUrl || null,
      video_url: videoUrl || null,
      instructions: texts.es.instructions || null,
      instructions_pt: texts.pt.instructions || null,
      instructions_en: texts.en.instructions || null,
      common_mistakes: texts.es.common_mistakes || null,
      common_mistakes_pt: texts.pt.common_mistakes || null,
      common_mistakes_en: texts.en.common_mistakes || null,
      tips: texts.es.tips || null,
      tips_pt: texts.pt.tips || null,
      tips_en: texts.en.tips || null,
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
          <div className="flex gap-1 rounded-xl border border-border bg-surface-elevated p-1">
            {LANGUAGES.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setLanguage(item.key)}
                aria-pressed={item.key === language}
                className={`flex-1 rounded-lg p-2 text-sm ${
                  item.key === language
                    ? "bg-accent font-semibold text-background"
                    : "font-medium text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Field label={`Nome ${suffix}`}><input value={current.name} onChange={(e) => setText("name", e.target.value)} className={inputClass} /></Field>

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
          <Field label={`Instruções ${suffix}`}><textarea rows={3} value={current.instructions} onChange={(e) => setText("instructions", e.target.value)} className={inputClass} /></Field>
          <Field label={`Erros comuns ${suffix}`}><textarea rows={2} value={current.common_mistakes} onChange={(e) => setText("common_mistakes", e.target.value)} className={inputClass} /></Field>
          <Field label={`Dicas ${suffix}`}><textarea rows={2} value={current.tips} onChange={(e) => setText("tips", e.target.value)} className={inputClass} /></Field>
          <p className="text-xs text-muted">
            Se o português ou o inglês ficarem vazios, esses clientes veem o texto em espanhol.
          </p>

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
            disabled={saving || !texts.es.name}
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

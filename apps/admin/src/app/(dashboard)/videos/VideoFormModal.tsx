"use client";

import { useState } from "react";
import { X } from "lucide-react";
import {
  VIDEO_LEVELS,
  formatVideoDuration,
  parseVideoDuration,
  parseYouTubeId,
  type TrainingVideo,
  type VideoCategory,
  type VideoLevel,
} from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { YouTubePreview, youtubeErrorMessage, type YouTubeInfo } from "./YouTubePreview";

export const LEVEL_LABELS: Record<VideoLevel, string> = {
  beginner: "Iniciante",
  intermediate: "Intermédio",
  advanced: "Avançado",
};

interface VideoFormModalProps {
  video: TrainingVideo | null;
  categories: VideoCategory[];
  nextOrderIndex: number;
  onClose: () => void;
  onSaved: (video: TrainingVideo) => void;
}

export function VideoFormModal({ video, categories, nextOrderIndex, onClose, onSaved }: VideoFormModalProps) {
  const [link, setLink] = useState(video ? `https://youtu.be/${video.youtube_id}` : "");
  const [categoryId, setCategoryId] = useState(video?.category_id ?? "");
  const [level, setLevel] = useState<VideoLevel | "">(video?.level ?? "");
  const [duration, setDuration] = useState(formatVideoDuration(video?.duration_seconds));
  const [titlePt, setTitlePt] = useState(video?.title_pt ?? "");
  const [titleEs, setTitleEs] = useState(video?.title_es ?? "");
  const [titleEn, setTitleEn] = useState(video?.title_en ?? "");
  const [descriptionPt, setDescriptionPt] = useState(video?.description_pt ?? "");
  const [descriptionEs, setDescriptionEs] = useState(video?.description_es ?? "");
  const [descriptionEn, setDescriptionEn] = useState(video?.description_en ?? "");
  const [published, setPublished] = useState(video?.published ?? true);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const youtubeId = parseYouTubeId(link);
  const durationSeconds = duration.trim() ? parseVideoDuration(duration) : null;
  const durationInvalid = duration.trim() !== "" && durationSeconds == null;
  const isValid = Boolean(youtubeId && titlePt.trim() && !durationInvalid);

  // O YouTube diz a duração e o título: preenche só o que ainda estiver vazio.
  function handleInfo(info: YouTubeInfo) {
    setPreviewError(null);
    setDuration((current) => (current.trim() ? current : formatVideoDuration(info.durationSeconds)));
    if (info.title) setTitlePt((current) => (current.trim() ? current : info.title ?? ""));
  }

  async function handleSave() {
    if (!youtubeId) return;
    setSaving(true);
    setError(null);
    const supabase = createBrowserSupabaseClient();
    const clean = (value: string) => value.trim() || null;

    const payload = {
      youtube_id: youtubeId,
      category_id: categoryId || null,
      level: level || null,
      duration_seconds: durationSeconds,
      title_pt: titlePt.trim(),
      title_es: clean(titleEs),
      title_en: clean(titleEn),
      description_pt: clean(descriptionPt),
      description_es: clean(descriptionEs),
      description_en: clean(descriptionEn),
      published,
    };

    const query = video
      ? supabase.from("training_videos").update(payload).eq("id", video.id).select().single()
      : supabase
          .from("training_videos")
          .insert({ ...payload, order_index: nextOrderIndex })
          .select()
          .single();

    const { data, error: saveError } = await query;
    setSaving(false);
    if (saveError) setError(saveError.message);
    else if (data) onSaved(data as TrainingVideo);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{video ? "Editar vídeo" : "Novo vídeo"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Link do vídeo no YouTube">
            <input
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                setPreviewError(null);
              }}
              placeholder="Ex: https://youtu.be/AbCdEfGhIjK"
              className={inputClass}
            />
            {link.trim() && !youtubeId ? (
              <span className="text-xs text-danger">Este link não parece ser de um vídeo do YouTube.</span>
            ) : (
              <span className="text-xs text-muted">
                No YouTube, carrega o vídeo como «Não listado» e copia o link (Partilhar → Copiar link).
              </span>
            )}
          </Field>

          {youtubeId && (
            <div className="flex flex-col gap-2">
              <YouTubePreview
                key={youtubeId}
                videoId={youtubeId}
                onInfo={handleInfo}
                onError={(code) => setPreviewError(youtubeErrorMessage(code))}
              />
              {previewError && <p className="text-sm text-danger">{previewError}</p>}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Categoria">
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
                <option value="">Sem categoria</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_pt}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Nível (opcional)">
              <select value={level} onChange={(e) => setLevel(e.target.value as VideoLevel | "")} className={inputClass}>
                <option value="">—</option>
                {VIDEO_LEVELS.map((key) => (
                  <option key={key} value={key}>
                    {LEVEL_LABELS[key]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Duração (min:seg)">
              <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Ex: 12:30" className={inputClass} />
              {durationInvalid ? (
                <span className="text-xs text-danger">Escreve assim: 12:30 ou 1:05:00</span>
              ) : (
                <span className="text-xs text-muted">Preenchida sozinha pelo YouTube.</span>
              )}
            </Field>
          </div>

          <LanguageBlock
            title="Português"
            titleValue={titlePt}
            onTitle={setTitlePt}
            description={descriptionPt}
            onDescription={setDescriptionPt}
            required
          />
          <LanguageBlock
            title="Español"
            titleValue={titleEs}
            onTitle={setTitleEs}
            description={descriptionEs}
            onDescription={setDescriptionEs}
          />
          <LanguageBlock
            title="English"
            titleValue={titleEn}
            onTitle={setTitleEn}
            description={descriptionEn}
            onDescription={setDescriptionEn}
          />
          <p className="-mt-2 text-xs text-muted">Se o espanhol ou o inglês ficarem vazios, esses clientes veem o texto em português.</p>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#C9A227]"
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">Publicado</span>
              <span className="text-xs text-muted">Os clientes só veem os vídeos publicados.</span>
            </span>
          </label>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            onClick={handleSave}
            disabled={saving || !isValid}
            className="mt-2 rounded-2xl bg-accent px-6 py-3 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "A guardar…" : "Guardar vídeo"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LanguageBlock({
  title,
  titleValue,
  onTitle,
  description,
  onDescription,
  required = false,
}: {
  title: string;
  titleValue: string;
  onTitle: (value: string) => void;
  description: string;
  onDescription: (value: string) => void;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">{title}</p>
      <Field label={required ? "Título" : "Título (opcional)"}>
        <input value={titleValue} onChange={(e) => onTitle(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Descrição (opcional)">
        <textarea rows={3} value={description} onChange={(e) => onDescription(e.target.value)} className={inputClass} />
      </Field>
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted">{label}</label>
      {children}
    </div>
  );
}

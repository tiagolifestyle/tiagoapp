"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, Info } from "lucide-react";
import { formatVideoDuration, youtubeThumbnail, type TrainingVideo, type VideoCategory } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { VideoFormModal, LEVEL_LABELS } from "./VideoFormModal";
import { CategoryFormModal } from "./CategoryFormModal";

const NO_CATEGORY = "__none__";

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((row) => row.id === item.id) ? list.map((row) => (row.id === item.id ? item : row)) : [...list, item];
}

function nextIndex(list: { order_index: number }[]) {
  return list.reduce((max, row) => Math.max(max, row.order_index), -1) + 1;
}

// Troca um item com o vizinho e grava a nova ordem (0, 1, 2, …) dos que mudaram.
async function move<T extends { id: string; order_index: number }>(
  table: "video_categories" | "training_videos",
  list: T[],
  index: number,
  direction: -1 | 1,
  setList: (list: T[]) => void
) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return;
  const reordered = [...list];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  const renumbered = reordered.map((row, i) => ({ ...row, order_index: i }));
  const changed = renumbered.filter((row, i) => row.order_index !== reordered[i].order_index);
  setList(renumbered);
  const supabase = createBrowserSupabaseClient();
  await Promise.all(changed.map((row) => supabase.from(table).update({ order_index: row.order_index }).eq("id", row.id)));
}

function MoveButtons({ index, total, onMove }: { index: number; total: number; onMove: (direction: -1 | 1) => void }) {
  return (
    <div className="flex flex-col">
      <button
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className="text-muted hover:text-foreground disabled:opacity-30"
        title="Subir"
      >
        <ArrowUp size={14} />
      </button>
      <button
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        className="text-muted hover:text-foreground disabled:opacity-30"
        title="Descer"
      >
        <ArrowDown size={14} />
      </button>
    </div>
  );
}

export function VideosView({
  initialCategories,
  initialVideos,
}: {
  initialCategories: VideoCategory[];
  initialVideos: TrainingVideo[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [videos, setVideos] = useState(initialVideos);
  const [editingVideo, setEditingVideo] = useState<TrainingVideo | null | undefined>(undefined);
  const [editingCategory, setEditingCategory] = useState<VideoCategory | null | undefined>(undefined);
  const [filter, setFilter] = useState<string>("");

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const visibleVideos = videos.filter((video) => {
    if (!filter) return true;
    if (filter === NO_CATEGORY) return !video.category_id || !categoryById.has(video.category_id);
    return video.category_id === filter;
  });

  async function deleteVideo(video: TrainingVideo) {
    if (!confirm(`Eliminar "${video.title_pt}"? Sai também dos favoritos dos clientes.`)) return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("training_videos").delete().eq("id", video.id);
    if (!error) setVideos((prev) => prev.filter((row) => row.id !== video.id));
  }

  async function deleteCategory(category: VideoCategory) {
    if (!confirm(`Eliminar a categoria "${category.name_pt}"? Os vídeos dela não são apagados: ficam sem categoria.`)) return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("video_categories").delete().eq("id", category.id);
    if (!error) {
      setCategories((prev) => prev.filter((row) => row.id !== category.id));
      setVideos((prev) => prev.map((row) => (row.category_id === category.id ? { ...row, category_id: null } : row)));
      if (filter === category.id) setFilter("");
    }
  }

  async function togglePublished(video: TrainingVideo) {
    const supabase = createBrowserSupabaseClient();
    const { data, error } = await supabase
      .from("training_videos")
      .update({ published: !video.published })
      .eq("id", video.id)
      .select()
      .single();
    if (!error && data) setVideos((prev) => upsert(prev, data as TrainingVideo));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Vídeos de treino</h1>
          <p className="mt-1 text-sm text-muted">
            Os teus vídeos do YouTube (não listados) que os clientes veem dentro da app, no separador Treino.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setEditingCategory(null)}
            className="flex items-center gap-2 rounded-2xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-elevated"
          >
            <Plus size={16} />
            Nova categoria
          </button>
          <button
            onClick={() => setEditingVideo(null)}
            className="flex items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90"
          >
            <Plus size={16} />
            Novo vídeo
          </button>
        </div>
      </div>

      <div className="flex gap-3 rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
        <Info size={18} className="mt-0.5 shrink-0 text-accent" />
        <p>
          <span className="font-medium text-foreground">Como adicionar um vídeo:</span> 1) no YouTube, carrega o vídeo com a
          visibilidade «Não listado»; 2) copia o link (Partilhar → Copiar link); 3) aqui, carrega em «Novo vídeo» e cola o
          link — a duração e o título aparecem sozinhos.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-accent">Categorias</h2>
        {categories.length === 0 && (
          <p className="rounded-2xl border border-border bg-surface p-5 text-center text-sm text-muted">
            Ainda não há categorias (ex.: Diástase, Hipertrofia, Pavimento pélvico).
          </p>
        )}
        {categories.map((category, index) => {
          const count = videos.filter((video) => video.category_id === category.id).length;
          return (
            <div key={category.id} className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
              <MoveButtons
                index={index}
                total={categories.length}
                onMove={(direction) => move("video_categories", categories, index, direction, setCategories)}
              />
              <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{category.name_pt}</p>
                <p className="mt-0.5 text-xs text-muted">
                  ES: {category.name_es || "—"} · EN: {category.name_en || "—"} · {count} {count === 1 ? "vídeo" : "vídeos"}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted">
                <button onClick={() => setEditingCategory(category)} className="flex items-center gap-1 hover:text-foreground">
                  <Pencil size={14} /> Editar
                </button>
                <button onClick={() => deleteCategory(category)} className="flex items-center gap-1 hover:text-danger">
                  <Trash2 size={14} /> Eliminar
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-accent">Vídeos ({videos.length})</h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
          >
            <option value="">Todas as categorias</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name_pt}
              </option>
            ))}
            <option value={NO_CATEGORY}>Sem categoria</option>
          </select>
        </div>

        {visibleVideos.length === 0 && (
          <p className="rounded-2xl border border-border bg-surface p-5 text-center text-sm text-muted">
            {videos.length === 0 ? "Ainda não adicionaste nenhum vídeo." : "Nenhum vídeo nesta categoria."}
          </p>
        )}

        {visibleVideos.map((video, index) => {
          const category = video.category_id ? categoryById.get(video.category_id) : undefined;
          const details = [
            formatVideoDuration(video.duration_seconds),
            video.level ? LEVEL_LABELS[video.level] : "",
            video.title_es ? "ES ✓" : "",
            video.title_en ? "EN ✓" : "",
          ].filter(Boolean);
          return (
            <div
              key={video.id}
              className={`flex items-center gap-4 rounded-2xl border border-border bg-surface p-3 ${video.published ? "" : "opacity-60"}`}
            >
              {!filter && (
                <MoveButtons
                  index={index}
                  total={visibleVideos.length}
                  onMove={(direction) => move("training_videos", videos, index, direction, setVideos)}
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={youtubeThumbnail(video.youtube_id, "mq")}
                alt=""
                className="h-[63px] w-28 shrink-0 rounded-lg bg-surface-elevated object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">{video.title_pt}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category?.color ?? "#6B6B76" }} />
                    {category?.name_pt ?? "Sem categoria"}
                  </span>
                  {details.map((detail) => (
                    <span key={detail}>{detail}</span>
                  ))}
                  {!video.published && <span className="font-semibold text-warning">Oculto</span>}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3 text-xs text-muted">
                <button
                  onClick={() => togglePublished(video)}
                  className="flex items-center gap-1 hover:text-foreground"
                  title={video.published ? "Esconder dos clientes" : "Mostrar aos clientes"}
                >
                  {video.published ? <Eye size={14} /> : <EyeOff size={14} />}
                  {video.published ? "Publicado" : "Oculto"}
                </button>
                <button onClick={() => setEditingVideo(video)} className="flex items-center gap-1 hover:text-foreground">
                  <Pencil size={14} /> Editar
                </button>
                <button onClick={() => deleteVideo(video)} className="flex items-center gap-1 hover:text-danger">
                  <Trash2 size={14} /> Eliminar
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {editingVideo !== undefined && (
        <VideoFormModal
          video={editingVideo}
          categories={categories}
          nextOrderIndex={nextIndex(videos)}
          onClose={() => setEditingVideo(undefined)}
          onSaved={(saved) => {
            setVideos((prev) => upsert(prev, saved));
            setEditingVideo(undefined);
          }}
        />
      )}

      {editingCategory !== undefined && (
        <CategoryFormModal
          category={editingCategory}
          nextOrderIndex={nextIndex(categories)}
          onClose={() => setEditingCategory(undefined)}
          onSaved={(saved) => {
            setCategories((prev) => upsert(prev, saved));
            setEditingCategory(undefined);
          }}
        />
      )}
    </div>
  );
}

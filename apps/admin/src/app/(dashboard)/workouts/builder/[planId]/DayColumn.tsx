"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Trash2 } from "lucide-react";
import { ExerciseCard } from "./ExerciseCard";
import { formatVideoDuration } from "@tiagolifestyle/shared";
import type { BuilderDay, BuilderExercise, HomeVideoOption } from "./types";

export const DAY_SLOT_DROPPABLE_ID = "day-slot";

interface DayColumnProps {
  day: BuilderDay | undefined;
  weekdayLabel: string;
  onRename: (name: string) => void;
  videos: HomeVideoOption[];
  onHomeVideoChange: (videoId: string | null) => void;
  onDeleteDay: () => void;
  onExerciseChange: (exerciseEntryId: string, patch: Partial<BuilderExercise>) => void;
  onDuplicateExercise: (exerciseEntryId: string) => void;
  onDeleteExercise: (exerciseEntryId: string) => void;
  onCopyCardio: (exerciseEntryId: string) => Promise<string | null>;
}

export function DayColumn({
  day,
  weekdayLabel,
  onRename,
  videos,
  onHomeVideoChange,
  onDeleteDay,
  onExerciseChange,
  onDuplicateExercise,
  onDeleteExercise,
  onCopyCardio,
}: DayColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: DAY_SLOT_DROPPABLE_ID });

  return (
    <div className="flex flex-1 flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <input
          value={day?.name ?? weekdayLabel}
          onChange={(e) => onRename(e.target.value)}
          className="flex-1 bg-transparent text-base font-semibold text-foreground outline-none"
        />
        {day && (
          <button onClick={onDeleteDay} className="text-muted hover:text-danger" title="Limpar este dia">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted">Treino rápido em casa (opcional)</span>
        <select
          value={day?.home_video_id ?? ""}
          onChange={(e) => onHomeVideoChange(e.target.value || null)}
          className={`rounded-xl border bg-surface-elevated px-3 py-2 text-sm outline-none ${
            day?.home_video_id ? "border-accent text-foreground" : "border-border text-muted"
          }`}
        >
          <option value="">— Sem vídeo —</option>
          {videos.map((video) => {
            const duration = formatVideoDuration(video.duration_seconds);
            return (
              <option key={video.id} value={video.id}>
                {video.title_pt}
                {duration ? ` · ${duration}` : ""}
                {video.published ? "" : " (não publicado)"}
              </option>
            );
          })}
        </select>
        <span className="text-[11px] text-muted">
          Vídeo da lista de Vídeos de treino. Aparece ao cliente no fim do treino deste dia e fica igual neste dia em todas as
          semanas do plano.
        </span>
      </label>

      <SortableContext items={day?.exercises.map((e) => e.id) ?? []} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={`flex min-h-[200px] flex-col gap-3 rounded-xl p-1 transition ${
            isOver ? "bg-surface-elevated ring-2 ring-accent/50" : ""
          }`}
        >
          {day?.exercises.map((exercise, index) => (
            <ExerciseCard
              key={exercise.id}
              item={exercise}
              index={index}
              onChange={(patch) => onExerciseChange(exercise.id, patch)}
              onDuplicate={() => onDuplicateExercise(exercise.id)}
              onDelete={() => onDeleteExercise(exercise.id)}
              onCopyCardio={() => onCopyCardio(exercise.id)}
            />
          ))}
          {(!day || day.exercises.length === 0) && (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted">
              Arrasta exercícios da biblioteca para aqui para montares o treino de {weekdayLabel.toLowerCase()}
            </p>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

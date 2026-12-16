import type { Exercise, WorkoutDay, WorkoutExercise } from "@tiagolifestyle/shared";

export interface BuilderExercise extends WorkoutExercise {
  exercise: Exercise;
}

// Vídeo da lista de Vídeos de treino, para escolher o "Treino rápido em casa" de cada dia.
export interface HomeVideoOption {
  id: string;
  title_pt: string;
  duration_seconds: number | null;
  published: boolean;
}

export interface BuilderDay extends WorkoutDay {
  exercises: BuilderExercise[];
}

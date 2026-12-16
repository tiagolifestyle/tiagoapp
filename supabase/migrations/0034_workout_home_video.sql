-- ─────────────────────────────────────────────────────────────
-- Treino: "Hoje não podes ir ao ginásio? Faz este treino rápido em casa!"
-- Cada dia do plano pode ter um vídeo da lista de Vídeos de treino
-- (o coach escolhe no admin; fica igual nesse dia em todas as semanas).
-- O cliente já lê os seus dias (workout_days) e os vídeos publicados.
-- ─────────────────────────────────────────────────────────────

alter table workout_days
  add column home_video_id uuid references training_videos (id) on delete set null;

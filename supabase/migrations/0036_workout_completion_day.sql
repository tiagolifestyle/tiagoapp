-- ─────────────────────────────────────────────────────────────
-- Recuperação muscular: guarda qual dia do plano o cliente concluiu
-- ao tocar em "Marcar como concluído", para saber que músculos treinou.
-- Coluna opcional: os registos antigos ficam como estão (sem dia) e
-- a contagem de dias (recompensas, ranking) não muda.
-- ─────────────────────────────────────────────────────────────

alter table workout_completions
add column workout_day_id uuid references workout_days (id) on delete set null;

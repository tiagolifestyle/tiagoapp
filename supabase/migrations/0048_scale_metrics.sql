-- Medidas: dados da balança. A % de gordura já existia (body_fat_pct).
alter table progress_metrics
  add column muscle_pct numeric(4, 1) check (muscle_pct between 0 and 100),
  add column water_pct numeric(4, 1) check (water_pct between 0 and 100),
  add column visceral_fat numeric(4, 1) check (visceral_fat between 0 and 100);

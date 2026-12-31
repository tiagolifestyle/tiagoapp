-- Cardio guiado: na passadeira ("Cinta"), o plano pode ter o treino dividido em partes, e a app
-- conta o tempo e avisa em cada mudança. O nome, as séries, as reps e a nota do exercício não mudam.

-- Só os exercícios marcados deixam montar o cardio guiado no construtor.
alter table exercises
add column has_guided_cardio boolean not null default false;

update exercises
set has_guided_cardio = true
where name = 'Cinta';

-- {"enabled": true, "steps": [{"end": 5, "speed": "same", "kmh": null, "incline": "same", "percent": 0, "rpe": null}, …]}
alter table workout_exercises
add column guided_cardio jsonb;

alter table workout_exercises
add constraint workout_exercises_guided_cardio_shape check (
  guided_cardio is null
  or coalesce(
    jsonb_typeof(guided_cardio -> 'enabled') = 'boolean'
    and case
      when jsonb_typeof(guided_cardio -> 'steps') = 'array' then jsonb_array_length(guided_cardio -> 'steps') between 1 and 40
      else false
    end,
    false
  )
);

-- As "Cinta" que já tinham estas 5 partes escritas na nota ficam logo com o cardio guiado igual à nota.
update workout_exercises we
set guided_cardio = '{
  "enabled": true,
  "steps": [
    {"end": 5, "speed": "same", "kmh": null, "incline": "same", "percent": 0, "rpe": null},
    {"end": 15, "speed": "up", "kmh": null, "incline": "up", "percent": 3, "rpe": 4},
    {"end": 25, "speed": "down", "kmh": null, "incline": "up", "percent": 6, "rpe": 3},
    {"end": 35, "speed": "up", "kmh": null, "incline": "down", "percent": 1, "rpe": 4},
    {"end": 40, "speed": "down", "kmh": null, "incline": "down", "percent": 0, "rpe": null}
  ]
}'::jsonb
from exercises e
where e.id = we.exercise_id
  and e.has_guided_cardio
  and we.notes ~ '^0-5 minutos.*5-15 minutos.*RPE 4.*3%.*15-25 minutos.*RPE 3.*6%.*25-35 minutos.*1%.*RPE 4.*35-40 minutos';

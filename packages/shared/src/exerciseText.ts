import type { Exercise } from "./database.types";

type Text = string | null | undefined;

// O texto original dos exercícios é o espanhol: sem tradução, o cliente vê o espanhol.
function pick(es: Text, pt: Text, en: Text, locale: string): string | null {
  const translated = locale.startsWith("pt") ? pt : locale.startsWith("en") ? en : null;
  return translated?.trim() ? translated : (es ?? null);
}

export function exerciseName(exercise: Pick<Exercise, "name" | "name_pt" | "name_en">, locale: string): string {
  return pick(exercise.name, exercise.name_pt, exercise.name_en, locale) ?? exercise.name;
}

// O mesmo exercício com o nome e os textos na língua do cliente.
export function localizeExercise<T extends Exercise>(exercise: T, locale: string): T {
  return {
    ...exercise,
    name: exerciseName(exercise, locale),
    instructions: pick(exercise.instructions, exercise.instructions_pt, exercise.instructions_en, locale),
    common_mistakes: pick(exercise.common_mistakes, exercise.common_mistakes_pt, exercise.common_mistakes_en, locale),
    tips: pick(exercise.tips, exercise.tips_pt, exercise.tips_en, locale),
  };
}

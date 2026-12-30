import { isLift, isRun, type Day } from "./plan";

export type MuscleId =
  | "chest"
  | "lats"
  | "upperBack"
  | "delts"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "obliques"
  | "lowerBack"
  | "glutes"
  | "adductors"
  | "hipFlexors"
  | "quads"
  | "hamstrings"
  | "calves"
  | "tibialis";

export const MUSCLE_LABEL: Record<MuscleId, string> = {
  chest: "Chest",
  lats: "Lats",
  upperBack: "Upper back",
  delts: "Delts",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
  abs: "Abs",
  obliques: "Obliques",
  lowerBack: "Lower back",
  glutes: "Glutes",
  adductors: "Adductors",
  hipFlexors: "Hip flexors",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
  tibialis: "Tibialis",
};

const L1: MuscleId[] = ["lats", "chest", "upperBack", "delts", "biceps", "triceps", "forearms"];
const L2: MuscleId[] = ["chest", "lats", "delts", "quads", "glutes"];
const L2_RINGS: MuscleId[] = ["chest", "lats", "delts"];
const L3: MuscleId[] = ["quads", "glutes", "hamstrings", "calves", "tibialis"];
const RUN: MuscleId[] = ["quads", "hamstrings", "calves", "glutes", "hipFlexors"];
const CORE: MuscleId[] = ["abs", "obliques", "adductors", "hipFlexors", "glutes", "lowerBack"];

export interface MusclePlan {
  recovery: boolean;
  muscles: MuscleId[];
  tags: string[];
}

function unique(ids: MuscleId[]): MuscleId[] {
  return [...new Set(ids)];
}

export function musclesFor(day: Day): MusclePlan {
  if (day.kind === "rest") {
    return { recovery: true, muscles: [], tags: ["Recovery"] };
  }

  const muscles: MuscleId[] = [];
  if (day.lift === "L1" || day.lift === "L1light" || day.lift === "L1race") muscles.push(...L1);
  else if (day.lift === "L2race" || day.lift === "L2pre") muscles.push(...L2_RINGS);
  else if (day.lift === "L2" || day.lift === "L2t") muscles.push(...L2);
  else if (day.lift === "L3" || day.lift === "L3t") muscles.push(...L3);
  else if (isRun(day)) muscles.push(...RUN);
  else if (isLift(day)) muscles.push(...L1);

  const coreFull = !!day.core && day.core.tag !== "Mobility";
  if (coreFull) muscles.push(...CORE);

  const active = unique(muscles);
  const tags = active.map((id) => MUSCLE_LABEL[id]);
  if (day.core?.tag === "Mobility") tags.push("Mobility");
  return { recovery: active.length === 0, muscles: active, tags };
}

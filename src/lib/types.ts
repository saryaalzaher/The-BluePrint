export interface LiftSet {
  weight: string;
  reps: string;
  done: boolean;
}

export interface LiftLog {
  weight: string;
  sets: string;
  reps: string;
  setRows?: LiftSet[];
}

export interface DayLog {
  distance?: string;
  finishTime?: string;
  feel?: string;
  notes?: string;
  coreDone?: boolean;
  lifts?: Record<string, LiftLog>;
}

export interface DayProgress {
  iso: string;
  done: boolean;
  checks: Record<string, boolean>;
  log: DayLog;
}

export type ProgressMap = Record<string, DayProgress>;

export function emptyProgress(iso: string): DayProgress {
  return { iso, done: false, checks: {}, log: {} };
}

export function emptySet(): LiftSet {
  return { weight: "", reps: "", done: false };
}

export function normalizeLift(value?: LiftLog | null): LiftSet[] {
  if (value?.setRows && value.setRows.length > 0) {
    return value.setRows.slice(0, 12).map((row) => ({
      weight: typeof row.weight === "string" ? row.weight : "",
      reps: typeof row.reps === "string" ? row.reps : "",
      done: row.done === true,
    }));
  }
  const parsed = Number(value?.sets);
  const count = Number.isFinite(parsed) && parsed > 0 ? Math.min(12, Math.round(parsed)) : 3;
  return Array.from({ length: count }, () => ({
    weight: value?.weight ?? "",
    reps: value?.reps ?? "",
    done: false,
  }));
}

export function liftLogFromSets(rows: LiftSet[]): LiftLog {
  const first = rows[0] ?? emptySet();
  return {
    weight: first.weight,
    sets: String(rows.length),
    reps: first.reps,
    setRows: rows,
  };
}

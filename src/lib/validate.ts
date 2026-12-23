import { DAYS, dayByIso } from "./plan";
import type { DayLog, LiftLog, LiftSet } from "./types";

const ISO_SET = new Set(DAYS.map((d) => d.iso));

export function isPlanIso(iso: string): boolean {
  return ISO_SET.has(iso) && !!dayByIso(iso);
}

function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.slice(0, max);
}

function cleanSet(value: unknown): LiftSet {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    weight: clip(row.weight, 24),
    reps: clip(row.reps, 16),
    done: row.done === true,
  };
}

function cleanLift(value: unknown): LiftLog {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const setRows = Array.isArray(row.setRows) ? row.setRows.slice(0, 12).map(cleanSet) : undefined;
  return {
    weight: clip(row.weight, 24),
    sets: clip(row.sets, 8),
    reps: clip(row.reps, 16),
    ...(setRows && setRows.length > 0 ? { setRows } : {}),
  };
}

export function cleanLog(value: unknown): DayLog {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const liftsIn = row.lifts && typeof row.lifts === "object" ? (row.lifts as Record<string, unknown>) : {};
  const lifts: Record<string, LiftLog> = {};
  for (const [key, lift] of Object.entries(liftsIn).slice(0, 16)) {
    if (key.length > 80) continue;
    lifts[key] = cleanLift(lift);
  }
  return {
    distance: clip(row.distance, 16),
    finishTime: clip(row.finishTime, 16),
    feel: clip(row.feel, 40),
    notes: clip(row.notes, 2000),
    coreDone: row.coreDone === true,
    lifts,
  };
}

export function cleanChecks(value: unknown): Record<string, boolean> {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const out: Record<string, boolean> = {};
  for (const [key, flag] of Object.entries(row).slice(0, 40)) {
    if (key.length > 40) continue;
    out[key] = flag === true;
  }
  return out;
}

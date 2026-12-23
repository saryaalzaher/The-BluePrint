"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DAYS } from "@/lib/plan";
import { emptyProgress, type DayLog, type DayProgress, type ProgressMap } from "@/lib/types";
import type { Unit } from "@/lib/units";

const LOCAL_KEY = "the-blueprint-v1";

interface LocalState {
  unit: Unit;
  days: ProgressMap;
}

interface StoreValue {
  ready: boolean;
  unit: Unit;
  setUnit: (unit: Unit) => void;
  days: ProgressMap;
  getDay: (iso: string) => DayProgress;
  saveDay: (next: DayProgress) => void;
  sync: "cloud" | "local";
}

const StoreContext = createContext<StoreValue | null>(null);

function readLocal(): LocalState {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return { unit: "km", days: {} };
    const parsed = JSON.parse(raw) as LocalState;
    return {
      unit: parsed.unit === "mi" ? "mi" : "km",
      days: parsed.days && typeof parsed.days === "object" ? parsed.days : {},
    };
  } catch {
    return { unit: "km", days: {} };
  }
}

function writeLocal(state: LocalState) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unit, setUnitState] = useState<Unit>("km");
  const [days, setDays] = useState<ProgressMap>({});
  const [sync, setSync] = useState<"cloud" | "local">("local");
  const unitRef = useRef<Unit>("km");
  unitRef.current = unit;

  useEffect(() => {
    const local = readLocal();
    setUnitState(local.unit);
    setDays(local.days);
    let cancelled = false;
    (async () => {
      try {
        const [progressRes, prefsRes] = await Promise.all([
          fetch("/api/progress", { cache: "no-store" }),
          fetch("/api/prefs", { cache: "no-store" }),
        ]);
        if (!progressRes.ok) throw new Error("progress");
        const progress = (await progressRes.json()) as { days: Array<DayProgress> };
        const prefs = prefsRes.ok ? ((await prefsRes.json()) as { unit?: Unit }) : { unit: local.unit };
        if (cancelled) return;
        const merged: ProgressMap = { ...local.days };
        for (const row of progress.days ?? []) {
          merged[row.iso] = {
            iso: row.iso,
            done: !!row.done,
            checks: row.checks ?? {},
            log: row.log ?? {},
          };
        }
        const nextUnit = prefs.unit === "mi" ? "mi" : local.unit;
        setDays(merged);
        setUnitState(nextUnit);
        writeLocal({ unit: nextUnit, days: merged });
        setSync("cloud");
      } catch {
        if (!cancelled) setSync("local");
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistDay = useCallback(async (next: DayProgress) => {
    try {
      const res = await fetch("/api/progress", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.ok) setSync("cloud");
    } catch {
      setSync("local");
    }
  }, []);

  const saveDay = useCallback(
    (next: DayProgress) => {
      setDays((prev) => {
        const daysNext = { ...prev, [next.iso]: next };
        writeLocal({ unit: unitRef.current, days: daysNext });
        return daysNext;
      });
      void persistDay(next);
    },
    [persistDay],
  );

  const setUnit = useCallback(
    (next: Unit) => {
      setUnitState(next);
      setDays((prev) => {
        writeLocal({ unit: next, days: prev });
        return prev;
      });
      void fetch("/api/prefs", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ unit: next }),
      }).catch(() => undefined);
    },
    [],
  );

  const getDay = useCallback((iso: string) => days[iso] ?? emptyProgress(iso), [days]);

  const value = useMemo<StoreValue>(
    () => ({ ready, unit, setUnit, days, getDay, saveDay, sync }),
    [ready, unit, setUnit, days, getDay, saveDay, sync],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("StoreProvider missing");
  return ctx;
}

export function plannedCompletedKm(days: ProgressMap): { planned: number[]; completed: number[] } {
  const planned = Array.from({ length: 11 }, () => 0);
  const completed = Array.from({ length: 11 }, () => 0);
  for (const day of DAYS) {
    if (day.kind === "race") continue;
    planned[day.week - 1] += day.km;
    const row = days[day.iso];
    if (!row) continue;
    const logged = Number(row.log.distance);
    if (Number.isFinite(logged) && logged > 0) completed[day.week - 1] += logged;
    else if (row.done && day.km > 0) completed[day.week - 1] += day.km;
  }
  return { planned, completed };
}

export function mergeLog(current: DayLog, patch: Partial<DayLog>): DayLog {
  return { ...current, ...patch, lifts: patch.lifts ?? current.lifts };
}

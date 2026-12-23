"use client";

import { useMemo, useState } from "react";
import { CORE_MOVES_LIST, DAYS, KIND_LABEL, TOTAL_KM, WEEKS, isLift, isRun, type Day } from "@/lib/plan";
import { conv, dist, distValue, fmtNum } from "@/lib/units";
import { plannedCompletedKm, useStore } from "./store";

type Filter = "all" | "runs" | "lifts" | "long" | "core";

function matches(day: Day, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "runs") return isRun(day);
  if (filter === "lifts") return isLift(day);
  if (filter === "long") return day.kind === "long";
  return !!day.core;
}

export function PlanView() {
  const { unit, days, getDay, saveDay } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [week, setWeek] = useState("all");
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const mileage = useMemo(() => plannedCompletedKm(days), [days]);
  const maxKm = Math.max(...mileage.planned, 1);
  const doneCount = DAYS.filter((d) => days[d.iso]?.done).length;
  const shown = DAYS.filter((d) => matches(d, filter) && (week === "all" || String(d.week) === week));

  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">76-day plan · Dec 22, 2026 – Mar 7, 2027</p>
        <h1>Full schedule</h1>
        <p className="muted">
          {doneCount} of {DAYS.length} sessions checked off · {dist(TOTAL_KM, unit)} training distance, race day counted separately
        </p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Weekly mileage</h2>
          <p className="muted">Planned vs completed · race day not counted</p>
        </div>
        <div className="chart" role="img" aria-label="Weekly planned versus completed distance">
          {WEEKS.map((w, k) => {
            const planned = mileage.planned[k];
            const completed = mileage.completed[k];
            return (
              <div key={w.n} className={`bar-col ${w.tag ?? ""} ${w.n === 8 ? "peak-long" : ""}`}>
                <div className="bars">
                  <span className="bar planned" style={{ height: `${(planned / maxKm) * 100}%` }} title={`Planned ${dist(planned, unit)}`} />
                  <span className="bar done" style={{ height: `${(completed / maxKm) * 100}%` }} title={`Completed ${dist(completed, unit)}`} />
                </div>
                <strong>{fmtNum(distValue(planned, unit))}</strong>
                <span>W{w.n}</span>
                <em>
                  {w.tag === "peak" ? "peak" : w.n === 8 ? "long" : w.tag ?? ""}
                </em>
              </div>
            );
          })}
        </div>
        <div className="legend">
          <span>
            <i className="swatch planned" /> Planned
          </span>
          <span>
            <i className="swatch done" /> Completed
          </span>
          <span>Cutback W4 · Peak W7 · {dist(32, unit)} Fri Feb 12 · Taper W9–10 · Race week</span>
        </div>
        <div className="week-table">
          {WEEKS.map((w, k) => (
            <div key={w.n}>
              <span>
                W{w.n} · {w.range}
              </span>
              <span>{w.phase}</span>
              <span>
                {dist(mileage.completed[k], unit)} / {dist(mileage.planned[k], unit)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="filters">
          {(["all", "runs", "lifts", "long", "core"] as Filter[]).map((f) => (
            <button key={f} type="button" className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : f === "runs" ? "Runs" : f === "lifts" ? "Lifts" : f === "long" ? "Long Runs" : "+ Core"}
            </button>
          ))}
          <label>
            Week
            <select value={week} onChange={(e) => setWeek(e.target.value)}>
              <option value="all">All weeks</option>
              {WEEKS.map((w) => (
                <option key={w.n} value={String(w.n)}>
                  Week {w.n} · {w.range}
                </option>
              ))}
            </select>
          </label>
        </div>

        {WEEKS.filter((w) => week === "all" || String(w.n) === week).map((w) => {
          const list = shown.filter((d) => d.week === w.n);
          if (list.length === 0) return null;
          return (
            <div key={w.n} className="week-block">
              <h3>
                Week {w.n} · {w.range} · {w.phase}
              </h3>
              <p className="muted">
                {conv(w.focus, unit)} · {dist(mileage.planned[w.n - 1], unit)}
                {w.n === 11 ? " + race" : ""}
              </p>
              {list.map((d) => {
                const row = getDay(d.iso);
                const isOpen = !!open[d.i];
                return (
                  <div key={d.iso} className={`plan-row ${row.done ? "done" : ""}`}>
                    <button
                      type="button"
                      className={`mini-check ${row.done ? "on" : ""}`}
                      aria-label={`Mark ${d.label} done`}
                      onClick={() => saveDay({ ...row, done: !row.done })}
                    >
                      {row.done ? "✓" : ""}
                    </button>
                    <button type="button" className="plan-main" onClick={() => setOpen({ ...open, [d.i]: !isOpen })}>
                      <span>
                        <strong>
                          {d.label} · {conv(d.title, unit)}
                          {d.core ? ` · ${d.core.tag}` : ""}
                        </strong>
                        <em>{conv(d.main, unit)}</em>
                      </span>
                      <span className="muted">{d.km > 0 ? dist(d.km, unit) : KIND_LABEL[d.kind]}</span>
                    </button>
                    {isOpen ? (
                      <div className="plan-detail">
                        {d.wu ? (
                          <p>
                            <span>{d.kind === "race" ? "Start" : "Warm-up"}</span> {conv(d.wu, unit)}
                          </p>
                        ) : null}
                        <p>
                          <span>{isRun(d) ? "Main set" : "Session"}</span> {conv(d.main, unit)}
                        </p>
                        {d.cd ? (
                          <p>
                            <span>Cool-down</span> {conv(d.cd, unit)}
                          </p>
                        ) : null}
                        {d.note ? <p className="muted">{conv(d.note, unit)}</p> : null}
                        {d.core ? (
                          <p className="core-cue">
                            {d.core.tag === "Mobility" ? "Mobility" : CORE_MOVES_LIST.join(" · ")}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          );
        })}
      </section>
    </div>
  );
}

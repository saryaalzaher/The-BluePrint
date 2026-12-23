"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DAYS,
  KIND_LABEL,
  WEEKS,
  dayByIndex,
  dayNumber,
  daysInWeek,
  isLift,
  isRun,
  raceCountdown,
  segmentsFor,
  todayIndex,
  weekdayShort,
} from "@/lib/plan";
import { emptySet, liftLogFromSets, normalizeLift, type LiftSet } from "@/lib/types";
import { conv, dist, distValue, fmtNum, formatDuration, paceFrom, parseDuration, toKm } from "@/lib/units";
import { MuscleMap } from "./MuscleMap";
import { mergeLog, useStore } from "./store";

const FEELS = ["Great", "Good", "Okay", "Heavy", "Rough"];

export function TodayView() {
  const { unit, getDay, saveDay, days } = useStore();
  const [index, setIndex] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  const [distanceDraft, setDistanceDraft] = useState("");

  useEffect(() => {
    setIndex(todayIndex());
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const day = dayByIndex(index);
  const progress = getDay(day.iso);
  const segments = useMemo(() => segmentsFor(day), [day]);
  const week = WEEKS[day.week - 1];
  const weekDays = daysInWeek(day.week);
  const count = raceCountdown(now ?? new Date("2026-12-23T12:00:00"));
  const liveToday = todayIndex(now ?? new Date());
  const todayIso = dayByIndex(liveToday).iso;

  const toggleCheck = (id: string) => {
    const checks = { ...progress.checks, [id]: !progress.checks[id] };
    saveDay({ ...progress, checks });
  };

  const toggleDone = () => {
    saveDay({ ...progress, done: !progress.done });
  };

  const updateLog = (patch: Parameters<typeof mergeLog>[1]) => {
    saveDay({ ...progress, log: mergeLog(progress.log, patch) });
  };

  const saveSets = (exercise: string, checkId: string, rows: LiftSet[]) => {
    const lifts = { ...(progress.log.lifts ?? {}), [exercise]: liftLogFromSets(rows) };
    const checks = { ...progress.checks };
    if (rows.length > 0 && rows.every((row) => row.done)) checks[checkId] = true;
    saveDay({ ...progress, checks, log: mergeLog(progress.log, { lifts }) });
  };

  const loggedKm = (() => {
    const n = Number(progress.log.distance);
    return Number.isFinite(n) && n > 0 ? n : null;
  })();
  const finishSec = parseDuration(progress.log.finishTime ?? "");
  const autoPace = loggedKm && finishSec ? paceFrom(loggedKm, finishSec, unit) : null;
  useEffect(() => {
    const n = Number(progress.log.distance);
    setDistanceDraft(Number.isFinite(n) && n > 0 ? fmtNum(distValue(n, unit)) : "");
  }, [day.iso, progress.log.distance, unit]);

  const goWeek = (delta: number) => {
    const nextWeek = Math.max(1, Math.min(11, day.week + delta));
    const list = daysInWeek(nextWeek);
    const todayInWeek = list.find((d) => d.iso === todayIso);
    setIndex((todayInWeek ?? list[0]).i);
  };

  return (
    <div className="stack">
      <section className="countdown card">
        <div>
          <p className="eyebrow">Race day · Dodger Stadium · 7:00 AM</p>
          <h1>{!now ? "Race countdown" : count.started ? "Race day" : `${count.days} days to go`}</h1>
          <p className="muted">
            {!now
              ? "Sunday, March 7, 2027 · 7:00 AM"
              : count.started
                ? "Sunday, March 7, 2027"
                : `${count.hours}h ${String(count.minutes).padStart(2, "0")}m ${String(count.seconds).padStart(2, "0")}s · goal 4:30:00`}
          </p>
        </div>
        <div className="count-grid" aria-hidden={!now || count.started}>
          <CountBit n={now ? count.days : 0} label="Days" />
          <CountBit n={now ? count.hours : 0} label="Hrs" />
          <CountBit n={now ? count.minutes : 0} label="Min" />
          <CountBit n={now ? count.seconds : 0} label="Sec" />
        </div>
      </section>

      <section className="week-strip card">
        <div className="week-nav">
          <button type="button" className="ghost" onClick={() => goWeek(-1)} disabled={day.week === 1} aria-label="Previous week">
            ‹
          </button>
          <strong>Week {week.n}</strong>
          <button type="button" className="ghost" onClick={() => goWeek(1)} disabled={day.week === 11} aria-label="Next week">
            ›
          </button>
          <button type="button" className="ghost today-btn" onClick={() => setIndex(liveToday)}>
            Today
          </button>
        </div>
        <div className={`week-days ${weekDays.length > 7 ? "many" : ""}`} role="listbox" aria-label="Days this week">
          {weekDays.map((d) => {
            const selected = d.i === day.i;
            const isToday = d.iso === todayIso;
            const done = !!days[d.iso]?.done;
            const kind = isRun(d) ? "run" : isLift(d) ? "lift" : "rest";
            return (
              <button
                key={d.iso}
                type="button"
                role="option"
                aria-selected={selected}
                className={`week-day ${selected ? "selected" : ""} ${isToday ? "today" : ""} ${done ? "done" : ""}`}
                onClick={() => setIndex(d.i)}
              >
                <span>{weekdayShort(d.i)}</span>
                <strong>{dayNumber(d.i)}</strong>
                <i className={`pip ${kind}`} aria-hidden="true" />
                {done ? <em>✓</em> : null}
              </button>
            );
          })}
        </div>
      </section>

      <MuscleMap day={day} />

      <article className={`workout card kind-${day.kind}`}>
        <div className="workout-head">
          <div>
            <p className="eyebrow">
              Week {week.n} · {week.phase}
              {week.tag ? ` · ${week.tag}` : ""}
            </p>
            <h2>{day.label}</h2>
            <p className="workout-title">{conv(day.title, unit)}</p>
          </div>
          <div className="workout-meta">
            <span className={`badge kind-${day.kind}`}>{KIND_LABEL[day.kind]}</span>
            {day.km > 0 ? <strong>{dist(day.km, unit)}</strong> : null}
            {day.core ? <span className="badge core">{day.core.tag}</span> : null}
          </div>
        </div>

        {day.note ? <p className="note">{conv(day.note, unit)}</p> : null}

        <ul className="segments">
          {segments.map((seg) => {
            const checked = !!progress.checks[seg.id];
            const exerciseIndex = day.exercises.indexOf(seg.label);
            return (
              <li key={seg.id}>
                <button
                  type="button"
                  className={`check-row ${checked ? "checked" : ""}`}
                  onClick={() => toggleCheck(seg.id)}
                  aria-pressed={checked}
                >
                  <span className="box" aria-hidden="true">
                    {checked ? "✓" : ""}
                  </span>
                  <span>
                    <strong>{seg.label}</strong>
                    {seg.detail ? <em>{conv(seg.detail, unit)}</em> : null}
                  </span>
                </button>
                {seg.group === "lift" && exerciseIndex >= 0 ? (
                  <LiftSets
                    name={seg.label}
                    rows={normalizeLift(progress.log.lifts?.[seg.label])}
                    onChange={(rows) => saveSets(seg.label, seg.id, rows)}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>

        <button type="button" className={`done-btn ${progress.done ? "on" : ""}`} onClick={toggleDone}>
          {progress.done ? "Day complete" : "Mark day done"}
        </button>
      </article>

      <section className="card log-card">
        <h3>Log this session</h3>
        {isRun(day) ? (
          <div className="form-grid">
            <label>
              Actual distance ({unit})
              <input
                inputMode="decimal"
                value={distanceDraft}
                onChange={(e) => setDistanceDraft(e.target.value)}
                onBlur={() => {
                  const raw = distanceDraft.trim();
                  const n = Number(raw);
                  if (!raw) updateLog({ distance: "" });
                  else if (Number.isFinite(n) && n > 0) updateLog({ distance: String(toKm(n, unit)) });
                }}
                placeholder={fmtNum(distValue(day.km, unit))}
              />
            </label>
            <label>
              Finish time
              <input
                value={progress.log.finishTime ?? ""}
                onChange={(e) => updateLog({ finishTime: e.target.value })}
                placeholder="h:mm:ss or mm:ss"
              />
            </label>
            <p className="pace-readout">
              Pace {autoPace ?? "—"}
              {finishSec ? ` · ${formatDuration(finishSec)}` : ""}
            </p>
          </div>
        ) : null}

        {isLift(day) ? <p className="muted">Log weight and reps for each set under the exercise above.</p> : null}

        {day.core ? (
          <label className="inline-check">
            <input
              type="checkbox"
              checked={!!progress.log.coreDone}
              onChange={(e) => updateLog({ coreDone: e.target.checked })}
            />
            Core & Hip Stability done
          </label>
        ) : null}

        <fieldset className="feel">
          <legend>How it felt</legend>
          <div className="feel-row">
            {FEELS.map((feel) => (
              <button
                key={feel}
                type="button"
                className={progress.log.feel === feel ? "on" : ""}
                onClick={() => updateLog({ feel })}
              >
                {feel}
              </button>
            ))}
          </div>
        </fieldset>

        <label>
          Notes
          <textarea
            rows={3}
            value={progress.log.notes ?? ""}
            onChange={(e) => updateLog({ notes: e.target.value })}
            placeholder="Splits, loads, weather, how the legs felt…"
          />
        </label>
      </section>

      <p className="muted center">
        Need a rest clock between sets? <Link href="/timer">Open the timer</Link>
      </p>
    </div>
  );
}

function CountBit({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <strong>{String(n).padStart(2, "0")}</strong>
      <span>{label}</span>
    </div>
  );
}

function LiftSets({
  name,
  rows,
  onChange,
}: {
  name: string;
  rows: LiftSet[];
  onChange: (rows: LiftSet[]) => void;
}) {
  return (
    <div className="set-list" aria-label={`${name} sets`}>
      {rows.map((row, i) => (
        <div key={i} className={`set-row ${row.done ? "done" : ""}`}>
          <span>Set {i + 1}</span>
          <input
            inputMode="decimal"
            placeholder="Weight"
            aria-label={`${name} set ${i + 1} weight`}
            value={row.weight}
            onChange={(e) => onChange(rows.map((item, idx) => (idx === i ? { ...item, weight: e.target.value } : item)))}
          />
          <input
            inputMode="text"
            placeholder="Reps"
            aria-label={`${name} set ${i + 1} reps`}
            value={row.reps}
            onChange={(e) => onChange(rows.map((item, idx) => (idx === i ? { ...item, reps: e.target.value } : item)))}
          />
          <button
            type="button"
            className={`set-check ${row.done ? "on" : ""}`}
            aria-pressed={row.done}
            aria-label={`${name} set ${i + 1} done`}
            onClick={() => onChange(rows.map((item, idx) => (idx === i ? { ...item, done: !item.done } : item)))}
          >
            {row.done ? "✓" : ""}
          </button>
          <button
            type="button"
            className="set-remove"
            aria-label={`Remove ${name} set ${i + 1}`}
            disabled={rows.length <= 1}
            onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        className="ghost add-set"
        disabled={rows.length >= 12}
        onClick={() => onChange([...rows, emptySet()])}
      >
        + Add set
      </button>
    </div>
  );
}

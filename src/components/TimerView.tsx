"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Mode = "rest" | "interval";

const PRESETS = [30, 45, 60, 90, 120, 180];

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
    window.setTimeout(() => void ctx.close(), 300);
  } catch {
    /* audio unavailable */
  }
  if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
}

export function TimerView() {
  const [mode, setMode] = useState<Mode>("rest");
  const [restSec, setRestSec] = useState(90);
  const [workSec, setWorkSec] = useState(30);
  const [rounds, setRounds] = useState(6);
  const [left, setLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<"work" | "rest">("rest");
  const [round, setRound] = useState(1);
  const tick = useRef<number | null>(null);

  const total = mode === "rest" ? restSec : phase === "work" ? workSec : restSec;
  const pct = total > 0 ? ((total - left) / total) * 100 : 0;

  useEffect(() => {
    if (!running) return;
    tick.current = window.setInterval(() => {
      setLeft((prev) => {
        if (prev > 1) return prev - 1;
        beep();
        if (mode === "rest") {
          setRunning(false);
          return 0;
        }
        if (phase === "work") {
          setPhase("rest");
          return restSec;
        }
        if (round >= rounds) {
          setRunning(false);
          return 0;
        }
        setRound((r) => r + 1);
        setPhase("work");
        return workSec;
      });
    }, 1000);
    return () => {
      if (tick.current) window.clearInterval(tick.current);
    };
  }, [running, mode, phase, restSec, workSec, round, rounds]);

  const label = useMemo(() => {
    const m = Math.floor(left / 60);
    const s = left % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }, [left]);

  const start = () => {
    if (left === 0) reset();
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setRound(1);
    if (mode === "rest") {
      setPhase("rest");
      setLeft(restSec);
    } else {
      setPhase("work");
      setLeft(workSec);
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">Gym floor · strides · core holds</p>
        <h1>Rest & interval timer</h1>
        <div className="filters">
          <button type="button" className={mode === "rest" ? "on" : ""} onClick={() => { setMode("rest"); setRunning(false); setLeft(restSec); setPhase("rest"); }}>
            Rest
          </button>
          <button type="button" className={mode === "interval" ? "on" : ""} onClick={() => { setMode("interval"); setRunning(false); setPhase("work"); setLeft(workSec); setRound(1); }}>
            Intervals
          </button>
        </div>
      </section>

      <section className="card timer-card">
        <div className="ring" style={{ ["--pct" as string]: `${pct}%` }}>
          <div>
            <p className="eyebrow">{mode === "interval" ? `${phase} · round ${round}/${rounds}` : "Rest"}</p>
            <strong className="clock" aria-live="polite">
              {label}
            </strong>
          </div>
        </div>
        <div className="timer-actions">
          <button type="button" className="done-btn" onClick={() => (running ? setRunning(false) : start())}>
            {running ? "Pause" : "Start"}
          </button>
          <button type="button" className="ghost" onClick={reset}>
            Reset
          </button>
        </div>
      </section>

      <section className="card">
        {mode === "rest" ? (
          <>
            <h2>Rest between sets</h2>
            <div className="preset-row">
              {PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={restSec === sec ? "on" : ""}
                  onClick={() => {
                    setRestSec(sec);
                    setLeft(sec);
                    setRunning(false);
                  }}
                >
                  {sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`}
                </button>
              ))}
            </div>
            <label>
              Custom seconds
              <input
                inputMode="numeric"
                value={restSec}
                onChange={(e) => {
                  const n = Math.max(1, Math.min(900, Number(e.target.value) || 1));
                  setRestSec(n);
                  setLeft(n);
                  setRunning(false);
                }}
              />
            </label>
          </>
        ) : (
          <div className="form-grid">
            <label>
              Work seconds
              <input
                inputMode="numeric"
                value={workSec}
                onChange={(e) => {
                  const n = Math.max(1, Math.min(600, Number(e.target.value) || 1));
                  setWorkSec(n);
                  if (!running) setLeft(n);
                }}
              />
            </label>
            <label>
              Rest seconds
              <input
                inputMode="numeric"
                value={restSec}
                onChange={(e) => setRestSec(Math.max(1, Math.min(600, Number(e.target.value) || 1)))}
              />
            </label>
            <label>
              Rounds
              <input
                inputMode="numeric"
                value={rounds}
                onChange={(e) => setRounds(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
              />
            </label>
            <p className="muted">Use 20–30s work for strides or core holds, then the rest you need before the next rep.</p>
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { Day } from "@/lib/plan";
import { MUSCLE_LABEL, musclesFor, type MuscleId } from "@/lib/muscles";
import { AnatomyViewer } from "./AnatomyViewer";

export function MuscleMap({ day }: { day: Day }) {
  const plan = musclesFor(day);
  const [pulse, setPulse] = useState<MuscleId | null>(null);
  const pulseTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pulseTimer.current) window.clearTimeout(pulseTimer.current);
    };
  }, []);

  function pulseMuscle(id: MuscleId) {
    setPulse(id);
    if (pulseTimer.current) window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => setPulse(null), 1400);
  }

  const active = plan.recovery ? [] : plan.muscles;

  return (
    <section className={`muscle-hero card ${plan.recovery ? "recovery" : ""}`}>
      <div className="muscle-hero-head">
        <div>
          <p className="eyebrow">{plan.recovery ? "Recovery state" : "Target muscles"}</p>
          <h2>{plan.recovery ? "Recovery day" : "Anatomical muscle map"}</h2>
        </div>
      </div>

      <div className="anatomy-stage" aria-label="Rotating 3D anatomical muscle figure">
        <AnatomyViewer active={active} pulse={pulse} />
      </div>

      <div className="muscle-tags">
        {plan.muscles.map((id) => (
          <button
            key={id}
            type="button"
            className={pulse === id ? "pulse" : ""}
            aria-pressed={pulse === id}
            onClick={() => pulseMuscle(id)}
          >
            {MUSCLE_LABEL[id]}
          </button>
        ))}
        {plan.tags.includes("Mobility") ? <span>Mobility</span> : null}
        {plan.recovery ? <span>Recovery</span> : null}
      </div>
    </section>
  );
}

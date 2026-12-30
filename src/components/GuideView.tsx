"use client";

import { CORE_MOVES_LIST, CORE_TARGETS, L1_EXERCISES, L2_EXERCISES, L3_EXERCISES } from "@/lib/plan";
import { conv, dist } from "@/lib/units";
import { useStore } from "./store";

export function GuideView() {
  const { unit } = useStore();

  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">Reference</p>
        <h1>Pace, strength, race day</h1>
        <p className="muted">Calibrated for a 4:30 marathon · {conv("6:24/km", unit)}</p>
      </section>

      <section className="card">
        <h2>Pace zones</h2>
        <div className="guide-table">
          <div>
            <strong>Easy / Long</strong>
            <span>{conv("6:55–7:25/km", unit)}</span>
            <em>Conversational; protects your legs</em>
          </div>
          <div>
            <strong>Marathon Pace</strong>
            <span>{conv("6:20–6:25/km", unit)}</span>
            <em>Goal race pace, controlled. Average goal is {conv("6:24/km", unit)}</em>
          </div>
          <div>
            <strong>Tempo</strong>
            <span>
              {conv("6:30–6:40/km", unit)} → {conv("5:55–6:10/km", unit)}
            </span>
            <em>Starts near your current tempo, builds past marathon pace</em>
          </div>
          <div>
            <strong>Intervals</strong>
            <span>{conv("4:45–5:25/km", unit)}</span>
            <em>{conv("Hard but controlled (85–90% effort): 400s at 4:45–5:00, 800s at 5:00–5:15, 1 km reps at 5:10–5:25", unit)}</em>
          </div>
        </div>
        <p className="note">
          Keep easy and long runs truly easy ({conv("6:55–7:25/km", unit)}) so your legs recover between lift days. Skip heavy
          lower-body lifting the day before a long run, tempo or intervals. If you feel sharp or lasting pain, stop the session
          and take an extra easy day rather than pushing on.
        </p>
      </section>

      <section className="card">
        <h2>Strength & Core Guide</h2>
        <p className="muted">L1, L2 and L3 are your current sessions. Lift days sit between runs, so the next day's run decides which one you do.</p>
        <div className="split-grid">
          <article>
            <h3>L1 · Upper Body</h3>
            <ol>
              {L1_EXERCISES.map((ex) => (
                <li key={ex}>{ex}</li>
              ))}
            </ol>
          </article>
          <article>
            <h3>L2 · Upper Rings + Bilateral Legs</h3>
            <ol>
              {L2_EXERCISES.map((ex) => (
                <li key={ex}>{ex}</li>
              ))}
            </ol>
          </article>
          <article>
            <h3>L3 · Unilateral Legs + Runner Prehab</h3>
            <ol>
              {L3_EXERCISES.map((ex) => (
                <li key={ex}>{ex}</li>
              ))}
            </ol>
          </article>
        </div>
        <div className="guide-table">
          <div>
            <strong>Day before every long run</strong>
            <em>L1: no leg work, so your legs are fresh for the long run</em>
          </div>
          <div>
            <strong>Day after every long run</strong>
            <em>Full rest · post-long-run recovery. Optional easy walk, light mobility, or compression boots. Exception: Fri, Jan 1 is rings only before the VO2 Max test.</em>
          </div>
          <div>
            <strong>Other lift days, Dec 23–Feb 18</strong>
            <em>L2 and L3 alternate, with a full rest day after each long run</em>
          </div>
          <div>
            <strong>Wed, Dec 30–Sun, Jan 3 · VO2 Max week</strong>
            <em>L1 on Dec 30, 17 km long run on Dec 31, rings only on Jan 1 before 5 PM, then full rest. DEXA at 5:00 PM and VO2 Max at 5:10 PM on Sun, Jan 3. The 9 km tempo is dropped.</em>
          </div>
          <div>
            <strong>Sun, Feb 14, after the {dist(32, unit)} peak run</strong>
            <em>Full rest. Gentle Hip Airplanes and mobility only.</em>
          </div>
          <div>
            <strong>Taper week, Feb 21–27</strong>
            <em>Full rest after the Feb 21 long run; L3 at 50–60% volume on Feb 24; L1 on Feb 26</em>
          </div>
          <div>
            <strong>Race week, Mar 2 and Mar 4</strong>
            <em>Light L1, then L2 upper rings only; optional light tibialis / calf activation</em>
          </div>
          <div>
            <strong>Fri, Mar 5 and Sat, Mar 6</strong>
            <em>Shakeout run Friday; full rest Saturday, no lifting</em>
          </div>
        </div>
        <p>
          L1 before each long run keeps the hardest leg sessions away from your longest runs. The running is what gets you to
          4:30, so legs should never be sore going into a long run.
        </p>

        <h3>Core & Hip Stability</h3>
        <p className="muted">Twice a week: once after a run, once at the end of L1. Never before a run.</p>
        <ol className="core-list">
          {CORE_MOVES_LIST.map((move, index) => (
            <li key={move}>
              {move} <span className="muted">({CORE_TARGETS[index]})</span>
            </li>
          ))}
        </ol>
        <div className="guide-table">
          <div>
            <strong>After one tempo or intervals run each week</strong>
            <em>Full circuit, post-run: Dec 22, Dec 29, Jan 4, Jan 12, Jan 18, Jan 26, Feb 1, Feb 9, Feb 17</em>
          </div>
          <div>
            <strong>End of each L1 day, before a long run</strong>
            <em>Full circuit; Copenhagens and GHD Lower Back Extensions moderate, 2 controlled sets, not to failure</em>
          </div>
          <div>
            <strong>Sun, Feb 14, after the {dist(32, unit)} peak run</strong>
            <em>Full rest day</em>
          </div>
          <div>
            <strong>Taper week, Feb 21–27</strong>
            <em>1–2 easy sets, well shy of failure (Feb 25 post-run, Feb 26 end of L1)</em>
          </div>
          <div>
            <strong>Race week, Tue, Mar 2</strong>
            <em>Light Hip Airplanes and mobility only; no GHD Reverse Crunches, Copenhagens or GHD Lower Back Extensions</em>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>LA Marathon Race Guide</h2>
        <p className="muted">
          Stadium to the Stars · Dodger Stadium to Santa Monica Blvd at Avenue of the Stars, Century City. Rolling, with about
          290 m of climbing; mile markers follow the 2026 route.
        </p>
        <div className="guide-table course">
          <div>
            <strong>{conv("0–7 km", unit)}</strong>
            <span>Down from Dodger Stadium through Chinatown and DTLA; punchy drops early</span>
            <em>Hold back: slightly slower than goal pace, brake on the descents</em>
          </div>
          <div>
            <strong>{conv("7–13.5 km", unit)}</strong>
            <span>Sunset Blvd rollers through Echo Park and Silver Lake; steepest climb near {conv("8 km", unit)}</span>
            <em>Run by effort, not pace, on the climbs</em>
          </div>
          <div>
            <strong>{conv("13.5–19.5 km", unit)}</strong>
            <span>Hollywood Blvd and the Walk of Fame, mostly flat</span>
            <em>Settle into {conv("6:24/km", unit)}; don't surge with the crowds</em>
          </div>
          <div>
            <strong>{conv("19.5–27 km", unit)}</strong>
            <span>Sunset Strip, then a steep drop on N San Vicente just past halfway, into Beverly Hills</span>
            <em>Short, light steps on the drop; halfway in about 2:15</em>
          </div>
          <div>
            <strong>{conv("27–35.5 km", unit)}</strong>
            <span>Santa Monica Blvd, long and straight; gentle drag near Century City around {conv("32 km", unit)}</span>
            <em>Where the race starts: stay relaxed, fuel on schedule</em>
          </div>
          <div>
            <strong>{conv("35.5–42.2 km", unit)}</strong>
            <span>Downhill stretches, flat finish, one small rise near {conv("41.8 km", unit)}</span>
            <em>Use what's left; finish strong in Century City</em>
          </div>
        </div>

        <h3>Race-day pacing</h3>
        <p className="muted">Even splits at goal pace; aim to reach halfway in about 2:15.</p>
        <div className="week-table">
          <div>
            <span>{conv("5 km", unit)}</span>
            <span>0:32:20</span>
            <span>Slightly easy out of the stadium</span>
          </div>
          <div>
            <span>{conv("10 km", unit)}</span>
            <span>1:04:10</span>
            <span>Settle after the rollers</span>
          </div>
          <div>
            <span>Half · {dist(21.1, unit)}</span>
            <span>2:15:00</span>
            <span>On pace</span>
          </div>
          <div>
            <span>{conv("30 km", unit)}</span>
            <span>3:12:00</span>
            <span>Hold steady, keep fueling</span>
          </div>
          <div>
            <span>{conv("35 km", unit)}</span>
            <span>3:44:00</span>
            <span>Stay relaxed on the drag</span>
          </div>
          <div>
            <span>{conv("40 km", unit)}</span>
            <span>4:16:00</span>
            <span>Push if you have it</span>
          </div>
          <div>
            <span>Finish · {dist(42.2, unit)}</span>
            <span>4:30:00</span>
            <span>{conv("6:24/km", unit)} average</span>
          </div>
        </div>

        <h3>Fueling and hydration</h3>
        <div className="guide-table">
          <div>
            <strong>Long runs from Dec 31</strong>
            <em>{conv("Practise a gel; from 23 km on, take one every 35–40 min (about 30–60 g carbs per hour)", unit)}</em>
          </div>
          <div>
            <strong>Dress rehearsal, Feb 13</strong>
            <em>Same breakfast, same gels, same timing as race day</em>
          </div>
          <div>
            <strong>During the race</strong>
            <em>Gel every 35–40 min from about 40 min in; sip water or electrolytes at aid stations</em>
          </div>
          <div>
            <strong>Race week</strong>
            <em>Carb-rich meals from Wed, Mar 3, carb-load Fri, Mar 5; normal portions, less fibre; drink to thirst</em>
          </div>
          <div>
            <strong>Race morning</strong>
            <em>Familiar carb breakfast 2.5–3 hours before the 7:00 AM start</em>
          </div>
        </div>

        <h3>Typical March weather</h3>
        <p>
          The full field starts at 7:00 AM, just before sunrise. Starts are typically in the low 40s °F (about 5–7 °C), warming
          into the 60s °F (mid-to-high teens °C) later in the morning, so wear a throwaway layer in the corral.
        </p>
      </section>

      <p className="anatomy-credit">3D anatomy adapted from Z-Anatomy (CC BY-SA 4.0), based on BodyParts3D.</p>
    </div>
  );
}

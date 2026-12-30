export type Kind =
  | "intervals"
  | "tempo"
  | "easy"
  | "mp"
  | "long"
  | "race"
  | "upper"
  | "lower"
  | "light"
  | "rest";

export type LiftCode = "L1" | "L2" | "L3" | "L1light" | "L2t" | "L3t" | "L1race" | "L2race" | "L2pre";
export type LiftPlanCode = LiftCode | "rest";

export interface CoreAdd {
  tag: string;
  text: string;
}

export interface Day {
  i: number;
  iso: string;
  label: string;
  week: number;
  kind: Kind;
  title: string;
  km: number;
  wu?: string;
  main: string;
  cd?: string;
  note?: string;
  core?: CoreAdd;
  lift?: LiftCode;
  exercises: string[];
}

export interface WeekInfo {
  n: number;
  range: string;
  phase: string;
  focus: string;
  tag?: "cutback" | "peak" | "taper" | "race";
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const PLAN_START = "2026-12-22";
export const PLAN_END = "2027-03-07";
export const RACE_ISO = "2027-03-07";
export const RACE_START_LOCAL = "2027-03-07T07:00:00";
export const RACE_TZ = "America/Los_Angeles";

export function dateOf(i: number): Date {
  return new Date(Date.UTC(2026, 11, 22) + i * 86400000);
}

export function labelOf(i: number): string {
  const d = dateOf(i);
  return DOW[d.getUTCDay()] + ", " + MON[d.getUTCMonth()] + " " + d.getUTCDate();
}

export function isoOf(i: number): string {
  return dateOf(i).toISOString().slice(0, 10);
}

const WEEK_START = [0, 5, 12, 19, 26, 33, 40, 47, 54, 61, 68];

export function weekOf(i: number): number {
  let w = 1;
  for (let k = 0; k < WEEK_START.length; k++) if (i >= WEEK_START[k]) w = k + 1;
  return w;
}

export function daysInWeek(week: number): Day[] {
  return DAYS.filter((d) => d.week === week);
}

export function weekdayShort(i: number): string {
  return DOW[dateOf(i).getUTCDay()];
}

export function dayNumber(i: number): number {
  return dateOf(i).getUTCDate();
}

interface RunSpec {
  kind: Kind;
  title: string;
  km: number;
  wu?: string;
  main: string;
  cd?: string;
  note?: string;
}

export const RUNS: Record<number, RunSpec> = {
  0: { kind: "intervals", title: "Intervals · 400s with walk breaks", km: 8.8, wu: "2 km easy", main: "8 × (400 m run at about 5:50–6:05/km, 200 m walk)", cd: "2 km easy", note: "Your current session, kept as is to start." },
  2: { kind: "tempo", title: "Tempo · slower than marathon pace", km: 8, wu: "2 km easy", main: "4 km tempo at 6:30–6:40/km, comfortably hard", cd: "2 km easy" },
  4: { kind: "long", title: "Long easy run", km: 15, main: "15 km easy at 6:55–7:25/km, conversational", cd: "Walk 5 min, stretch" },
  6: { kind: "intervals", title: "Intervals · 400s with jog recoveries", km: 8.6, wu: "2 km easy", main: "8 × (400 m at 4:45–5:00/km, 200 m easy jog)", cd: "2 km easy", note: "Swap the walk breaks for an easy jog. Hard but controlled, about 85–90% effort, not your 14 km/h max." },
  8: { kind: "tempo", title: "Tempo · at marathon pace", km: 9, wu: "2 km easy", main: "5 km at 6:25–6:35/km", cd: "2 km easy" },
  10: { kind: "long", title: "Long easy run", km: 17, main: "17 km easy at 6:55–7:25/km", cd: "Walk 5 min, stretch", note: "First long run to practise taking a gel." },
  12: { kind: "intervals", title: "Intervals · 800 m repeats", km: 10.8, wu: "2 km easy + 4 × 100 m strides", main: "6 × (800 m at 5:05–5:15/km, 400 m easy jog)", cd: "2 km easy" },
  14: { kind: "tempo", title: "Tempo · at marathon pace", km: 10, wu: "2 km easy", main: "6 km at 6:20–6:30/km", cd: "2 km easy" },
  16: { kind: "easy", title: "Easy run", km: 8, main: "8 km easy at 6:55–7:25/km + 4 × 100 m strides" },
  18: { kind: "long", title: "Long run with marathon-pace finish", km: 20, main: "17 km easy, then 3 km at 6:20–6:25/km", cd: "Walk 5 min" },
  20: { kind: "intervals", title: "Intervals · lighter (cutback)", km: 7.4, wu: "2 km easy", main: "6 × (400 m at 4:45–5:00/km, 200 m easy jog)", cd: "2 km easy" },
  22: { kind: "tempo", title: "Tempo · shorter (cutback)", km: 8, wu: "2 km easy", main: "4 km at 6:15–6:25/km", cd: "2 km easy" },
  24: { kind: "long", title: "Long easy run · cutback", km: 16, main: "16 km easy at 6:55–7:25/km", cd: "Walk 5 min" },
  26: { kind: "intervals", title: "Intervals · 1 km repeats", km: 10.6, wu: "2 km easy + 4 × 100 m strides", main: "5 × (1 km at 5:15–5:25/km, 400 m easy jog)", cd: "2 km easy" },
  28: { kind: "tempo", title: "Cruise intervals", km: 10.7, wu: "2 km easy", main: "3 × 2 km at 6:10–6:20/km, 400 m easy jog between", cd: "2 km easy" },
  30: { kind: "easy", title: "Easy run", km: 9, main: "9 km easy at 6:55–7:25/km + 4 × 100 m strides" },
  32: { kind: "long", title: "Long run with marathon pace", km: 23, main: "8 km easy, 6 km at 6:20–6:25/km, 9 km easy", cd: "Walk 5 min", note: "Gel every 35–40 min." },
  34: { kind: "intervals", title: "Intervals · 800 m repeats", km: 10.8, wu: "2 km easy + 4 × 100 m strides", main: "6 × (800 m at 5:00–5:10/km, 400 m easy jog)", cd: "2 km easy" },
  36: { kind: "tempo", title: "Tempo · faster than marathon pace", km: 11, wu: "2 km easy", main: "7 km at 6:05–6:15/km", cd: "2 km easy" },
  38: { kind: "long", title: "Long run with marathon pace", km: 26, main: "10 km easy, 8 km at 6:20–6:25/km, 8 km easy", cd: "Walk 5 min", note: "Gel every 35–40 min." },
  40: { kind: "intervals", title: "Intervals · 1 km repeats", km: 10.6, wu: "2 km easy + 4 × 100 m strides", main: "5 × (1 km at 5:10–5:20/km, 400 m easy jog)", cd: "2 km easy" },
  42: { kind: "tempo", title: "Tempo · faster than marathon pace", km: 12, wu: "2 km easy", main: "8 km at 5:55–6:10/km", cd: "2 km easy" },
  44: { kind: "easy", title: "Easy run", km: 10, main: "10 km easy at 6:55–7:25/km + 4 × 100 m strides" },
  46: { kind: "long", title: "Long run with marathon pace", km: 29, main: "10 km easy, 10 km at 6:20–6:25/km, 9 km easy", cd: "Walk 5 min", note: "Full race fueling rehearsal: same breakfast, gels every 35–40 min." },
  48: { kind: "intervals", title: "Intervals · 1 km repeats", km: 9.2, wu: "2 km easy + 4 × 100 m strides", main: "4 × (1 km at 5:10–5:25/km, 400 m easy jog)", cd: "2 km easy" },
  50: { kind: "mp", title: "Marathon-pace run", km: 10, wu: "2 km easy", main: "6 km at 6:20–6:25/km", cd: "2 km easy" },
  52: { kind: "long", title: "Peak long run · dress rehearsal", km: 32, main: "12 km easy, 12 km at 6:20–6:25/km, 8 km easy", cd: "Walk 5–10 min", note: "Wear your race shoes, eat your race breakfast, take gels every 35–40 min." },
  54: { kind: "easy", title: "Easy recovery run", km: 8, main: "8 km easy at 7:05–7:25/km" },
  56: { kind: "intervals", title: "Intervals · 800 m repeats", km: 9.6, wu: "2 km easy + 4 × 100 m strides", main: "5 × (800 m at 5:00–5:15/km, 400 m easy jog)", cd: "2 km easy" },
  58: { kind: "mp", title: "Marathon-pace run", km: 9, wu: "2 km easy", main: "5 km at 6:20–6:25/km", cd: "2 km easy" },
  60: { kind: "long", title: "Long run · taper begins", km: 24, main: "16 km easy, then 8 km at 6:20–6:25/km", cd: "Walk 5 min" },
  62: { kind: "easy", title: "Easy run + strides", km: 8, main: "8 km easy at 6:55–7:25/km + 6 × 100 m strides" },
  64: { kind: "mp", title: "Marathon-pace run", km: 8, wu: "2 km easy", main: "4 km at 6:20–6:25/km", cd: "2 km easy" },
  66: { kind: "long", title: "Long easy run · taper", km: 16, main: "14 km easy, last 2 km at 6:20–6:25/km", cd: "Walk 5 min" },
  68: { kind: "easy", title: "Easy run + strides", km: 6, main: "6 km easy at 6:55–7:25/km + 4 × 100 m strides" },
  70: { kind: "mp", title: "Marathon-pace sharpener", km: 6, wu: "1.5 km easy", main: "3 km at 6:20–6:25/km", cd: "1.5 km easy" },
  72: { kind: "easy", title: "Shakeout run", km: 4, main: "4 km very easy at 7:05–7:25/km + 4 × 100 m strides", note: "Lay out race kit and gels tonight." },
  74: { kind: "rest", title: "Full rest · gear and bib prep", km: 0, main: "Full rest. Optional 15-min very easy shakeout jog only if your legs feel good.", cd: "10 min mobility", note: "Prep race gear and gels, confirm bib and start logistics, keep meals carb-rich, early night." },
  75: { kind: "race", title: "LA Marathon · goal 4:30:00", km: 42.2, wu: "7:00 AM start at Dodger Stadium", main: "42.2 km at 6:24/km (10:18/mi). See the race-day plan below.", note: "Finish on Santa Monica Blvd at Avenue of the Stars, Century City." },
};

export const L1_EXERCISES = [
  "Vertical Pull",
  "Horizontal Push",
  "Horizontal Pull",
  "Vertical Push",
  "Biceps / Triceps / Forearms",
];
export const L2_EXERCISES = [
  "Ring Dips",
  "Ring Pullups",
  "Shoulder Raises / Rear Delts",
  "Belt Squat",
  "Safety Bar Front Squats",
];
export const L3_EXERCISES = [
  "SL Dumbbell Eccentric",
  "Bulgarian Split Squats",
  "SL Leg Extension",
  "SL Dumbbell RDLs",
  "Tibialis / Bent-Knee Calf Raises",
];
export const L2_RACE_EXERCISES = ["Ring Dips", "Ring Pullups", "Shoulder Raises / Rear Delts"];

export const L1_MAIN = "Vertical Pull · Horizontal Push · Horizontal Pull · Vertical Push · Biceps / Triceps / Forearms";
export const L2_MAIN = "Ring Dips · Ring Pullups · Shoulder Raises / Rear Delts · Belt Squat · Safety Bar Front Squats";
export const L3_MAIN = "SL Dumbbell Eccentric · Bulgarian Split Squats · SL Leg Extension · SL Dumbbell RDLs · Tibialis / Bent-Knee Calf Raises";
export const L2_RINGS = "Ring Dips · Ring Pullups · Shoulder Raises / Rear Delts (skip Belt Squat and Safety Bar Front Squats)";

// Lift split per original lift day. L1 goes the day before every long run; full rest goes the day after every long run.
// Calendar dates after Dec 28 are shifted forward one day in the DAYS builder.
export const LIFT_PLAN: Record<number, LiftPlanCode> = {
  1: "L2", 3: "L1", 5: "L3", 7: "L2", 9: "L1", 11: "rest", 13: "L2", 15: "L3", 17: "L1",
  19: "rest", 21: "L2", 23: "L1", 25: "rest", 27: "L3", 29: "L2", 31: "L1", 33: "rest", 35: "L3",
  37: "L1", 39: "rest", 41: "L2", 43: "L3", 45: "L1", 47: "rest", 49: "L2", 51: "L1", 53: "rest",
  55: "L3", 57: "L2", 59: "L1",
  61: "rest", 63: "L3t", 65: "L1", 67: "rest",
  69: "L1race", 71: "L2race",
};

function exercisesFor(code: LiftPlanCode | undefined, i: number): string[] {
  if (i === 73 || code === "rest") return [];
  if (code === "L1" || code === "L1light" || code === "L1race") return [...L1_EXERCISES];
  if (code === "L2" || code === "L2t") return [...L2_EXERCISES];
  if (code === "L3" || code === "L3t") return [...L3_EXERCISES];
  if (code === "L2race" || code === "L2pre") return [...L2_RACE_EXERCISES];
  return [];
}

function liftFor(i: number): RunSpec & { lift?: LiftCode } {
  if (i === 73) {
    return {
      kind: "rest",
      title: "Rest + light mobility · carb-load",
      km: 0,
      main: "No lifting. 15–20 min of easy mobility: hips, calves, thoracic rotations. Walk if you like.",
      note: "Start carb-loading with carb-rich meals; pick up your bib at the expo if you haven't yet.",
    };
  }
  const p = LIFT_PLAN[i];
  if (p === "rest") {
    return {
      kind: "rest",
      title: "Full rest · post-long-run recovery",
      km: 0,
      main: "Full rest. Optional easy walk, light mobility, or compression boots.",
      note: "Scheduled recovery day after yesterday's long run so your legs absorb the mileage.",
    };
  }
  const next = RUNS[i + 1];
  const nextName = next
    ? next.kind === "long"
      ? "long run"
      : next.kind === "intervals"
        ? "intervals"
        : next.kind === "easy"
          ? "easy run"
          : "tempo or marathon-pace run"
    : "run";
  if (p === "L1") {
    return {
      kind: "upper",
      title: "L1 · Upper Body",
      km: 0,
      main: L1_MAIN,
      note:
        i === 65
          ? "Taper: keep L1 normal or slightly lighter. Tomorrow is your long run, so legs stay fresh."
          : "Tomorrow is your " + nextName + ", so legs stay fresh.",
      lift: p,
    };
  }
  if (p === "L1light") {
    return {
      kind: "light",
      title: "L1 · Upper Body, light + mobility",
      km: 0,
      main: L1_MAIN + ". Light loads, easy sets.",
      note: "Day after the 32 km peak long run: no leg work. 10–15 min mobility or foam rolling.",
      lift: p,
    };
  }
  if (p === "L2") {
    return { kind: "lower", title: "L2 · Upper Rings + Bilateral Legs", km: 0, main: L2_MAIN, note: "Tomorrow is a " + nextName + ".", lift: p };
  }
  if (p === "L3") {
    return { kind: "lower", title: "L3 · Unilateral Legs + Runner Prehab", km: 0, main: L3_MAIN, note: "Tomorrow is a " + nextName + ".", lift: p };
  }
  if (p === "L2t") {
    return {
      kind: "lower",
      title: "L2 · Upper Rings + Bilateral Legs · taper",
      km: 0,
      main: L2_MAIN,
      note:
        "Taper: 50–60% of normal volume, stop 3–4 reps shy of failure, and lighten or skip the Belt Squat and Safety Bar Front Squats if your legs feel heavy. Tomorrow is a " +
        nextName +
        ".",
      lift: p,
    };
  }
  if (p === "L3t") {
    return {
      kind: "lower",
      title: "L3 · Unilateral Legs + Runner Prehab · taper",
      km: 0,
      main: L3_MAIN,
      note:
        "Taper: 50–60% of normal volume, stop 3–4 reps shy of failure, and lighten the Bulgarians and RDLs if your legs feel heavy. Tomorrow is a " +
        nextName +
        ".",
      lift: p,
    };
  }
  if (p === "L1race") {
    return {
      kind: "light",
      title: "L1 · Upper Body, light · race week",
      km: 0,
      main: L1_MAIN + ". Light loads.",
      note: "Race week: no heavy lower-body work. Optional light tibialis / bent-knee calf raises for activation.",
      lift: p,
    };
  }
  return {
    kind: "light",
    title: "L2 · Upper Rings only · race week",
    km: 0,
    main: L2_RINGS + ". Light loads.",
    note: "Race week: no heavy lower-body work. Optional light tibialis / bent-knee calf raises for activation.",
    lift: p,
  };
}

export const CORE_MOVES_LIST = [
  "Hip Airplanes",
  "GHD Crunch",
  "GHD Reverse Crunch",
  "GHD Lower Back Extension",
  "45° Back Extension Side Bends",
  "Rotation Exercise",
  "Copenhagens",
  "Front Hip Flexor Raises",
];
export const CORE_TARGETS = [
  "hip stability",
  "flexion",
  "lower flexion",
  "lower back",
  "lateral flexion",
  "rotation",
  "adductors",
  "hip flexors",
];
export const CORE_MOVES =
  "Hip Airplanes (hip stability) · GHD Crunch (flexion) · GHD Reverse Crunch (lower flexion) · GHD Lower Back Extension (lower back) · 45° Back Extension Side Bends (lateral flexion) · Rotation Exercise (rotation) · Copenhagens (adductors) · Front Hip Flexor Raises (hip flexors)";
export const MOBILITY_ONLY = "Gentle Hip Airplanes and light hip mobility only. Skip the full circuit.";

export function coreMoveLabel(index: number): string {
  return CORE_MOVES_LIST[index] + " (" + CORE_TARGETS[index] + ")";
}

export const CORE: Record<number, CoreAdd> = {
  0: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  6: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  12: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  20: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  26: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  34: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  40: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  48: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  56: { tag: "+ Core", text: "After your run: " + CORE_MOVES },
  64: { tag: "+ Core · easy", text: "After your run, taper: " + CORE_MOVES + ". 1–2 easy sets, well shy of failure." },
  3: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  9: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  17: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  23: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  31: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  37: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  45: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  51: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  59: {
    tag: "+ Core",
    text:
      "At the end of L1: " +
      CORE_MOVES +
      ". Keep Copenhagens and GHD Lower Back Extensions moderate: 2 controlled sets, not to failure, so your adductors and lower back stay fresh for tomorrow's long run.",
  },
  65: { tag: "+ Core · easy", text: "At the end of L1, taper: " + CORE_MOVES + ". 1–2 easy sets, well shy of failure." },
  53: { tag: "Mobility", text: MOBILITY_ONLY + " Your legs are recovering from the 32 km peak run." },
  69: {
    tag: "Mobility",
    text: "Race week: light Hip Airplanes and hip mobility only. No GHD Reverse Crunches, Copenhagens or GHD Lower Back Extensions this week.",
  },
};

export const DAYS: Day[] = (() => {
  const out: Day[] = [];
  for (let i = 0; i <= 75; i++) {
    let spec: RunSpec & { lift?: LiftCode };
    let core: CoreAdd | undefined;
    let lift: LiftCode | undefined;
    if (i === 6) {
      spec = {
        kind: "rest",
        title: "Full rest · recovery",
        km: 0,
        main: "Full rest. Optional easy walk, light mobility, or compression boots.",
        note: "Recovery day after stacking the 15 km long run and L3 legs. Schedule from Dec 28 onward shifted forward by 1 day.",
      };
    } else if (i >= 74) {
      spec = RUNS[i];
      core = CORE[i];
    } else {
      const src = i > 6 ? i - 1 : i;
      spec = src % 2 === 0 ? RUNS[src] : liftFor(src);
      core = CORE[src];
      const planned = src % 2 === 1 ? LIFT_PLAN[src] : undefined;
      lift = planned && planned !== "rest" ? planned : undefined;
    }
    const day: Day = {
      i,
      iso: isoOf(i),
      label: labelOf(i),
      week: weekOf(i),
      kind: spec.kind,
      title: spec.title,
      km: spec.km,
      wu: spec.wu,
      main: spec.main,
      cd: spec.cd,
      note: spec.note,
      core,
      lift,
      exercises: exercisesFor(lift, i),
    };
    out.push(applyVo2Week(day));
  }
  return out.map((day, idx) => refreshTomorrowNote(day, out[idx + 1]));
})();

function tomorrowPhrase(next: Day): string {
  if (next.kind === "rest") return "a rest day";
  if (next.kind === "long") return "a long run";
  if (next.kind === "intervals") return "an intervals session";
  if (next.kind === "easy") return "an easy run";
  if (next.kind === "tempo") return "a tempo run";
  if (next.kind === "mp") return "a marathon-pace run";
  return "a run";
}

function refreshTomorrowNote(day: Day, next: Day | undefined): Day {
  if (!next || !day.note || !day.note.includes("Tomorrow is")) return day;
  const phrase = tomorrowPhrase(next);
  if (day.lift === "L1") {
    const lead = phrase.replace(/^an? /, "");
    return { ...day, note: day.note.replace(/Tomorrow is your [^,]+/, "Tomorrow is your " + lead) };
  }
  return { ...day, note: day.note.replace(/Tomorrow is an? [^.]+/, "Tomorrow is " + phrase) };
}

function applyVo2Week(day: Day): Day {
  if (day.i === 8) {
    const lift = liftFor(9);
    return {
      ...day,
      kind: lift.kind,
      title: lift.title,
      km: 0,
      wu: undefined,
      main: lift.main,
      cd: undefined,
      note: "Tomorrow is your long run, so legs stay fresh.",
      core: CORE[9],
      lift: "L1",
      exercises: [...L1_EXERCISES],
    };
  }
  if (day.i === 9) {
    const longRun = RUNS[10];
    return {
      ...day,
      kind: longRun.kind,
      title: longRun.title,
      km: longRun.km,
      wu: longRun.wu,
      main: longRun.main,
      cd: longRun.cd,
      note: "Moved up from Sat, Jan 2 for the VO2 Max test. This week's 9 km tempo is dropped, since the test is the hard effort. First long run to practise taking a gel.",
      core: undefined,
      lift: undefined,
      exercises: [],
    };
  }
  if (day.i === 10) {
    return {
      ...day,
      kind: "light",
      title: "L2 · Upper Rings only (pre-VO2 Max)",
      km: 0,
      wu: undefined,
      main: L2_RINGS,
      cd: undefined,
      note: "Finish before 5 PM. Skip Belt Squat and Safety Bar Front Squats.",
      core: undefined,
      lift: "L2pre",
      exercises: [...L2_RACE_EXERCISES],
    };
  }
  if (day.i === 11) {
    return {
      ...day,
      kind: "rest",
      title: "Full rest · pre-VO2 Max",
      km: 0,
      wu: undefined,
      main: "Full rest. No strenuous exercise before Sunday's DEXA scan and VO2 Max test.",
      cd: undefined,
      note: "Keep the 48 hours before the test easy.",
      core: undefined,
      lift: undefined,
      exercises: [],
    };
  }
  if (day.i === 12) {
    return {
      ...day,
      kind: "rest",
      title: "Rest · DEXA + VO2 Max test",
      km: 0,
      wu: undefined,
      main: "No other training. BodyStats DEXA at 5:00 PM, VO2 Max at 5:10 PM, 100 Western Battery Rd, Toronto.",
      cd: undefined,
      note: "Avoid strenuous exercise for the 48 hours before the tests.",
      core: undefined,
      lift: undefined,
      exercises: [],
    };
  }
  return day;
}

export const WEEKS: WeekInfo[] = [
  { n: 1, range: "Dec 22–26", phase: "Base", focus: "Keep your current rhythm; long run 15 km" },
  { n: 2, range: "Dec 27–Jan 2", phase: "Base", focus: "Long run moved to Thu Dec 31; tempo dropped for the VO2 Max test" },
  { n: 3, range: "Jan 3–9", phase: "Build", focus: "DEXA and VO2 Max on Jan 3; 800 m repeats on Jan 4" },
  { n: 4, range: "Jan 10–16", phase: "Build", focus: "20 km marathon-pace finish, then lighter cutback sessions" },
  { n: 5, range: "Jan 17–23", phase: "Build", focus: "1 km repeats; tempo moves faster than goal pace" },
  { n: 6, range: "Jan 24–30", phase: "Build", focus: "Long run 26 km with 8 km at marathon pace" },
  { n: 7, range: "Jan 31–Feb 6", phase: "Build", focus: "1 km repeats and faster tempo; long run moves to Feb 7" },
  { n: 8, range: "Feb 7–13", phase: "Peak", focus: "Biggest week; 29 km on Feb 7 and 32 km dress rehearsal on Sat, Feb 13", tag: "peak" },
  { n: 9, range: "Feb 14–20", phase: "Taper 1", focus: "Full rest after the 32 km run; volume eases, intensity stays", tag: "taper" },
  { n: 10, range: "Feb 21–27", phase: "Taper 2", focus: "Shorter runs; lifting goes light", tag: "taper" },
  { n: 11, range: "Feb 28–Mar 7", phase: "Race week", focus: "Shakeout Fri, rest Sat, race Sun", tag: "race" },
];

export const KIND_LABEL: Record<Kind, string> = {
  intervals: "Intervals",
  tempo: "Tempo",
  easy: "Easy",
  mp: "Marathon pace",
  long: "Long run",
  race: "Race",
  upper: "Lift · upper",
  lower: "Lift · lower",
  light: "Lift · light",
  rest: "Rest",
};

export const RUN_KINDS: Kind[] = ["intervals", "tempo", "easy", "mp", "long", "race"];

export function isRun(day: Day): boolean {
  return RUN_KINDS.includes(day.kind);
}

export function isLift(day: Day): boolean {
  return day.kind === "upper" || day.kind === "lower" || day.kind === "light";
}

export function dayByIso(iso: string): Day | undefined {
  return DAYS.find((d) => d.iso === iso);
}

export function dayByIndex(i: number): Day {
  return DAYS[Math.max(0, Math.min(75, i))];
}

export function todayIndex(now = new Date()): number {
  const iso =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");
  if (iso < PLAN_START) return 0;
  if (iso > PLAN_END) return 75;
  const found = DAYS.find((d) => d.iso === iso);
  return found ? found.i : 0;
}

export function weekKm(week: number): number {
  return DAYS.filter((d) => d.week === week && d.kind !== "race").reduce((s, d) => s + d.km, 0);
}

export const WEEK_KM = WEEKS.map((w) => weekKm(w.n));
export const TOTAL_KM = WEEK_KM.reduce((a, b) => a + b, 0);

export interface Segment {
  id: string;
  group: "run" | "lift" | "core" | "rest";
  label: string;
  detail: string;
}

export function segmentsFor(day: Day): Segment[] {
  const out: Segment[] = [];
  if (day.kind === "race") {
    if (day.wu) out.push({ id: "wu", group: "run", label: "Start", detail: day.wu });
    out.push({ id: "main", group: "run", label: "Race", detail: day.main });
    return out;
  }
  if (isRun(day)) {
    if (day.wu) out.push({ id: "wu", group: "run", label: "Warm-up", detail: day.wu });
    out.push({ id: "main", group: "run", label: "Main set", detail: day.main });
    if (day.cd) out.push({ id: "cd", group: "run", label: "Cool-down", detail: day.cd });
  } else if (isLift(day)) {
    day.exercises.forEach((ex, idx) => {
      out.push({ id: "ex-" + idx, group: "lift", label: ex, detail: day.lift === "L1light" || day.lift === "L1race" || day.lift === "L2race" ? "Light loads" : "Log sets, reps, and load" });
    });
    if (day.lift === "L2race" || day.lift === "L2pre") {
      out.push({ id: "skip-legs", group: "lift", label: "Skipped lower body", detail: "Skip Belt Squat and Safety Bar Front Squats" });
    }
    if (day.lift === "L1race" || day.lift === "L2race") {
      out.push({ id: "activation", group: "lift", label: "Optional activation", detail: "Optional light tibialis / bent-knee calf raises for activation." });
    }
    if (day.lift === "L1light") {
      out.push({ id: "mobility", group: "rest", label: "Mobility", detail: "10–15 min mobility or foam rolling." });
    }
  } else {
    out.push({ id: "main", group: "rest", label: "Session", detail: day.main });
    if (day.cd) out.push({ id: "cd", group: "rest", label: "Cool-down", detail: day.cd });
  }
  if (day.core) {
    if (day.core.tag === "Mobility") {
      out.push({ id: "core-mob", group: "core", label: day.core.tag, detail: day.core.text });
    } else {
      CORE_MOVES_LIST.forEach((move, idx) => {
        out.push({ id: "core-" + idx, group: "core", label: move, detail: CORE_TARGETS[idx] });
      });
    }
  }
  return out;
}

export function raceCountdown(now = new Date()): { days: number; hours: number; minutes: number; seconds: number; started: boolean } {
  const start = zonedRaceStart();
  const diff = start.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, started: false };
}

function zonedRaceStart(): Date {
  // 7:00 AM America/Los_Angeles on 2027-03-07 is 15:00 UTC (PST, UTC-8).
  return new Date("2027-03-07T15:00:00.000Z");
}

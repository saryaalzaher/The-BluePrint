import { DAYS, WEEK_KM, CORE, LIFT_PLAN, RUNS, CORE_MOVES_LIST, isoOf, labelOf } from "../src/lib/plan.ts";

const errors = [];
function check(cond, msg) {
  if (!cond) errors.push(msg);
}

check(DAYS.length === 76, `expected 76 days, got ${DAYS.length}`);
check(DAYS[0].iso === "2026-12-22", "start date");
check(DAYS[75].iso === "2027-03-07", "race date");
check(DAYS[0].label === "Tue, Dec 22", `start label ${DAYS[0].label}`);
check(DAYS[75].label === "Sun, Mar 7", `race label ${DAYS[75].label}`);

check(DAYS[6].iso === "2026-12-28" && DAYS[6].kind === "rest" && DAYS[6].title === "Full rest · recovery", "Dec 28 full rest");
check(DAYS[7].iso === "2026-12-29" && DAYS[7].main.includes("4:45–5:00/km") && DAYS[7].core?.tag === "+ Core", "Dec 29 400s");
check(DAYS[8].lift === "L2", "Dec 30 L2");
check(DAYS[11].iso === "2027-01-02" && DAYS[11].km === 17, "Jan 2 long run");
check(DAYS[12].kind === "rest" && DAYS[12].title.includes("post-long-run"), "Jan 3 post-long-run rest");
check(DAYS[13].iso === "2027-01-04" && DAYS[13].main.includes("5:05–5:15/km"), "Jan 4 800s");

check(DAYS[53].iso === "2027-02-13" && DAYS[53].km === 32, "32 km peak long run on Feb 13");
check(DAYS[54].kind === "rest" && DAYS[54].core?.tag === "Mobility", "Feb 14 rest after peak run");
check(DAYS[70].lift === "L1race" && DAYS[70].iso === "2027-03-02", "Mar 2 race-week L1");
check(DAYS[72].lift === "L2race" && DAYS[72].iso === "2027-03-04", "Mar 4 race-week L2 rings");
check(DAYS[73].iso === "2027-03-05" && DAYS[73].title === "Shakeout run", "Mar 5 shakeout");
check(DAYS[74].kind === "rest" && DAYS[74].iso === "2027-03-06", "Mar 6 full rest");
check(DAYS[75].kind === "race", "Mar 7 race");

check(Math.abs(WEEK_KM[7] - 80.2) < 1e-9, `peak week ${WEEK_KM[7]}`);
check(DAYS[1].lift === "L2" && DAYS[1].title.includes("L2"), "Dec 23 is L2");
check(DAYS[3].lift === "L1" && DAYS[3].core?.tag === "+ Core", "Dec 25 L1 + Core");
check(RUNS[0].km === 8.8 && RUNS[0].main.includes("5:50–6:05/km"), "opening intervals");
check(RUNS[6].main.includes("4:45–5:00/km"), "faster 400s");
check(Object.keys(CORE).length === 22, `core days ${Object.keys(CORE).length}`);
check(CORE_MOVES_LIST.length === 8 && CORE_MOVES_LIST[0] === "Hip Airplanes", "eight core moves");
check(LIFT_PLAN[11] === "rest" && LIFT_PLAN[53] === "rest" && LIFT_PLAN[65] === "L1", "rest after long runs");

const postRun = DAYS.filter((d) => d.core?.text.startsWith("After your run:")).map((d) => d.label);
check(
  postRun.join(", ") === "Tue, Dec 22, Tue, Dec 29, Mon, Jan 4, Tue, Jan 12, Mon, Jan 18, Tue, Jan 26, Mon, Feb 1, Tue, Feb 9, Wed, Feb 17",
  `post-run core dates ${postRun.join(", ")}`,
);

for (let i = 0; i < 76; i++) {
  check(DAYS[i].iso === isoOf(i), `iso mismatch day ${i}`);
  check(DAYS[i].label === labelOf(i), `label mismatch day ${i}`);
  check(DAYS[i].title.length > 0 && DAYS[i].main.length > 0, `empty workout day ${i}`);
  if (DAYS[i].kind === "rest") check(!DAYS[i].lift && DAYS[i].exercises.length === 0, `rest day ${i} still has a lift`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("verify-plan: 76 days, Dec 28 rest, shifted schedule, faster intervals, eight-move core");

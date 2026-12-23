import { DAYS, WEEK_KM, CORE, LIFT_PLAN, RUNS, isoOf, labelOf } from "../src/lib/plan.ts";

const errors = [];
function check(cond, msg) {
  if (!cond) errors.push(msg);
}

check(DAYS.length === 76, `expected 76 days, got ${DAYS.length}`);
check(DAYS[0].iso === "2026-12-22", "start date");
check(DAYS[75].iso === "2027-03-07", "race date");
check(DAYS[0].label === "Tue, Dec 22", `start label ${DAYS[0].label}`);
check(DAYS[75].label === "Sun, Mar 7", `race label ${DAYS[75].label}`);
check(DAYS[52].iso === "2027-02-12" && DAYS[52].km === 32, "32 km peak long run on Feb 12");
check(Math.abs(WEEK_KM[6] - 61.6) < 1e-9, `peak week ${WEEK_KM[6]}`);
check(DAYS[1].lift === "L2" && DAYS[1].title.includes("L2"), "Dec 23 is L2");
check(DAYS[3].lift === "L1" && DAYS[3].core?.tag === "+ Core", "Dec 25 L1 + Core");
check(DAYS[53].lift === "L1light", "Feb 13 light L1");
check(DAYS[71].lift === "L2race", "Mar 3 race-week L2 rings");
check(DAYS[74].kind === "rest" && DAYS[73].kind === "rest", "race weekend rest");
check(RUNS[0].km === 8.8 && RUNS[0].main.includes("5:50–6:05/km"), "opening intervals");
check(Object.keys(CORE).length === 22, `core days ${Object.keys(CORE).length}`);
check(LIFT_PLAN[65] === "L1", "taper L1 on Feb 25");

for (let i = 0; i < 76; i++) {
  check(DAYS[i].iso === isoOf(i), `iso mismatch day ${i}`);
  check(DAYS[i].label === labelOf(i), `label mismatch day ${i}`);
  check(DAYS[i].title.length > 0 && DAYS[i].main.length > 0, `empty workout day ${i}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("verify-plan: 76 days, peak week 61.6 km, Feb 12 32 km, lifts and core intact");

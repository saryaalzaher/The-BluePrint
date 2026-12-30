# The Blueprint — handoff

Mobile-first training companion for Sarya Al-Zaher's 76-day LA Marathon plan (Tue Dec 22, 2026 through race day, Sun Mar 7, 2027, 7:00 AM at Dodger Stadium). Goal time is 4:30. App name is **The Blueprint**. Header subtitle is **LA Marathon · March 7, 2027**.

This note is for developers and designers customizing the UI and features.

## Tech stack

- Next.js 15 App Router, React 19, TypeScript
- Three.js WebGL viewer for the 3D anatomy model (`GLTFLoader`, no Draco or meshopt decoder)
- Postgres when `DATABASE_URL` is set; otherwise local PGlite in `.pglite` during `next dev`
- Browser `localStorage` key `the-blueprint-v1` as the always-on fallback

## Run locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000.

No environment variables are required for local UI work. Check-offs, logs, and the km/mi preference persist in `localStorage` even if the API or database is unavailable. The store tries `/api/progress` and `/api/prefs` first and falls back to local storage if those requests fail.

Optional env vars, only when you want server persistence:

- `DATABASE_URL` — Postgres connection string. If unset, `next dev` uses PGlite and applies `migrations/`.
- `DATABASE_URL_UNPOOLED` — used by `scripts/migrate.mjs` during `npm run build` when set; otherwise the build migrates with `DATABASE_URL`.
- `CURSOR_APP_ID` and related identity vars are injected by the published host. They are not needed locally. `cursor/identity.ts` supplies a local viewer identity in development.

Other scripts: `npm run build`, `npm run typecheck`, `npm run verify-plan`.

## Architecture

| Path | Role |
| --- | --- |
| `src/app/` | App Router pages: `/` Today, `/plan`, `/timer`, `/guide`, plus `layout.tsx` and `globals.css` |
| `src/app/api/progress/route.ts` | `GET`/`PUT` day progress (`done`, `checks`, `log`) for the signed-in owner |
| `src/app/api/prefs/route.ts` | `GET`/`PUT` distance unit (`km` or `mi`) |
| `src/components/` | `Shell`, `TodayView`, `PlanView`, `TimerView`, `GuideView`, `MuscleMap`, `AnatomyViewer`, `store` |
| `src/lib/plan.ts` | Full 76-day plan, weeks, lifts, core circuit, countdown |
| `src/lib/muscles.ts` | Workout-to-muscle groups |
| `src/lib/anatomyMuscles.ts` | Muscle groups mapped onto GLB node names |
| `src/lib/db.ts` | Postgres or PGlite query helper |
| `public/models/human-anatomy.glb` | Sculpted anatomy model served at `/models/human-anatomy.glb` |
| `public/models/LICENSE-ATTRIBUTION-README.md` | Model license and modification notice |
| `migrations/001_progress.sql` | `day_progress` and `viewer_prefs` |
| `cursor/identity.ts` | Server-side viewer identity. Do not edit. |
| `cursor-app.json` | Declares `"database": "postgres"` for publish |

### Database schema

`day_progress`: `owner`, `iso`, `done`, `checks` jsonb, `log` jsonb, `updated_at`. Primary key `(owner, iso)`.

`viewer_prefs`: `owner`, `unit` (`km` default), `updated_at`.

`owner` is `stage:sub` from the viewer identity. Lift logs store per-set rows in `log.lifts[exercise].setRows`.

### UI map

- **Today:** race countdown, 7-day week strip, rotating muscle map, workout check-offs, per-set lift rows, title-only core rows, session log.
- **Plan:** 76-day schedule, filters, weekly mileage.
- **Timer:** rest and interval timer.
- **Guide:** pace zones, strength and core guide, LA Marathon course and fueling, anatomy credit.

Distances default to kilometres. The km/mi toggle converts the plan. `todayIndex()` uses the device's local calendar date.

## 3D anatomy muscle map

`AnatomyViewer` loads `/models/human-anatomy.glb`, wraps it in a `THREE.Group`, and rotates it continuously around Y. There are no Front/Back/Both/Side buttons. The camera frames the full head-to-toe figure. Unworked muscles are slate `#3a4566`; worked muscles are gold `#ffc23d` with emissive `#7a4d00`. Materials use `vertexColors: true` so the baked `COLOR_0` ambient occlusion stays visible. Context nodes (`body_context`, `context_bone`, `context_tendon`) are darker slate. `context_skin` is transparent.

The GLB has 46 meshes: 42 muscle regions and 4 context meshes. Muscle node names:

`pec_major_upper`, `pec_major_lower`, `anterior_delt`, `lateral_delt`, `posterior_delt`, `biceps`, `brachialis`, `brachioradialis`, `triceps_long`, `triceps_lateral`, `triceps_medial`, `forearm_flexors`, `forearm_extensors`, `upper_traps`, `mid_traps`, `lower_traps`, `upper_lats`, `lower_lats`, `rhomboids`, `rotator_cuff`, `teres_major`, `serratus_anterior`, `rectus_abdominis`, `obliques`, `transverse_abdominis`, `erector_spinae`, `glute_max`, `glute_med`, `hip_flexors`, `adductors`, `rectus_femoris`, `vastus_group`, `lateral_hamstrings`, `medial_hamstrings`, `gastrocnemius`, `soleus`, `tibialis_anterior`, `fibularis`, `neck_flexors`, `neck_extensors`, `hand_muscles`, `foot_muscles`.

`musclesFor(day)` chooses groups from the lift code, run kind, and core tag. `MUSCLE_NODES` in `src/lib/anatomyMuscles.ts` maps those groups onto the node names above. Tapping a chip pulses that group's emissive glow.

The model is adapted from Z-Anatomy, based on BodyParts3D, and is distributed under **CC BY-SA 4.0**. Keep the Guide credit: "3D anatomy adapted from Z-Anatomy (CC BY-SA 4.0), based on BodyParts3D." Preserve `public/models/LICENSE-ATTRIBUTION-README.md` when redistributing the model.

## Training plan data

`src/lib/plan.ts` is the source of truth. `DAYS` has 76 entries, index `0..75`, from `2026-12-22` to `2027-03-07`.

Each `Day` has `i`, `iso`, `label`, `week` (1–11), `kind`, `title`, `km`, `main`, optional `wu` / `cd` / `note`, optional `lift`, optional `core`, and `exercises`.

- Runs: intervals, tempo, easy, marathon pace, long, race. Distances are stored in kilometres.
- Lifts: `L1` upper, `L2` rings plus bilateral legs, `L3` unilateral legs and runner prehab, plus light, taper, and race-week variants.
- Core: `CORE_MOVES_LIST` is the eight-move circuit. The Today view shows those titles, with the target as light secondary text. A `Mobility` core tag does not add the full core muscle set.
- Mon Dec 28 is a full rest day, and every later workout moves forward one day. The day after each long run is full rest. Peak long run is 32 km on Sat Feb 13. Race week is shakeout Fri Mar 5, rest Sat Mar 6, and the race Sun Mar 7.
- VO2 Max week: L1 on Wed Dec 30, 17 km long run on Thu Dec 31, rings-only L2 on Fri Jan 1 before 5 PM, full rest Sat Jan 2, and DEXA plus VO2 Max on Sun Jan 3. The 9 km tempo that week is dropped. Mon Jan 4 onward is unchanged.

Keep plan dates, distances, lift assignments, and the core circuit intact unless the training plan itself changes. `npm run verify-plan` checks the 76-day structure.

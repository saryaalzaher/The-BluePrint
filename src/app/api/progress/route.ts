import { requireIdentity } from "../../../../cursor/identity";
import { sql } from "@/lib/db";
import { ownerKey } from "@/lib/owner";
import { DAYS } from "@/lib/plan";
import { cleanChecks, cleanLog, isPlanIso } from "@/lib/validate";
import type { DayLog } from "@/lib/types";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

interface Row {
  iso: string;
  done: boolean;
  checks: Record<string, boolean>;
  log: DayLog;
}

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const rows = await sql<Row>(
    "select iso, done, checks, log from day_progress where owner = $1",
    [ownerKey(identity)],
  );
  return Response.json({ days: rows }, { headers: NO_STORE });
}

export async function PUT(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.iso !== "string" || !isPlanIso(body.iso)) {
    return Response.json({ error: "invalid_day" }, { status: 400, headers: NO_STORE });
  }
  const done = body.done === true;
  const checks = cleanChecks(body.checks);
  const log = cleanLog(body.log);
  await sql(
    `insert into day_progress (owner, iso, done, checks, log, updated_at)
     values ($1, $2, $3, $4::jsonb, $5::jsonb, now())
     on conflict (owner, iso) do update
       set done = excluded.done,
           checks = excluded.checks,
           log = excluded.log,
           updated_at = now()`,
    [ownerKey(identity), body.iso, done, JSON.stringify(checks), JSON.stringify(log)],
  );
  return Response.json({ ok: true, iso: body.iso, days: DAYS.length }, { headers: NO_STORE });
}

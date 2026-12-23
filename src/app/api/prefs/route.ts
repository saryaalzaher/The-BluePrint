import { requireIdentity } from "../../../../cursor/identity";
import { sql } from "@/lib/db";
import { ownerKey } from "@/lib/owner";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const rows = await sql<{ unit: string }>("select unit from viewer_prefs where owner = $1", [ownerKey(identity)]);
  const unit = rows[0]?.unit === "mi" ? "mi" : "km";
  return Response.json({ unit }, { headers: NO_STORE });
}

export async function PUT(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json().catch(() => null)) as { unit?: unknown } | null;
  const unit = body?.unit === "mi" ? "mi" : "km";
  await sql(
    `insert into viewer_prefs (owner, unit, updated_at)
     values ($1, $2, now())
     on conflict (owner) do update set unit = excluded.unit, updated_at = now()`,
    [ownerKey(identity), unit],
  );
  return Response.json({ unit }, { headers: NO_STORE });
}

export const KM_PER_MI = 1.609344;
export type Unit = "km" | "mi";

export function fmtNum(x: number): string {
  const r = Math.round(x * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

export function dist(km: number, u: Unit): string {
  return u === "km" ? fmtNum(km) + " km" : fmtNum(km / KM_PER_MI) + " mi";
}

export function distValue(km: number, u: Unit): number {
  return u === "km" ? km : km / KM_PER_MI;
}

export function toKm(value: number, u: Unit): number {
  return u === "km" ? value : value * KM_PER_MI;
}

export function paceClock(sec: number): string {
  const s = Math.round(sec);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

export function conv(text: string, u: Unit): string {
  if (u === "km") return text;
  let t = text.replace(/(\d+):(\d\d)(?:–(\d+):(\d\d))?\/km/g, (_m, a: string, b: string, c?: string, d?: string) => {
    const p1 = paceClock((Number(a) * 60 + Number(b)) * KM_PER_MI);
    if (c && d) return p1 + "–" + paceClock((Number(c) * 60 + Number(d)) * KM_PER_MI) + "/mi";
    return p1 + "/mi";
  });
  t = t.replace(/(\d+(?:\.\d+)?) km\b/g, (_m, n: string) => fmtNum(Number(n) / KM_PER_MI) + " mi");
  return t;
}

export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return h + ":" + String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
  return m + ":" + String(sec).padStart(2, "0");
}

export function parseDuration(text: string): number | null {
  const t = text.trim();
  if (!t) return null;
  const parts = t.split(":").map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0] * 60;
  return null;
}

export function paceFrom(distanceKm: number, seconds: number, u: Unit): string | null {
  if (!(distanceKm > 0) || !(seconds > 0)) return null;
  const perKm = seconds / distanceKm;
  const per = u === "km" ? perKm : perKm * KM_PER_MI;
  return paceClock(per) + (u === "km" ? "/km" : "/mi");
}

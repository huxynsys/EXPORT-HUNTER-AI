import type { Candidate, Lead } from "./schemas";
import { hostKey } from "./url";

export type Row =
  | { state: "pending"; url: string; title: string }
  | { state: "ok"; url: string; title: string; lead: Lead }
  | { state: "error"; url: string; title: string; error: string };

export function pendingRows(candidates: Candidate[]): Row[] {
  return candidates.map((c) => ({
    state: "pending",
    url: c.url,
    title: c.title || hostKey(c.url) || c.url,
  }));
}

const rank = (r: Row) => (r.state === "ok" ? 0 : r.state === "pending" ? 1 : 2);

/** Scored leads first (highest fit first), then pending, then failed. Stable otherwise. */
export function sortRows(rows: Row[]): Row[] {
  return rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      const byState = rank(a.row) - rank(b.row);
      if (byState !== 0) return byState;
      if (a.row.state === "ok" && b.row.state === "ok") {
        const byScore = b.row.lead.fitScore - a.row.lead.fitScore;
        if (byScore !== 0) return byScore;
      }
      return a.i - b.i;
    })
    .map(({ row }) => row);
}

export function updateRow(rows: Row[], url: string, next: Row): Row[] {
  return rows.map((r) => (r.url === url ? next : r));
}

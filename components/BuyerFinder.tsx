"use client";

import { useCallback, useRef, useState } from "react";
import { postJson } from "@/lib/api";
import { pendingRows, sortRows, updateRow, type Row } from "@/lib/rows";
import { runPool } from "@/lib/runPool";
import type { Candidate, EmailDraft, Lead } from "@/lib/schemas";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { BuyerCard } from "./BuyerCard";
import { EmailPanel, type EmailState } from "./EmailPanel";
import { SearchForm, type SearchValues } from "./SearchForm";
import { StatusLine, type Status } from "./StatusLine";

export const ENRICH_CONCURRENCY = 4;

const IDLE: Status = { tone: "idle", text: "Ready. Enter a product and a country." };

export function BuyerFinder() {
  const isDesktop = useIsDesktop();
  const [status, setStatus] = useState<Status>(IDLE);
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [searched, setSearched] = useState<SearchValues | null>(null);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [emails, setEmails] = useState<Record<string, EmailState>>({});
  const runId = useRef(0);

  const run = useCallback(async (values: SearchValues) => {
    const id = ++runId.current;
    const current = () => runId.current === id;
    setRunning(true);
    setSearched(values);
    setRows([]);
    setSelectedUrl(null);
    setEmails({});
    setStatus({
      tone: "working",
      text: `Searching the web for ${values.product} buyers in ${values.country}…`,
    });

    const search = await postJson<{ candidates: Candidate[] }>("/api/search", values);
    if (!current()) return;
    if (!search.ok) {
      setStatus({ tone: "error", text: search.error });
      setRunning(false);
      return;
    }
    const candidates = search.data.candidates;
    if (candidates.length === 0) {
      setStatus({
        tone: "error",
        text: "No buyer sites found. Try a broader product name or another country.",
      });
      setRunning(false);
      return;
    }

    setRows(pendingRows(candidates));
    let done = 0;
    let found = 0;
    setStatus({ tone: "working", text: `Reading 0 of ${candidates.length} buyer sites…` });

    await runPool(candidates, ENRICH_CONCURRENCY, async (c) => {
      const res = await postJson<{ lead: Lead }>("/api/enrich", {
        url: c.url,
        product: values.product,
        country: values.country,
        pitch: values.pitch,
      });
      if (!current()) return;
      done += 1;
      if (res.ok) found += 1;
      setRows((prev) =>
        updateRow(
          prev,
          c.url,
          res.ok
            ? { state: "ok", url: c.url, title: c.title, lead: res.data.lead }
            : { state: "error", url: c.url, title: c.title, error: res.error },
        ),
      );
      setStatus({ tone: "working", text: `Reading ${done} of ${candidates.length} buyer sites…` });
    });

    if (!current()) return;
    setStatus(
      found > 0
        ? {
            tone: "done",
            text: `Found ${found} buyers, ranked by fit. Pick one to draft an email.`,
          }
        : { tone: "error", text: "Could not read any buyer sites. Try again." },
    );
    setRunning(false);
  }, []);

  const draftEmail = useCallback(
    async (row: Extract<Row, { state: "ok" }>) => {
      if (!searched) return;
      setEmails((e) => ({ ...e, [row.url]: { state: "loading" } }));
      const res = await postJson<{ draft: EmailDraft }>("/api/email", {
        url: row.url,
        product: searched.product,
        country: searched.country,
        company: searched.company,
        pitch: searched.pitch,
        buyer: { company: row.lead.company, sells: row.lead.sells },
      });
      setEmails((e) => ({
        ...e,
        [row.url]: res.ok
          ? { state: "ready", draft: res.data.draft }
          : { state: "error", error: res.error },
      }));
    },
    [searched],
  );

  const select = (url: string) => {
    const row = rows.find((r) => r.url === url);
    if (!row || row.state !== "ok") return;
    setSelectedUrl(url);
    const existing = emails[url];
    if (!existing || existing.state === "error") void draftEmail(row);
  };

  const sorted = sortRows(rows);
  const selected = sorted.find(
    (r): r is Extract<Row, { state: "ok" }> => r.url === selectedUrl && r.state === "ok",
  );

  const panel = selected && emails[selected.url] && (
    <EmailPanel
      buyerName={selected.lead.company ?? selected.title}
      buyerEmail={selected.lead.email}
      email={emails[selected.url]}
      onRetry={() => void draftEmail(selected)}
    />
  );

  return (
    <div className="space-y-6">
      <SearchForm onSubmit={run} disabled={running} />
      <StatusLine status={status} />

      {status.tone === "error" && !running && searched && (
        <button
          type="button"
          onClick={() => void run(searched)}
          className="h-10 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-bg"
        >
          Try again
        </button>
      )}

      {sorted.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
          <ol aria-label="Buyers ranked by fit" className="space-y-4">
            {sorted.map((row) => (
              <li key={row.url} className="space-y-4">
                <BuyerCard row={row} selected={row.url === selectedUrl} onSelect={select} />
                {!isDesktop && row.url === selectedUrl && panel}
              </li>
            ))}
          </ol>
          {isDesktop && (
            <aside className="lg:sticky lg:top-6">
              {panel || (
                <div className="rounded-3xl border border-dashed border-line p-6 text-sm text-muted">
                  Pick a buyer to draft a personal outreach email from facts on their site.
                </div>
              )}
            </aside>
          )}
        </div>
      )}
    </div>
  );
}

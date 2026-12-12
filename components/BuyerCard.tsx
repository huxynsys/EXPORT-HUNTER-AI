"use client";

import type { Row } from "@/lib/rows";
import { hostKey } from "@/lib/url";

const NOT_LISTED = "Not listed";

function fitClass(score: number, selected: boolean) {
  if (selected) return "bg-white text-ink";
  if (score >= 70) return "bg-fit-high text-white";
  if (score >= 40) return "bg-fit-mid text-white";
  return "bg-bg text-muted";
}

export function BuyerCard({
  row,
  selected,
  onSelect,
}: {
  row: Row;
  selected: boolean;
  onSelect: (url: string) => void;
}) {
  const host = hostKey(row.url) ?? row.url;

  if (row.state === "pending") {
    return (
      <article
        aria-busy="true"
        aria-label={`Reading ${host}`}
        className="rounded-3xl border border-line bg-surface p-5"
      >
        <p className="flex items-center gap-2 text-sm text-muted">
          <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-accent" />
          Reading {host}…
        </p>
        <p className="mt-2 line-clamp-1 font-medium text-ink">{row.title}</p>
        <div aria-hidden="true" className="mt-3 h-3 w-2/3 animate-pulse rounded-full bg-bg" />
      </article>
    );
  }

  if (row.state === "error") {
    return (
      <article
        aria-label={`${host}: could not read site`}
        className="rounded-3xl border border-dashed border-line bg-surface/60 p-5"
      >
        <p className="text-sm text-muted">Could not read site</p>
        <p className="mt-1 line-clamp-1 font-medium text-ink">{row.title}</p>
        <a
          href={row.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm text-muted underline underline-offset-2"
        >
          {host}
        </a>
      </article>
    );
  }

  const { lead } = row;
  const name = lead.company || row.title || host;
  const place = [lead.city, lead.country].filter(Boolean).join(", ") || NOT_LISTED;
  const sub = selected ? "text-ink-soft" : "text-muted";

  return (
    <article
      aria-label={name}
      onClick={() => onSelect(row.url)}
      className={`cursor-pointer rounded-3xl border p-5 transition-colors duration-150 ${
        selected
          ? "border-ink bg-ink text-white"
          : "border-line bg-surface text-ink hover:border-ink/30"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`flex items-center gap-2 text-sm ${sub}`}>
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            {place}
          </p>
          <h3 className="mt-1 text-xl leading-tight font-medium break-words">{name}</h3>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${fitClass(lead.fitScore, selected)}`}
        >
          Fit {lead.fitScore}
        </span>
      </div>

      <p className={`mt-3 text-sm ${sub}`}>{lead.whyFit ?? NOT_LISTED}</p>

      <dl className="mt-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
        <dt className={sub}>Sells</dt>
        <dd className="break-words">{lead.sells ?? NOT_LISTED}</dd>
        <dt className={sub}>Email</dt>
        <dd className="break-all">
          {lead.email ? (
            <a
              href={`mailto:${lead.email}`}
              className="underline underline-offset-2"
              onClick={(e) => e.stopPropagation()}
            >
              {lead.email}
            </a>
          ) : (
            NOT_LISTED
          )}
        </dd>
        <dt className={sub}>Phone</dt>
        <dd>{lead.phone ?? NOT_LISTED}</dd>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <a
          href={row.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`text-sm underline underline-offset-2 ${sub}`}
        >
          Source: {host}
        </a>
        <button
          type="button"
          aria-pressed={selected}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(row.url);
          }}
          className={`h-10 rounded-full px-4 text-sm font-medium ${
            selected ? "bg-white text-ink" : "bg-ink text-white hover:bg-accent-strong"
          }`}
        >
          {selected ? "Selected" : "Draft email"}
        </button>
      </div>
    </article>
  );
}

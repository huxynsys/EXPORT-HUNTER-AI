"use client";

import { useState } from "react";
import type { EmailDraft } from "@/lib/schemas";

export type EmailState =
  { state: "loading" } | { state: "ready"; draft: EmailDraft } | { state: "error"; error: string };

export function EmailPanel({
  buyerName,
  buyerEmail,
  email,
  onRetry,
}: {
  buyerName: string;
  buyerEmail: string | null;
  email: EmailState;
  onRetry: () => void;
}) {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");

  async function handleCopy(draft: EmailDraft) {
    try {
      await navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <section
      aria-label={`Outreach email to ${buyerName}`}
      className="rounded-3xl border border-line bg-surface p-5 sm:p-6"
    >
      <p className="flex items-center gap-2 text-sm text-muted">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
        Outreach email
      </p>
      <h2 className="mt-1 text-xl font-medium text-ink">To {buyerName}</h2>

      {email.state === "loading" && (
        <p role="status" className="mt-4 text-sm text-muted">
          Reading their site and writing a personal email…
        </p>
      )}

      {email.state === "error" && (
        <div className="mt-4">
          <p role="alert" className="text-sm text-accent-strong">
            {email.error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 h-10 rounded-full bg-ink px-4 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      )}

      {email.state === "ready" && (
        <div className="mt-4">
          <p className="text-sm text-muted">Subject</p>
          <p className="font-medium text-ink">{email.draft.subject}</p>
          <p className="mt-4 text-sm whitespace-pre-line text-ink">{email.draft.body}</p>

          {email.draft.hooks.length > 0 && (
            <div className="mt-5 rounded-2xl bg-bg p-4">
              <p className="text-sm font-medium text-ink">Facts used from their site</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                {email.draft.hooks.map((hook, i) => (
                  <li key={`${i}-${hook}`}>{hook}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleCopy(email.draft)}
              className="h-10 rounded-full bg-accent-strong px-5 text-sm font-medium text-white hover:bg-ink"
            >
              Copy email
            </button>
            {buyerEmail && (
              <a
                href={`mailto:${buyerEmail}?subject=${encodeURIComponent(email.draft.subject)}&body=${encodeURIComponent(email.draft.body)}`}
                className="flex h-10 items-center rounded-full border border-line px-5 text-sm font-medium text-ink hover:bg-bg"
              >
                Open in email app
              </a>
            )}
            <span role="status" className="text-sm text-muted">
              {copy === "copied"
                ? "Copied"
                : copy === "failed"
                  ? "Copy failed, select the text"
                  : ""}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

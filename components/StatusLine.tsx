export type Status = { tone: "idle" | "working" | "done" | "error"; text: string };

const dot: Record<Status["tone"], string> = {
  idle: "bg-ink",
  working: "bg-accent animate-pulse",
  done: "bg-fit-high",
  error: "bg-accent-strong",
};

export function StatusLine({ status }: { status: Status }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm font-medium text-ink"
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot[status.tone]}`} />
      {status.text}
    </p>
  );
}

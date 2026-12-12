import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-full text-lg font-semibold text-ink"
      >
        <span
          aria-hidden="true"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-sm font-bold text-white"
        >
          E
        </span>
        ExportHunter
      </Link>
      <nav
        aria-label="Main"
        className="hidden items-center gap-1 rounded-full border border-line bg-surface p-1 sm:flex"
      >
        <a
          href="#finder"
          aria-current="page"
          className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white"
        >
          Find buyers
        </a>
        <a
          href="#how"
          className="rounded-full px-4 py-1.5 text-sm font-medium text-ink hover:bg-bg"
        >
          How it works
        </a>
      </nav>
      <a
        href="https://www.olostep.com"
        aria-label="Powered by Olostep"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-accent-strong px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white hover:bg-ink"
      >
        <span className="hidden sm:inline">Powered by </span>Olostep
      </a>
    </header>
  );
}

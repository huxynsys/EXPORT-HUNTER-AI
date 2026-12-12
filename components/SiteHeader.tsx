import Link from "next/link";

type Page = "home" | "how" | "about";

const NAV: Array<{ href: string; label: string; page?: Page }> = [
  { href: "/", label: "Find buyers", page: "home" },
  { href: "/how-it-works", label: "How it works", page: "how" },
  { href: "/about", label: "About", page: "about" },
];

export function SiteHeader({ current = "home" }: { current?: Page }) {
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
        {NAV.map((item) => {
          const active = item.page === current;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                active ? "bg-ink text-white" : "text-ink hover:bg-bg"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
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

import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-4 pb-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p>Built with Olostep for the Agents at Work hackathon.</p>
      <nav aria-label="Footer" className="flex gap-4">
        <Link href="/" className="underline-offset-2 hover:text-ink hover:underline">
          Find buyers
        </Link>
        <Link href="/how-it-works" className="underline-offset-2 hover:text-ink hover:underline">
          How it works
        </Link>
        <Link href="/about" className="underline-offset-2 hover:text-ink hover:underline">
          About
        </Link>
      </nav>
    </footer>
  );
}

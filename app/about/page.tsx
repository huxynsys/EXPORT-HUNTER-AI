import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "About ExportHunter AI",
  description:
    "Why ExportHunter AI exists, how its Olostep-powered agent finds and qualifies foreign buyers, and how it protects your data.",
};

const REPO_URL = "https://github.com/huxynsys/EXPORT-HUNTER-AI";

const STEPS = [
  {
    tag: "Know you",
    api: "Olostep Scrapes",
    text: "Optional: reads your own website and fills in your company, main product, MOQ, certifications and history.",
  },
  {
    tag: "Find",
    api: "Olostep Search",
    text: "Runs two buyer-focused searches in parallel, then removes duplicates, directories, marketplaces and social sites.",
  },
  {
    tag: "Qualify",
    api: "Olostep Scrapes + LLM extraction",
    text: "Reads each buyer's site and returns the company, location, what they sell, public contacts, a 0-100 fit score and the reason.",
  },
  {
    tag: "Reach",
    api: "Olostep Scrapes + LLM extraction",
    text: "Writes a short outreach email that cites specific facts from the buyer's own page, and shows you the facts it used.",
  },
];

const PRINCIPLES = [
  {
    title: "Never invents data",
    text: "The agent only uses facts found on each page. If an email, phone or city is not on the site, you see \u201cNot listed\u201d.",
  },
  {
    title: "Every lead has a source",
    text: "Each buyer card links to the page it came from, so you can check it yourself before you reach out.",
  },
  {
    title: "Keys stay on the server",
    text: "All Olostep and database calls run on the server. API keys never reach your browser.",
  },
  {
    title: "Private by design",
    text: "Saved searches can only be written, never read back through the public key. Fair-use limits protect the service.",
  },
];

const TECH = [
  "Olostep API",
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS 4",
  "Supabase",
  "Vitest",
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="about" />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 sm:px-6">
        <section className="pt-8 pb-10 sm:pt-14">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            About the project
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-[56px]">
            A sales research agent for Pakistani exporters
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted">
            ExportHunter AI does the research a sales analyst would do. Tell it what you sell and
            where, and it finds real importers and distributors, checks each one against your
            product, and drafts an email about them, in about a minute.
          </p>
        </section>

        <section aria-labelledby="problem-title" className="grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl border border-ink bg-ink p-6 text-white sm:p-8">
            <h2 id="problem-title" className="text-2xl font-medium">
              The problem
            </h2>
            <p className="mt-3 text-ink-soft">
              Small exporters of textiles, rice, surgical goods, leather and sports goods make
              products the world buys, but they have no sales research team. Finding buyers means
              paid directories, outdated lists and generic emails that rarely get a reply.
            </p>
          </article>
          <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="text-2xl font-medium">Our answer</h2>
            <p className="mt-3 text-muted">
              An AI agent that reads the live web for you. It shortlists companies that actually
              sell your kind of product in your target market, explains why each one fits, and
              writes outreach that is about them, not a template.
            </p>
          </article>
        </section>

        <section aria-labelledby="steps-title" className="mt-16">
          <h2 id="steps-title" className="text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
            What the agent does
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li
                key={step.tag}
                className="flex flex-col rounded-3xl border border-line bg-surface p-6"
              >
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                  {i + 1}. {step.tag}
                </p>
                <p className="mt-6 text-sm font-semibold text-accent-strong">{step.api}</p>
                <p className="mt-2 text-sm text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="principles-title" className="mt-16">
          <h2 id="principles-title" className="text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
            How we keep it trustworthy
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <article key={p.title} className="rounded-3xl border border-line bg-surface p-6">
                <h3 className="text-xl font-medium">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">{p.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="built-title"
          className="mt-16 rounded-3xl border border-line bg-surface p-6 sm:p-8"
        >
          <h2 id="built-title" className="text-2xl font-medium">
            Built for the Olostep Agents at Work hackathon
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Olostep does all of the web work: search, page reading and structured extraction. There
            is no other AI provider behind the agent.
          </p>
          <ul aria-label="Tech stack" className="mt-5 flex flex-wrap gap-2">
            {TECH.map((t) => (
              <li key={t} className="rounded-full border border-line px-3 py-1.5 text-sm text-ink">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/#finder"
              className="flex h-11 items-center rounded-full bg-accent-strong px-6 font-medium text-white hover:bg-ink"
            >
              Find buyers now
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center rounded-full border border-ink px-6 font-medium text-ink hover:bg-ink hover:text-white"
            >
              View the code on GitHub
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

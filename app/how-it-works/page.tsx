import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "How it works | ExportHunter AI",
  description:
    "How the ExportHunter AI agent uses Olostep to find, qualify and write to foreign buyers, and how to read the results.",
};

const AGENT_STEPS = [
  {
    tag: "Search",
    title: "Find buyer sites",
    text: "Olostep Search scans the web for importers, wholesalers and distributors of your product in your target country.",
    dark: false,
  },
  {
    tag: "Read",
    title: "Qualify every buyer",
    text: "Olostep Scrapes read each site and extract the company, contacts and a fit score with the reason, using only facts on the page.",
    dark: true,
  },
  {
    tag: "Reach",
    title: "Write a personal email",
    text: "Pick a buyer and get an outreach email that cites real facts from their own site, ready to copy and send.",
    dark: false,
  },
];

const USER_STEPS = [
  {
    title: "Add your website (optional)",
    text: "Paste your site and click \u201cRead my site\u201d. The agent fills in your company, product and pitch from your own pages.",
  },
  {
    title: "Enter a product and a country",
    text: "Type what you export and where you want to sell it, or pick one of the examples.",
  },
  {
    title: "Watch the buyers come in",
    text: "Cards appear as each site is read, usually within a minute, ranked by fit with the best match first.",
  },
  {
    title: "Pick a buyer and send",
    text: "Click \u201cDraft email\u201d on a card. Copy the email, or open it in your email app when a contact address is listed.",
  },
];

const FIT_LEVELS = [
  {
    label: "Fit 70+",
    text: "Strong match: they sell your kind of product in your market.",
    badge: "bg-fit-high text-white",
  },
  {
    label: "Fit 40-69",
    text: "Possible match: related range or a less direct fit.",
    badge: "bg-fit-mid text-white",
  },
  {
    label: "Below 40",
    text: "Weak match: worth a check only if the list is short.",
    badge: "bg-bg text-muted",
  },
];

const TIPS = [
  "Use a specific product name, such as \u201c100% cotton bed linen\u201d rather than \u201ctextiles\u201d.",
  "Try the country in full (\u201cUnited Arab Emirates\u201d) if a short form finds little.",
  "Add your MOQ and certifications to the pitch. The email uses them.",
  "Open the source link before you write. Every lead shows where it came from.",
];

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader current="how" />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 sm:px-6">
        <section className="pt-8 pb-10 sm:pt-14">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            How it works
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-[56px]">
            How the agent works
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted">
            ExportHunter is an AI agent built on Olostep. It searches the live web, reads each
            buyer&apos;s website and writes to them, all in one run.
          </p>
        </section>

        <section aria-label="Agent steps" className="grid gap-4 md:grid-cols-3">
          {AGENT_STEPS.map((step) => (
            <article
              key={step.tag}
              className={`flex min-h-56 flex-col justify-between rounded-3xl border p-6 ${
                step.dark ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink"
              }`}
            >
              <p className="flex items-center gap-2 text-sm font-medium">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                {step.tag}
              </p>
              <div>
                <h2 className="mt-8 text-2xl font-medium">{step.title}</h2>
                <p className={`mt-2 text-sm ${step.dark ? "text-ink-soft" : "text-muted"}`}>
                  {step.text}
                </p>
              </div>
            </article>
          ))}
        </section>

        <section aria-labelledby="use-title" className="mt-16">
          <h2 id="use-title" className="text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
            Using ExportHunter
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {USER_STEPS.map((step, i) => (
              <li key={step.title} className="rounded-3xl border border-line bg-surface p-6">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-strong text-sm font-semibold text-white"
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-medium">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="results-title" className="mt-16 grid gap-4 lg:grid-cols-2">
          <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <h2 id="results-title" className="text-2xl font-medium">
              Reading the fit score
            </h2>
            <ul className="mt-5 space-y-4">
              {FIT_LEVELS.map((level) => (
                <li key={level.label} className="flex items-start gap-3">
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${level.badge}`}
                  >
                    {level.label}
                  </span>
                  <span className="pt-1 text-sm text-muted">{level.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted">
              Directories, sites that are not buyers and scores under 30 move to &ldquo;Other
              results&rdquo;, so the main list stays focused.
            </p>
          </article>

          <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="text-2xl font-medium">Tips for better results</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 text-sm text-muted">
              {TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </article>
        </section>

        <section className="mt-16 flex flex-col items-start gap-4 rounded-3xl border border-ink bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-2xl font-medium">Ready to find buyers?</h2>
            <p className="mt-1 text-ink-soft">It takes a product, a country and about a minute.</p>
          </div>
          <Link
            href="/"
            className="flex h-11 items-center rounded-full bg-accent-strong px-6 font-medium text-white hover:bg-white hover:text-ink"
          >
            Find buyers now
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

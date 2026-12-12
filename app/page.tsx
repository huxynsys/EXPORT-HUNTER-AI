import { BuyerFinder } from "@/components/BuyerFinder";
import { SiteHeader } from "@/components/SiteHeader";

const STEPS = [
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

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="finder" className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 sm:px-6">
        <section className="pt-8 pb-8 sm:pt-14">
          <h1 className="max-w-3xl text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-[56px]">
            Find real foreign buyers for your exports
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted">
            Tell the agent what you sell and where. It searches the web, reads each buyer&apos;s
            site, ranks them by fit and drafts an email about them.
          </p>
        </section>

        <BuyerFinder />

        <section id="how" aria-labelledby="how-title" className="mt-20">
          <h2 id="how-title" className="text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
            How the agent works
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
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
                  <h3 className="mt-8 text-2xl font-medium">{step.title}</h3>
                  <p className={`mt-2 text-sm ${step.dark ? "text-ink-soft" : "text-muted"}`}>
                    {step.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="mx-auto w-full max-w-[1200px] px-4 pb-8 text-sm text-muted sm:px-6">
        Built with Olostep for the Agents at Work hackathon.
      </footer>
    </>
  );
}

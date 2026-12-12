import Link from "next/link";
import { BuyerFinder } from "@/components/BuyerFinder";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader current="home" />
      <main id="finder" className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 sm:px-6">
        <section className="pt-8 pb-8 sm:pt-14">
          <h1 className="max-w-3xl text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-[56px]">
            Find real foreign buyers for your exports
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted">
            Tell the agent what you sell and where. It searches the web, reads each buyer&apos;s
            site, ranks them by fit and drafts an email about them.{" "}
            <Link
              href="/how-it-works"
              className="font-medium text-ink underline underline-offset-2 hover:text-accent-strong"
            >
              See how it works
            </Link>
          </p>
        </section>

        <BuyerFinder />
      </main>
      <SiteFooter />
    </>
  );
}

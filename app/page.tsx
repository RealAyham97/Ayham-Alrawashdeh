import { Hero } from "@/components/hero/hero";
import { IndexBand } from "@/components/index-band";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { FeaturedProject } from "@/components/work/featured-project";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { formatAmmanTime } from "@/lib/format";
import { SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

// Self-referential canonical for the home page (the root layout sets none).
export const metadata: Metadata = { alternates: { canonical: "/" } };

// The root entity for the site. The Person in the root layout describes who
// runs it; this describes the site itself and names that Person as publisher,
// which is what ties the two together for search engines.
const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: profile.name,
  alternateName: `${profile.name} — ${profile.role}`,
  url: SITE_URL,
  inLanguage: ["en", "ar"],
  publisher: { "@type": "Person", name: profile.name, url: SITE_URL },
};

const featured = projects.find((p) => p.featured);

export default function Home() {
  return (
    <>
      <JsonLd data={webSiteJsonLd} />
      <SiteNav initialTime={formatAmmanTime()} />
      <main>
        <Hero />
        <IndexBand />
        {featured && (
          <section aria-labelledby="work-heading" className="rule-t">
            <div className="flex items-baseline justify-between gap-4 px-5 pt-10 pb-2 lg:px-10">
              <h2 id="work-heading" className="t-mono-eyebrow text-text-muted">
                Featured work
              </h2>
              <Link
                href="/it#work"
                className="t-mono-label inline-flex min-h-[44px] items-center text-text-muted underline underline-offset-4 hover:text-text"
              >
                All work →
              </Link>
            </div>
            <FeaturedProject project={featured} />
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

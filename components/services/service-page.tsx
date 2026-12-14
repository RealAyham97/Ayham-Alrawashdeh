import { JsonLd } from "@/components/json-ld";
import { LanguageLink } from "@/components/language-link";
import { Reveal } from "@/components/reveal";
import { posts } from "@/content/posts";
import { profile } from "@/content/profile";
import { type Service, services } from "@/content/services";
import { SITE_URL } from "@/lib/seo";
import Link from "next/link";

type Locale = "en" | "ar";

const FAQ_LINK: Record<Locale, { href: string; label: string }> = {
  en: { href: "/faq", label: "More common questions" },
  ar: { href: "/ar/faq", label: "المزيد من الأسئلة الشائعة" },
};

const RELATED_TITLE: Record<Locale, string> = { en: "Related", ar: "خدمات أخرى" };

const HOME_CRUMB: Record<Locale, string> = { en: "Home", ar: "الرئيسية" };

function pathsFor(service: Service): Record<Locale, string> {
  return { en: `/services/${service.slug}`, ar: `/ar/services/${service.slug}` };
}

/**
 * Shared body for the English and Arabic service landing pages. The Arabic
 * variant is wrapped in dir="rtl"/lang="ar" by its route.
 */
export function ServicePage({ service, locale }: { service: Service; locale: Locale }) {
  const content = service[locale];
  const paths = pathsFor(service);
  const otherLocale: Locale = locale === "en" ? "ar" : "en";

  const related = [
    ...services
      .filter((s) => s.slug !== service.slug)
      .map((s) => ({ href: pathsFor(s)[locale], label: s.label[locale] })),
    // Posts are English only.
    ...(locale === "en" ? posts.filter((p) => p.service === service.slug) : []).map((p) => ({
      href: `/blog/${p.slug}`,
      label: p.metaTitle ?? p.title,
    })),
  ];

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: content.h1,
    serviceType: content.serviceType,
    description: content.metaDescription,
    url: `${SITE_URL}${paths[locale]}`,
    inLanguage: locale,
    areaServed: ["Jordan", "Saudi Arabia", "United Arab Emirates", "MENA", "Worldwide"],
    provider: {
      "@type": "Person",
      name: profile.name,
      jobTitle: profile.role,
      url: SITE_URL,
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: HOME_CRUMB[locale], item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: content.h1,
        item: `${SITE_URL}${paths[locale]}`,
      },
    ],
  };

  return (
    <main>
      <JsonLd data={serviceJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <section className="u-gutter rule-b pt-8 pb-8">
        <Reveal>
          <h1 className="t-display-m max-w-5xl text-text">{content.h1}</h1>
        </Reveal>
        <Reveal>
          <LanguageLink href={paths[otherLocale]} to={otherLocale} />
        </Reveal>
      </section>

      {/* A plain nested container (not a margin-left hack) so the column sits
          at the inline start in both directions: left in English, right in
          Arabic. Physical margins don't mirror under dir="rtl". */}
      <section className="u-gutter py-10 lg:py-12">
        <div className="max-w-3xl space-y-12">
          <Reveal className="space-y-5 text-lg text-text-muted leading-relaxed">
            {content.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>

          <Reveal className="space-y-4">
            <h2 className="t-display-s text-text">{content.offeringsTitle}</h2>
            <ul className="space-y-3 text-lg text-text-muted leading-relaxed list-disc ps-6">
              {content.offerings.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="space-y-4">
            <h2 className="t-display-s text-text">{content.processTitle}</h2>
            <ol className="space-y-3 text-lg text-text-muted leading-relaxed list-decimal ps-6">
              {content.process.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </Reveal>

          <Reveal className="space-y-2">
            <h2 className="t-display-s mb-4 text-text">{content.faqTitle}</h2>
            <dl className="rule-t divide-y-[3px] divide-border">
              {content.faqs.map((item) => (
                <div key={item.q} className="py-5">
                  <dt className="text-lg font-semibold text-text">{item.q}</dt>
                  <dd className="mt-2 text-text-muted leading-relaxed">{item.a}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={FAQ_LINK[locale].href}
              className="inline-flex min-h-[44px] items-center text-text underline underline-offset-4 hover:text-accent"
            >
              {FAQ_LINK[locale].label}
            </Link>
          </Reveal>

          <Reveal>
            <Link href="/contact" className="btn-hard is-primary">
              {content.cta}
            </Link>
          </Reveal>

          <Reveal>
            <nav aria-labelledby="related" className="rule-t pt-8">
              <h2 id="related" className="t-display-s mb-2 text-text">
                {RELATED_TITLE[locale]}
              </h2>
              <ul>
                {related.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[44px] items-center text-lg text-text underline underline-offset-4 hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

import "./globals.css";
import { JsonLd } from "@/components/json-ld";
import { ThemeProvider } from "@/components/theme-provider";
import { profile } from "@/content/profile";
import { services } from "@/content/services";
import { SITE_URL } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Archivo, Archivo_Black, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import Script from "next/script";

const GITHUB_URL = "https://github.com/RealAyham97";
// GA4 measurement ID. Public by design — it ships to every client in the tag
// itself — so it lives here rather than in an environment variable.
const GA_MEASUREMENT_ID = "G-J417WFYT2Z";
// Home-page meta description: keyword-relevant, distinct from the hero tagline.
const HOME_DESCRIPTION =
  "Freelance full-stack developer and digital marketer in Amman, Jordan. Websites, Power BI dashboards, and data-driven marketing with measurable results.";

const sans = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});
const display = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap",
});

// Not preloaded: only the /ar routes and the language links use it, and
// unicode-range keeps it from downloading anywhere else.
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${profile.name} · ${profile.role}`, template: `%s · ${profile.name}` },
  description: HOME_DESCRIPTION,
  // No canonical here on purpose: a blanket canonical would propagate to every
  // child route and make each page look like a duplicate of the home page.
  // The home page sets its own in app/page.tsx; other routes use pageMeta().
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title: `${profile.name} · ${profile.role}`,
    description: HOME_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · ${profile.role}`,
    description: HOME_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

// Contact details (email, phone) are intentionally kept out of the structured
// data so they aren't exposed sitewide in page source. Reach out via /contact.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  description: HOME_DESCRIPTION,
  url: SITE_URL,
  address: { "@type": "PostalAddress", addressLocality: "Amman", addressCountry: "JO" },
  knowsAbout: [
    "Full-stack development",
    "Web development",
    "Digital marketing",
    "SEO",
    "Data analysis",
    "Business analysis",
    "Business intelligence",
    "Power BI",
  ],
  knowsLanguage: ["en", "ar"],
  hasOccupation: {
    "@type": "Occupation",
    name: "Freelance Full-Stack Developer & Digital Marketer",
    occupationLocation: { "@type": "City", name: "Amman" },
    skills:
      "Web development, Power BI dashboards, data analysis, business analysis, SEO, paid advertising",
  },
  // Where the work is actually offered, and what is on offer. Deliberately
  // modelled on Person rather than LocalBusiness/ProfessionalService: there
  // is no premises customers visit, and LocalBusiness markup without one is a
  // structured-data guideline risk.
  areaServed: ["Jordan", "Saudi Arabia", "United Arab Emirates", "MENA", "Worldwide"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Freelance services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: s.label.en,
        url: `${SITE_URL}/services/${s.slug}`,
      },
    })),
  },
  sameAs: [profile.socials.linkedin, GITHUB_URL],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${display.variable} ${arabic.variable}`}
    >
      <head>
        <JsonLd data={personJsonLd} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>

        {/* Google tag (gtag.js). In the root layout, so it loads on every
            route. afterInteractive keeps it off the critical path — it runs
            once hydration is done rather than blocking first paint. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
        </Script>

        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

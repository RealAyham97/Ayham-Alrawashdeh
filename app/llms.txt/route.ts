import { about } from "@/content/about";
import { posts } from "@/content/posts";
import { profile } from "@/content/profile";
import { services } from "@/content/services";
import { SITE_URL } from "@/lib/seo";

// A plain-text guide to the site for AI assistants (https://llmstxt.org).
// Built from the same content as the pages, so it can't drift from them.
export const dynamic = "force-static";

const link = (title: string, path: string, note?: string) =>
  `- [${title}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

export function GET() {
  const body = [
    `# ${profile.name}`,
    `> ${profile.role} in ${profile.location}. ${profile.availability}`,
    ...about.paragraphs,
    "## Services",
    services.map((s) => link(s.label.en, `/services/${s.slug}`, s.en.metaDescription)).join("\n"),
    "## Services in Arabic",
    services.map((s) => link(s.label.ar, `/ar/services/${s.slug}`)).join("\n"),
    "## Pages",
    [
      link("Home", "", "Who I am, my experience, and how to work with me"),
      link(
        "IT services",
        "/it",
        "Web development, Power BI dashboards, data analysis, and selected work",
      ),
      link("Digital marketing", "/marketing", "Paid ads, social media, SEO, and analytics"),
      link("FAQ", "/faq", "How projects work, availability, and languages"),
      link("FAQ in Arabic", "/ar/faq"),
      link("Contact", "/contact", "Send a message about a freelance project or a full-time role"),
    ].join("\n"),
    "## Blog",
    [
      link("Blog", "/blog"),
      ...posts.map((p) => link(p.title, `/blog/${p.slug}`, p.description)),
    ].join("\n"),
  ].join("\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

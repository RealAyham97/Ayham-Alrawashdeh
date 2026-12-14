import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { posts } from "@/content/posts";
import { profile } from "@/content/profile";
import { SITE_URL, pageMeta } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMeta({
  title: "Blog",
  description:
    "Writing on development, data, and digital marketing, with a focus on the MENA region.",
  path: "/blog",
});

// The index itself had no structured data — only the individual posts did.
// Listing the posts here lets the index be understood as a collection rather
// than an unlabelled page of links.
const blogJsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: `${profile.name} — Blog`,
  description:
    "Writing on development, data, and digital marketing, with a focus on the MENA region.",
  url: `${SITE_URL}/blog`,
  inLanguage: "en",
  author: { "@type": "Person", name: profile.name, url: SITE_URL },
  blogPost: posts.map((post) => ({
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: `${SITE_URL}/blog/${post.slug}`,
    keywords: post.tags.join(", "),
    author: { "@type": "Person", name: profile.name, url: SITE_URL },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
  ],
};

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function BlogPage() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <SiteNav />
      <main>
        <section className="u-gutter rule-b pt-8 pb-8">
          <Reveal>
            <h1 className="t-display-l text-text">Blog</h1>
          </Reveal>
        </section>

        <section>
          <div className="divide-y-[3px] divide-border">
            {sorted.map((post) => (
              <Reveal key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="row-hover u-gutter flex flex-col gap-3 py-8"
                >
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <time className="t-mono-label text-text-muted">{formatDate(post.date)}</time>
                    <div className="flex flex-wrap gap-2">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="tag-hard">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h2 className="t-display-s max-w-5xl text-text">{post.title}</h2>
                  <p className="t-body-l max-w-prose text-text-muted">{post.description}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

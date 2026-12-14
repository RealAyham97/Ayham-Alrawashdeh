import { JsonLd } from "@/components/json-ld";
import { MarkdownBody } from "@/components/markdown-body";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { posts } from "@/content/posts";
import { profile } from "@/content/profile";
import { SITE_URL, pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return pageMeta({
    title: post.metaTitle ?? post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.date,
  });
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: profile.name, url: SITE_URL },
    publisher: { "@type": "Person", name: profile.name, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    image: `${SITE_URL}/opengraph-image`,
    keywords: post.tags.join(", "),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <SiteNav />
      <main>
        <article className="u-gutter pt-8 pb-12 md:pb-16">
          <Reveal>
            <Link
              href="/blog"
              className="t-mono-label mb-6 inline-flex min-h-[44px] items-center gap-1 text-text-muted hover:text-text"
            >
              &larr; Back to blog
            </Link>
          </Reveal>

          <Reveal>
            <header className="rule-b mb-8 pb-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
                <time className="t-mono-label text-text-muted">{formatDate(post.date)}</time>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="tag-hard">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <h1 className="t-display-m max-w-5xl text-text">{post.title}</h1>
              <p className="mt-4 text-lg text-text-muted leading-relaxed max-w-prose">
                {post.description}
              </p>
            </header>
          </Reveal>

          <Reveal>
            <MarkdownBody content={post.body} />
          </Reveal>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

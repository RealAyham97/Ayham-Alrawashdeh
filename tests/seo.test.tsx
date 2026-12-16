import { metadata as arFaq } from "@/app/ar/faq/page";
import { metadata as blog } from "@/app/blog/page";
import { metadata as contact } from "@/app/contact/page";
import { metadata as faq } from "@/app/faq/page";
import { metadata as it_ } from "@/app/it/page";
import { metadata as root } from "@/app/layout";
import { metadata as marketing } from "@/app/marketing/page";
import sitemap from "@/app/sitemap";
import { MarkdownBody } from "@/components/markdown-body";
import { posts } from "@/content/posts";
import { profile } from "@/content/profile";
import { getService, services } from "@/content/services";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// Next only provides this module during its own build.
vi.mock("next/font/google", () => {
  const font = () => ({ variable: "" });
  return {
    Archivo: font,
    Archivo_Black: font,
    IBM_Plex_Sans_Arabic: font,
    JetBrains_Mono: font,
  };
});

const pages: [string, string, string][] = [
  ...[it_, marketing, blog, contact, faq, arFaq].map(
    (m) =>
      [String(m.alternates?.canonical), String(m.title), String(m.description)] as [
        string,
        string,
        string,
      ],
  ),
  ...services.flatMap((s) =>
    (["en", "ar"] as const).map(
      (l) => [`${l}/${s.slug}`, s[l].metaTitle, s[l].metaDescription] as [string, string, string],
    ),
  ),
  ...posts.map((p) => [p.slug, p.metaTitle ?? p.title, p.description] as [string, string, string]),
];

describe("search result text", () => {
  // Google cuts longer ones off. The root layout adds the name to every title.
  it.each(pages)("%s fits", (_page, title, description) => {
    expect(`${title} · ${profile.name}`.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeLessThanOrEqual(160);
  });
});

it("the home page's search result text fits", () => {
  expect((root.title as { default: string }).default.length).toBeLessThanOrEqual(60);
  expect(String(root.description).length).toBeLessThanOrEqual(160);
});

describe("blog links", () => {
  it("opens the site's own pages in the same tab and other sites in a new one", () => {
    render(<MarkdownBody content="[ours](/contact) and [theirs](https://example.com)" />);
    expect(screen.getByRole("link", { name: "ours" })).not.toHaveAttribute("target");
    expect(screen.getByRole("link", { name: "theirs" })).toHaveAttribute("target", "_blank");
  });

  it("only points at pages that exist", () => {
    const paths = sitemap().map((entry) => new URL(entry.url).pathname);
    for (const post of posts) {
      for (const [, path] of post.body.matchAll(/\]\((\/[^)]*)\)/g)) {
        expect(paths).toContain(path);
      }
      if (post.service) expect(getService(post.service)).toBeDefined();
    }
  });
});

describe("share previews", () => {
  // A page's own openGraph replaces the root one, so the image must come along.
  it.each([
    ["it", it_],
    ["marketing", marketing],
    ["contact", contact],
    ["faq", faq],
  ])("%s has a share image for Open Graph and X", (_, meta) => {
    const og = meta.openGraph as { images?: unknown };
    const tw = meta.twitter as { images?: unknown };
    expect(og.images).toBeTruthy();
    expect(tw.images).toBeTruthy();
  });
});

import { GET } from "@/app/llms.txt/route";
import Home from "@/app/page";
import sitemap from "@/app/sitemap";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

// The nav reads the current path, which only exists inside Next's router.
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

beforeAll(() => {
  // jsdom has neither; the hero's animated parts ask for both.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));
});

describe("home page", () => {
  it("has one heading that reads the name once, with the role and place", () => {
    render(<Home />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe(
      "Aiham AlRawashdeh Full-Stack Developer & Digital Marketer · Amman, Jordan",
    );
    expect(h1.querySelector(".sr-only, [aria-hidden]")).toBeNull();
  });

  it("shows the featured project as proof of work", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 2, name: "Featured work" })).toBeInTheDocument();
    expect(screen.getByText("Palantir (Next-Gen) Dashboard")).toBeInTheDocument();
  });
});

describe("llms.txt", () => {
  it("is plain text that summarises the site and links only real pages", async () => {
    const res = GET();
    expect(res.headers.get("content-type")).toContain("text/plain");
    const body = await res.text();
    expect(body).toMatch(/^# Aiham AlRawashdeh\n\n> /);
    const pages = new Set(sitemap().map((e) => e.url));
    const links = [...body.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBe(pages.size);
    for (const link of links) expect(pages).toContain(link);
  });
});

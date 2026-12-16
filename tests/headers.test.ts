import config from "@/next.config";
import { expect, it } from "vitest";

// The marketing page shows the home page in an iframe, so same-site framing
// must stay allowed while other sites stay blocked (clickjacking).
it("lets the site frame its own pages and no one else's", async () => {
  const rules = (await config.headers?.()) ?? [];
  const frame = rules.flatMap((r) => r.headers).find((h) => h.key === "X-Frame-Options");
  expect(frame?.value).toBe("SAMEORIGIN");
});

import { sendContactEmail } from "@/app/actions/contact";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Only the network call is faked; the validation under test is real.
const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

function form(fields: Record<string, string | Blob> = {}) {
  const data = new FormData();
  const all = {
    name: "Sara",
    email: "sara@example.com",
    reason: "full-time",
    message: "Hello",
    ...fields,
  };
  for (const [key, value] of Object.entries(all)) data.append(key, value);
  return data;
}

describe("sendContactEmail", () => {
  beforeEach(() => {
    send.mockReset().mockResolvedValue({ error: null });
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("CONTACT_EMAIL", "inbox@example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("sends a valid message, with HTML escaped and replies going to the visitor", async () => {
    const result = await sendContactEmail(form({ message: "<b>Hi</b>" }));
    expect(result.status).toBe("success");
    expect(send).toHaveBeenCalledOnce();
    const mail = send.mock.calls[0][0];
    expect(mail).toMatchObject({ to: "inbox@example.com", replyTo: "sara@example.com" });
    expect(mail.html).toContain("&lt;b&gt;Hi&lt;/b&gt;");
  });

  it("puts what the message is about in the subject, so it can be sorted at a glance", async () => {
    await sendContactEmail(form({ reason: "freelance" }));
    expect(send.mock.calls[0][0].subject).toBe("[Freelance project] New message from Sara");
  });

  it.each([
    ["a missing message", { message: "  " }],
    ["a malformed email", { email: "sara@example" }],
    ["an overlong name", { name: "a".repeat(101) }],
    ["an overlong email", { email: `${"a".repeat(250)}@example.com` }],
    ["an overlong message", { message: "a".repeat(5001) }],
    ["a file instead of text", { name: new Blob(["x"]) }],
    ["no reason for writing", { reason: "" }],
    ["an unknown reason", { reason: "spam" }],
  ])("rejects %s", async (_label, fields) => {
    const result = await sendContactEmail(form(fields));
    expect(result.status).toBe("error");
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects a hostile email without running the slow pattern on it", async () => {
    const start = performance.now();
    await sendContactEmail(form({ email: `a@${"a.".repeat(20_000)}@` }));
    expect(performance.now() - start).toBeLessThan(200);
  });

  it("drops a message that fills the hidden field, without telling the bot", async () => {
    const result = await sendContactEmail(form({ topic: "buy now" }));
    expect(result.status).toBe("success");
    expect(send).not.toHaveBeenCalled();
  });

  it("reports an error when the API key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await sendContactEmail(form())).status).toBe("error");
    expect(send).not.toHaveBeenCalled();
  });

  it("reports an error when the mail service refuses", async () => {
    send.mockResolvedValue({ error: { message: "quota" } });
    expect((await sendContactEmail(form())).status).toBe("error");
  });
});

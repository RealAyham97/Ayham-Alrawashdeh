import { ContactForm } from "@/components/contact-form";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("@/app/actions/contact", () => ({ sendContactEmail: send }));

function fillAndSend(reason: RegExp) {
  render(<ContactForm />);
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sara" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "sara@example.com" } });
  fireEvent.click(screen.getByRole("radio", { name: reason }));
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hello" } });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
}

describe("ContactForm", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("records a sent message in Google Analytics, with what it's about", async () => {
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
    send.mockResolvedValue({ status: "success" });
    fillAndSend(/full-time role/i);
    expect(await screen.findByText(/I'll get back to you/)).toBeInTheDocument();
    expect(send.mock.calls[0][0].get("reason")).toBe("full-time");
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", { lead_type: "full-time" });
  });

  it("records nothing when the message fails", async () => {
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
    send.mockResolvedValue({ status: "error", message: "Nope" });
    fillAndSend(/freelance project/i);
    expect(await screen.findByRole("alert")).toHaveTextContent("Nope");
    expect(gtag).not.toHaveBeenCalled();
  });

  it("still confirms the message when Analytics is blocked", async () => {
    send.mockResolvedValue({ status: "success" });
    fillAndSend(/something else/i);
    expect(await screen.findByText(/I'll get back to you/)).toBeInTheDocument();
  });
});

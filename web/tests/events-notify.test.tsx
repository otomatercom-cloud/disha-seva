import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventsEditor } from "@/components/admin/events-editor";

const ok = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
const ev = { id: 5, name: "Onam Meet", event_date: "2030-09-01", end_date: "", time_text: "", region: "central", location: "Riyadh", details: "", published: true, image: "",
  registration_open: true, capacity: 0, registration_count: 2, can_notify: true, upcoming: true, notified_on: "", notified_count: 0, recipient_count: 12 };

describe("event email from admin", () => {
  afterEach(() => vi.restoreAllMocks());
  it("confirms the recipient count and sends the notify op", async () => {
    const f = vi.spyOn(globalThis, "fetch").mockImplementation(async () => ok({ ok: true, regions: [["central", "Central Province"], ["all", "All provinces"]], events: [ev], sent: 12 }));
    const c = vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<EventsEditor />);
    const btn = await screen.findByText("Email members (12)");
    fireEvent.click(btn);
    expect(c.mock.calls[0][0]).toContain("12 approved member(s)");
    await waitFor(() => {
      const post = f.mock.calls.find(([, o]) => (o as RequestInit | undefined)?.method === "POST");
      expect(JSON.parse(String((post![1] as RequestInit).body))).toEqual({ id: 5, op: "notify", resend: false });
    });
  });
  it("hides the button when the event module is missing or the event is over", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => ok({ ok: true, regions: [["central", "Central Province"]], events: [{ ...ev, can_notify: false }] }));
    render(<EventsEditor />);
    await screen.findByDisplayValue("Onam Meet");
    expect(screen.queryByText(/Email members/)).toBeNull();
  });
});

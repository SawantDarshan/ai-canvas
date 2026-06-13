import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ReactNode } from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { UpgradeModal } from "../components/UpgradeModal";

function renderWithAuth(ui: ReactNode) {
  return render(<AuthProvider>{ui}</AuthProvider>);
}

describe("UpgradeModal", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              user: { id: 1, email: "u@example.com", name: "U", picture: null },
              query_count: 5,
              free_limit: 5,
              is_subscribed: false,
            }),
        })
      )
    );
  });

  it("renders nothing when closed", () => {
    const { container } = renderWithAuth(
      <UpgradeModal open={false} onClose={() => {}} />
    );
    expect(container.textContent).toBe("");
  });

  it("shows the upgrade call-to-action when open", () => {
    renderWithAuth(<UpgradeModal open={true} onClose={() => {}} />);
    expect(
      screen.getByRole("button", { name: /Upgrade — unlimited research/ })
    ).toBeInTheDocument();
  });

  it("calls the checkout endpoint on upgrade", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ url: "https://stripe.test/x" }) })
    );
    vi.stubGlobal("fetch", fetchMock);
    // jsdom has no navigation; stub location with a writable href.
    vi.stubGlobal("location", { href: "" } as Location);

    renderWithAuth(<UpgradeModal open={true} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Upgrade — unlimited research/ }));

    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/billing/checkout",
        expect.objectContaining({ method: "POST" })
      );
    });

    vi.unstubAllGlobals();
  });
});

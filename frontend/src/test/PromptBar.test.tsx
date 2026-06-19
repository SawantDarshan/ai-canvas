import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ReactNode } from "react";
import { AuthProvider } from "../contexts/AuthContext";

// Mock tldraw hooks
const mockCreateShapes = vi.fn();
vi.mock("tldraw", () => ({
  useEditor: () => ({
    createShapes: mockCreateShapes,
    createBindings: vi.fn(),
    updateShapes: vi.fn(),
  }),
  createShapeId: () => `shape:${Math.random().toString(36).slice(2)}`,
  createBindingId: () => `binding:${Math.random().toString(36).slice(2)}`,
}));

import { PromptBar } from "../components/PromptBar";

const PLACEHOLDER = /What do you want to research/;

// Wrap in AuthProvider; stub /api/auth/me so the user resolves to a fresh
// free-tier account (quota not reached) without a real network call.
function renderWithAuth(ui: ReactNode) {
  return render(<AuthProvider>{ui}</AuthProvider>);
}

describe("PromptBar", () => {
  beforeEach(() => {
    mockCreateShapes.mockClear();
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              user: { id: 1, email: "u@example.com", name: "U", picture: null },
              query_count: 0,
              free_limit: 5,
              is_subscribed: false,
            }),
        })
      )
    );
  });

  it("renders input and button", () => {
    renderWithAuth(<PromptBar />);
    expect(screen.getByPlaceholderText(PLACEHOLDER)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Research" })).toBeInTheDocument();
  });

  it("button is disabled when input is empty", () => {
    renderWithAuth(<PromptBar />);
    expect(screen.getByRole("button", { name: "Research" })).toBeDisabled();
  });

  it("button is enabled when input has text", () => {
    renderWithAuth(<PromptBar />);
    fireEvent.change(screen.getByPlaceholderText(PLACEHOLDER), {
      target: { value: "quantum physics" },
    });
    expect(screen.getByRole("button", { name: "Research" })).toBeEnabled();
  });

  it("shows loading state on submit", () => {
    const mockClose = vi.fn();
    const MockEventSource = vi.fn(() => ({
      onmessage: null,
      onerror: null,
      addEventListener: vi.fn(),
      close: mockClose,
    }));
    vi.stubGlobal("EventSource", MockEventSource);

    renderWithAuth(<PromptBar />);
    fireEvent.change(screen.getByPlaceholderText(PLACEHOLDER), {
      target: { value: "test topic" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Research" }));

    expect(screen.getByRole("button", { name: "Researching..." })).toBeDisabled();
    // URL carries the topic plus the image/video source params.
    const calledUrl = String((MockEventSource.mock.calls[0] as unknown[])[0]);
    expect(calledUrl).toContain("/api/research/stream?");
    expect(calledUrl).toContain("topic=test+topic");
  });
});

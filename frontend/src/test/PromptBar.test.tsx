import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// Mock tldraw hooks
const mockCreateShapes = vi.fn();
vi.mock("tldraw", () => ({
  useEditor: () => ({ createShapes: mockCreateShapes }),
  createShapeId: () => `shape:${Math.random().toString(36).slice(2)}`,
}));

import { PromptBar } from "../components/PromptBar";

describe("PromptBar", () => {
  beforeEach(() => {
    mockCreateShapes.mockClear();
  });

  it("renders input and button", () => {
    render(<PromptBar />);
    expect(screen.getByPlaceholderText("What do you want to research?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Research" })).toBeInTheDocument();
  });

  it("button is disabled when input is empty", () => {
    render(<PromptBar />);
    expect(screen.getByRole("button", { name: "Research" })).toBeDisabled();
  });

  it("button is enabled when input has text", () => {
    render(<PromptBar />);
    fireEvent.change(screen.getByPlaceholderText("What do you want to research?"), {
      target: { value: "quantum physics" },
    });
    expect(screen.getByRole("button", { name: "Research" })).toBeEnabled();
  });

  it("shows loading state on submit", () => {
    // Mock EventSource
    const mockClose = vi.fn();
    const MockEventSource = vi.fn(() => ({
      onmessage: null,
      onerror: null,
      addEventListener: vi.fn(),
      close: mockClose,
    }));
    vi.stubGlobal("EventSource", MockEventSource);

    render(<PromptBar />);
    fireEvent.change(screen.getByPlaceholderText("What do you want to research?"), {
      target: { value: "test topic" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Research" }));

    expect(screen.getByRole("button", { name: "Researching..." })).toBeDisabled();
    expect(MockEventSource).toHaveBeenCalledWith(
      "/api/research/stream?topic=test%20topic"
    );

    vi.unstubAllGlobals();
  });
});
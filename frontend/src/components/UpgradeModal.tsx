import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export function UpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { freeLimit } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleUpgrade() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        setError("Billing isn't available right now. Please try again later.");
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError("Could not start checkout.");
        setLoading(false);
      }
    } catch {
      setError("Could not start checkout.");
      setLoading(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#15161b",
          color: "#fff",
          borderRadius: 16,
          padding: "32px 28px",
          width: "min(420px, 90vw)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>Upgrade to unlimited</h2>
        <p style={{ margin: "0 0 20px", opacity: 0.75, lineHeight: 1.5 }}>
          You've used all {freeLimit} of your free research runs. Subscribe for
          unlimited deep research, image and video cards, and priority processing.
        </p>
        {error && (
          <p style={{ color: "#ff7878", margin: "0 0 12px", fontSize: 14 }}>{error}</p>
        )}
        <button
          onClick={handleUpgrade}
          disabled={loading}
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: 10,
            border: "none",
            background: "#6366f1",
            color: "#fff",
            fontSize: 16,
            fontWeight: 600,
            cursor: loading ? "default" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Starting checkout..." : "Upgrade — unlimited research"}
        </button>
        <button
          onClick={onClose}
          style={{
            width: "100%",
            marginTop: 10,
            padding: "10px 16px",
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.15)",
            background: "transparent",
            color: "#fff",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}

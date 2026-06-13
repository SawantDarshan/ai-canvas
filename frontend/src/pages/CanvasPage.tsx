import { useEffect } from "react";
import { Tldraw, useEditor } from "tldraw";
import "tldraw/tldraw.css";
import "../styles/nexus-theme.css";
import { customShapeUtils } from "../shapes";
import { PromptBar } from "../components/PromptBar";
import { CanvasNav } from "../components/CanvasNav";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";

function ThemeSync() {
  const { theme } = useTheme();
  const editor = useEditor();
  useEffect(() => {
    editor.user.updateUserPreferences({ colorScheme: theme });
  }, [theme, editor]);
  return null;
}

function AuthGate() {
  const { login } = useAuth();
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        background: "#0d0e12",
        color: "#fff",
      }}
    >
      <h1 style={{ fontSize: 28, margin: 0 }}>Research Canvas</h1>
      <p style={{ opacity: 0.7, margin: 0 }}>Sign in to start researching.</p>
      <button
        className="deploy-btn"
        onClick={login}
        style={{ padding: "12px 24px", fontSize: 16 }}
      >
        Sign in with Google
      </button>
    </div>
  );
}

function CanvasInner() {
  const { theme } = useTheme();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0e12",
          color: "#fff",
        }}
      >
        Loading…
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  return (
    <div className={`nx-theme-${theme}`} style={{ position: "fixed", inset: 0 }}>
      <CanvasNav />
      <Tldraw shapeUtils={customShapeUtils}>
        <ThemeSync />
        <PromptBar />
      </Tldraw>
    </div>
  );
}

export function CanvasPage() {
  return (
    <ThemeProvider>
      <CanvasInner />
    </ThemeProvider>
  );
}
import { useEffect } from "react";
import { Tldraw, useEditor } from "tldraw";
import "tldraw/tldraw.css";
import "../styles/nexus-theme.css";
import { customShapeUtils } from "../shapes";
import { PromptBar } from "../components/PromptBar";
import { CanvasNav } from "../components/CanvasNav";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";

function ThemeSync() {
  const { theme } = useTheme();
  const editor = useEditor();
  useEffect(() => {
    editor.user.updateUserPreferences({ colorScheme: theme });
  }, [theme, editor]);
  return null;
}

function CanvasInner() {
  const { theme } = useTheme();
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
import { ThemeToggle } from "./ThemeToggle";

export function CanvasNav() {
  return (
    <div className="nx-canvas-nav">
      <span className="nx-canvas-nav__logo">NEXUS</span>
      <ThemeToggle />
      <span />
    </div>
  );
}
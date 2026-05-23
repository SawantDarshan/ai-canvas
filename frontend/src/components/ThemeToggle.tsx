import { useTheme } from "../contexts/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button className="nx-theme-toggle" onClick={toggleTheme} title="Toggle theme">
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}
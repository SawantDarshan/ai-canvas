
export type ImageSource = "wikipedia" | "mermaid" | "ai_generated" | "none";
export type VideoSource = "youtube" | "none";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  imageSource: ImageSource;
  onImageSourceChange: (source: ImageSource) => void;
  videoSource: VideoSource;
  onVideoSourceChange: (source: VideoSource) => void;
}

const IMAGE_OPTIONS: { value: ImageSource; label: string; description: string }[] = [
  { value: "wikipedia", label: "🌐 Wikipedia (Scrapper)", description: "Real images scraped from Wikipedia" },
  { value: "mermaid", label: "📊 AI Diagram (Mermaid)", description: "Auto-generated concept diagrams" },
  { value: "ai_generated", label: "🎨 AI Generated (Pollinations)", description: "AI-created illustrations (slower)" },
  { value: "none", label: "🚫 None", description: "No images, text only" },
];

const VIDEO_OPTIONS: { value: VideoSource; label: string; description: string }[] = [
  { value: "youtube", label: "▶️ YouTube", description: "Relevant videos playable in cards" },
  { value: "none", label: "🚫 None", description: "No videos" },
];

export function SettingsPanel({ isOpen, onClose, imageSource, onImageSourceChange, videoSource, onVideoSourceChange }: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1001,
        background: "white",
        borderRadius: 12,
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        border: "1px solid #e2e8f0",
        padding: "20px 24px",
        width: 340,
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1a1a1a" }}>⚙️ Settings</h3>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            fontSize: 18,
            cursor: "pointer",
            color: "#64748b",
            padding: "4px 8px",
            borderRadius: 4,
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>
        Image Source
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {IMAGE_OPTIONS.map((opt) => (
          <label
            key={opt.value}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 8,
              border: imageSource === opt.value ? "2px solid #3b82f6" : "2px solid #e2e8f0",
              backgroundColor: imageSource === opt.value ? "#eff6ff" : "#fff",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            <input
              type="radio"
              name="imageSource"
              value={opt.value}
              checked={imageSource === opt.value}
              onChange={() => onImageSourceChange(opt.value)}
              style={{ marginTop: 2 }}
            />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>{opt.label}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{opt.description}</div>
            </div>
          </label>
        ))}
      </div>

      <div style={{ marginTop: 16, marginBottom: 8, fontSize: 13, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>
        Video Source
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {VIDEO_OPTIONS.map((opt) => (
          <label
            key={opt.value}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 8,
              border: videoSource === opt.value ? "2px solid #ef4444" : "2px solid #e2e8f0",
              backgroundColor: videoSource === opt.value ? "#fef2f2" : "#fff",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            <input
              type="radio"
              name="videoSource"
              value={opt.value}
              checked={videoSource === opt.value}
              onChange={() => onVideoSourceChange(opt.value)}
              style={{ marginTop: 2 }}
            />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a1a" }}>{opt.label}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{opt.description}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
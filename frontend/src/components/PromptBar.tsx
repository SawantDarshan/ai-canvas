import { useState } from "react";
import { useEditor, createShapeId, createBindingId } from "tldraw";
import { SettingsPanel, ImageSource, VideoSource } from "./SettingsPanel";
import { UpgradeModal } from "./UpgradeModal";
import { useAuth } from "../contexts/AuthContext";

const SIZE_MAP = {
  large: { w: 380, h: 360 },
  medium: { w: 300, h: 280 },
  small: { w: 240, h: 180 },
};

const CANVAS_W = 3200;
const CANVAS_H = 2400;

export function PromptBar() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [imageSource, setImageSource] = useState<ImageSource>("wikipedia");
  const [videoSource, setVideoSource] = useState<VideoSource>("youtube");
  const editor = useEditor();
  const { quotaReached, refresh } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    // Client-side guard so over-limit users see the upgrade flow instead of a
    // 401/402 stream error. The backend is still the hard enforcer.
    if (quotaReached) {
      setUpgradeOpen(true);
      return;
    }

    setLoading(true);

    const cards: any[] = [];
    const shapeIds: any[] = [];

    try {
      const params = new URLSearchParams({
        topic: topic.trim(),
        image_source: imageSource,
        video_source: videoSource,
      });
      const eventSource = new EventSource(`/api/research/stream?${params}`);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data._type === "graph") {
            const nodes = data.nodes || [];
            const edges = data.edges || [];

            const updates: any[] = [];
            for (const node of nodes) {
              const idx = node.id;
              if (idx < shapeIds.length) {
                const size = SIZE_MAP[node.size as keyof typeof SIZE_MAP] || SIZE_MAP.medium;
                const x = node.x * CANVAS_W;
                const y = node.y * CANVAS_H;
                updates.push({
                  id: shapeIds[idx],
                  type: "research-card",
                  x,
                  y,
                  props: { w: size.w, h: size.h },
                });
              }
            }
            if (updates.length > 0) {
              editor.updateShapes(updates);
            }

            for (const edge of edges) {
              const fromIdx = edge.from;
              const toIdx = edge.to;
              if (fromIdx >= shapeIds.length || toIdx >= shapeIds.length) continue;

              const fromShapeId = shapeIds[fromIdx];
              const toShapeId = shapeIds[toIdx];

              const fromNode = nodes.find((n: any) => n.id === fromIdx);
              const toNode = nodes.find((n: any) => n.id === toIdx);
              if (!fromNode || !toNode) continue;

              const fromSize = SIZE_MAP[fromNode.size as keyof typeof SIZE_MAP] || SIZE_MAP.medium;
              const toSize = SIZE_MAP[toNode.size as keyof typeof SIZE_MAP] || SIZE_MAP.medium;

              const fromCenterX = fromNode.x * CANVAS_W + fromSize.w / 2;
              const fromCenterY = fromNode.y * CANVAS_H + fromSize.h / 2;
              const toCenterX = toNode.x * CANVAS_W + toSize.w / 2;
              const toCenterY = toNode.y * CANVAS_H + toSize.h / 2;

              const arrowId = createShapeId();

              editor.createShapes([
                {
                  id: arrowId,
                  type: "arrow",
                  x: fromCenterX,
                  y: fromCenterY,
                  props: {
                    dash: "draw",
                    size: "m",
                    fill: "none",
                    color: "black",
                    labelColor: "black",
                    bend: 0,
                    start: { x: 0, y: 0 },
                    end: { x: toCenterX - fromCenterX, y: toCenterY - fromCenterY },
                    arrowheadStart: "none",
                    arrowheadEnd: "arrow",
                    text: edge.label || "",
                    labelPosition: 0.5,
                    font: "draw",
                    scale: 1,
                  },
                },
              ]);

              editor.createBindings([
                {
                  id: createBindingId(),
                  type: "arrow",
                  fromId: arrowId,
                  toId: fromShapeId,
                  props: {
                    isPrecise: false,
                    isExact: false,
                    normalizedAnchor: { x: 0.5, y: 0.5 },
                    terminal: "start",
                  },
                },
                {
                  id: createBindingId(),
                  type: "arrow",
                  fromId: arrowId,
                  toId: toShapeId,
                  props: {
                    isPrecise: false,
                    isExact: false,
                    normalizedAnchor: { x: 0.5, y: 0.5 },
                    terminal: "end",
                  },
                },
              ]);
            }
            return;
          }

          const i = cards.length;
          cards.push(data);
          const shapeId = createShapeId();
          shapeIds.push(shapeId);

          const COLS = 3;
          const GAP = 50;
          const W = 300;
          const H = 280;

          editor.createShapes([
            {
              id: shapeId,
              type: "research-card",
              x: (i % COLS) * (W + GAP) + 100,
              y: Math.floor(i / COLS) * (H + GAP) + 150,
              props: {
                w: W,
                h: H,
                title: data.title || "Untitled",
                body: data.body || "",
                cardType: data.type || "concept",
                imageUrl: data.image_url || undefined,
                sourceUrl: data.source_url || undefined,
                imageSource: data.image_source || undefined,
                videoId: data.video_id || undefined,
              },
            },
          ]);
        } catch {
          // ignore parse errors
        }
      };

      eventSource.addEventListener("done", () => {
        eventSource.close();
        setLoading(false);
        setTopic("");
        // Sync the remaining-runs counter after a successful run.
        refresh();
      });

      eventSource.onerror = () => {
        eventSource.close();
        setLoading(false);
        // A run may have failed because quota was exhausted server-side
        // (EventSource can't read the 402 body, so re-check usage).
        refresh().then(() => {
          if (quotaReached) setUpgradeOpen(true);
        });
        console.error("SSE connection error");
      };
    } catch (err) {
      console.error("Research failed:", err);
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="nx-prompt-bar">
        <button
          type="button"
          onClick={() => setSettingsOpen(!settingsOpen)}
          className={`nx-prompt-bar__settings${settingsOpen ? " nx-prompt-bar__settings--active" : ""}`}
          title="Settings"
        >
          ⚙️
        </button>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="▸ What do you want to research?"
          disabled={loading}
          className="nx-prompt-bar__input"
        />
        <button
          type="submit"
          disabled={loading || !topic.trim()}
          className="nx-prompt-bar__submit"
        >
          {loading ? "Researching..." : "Research"}
        </button>
      </form>
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        imageSource={imageSource}
        onImageSourceChange={setImageSource}
        videoSource={videoSource}
        onVideoSourceChange={setVideoSource}
      />
      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </>
  );
}
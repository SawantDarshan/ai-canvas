import { useState } from "react";
import {
  BaseBoxShapeUtil,
  HTMLContainer,
  TLBaseShape,
  T,
} from "tldraw";

// Shape type definition
export type ResearchCardShape = TLBaseShape<
  "research-card",
  {
    w: number;
    h: number;
    title: string;
    body: string;
    cardType: "concept" | "fact" | "image" | "study" | "diagram" | "video";
    imageUrl?: string;
    sourceUrl?: string;
    imageSource?: string;
    videoId?: string;
  }
>;

const CARD_COLORS = {
  concept: { border: "#6366f1", bg: "#eef2ff", badge: "#4f46e5" },
  fact: { border: "#059669", bg: "#ecfdf5", badge: "#047857" },
  image: { border: "#d97706", bg: "#fffbeb", badge: "#b45309" },
  study: { border: "#7c3aed", bg: "#f5f3ff", badge: "#6d28d9" },
  diagram: { border: "#0891b2", bg: "#ecfeff", badge: "#0e7490" },
  video: { border: "#dc2626", bg: "#fef2f2", badge: "#b91c1c" },
};

const CARD_ICONS = {
  concept: "💡",
  fact: "✓",
  image: "🖼",
  study: "📄",
  diagram: "◈",
  video: "▶",
};

function ResearchCardComponent({
  shape,
  onEdit,
}: {
  shape: ResearchCardShape;
  onEdit: () => void;
}) {
  const { title, body, cardType, imageUrl, sourceUrl, imageSource, videoId } =
    shape.props;
  const colors =
    CARD_COLORS[cardType as keyof typeof CARD_COLORS] || CARD_COLORS.concept;
  const icon = CARD_ICONS[cardType as keyof typeof CARD_ICONS] || "💡";
  const isSvgPlaceholder = imageSource === "svg_placeholder" && !imageUrl;
  const hasVisual = imageUrl || videoId || isSvgPlaceholder;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "8px",
        border: `2px solid ${colors.border}`,
        backgroundColor: colors.bg,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        fontFamily: "'Georgia', 'Times New Roman', serif",
        boxShadow:
          "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
        position: "relative",
      }}
    >
      {/* Edit button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          top: 6,
          right: 6,
          width: 24,
          height: 24,
          borderRadius: 4,
          border: "1px solid rgba(0,0,0,0.1)",
          background: "rgba(255,255,255,0.9)",
          cursor: "pointer",
          fontSize: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
          opacity: 0.6,
          transition: "opacity 0.15s",
        }}
        title="Edit card"
      >
        ✏️
      </button>

      {/* Visual area — dominant */}
      {videoId && (
        <div style={{ width: "100%", flex: "1 1 60%", minHeight: 0 }}>
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title={title}
            width="100%"
            height="100%"
            frameBorder={0}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ display: "block" }}
          />
        </div>
      )}
      {imageUrl && !videoId && (
        <div
          style={{
            width: "100%",
            flex: "1 1 60%",
            minHeight: 0,
            backgroundColor: "#f8fafc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <img
            src={imageUrl}
            alt={title}
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
            }}
          />
        </div>
      )}
      {isSvgPlaceholder && body && !imageUrl && !videoId && (
        <div
          dangerouslySetInnerHTML={{ __html: body }}
          style={{
            width: "100%",
            flex: "1 1 60%",
            minHeight: 0,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f8fafc",
          }}
        />
      )}

      {/* Text content area */}
      <div
        style={{
          padding: "10px 12px",
          flex: hasVisual ? "0 0 auto" : "1 1 auto",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          overflow: "hidden",
        }}
      >
        {/* Badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              fontSize: "9px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.8px",
              color: colors.badge,
              fontFamily: "system-ui, sans-serif",
              background: "rgba(255,255,255,0.7)",
              padding: "2px 6px",
              borderRadius: 3,
            }}
          >
            {icon} {cardType}
          </span>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: "13px",
            fontWeight: 700,
            color: "#1a1a2e",
            lineHeight: 1.3,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>

        {/* Body — compact */}
        {!isSvgPlaceholder && body && (
          <div
            style={{
              fontSize: "11px",
              color: "#4a5568",
              lineHeight: 1.4,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: hasVisual ? 2 : 5,
              WebkitBoxOrient: "vertical",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            {body}
          </div>
        )}

        {/* Source link */}
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: "9px",
              color: colors.badge,
              textDecoration: "none",
              fontFamily: "system-ui, sans-serif",
              opacity: 0.8,
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            🔗 source
          </a>
        )}
      </div>
    </div>
  );
}

function ResearchCardEditComponent({
  shape,
  onSave,
  onCancel,
}: {
  shape: ResearchCardShape;
  onSave: (title: string, body: string) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(shape.props.title);
  const [body, setBody] = useState(shape.props.body);
  const colors =
    CARD_COLORS[shape.props.cardType as keyof typeof CARD_COLORS] ||
    CARD_COLORS.concept;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "8px",
        border: `2px solid ${colors.border}`,
        backgroundColor: "#fff",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        fontFamily: "system-ui, sans-serif",
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        style={{
          fontSize: 13,
          fontWeight: 700,
          border: "1px solid #e2e8f0",
          borderRadius: 4,
          padding: "6px 8px",
          outline: "none",
        }}
        autoFocus
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Description..."
        style={{
          flex: 1,
          fontSize: 11,
          border: "1px solid #e2e8f0",
          borderRadius: 4,
          padding: "6px 8px",
          resize: "none",
          outline: "none",
          lineHeight: 1.4,
        }}
      />
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button
          onClick={onCancel}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            fontSize: 11,
            padding: "4px 10px",
            border: "1px solid #e2e8f0",
            borderRadius: 4,
            background: "#fff",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(title, body)}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            fontSize: 11,
            padding: "4px 10px",
            border: "none",
            borderRadius: 4,
            background: colors.border,
            color: "#fff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Save
        </button>
      </div>
    </div>
  );
}

export class ResearchCardShapeUtil extends BaseBoxShapeUtil<ResearchCardShape> {
  static override type = "research-card" as const;

  static override props = {
    w: T.number,
    h: T.number,
    title: T.string,
    body: T.string,
    cardType: T.string,
    imageUrl: T.optional(T.string),
    sourceUrl: T.optional(T.string),
    imageSource: T.optional(T.string),
    videoId: T.optional(T.string),
  };

  getDefaultProps(): ResearchCardShape["props"] {
    return {
      w: 300,
      h: 320,
      title: "Untitled",
      body: "",
      cardType: "concept",
    };
  }

  component(shape: ResearchCardShape) {
    const [editing, setEditing] = useState(false);
    const editor = this.editor;

    if (editing) {
      return (
        <HTMLContainer style={{ width: "100%", height: "100%", pointerEvents: "all" }}>
          <ResearchCardEditComponent
            shape={shape}
            onSave={(title, body) => {
              editor.updateShapes([
                {
                  id: shape.id,
                  type: "research-card",
                  props: { ...shape.props, title, body },
                },
              ]);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        </HTMLContainer>
      );
    }

    return (
      <HTMLContainer style={{ width: "100%", height: "100%", pointerEvents: "all" }}>
        <ResearchCardComponent shape={shape} onEdit={() => setEditing(true)} />
      </HTMLContainer>
    );
  }

  indicator(shape: ResearchCardShape) {
    return (
      <rect
        width={shape.props.w}
        height={shape.props.h}
        rx={8}
        ry={8}
      />
    );
  }
}
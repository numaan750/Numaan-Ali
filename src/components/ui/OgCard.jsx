/**
 * Social sharing card rendered by next/og (Satori): inline styles and
 * flexbox only. Colours mirror the CSS design tokens.
 */
const TOKENS = {
  bg: "#07090e",
  fg: "#f4f6fa",
  fg2: "#9aa4b5",
  accent: "#8b7cff",
  accent2: "#5fd6e8",
  line: "rgba(255,255,255,0.12)",
};

export default function OgCard({ eyebrow, title, subtitle, footer }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: TOKENS.bg,
        color: TOKENS.fg,
        padding: "72px 80px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          background:
            "radial-gradient(circle at 82% 30%, rgba(139,124,255,0.35), transparent 42%), radial-gradient(circle at 72% 80%, rgba(95,214,232,0.18), transparent 40%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 96,
          top: 125,
          width: 380,
          height: 380,
          borderRadius: 9999,
          display: "flex",
          border: `1px solid ${TOKENS.line}`,
          background:
            "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.35), transparent 22%), radial-gradient(circle at 50% 50%, rgba(139,124,255,0.25), rgba(7,9,14,0.4) 64%, rgba(201,192,255,0.35) 70%, transparent 71%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 46,
          top: 245,
          width: 480,
          height: 140,
          borderRadius: 9999,
          display: "flex",
          border: "2px solid rgba(95,214,232,0.45)",
          transform: "rotate(-14deg)",
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: TOKENS.accent2 }}>
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: title.length > 22 ? 64 : 84,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: -3,
              textTransform: "uppercase",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, lineHeight: 1.4, color: TOKENS.fg2 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: TOKENS.fg2 }}>
          <div style={{ display: "flex", width: 12, height: 12, borderRadius: 9999, background: TOKENS.accent, marginRight: 16 }} />
          {footer}
        </div>
      </div>
    </div>
  );
}

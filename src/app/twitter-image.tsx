import { ImageResponse } from "next/og";

export const alt = "Lekha.ai — Bills, taxes and deadlines";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f7f6f2", padding: 80, color: "#111512" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="9" fill="#111512" />
            <path d="M10 8.5v14h5.5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17 17.8l2.9 2.9 5.6-6.9" fill="none" stroke="#ffd84a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, letterSpacing: -2 }}>
            <span>Lekha</span><span style={{ color: "#636a65" }}>.ai</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>Bills, taxes</div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>
            <span style={{ background: "#ffd84a", padding: "0 18px", borderRadius: 12 }}>and deadlines.</span>
          </div>
          <div style={{ display: "flex", fontSize: 34, color: "#3d433f", marginTop: 36 }}>
            Read bills, track due dates and make sense of notices.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#636a65" }}>English · हिन्दी · ಕನ್ನಡ</div>
      </div>
    ),
    { ...size },
  );
}

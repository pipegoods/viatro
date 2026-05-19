import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FF8A7A",
        borderRadius: 40,
      }}
    >
      <div
        style={{
          fontSize: 100,
          fontWeight: 700,
          color: "#3A1F1B",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        V
      </div>
    </div>,
    { ...size }
  );
}
